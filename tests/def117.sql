do $$
declare a uuid:='00000000-0000-0000-0000-000000000001';b uuid:='00000000-0000-0000-0000-000000000002'; c uuid:=gen_random_uuid(); u uuid; v uuid; x jsonb; y jsonb; item text; before_ti int;
begin
 assert not has_function_privilege('anon','public.defenses117(text,text,uuid,text,int,uuid)','execute');
 insert into profiles(id,faction,titanium) values(c,2,200000);
 update profiles set titanium=200000 where id=b;
 insert into clan_members_916 values(b,'TEST'),(c,'TEST');
 update territories set owner_id=b,faction=2,tower_level=1;
 perform set_config('fixture.uid',b::text,true);
 foreach item in array array['energy_barrier','emp_jammer','defense_turret','regeneration_core','guardian_drone','aegis_fortress'] loop
  u:=gen_random_uuid();
  x:=public.defenses117('buy',null,u,item);
  begin perform public.defenses117('buy',null,u,item);raise exception 'duplicate';exception when unique_violation then null;end;
  for i in 1..4 loop perform public.defenses117('upgrade',null,u,null,i);end loop;
  begin perform public.defenses117('upgrade',null,u,null,5);raise exception 'over';exception when others then assert sqlerrm='level117';end;
  if item='energy_barrier' then v:=u;perform public.defenses117('install','0:0',u);
  else begin perform public.defenses117('install','0:0',u);raise exception 'full';exception when others then assert sqlerrm='full117';end;end if;
 end loop;
 assert (select titanium from profiles where id=b)=149400;
 perform public.defenses117('install','0:0',u,null,null,v);
 update territories set tower_level=5;
 perform set_config('fixture.uid',c::text,true);
 v:=gen_random_uuid();perform public.defenses117('buy',null,v,'regeneration_core');
 begin perform public.defenses117('install','0:0',v);raise exception 'consent';exception when others then assert sqlerrm='owner117';end;
 perform set_config('fixture.uid',b::text,true);perform public.defenses117('open','0:0');
 perform set_config('fixture.uid',c::text,true);perform public.defenses117('install','0:0',v);
 perform set_config('fixture.uid',a::text,true);
 x:=public.begin_combat_963('0:0',0,0,5,now(),0);
 assert x#>>'{defense117,aegis_fortress}'='5';
 perform set_config('fixture.uid',b::text,true);
 begin perform public.defenses117('remove','0:0',u);raise exception 'busy';exception when others then assert sqlerrm='busy117';end;
 perform set_config('fixture.uid',a::text,true);
 for i in 1..9 loop
 update combat_sessions set started_at=clock_timestamp()-interval '1 second',last_shot=null;
 y:=public.fire_combat_963((x->>'battle_id')::uuid,4*sin(2.1),3*cos(2.1*1.45),1000,0,0,5,now(),0);
 if i=1 then assert y->>'remaining117'='260';end if;
 if i=2 then assert y->>'heal117'='150';end if;
 end loop;
 assert y->>'status'='won';
 assert not exists(select from units117 where sector is not null);
 assert (select count(*) from units117)=7;
end$$;
