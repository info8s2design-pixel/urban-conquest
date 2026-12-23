CREATE TABLE IF NOT EXISTS public.mission_claims_920 (
 player_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 period_start date NOT NULL, mission text NOT NULL,
 PRIMARY KEY(player_id,period_start,mission)
);
ALTER TABLE public.mission_claims_920 ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.mission_claims_920 FROM PUBLIC,anon,authenticated;
CREATE INDEX IF NOT EXISTS uc_intel_mission_920 ON public.intel_events_919(recipient,kind,created_at);
CREATE OR REPLACE FUNCTION public.missions_920(p_claim text DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE u uuid:=auth.uid(); p public.profiles%ROWTYPE;
 d date:=(now() AT TIME ZONE 'UTC')::date;
 w date:=date_trunc('week',now() AT TIME ZONE 'UTC')::date;
 clan text; joined_at timestamptz;
 daily_capture int; daily_resource int; daily_win int; week_capture int; week_defend int; clan_capture int; contribution int;
 items jsonb; item jsonb; period date; ti int; exp int; n int;
BEGIN
 SELECT * INTO p FROM public.profiles WHERE id=u FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'profile_required'; END IF;
 SELECT tag,joined INTO clan,joined_at FROM public.clan_members_916 WHERE agent=u;
 SELECT count(*) INTO daily_capture FROM public.mission_events WHERE player_id=u AND mission_day=d AND kind='capture';
 SELECT count(*) INTO daily_resource FROM public.resource_claims WHERE player_id=u AND claim_day=d;
 SELECT count(*) INTO daily_win FROM public.intel_events_919 WHERE recipient=u AND kind='victory' AND created_at>=d::timestamp AT TIME ZONE 'UTC';
 SELECT count(DISTINCT sector) INTO week_capture FROM public.mission_events WHERE player_id=u AND mission_day>=w AND mission_day<=d AND kind='capture';
 SELECT count(*) INTO week_defend FROM public.intel_events_919 WHERE recipient=u AND kind='defended' AND created_at>=w::timestamp AT TIME ZONE 'UTC';
 SELECT count(DISTINCT e.detail) INTO contribution FROM public.intel_events_919 e WHERE e.recipient=u AND e.kind IN ('capture','victory') AND e.created_at>=greatest(joined_at,w::timestamp AT TIME ZONE 'UTC') AND clan IS NOT NULL;
 SELECT count(DISTINCT regexp_replace(e.detail,'^.* · ','')) INTO clan_capture FROM public.intel_events_919 e JOIN public.clan_members_916 m ON m.agent=e.recipient WHERE m.tag=clan AND e.kind IN ('capture','victory') AND e.created_at>=greatest(m.joined,w::timestamp AT TIME ZONE 'UTC');
 SELECT jsonb_agg(jsonb_build_object('id',v.id,'group',v.grp,'label',v.label,'progress',v.progress,'goal',v.goal,'ti',v.ti,'xp',v.xp,'eligible',v.eligible,'claimed',
 CASE WHEN v.id IN ('capture3','capture5') THEN EXISTS(SELECT 1 FROM public.mission_claims WHERE player_id=u AND mission_day=d AND mission=v.id)
 ELSE EXISTS(SELECT 1 FROM public.mission_claims_920 WHERE player_id=u AND period_start=v.period AND mission=v.id) END,'period',v.period) ORDER BY v.ord) INTO items
 FROM (VALUES
 (1,'capture3','daily','Conquista 3 settori',daily_capture,3,100,0,true,d),
 (2,'capture5','daily','Conquista 5 settori',daily_capture,5,200,0,true,d),
 (3,'resource3','daily','Raccogli titanio in 3 settori',daily_resource,3,75,50,true,d),
 (4,'victory1','daily','Vinci una battaglia',daily_win,1,100,100,true,d),
 (5,'week15','weekly','Conquista 15 settori distinti',week_capture,15,350,250,true,w),
 (6,'defend3','weekly','Respingi 3 attacchi',week_defend,3,250,200,true,w),
 (7,'clan20','clan','Conquista 20 settori distinti con il clan',clan_capture,20,200,150,clan IS NOT NULL AND contribution>0,w)
 ) v(ord,id,grp,label,progress,goal,ti,xp,eligible,period);
 IF p_claim IS NOT NULL THEN
  SELECT x INTO item FROM jsonb_array_elements(items) x WHERE x->>'id'=p_claim;
  IF item IS NULL THEN RAISE EXCEPTION 'unknown_mission'; END IF;
  IF (item->>'claimed')::boolean THEN RAISE EXCEPTION 'already_claimed'; END IF;
  IF NOT (item->>'eligible')::boolean OR (item->>'progress')::int<(item->>'goal')::int THEN RAISE EXCEPTION 'mission_incomplete'; END IF;
  IF p_claim IN ('capture3','capture5') THEN PERFORM public.claim_daily_mission(p_claim);
  ELSE
   period:=(item->>'period')::date;ti:=(item->>'ti')::int;exp:=(item->>'xp')::int;
   INSERT INTO public.mission_claims_920 VALUES(u,period,p_claim) ON CONFLICT DO NOTHING;
   GET DIAGNOSTICS n=ROW_COUNT;IF n=0 THEN RAISE EXCEPTION 'already_claimed'; END IF;
   UPDATE public.profiles SET titanium=titanium+ti,xp=xp+exp,level=1+((xp+exp)/1000) WHERE id=u;
  END IF;
  RETURN public.missions_920(NULL);
 END IF;
 RETURN jsonb_build_object('missions',items,'clan',clan,'contribution',contribution,'day',d,'week',w,'titanium',p.titanium,'xp',p.xp,'level',p.level);
END; $$;
REVOKE ALL ON FUNCTION public.missions_920(text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.missions_920(text) TO authenticated;