-- Energy Network 0.9.70. Uses the same axial coordinates as neighbors954.
create table if not exists public.energy_carry_970(
 player_id uuid primary key references public.profiles(id) on delete cascade,
 cents integer not null check(cents between 0 and 99)
);
alter table public.energy_carry_970 enable row level security;
revoke all on public.energy_carry_970 from public,anon,authenticated;

create or replace function public.energy_neighbors_970(k text)
returns setof text language sql immutable strict parallel safe set search_path='' as $$
 select (split_part(k,':',1)::bigint+x)::text||':'||(split_part(k,':',2)::bigint+y)::text
 from (values (1,0),(0,1),(1,-1),(-1,0),(0,-1),(-1,1)) as d(x,y)
 where k ~ '^-?[0-9]{1,10}:-?[0-9]{1,10}$'
$$;
create or replace function public.energy_rates_970(n int)
returns table(defense int,production int) language sql immutable strict set search_path='' as $$
 select case when n>=20 then 30 when n>=10 then 20 when n>=5 then 15 when n>=3 then 10 when n=2 then 5 else 0 end,
 case when n>=20 then 25 when n>=10 then 20 when n>=5 then 15 when n>=3 then 10 when n=2 then 5 else 0 end
$$;
create or replace function public.energy_bonus_970(k text)
returns table(defense int,production int) language sql stable set search_path='' as $$
 with recursive net(id,faction) as (
 select id,faction from public.territories where id=k
 union
 select t.id,t.faction from net n cross join lateral public.energy_neighbors_970(n.id) a(id)
 join public.territories t on t.id=a.id and t.faction=n.faction
 ), limited as (select id from net limit 20)
 select * from public.energy_rates_970((select count(*)::int from limited))
$$;
-- One consistent snapshot. Remote extensions carry topology only.
create or replace function public.energy_area_970(p_lat float8,p_lon float8)
returns jsonb language sql stable security definer set search_path='' as $$
 with recursive area as (
 select id,latitude,longitude,faction,tower_level,owner_id from public.territories
 where auth.uid() is not null and latitude between p_lat-.018 and p_lat+.018
 and abs(longitude-p_lon)<=least(.25,.018/greatest(.08,cos(radians(p_lat)))) order by id limit 1000
 ), net(id,faction) as (
 select id,faction from area
 union
 select t.id,t.faction from net n cross join lateral public.energy_neighbors_970(n.id) a(id)
 join public.territories t on t.id=a.id and t.faction=n.faction
 )
 select jsonb_build_object('rows',coalesce((select jsonb_agg(a) from area a),'[]'::jsonb),
 'extensions',coalesce((select jsonb_agg(jsonb_build_array(t.id,t.faction,t.tower_level)) from net join public.territories t using(id) where not exists(select 1 from area where area.id=t.id)),'[]'::jsonb),
 'carry',coalesce((select cents from public.energy_carry_970 where player_id=auth.uid()),0))
$$;
revoke all on function public.energy_neighbors_970(text),public.energy_rates_970(int),public.energy_bonus_970(text),public.energy_area_970(float8,float8) from public,anon,authenticated;
grant execute on function public.energy_area_970(float8,float8) to authenticated;

