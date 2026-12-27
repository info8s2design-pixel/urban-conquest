-- v0.9.125: preserve all existing levels and inventory; snapshot protection per battle.
BEGIN;
CREATE OR REPLACE FUNCTION public.arsenal_116(p_action text DEFAULT 'read', p_item text DEFAULT 'pulse', p_expected integer DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE p public.profiles%ROWTYPE; a public.agent_arsenal_971%ROWTYPE; price integer; lv integer;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'profile_required'; END IF;
 SELECT * INTO p FROM public.profiles WHERE id=auth.uid() FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'profile_required'; END IF;
 INSERT INTO public.agent_arsenal_971(player_id) VALUES(p.id) ON CONFLICT DO NOTHING;
 SELECT * INTO a FROM public.agent_arsenal_971 WHERE player_id=p.id FOR UPDATE;
 IF p_action IS NULL OR p_action NOT IN ('read','buy','equip','upgrade','buy_device','upgrade_device') THEN RAISE EXCEPTION 'invalid_action'; END IF;
 IF p_action IN ('buy','equip') THEN
   IF p_item IS NULL OR p_item NOT IN ('pulse','plasma','railgun','precision','shield','emp','ion','arc','quantum','photon','gravity','fusion','nova','singularity') THEN RAISE EXCEPTION 'invalid_item'; END IF;
   price:=CASE p_item WHEN 'pulse' THEN 0 WHEN 'plasma' THEN 500 WHEN 'railgun' THEN 1200 WHEN 'precision' THEN 350 WHEN 'shield' THEN 600 WHEN 'emp' THEN 800 WHEN 'ion' THEN 1400 WHEN 'arc' THEN 1700 WHEN 'quantum' THEN 2100 WHEN 'photon' THEN 2400 WHEN 'gravity' THEN 3000 WHEN 'fusion' THEN 3800 WHEN 'nova' THEN 4800 WHEN 'singularity' THEN 6500 END;
   IF p_action='buy' THEN
     IF p_item=ANY(a.owned) THEN RAISE EXCEPTION 'already_owned'; END IF;
     IF p.titanium<price THEN RAISE EXCEPTION 'insufficient_titanium'; END IF;
     UPDATE public.profiles SET titanium=titanium-price WHERE id=p.id;
     UPDATE public.agent_arsenal_971 SET owned=array_append(owned,p_item) WHERE player_id=p.id;
   ELSIF p_action='equip' THEN
     IF NOT(p_item=ANY(a.owned)) THEN RAISE EXCEPTION 'not_owned'; END IF;
     UPDATE public.agent_arsenal_971 SET equipped=p_item WHERE player_id=p.id;
   END IF;
 ELSIF p_action='upgrade' THEN
   IF p_item IN ('emp','precision','shield') THEN RAISE EXCEPTION 'invalid_item'; END IF;
   IF p_item IS NULL OR p_item NOT IN ('pulse','plasma','railgun','precision','shield','emp','ion','arc','quantum','photon','gravity','fusion','nova','singularity') OR NOT (p_item=ANY(a.owned)) THEN RAISE EXCEPTION 'not_owned'; END IF;
   lv:=coalesce((a.upgrades_116->>p_item)::integer,1);
   IF lv>=5 THEN RAISE EXCEPTION 'max_level'; END IF;
   IF p_expected IS DISTINCT FROM lv THEN RAISE EXCEPTION 'stale_level'; END IF;
     price:=(ARRAY[500,750,1250,2000])[lv];
   IF p.titanium<price THEN RAISE EXCEPTION 'insufficient_titanium'; END IF;
   UPDATE public.profiles SET titanium=titanium-price WHERE id=p.id;
   UPDATE public.agent_arsenal_971 SET upgrades_116=jsonb_set(upgrades_116,ARRAY[p_item],to_jsonb(lv+1),true) WHERE player_id=p.id;
 ELSIF p_action IN ('buy_device','upgrade_device') THEN
   IF p_item IS DISTINCT FROM 'tactical_assistant' THEN RAISE EXCEPTION 'invalid_item'; END IF;
   lv:=coalesce((a.devices_116->>p_item)::integer,0);
   IF p_action='buy_device' THEN
     IF lv<>0 THEN RAISE EXCEPTION 'already_owned'; END IF;
     price:=2500;
   ELSE
     IF lv=0 THEN RAISE EXCEPTION 'not_owned'; END IF;
     IF lv>=5 THEN RAISE EXCEPTION 'max_level'; END IF;
     IF p_expected IS DISTINCT FROM lv THEN RAISE EXCEPTION 'stale_level'; END IF;
     price:=(ARRAY[500,750,1250,2000])[lv];
   END IF;
   IF p.titanium<price THEN RAISE EXCEPTION 'insufficient_titanium'; END IF;
   UPDATE public.profiles SET titanium=titanium-price WHERE id=p.id;
   UPDATE public.agent_arsenal_971 SET devices_116=jsonb_set(devices_116,ARRAY[p_item],to_jsonb(lv+1),true) WHERE player_id=p.id;
 END IF;
 SELECT * INTO p FROM public.profiles WHERE id=auth.uid();
 SELECT * INTO a FROM public.agent_arsenal_971 WHERE player_id=p.id;
 RETURN jsonb_build_object('version',116,'owned',a.owned,'equipped',a.equipped,'titanium',p.titanium,'upgrades',a.upgrades_116,'devices',a.devices_116);
END; $$;
REVOKE ALL ON FUNCTION public.arsenal_116(text,text,integer) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.arsenal_116(text,text,integer) TO authenticated;

CREATE OR REPLACE FUNCTION public.weapon_stats_116(item text,lv int) RETURNS jsonb
LANGUAGE sql IMMUTABLE STRICT SET search_path='' AS $$
 SELECT jsonb_build_object('aim',aim+CASE WHEN item IN ('precision','shield','emp') THEN 0 ELSE (least(5,greatest(1,lv))-1)*2 END,
 'ammo',ammo+case when ammo>0 and item not in ('precision','shield','emp') and lv>=5 then 1 else 0 end,'slow',slow+case when slow>0 and item not in ('precision','shield','emp') then 2*(least(5,greatest(1,lv))-1) else 0 end,'double',crit+case when crit>0 and lv>=5 then 1 else 0 end)
 FROM (VALUES
 ('pulse',0,0,0,0),
 ('plasma',15,0,0,0),
 ('railgun',0,0,0,2),
 ('precision',8,0,0,0),
 ('shield',0,2,0,0),
 ('emp',0,0,45,0),
 ('ion',10,1,0,0),
 ('arc',8,0,25,0),
 ('quantum',16,0,12,0),
 ('photon',6,2,0,0),
 ('gravity',4,0,40,0),
 ('fusion',9,1,0,1),
 ('nova',12,0,20,1),
 ('singularity',10,0,16,2)
 ) AS t(id,aim,ammo,slow,crit) WHERE id=item
$$;
REVOKE ALL ON FUNCTION public.weapon_stats_116(text,integer) FROM PUBLIC,anon,authenticated;

create or replace function public.defenses117_internal(a text default 'read',k text default null,u uuid default null,item text default null,expected int default null,prev uuid default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare p public.profiles%rowtype; t public.territories%rowtype; unit public.units117%rowtype; price int; mine boolean:=false; ally boolean:=false; n int;
begin
 select * into p from public.profiles where id=auth.uid() for update;
 if not found then raise exception 'auth117';end if;
 if a is null or a not in ('read','buy','upgrade','install','remove','open','close') then raise exception 'invalid117';end if;
 if k is not null then
  select * into t from public.territories where id=k for update;
  if not found then raise exception 'tower117';end if;
  mine:=coalesce(t.owner_id=p.id,false);
  ally:=t.clan117 and p.faction=t.faction and exists(select from public.clan_members_916 x join public.clan_members_916 y using(tag) where x.agent=p.id and y.agent=t.owner_id);
 end if;
 if a='buy' then
  price:=case item when 'energy_barrier' then 600 when 'defense_turret' then 1200 when 'emp_jammer' then 1800 when 'regeneration_core' then 2500 when 'guardian_drone' then 3500 when 'aegis_fortress' then 5000 end;
  if price is null or u is null then raise exception 'invalid117';end if;
  insert into public.units117(id,holder,kind) values(u,p.id,item);
 elsif a in ('open','close') then
  if not mine then raise exception 'owner117';end if;
  if public.locked117(k) then raise exception 'busy117';end if;
  update public.territories set clan117=a='open' where id=k returning * into t;
 elsif a<>'read' then
  select * into unit from public.units117 where id=u for update;
  if not found or (unit.holder<>p.id and not(a='remove' and mine and unit.sector is not distinct from k)) then raise exception 'owner117';end if;
  if a='upgrade' then
   if unit.sector is not null then raise exception 'detach117';end if;
   if unit.lv>=5 or expected is distinct from unit.lv then raise exception 'level117';end if;
   price:=(array[500,750,1250,2000])[unit.lv];
   update public.units117 set lv=lv+1 where id=u;
  else
   if k is null then raise exception 'tower117';end if;
   if public.locked117(k) then raise exception 'busy117';end if;
   if a='remove' then
    if unit.sector is distinct from k then raise exception 'tower117';end if;
    update public.units117 set sector=null where id=u;
    perform public.alert117(t.owner_id,k,'weak');
   else
    if not (mine or ally) or unit.sector is not null then raise exception 'owner117';end if;
    if prev is not null then
     update public.units117 set sector=null where id=prev and sector=k and (mine or holder=p.id);
     if not found then raise exception 'owner117';end if;
    end if;
    select count(*) into n from public.units117 where sector=k;
    if n>=least(5,t.tower_level) then raise exception 'full117';end if;
    update public.units117 set sector=k where id=u;
   end if;
  end if;
 end if;
 if price is not null then
  update public.profiles set titanium=titanium-price where id=p.id and titanium>=price returning titanium into p.titanium;
  if not found then raise exception 'funds117';end if;
 end if;
 return jsonb_build_object('titanium',p.titanium,'mine',mine,'allow',mine or ally,'open',t.clan117,'level',t.tower_level,
 'units',coalesce((select jsonb_agg(jsonb_build_object('id',id,'kind',kind,'lv',lv,'sector',sector,'own',holder=p.id) order by kind,id) from public.units117 where holder=p.id or (sector=k and (mine or ally))),'[]'::jsonb),
 'summary',coalesce((select jsonb_object_agg(id,jsonb_build_array(tower_level,used)) from (select t2.id,t2.tower_level,count(d.id) used from public.territories t2 left join public.units117 d on d.sector=t2.id where t2.owner_id=p.id group by t2.id) s),'{}'::jsonb),
 'alerts',coalesce((select jsonb_agg(jsonb_build_array(seq,kind,sector) order by seq desc) from public.alerts117 where recipient=p.id),'[]'::jsonb));
end$$;

REVOKE ALL ON FUNCTION public.defenses117_internal(text,text,uuid,text,integer,uuid) FROM PUBLIC,anon,authenticated;
CREATE OR REPLACE FUNCTION public.begin_combat_963(p_sector text, p_lat double precision, p_lon double precision, p_accuracy double precision, p_fix_time timestamp with time zone, p_speed double precision DEFAULT NULL::double precision)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE def jsonb; net int; gear text; lvl int; perks jsonb; p public.profiles%ROWTYPE; t public.territories%ROWTYPE; b public.combat_sessions%ROWTYPE; old public.combat_sessions%ROWTYPE;
BEGIN
 SELECT * INTO p FROM public.profiles WHERE id=auth.uid() FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Profilo richiesto'; END IF;
 IF public.combat_cell_913(p_lat,p_lon,p_accuracy,p_fix_time,p_speed) IS DISTINCT FROM p_sector THEN RAISE EXCEPTION 'Entra nel settore'; END IF;
 SELECT * INTO t FROM public.territories WHERE id=p_sector FOR UPDATE;
 IF NOT FOUND OR t.faction=p.faction THEN RAISE EXCEPTION 'Obiettivo non nemico'; END IF;
 SELECT * INTO old FROM public.combat_sessions WHERE player_id=p.id;
 IF FOUND AND old.started_at>clock_timestamp()-interval '15 seconds' THEN RAISE EXCEPTION 'Attendi prima di riprovare'; END IF;
 INSERT INTO public.combat_sessions(player_id,battle_id,sector,defender,defense_level,started_at,last_shot,shots,hits,max_shots,required_hits,tolerance)
 VALUES(p.id,gen_random_uuid(),t.id,t.owner_id,t.tower_level,clock_timestamp(),NULL,0,0,5+least(p.shield_level,4)+floor(greatest(p.shield_level-4,0)/4.0)::int+t.tower_level-1,2+t.tower_level,10+1.5*least(p.radar_level,4)+0.25*greatest(p.radar_level-4,0))
 ON CONFLICT(player_id) DO UPDATE SET battle_id=excluded.battle_id,sector=excluded.sector,defender=excluded.defender,defense_level=excluded.defense_level,started_at=excluded.started_at,last_shot=NULL,shots=0,hits=0,max_shots=excluded.max_shots,required_hits=excluded.required_hits,tolerance=excluded.tolerance RETURNING * INTO b;
 SELECT equipped,coalesce((upgrades_116->>equipped)::int,1) INTO gear,lvl FROM public.agent_arsenal_971 WHERE player_id=p.id AND equipped=ANY(owned);
 gear:=coalesce(gear,'pulse');lvl:=coalesce(lvl,1);
 perks:=public.weapon_stats_116(gear,lvl);
 IF perks IS NULL THEN RAISE EXCEPTION 'invalid_item'; END IF;
 select coalesce(defense,0) into net from public.energy_bonus_970(t.id);
 select coalesce(jsonb_object_agg(kind,lv),'{}'::jsonb)||jsonb_build_object('net',coalesce(net,0),'cap125',3000) into def from public.units117 where sector=t.id;
 perform public.alert117(t.owner_id,t.id,'attack');
 UPDATE public.combat_sessions SET defense117=def,damage117=0,healed117=0,manual_961=true,hybrid_963=true,arsenal_971=gear,weapon_level_116=lvl,bonus_116=perks,max_shots=max_shots+(perks->>'ammo')::int+case when def ?| array['energy_barrier','guardian_drone','aegis_fortress','regeneration_core'] then 1 else 0 end WHERE player_id=p.id RETURNING * INTO b;
 RETURN jsonb_build_object('battle_id',b.battle_id,'started_at',b.started_at,'server_now',clock_timestamp(),'shots',b.max_shots,'needed',b.required_hits,'tolerance',b.tolerance,'arsenal',b.arsenal_971,'weapon_level',b.weapon_level_116,'bonus',b.bonus_116,'defense_level',b.defense_level,'defense970',coalesce(net,0),'defense117',def);
END; $function$;
CREATE OR REPLACE FUNCTION public.fire_combat_963(p_battle uuid, p_yaw double precision, p_pitch double precision, p_elapsed double precision, p_lat double precision, p_lon double precision, p_accuracy double precision, p_fix_time timestamp with time zone, p_speed double precision DEFAULT NULL::double precision)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE def jsonb; absorbed int; heal int; dmg int; regen int; perks jsonb; shield970 integer; p public.profiles%ROWTYPE; b public.combat_sessions%ROWTYPE; t public.territories%ROWTYPE; ts timestamptz:=clock_timestamp(); hit boolean; reward integer; phase double precision; wx double precision; wy double precision; tol double precision;
BEGIN
 SELECT * INTO p FROM public.profiles WHERE id=auth.uid() FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Profilo richiesto'; END IF;
 SELECT * INTO b FROM public.combat_sessions WHERE player_id=p.id AND battle_id=p_battle FOR UPDATE;
 IF NOT FOUND OR NOT b.manual_961 OR NOT b.hybrid_963 OR b.started_at<ts-interval '60 seconds' OR b.shots>=b.max_shots OR b.hits>=b.required_hits THEN RAISE EXCEPTION 'Battaglia terminata'; END IF;
 IF public.combat_cell_913(p_lat,p_lon,p_accuracy,p_fix_time,p_speed) IS DISTINCT FROM b.sector THEN RAISE EXCEPTION 'Posizione non valida'; END IF;
 IF coalesce(b.last_shot,b.started_at)>ts-interval '400 milliseconds' THEN RAISE EXCEPTION 'Impulso troppo rapido'; END IF;
 SELECT * INTO t FROM public.territories WHERE id=b.sector FOR UPDATE;
 IF NOT FOUND OR t.owner_id IS DISTINCT FROM b.defender OR t.tower_level<>b.defense_level OR t.faction=p.faction THEN RAISE EXCEPTION 'Territorio cambiato'; END IF;
 IF p_yaw IS NULL OR p_pitch IS NULL OR NOT (p_yaw BETWEEN -180 AND 180 AND p_pitch BETWEEN -90 AND 90) THEN RAISE EXCEPTION 'Mira non valida'; END IF;
 IF p_elapsed IS NULL OR NOT (p_elapsed BETWEEN 0 AND 60000) OR abs(p_elapsed-extract(epoch FROM ts-b.started_at)*1000)>850 THEN RAISE EXCEPTION 'Sincronizzazione battaglia non valida'; END IF;
 perks:=coalesce(b.bonus_116,public.weapon_stats_116(b.arsenal_971,1));
 phase:=(p_elapsed-least(p_elapsed,12000)*(perks->>'slow')::int/100.0)*(.0015+b.defense_level*.00012);
 wx:=4*sin(phase); wy:=CASE WHEN b.defense_level<3 THEN 0 ELSE 3*cos(phase*CASE WHEN b.defense_level>=5 THEN 1.45 ELSE 1 END) END;
 tol:=greatest(3,b.tolerance/3)*(1+(perks->>'aim')::int/100.0);
 def:=coalesce(b.defense117,'{}'::jsonb);
 shield970:=coalesce((def->>'net')::int,(select defense from public.energy_bonus_970(t.id)),0);
 tol:=tol*(1-least(20,coalesce(6+((def->>'emp_jammer')::int-1)*0.6,0)+case when b.shots%3=2 then coalesce(10+((def->>'defense_turret')::int-1),0) else 0 end)/100.0);
 hit:=sqrt(p_yaw*p_yaw+p_pitch*p_pitch)<=tol+5 AND sqrt(power(p_yaw-wx,2)+power(p_pitch-wy,2))<=greatest(1.7,tol*.65)/(1+shield970/100.0);
 absorbed:=least(coalesce((def->>'cap125')::int,2000),coalesce(50*(9+(def->>'energy_barrier')::int),0)+coalesce(70*(9+(def->>'guardian_drone')::int),0)+coalesce(90*(9+(def->>'aegis_fortress')::int),0));
 regen:=coalesce(15*(9+(def->>'regeneration_core')::int),0);
 dmg:=case when b.defense117 is null then b.hits*1000 else b.damage117 end;
 heal:=greatest(0,least(dmg,regen,coalesce((def->>'cap125')::int,2000)-absorbed-b.healed117));
 dmg:=dmg-heal+case when not hit then 0 when b.shots<(perks->>'double')::int then 2000 else 1000 end;
 if hit and b.damage117=0 and absorbed>0 then perform public.alert117(t.owner_id,t.id,'shield');end if;
 if b.damage117<=absorbed and dmg>absorbed and absorbed>0 then perform public.alert117(t.owner_id,t.id,'breach');end if;
 UPDATE public.combat_sessions SET shots=shots+1,damage117=dmg,healed117=healed117+heal,hits=least(required_hits,greatest(0,dmg-absorbed)/1000),last_shot=ts WHERE player_id=p.id RETURNING * INTO b;
 IF b.hits>=b.required_hits THEN
  reward:=60+20*least(p.extractor_level,4)+5*greatest(p.extractor_level-4,0)+15*greatest(b.defense_level-1,0);
  UPDATE public.territories SET owner_id=p.id,faction=p.faction,tower_level=1,captured_at=now() WHERE id=b.sector;
  -- Reward at most once per sector per UTC day (including neutral captures).
  INSERT INTO public.mission_events VALUES(p.id,(now() AT TIME ZONE 'UTC')::date,'capture',b.sector) ON CONFLICT DO NOTHING;
  IF NOT FOUND THEN reward:=0; END IF;
  UPDATE public.profiles SET titanium=titanium+reward,xp=xp+CASE WHEN reward>0 THEN 100+public.landmark_bonus_981(b.sector,'xp') ELSE 0 END,level=1+((xp+CASE WHEN reward>0 THEN 100+public.landmark_bonus_981(b.sector,'xp') ELSE 0 END)/1000) WHERE id=p.id RETURNING * INTO p;
  RETURN jsonb_build_object('status','won','defense970',shield970,'hit',hit,'heal117',heal,'remaining117',greatest(0,absorbed-dmg),'hits',b.hits,'shots',b.max_shots-b.shots,'reward',reward,'titanium',p.titanium,'xp',p.xp,'level',p.level);
 END IF;
 RETURN jsonb_build_object('status',CASE WHEN b.shots>=b.max_shots THEN 'lost' ELSE 'active' END,'defense970',shield970,'hit',hit,'heal117',heal,'remaining117',greatest(0,absorbed-dmg),'hits',b.hits,'shots',b.max_shots-b.shots);
END; $function$;
notify pgrst,'reload schema';

COMMIT;
