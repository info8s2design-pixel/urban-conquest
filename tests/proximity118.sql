DO $$
DECLARE agent uuid:='00000000-0000-0000-0000-000000000001'; u uuid:=gen_random_uuid(); r jsonb;
BEGIN
 PERFORM set_config('fixture.uid',agent::text,true);
 UPDATE profiles SET titanium=200000 WHERE id=agent;
 UPDATE territories SET owner_id=agent,faction=0,tower_level=5 WHERE id='0:0';
 ASSERT NOT has_function_privilege('authenticated','public.defenses117_internal(text,text,uuid,text,integer,uuid)','execute');
 ASSERT NOT has_function_privilege('authenticated','public.tower_action_913_internal(text,text,float8,float8,float8,timestamptz,float8)','execute');
 ASSERT NOT has_function_privilege('anon','public.defenses118(text,text,uuid,text,integer,uuid,float8,float8,float8,timestamptz,float8)','execute');
 ASSERT has_function_privilege('authenticated','public.defenses118(text,text,uuid,text,integer,uuid,float8,float8,float8,timestamptz,float8)','execute');
 PERFORM public.defenses118('buy',null,u,'energy_barrier');
 PERFORM public.defenses118('upgrade',null,u,null,1);
 BEGIN PERFORM public.defenses117('install','0:0',u); RAISE EXCEPTION 'unexpected success'; EXCEPTION WHEN OTHERS THEN ASSERT SQLERRM='proximity118'; END;
 BEGIN PERFORM public.defenses118('install','0:0',u); RAISE EXCEPTION 'unexpected success'; EXCEPTION WHEN OTHERS THEN ASSERT SQLERRM='proximity118'; END;
 BEGIN PERFORM public.defenses118('install','0:0',u,null,null,null,1,1,5,now(),0); RAISE EXCEPTION 'unexpected success'; EXCEPTION WHEN OTHERS THEN ASSERT SQLERRM='proximity118'; END;
 BEGIN PERFORM public.defenses118('install','0:0',u,null,null,null,0,0,5,now()-interval '30 seconds',0); RAISE EXCEPTION 'unexpected success'; EXCEPTION WHEN OTHERS THEN ASSERT SQLERRM='proximity118'; END;
 PERFORM public.defenses118('install','0:0',u,null,null,null,0,0,5,now(),0);
 ASSERT (SELECT sector FROM units117 WHERE id=u)='0:0';
 BEGIN PERFORM public.defenses118('remove','0:0',u); RAISE EXCEPTION 'unexpected success'; EXCEPTION WHEN OTHERS THEN ASSERT SQLERRM='proximity118'; END;
 PERFORM public.defenses118('remove','0:0',u,null,null,null,0,0,5,now(),0);
 ASSERT (SELECT sector FROM units117 WHERE id=u) IS NULL;
 BEGIN PERFORM public.tower_action_913('upgrade','0:0',null,null,null,null,null); RAISE EXCEPTION 'unexpected success'; EXCEPTION WHEN OTHERS THEN ASSERT SQLERRM='proximity118'; END;
 r:=public.tower_action_913('upgrade','0:0',0,0,5,now(),0);
 ASSERT r->>'ok'='true';
END $$;
