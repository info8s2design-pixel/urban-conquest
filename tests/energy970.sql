-- Only for an authenticated-project fixture with empty equatorial test cells.
-- All writes live in a subtransaction that is always rolled back.
do $test$
declare u uuid; team int; i int; paid int:=0; res jsonb; battle uuid; x float8; before_ti int; tt float8;
begin
 select id,faction,titanium into strict u,team,before_ti from public.profiles limit 1;
 if exists(select from public.territories where id in (select j||':0' from generate_series(-1,21) j)) then raise exception 'test sector occupied';end if;
 begin
 perform set_config('request.jwt.claim.sub',u::text,true);
 for i in 0..19 loop
  insert into public.territories(id,latitude,longitude,faction,owner_id) values(i||':0',0,degrees(i*61*sqrt(3.0)/6378137),team,u);
  if (select defense from public.energy_bonus_970('0:0'))<>(array[0,5,10,10,15,15,15,15,15,20,20,20,20,20,20,20,20,20,20,30])[i+1] then raise exception 'defense %',i;end if;
  if (select production from public.energy_bonus_970('0:0'))<>(array[0,5,10,10,15,15,15,15,15,20,20,20,20,20,20,20,20,20,20,25])[i+1] then raise exception 'production %',i;end if;
 end loop;
 res:=public.energy_area_970(0,0);
 if jsonb_array_length(res->'rows')+jsonb_array_length(res->'extensions')<>20 then raise exception 'area';end if;
 for i in 0..3 loop
  res:=public.tower_action_913('collect',i||':0',0,degrees(i*61*sqrt(3.0)/6378137),5,now(),0);
  paid:=paid+(res->>'reward970')::int;
 end loop;
 if paid is distinct from 125 or (select titanium from public.profiles where id=u)<>before_ti+125 then raise exception 'incorrect payout'; end if;
 begin
  perform public.tower_action_913('collect','0:0',0,0,5,now(),0);
  raise exception 'duplicate accepted';
 exception when others then if sqlerrm not like 'Risorse già raccolte%' then raise;end if;end;
 perform public.tower_action_913('upgrade','3:0',null,null,null,null,null);
 update public.territories set faction=(team+1)%4,owner_id=null where id in ('5:0','6:0');
 if (select defense from public.energy_bonus_970('0:0'))<>15 or (select defense from public.energy_bonus_970('6:0'))<>5 then raise exception 'split';end if;
 x:=degrees(5*61*sqrt(3.0)/6378137);
 update public.combat_sessions set started_at=now()-interval '2 minutes' where player_id=u;
 res:=public.begin_combat_963('5:0',0,x,5,now(),0);
 battle:=(res->>'battle_id')::uuid;tt:=(res->>'tolerance')::float8/3*.65;
 for i in 1..4 loop
  update public.combat_sessions set started_at=clock_timestamp()-interval '1 second',last_shot=null where player_id=u;
  res:=public.fire_combat_963(battle,4*sin(1.62),case when i=1 then tt*.98 else 0 end,1000,0,x,5,now(),0);
  if (res->>'hit')::boolean is distinct from (i>1) or (res->>'defense970')::int<>5 then raise exception 'aim mismatch %',i;end if;
 end loop;
 if res->>'status' is distinct from 'won' or (select defense from public.energy_bonus_970('6:0'))<>0 then raise exception 'capture';end if;
 begin
  perform public.fire_combat_963(battle,0,0,1000,0,x,5,now(),0);
  raise exception 'won twice';
 exception when others then if sqlerrm not like 'Battaglia terminata%' then raise;end if;end;
 raise exception using errcode='Z0970',message='discard fixtures';
 exception when sqlstate 'Z0970' then null;
 end;
 if exists(select from public.territories where id='0:0') or (select titanium from public.profiles where id=u)<>before_ti then raise exception 'rollback';end if;
end $test$;
