BEGIN;
-- Cosmetic rewards are derived from immutable, closed-season scores.
-- No claim, currency update, scheduled job, or new writable table.
CREATE INDEX season_points136_player ON public.season_points133(player_id,season,faction);
CREATE FUNCTION public.season_rewards136() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
DECLARE u uuid:=auth.uid(); closed int:=greatest(0,((now() AT TIME ZONE 'UTC')::date-date '2027-01-01')/30);
BEGIN
 IF u IS NULL OR NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=u) THEN RAISE EXCEPTION 'profile_required'; END IF;
 RETURN jsonb_build_object('rewards',coalesce((
 WITH own AS (SELECT season,faction,sum(points) AS pts FROM public.season_points133 WHERE player_id=u AND season<=closed GROUP BY season,faction),
 totals AS (SELECT season,sum(pts) AS pts FROM own GROUP BY season HAVING sum(pts)>=100),
 faction_totals AS (SELECT s.season,s.faction,sum(s.points) AS pts FROM public.season_points133 s JOIN totals t ON t.season=s.season GROUP BY s.season,s.faction),
 winners AS (SELECT season,faction,pts,rank() OVER(PARTITION BY season ORDER BY pts DESC) AS place FROM faction_totals)
 SELECT jsonb_agg(jsonb_build_object('season',t.season,'points',t.pts,'tier',CASE WHEN t.pts>=1500 THEN 'gold' WHEN t.pts>=500 THEN 'silver' ELSE 'bronze' END,
 'champion',EXISTS(SELECT 1 FROM own o JOIN winners w ON w.season=o.season AND w.faction=o.faction WHERE o.season=t.season AND o.pts>=100 AND w.place=1 AND w.pts>0),
 'end',date '2027-01-01'+t.season*30) ORDER BY t.season DESC) FROM totals t
 ),'[]'::jsonb),'closed',closed);
END $$;
REVOKE ALL ON FUNCTION public.season_rewards136() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.season_rewards136() TO authenticated;
NOTIFY pgrst,'reload schema';
COMMIT;
