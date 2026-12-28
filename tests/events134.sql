-- Fixture for resource claims, absent from the earlier isolated fixture.
-- This file is run after migration by CI.
DO $$ BEGIN
 IF has_table_privilege('authenticated','public.event_actions134','INSERT') OR has_table_privilege('authenticated','public.event_rewards134','INSERT') OR has_function_privilege('anon','public.event_state134(date)','EXECUTE') OR has_function_privilege('authenticated','public.event_record134()','EXECUTE') THEN RAISE EXCEPTION 'event privilege leak'; END IF;
END $$;
BEGIN;
SELECT set_config('fixture.uid','00000000-0000-0000-0000-000000000001',true);
DO $$ DECLARE src text; BEGIN
 SELECT pg_get_functiondef('public.event_record134()'::regprocedure) INTO src;
 EXECUTE replace(src,'2027-01-01',to_char((now() AT TIME ZONE 'UTC')::date,'YYYY-MM-DD'));
 SELECT pg_get_functiondef('public.event_state134(date)'::regprocedure) INTO src;
 EXECUTE replace(src,'2027-01-01',to_char((now() AT TIME ZONE 'UTC')::date,'YYYY-MM-DD'));
END $$;
DO $$ DECLARE r jsonb; d date:=(now() AT TIME ZONE 'UTC')::date; u uuid:=auth.uid(); before_ti int; BEGIN
 SELECT titanium INTO before_ti FROM profiles WHERE id=u;
 BEGIN PERFORM public.event_state134(d); RAISE EXCEPTION 'claim should fail'; EXCEPTION WHEN OTHERS THEN IF SQLERRM<>'event_not_claimable' THEN RAISE; END IF; END;
 INSERT INTO public.resource_claims(player_id,sector,claim_day) VALUES(u,'134:1',d),(u,'134:2',d),(u,'134:3',d);
 r:=public.event_state134(NULL);
 IF (r->>'progress')::int<>3 OR r->>'kind'<>'collect' THEN RAISE EXCEPTION 'event progress %',r; END IF;
 r:=public.event_state134(d);
 IF (r->>'titanium')::int<>before_ti+75 OR NOT (r->>'claimed')::boolean THEN RAISE EXCEPTION 'event reward %',r; END IF;
 BEGIN PERFORM public.event_state134(d); RAISE EXCEPTION 'duplicate claim should fail'; EXCEPTION WHEN OTHERS THEN IF SQLERRM<>'event_not_claimable' THEN RAISE; END IF; END;
END $$;
ROLLBACK;
