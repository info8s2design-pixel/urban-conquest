-- Arsenal Intelligence 0.9.116: staged economy foundation, NOT deployed.
-- Existing arsenal_971 remains unchanged for older clients.
BEGIN;
ALTER TABLE public.agent_arsenal_971 DROP CONSTRAINT IF EXISTS agent_arsenal_971_owned_check;
ALTER TABLE public.agent_arsenal_971 ADD CONSTRAINT agent_arsenal_971_owned_check CHECK (owned <@ ARRAY['pulse','plasma','railgun','precision','shield','emp','ion','arc','quantum','photon','gravity','fusion','nova','singularity']::text[]);
ALTER TABLE public.agent_arsenal_971 ADD COLUMN IF NOT EXISTS upgrades_116 jsonb NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE public.agent_arsenal_971 ADD COLUMN IF NOT EXISTS devices_116 jsonb NOT NULL DEFAULT '{}'::jsonb;
CREATE OR REPLACE FUNCTION public.arsenal_116(p_action text DEFAULT 'read', p_item text DEFAULT 'pulse')
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE p public.profiles%ROWTYPE; a public.agent_arsenal_971%ROWTYPE; price integer; lv integer; old_result jsonb;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'profile_required'; END IF;
 SELECT * INTO p FROM public.profiles WHERE id=auth.uid() FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'profile_required'; END IF;
 INSERT INTO public.agent_arsenal_971(player_id) VALUES(p.id) ON CONFLICT DO NOTHING;
 SELECT * INTO a FROM public.agent_arsenal_971 WHERE player_id=p.id FOR UPDATE;
 IF p_action IS NULL OR p_action NOT IN ('read','buy','equip','upgrade','buy_device','upgrade_device') THEN RAISE EXCEPTION 'invalid_action'; END IF;
 IF p_action IN ('buy','equip') THEN
   IF p_item IS NULL OR p_item NOT IN ('pulse','plasma','railgun','precision','shield','emp','ion','arc','quantum','photon','gravity','fusion','nova','singularity') THEN RAISE EXCEPTION 'invalid_item'; END IF;
   price:=CASE p_item WHEN 'pulse' THEN 0 WHEN 'plasma' THEN 500 WHEN 'railgun' THEN 1200 WHEN 'precision' THEN 350 WHEN 'shield' THEN 600 WHEN 'emp' THEN 800 WHEN 'ion' THEN 1400 WHEN 'arc' THEN 1700 WHEN 'quantum' THEN 2100 WHEN 'photon' THEN 2400 WHEN 'gravity' THEN 3000 WHEN 'fusion' THEN 3800 WHEN 'nova' THEN 4800 WHEN 'singularity' THEN 6500 END;
   IF p_action='buy' AND NOT(p_item=ANY(a.owned)) THEN
     IF p.titanium<price THEN RAISE EXCEPTION 'insufficient_titanium'; END IF;
     UPDATE public.profiles SET titanium=titanium-price WHERE id=p.id;
     UPDATE public.agent_arsenal_971 SET owned=array_append(owned,p_item) WHERE player_id=p.id;
   ELSIF p_action='equip' THEN
     IF NOT(p_item=ANY(a.owned)) THEN RAISE EXCEPTION 'not_owned'; END IF;
     UPDATE public.agent_arsenal_971 SET equipped=p_item WHERE player_id=p.id;
   END IF;
 ELSIF p_action='upgrade' THEN
   IF p_item IS NULL OR p_item NOT IN ('pulse','plasma','railgun','precision','shield','emp','ion','arc','quantum','photon','gravity','fusion','nova','singularity') OR NOT (p_item=ANY(a.owned)) THEN RAISE EXCEPTION 'not_owned'; END IF;
   lv:=coalesce((a.upgrades_116->>p_item)::integer,1);
   IF lv>=5 THEN RAISE EXCEPTION 'max_level'; END IF;
   price:=(ARRAY[500,1000,1500,3000])[lv];
   IF p.titanium<price THEN RAISE EXCEPTION 'insufficient_titanium'; END IF;
   UPDATE public.profiles SET titanium=titanium-price WHERE id=p.id;
   UPDATE public.agent_arsenal_971 SET upgrades_116=jsonb_set(upgrades_116,ARRAY[p_item],to_jsonb(lv+1),true) WHERE player_id=p.id;
 ELSIF p_action IN ('buy_device','upgrade_device') THEN
   IF p_item IS DISTINCT FROM 'tactical_assistant' THEN RAISE EXCEPTION 'invalid_item'; END IF;
   lv:=coalesce((a.devices_116->>p_item)::integer,0);
   IF p_action='buy_device' THEN
     IF lv<>0 THEN RAISE EXCEPTION 'already_owned'; END IF;
     price:=2500;
   ELSE
     IF lv=0 THEN RAISE EXCEPTION 'not_owned'; END IF;
     IF lv>=5 THEN RAISE EXCEPTION 'max_level'; END IF;
     price:=(ARRAY[500,1000,1500,3000])[lv];
   END IF;
   IF p.titanium<price THEN RAISE EXCEPTION 'insufficient_titanium'; END IF;
   UPDATE public.profiles SET titanium=titanium-price WHERE id=p.id;
   UPDATE public.agent_arsenal_971 SET devices_116=jsonb_set(devices_116,ARRAY[p_item],to_jsonb(lv+1),true) WHERE player_id=p.id;
 END IF;
 SELECT * INTO p FROM public.profiles WHERE id=auth.uid();
 SELECT * INTO a FROM public.agent_arsenal_971 WHERE player_id=p.id;
 RETURN jsonb_build_object('owned',a.owned,'equipped',a.equipped,'titanium',p.titanium,'upgrades',a.upgrades_116,'devices',a.devices_116);
END; $$;
REVOKE ALL ON FUNCTION public.arsenal_116(text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.arsenal_116(text,text) TO authenticated;
COMMIT;
-- Release gate: do not deploy until level bonuses and battle snapshots are integrated,
-- all new original WebP artwork is available and transactional tests pass.
