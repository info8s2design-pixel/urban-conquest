REVOKE EXECUTE ON FUNCTION public.rls_auto_enable() FROM PUBLIC,anon,authenticated;
CREATE TABLE IF NOT EXISTS public.travel_922(
 player_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
 meters double precision NOT NULL DEFAULT 0 CHECK(meters>=0),
 lat double precision, lon double precision, accuracy double precision,
 fix_at timestamptz, received_at timestamptz
);
ALTER TABLE public.travel_922 ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.travel_922 FROM PUBLIC,anon,authenticated;
CREATE OR REPLACE FUNCTION public.track_walk_922(p_lat double precision,p_lon double precision,p_accuracy double precision,p_fix_time timestamptz,p_speed double precision DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE u uuid:=auth.uid(); r public.travel_922%ROWTYPE; ts timestamptz:=clock_timestamp(); elapsed double precision; distance_m double precision; added double precision:=0;
BEGIN
 IF u IS NULL OR NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=u) THEN RAISE EXCEPTION 'profile_required'; END IF;
 IF p_lat IS NULL OR p_lon IS NULL OR p_accuracy IS NULL OR p_fix_time IS NULL OR NOT(p_lat BETWEEN -85.05 AND 85.05) OR NOT(p_lon>=-180 AND p_lon<180) OR NOT(p_accuracy>0 AND p_accuracy<=20) OR p_fix_time<ts-interval '20 seconds' OR p_fix_time>ts+interval '5 seconds' OR (p_speed IS NOT NULL AND NOT(p_speed>=0 AND p_speed<2.8)) THEN RAISE EXCEPTION 'GPS non valido'; END IF;
 INSERT INTO public.travel_922(player_id) VALUES(u) ON CONFLICT DO NOTHING;
 SELECT * INTO r FROM public.travel_922 WHERE player_id=u FOR UPDATE;
 IF r.received_at IS NOT NULL AND r.received_at>ts-interval '8 seconds' THEN RETURN jsonb_build_object('meters',r.meters,'accepted',false); END IF;
 IF r.fix_at IS NOT NULL AND p_fix_time<=r.fix_at THEN RETURN jsonb_build_object('meters',r.meters,'accepted',false); END IF;
 IF r.fix_at IS NOT NULL AND r.received_at>=ts-interval '45 seconds' THEN
 elapsed:=least(extract(epoch FROM p_fix_time-r.fix_at),extract(epoch FROM ts-r.received_at));
 distance_m:=extensions.st_distance(extensions.st_setsrid(extensions.st_makepoint(r.lon,r.lat),4326)::extensions.geography,extensions.st_setsrid(extensions.st_makepoint(p_lon,p_lat),4326)::extensions.geography);
 IF elapsed BETWEEN 8 AND 45 AND distance_m>=greatest(8,(p_accuracy+r.accuracy)*0.6) AND distance_m<=elapsed*2.8 THEN added:=distance_m; END IF;
 END IF;
 UPDATE public.travel_922 SET meters=meters+added,lat=p_lat,lon=p_lon,accuracy=p_accuracy,fix_at=p_fix_time,received_at=ts WHERE player_id=u RETURNING * INTO r;
 RETURN jsonb_build_object('meters',r.meters,'accepted',true,'added',added);
END; $$;
REVOKE ALL ON FUNCTION public.track_walk_922(double precision,double precision,double precision,timestamptz,double precision) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.track_walk_922(double precision,double precision,double precision,timestamptz,double precision) TO authenticated;