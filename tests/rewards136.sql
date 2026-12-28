BEGIN;
DO $$ BEGIN
 IF has_function_privilege('anon','public.season_rewards136()','EXECUTE') OR NOT has_function_privilege('authenticated','public.season_rewards136()','EXECUTE') THEN RAISE EXCEPTION 'reward permission'; END IF;
END $$;
SELECT set_config('fixture.uid','00000000-0000-0000-0000-000000000001',true);
DO $$ DECLARE src text; BEGIN
 SELECT pg_get_functiondef('public.season_rewards136()'::regprocedure) INTO src;
 EXECUTE replace(src,'2027-01-01',to_char((now() AT TIME ZONE 'UTC')::date-60,'YYYY-MM-DD'));
END $$;
INSERT INTO public.season_points133(season,player_id,faction,sector,kind,day,points)
SELECT 1,'00000000-0000-0000-0000-000000000001',0,'136:'||n,'neutral',current_date,10 FROM generate_series(1,50)n;
INSERT INTO public.season_points133(season,player_id,faction,sector,kind,day,points)
SELECT 1,'00000000-0000-0000-0000-000000000002',2,'136:'||n,'neutral',current_date,10 FROM generate_series(1,50)n;
INSERT INTO public.season_points133(season,player_id,faction,sector,kind,day,points)
SELECT 3,'00000000-0000-0000-0000-000000000001',0,'136:active:'||n,'neutral',current_date,10 FROM generate_series(1,150)n;
DO $$ DECLARE r jsonb; BEGIN
 r:=public.season_rewards136();
 IF jsonb_array_length(r->'rewards')<>1 OR r->'rewards'->0->>'tier'<>'silver' OR NOT (r->'rewards'->0->>'champion')::boolean THEN RAISE EXCEPTION 'rewards %',r; END IF;
END $$;
ROLLBACK;
