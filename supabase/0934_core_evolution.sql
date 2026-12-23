ALTER TABLE public.profiles DROP CONSTRAINT profiles_extractor_level_check, ADD CONSTRAINT profiles_extractor_level_check CHECK (extractor_level BETWEEN 1 AND 20);
ALTER TABLE public.profiles DROP CONSTRAINT profiles_shield_level_check, ADD CONSTRAINT profiles_shield_level_check CHECK (shield_level BETWEEN 1 AND 20);
ALTER TABLE public.profiles DROP CONSTRAINT profiles_radar_level_check, ADD CONSTRAINT profiles_radar_level_check CHECK (radar_level BETWEEN 1 AND 20);
CREATE OR REPLACE FUNCTION public.begin_combat_913(p_sector text, p_lat double precision, p_lon double precision, p_accuracy double precision, p_fix_time timestamp with time zone, p_speed double precision DEFAULT NULL::double precision)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
 VALUES(p.id,gen_random_uuid(),t.id,t.owner_id,t.tower_level,clock_timestamp(),NULL,0,0,5+least(p.shield_level,4)+floor(greatest(p.shield_level-4,0)/4.0)::int+t.tower_level-1,2+t.tower_level,10+1.5*least(p.radar_level,4)+0.25*greatest(p.radar_level-4,0))
 ON CONFLICT(player_id) DO UPDATE SET battle_id=excluded.battle_id,sector=excluded.sector,defender=excluded.defender,defense_level=excluded.defense_level,started_at=excluded.started_at,last_shot=NULL,shots=0,hits=0,max_shots=excluded.max_shots,required_hits=excluded.required_hits,tolerance=excluded.tolerance RETURNING * INTO b;
 RETURN jsonb_build_object('battle_id',b.battle_id,'started_at',b.started_at,'server_now',clock_timestamp(),'shots',b.max_shots,'needed',b.required_hits,'tolerance',b.tolerance);
