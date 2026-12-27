-- Tactical Shop 0.9.116. Keep arsenal_971 available during rollout.
ALTER TABLE public.agent_arsenal_971 DROP CONSTRAINT IF EXISTS agent_arsenal_971_owned_check;
ALTER TABLE public.agent_arsenal_971 ADD CONSTRAINT agent_arsenal_971_owned_check CHECK (owned <@ ARRAY['pulse','plasma','railgun','precision','shield','emp','ion','arc','quantum','photon','gravity','fusion','nova','singularity']::text[]);
ALTER TABLE public.agent_arsenal_971 ADD COLUMN IF NOT EXISTS upgrades_116 jsonb NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE public.agent_arsenal_971 ADD COLUMN IF NOT EXISTS devices_116 jsonb NOT NULL DEFAULT '{}'::jsonb;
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
     price:=(ARRAY[500,1000,1500,3000])[lv];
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
     price:=(ARRAY[500,1000,1500,3000])[lv];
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

ALTER TABLE public.combat_sessions DROP CONSTRAINT IF EXISTS combat_sessions_arsenal_971_check;
ALTER TABLE public.combat_sessions ADD CONSTRAINT combat_sessions_arsenal_971_check CHECK (arsenal_971 IN ('pulse','plasma','railgun','precision','shield','emp','ion','arc','quantum','photon','gravity','fusion','nova','singularity'));
ALTER TABLE public.combat_sessions ADD COLUMN IF NOT EXISTS weapon_level_116 integer NOT NULL DEFAULT 1 CHECK(weapon_level_116 BETWEEN 1 AND 5);
ALTER TABLE public.combat_sessions ADD COLUMN IF NOT EXISTS bonus_116 jsonb;
CREATE OR REPLACE FUNCTION public.weapon_stats_116(item text,lv int) RETURNS jsonb
LANGUAGE sql IMMUTABLE STRICT SET search_path='' AS $$
 SELECT jsonb_build_object('aim',aim+CASE WHEN item IN ('precision','shield','emp') THEN 0 ELSE (least(5,greatest(1,lv))-1)*2 END,
 'ammo',ammo,'slow',slow,'double',crit)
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

CREATE OR REPLACE FUNCTION public.begin_combat_963(p_sector text, p_lat double precision, p_lon double precision, p_accuracy double precision, p_fix_time timestamp with time zone, p_speed double precision DEFAULT NULL::double precision)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE gear text; lvl int; perks jsonb; p public.profiles%ROWTYPE; t public.territories%ROWTYPE; b public.combat_sessions%ROWTYPE; old public.combat_sessions%ROWTYPE;
BEGIN
 SELECT * INTO p FROM public.profiles WHERE id=auth.uid() FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Profilo richiesto'; END IF;
 IF public.combat_cell_913(p_lat,p_lon,p_accuracy,p_fix_time,p_speed) IS DISTINCT FROM p_sector THEN RAISE EXCEPTION 'Entra nel settore'; END IF;
 SELECT * INTO t FROM public.territories WHERE id=p_sector;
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
 UPDATE public.combat_sessions SET manual_961=true,hybrid_963=true,arsenal_971=gear,weapon_level_116=lvl,bonus_116=perks,max_shots=max_shots+(perks->>'ammo')::int WHERE player_id=p.id RETURNING * INTO b;
 RETURN jsonb_build_object('battle_id',b.battle_id,'started_at',b.started_at,'server_now',clock_timestamp(),'shots',b.max_shots,'needed',b.required_hits,'tolerance',b.tolerance,'arsenal',b.arsenal_971,'weapon_level',b.weapon_level_116,'bonus',b.bonus_116,'defense_level',b.defense_level,'defense970',(select defense from public.energy_bonus_970(t.id)));
END; $function$;
CREATE OR REPLACE FUNCTION public.fire_combat_963(p_battle uuid, p_yaw double precision, p_pitch double precision, p_elapsed double precision, p_lat double precision, p_lon double precision, p_accuracy double precision, p_fix_time timestamp with time zone, p_speed double precision DEFAULT NULL::double precision)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE perks jsonb; shield970 integer; p public.profiles%ROWTYPE; b public.combat_sessions%ROWTYPE; t public.territories%ROWTYPE; ts timestamptz:=clock_timestamp(); hit boolean; reward integer; phase double precision; wx double precision; wy double precision; tol double precision;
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
 SELECT defense INTO shield970 FROM public.energy_bonus_970(t.id);
 hit:=sqrt(p_yaw*p_yaw+p_pitch*p_pitch)<=tol+5 AND sqrt(power(p_yaw-wx,2)+power(p_pitch-wy,2))<=greatest(1.7,tol*.65)/(1+shield970/100.0);
 UPDATE public.combat_sessions SET shots=shots+1,hits=least(required_hits,hits+CASE WHEN hit THEN CASE WHEN b.shots<(perks->>'double')::int THEN 2 ELSE 1 END ELSE 0 END),last_shot=ts WHERE player_id=p.id RETURNING * INTO b;
 IF b.hits>=b.required_hits THEN
  reward:=60+20*least(p.extractor_level,4)+5*greatest(p.extractor_level-4,0)+15*greatest(b.defense_level-1,0);
  UPDATE public.territories SET owner_id=p.id,faction=p.faction,tower_level=1,captured_at=now() WHERE id=b.sector;
  -- Reward at most once per sector per UTC day (including neutral captures).
  INSERT INTO public.mission_events VALUES(p.id,(now() AT TIME ZONE 'UTC')::date,'capture',b.sector) ON CONFLICT DO NOTHING;
  IF NOT FOUND THEN reward:=0; END IF;
  UPDATE public.profiles SET titanium=titanium+reward,xp=xp+CASE WHEN reward>0 THEN 100+public.landmark_bonus_981(b.sector,'xp') ELSE 0 END,level=1+((xp+CASE WHEN reward>0 THEN 100+public.landmark_bonus_981(b.sector,'xp') ELSE 0 END)/1000) WHERE id=p.id RETURNING * INTO p;
  RETURN jsonb_build_object('status','won','defense970',shield970,'hit',hit,'hits',b.hits,'shots',b.max_shots-b.shots,'reward',reward,'titanium',p.titanium,'xp',p.xp,'level',p.level);
 END IF;
 RETURN jsonb_build_object('status',CASE WHEN b.shots>=b.max_shots THEN 'lost' ELSE 'active' END,'defense970',shield970,'hit',hit,'hits',b.hits,'shots',b.max_shots-b.shots);
END; $function$;
NOTIFY pgrst,'reload schema';
