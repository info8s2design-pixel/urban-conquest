BEGIN;
ALTER TABLE public.profiles
 ADD COLUMN IF NOT EXISTS extractor_level smallint NOT NULL DEFAULT 1 CHECK(extractor_level BETWEEN 1 AND 4),
 ADD COLUMN IF NOT EXISTS shield_level smallint NOT NULL DEFAULT 1 CHECK(shield_level BETWEEN 1 AND 4),
 ADD COLUMN IF NOT EXISTS radar_level smallint NOT NULL DEFAULT 1 CHECK(radar_level BETWEEN 1 AND 4);
CREATE TABLE IF NOT EXISTS public.mission_events(
 player_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
 mission_day date NOT NULL, kind text NOT NULL CHECK(kind IN ('capture','upgrade')),
 sector text NOT NULL, PRIMARY KEY(player_id,mission_day,kind,sector)
);
CREATE TABLE IF NOT EXISTS public.mission_claims(
 player_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
 mission_day date NOT NULL, mission text NOT NULL,
 PRIMARY KEY(player_id,mission_day,mission)
);
ALTER TABLE public.mission_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mission_claims ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.mission_events,public.mission_claims FROM PUBLIC,anon,authenticated;
REVOKE UPDATE (extractor_level,shield_level,radar_level,titanium,xp,level) ON public.profiles FROM PUBLIC,anon,authenticated;
CREATE OR REPLACE FUNCTION public.progression_state() RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE p public.profiles%ROWTYPE; today date := (now() AT TIME ZONE 'UTC')::date; captures int; upgrades int; claims jsonb;
BEGIN
 SELECT * INTO p FROM public.profiles WHERE id=auth.uid();
 IF NOT FOUND THEN RAISE EXCEPTION 'Profile required'; END IF;
 SELECT count(*) FILTER(WHERE kind='capture'),count(*) FILTER(WHERE kind='upgrade') INTO captures,upgrades FROM public.mission_events WHERE player_id=p.id AND mission_day=today;
 SELECT coalesce(jsonb_agg(mission),'[]'::jsonb) INTO claims FROM public.mission_claims WHERE player_id=p.id AND mission_day=today;
 RETURN jsonb_build_object('titanium',p.titanium,'xp',p.xp,'level',p.level,'levels',jsonb_build_array(p.extractor_level,p.shield_level,p.radar_level),'day',today,'captures',captures,'upgrades',upgrades,'claims',claims);
