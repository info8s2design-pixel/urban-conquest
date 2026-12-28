-- Test on isolated fixture only.
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS agent_name text DEFAULT 'Agent';
DO $$ BEGIN
 IF has_function_privilege('anon','public.clan_season135()','EXECUTE') OR has_function_privilege('authenticated','public.season_clan_stamp135()','EXECUTE') THEN RAISE EXCEPTION 'clan intelligence privilege leak'; END IF;
END $$;
BEGIN;
SELECT set_config('fixture.uid','00000000-0000-0000-0000-000000000001',true);
DELETE FROM clan_members_916;
INSERT INTO clan_members_916(agent,tag) VALUES('00000000-0000-0000-0000-000000000001','ABC'),('00000000-0000-0000-0000-000000000002','ABC');
DO $$ DECLARE s int:=greatest(1,1+((now() AT TIME ZONE 'UTC')::date-date '2027-01-01')/30); d date:=current_date; r jsonb; BEGIN
 INSERT INTO season_points133(season,player_id,faction,sector,kind,day,points) VALUES(s,'00000000-0000-0000-0000-000000000001',0,'135:1','neutral',d,10),(s,'00000000-0000-0000-0000-000000000002',2,'135:2','enemy',d,30);
 r:=public.clan_season135();
 IF (r->>'total')::int<>40 OR (r->>'me')::int<>10 OR jsonb_array_length(r->'members')<>2 THEN RAISE EXCEPTION 'clan stats %',r; END IF;
 UPDATE clan_members_916 SET tag='XYZ' WHERE agent='00000000-0000-0000-0000-000000000002';
 r:=public.clan_season135();
 IF (r->>'total')::int<>40 OR jsonb_array_length(r->'members')<>1 THEN RAISE EXCEPTION 'clan switch %',r; END IF;
 PERFORM set_config('fixture.uid','00000000-0000-0000-0000-000000000002',true);
 r:=public.clan_season135();
 IF (r->>'total')::int<>0 OR (r->>'me')::int<>0 THEN RAISE EXCEPTION 'clan transfer %',r; END IF;
END $$;
ROLLBACK;
