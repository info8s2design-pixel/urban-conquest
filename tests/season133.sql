-- Isolated PostgreSQL only. Test scoring by temporarily moving epoch in test function.
DO $$ BEGIN
 IF has_table_privilege('authenticated','public.season_points133','INSERT') OR has_function_privilege('authenticated','public.season_capture133()','EXECUTE') OR has_function_privilege('anon','public.season_state133(integer)','EXECUTE') THEN RAISE EXCEPTION 'season privilege leak'; END IF;
END $$;
BEGIN;
SELECT set_config('fixture.uid','00000000-0000-0000-0000-000000000001',true);
DO $$ DECLARE r jsonb; BEGIN
 r:=public.season_state133();
 IF jsonb_array_length(r->'factions')<>4 OR (r->>'me')::int<>0 THEN RAISE EXCEPTION 'season initial state %',r; END IF;
END $$;
-- Shift only the trigger epoch in this rolled-back fixture so test does not depend on runner date.
DO $$ DECLARE src text; BEGIN
 SELECT pg_get_functiondef('public.season_capture133()'::regprocedure) INTO src;
 EXECUTE replace(src,'2027-01-01',to_char(current_date,'YYYY-MM-DD'));
END $$;
INSERT INTO territories(id,owner_id,tower_level,faction,captured_at) VALUES('133:133','00000000-0000-0000-0000-000000000001',1,0,now());
UPDATE territories SET tower_level=2 WHERE id='133:133';
UPDATE territories SET tower_level=3 WHERE id='133:133';
DO $$ BEGIN
 IF (SELECT sum(points) FROM public.season_points133 WHERE sector='133:133')<>15 THEN RAISE EXCEPTION 'season dedup failed'; END IF;
END $$;
ROLLBACK;
