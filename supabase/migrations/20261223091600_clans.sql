begin;
create table if not exists public.clans_916 (
 tag text primary key check (tag ~ '^[A-Z0-9]{2,5}$'),
 name text not null check (char_length(name) between 3 and 24 and name ~ '^[[:alnum:] _-]+$'),
 leader uuid not null unique references public.profiles(id) on delete cascade
);
create table if not exists public.clan_members_916 (
 agent uuid primary key references public.profiles(id) on delete cascade,
 tag text not null references public.clans_916(tag) on delete cascade,
 joined timestamptz not null default now()
);
create index if not exists clan_members_tag_916 on public.clan_members_916(tag);
alter table public.clans_916 enable row level security;
alter table public.clan_members_916 enable row level security;
revoke all on public.clans_916,public.clan_members_916 from public,anon,authenticated;

create or replace function public.clan_916(p_action text default 'read',p_name text default '',p_tag text default '')
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
 u uuid := auth.uid();
 t text := upper(trim(p_tag));
 n text := trim(p_name);
 current_tag text;
begin
 if u is null then raise exception 'profile_required'; end if;
 perform 1 from public.profiles where id=u for update;
 if not found then raise exception 'profile_required'; end if;
 select tag into current_tag from public.clan_members_916 where agent=u;
 if p_action in ('create','join') then
  if current_tag is not null then raise exception 'already_member'; end if;
  if t is null or t !~ '^[A-Z0-9]{2,5}$' then raise exception 'invalid_tag'; end if;
  if p_action='create' then
   if n is null or char_length(n) not between 3 and 24 or n !~ '^[[:alnum:] _-]+$' then raise exception 'invalid_name'; end if;
   insert into public.clans_916 values(t,n,u) on conflict do nothing;
   if not found then raise exception 'tag_taken'; end if;
  else
   perform 1 from public.clans_916 where tag=t for update;
   if not found then raise exception 'unknown_tag'; end if;
  end if;
  insert into public.clan_members_916(agent,tag) values(u,t);
  current_tag:=t;
 elsif p_action='leave' then
  if exists(select from public.clans_916 where leader=u) then raise exception 'leader_required'; end if;
  delete from public.clan_members_916 where agent=u;
  current_tag:=null;
 elsif p_action is distinct from 'read' then raise exception 'invalid_action';
 end if;
 if current_tag is null then return '{}'::jsonb; end if;
 return (select jsonb_build_object('name',c.name,'tag',c.tag,'leader',c.leader=u,
 'members',(select jsonb_agg(jsonb_build_object('name',case when p.agent_name ~ '^[[:alnum:] _.-]{1,18}$' then p.agent_name else 'Agente' end,
 'leader',m.agent=c.leader,'me',m.agent=u,'faction',p.faction) order by (m.agent=c.leader) desc,m.joined)
 from public.clan_members_916 m join public.profiles p on p.id=m.agent where m.tag=c.tag))
 from public.clans_916 c where c.tag=current_tag);
end $$;
revoke all on function public.clan_916(text,text,text) from public,anon;
grant execute on function public.clan_916(text,text,text) to authenticated;
notify pgrst,'reload schema';
commit;
