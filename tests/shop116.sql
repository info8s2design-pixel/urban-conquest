do $$
declare item text; a jsonb; b jsonb; z jsonb; lv int; old_ti int; expected int; i int:=0; slow int;
begin
 assert not has_function_privilege('anon','public.arsenal_116(text,text,integer)','execute');
 assert has_function_privilege('authenticated','public.arsenal_116(text,text,integer)','execute');
 begin perform public.arsenal_116();raise exception 'unauthenticated';exception when others then assert sqlerrm='profile_required';end;
 perform set_config('fixture.uid','00000000-0000-0000-0000-000000000002',true);
 begin perform public.arsenal_116('equip','ion');raise exception 'unowned';exception when others then assert sqlerrm='not_owned';end;
 begin perform public.arsenal_116('buy','ion');raise exception 'negative';exception when others then assert sqlerrm='insufficient_titanium';end;
 perform set_config('fixture.uid','00000000-0000-0000-0000-000000000001',true);
 expected:=200000;
 foreach item in array array['pulse','plasma','railgun','ion','arc','quantum','photon','gravity','fusion','nova','singularity','precision','shield','emp'] loop
  i:=i+1;
  if item<>'pulse' then perform public.arsenal_116('buy',item);end if;
  expected:=expected-(array[0,500,1200,1400,1700,2100,2400,3000,3800,4800,6500,350,600,800])[i];
  begin perform public.arsenal_116('buy',item);raise exception 'duplicate';exception when others then assert sqlerrm='already_owned';end;
  for lv in 1..(case when i<=11 then 5 else 1 end) loop
   if lv>1 then
    perform public.arsenal_116('upgrade',item,lv-1);
    expected:=expected-(array[500,1000,1500,3000])[lv-1];
    if lv=2 then begin perform public.arsenal_116('upgrade',item,1);raise exception 'replay';exception when others then assert sqlerrm='stale_level';end;end if;
   end if;
   a:=public.arsenal_116('equip',item);assert (a->>'titanium')::int=expected;
   update combat_sessions set started_at=now()-interval '2 minutes';
   b:=public.begin_combat_963('0:0',0,0,5,now(),0);
   assert b->>'arsenal'=item and (b->>'weapon_level')::int=lv;
   assert (b->>'shots')::int=7+(b->'bonus'->>'ammo')::int;
   perform public.arsenal_116('equip','pulse');
   update combat_sessions set started_at=clock_timestamp()-interval '1 second';
   slow:=(b->'bonus'->>'slow')::int;
   z:=public.fire_combat_963((b->>'battle_id')::uuid,4*sin(1.74*(1-slow/100.0)),0,1000,0,0,5,now(),0);
   assert (z->>'hits')::int=(case when (b->'bonus'->>'double')::int>0 then 2 else 1 end);
  end loop;
  if i<=11 then begin perform public.arsenal_116('upgrade',item,5);raise exception 'over';exception when others then assert sqlerrm='max_level';end;end if;
 end loop;
 a:=public.arsenal_116('buy_device','tactical_assistant');
 for lv in 1..4 loop a:=public.arsenal_116('upgrade_device','tactical_assistant',lv);end loop;
 assert a->'devices'->>'tactical_assistant'='5' and (a->>'titanium')::int=expected-8500;
 begin perform public.arsenal_116('upgrade_device','tactical_assistant',5);raise exception 'over';exception when others then assert sqlerrm='max_level';end;
end $$;
