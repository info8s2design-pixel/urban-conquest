CREATE OR REPLACE FUNCTION public.combat_cell_913(p_lat double precision,p_lon double precision,p_accuracy double precision,p_fix_time timestamptz,p_speed double precision)
RETURNS text LANGUAGE plpgsql SET search_path='' AS $function$
DECLARE x double precision; z double precision; q0 integer; r0 integer; q integer; r integer;
BEGIN
 IF p_lat IS NULL OR p_lon IS NULL OR p_accuracy IS NULL OR p_fix_time IS NULL
 OR NOT(p_lat BETWEEN -85.05 AND 85.05) OR NOT(p_lon>=-180 AND p_lon<180)
 OR NOT(p_accuracy>0 AND p_accuracy<=40) OR p_fix_time<=now()-interval '30 seconds'
 OR p_fix_time>now()+interval '5 seconds' OR (p_speed IS NOT NULL AND NOT(p_speed>=0 AND p_speed<2.8))
 THEN RAISE EXCEPTION 'GPS non valido'; END IF;
 x:=radians(p_lon)*6378137.0/61.0; z:=asinh(tan(radians(p_lat)))*6378137.0/61.0;
 q0:=floor(x/sqrt(3.0)-z/3.0+0.5); r0:=floor(z/1.5+0.5);
 SELECT a,b INTO q,r FROM generate_series(q0-1,q0+1) a CROSS JOIN generate_series(r0-1,r0+1) b
 ORDER BY power(x-(a+b/2.0)*sqrt(3.0),2)+power(z-b*1.5,2),a,b LIMIT 1;
 RETURN q::text||':'||r::text;
END; $function$;