CREATE OR REPLACE FUNCTION public.fire_combat_913(p_battle uuid, p_lat double precision, p_lon double precision, p_accuracy double precision, p_fix_time timestamp with time zone, p_speed double precision DEFAULT NULL::double precision)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE shield970 integer; p public.profiles%ROWTYPE; b public.combat_sessions%ROWTYPE; t public.territories%ROWTYPE; ts timestamptz:=clock_timestamp(); hit boolean; reward integer;
BEGIN
 SELECT * INTO p FROM public.profiles WHERE id=auth.uid() FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Profilo richiesto'; END IF;
 SELECT * INTO b FROM public.combat_sessions WHERE player_id=p.id AND battle_id=p_battle FOR UPDATE;
 IF NOT FOUND OR b.manual_961 OR b.started_at<ts-interval '60 seconds' OR b.shots>=b.max_shots OR b.hits>=b.required_hits THEN RAISE EXCEPTION 'Battaglia terminata'; END IF;
 IF public.combat_cell_913(p_lat,p_lon,p_accuracy,p_fix_time,p_speed) IS DISTINCT FROM b.sector THEN RAISE EXCEPTION 'Posizione non valida'; END IF;
 IF coalesce(b.last_shot,b.started_at)>ts-interval '400 milliseconds' THEN RAISE EXCEPTION 'Impulso troppo rapido'; END IF;
 SELECT * INTO t FROM public.territories WHERE id=b.sector FOR UPDATE;
 IF NOT FOUND OR t.owner_id IS DISTINCT FROM b.defender OR t.tower_level<>b.defense_level OR t.faction=p.faction THEN RAISE EXCEPTION 'Territorio cambiato'; END IF;
 SELECT defense INTO shield970 FROM public.energy_bonus_970(t.id);
 hit:=abs(48*sin(extract(epoch FROM ts-b.started_at)*1000/410))<=b.tolerance/(1+shield970/100.0);
 UPDATE public.combat_sessions SET shots=shots+1,hits=hits+CASE WHEN hit THEN 1 ELSE 0 END,last_shot=ts WHERE player_id=p.id RETURNING * INTO b;
 IF b.hits>=b.required_hits THEN
  reward:=60+20*least(p.extractor_level,4)+5*greatest(p.extractor_level-4,0)+15*greatest(b.defense_level-1,0);
  UPDATE public.territories SET owner_id=p.id,faction=p.faction,tower_level=1,captured_at=now() WHERE id=b.sector;
  -- Reward at most once per sector per UTC day (including neutral captures).
  INSERT INTO public.mission_events VALUES(p.id,(now() AT TIME ZONE 'UTC')::date,'capture',b.sector) ON CONFLICT DO NOTHING;
  IF NOT FOUND THEN reward:=0; END IF;
  UPDATE public.profiles SET titanium=titanium+reward,xp=xp+CASE WHEN reward>0 THEN 100 ELSE 0 END,level=1+((xp+CASE WHEN reward>0 THEN 100 ELSE 0 END)/1000) WHERE id=p.id RETURNING * INTO p;
  RETURN jsonb_build_object('status','won','defense970',shield970,'hit',hit,'hits',b.hits,'shots',b.max_shots-b.shots,'reward',reward,'titanium',p.titanium,'xp',p.xp,'level',p.level);
 END IF;
 RETURN jsonb_build_object('status',CASE WHEN b.shots>=b.max_shots THEN 'lost' ELSE 'active' END,'defense970',shield970,'hit',hit,'hits',b.hits,'shots',b.max_shots-b.shots);
END; $function$
;

