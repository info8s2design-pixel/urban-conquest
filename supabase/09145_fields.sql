-- A rate unit is one third of a Ti per hour. Preserve fractions across claims.
create table public.fields145(
 uid uuid primary key references public.profiles(id) on delete cascade,
 units int not null default 0 check(units between 0 and 150),
 active int not null default 0 check(active between 0 and 5),
 stored numeric not null default 0 check(stored>=0),
 seconds_used numeric not null default 0 check(seconds_used between 0 and 43200),
 stamp timestamptz not null default clock_timestamp()
);
alter table public.fields145 enable row level security;
revoke all on public.fields145 from public,anon,authenticated;

create function public.adj145(k text) returns table(n text,following text)
language sql immutable strict set search_path='' as $$
 with ring as (select ord,(split_part(k,':',1)::bigint+x)::text||':'||(split_part(k,':',2)::bigint+y)::text id
 from (values (1,1,0),(2,0,1),(3,-1,1),(4,-1,0),(5,0,-1),(6,1,-1)) d(ord,x,y)
 where k ~ '^-?[0-9]{1,10}:-?[0-9]{1,10}$')
 select a.id,b.id from ring a join ring b on b.ord=a.ord%6+1
$$;

create function public.rates145(u uuid) returns table(units int,active int)
language sql stable set search_path='' as $$
 with triangles as (
 select distinct array[least(a.id,b.id,c.id),greatest(a.id,b.id,c.id),
 (select v from unnest(array[a.id,b.id,c.id]) v order by v offset 1 limit 1)] ids,
 2*least(5,1+(a.tower_level+b.tower_level+c.tower_level-3)/6)*
 (1+coalesce((b.owner_id=u)::int,0)+coalesce((c.owner_id=u)::int,0)) share
 from public.territories a join public.profiles p on p.id=a.owner_id and p.faction=a.faction
 cross join lateral public.adj145(a.id) d
 join public.territories b on b.id=d.n and b.faction=a.faction
 join public.territories c on c.id=d.following and c.faction=a.faction
 where a.owner_id=u and least(a.tower_level,b.tower_level,c.tower_level)>0
 order by share desc,ids limit 5)
 select coalesce(sum(share),0)::int,count(*)::int from triangles
$$;

create function public.settle145(u uuid,refresh_rate boolean) returns public.fields145
language plpgsql set search_path='' as $$
declare f public.fields145; elapsed numeric; t timestamptz;
begin
 insert into public.fields145(uid) select id from public.profiles where id=u on conflict do nothing;
 select * into f from public.fields145 where uid=u for update;
 if not found then return null; end if;
 t:=greatest(clock_timestamp(),f.stamp);
 elapsed:=least(43200-f.seconds_used,extract(epoch from t-f.stamp));
 if f.units>0 then
  f.stored:=f.stored+elapsed*f.units;
  f.seconds_used:=f.seconds_used+elapsed;
 end if;
 if refresh_rate then select * into f.units,f.active from public.rates145(u); end if;
 update public.fields145 set stamp=t,units=f.units,active=f.active,stored=f.stored,seconds_used=f.seconds_used where uid=u returning * into f;
 return f;
end $$;

create function public.change145() returns trigger language plpgsql security definer set search_path='' as $$
declare u uuid;
begin
 if tg_op='UPDATE' and (old.id,old.faction,old.owner_id,old.tower_level) is not distinct from (new.id,new.faction,new.owner_id,new.tower_level) then return null; end if;
 for u in select distinct x from (
 select old.owner_id x union all select new.owner_id union all
 select t.owner_id from (select n from public.adj145(old.id) union select n from public.adj145(new.id)) d join public.territories t on t.id=d.n
 ) s where x is not null order by x loop
 perform public.settle145(u,true);
 end loop;
 return null;
end $$;
create trigger changed145 after insert or update or delete on public.territories for each row execute function public.change145();
insert into public.fields145(uid,units,active)
 select p.u,r.units,r.active from (select distinct owner_id u from public.territories where owner_id is not null) p
 cross join lateral public.rates145(p.u) r where r.active>0;

create function public.triangulation145(claim boolean default false) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); f public.fields145; amount int:=0; balance int;
begin
 if u is null then raise exception 'authentication_required'; end if;
 select titanium into strict balance from public.profiles where id=u for update;
 f:=public.settle145(u,false);
 if claim and f.stored>=10800 then
  amount:=floor(f.stored/10800)::int;
  update public.fields145 set stored=stored-amount*10800,seconds_used=0 where uid=u returning * into f;
  update public.profiles set titanium=titanium+amount where id=u returning titanium into balance;
 end if;
 return jsonb_build_object('active',f.active,'rate',round(f.units/3.0,2),'available',floor(f.stored/10800),
 'capacity',floor((f.stored+(43200-f.seconds_used)*f.units)/10800),'paid',amount,'titanium',balance);
end $$;
revoke all on function public.adj145(text),public.rates145(uuid),public.settle145(uuid,boolean),public.change145(),public.triangulation145(boolean) from public,anon,authenticated;
grant execute on function public.triangulation145(boolean) to authenticated;
