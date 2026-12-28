BEGIN;
CREATE TABLE public.event_actions134(
 event_day date NOT NULL, player_id uuid NOT NULL, sector text NOT NULL,
 kind text NOT NULL CHECK(kind IN ('collect','capture','upgrade')),
 PRIMARY KEY(event_day,player_id,sector,kind)
);
CREATE TABLE public.event_rewards134(
 event_day date NOT NULL, player_id uuid NOT NULL,
 PRIMARY KEY(event_day,player_id)
);
ALTER TABLE public.event_actions134 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_rewards134 ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.event_actions134,public.event_rewards134 FROM PUBLIC,anon,authenticated;
CREATE FUNCTION public.event_record134() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE u uuid:=auth.uid(); d date:=(now() AT TIME ZONE 'UTC')::date; k text; cell text; rotation int;
BEGIN
 IF u IS NULL OR d<date '2027-01-01' THEN RETURN NEW; END IF;
 rotation:=(d-date '2027-01-01')%3;
 IF TG_TABLE_NAME='resource_claims' THEN
  IF NEW.player_id IS DISTINCT FROM u OR NEW.claim_day<>d THEN RETURN NEW; END IF;
  k:='collect';cell:=NEW.sector;
 ELSE
  IF NEW.owner_id IS DISTINCT FROM u THEN RETURN NEW; END IF;
  cell:=NEW.id;
  IF TG_OP='INSERT' THEN k:='capture';
  ELSIF OLD.faction IS DISTINCT FROM NEW.faction THEN k:='capture';
  ELSIF OLD.owner_id=NEW.owner_id AND NEW.tower_level>OLD.tower_level THEN k:='upgrade';
  ELSE RETURN NEW; END IF;
 END IF;
 IF k<>(ARRAY['collect','capture','upgrade'])[rotation+1] THEN RETURN NEW; END IF;
 INSERT INTO public.event_actions134 VALUES(d,u,cell,k) ON CONFLICT DO NOTHING;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.event_record134() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER event_territory134 AFTER INSERT OR UPDATE OF faction,owner_id,tower_level ON public.territories FOR EACH ROW EXECUTE FUNCTION public.event_record134();
CREATE TRIGGER event_collect134 AFTER INSERT ON public.resource_claims FOR EACH ROW EXECUTE FUNCTION public.event_record134();
CREATE FUNCTION public.event_state134(p_claim date DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE u uuid:=auth.uid(); d date:=(now() AT TIME ZONE 'UTC')::date;
 rot int; k text; goal int; reward int; progress int; claimed boolean; p public.profiles%ROWTYPE; n int;
BEGIN
 IF u IS NULL THEN RAISE EXCEPTION 'profile_required'; END IF;
 SELECT * INTO p FROM public.profiles WHERE id=u FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'profile_required'; END IF;
 IF d<date '2027-01-01' THEN
  IF p_claim IS NOT NULL THEN RAISE EXCEPTION 'event_inactive'; END IF;
  RETURN jsonb_build_object('active',false,'start',date '2027-01-01','now',now(),'titanium',p.titanium);
 END IF;
 rot:=(d-date '2027-01-01')%3;
 k:=(ARRAY['collect','capture','upgrade'])[rot+1];
 goal:=(ARRAY[3,3,2])[rot+1];reward:=(ARRAY[75,100,75])[rot+1];
 SELECT count(*) INTO progress FROM public.event_actions134 WHERE event_day=d AND player_id=u AND kind=k;
 SELECT EXISTS(SELECT 1 FROM public.event_rewards134 WHERE event_day=d AND player_id=u) INTO claimed;
 IF p_claim IS NOT NULL THEN
  IF p_claim<>d OR progress<goal OR claimed THEN RAISE EXCEPTION 'event_not_claimable'; END IF;
  INSERT INTO public.event_rewards134 VALUES(d,u) ON CONFLICT DO NOTHING;
  GET DIAGNOSTICS n=ROW_COUNT;
  IF n<>1 THEN RAISE EXCEPTION 'event_not_claimable'; END IF;
  UPDATE public.profiles SET titanium=titanium+reward WHERE id=u RETURNING * INTO p;
  claimed:=true;
 END IF;
 RETURN jsonb_build_object('active',true,'day',d,'end',d+1,'now',now(),'kind',k,'goal',goal,'progress',progress,'reward',reward,'claimed',claimed,'titanium',p.titanium);
END $$;
REVOKE ALL ON FUNCTION public.event_state134(date) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.event_state134(date) TO authenticated;
NOTIFY pgrst,'reload schema';
COMMIT;
