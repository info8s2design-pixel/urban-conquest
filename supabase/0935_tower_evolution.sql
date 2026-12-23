ALTER TABLE public.territories DROP CONSTRAINT territories_tower_level_check, ADD CONSTRAINT territories_tower_level_check CHECK (tower_level BETWEEN 1 AND 10);
CREATE OR REPLACE FUNCTION public.fire_combat_913(p_battle uuid, p_lat double precision, p_lon double precision, p_accuracy double precision, p_fix_time timestamp with time zone, p_speed double precision DEFAULT NULL::double precision)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE p public.profiles%ROWTYPE; b public.combat_sessions%ROWTYPE; t public.territories%ROWTYPE; ts timestamptz:=clock_timestamp(); hit boolean; reward integer;
BEGIN
 SELECT * INTO p FROM public.profiles WHERE id=auth.uid() FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Profilo richiesto'; END IF;
 SELECT * INTO b FROM public.combat_sessions WHERE player_id=p.id AND battle_id=p_battle FOR UPDATE;
 IF NOT FOUND OR b.started_at<ts-interval '60 seconds' OR b.shots>=b.max_shots OR b.hits>=b.required_hits THEN RAISE EXCEPTION 'Battaglia terminata'; END IF;
 IF public.combat_cell_913(p_lat,p_lon,p_accuracy,p_fix_time,p_speed) IS DISTINCT FROM b.sector THEN RAISE EXCEPTION 'Posizione non valida'; END IF;
 IF coalesce(b.last_shot,b.started_at)>ts-interval '400 milliseconds' THEN RAISE EXCEPTION 'Impulso troppo rapido'; END IF;
 SELECT * INTO t FROM public.territories WHERE id=b.sector FOR UPDATE;
 IF NOT FOUND OR t.owner_id IS DISTINCT FROM b.defender OR t.tower_level<>b.defense_level OR t.faction=p.faction THEN RAISE EXCEPTION 'Territorio cambiato'; END IF;
 hit:=abs(48*sin(extract(epoch FROM ts-b.started_at)*1000/410))<=b.tolerance;
 UPDATE public.combat_sessions SET shots=shots+1,hits=hits+CASE WHEN hit THEN 1 ELSE 0 END,last_shot=ts WHERE player_id=p.id RETURNING * INTO b;
 IF b.hits>=b.required_hits THEN
  reward:=60+20*least(p.extractor_level,4)+5*greatest(p.extractor_level-4,0)+15*greatest(b.defense_level-1,0);
  UPDATE public.territories SET owner_id=p.id,faction=p.faction,tower_level=1,captured_at=now() WHERE id=b.sector;
  -- Reward at most once per sector per UTC day (including neutral captures).
  INSERT INTO public.mission_events VALUES(p.id,(now() AT TIME ZONE 'UTC')::date,'capture',b.sector) ON CONFLICT DO NOTHING;
  IF NOT FOUND THEN reward:=0; END IF;
  UPDATE public.profiles SET titanium=titanium+reward,xp=xp+CASE WHEN reward>0 THEN 100 ELSE 0 END,level=1+((xp+CASE WHEN reward>0 THEN 100 ELSE 0 END)/1000) WHERE id=p.id RETURNING * INTO p;
  RETURN jsonb_build_object('status','won','hit',hit,'hits',b.hits,'shots',b.max_shots-b.shots,'reward',reward,'titanium',p.titanium,'xp',p.xp,'level',p.level);
 END IF;
 RETURN jsonb_build_object('status',CASE WHEN b.shots>=b.max_shots THEN 'lost' ELSE 'active' END,'hit',hit,'hits',b.hits,'shots',b.max_shots-b.shots);
END; $function$;
CREATE OR REPLACE FUNCTION public.tower_action_913(p_action text, p_sector text, p_lat double precision, p_lon double precision, p_accuracy double precision, p_fix_time timestamp with time zone, p_speed double precision DEFAULT NULL::double precision)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE p public.profiles%ROWTYPE; t public.territories%ROWTYPE; price integer;
BEGIN
 SELECT * INTO p FROM public.profiles WHERE id=auth.uid() FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Profilo richiesto'; END IF;
 IF public.combat_cell_913(p_lat,p_lon,p_accuracy,p_fix_time,p_speed) IS DISTINCT FROM p_sector THEN RAISE EXCEPTION 'Entra nel settore'; END IF;
 SELECT * INTO t FROM public.territories WHERE id=p_sector FOR UPDATE;
 IF NOT FOUND OR t.faction<>p.faction THEN RAISE EXCEPTION 'Settore non alleato'; END IF;
 IF p_action='upgrade' THEN
  IF t.owner_id IS DISTINCT FROM p.id THEN RAISE EXCEPTION 'Solo il proprietario può rinforzare'; END IF;
  IF t.tower_level>=10 THEN RAISE EXCEPTION 'Torre al massimo'; END IF;
  price:=(ARRAY[60,120,240,400,650,1000,1500,2200,3200])[t.tower_level];
  IF p.titanium<price THEN RAISE EXCEPTION 'Titanio insufficiente'; END IF;
  UPDATE public.territories SET tower_level=tower_level+1 WHERE id=t.id;
  UPDATE public.profiles SET titanium=titanium-price WHERE id=p.id;
  INSERT INTO public.mission_events VALUES(p.id,(now() AT TIME ZONE 'UTC')::date,'upgrade',t.id||':'||(t.tower_level+1)) ON CONFLICT DO NOTHING;
 ELSIF p_action='collect' THEN
  INSERT INTO public.resource_claims VALUES(p.id,t.id,(now() AT TIME ZONE 'UTC')::date) ON CONFLICT DO NOTHING;
  IF NOT FOUND THEN RAISE EXCEPTION 'Risorse già raccolte oggi'; END IF;
  UPDATE public.profiles SET titanium=titanium+25 WHERE id=p.id;
 ELSE RAISE EXCEPTION 'Azione non valida'; END IF;
 RETURN public.progression_state();
END; $function$;
