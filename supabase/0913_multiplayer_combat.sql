BEGIN;
-- 0.9.13: server-owned combat, tower reinforcement, daily collection.
CREATE TABLE IF NOT EXISTS public.combat_sessions (
 player_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
 battle_id uuid NOT NULL DEFAULT gen_random_uuid(),
 sector text NOT NULL, defender uuid NOT NULL, defense_level integer NOT NULL,
 started_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 last_shot timestamptz, shots integer NOT NULL DEFAULT 0, hits integer NOT NULL DEFAULT 0,
 max_shots integer NOT NULL, required_hits integer NOT NULL, tolerance double precision NOT NULL
);
CREATE TABLE IF NOT EXISTS public.resource_claims (
 player_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
 sector text NOT NULL, claim_day date NOT NULL, PRIMARY KEY(player_id,sector,claim_day)
);
ALTER TABLE public.combat_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resource_claims ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.combat_sessions,public.resource_claims FROM PUBLIC,anon,authenticated;

CREATE OR REPLACE FUNCTION public.combat_cell_913(p_lat double precision,p_lon double precision,p_accuracy double precision,p_fix_time timestamptz,p_speed double precision)
RETURNS text LANGUAGE plpgsql SET search_path='' AS $$
DECLARE x double precision; z double precision; q0 integer; r0 integer; q integer; r integer;
BEGIN
 IF p_lat IS NULL OR p_lon IS NULL OR p_accuracy IS NULL OR p_fix_time IS NULL
 OR NOT(p_lat BETWEEN -85.05 AND 85.05) OR NOT(p_lon>=-180 AND p_lon<180)
 OR NOT(p_accuracy>0 AND p_accuracy<=25) OR p_fix_time<now()-interval '20 seconds'
 OR p_fix_time>now()+interval '5 seconds' OR (p_speed IS NOT NULL AND NOT(p_speed>=0 AND p_speed<2.8))
 THEN RAISE EXCEPTION 'GPS non valido'; END IF;
 x:=radians(p_lon)*6378137.0/61.0; z:=asinh(tan(radians(p_lat)))*6378137.0/61.0;
 q0:=floor(x/sqrt(3.0)-z/3.0+0.5); r0:=floor(z/1.5+0.5);
 SELECT a,b INTO q,r FROM generate_series(q0-1,q0+1) a CROSS JOIN generate_series(r0-1,r0+1) b
 ORDER BY power(x-(a+b/2.0)*sqrt(3.0),2)+power(z-b*1.5,2),a,b LIMIT 1;
 RETURN q::text||':'||r::text;
END; $$;

