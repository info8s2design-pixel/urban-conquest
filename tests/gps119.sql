DO $$ BEGIN
 ASSERT public.combat_cell_913(0,0,40,now()-interval '29 seconds',0)='0:0';
 ASSERT public.combat_cell_913(0,0.01,40,now(),0)<>'0:0';
 BEGIN PERFORM public.combat_cell_913(0,0,41,now(),0); RAISE EXCEPTION 'unexpected success'; EXCEPTION WHEN OTHERS THEN ASSERT SQLERRM='GPS non valido'; END;
 BEGIN PERFORM public.combat_cell_913(0,0,40,now()-interval '30 seconds',0); RAISE EXCEPTION 'unexpected success'; EXCEPTION WHEN OTHERS THEN ASSERT SQLERRM='GPS non valido'; END;
 BEGIN PERFORM public.combat_cell_913(0,0,40,now(),2.8); RAISE EXCEPTION 'unexpected success'; EXCEPTION WHEN OTHERS THEN ASSERT SQLERRM='GPS non valido'; END;
END $$;
