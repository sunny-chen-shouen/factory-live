-- A public roster is not proof of ownership. A second device must not obtain an
-- existing factory's token just by knowing its table/name. Legacy rooms unchanged.
create or replace function fl_join_v2(p_code text,p_table int,p_present int,p_claim text) returns jsonb
language plpgsql security definer set search_path=public as $$
declare s fl_sessions%rowtype; c text:=upper(trim(p_code)); nm text; tm uuid; token text; result jsonb;
begin
 select * into s from fl_sessions where code=c for update;
 if not found then raise exception 'no_session'; end if;
 if not coalesce((s.params->>'classroom_v2')::boolean,false) then raise exception 'wrong_version'; end if;
 if p_claim is null or length(p_claim)<32 or length(p_claim)>128 then raise exception 'bad_claim'; end if;
 if p_table is null or p_table<1 or p_table>jsonb_array_length(s.params->'roster'->'names') then raise exception 'bad_name'; end if;
 if p_present is null or p_present not between 3 and 4 then raise exception 'bad_present'; end if;
 nm:=s.params->'roster'->'names'->>(p_table-1);
 select t.id,ts.token into tm,token from fl_teams t join fl_team_secrets ts on ts.team_id=t.id where t.code=c and t.table_no=p_table;
 if found then
  if token is distinct from p_claim then raise exception 'table_taken'; end if;
  return jsonb_build_object('team_id',tm,'token',token,'code',c);
 end if;
 if s.phase<>'lobby' then raise exception 'locked_phase'; end if;
 result:=fl_legacy_join(c,nm,p_table,p_present);
 update fl_team_secrets set token=p_claim where team_id=(result->>'team_id')::uuid;
 return result||jsonb_build_object('token',p_claim);
end $$;

create or replace function fl_host_rejoin_v2(p_code text,p_key text,p_team uuid,p_epoch bigint) returns jsonb
language plpgsql security definer set search_path=public as $$
declare s fl_sessions%rowtype; token text;
begin
 perform fl_chk_host(p_code,p_key);
 select * into s from fl_sessions where code=p_code for update;
 if p_epoch is distinct from s.flow_epoch then raise exception 'stale_phase'; end if;
 select ts.token into token from fl_team_secrets ts join fl_teams t on t.id=ts.team_id where t.id=p_team and t.code=p_code;
 if not found then raise exception 'wrong_session'; end if;
 return jsonb_build_object('team_id',p_team,'token',token,'code',p_code);
end $$;

create or replace function fl_join(p_code text,p_name text,p_table int,p_present int) returns jsonb
language plpgsql security definer set search_path=public as $$
declare c text:=upper(trim(p_code));
begin
 if coalesce((select (params->>'classroom_v2')::boolean from fl_sessions where code=c),false) then raise exception 'refresh_required'; end if;
 return fl_legacy_join(c,p_name,p_table,p_present);
end $$;
revoke all on function fl_join_v2(text,int,int,text) from public;
revoke all on function fl_host_rejoin_v2(text,text,uuid,bigint) from public;
grant execute on function fl_join_v2(text,int,int,text) to anon,authenticated;
grant execute on function fl_host_rejoin_v2(text,text,uuid,bigint) to anon,authenticated;
