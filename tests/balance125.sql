-- Runs after the previous regression suite, isolated only.
do $$
declare a uuid:='00000000-0000-0000-0000-000000000001'; b uuid:='00000000-0000-0000-0000-000000000002'; u uuid; before_ti int; x jsonb; y jsonb;
begin
 assert public.weapon_stats_116('railgun',5) = '{"aim":8,"ammo":0,"slow":0,"double":3}'::jsonb;
 assert public.weapon_stats_116('photon',5) = '{"aim":14,"ammo":3,"slow":0,"double":0}'::jsonb;
 assert public.weapon_stats_116('gravity',5) = '{"aim":12,"ammo":0,"slow":48,"double":0}'::jsonb;
 assert public.weapon_stats_116('emp',5) = '{"aim":0,"ammo":0,"slow":45,"double":0}'::jsonb;
 assert not has_function_privilege('authenticated','public.defenses117_internal(text,text,uuid,text,int,uuid)','execute');
 perform set_config('fixture.uid',a::text,true);
 update profiles set titanium=100000,shield_level=1,radar_level=1 where id=a;
 update agent_arsenal_971 set equipped='pulse',upgrades_116='{}' where player_id=a;
 for i in 1..4 loop perform public.arsenal_116('upgrade','pulse',i); end loop;
 assert (select titanium from profiles where id=a)=95500;
 update agent_arsenal_971 set upgrades_116='{}' where player_id=a;
 delete from combat_sessions;
 update territories set owner_id=b,faction=2,tower_level=5 where id='0:0';
 perform set_config('fixture.uid',b::text,true);
 update profiles set titanium=100000 where id=b;
 foreach x in array array['"energy_barrier"'::jsonb,'"guardian_drone"'::jsonb,'"aegis_fortress"'::jsonb,'"regeneration_core"'::jsonb] loop
  u:=gen_random_uuid();
  perform public.defenses118('buy',null,u,x#>>'{}');
  select titanium into before_ti from profiles where id=b;
  for i in 1..4 loop perform public.defenses118('upgrade',null,u,null,i); end loop;
  assert (select titanium from profiles where id=b)=before_ti-4500;
  perform public.defenses118('install','0:0',u,null,null,null,0,0,5,now(),0);
 end loop;
 perform set_config('fixture.uid',a::text,true);
 x:=public.begin_combat_963('0:0',0,0,5,now(),0);
 assert x#>>'{defense117,cap125}'='3000';
 assert (x->>'shots')::int >= (x->>'needed')::int+3;
 for i in 1..(x->>'shots')::int loop
  update combat_sessions set started_at=clock_timestamp()-interval '1 second',last_shot=null where player_id=a;
  y:=public.fire_combat_963((x->>'battle_id')::uuid,4*sin(2.1),3*cos(2.1*1.45),1000,0,0,5,now(),0);
  exit when y->>'status'='won';
 end loop;
 assert y->>'status'='won';
end$$;
