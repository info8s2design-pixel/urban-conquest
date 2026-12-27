BEGIN;
ALTER FUNCTION public.defenses117(text,text,uuid,text,integer,uuid) RENAME TO defenses117_internal;
REVOKE ALL ON FUNCTION public.defenses117_internal(text,text,uuid,text,integer,uuid) FROM PUBLIC,anon,authenticated;
CREATE FUNCTION public.defenses118(a text DEFAULT 'read', k text DEFAULT NULL, u uuid DEFAULT NULL, item text DEFAULT NULL, expected integer DEFAULT NULL, prev uuid DEFAULT NULL, p_lat double precision DEFAULT NULL, p_lon double precision DEFAULT NULL, p_accuracy double precision DEFAULT NULL, p_fix_time timestamptz DEFAULT NULL, p_speed double precision DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'auth117'; END IF;
 IF a IS NULL OR a NOT IN ('read','buy','upgrade','install','remove','open','close') THEN RAISE EXCEPTION 'invalid117'; END IF;
 IF a IN ('install','remove','open','close') THEN
  IF k IS NULL THEN RAISE EXCEPTION 'proximity118'; END IF;
  BEGIN
   IF public.combat_cell_913(p_lat,p_lon,p_accuracy,p_fix_time,p_speed) IS DISTINCT FROM k THEN RAISE EXCEPTION 'proximity118'; END IF;
  EXCEPTION WHEN OTHERS THEN RAISE EXCEPTION 'proximity118'; END;
 ELSIF a IN ('buy','upgrade') THEN k:=NULL;
 END IF;
 RETURN public.defenses117_internal(a,k,u,item,expected,prev);
END; $$;
REVOKE ALL ON FUNCTION public.defenses118(text,text,uuid,text,integer,uuid,double precision,double precision,double precision,timestamptz,double precision) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.defenses118(text,text,uuid,text,integer,uuid,double precision,double precision,double precision,timestamptz,double precision) TO authenticated;
CREATE FUNCTION public.defenses117(a text DEFAULT 'read', k text DEFAULT NULL, u uuid DEFAULT NULL, item text DEFAULT NULL, expected integer DEFAULT NULL, prev uuid DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF a IS NULL OR a NOT IN ('read','buy','upgrade') THEN RAISE EXCEPTION 'proximity118'; END IF;
 RETURN public.defenses118(a,k,u,item,expected,prev);
END; $$;
REVOKE ALL ON FUNCTION public.defenses117(text,text,uuid,text,integer,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.defenses117(text,text,uuid,text,integer,uuid) TO authenticated;
ALTER FUNCTION public.tower_action_913(text,text,double precision,double precision,double precision,timestamptz,double precision) RENAME TO tower_action_913_internal;
REVOKE ALL ON FUNCTION public.tower_action_913_internal(text,text,double precision,double precision,double precision,timestamptz,double precision) FROM PUBLIC,anon,authenticated;
CREATE FUNCTION public.tower_action_913(p_action text,p_sector text,p_lat double precision,p_lon double precision,p_accuracy double precision,p_fix_time timestamptz,p_speed double precision DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'auth117'; END IF;
 BEGIN
  IF p_sector IS NULL OR public.combat_cell_913(p_lat,p_lon,p_accuracy,p_fix_time,p_speed) IS DISTINCT FROM p_sector THEN RAISE EXCEPTION 'proximity118'; END IF;
 EXCEPTION WHEN OTHERS THEN RAISE EXCEPTION 'proximity118'; END;
 RETURN public.tower_action_913_internal(p_action,p_sector,p_lat,p_lon,p_accuracy,p_fix_time,p_speed);
END; $$;
REVOKE ALL ON FUNCTION public.tower_action_913(text,text,double precision,double precision,double precision,timestamptz,double precision) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.tower_action_913(text,text,double precision,double precision,double precision,timestamptz,double precision) TO authenticated;
NOTIFY pgrst,'reload schema';
COMMIT;