END; $function$;
CREATE OR REPLACE FUNCTION public.buy_core_upgrade(p_kind text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE p public.profiles%ROWTYPE; lv int; price int;
BEGIN
 SELECT * INTO p FROM public.profiles WHERE id=auth.uid() FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Profile required'; END IF;
 lv:=CASE p_kind WHEN 'extractor' THEN p.extractor_level WHEN 'shield' THEN p.shield_level WHEN 'radar' THEN p.radar_level ELSE NULL END;
 IF lv IS NULL OR lv>=20 THEN RAISE EXCEPTION 'Invalid or max upgrade'; END IF;
 price:=(ARRAY[120,200,320,450,600,800,1000,1250,1500,1800,2150,2500,3000,3500,4200,5000,6000,7500,10000])[lv];
 IF p.titanium<price THEN RAISE EXCEPTION 'Titanio insufficiente'; END IF;
 UPDATE public.profiles SET titanium=titanium-price,
 extractor_level=extractor_level+CASE WHEN p_kind='extractor' THEN 1 ELSE 0 END,
 shield_level=shield_level+CASE WHEN p_kind='shield' THEN 1 ELSE 0 END,
 radar_level=radar_level+CASE WHEN p_kind='radar' THEN 1 ELSE 0 END WHERE id=p.id;
 INSERT INTO public.mission_events VALUES(p.id,(now() AT TIME ZONE 'UTC')::date,'upgrade',p_kind||':'||(lv+1)) ON CONFLICT DO NOTHING;
 RETURN public.progression_state();
END; $function$;
CREATE OR REPLACE FUNCTION public.capture_neutral(p_lat double precision, p_lon double precision, p_accuracy double precision, p_fix_time timestamp with time zone, p_speed double precision DEFAULT NULL::double precision)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  uid uuid := auth.uid();
  prof public.profiles%ROWTYPE;
  x double precision; z double precision;
  q0 integer; r0 integer; q integer; r integer;
  cell text; center_lat double precision; center_lon double precision;
  changed integer; last_time timestamptz;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
  IF p_lat IS NULL OR p_lon IS NULL OR p_accuracy IS NULL OR p_fix_time IS NULL
    OR NOT (p_lat BETWEEN -85.05 AND 85.05)
    OR NOT (p_lon >= -180 AND p_lon < 180)
    OR NOT (p_accuracy > 0 AND p_accuracy <= 25)
    OR p_fix_time < now() - interval '20 seconds'
    OR p_fix_time > now() + interval '5 seconds'
    OR (p_speed IS NOT NULL AND NOT (p_speed >= 0 AND p_speed < 2.8))
  THEN RAISE EXCEPTION 'GPS fix invalid'; END IF;
  SELECT * INTO prof FROM public.profiles WHERE id=uid FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Create online profile first'; END IF;
  SELECT last_capture INTO last_time FROM public.capture_cooldowns WHERE player_id=uid;
  IF last_time > now() - interval '15 seconds' THEN
    RAISE EXCEPTION 'Capture cooldown'; END IF;
  x := radians(p_lon)*6378137.0/61.0;
  z := asinh(tan(radians(p_lat)))*6378137.0/61.0;
  q0 := floor(x/sqrt(3.0)-z/3.0+0.5);
  r0 := floor(z/1.5+0.5);
  SELECT a,b INTO q,r
  FROM generate_series(q0-1,q0+1) a CROSS JOIN generate_series(r0-1,r0+1) b
  ORDER BY power(x-(a+b/2.0)*sqrt(3.0),2)+power(z-b*1.5,2),a,b LIMIT 1;
  cell := q::text||':'||r::text;
  center_lon := degrees(61.0*sqrt(3.0)*(q+r/2.0)/6378137.0);
  center_lat := degrees(atan(sinh(1.5*61.0*r/6378137.0)));
  IF NOT(center_lon BETWEEN -180 AND 180) THEN RAISE EXCEPTION 'Sector outside map'; END IF;
  INSERT INTO public.territories(id,latitude,longitude,faction,owner_id)
  VALUES(cell,center_lat,center_lon,prof.faction,uid)
  ON CONFLICT(id) DO NOTHING;
  GET DIAGNOSTICS changed = ROW_COUNT;
  IF changed=0 THEN RAISE EXCEPTION 'Sector already owned'; END IF;
  UPDATE public.profiles SET titanium=titanium+60+20*least(prof.extractor_level,4)+5*greatest(prof.extractor_level-4,0),xp=xp+100,
    level=1+((xp+100)/1000) WHERE id=uid RETURNING * INTO prof;
  INSERT INTO public.capture_cooldowns VALUES(uid,now())
  ON CONFLICT(player_id) DO UPDATE SET last_capture=excluded.last_capture;
  INSERT INTO public.mission_events(player_id,mission_day,kind,sector) VALUES(uid,(now() AT TIME ZONE 'UTC')::date,'capture',cell) ON CONFLICT DO NOTHING;
  RETURN jsonb_build_object('reward',60+20*least(prof.extractor_level,4)+5*greatest(prof.extractor_level-4,0),'sector',cell,'titanium',prof.titanium,'xp',prof.xp,'level',prof.level);
END;
$function$;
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
  reward:=60+20*least(p.extractor_level,4)+5*greatest(p.extractor_level-4,0);
  UPDATE public.territories SET owner_id=p.id,faction=p.faction,tower_level=1,captured_at=now() WHERE id=b.sector;
  -- Reward at most once per sector per UTC day (including neutral captures).
  INSERT INTO public.mission_events VALUES(p.id,(now() AT TIME ZONE 'UTC')::date,'capture',b.sector) ON CONFLICT DO NOTHING;
  IF NOT FOUND THEN reward:=0; END IF;
  UPDATE public.profiles SET titanium=titanium+reward,xp=xp+CASE WHEN reward>0 THEN 100 ELSE 0 END,level=1+((xp+CASE WHEN reward>0 THEN 100 ELSE 0 END)/1000) WHERE id=p.id RETURNING * INTO p;
  RETURN jsonb_build_object('status','won','hit',hit,'hits',b.hits,'shots',b.max_shots-b.shots,'reward',reward,'titanium',p.titanium,'xp',p.xp,'level',p.level);
 END IF;
 RETURN jsonb_build_object('status',CASE WHEN b.shots>=b.max_shots THEN 'lost' ELSE 'active' END,'hit',hit,'hits',b.hits,'shots',b.max_shots-b.shots);
END; $function$;
