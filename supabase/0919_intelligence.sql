CREATE TABLE IF NOT EXISTS public.intel_events_919(
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 recipient uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 kind text NOT NULL, detail text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
 seen boolean NOT NULL DEFAULT false
);
ALTER TABLE public.intel_events_919 ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.intel_events_919 FROM PUBLIC,anon,authenticated;
CREATE INDEX IF NOT EXISTS intel_recipient_919 ON public.intel_events_919(recipient,id DESC);
CREATE OR REPLACE FUNCTION public.intel_trigger_919() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE n text; k text; d text; t text; a uuid;
BEGIN
 IF TG_TABLE_NAME='territories' THEN
  IF TG_OP='INSERT' THEN
   INSERT INTO public.intel_events_919(recipient,kind,detail) VALUES(NEW.owner_id,'capture','Settore conquistato · '||NEW.id);
  ELSIF NEW.owner_id IS DISTINCT FROM OLD.owner_id THEN
   INSERT INTO public.intel_events_919(recipient,kind,detail) VALUES(OLD.owner_id,'lost','Territorio perso · '||OLD.id),(NEW.owner_id,'victory','Battaglia vinta · '||NEW.id);
  ELSIF NEW.tower_level>OLD.tower_level THEN
   INSERT INTO public.intel_events_919(recipient,kind,detail) VALUES(NEW.owner_id,'upgrade','Torre rinforzata · LV '||NEW.tower_level);
  END IF;
 ELSIF TG_TABLE_NAME='combat_sessions' THEN
  IF TG_OP='INSERT' OR NEW.battle_id IS DISTINCT FROM OLD.battle_id THEN
   INSERT INTO public.intel_events_919(recipient,kind,detail) VALUES(NEW.defender,'attack','Attacco nemico · '||NEW.sector),(NEW.player_id,'battle','Attacco avviato · '||NEW.sector);
  ELSIF NEW.shots>=NEW.max_shots AND OLD.shots<OLD.max_shots AND NEW.hits<NEW.required_hits THEN
   INSERT INTO public.intel_events_919(recipient,kind,detail) VALUES(NEW.player_id,'defeat','Battaglia persa · '||NEW.sector),(NEW.defender,'defended','Attacco respinto · '||NEW.sector);
  END IF;
 ELSIF TG_TABLE_NAME='clan_members_916' THEN
  IF TG_OP='DELETE' THEN t:=OLD.tag;a:=OLD.agent;k:='clan_leave';d:=' ha lasciato il clan';
  ELSIF TG_OP='INSERT' THEN t:=NEW.tag;a:=NEW.agent;k:='clan_join';d:=' è entrato nel clan';
  ELSIF NEW.deputy IS DISTINCT FROM OLD.deputy THEN t:=NEW.tag;a:=NEW.agent;k:='clan_role';d:=CASE WHEN NEW.deputy THEN ' è stato promosso vice leader' ELSE ' non è più vice leader' END;
  ELSE RETURN NEW; END IF;
  SELECT agent_name INTO n FROM public.profiles WHERE id=a;
  INSERT INTO public.intel_events_919(recipient,kind,detail) SELECT agent,k,coalesce(n,'Agente')||d FROM public.clan_members_916 WHERE tag=t;
 ELSIF TG_TABLE_NAME='clans_916' THEN
  IF NEW.leader IS DISTINCT FROM OLD.leader THEN
   SELECT agent_name INTO n FROM public.profiles WHERE id=NEW.leader;
   INSERT INTO public.intel_events_919(recipient,kind,detail) SELECT agent,'clan_leader',coalesce(n,'Agente')||' è il nuovo leader' FROM public.clan_members_916 WHERE tag=NEW.tag;
  END IF;
 END IF;
 IF TG_OP='DELETE' THEN RETURN OLD; END IF; RETURN NEW;
END; $$;
REVOKE ALL ON FUNCTION public.intel_trigger_919() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER intel_territory_919 AFTER INSERT OR UPDATE ON public.territories FOR EACH ROW EXECUTE FUNCTION public.intel_trigger_919();
CREATE TRIGGER intel_battle_919 AFTER INSERT OR UPDATE ON public.combat_sessions FOR EACH ROW EXECUTE FUNCTION public.intel_trigger_919();
CREATE TRIGGER intel_member_919 AFTER INSERT OR UPDATE OR DELETE ON public.clan_members_916 FOR EACH ROW EXECUTE FUNCTION public.intel_trigger_919();
CREATE TRIGGER intel_leader_919 AFTER UPDATE ON public.clans_916 FOR EACH ROW EXECUTE FUNCTION public.intel_trigger_919();
CREATE OR REPLACE FUNCTION public.intelligence_919(p_seen bigint DEFAULT NULL) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE u uuid:=auth.uid();
BEGIN
 IF u IS NULL OR NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=u) THEN RAISE EXCEPTION 'profile_required'; END IF;
 IF p_seen IS NOT NULL THEN UPDATE public.intel_events_919 SET seen=true WHERE recipient=u AND id<=p_seen AND NOT seen; END IF;
 RETURN jsonb_build_object('unread',(SELECT count(*) FROM public.intel_events_919 WHERE recipient=u AND NOT seen),'events',coalesce((SELECT jsonb_agg(to_jsonb(e) ORDER BY e.id DESC) FROM (SELECT id,kind,detail,created_at,seen FROM public.intel_events_919 WHERE recipient=u ORDER BY id DESC LIMIT 50) e),'[]'::jsonb));
END; $$;
REVOKE ALL ON FUNCTION public.intelligence_919(bigint) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.intelligence_919(bigint) TO authenticated;