END; $$;
CREATE OR REPLACE FUNCTION public.buy_core_upgrade(p_kind text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE p public.profiles%ROWTYPE; lv int; price int;
BEGIN
 SELECT * INTO p FROM public.profiles WHERE id=auth.uid() FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Profile required'; END IF;
 lv:=CASE p_kind WHEN 'extractor' THEN p.extractor_level WHEN 'shield' THEN p.shield_level WHEN 'radar' THEN p.radar_level ELSE NULL END;
 IF lv IS NULL OR lv>=4 THEN RAISE EXCEPTION 'Invalid or max upgrade'; END IF;
 price:=(ARRAY[120,200,320])[lv];
 IF p.titanium<price THEN RAISE EXCEPTION 'Titanio insufficiente'; END IF;
 UPDATE public.profiles SET titanium=titanium-price,
 extractor_level=extractor_level+CASE WHEN p_kind='extractor' THEN 1 ELSE 0 END,
 shield_level=shield_level+CASE WHEN p_kind='shield' THEN 1 ELSE 0 END,
 radar_level=radar_level+CASE WHEN p_kind='radar' THEN 1 ELSE 0 END WHERE id=p.id;
 INSERT INTO public.mission_events VALUES(p.id,(now() AT TIME ZONE 'UTC')::date,'upgrade',p_kind||':'||(lv+1)) ON CONFLICT DO NOTHING;
 RETURN public.progression_state();
END; $$;
CREATE OR REPLACE FUNCTION public.claim_daily_mission(p_mission text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE p public.profiles%ROWTYPE; today date:=(now() AT TIME ZONE 'UTC')::date; kind_needed text; target_count int; reward int; actual int; inserted int;
BEGIN
 SELECT * INTO p FROM public.profiles WHERE id=auth.uid() FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Profile required'; END IF;
 CASE p_mission WHEN 'capture3' THEN kind_needed:='capture';target_count:=3;reward:=100;
 WHEN 'capture5' THEN kind_needed:='capture';target_count:=5;reward:=200;
 ELSE RAISE EXCEPTION 'Unknown mission'; END CASE;
 SELECT count(*) INTO actual FROM public.mission_events WHERE player_id=p.id AND mission_day=today AND kind=kind_needed;
 IF actual<target_count THEN RAISE EXCEPTION 'Mission incomplete'; END IF;
 INSERT INTO public.mission_claims VALUES(p.id,today,p_mission) ON CONFLICT DO NOTHING;
 GET DIAGNOSTICS inserted=ROW_COUNT;
 IF inserted=0 THEN RAISE EXCEPTION 'Already claimed'; END IF;
 UPDATE public.profiles SET titanium=titanium+reward WHERE id=p.id;
 RETURN public.progression_state();
END; $$;
REVOKE ALL ON FUNCTION public.progression_state(),public.buy_core_upgrade(text),public.claim_daily_mission(text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.progression_state(),public.buy_core_upgrade(text),public.claim_daily_mission(text) TO authenticated;
CREATE OR REPLACE FUNCTION public.capture_neutral(
  p_lat double precision, p_lon double precision,
  p_accuracy double precision, p_fix_time timestamptz,
  p_speed double precision DEFAULT NULL
) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  uid uuid := auth.uid();
  prof public.profiles%ROWTYPE;
  x double precision; z double precision;
  q0 integer; r0 integer; q integer; r integer;
  cell text; center_lat double precision; center_lon double precision;
  changed integer; last_time timestamptz;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
  IF p_lat IS NULL OR p_lon IS NULL OR p_accuracy IS NULL OR p_fix_time IS NULL
    OR NOT (p_lat BETWEEN -85.05 AND 85.05)
    OR NOT (p_lon >= -180 AND p_lon < 180)
    OR NOT (p_accuracy > 0 AND p_accuracy <= 25)
    OR p_fix_time < now() - interval '20 seconds'
    OR p_fix_time > now() + interval '5 seconds'
    OR (p_speed IS NOT NULL AND NOT (p_speed >= 0 AND p_speed < 2.8))
  THEN RAISE EXCEPTION 'GPS fix invalid'; END IF;
  SELECT * INTO prof FROM public.profiles WHERE id=uid FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Create online profile first'; END IF;
  SELECT last_capture INTO last_time FROM public.capture_cooldowns WHERE player_id=uid;
  IF last_time > now() - interval '15 seconds' THEN
    RAISE EXCEPTION 'Capture cooldown'; END IF;
  x := radians(p_lon)*6378137.0/61.0;
  z := asinh(tan(radians(p_lat)))*6378137.0/61.0;
  q0 := floor(x/sqrt(3.0)-z/3.0+0.5);
  r0 := floor(z/1.5+0.5);
  SELECT a,b INTO q,r
  FROM generate_series(q0-1,q0+1) a CROSS JOIN generate_series(r0-1,r0+1) b
  ORDER BY power(x-(a+b/2.0)*sqrt(3.0),2)+power(z-b*1.5,2),a,b LIMIT 1;
  cell := q::text||':'||r::text;
  center_lon := degrees(61.0*sqrt(3.0)*(q+r/2.0)/6378137.0);
  center_lat := degrees(atan(sinh(1.5*61.0*r/6378137.0)));
  IF NOT(center_lon BETWEEN -180 AND 180) THEN RAISE EXCEPTION 'Sector outside map'; END IF;
  INSERT INTO public.territories(id,latitude,longitude,faction,owner_id)
  VALUES(cell,center_lat,center_lon,prof.faction,uid)
  ON CONFLICT(id) DO NOTHING;
  GET DIAGNOSTICS changed = ROW_COUNT;
  IF changed=0 THEN RAISE EXCEPTION 'Sector already owned'; END IF;
  UPDATE public.profiles SET titanium=titanium+60+20*prof.extractor_level,xp=xp+100,
    level=1+((xp+100)/1000) WHERE id=uid RETURNING * INTO prof;
  INSERT INTO public.capture_cooldowns VALUES(uid,now())
  ON CONFLICT(player_id) DO UPDATE SET last_capture=excluded.last_capture;
  INSERT INTO public.mission_events(player_id,mission_day,kind,sector) VALUES(uid,(now() AT TIME ZONE 'UTC')::date,'capture',cell) ON CONFLICT DO NOTHING;
  RETURN jsonb_build_object('reward',60+20*prof.extractor_level,'sector',cell,'titanium',prof.titanium,'xp',prof.xp,'level',prof.level);
END;
$$;
REVOKE ALL ON FUNCTION public.capture_neutral(double precision,double precision,double precision,timestamptz,double precision) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.capture_neutral(double precision,double precision,double precision,timestamptz,double precision) TO authenticated;

COMMIT;