CREATE OR REPLACE FUNCTION public.begin_combat_913(p_sector text,p_lat double precision,p_lon double precision,p_accuracy double precision,p_fix_time timestamptz,p_speed double precision DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE p public.profiles%ROWTYPE; t public.territories%ROWTYPE; b public.combat_sessions%ROWTYPE; old public.combat_sessions%ROWTYPE;
BEGIN
 SELECT * INTO p FROM public.profiles WHERE id=auth.uid() FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Profilo richiesto'; END IF;
 IF public.combat_cell_913(p_lat,p_lon,p_accuracy,p_fix_time,p_speed) IS DISTINCT FROM p_sector THEN RAISE EXCEPTION 'Entra nel settore'; END IF;
 SELECT * INTO t FROM public.territories WHERE id=p_sector;
 IF NOT FOUND OR t.faction=p.faction THEN RAISE EXCEPTION 'Obiettivo non nemico'; END IF;
 SELECT * INTO old FROM public.combat_sessions WHERE player_id=p.id;
 IF FOUND AND old.started_at>clock_timestamp()-interval '15 seconds' THEN RAISE EXCEPTION 'Attendi prima di riprovare'; END IF;
 INSERT INTO public.combat_sessions(player_id,battle_id,sector,defender,defense_level,started_at,last_shot,shots,hits,max_shots,required_hits,tolerance)
 VALUES(p.id,gen_random_uuid(),t.id,t.owner_id,t.tower_level,clock_timestamp(),NULL,0,0,5+p.shield_level+t.tower_level-1,2+t.tower_level,10+1.5*p.radar_level)
 ON CONFLICT(player_id) DO UPDATE SET battle_id=excluded.battle_id,sector=excluded.sector,defender=excluded.defender,defense_level=excluded.defense_level,started_at=excluded.started_at,last_shot=NULL,shots=0,hits=0,max_shots=excluded.max_shots,required_hits=excluded.required_hits,tolerance=excluded.tolerance RETURNING * INTO b;
 RETURN jsonb_build_object('battle_id',b.battle_id,'started_at',b.started_at,'server_now',clock_timestamp(),'shots',b.max_shots,'needed',b.required_hits,'tolerance',b.tolerance);
END; $$;

CREATE OR REPLACE FUNCTION public.fire_combat_913(p_battle uuid,p_lat double precision,p_lon double precision,p_accuracy double precision,p_fix_time timestamptz,p_speed double precision DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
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
  reward:=60+20*p.extractor_level;
  UPDATE public.territories SET owner_id=p.id,faction=p.faction,tower_level=1,captured_at=now() WHERE id=b.sector;
  -- Reward at most once per sector per UTC day (including neutral captures).
  INSERT INTO public.mission_events VALUES(p.id,(now() AT TIME ZONE 'UTC')::date,'capture',b.sector) ON CONFLICT DO NOTHING;
  IF NOT FOUND THEN reward:=0; END IF;
  UPDATE public.profiles SET titanium=titanium+reward,xp=xp+CASE WHEN reward>0 THEN 100 ELSE 0 END,level=1+((xp+CASE WHEN reward>0 THEN 100 ELSE 0 END)/1000) WHERE id=p.id RETURNING * INTO p;
  RETURN jsonb_build_object('status','won','hit',hit,'hits',b.hits,'shots',b.max_shots-b.shots,'reward',reward,'titanium',p.titanium,'xp',p.xp,'level',p.level);
 END IF;
 RETURN jsonb_build_object('status',CASE WHEN b.shots>=b.max_shots THEN 'lost' ELSE 'active' END,'hit',hit,'hits',b.hits,'shots',b.max_shots-b.shots);
END; $$;

CREATE OR REPLACE FUNCTION public.tower_action_913(p_action text,p_sector text,p_lat double precision,p_lon double precision,p_accuracy double precision,p_fix_time timestamptz,p_speed double precision DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE p public.profiles%ROWTYPE; t public.territories%ROWTYPE; price integer;
BEGIN
 SELECT * INTO p FROM public.profiles WHERE id=auth.uid() FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Profilo richiesto'; END IF;
 IF public.combat_cell_913(p_lat,p_lon,p_accuracy,p_fix_time,p_speed) IS DISTINCT FROM p_sector THEN RAISE EXCEPTION 'Entra nel settore'; END IF;
 SELECT * INTO t FROM public.territories WHERE id=p_sector FOR UPDATE;
 IF NOT FOUND OR t.faction<>p.faction THEN RAISE EXCEPTION 'Settore non alleato'; END IF;
 IF p_action='upgrade' THEN
  IF t.owner_id<>p.id THEN RAISE EXCEPTION 'Solo il proprietario può rinforzare'; END IF;
  IF t.tower_level>=3 THEN RAISE EXCEPTION 'Torre al massimo'; END IF;
  price:=60*t.tower_level;
  IF p.titanium<price THEN RAISE EXCEPTION 'Titanio insufficiente'; END IF;
  UPDATE public.territories SET tower_level=tower_level+1 WHERE id=t.id;
  UPDATE public.profiles SET titanium=titanium-price WHERE id=p.id;
 ELSIF p_action='collect' THEN
  INSERT INTO public.resource_claims VALUES(p.id,t.id,(now() AT TIME ZONE 'UTC')::date) ON CONFLICT DO NOTHING;
  IF NOT FOUND THEN RAISE EXCEPTION 'Risorse già raccolte oggi'; END IF;
  UPDATE public.profiles SET titanium=titanium+25 WHERE id=p.id;
 ELSE RAISE EXCEPTION 'Azione non valida'; END IF;
 RETURN public.progression_state();
END; $$;

REVOKE ALL ON FUNCTION public.combat_cell_913(double precision,double precision,double precision,timestamptz,double precision) FROM PUBLIC,anon,authenticated;
REVOKE ALL ON FUNCTION public.begin_combat_913(text,double precision,double precision,double precision,timestamptz,double precision),public.fire_combat_913(uuid,double precision,double precision,double precision,timestamptz,double precision),public.tower_action_913(text,text,double precision,double precision,double precision,timestamptz,double precision) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.begin_combat_913(text,double precision,double precision,double precision,timestamptz,double precision),public.fire_combat_913(uuid,double precision,double precision,double precision,timestamptz,double precision),public.tower_action_913(text,text,double precision,double precision,double precision,timestamptz,double precision) TO authenticated;
COMMIT;
