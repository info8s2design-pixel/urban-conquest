CREATE TABLE IF NOT EXISTS public.badge_catalog_923(
 id text PRIMARY KEY, category text NOT NULL, label text NOT NULL, goal bigint NOT NULL, rarity text NOT NULL, ord integer NOT NULL
);
CREATE TABLE IF NOT EXISTS public.badge_unlocks_923(
 player_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE, badge_id text REFERENCES public.badge_catalog_923(id), unlocked_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(player_id,badge_id)
);
CREATE TABLE IF NOT EXISTS public.badge_showcase_923(
 player_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE, slot smallint CHECK(slot BETWEEN 1 AND 3), badge_id text NOT NULL, PRIMARY KEY(player_id,slot), UNIQUE(player_id,badge_id), FOREIGN KEY(player_id,badge_id) REFERENCES public.badge_unlocks_923(player_id,badge_id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS public.badge_activity_923(
 player_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE, day date NOT NULL, PRIMARY KEY(player_id,day)
);
ALTER TABLE public.badge_catalog_923 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.badge_unlocks_923 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.badge_showcase_923 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.badge_activity_923 ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.badge_catalog_923,public.badge_unlocks_923,public.badge_showcase_923,public.badge_activity_923 FROM PUBLIC,anon,authenticated;
INSERT INTO public.badge_catalog_923 VALUES
('walk1','walk','Primi passi',1,'bronze',1),
('walk10','walk','Esploratore',10,'bronze',2),
('walk50','walk','Viaggiatore',50,'silver',3),
('walk100','walk','Nomade',100,'gold',4),
('walk500','walk','Pioniere',500,'legendary',5),
('walk1000','walk','Giramondo',1000,'legendary',6),
('capture1','capture','Prima conquista',1,'bronze',7),
('capture10','capture','Conquistatore',10,'bronze',8),
('capture50','capture','Stratega',50,'silver',9),
('capture100','capture','Dominatore',100,'gold',10),
('capture500','capture','Imperatore',500,'legendary',11),
('capture1000','capture','Sovrano',1000,'legendary',12),
('victory1','victory','Prima vittoria',1,'bronze',13),
('victory10','victory','Guerriero',10,'bronze',14),
('victory25','victory','Combattente',25,'silver',15),
('victory50','victory','Campione',50,'gold',16),
('victory100','victory','Leggenda',100,'legendary',17),
('defense1','defense','Sentinella',1,'bronze',18),
('defense10','defense','Protettore',10,'bronze',19),
('defense25','defense','Guardiano',25,'silver',20),
('defense50','defense','Baluardo',50,'gold',21),
('resource1000','resource','Raccoglitore',1000,'bronze',22),
('resource5000','resource','Minatore',5000,'bronze',23),
('resource10000','resource','Prosperità',10000,'silver',24),
('resource50000','resource','Magnate',50000,'gold',25),
('level5','level','Recluta esperta',5,'bronze',26),
('level10','level','Agente scelto',10,'bronze',27),
('level20','level','Veterano',20,'silver',28),
('level50','level','Elite',50,'gold',29),
('level100','level','Maestro',100,'legendary',30),
('days7','days','Presenza',7,'bronze',31),
('days30','days','Fedele',30,'bronze',32),
('days90','days','Instancabile',90,'silver',33),
('days365','days','Eterno',365,'gold',34),
('founder1','founder','Fondatore',1,'bronze',35),
('clan1','clan','Collaboratore',1,'bronze',36)
ON CONFLICT(id) DO NOTHING;
CREATE OR REPLACE FUNCTION public.badge_activity_trigger_923() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF TG_TABLE_NAME='travel_922' THEN
  IF NEW.meters>COALESCE(OLD.meters,0) THEN INSERT INTO public.badge_activity_923 VALUES(NEW.player_id,(now() AT TIME ZONE 'UTC')::date) ON CONFLICT DO NOTHING; END IF;
 ELSE
  INSERT INTO public.badge_activity_923 VALUES(NEW.player_id,CASE WHEN TG_TABLE_NAME='mission_events' THEN (to_jsonb(NEW)->>'mission_day')::date ELSE (to_jsonb(NEW)->>'claim_day')::date END) ON CONFLICT DO NOTHING;
 END IF;
 RETURN NEW;
END; $$;
REVOKE ALL ON FUNCTION public.badge_activity_trigger_923() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER badge_walk_923 AFTER UPDATE OF meters ON public.travel_922 FOR EACH ROW EXECUTE FUNCTION public.badge_activity_trigger_923();
CREATE TRIGGER badge_mission_923 AFTER INSERT ON public.mission_events FOR EACH ROW EXECUTE FUNCTION public.badge_activity_trigger_923();
CREATE TRIGGER badge_resource_923 AFTER INSERT ON public.resource_claims FOR EACH ROW EXECUTE FUNCTION public.badge_activity_trigger_923();
INSERT INTO public.badge_activity_923 SELECT player_id,mission_day FROM public.mission_events UNION SELECT player_id,claim_day FROM public.resource_claims ON CONFLICT DO NOTHING;
CREATE OR REPLACE FUNCTION public.badges_923(p_showcase text[] DEFAULT NULL) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE u uuid:=auth.uid(); stats jsonb; result jsonb; fresh text[]; b text; i int:=0;
BEGIN
 PERFORM 1 FROM public.profiles WHERE id=u FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'profile_required'; END IF;
 SELECT jsonb_build_object(
 'walk',floor(coalesce((SELECT meters FROM public.travel_922 WHERE player_id=u),0)/1000),
 'capture',(SELECT count(*) FROM (SELECT sector FROM public.mission_events WHERE player_id=u AND kind='capture' UNION SELECT id FROM public.territories WHERE owner_id=u) s),
 'victory',(SELECT count(*) FROM public.intel_events_919 WHERE recipient=u AND kind='victory'),
 'defense',(SELECT count(*) FROM public.intel_events_919 WHERE recipient=u AND kind='defended'),
 'resource',(SELECT count(*)*25 FROM public.resource_claims WHERE player_id=u),
 'level',(SELECT level FROM public.profiles WHERE id=u),
 'days',(SELECT count(*) FROM public.badge_activity_923 WHERE player_id=u),
 'founder',CASE WHEN EXISTS(SELECT 1 FROM public.clans_916 WHERE leader=u) THEN 1 ELSE 0 END,
 'clan',CASE WHEN EXISTS(SELECT 1 FROM public.mission_claims_920 WHERE player_id=u AND mission='clan20') THEN 1 ELSE 0 END
 ) INTO stats;
 WITH added AS (
 INSERT INTO public.badge_unlocks_923(player_id,badge_id) SELECT u,id FROM public.badge_catalog_923 WHERE coalesce((stats->>category)::bigint,0)>=goal ON CONFLICT DO NOTHING RETURNING badge_id
 ) SELECT coalesce(array_agg(badge_id),ARRAY[]::text[]) INTO fresh FROM added;
 IF p_showcase IS NOT NULL THEN
  IF cardinality(p_showcase)>3 OR EXISTS(SELECT 1 FROM unnest(p_showcase) x WHERE x IS NULL OR NOT EXISTS(SELECT 1 FROM public.badge_unlocks_923 WHERE player_id=u AND badge_id=x)) OR cardinality(p_showcase)<>(SELECT count(DISTINCT x) FROM unnest(p_showcase) x) THEN RAISE EXCEPTION 'invalid_showcase'; END IF;
  DELETE FROM public.badge_showcase_923 WHERE player_id=u;
  FOREACH b IN ARRAY p_showcase LOOP i:=i+1;INSERT INTO public.badge_showcase_923 VALUES(u,i,b);END LOOP;
 END IF;
 SELECT jsonb_build_object('stats',stats,'meters',coalesce((SELECT meters FROM public.travel_922 WHERE player_id=u),0),'new',fresh,
 'badges',(SELECT jsonb_agg(jsonb_build_object('id',c.id,'category',c.category,'label',c.label,'goal',c.goal,'rarity',c.rarity,'progress',coalesce((stats->>c.category)::bigint,0),'unlocked_at',a.unlocked_at) ORDER BY c.ord) FROM public.badge_catalog_923 c LEFT JOIN public.badge_unlocks_923 a ON a.badge_id=c.id AND a.player_id=u),
 'showcase',coalesce((SELECT jsonb_agg(badge_id ORDER BY slot) FROM public.badge_showcase_923 WHERE player_id=u),'[]'::jsonb)) INTO result;
 RETURN result;
END; $$;
REVOKE ALL ON FUNCTION public.badges_923(text[]) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.badges_923(text[]) TO authenticated;