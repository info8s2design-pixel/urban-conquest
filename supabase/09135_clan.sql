BEGIN;
-- Snapshot membership at scoring time, not at leaderboard read time.
ALTER TABLE public.season_points133 ADD COLUMN clan_tag text;
CREATE INDEX season_points135_clan ON public.season_points133(season,clan_tag,player_id) WHERE clan_tag IS NOT NULL;
CREATE FUNCTION public.season_clan_stamp135() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 SELECT tag INTO NEW.clan_tag FROM public.clan_members_916 WHERE agent=NEW.player_id;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.season_clan_stamp135() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER season_clan_stamp135 BEFORE INSERT ON public.season_points133 FOR EACH ROW EXECUTE FUNCTION public.season_clan_stamp135();
-- Only the caller's current clan is exposed. Names are restricted to current members.
CREATE FUNCTION public.clan_season135() RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
DECLARE u uuid:=auth.uid(); clan text; s integer:=greatest(1,1+((now() AT TIME ZONE 'UTC')::date-date '2027-01-01')/30);
BEGIN
 IF u IS NULL THEN RAISE EXCEPTION 'profile_required'; END IF;
 SELECT tag INTO clan FROM public.clan_members_916 WHERE agent=u;
 IF clan IS NULL THEN RETURN jsonb_build_object('tag',null,'season',s,'total',0,'me',0,'members','[]'::jsonb); END IF;
 RETURN jsonb_build_object('tag',clan,'season',s,
 'total',coalesce((SELECT sum(points) FROM public.season_points133 WHERE season=s AND clan_tag=clan),0),
 'me',coalesce((SELECT sum(points) FROM public.season_points133 WHERE season=s AND clan_tag=clan AND player_id=u),0),
 'members',coalesce((SELECT jsonb_agg(jsonb_build_object('name',name,'points',pts,'me',me) ORDER BY pts DESC,name,me DESC)
 FROM (SELECT p.agent_name AS name,coalesce(sum(sp.points),0) AS pts,m.agent=u AS me
 FROM public.clan_members_916 m JOIN public.profiles p ON p.id=m.agent
 LEFT JOIN public.season_points133 sp ON sp.player_id=m.agent AND sp.season=s AND sp.clan_tag=clan
 WHERE m.tag=clan GROUP BY m.agent,p.agent_name) rows),'[]'::jsonb));
END $$;
REVOKE ALL ON FUNCTION public.clan_season135() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.clan_season135() TO authenticated;
NOTIFY pgrst,'reload schema';
COMMIT;
