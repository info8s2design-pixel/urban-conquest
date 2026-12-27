-- Run after fixture116, arsenal staging, clan117, defenses117 and def117.
CREATE OR REPLACE FUNCTION public.combat_cell_913(float8,float8,float8,timestamptz,float8) RETURNS text LANGUAGE plpgsql AS $$
BEGIN
 IF $1 IS NULL OR $2 IS NULL OR $3 IS NULL OR $4 IS NULL OR $3<=0 OR $3>25 OR $4<now()-interval '20 seconds' OR $4>now()+interval '5 seconds' OR ($5 IS NOT NULL AND ($5<0 OR $5>=2.8)) THEN RAISE EXCEPTION 'GPS non valido'; END IF;
 RETURN CASE WHEN $1=0 AND $2=0 THEN '0:0' ELSE '1:1' END;
END $$;
CREATE FUNCTION public.tower_action_913(text,text,float8,float8,float8,timestamptz,float8) RETURNS jsonb LANGUAGE sql AS $$ SELECT '{"ok":true}'::jsonb $$;
