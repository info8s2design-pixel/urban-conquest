begin;
do $$
declare a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid(); j jsonb;
begin
 if has_function_privilege('anon','public.triangulation145(boolean)','execute') or has_function_privilege('authenticated','public.settle145(uuid,boolean)','execute') then raise exception 'permissions'; end if;
 insert into profiles(id,titanium,faction) values(a,0,1),(b,0,1);
 perform set_config('fixture.uid',a::text,true);
 insert into territories(id,owner_id,tower_level,faction) values('0:0',a,1,1),('1:0',a,1,1);
 assert (triangulation145()->>'active')::int=0;
 insert into territories(id,owner_id,tower_level,faction) values('0:1',b,1,1);
 assert (select units=4 from fields145 where uid=a);
 assert (select units=2 from fields145 where uid=b);
 update fields145 set stamp=now()-interval '16 hours' where uid=a;
 assert (triangulation145(true)->>'paid')::int=16;
 assert (triangulation145(true)->>'paid')::int=0;
 update territories set owner_id=a,tower_level=10;
 assert (triangulation145()->>'rate')::numeric=10;
 update fields145 set stamp=now()-interval '1 hour' where uid=a;
 update territories set faction=2 where id='0:1';
 j:=triangulation145(true);
 assert (j->>'paid')::int=10 and (j->>'active')::int=0;
 update territories set faction=1;
 insert into territories(id,owner_id,tower_level,faction) select n,a,10,1 from adj145('0:0') on conflict do nothing;
 j:=triangulation145();
 assert (j->>'rate')::numeric=50 and (j->>'active')::int=5;
 delete from territories;
 assert (triangulation145()->>'rate')::numeric=0;
end $$;
rollback;