CREATE OR REPLACE FUNCTION public.fire_combat_961(p_battle uuid, p_yaw double precision, p_pitch double precision, p_lat double precision, p_lon double precision, p_accuracy double precision, p_fix_time timestamp with time zone, p_speed double precision DEFAULT NULL::double precision)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE shield970 integer; p public.profiles%ROWTYPE; b public.combat_sessions%ROWTYPE; t public.territories%ROWTYPE; ts timestamptz:=clock_timestamp(); hit boolean; reward integer;
BEGIN
 SELECT * INTO p FROM public.profiles WHERE id=auth.uid() FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Profilo richiesto'; END IF;
 SELECT * INTO b FROM public.combat_sessions WHERE player_id=p.id AND battle_id=p_battle FOR UPDATE;
 IF NOT FOUND OR NOT b.manual_961 OR b.hybrid_963 OR b.started_at<ts-interval '60 seconds' OR b.shots>=b.max_shots OR b.hits>=b.required_hits THEN RAISE EXCEPTION 'Battaglia terminata'; END IF;
 IF public.combat_cell_913(p_lat,p_lon,p_accuracy,p_fix_time,p_speed) IS DISTINCT FROM b.sector THEN RAISE EXCEPTION 'Posizione non valida'; END IF;
 IF coalesce(b.last_shot,b.started_at)>ts-interval '400 milliseconds' THEN RAISE EXCEPTION 'Impulso troppo rapido'; END IF;
 SELECT * INTO t FROM public.territories WHERE id=b.sector FOR UPDATE;
 IF NOT FOUND OR t.owner_id IS DISTINCT FROM b.defender OR t.tower_level<>b.defense_level OR t.faction=p.faction THEN RAISE EXCEPTION 'Territorio cambiato'; END IF;
 IF p_yaw IS NULL OR p_pitch IS NULL OR NOT (p_yaw BETWEEN -180 AND 180 AND p_pitch BETWEEN -90 AND 90) THEN RAISE EXCEPTION 'Mira non valida'; END IF;
 SELECT defense INTO shield970 FROM public.energy_bonus_970(t.id);
 hit:=sqrt(p_yaw*p_yaw+p_pitch*p_pitch)<=greatest(3,b.tolerance/3)/(1+shield970/100.0);
 UPDATE public.combat_sessions SET shots=shots+1,hits=hits+CASE WHEN hit THEN 1 ELSE 0 END,last_shot=ts WHERE player_id=p.id RETURNING * INTO b;
 IF b.hits>=b.required_hits THEN
  reward:=60+20*least(p.extractor_level,4)+5*greatest(p.extractor_level-4,0)+15*greatest(b.defense_level-1,0);
  UPDATE public.territories SET owner_id=p.id,faction=p.faction,tower_level=1,captured_at=now() WHERE id=b.sector;
  -- Reward at most once per sector per UTC day (including neutral captures).
  INSERT INTO public.mission_events VALUES(p.id,(now() AT TIME ZONE 'UTC')::date,'capture',b.sector) ON CONFLICT DO NOTHING;
  IF NOT FOUND THEN reward:=0; END IF;
  UPDATE public.profiles SET titanium=titanium+reward,xp=xp+CASE WHEN reward>0 THEN 100 ELSE 0 END,level=1+((xp+CASE WHEN reward>0 THEN 100 ELSE 0 END)/1000) WHERE id=p.id RETURNING * INTO p;
  RETURN jsonb_build_object('status','won','defense970',shield970,'hit',hit,'hits',b.hits,'shots',b.max_shots-b.shots,'reward',reward,'titanium',p.titanium,'xp',p.xp,'level',p.level);
 END IF;
 RETURN jsonb_build_object('status',CASE WHEN b.shots>=b.max_shots THEN 'lost' ELSE 'active' END,'defense970',shield970,'hit',hit,'hits',b.hits,'shots',b.max_shots-b.shots);
END; $function$
;

CREATE OR REPLACE FUNCTION public.fire_combat_963(p_battle uuid, p_yaw double precision, p_pitch double precision, p_elapsed double precision, p_lat double precision, p_lon double precision, p_accuracy double precision, p_fix_time timestamp with time zone, p_speed double precision DEFAULT NULL::double precision)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE shield970 integer; p public.profiles%ROWTYPE; b public.combat_sessions%ROWTYPE; t public.territories%ROWTYPE; ts timestamptz:=clock_timestamp(); hit boolean; reward integer; phase double precision; wx double precision; wy double precision; tol double precision;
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
 phase:=p_elapsed*(.0015+b.defense_level*.00012);
 wx:=4*sin(phase); wy:=CASE WHEN b.defense_level<3 THEN 0 ELSE 3*cos(phase*CASE WHEN b.defense_level>=5 THEN 1.45 ELSE 1 END) END;
 tol:=greatest(3,b.tolerance/3);
 SELECT defense INTO shield970 FROM public.energy_bonus_970(t.id);
 hit:=sqrt(p_yaw*p_yaw+p_pitch*p_pitch)<=tol+5 AND sqrt(power(p_yaw-wx,2)+power(p_pitch-wy,2))<=greatest(1.7,tol*.65)/(1+shield970/100.0);
 UPDATE public.combat_sessions SET shots=shots+1,hits=hits+CASE WHEN hit THEN 1 ELSE 0 END,last_shot=ts WHERE player_id=p.id RETURNING * INTO b;
 IF b.hits>=b.required_hits THEN
  reward:=60+20*least(p.extractor_level,4)+5*greatest(p.extractor_level-4,0)+15*greatest(b.defense_level-1,0);
  UPDATE public.territories SET owner_id=p.id,faction=p.faction,tower_level=1,captured_at=now() WHERE id=b.sector;
  -- Reward at most once per sector per UTC day (including neutral captures).
  INSERT INTO public.mission_events VALUES(p.id,(now() AT TIME ZONE 'UTC')::date,'capture',b.sector) ON CONFLICT DO NOTHING;
  IF NOT FOUND THEN reward:=0; END IF;
  UPDATE public.profiles SET titanium=titanium+reward,xp=xp+CASE WHEN reward>0 THEN 100 ELSE 0 END,level=1+((xp+CASE WHEN reward>0 THEN 100 ELSE 0 END)/1000) WHERE id=p.id RETURNING * INTO p;
  RETURN jsonb_build_object('status','won','defense970',shield970,'hit',hit,'hits',b.hits,'shots',b.max_shots-b.shots,'reward',reward,'titanium',p.titanium,'xp',p.xp,'level',p.level);
 END IF;
 RETURN jsonb_build_object('status',CASE WHEN b.shots>=b.max_shots THEN 'lost' ELSE 'active' END,'defense970',shield970,'hit',hit,'hits',b.hits,'shots',b.max_shots-b.shots);
