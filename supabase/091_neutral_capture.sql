BEGIN;
-- Neutral capture only. No direct writes to player balances or territories.
CREATE TABLE public.capture_cooldowns (
  player_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  last_capture timestamptz NOT NULL
);
ALTER TABLE public.capture_cooldowns ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.capture_cooldowns FROM PUBLIC, anon, authenticated;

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
  UPDATE public.profiles SET titanium=titanium+80,xp=xp+100,
    level=1+((xp+100)/1000) WHERE id=uid RETURNING * INTO prof;
  INSERT INTO public.capture_cooldowns VALUES(uid,now())
  ON CONFLICT(player_id) DO UPDATE SET last_capture=excluded.last_capture;
  RETURN jsonb_build_object('sector',cell,'titanium',prof.titanium,'xp',prof.xp,'level',prof.level);
END;
$$;
REVOKE ALL ON FUNCTION public.capture_neutral(double precision,double precision,double precision,timestamptz,double precision) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.capture_neutral(double precision,double precision,double precision,timestamptz,double precision) TO authenticated;
COMMIT;
