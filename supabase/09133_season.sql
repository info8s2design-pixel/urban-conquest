BEGIN;
CREATE TABLE public.season_points133(
 season integer NOT NULL CHECK(season>=1), player_id uuid NOT NULL,
 faction smallint NOT NULL CHECK(faction BETWEEN 0 AND 3), sector text NOT NULL,
 kind text NOT NULL CHECK(kind IN ('neutral','enemy','upgrade')),
 day date NOT NULL, points integer NOT NULL CHECK(points IN (5,10,30)),
 PRIMARY KEY(season,player_id,sector,kind,day)
);
ALTER TABLE public.season_points133 ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.season_points133 FROM PUBLIC,anon,authenticated;
CREATE INDEX season_points133_faction ON public.season_points133(season,faction);
CREATE OR REPLACE FUNCTION public.season_capture133() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE uid uuid:=auth.uid(); d date:=(now() AT TIME ZONE 'UTC')::date;
 s integer:=1+(d-date '2027-01-01')/30; k text; pts integer;
BEGIN
 IF d<date '2027-01-01' OR uid IS NULL OR NEW.owner_id IS DISTINCT FROM uid OR NEW.faction NOT BETWEEN 0 AND 3 THEN RETURN NEW; END IF;
 IF TG_OP='INSERT' THEN k:='neutral';pts:=10;
 ELSIF OLD.faction IS DISTINCT FROM NEW.faction THEN k:='enemy';pts:=30;
 ELSIF OLD.owner_id=NEW.owner_id AND NEW.tower_level>OLD.tower_level THEN k:='upgrade';pts:=5;
 ELSE RETURN NEW; END IF;
 -- Serialize awards per player to make daily caps concurrency-safe.
 PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(uid::text,133));
 IF (SELECT count(*) FROM public.season_points133 WHERE season=s AND player_id=uid AND day=d)>=30 THEN RETURN NEW; END IF;
 -- A sector can only award a capture once per agent per UTC day, regardless of type.
 IF k<>'upgrade' AND EXISTS(SELECT 1 FROM public.season_points133 WHERE season=s AND player_id=uid AND sector=NEW.id AND day=d AND kind IN ('neutral','enemy')) THEN RETURN NEW; END IF;
 INSERT INTO public.season_points133 VALUES(s,uid,NEW.faction,NEW.id,k,d,pts) ON CONFLICT DO NOTHING;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.season_capture133() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER season_capture133 AFTER INSERT OR UPDATE OF faction,owner_id,tower_level ON public.territories FOR EACH ROW EXECUTE FUNCTION public.season_capture133();
CREATE OR REPLACE FUNCTION public.season_state133(p_season integer DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
DECLARE uid uuid:=auth.uid(); d date:=(now() AT TIME ZONE 'UTC')::date;
 current_s integer:=greatest(1,1+(d-date '2027-01-01')/30); s integer; starts date; result jsonb;
BEGIN
 IF uid IS NULL OR NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=uid) THEN RAISE EXCEPTION 'profile_required'; END IF;
 s:=coalesce(p_season,current_s);
 IF s<1 OR s>current_s THEN RAISE EXCEPTION 'season_invalid'; END IF;
 starts:=date '2027-01-01'+(s-1)*30;
 SELECT jsonb_build_object('season',s,'current',current_s,'start',starts,'end',starts+30,'now',now(),'factions',
 (SELECT jsonb_agg(jsonb_build_object('faction',f,'points',coalesce(t.points,0)) ORDER BY f) FROM generate_series(0,3) f LEFT JOIN (SELECT faction,sum(points) points FROM public.season_points133 WHERE season=s GROUP BY faction)t ON t.faction=f),
 'me',coalesce((SELECT sum(points) FROM public.season_points133 WHERE season=s AND player_id=uid),0)) INTO result;
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.season_state133(integer) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.season_state133(integer) TO authenticated;
NOTIFY pgrst,'reload schema';
COMMIT;