END; $function$
;

CREATE OR REPLACE FUNCTION public.tower_action_913(p_action text, p_sector text, p_lat double precision, p_lon double precision, p_accuracy double precision, p_fix_time timestamp with time zone, p_speed double precision DEFAULT NULL::double precision)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE prod integer; units integer; payout integer; p public.profiles%ROWTYPE; t public.territories%ROWTYPE; price integer;
BEGIN
 SELECT * INTO p FROM public.profiles WHERE id=auth.uid() FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Profilo richiesto'; END IF;
 IF p_action IS DISTINCT FROM 'upgrade' THEN IF public.combat_cell_913(p_lat,p_lon,p_accuracy,p_fix_time,p_speed) IS DISTINCT FROM p_sector THEN RAISE EXCEPTION 'Entra nel settore'; END IF; END IF;
 SELECT * INTO t FROM public.territories WHERE id=p_sector FOR UPDATE;
 IF NOT FOUND OR t.faction<>p.faction THEN RAISE EXCEPTION 'Settore non alleato'; END IF;
 IF p_action='upgrade' THEN
  IF t.owner_id IS DISTINCT FROM p.id THEN RAISE EXCEPTION 'Solo il proprietario può rinforzare'; END IF;
  IF t.tower_level>=10 THEN RAISE EXCEPTION 'Torre al massimo'; END IF;
  price:=(ARRAY[60,120,240,400,650,1000,1500,2200,3200])[t.tower_level];
  IF p.titanium<price THEN RAISE EXCEPTION 'Titanio insufficiente'; END IF;
  UPDATE public.territories SET tower_level=tower_level+1 WHERE id=t.id;
  UPDATE public.profiles SET titanium=titanium-price WHERE id=p.id;
  INSERT INTO public.mission_events VALUES(p.id,(now() AT TIME ZONE 'UTC')::date,'upgrade',t.id||':'||(t.tower_level+1)) ON CONFLICT DO NOTHING;
 ELSIF p_action='collect' THEN
  INSERT INTO public.resource_claims VALUES(p.id,t.id,(now() AT TIME ZONE 'UTC')::date) ON CONFLICT DO NOTHING;
  IF NOT FOUND THEN RAISE EXCEPTION 'Risorse già raccolte oggi'; END IF;
  SELECT production INTO prod FROM public.energy_bonus_970(t.id);
  units:=25*(100+prod)+coalesce((select cents from public.energy_carry_970 where player_id=p.id),0);
  payout:=units/100;
  INSERT INTO public.energy_carry_970 VALUES (p.id,units%100)
  ON CONFLICT(player_id) DO UPDATE SET cents=excluded.cents;
  UPDATE public.profiles SET titanium=titanium+payout WHERE id=p.id;
  RETURN public.progression_state() || jsonb_build_object('reward970',payout,'carry970',units%100,'production970',prod);
 ELSE RAISE EXCEPTION 'Azione non valida'; END IF;
 RETURN public.progression_state();
END; $function$
;
notify pgrst,'reload schema';

