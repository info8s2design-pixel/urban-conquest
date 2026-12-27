-- Ephemeral, empty PostgreSQL only.
create role anon;
create role authenticated;
create schema auth;
create function auth.uid() returns uuid language sql as $$select nullif(current_setting('fixture.uid',true),'')::uuid$$;
create table profiles(id uuid primary key,titanium int check(titanium>=0),faction int,shield_level int default 1,radar_level int default 1,extractor_level int default 1,xp int default 0,level int default 1);
create table agent_arsenal_971(player_id uuid primary key,owned text[] default array['pulse'],equipped text default 'pulse',check(equipped=any(owned)),check(owned<@array['pulse','plasma','railgun','precision','shield','emp']));
create table territories(id text primary key,owner_id uuid,tower_level int,faction int,captured_at timestamptz);
create table combat_sessions(player_id uuid primary key,battle_id uuid,sector text,defender uuid,defense_level int,started_at timestamptz,last_shot timestamptz,shots int,hits int,max_shots int,required_hits int,tolerance float8,manual_961 boolean,hybrid_963 boolean,arsenal_971 text default 'pulse' check(arsenal_971 in ('pulse','plasma','railgun','precision','shield','emp')));
create table mission_events(a uuid,b date,c text,d text,primary key(a,b,c,d));
create function public.combat_cell_913(float8,float8,float8,timestamptz,float8) returns text language sql as $$select '0:0'::text$$;
create function public.energy_bonus_970(text) returns table(defense int) language sql as $$select 0$$;
create function public.landmark_bonus_981(text,text) returns int language sql as $$select 0$$;
insert into profiles(id,titanium,faction) values('00000000-0000-0000-0000-000000000001',200000,0),('00000000-0000-0000-0000-000000000002',0,2);
insert into territories values('0:0',null,2,1,now());
insert into agent_arsenal_971(player_id) select id from profiles where faction=0;
