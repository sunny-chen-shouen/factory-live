-- Classroom v2: additive fields, capability-checked writes, epoch fencing.
-- Existing rooms retain legacy rules. No historical rows are removed.
alter table fl_sessions add column flow_epoch bigint not null default 0;
alter table fl_decisions add column complete boolean not null default true;
alter table fl_decisions add column client_seq bigint not null default 0;
alter table fl_decisions add column flow_epoch bigint not null default 0;
alter table fl_runs add column shift_id text;
alter table fl_runs add column client_seq bigint not null default 0;
alter table fl_runs add column flow_epoch bigint not null default 0;
alter table fl_runs drop constraint fl_runs_q_check;
alter table fl_runs add constraint fl_runs_q_check check(q >= 0);

create or replace function fl_legacy_submit(p_team uuid, p_token text, p_period int, p_renew boolean, p_L int, p_predict int)
returns void language plpgsql security definer set search_path = public as $$
declare v_code text; v_phase text; v_present int;
begin
  v_code := fl_chk_team(p_team, p_token);
  select phase into v_phase from fl_sessions where code = v_code;
  if v_phase <> 'decide' || p_period::text then raise exception 'not_deciding'; end if;
  select present into v_present from fl_teams where id = p_team;
  if p_period not in (0,1,2) or (p_period=0 and not coalesce((select (params->>'extended_rounds')::boolean from fl_sessions where code=v_code),false)) then raise exception 'bad_period'; end if;
  if p_period < 2 then p_renew := true; end if;
  if not p_renew then p_L := 0; end if;
  if p_L < 0 or p_L > v_present then raise exception 'bad_L'; end if;
  if p_predict is not null and (p_predict < 0 or p_predict > 60) then raise exception 'bad_predict'; end if;
  insert into fl_decisions(team_id, period, renew, L, predict)
       values (p_team, p_period, p_renew, p_L, case when p_period = 2 then p_predict end)
  on conflict (team_id, period)
  do update set renew = excluded.renew, L = excluded.L, predict = excluded.predict, updated_at = now();
  perform fl_bump(v_code);
end $$;

create or replace function fl_legacy_report(p_team uuid, p_token text, p_target uuid, p_kind text, p_L int, p_q int)
returns void language plpgsql security definer set search_path = public as $$
declare v_code text; v_phase text; v_tcode text; v_present int; v_dL int; v_renew boolean; v_period int;
begin
  v_code := fl_chk_team(p_team, p_token);
  select code, present into v_tcode, v_present from fl_teams where id = p_target;
  if v_tcode is distinct from v_code then raise exception 'wrong_session'; end if;
  if p_target = p_team then raise exception 'self_report'; end if;
  select phase into v_phase from fl_sessions where code = v_code;
  if p_q < 0 or p_q > 300 then raise exception 'bad_q'; end if;

  if p_kind = 'trial' then
    if v_phase <> 'trial' then raise exception 'not_in_phase'; end if;
    if p_L < 1 or p_L > v_present then raise exception 'bad_L'; end if;
  elsif p_kind in ('p0','p1','p2') then
    if p_kind='p0' and not coalesce((select (params->>'extended_rounds')::boolean from fl_sessions where code=v_code),false) then raise exception 'bad_kind'; end if;
    v_period := substr(p_kind, 2)::int;
    if v_phase <> 'run' || v_period::text then raise exception 'not_in_phase'; end if;
    select L, renew into v_dL, v_renew from fl_decisions where team_id = p_target and period = v_period;
    if not found or v_renew is not true then raise exception 'not_producing'; end if;
    p_L := v_dL;
  else
    raise exception 'bad_kind';
  end if;

  insert into fl_runs(team_id, kind, L, q, status, reporter)
       values (p_target, p_kind, p_L, p_q, 'reported', p_team)
  on conflict (team_id, kind, L)
  do update set q = excluded.q, status = 'reported', reporter = excluded.reporter, updated_at = now();
  perform fl_bump(v_code);
end $$;

create or replace function fl_legacy_confirm(p_team uuid, p_token text, p_kind text, p_L int, p_ok boolean)
returns void language plpgsql security definer set search_path = public as $$
declare v_code text;
begin
  v_code := fl_chk_team(p_team, p_token);
  update fl_runs set status = case when p_ok then 'confirmed' else 'disputed' end, updated_at = now()
   where team_id = p_team and kind = p_kind and L = p_L and status in ('reported','disputed','confirmed');
  perform fl_bump(v_code);
end $$;

create or replace function fl_legacy_host_set(p_code text, p_key text, p_patch jsonb) returns bigint
language plpgsql security definer set search_path = public as $$
declare v_rev bigint; v_params jsonb;
begin
  perform fl_chk_host(p_code, p_key);
  select params into v_params from fl_sessions where code=p_code for update;
  if coalesce((v_params->>'extended_rounds')::boolean,false) then
    if coalesce((v_params->>'timing_locked')::boolean,false) and exists (
      select 1 from jsonb_each(coalesce(p_patch->'params','{}'::jsonb)) e
      where e.key in ('secs','trial_secs','practice_secs','extended_rounds') and e.value is distinct from v_params->e.key
    ) then raise exception 'timing_locked'; end if;
    if p_patch ? 'params' and exists (
      select 1 from jsonb_each(p_patch->'params') e where e.key in ('secs','trial_secs','practice_secs')
      and (jsonb_typeof(e.value) <> 'number' or (e.value::text)::numeric not between 1 and 120 or (e.value::text)::numeric <> trunc((e.value::text)::numeric))
    ) then raise exception 'bad_duration'; end if;
  end if;
  update fl_sessions s set
      phase  = coalesce(p_patch->>'phase', s.phase),
      params = case when p_patch ? 'params' then s.params || (p_patch->'params') else s.params end,
      shift  = case when p_patch ? 'shift'  then (p_patch->'shift') else s.shift end,
      reveal = coalesce((p_patch->>'reveal')::int, s.reveal),
      rev    = s.rev + 1
   where s.code = p_code
  returning rev into v_rev;
  return v_rev;
end $$;

create or replace function fl_legacy_host_run(p_code text, p_key text, p_team uuid, p_kind text, p_L int, p_q int)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform fl_chk_host(p_code, p_key);
  if not exists (select 1 from fl_teams where id = p_team and code = p_code) then raise exception 'wrong_session'; end if;
  if p_q is null then
    delete from fl_runs where team_id = p_team and kind = p_kind and L = p_L;
  else
    insert into fl_runs(team_id, kind, L, q, status) values (p_team, p_kind, p_L, p_q, 'host')
    on conflict (team_id, kind, L) do update set q = excluded.q, status = 'host', updated_at = now();
  end if;
  perform fl_bump(p_code);
end $$;

create or replace function fl_legacy_host_decide(p_code text, p_key text, p_team uuid, p_period int, p_renew boolean, p_L int, p_predict int)
returns void language plpgsql security definer set search_path = public as $$
declare v_present int;
begin
  perform fl_chk_host(p_code, p_key);
  select present into v_present from fl_teams where id = p_team and code = p_code;
  if not found then raise exception 'wrong_session'; end if;
  if p_period not in (0,1,2) or (p_period=0 and not coalesce((select (params->>'extended_rounds')::boolean from fl_sessions where code=p_code),false)) then raise exception 'bad_period'; end if;
  if p_period < 2 then p_renew := true; end if;
  if not p_renew then p_L := 0; end if;
  if p_L < 0 or p_L > v_present then raise exception 'bad_L'; end if;
  insert into fl_decisions(team_id, period, renew, L, predict)
       values (p_team, p_period, p_renew, p_L, case when p_period = 2 then p_predict end)
  on conflict (team_id, period)
  do update set renew = excluded.renew, L = excluded.L, predict = excluded.predict, updated_at = now();
  perform fl_bump(p_code);
end $$;

create or replace function fl_legacy_host_reset(p_code text, p_key text, p_scope text) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform fl_chk_host(p_code, p_key);
  if p_scope = 'trial' then
    delete from fl_runs where kind = 'trial' and team_id in (select id from fl_teams where code = p_code);
  elsif p_scope in ('runs','all') then
    delete from fl_runs      where team_id in (select id from fl_teams where code = p_code);
    delete from fl_decisions where team_id in (select id from fl_teams where code = p_code);
    update fl_sessions set phase = 'lobby', reveal = 0, shift = '{}'::jsonb, params = params - 'timing_locked' where code = p_code;
    if p_scope = 'all' then delete from fl_teams where code = p_code; end if;
  else
    raise exception 'bad_scope';
  end if;
  perform fl_bump(p_code);
end $$;

create or replace function fl_legacy_join(p_code text, p_name text, p_table int, p_present int)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_code text := upper(trim(p_code));
  v_team fl_teams%rowtype;
  v_token text;
begin
  if not exists (select 1 from fl_sessions where code = v_code) then raise exception 'no_session'; end if;
  p_name := trim(p_name);
  if p_name = '' or char_length(p_name) > 24 then raise exception 'bad_name'; end if;
  if p_present < 0 or p_present > 4 then raise exception 'bad_present'; end if;

  select * into v_team from fl_teams where code = v_code and table_no = p_table;
  if found then
    if v_team.name <> p_name then raise exception 'table_taken'; end if;
    select token into v_token from fl_team_secrets where team_id = v_team.id;
  else
    insert into fl_teams(code, name, table_no, present) values (v_code, p_name, p_table, p_present)
      returning * into v_team;
    v_token := gen_random_uuid()::text;
    insert into fl_team_secrets(team_id, token) values (v_team.id, v_token);
  end if;
  perform fl_bump(v_code);
  return jsonb_build_object('team_id', v_team.id, 'token', v_token, 'code', v_code);
end $$;

create or replace function fl_legacy_update_team(p_team uuid, p_token text, p_present int)
returns void language plpgsql security definer set search_path = public as $$
declare v_code text; v_phase text;
begin
  v_code := fl_chk_team(p_team, p_token);
  select phase into v_phase from fl_sessions where code = v_code;
  if v_phase not in ('lobby','practice','trial','market') then raise exception 'locked_phase'; end if;
  if p_present < 0 or p_present > 4 then raise exception 'bad_present'; end if;
  update fl_teams set present = p_present where id = p_team;
  perform fl_bump(v_code);
end $$;

create or replace function fl_decide_v2(p_team uuid,p_token text,p_period int,p_renew boolean,p_l int,p_epoch bigint,p_seq bigint)
returns jsonb language plpgsql security definer set search_path=public as $$
declare c text; s fl_sessions%rowtype; k int; d fl_decisions%rowtype; ready boolean;
begin
 c:=fl_chk_team(p_team,p_token);
 select * into s from fl_sessions where code=c for update;
 if not coalesce((s.params->>'classroom_v2')::boolean,false) then raise exception 'wrong_version'; end if;
 if p_epoch is distinct from s.flow_epoch then raise exception 'stale_phase'; end if;
 if p_period is null or p_period not in (0,1,2) or s.phase <> 'decide'||p_period::text then raise exception 'not_deciding'; end if;
 if p_seq is null or p_seq<1 then raise exception 'bad_sequence'; end if;
 if p_renew is null then raise exception 'bad_decision'; end if;
 if p_period<2 then p_renew:=true; end if;
 if not p_renew then p_l:=0; end if;
 select present into k from fl_teams where id=p_team;
 if k<1 or (p_l is not null and (p_l<0 or p_l>k)) then raise exception 'bad_L'; end if;
 ready:=p_l is not null;
 select * into d from fl_decisions where team_id=p_team and period=p_period;
 if found and d.flow_epoch=s.flow_epoch and d.client_seq>=p_seq then
  return jsonb_build_object('accepted',false,'seq',d.client_seq,'complete',d.complete);
 end if;
 insert into fl_decisions(team_id,period,renew,L,predict,complete,client_seq,flow_epoch)
 values(p_team,p_period,p_renew,coalesce(p_l,0),null,ready,p_seq,s.flow_epoch)
 on conflict(team_id,period) do update set renew=excluded.renew,L=excluded.L,predict=null,complete=excluded.complete,client_seq=excluded.client_seq,flow_epoch=excluded.flow_epoch,updated_at=now();
 perform fl_bump(c);
 return jsonb_build_object('accepted',true,'seq',p_seq,'complete',ready);
end $$;

create or replace function fl_report_self_v2(p_team uuid,p_token text,p_kind text,p_l int,p_q int,p_shift text,p_epoch bigint,p_seq bigint)
returns jsonb language plpgsql security definer set search_path=public as $$
declare c text; s fl_sessions%rowtype; k int; d fl_decisions%rowtype; r fl_runs%rowtype;
begin
 c:=fl_chk_team(p_team,p_token);
 select * into s from fl_sessions where code=c for update;
 if not coalesce((s.params->>'classroom_v2')::boolean,false) then raise exception 'wrong_version'; end if;
 if p_epoch is distinct from s.flow_epoch or p_shift is null or p_shift is distinct from s.shift->>'id' then raise exception 'stale_phase'; end if;
 if s.shift->>'phase' is distinct from s.phase or not s.shift ? 'ends_at' or s.shift ? 'paused_at' or (s.shift->>'ends_at')::numeric>fl_now() then raise exception 'shift_not_finished'; end if;
 if p_q is null or p_q<0 then raise exception 'bad_q'; end if;
 if p_seq is null or p_seq<1 then raise exception 'bad_sequence'; end if;
 select present into k from fl_teams where id=p_team;
 if p_kind='trial' then
  if s.phase<>'trial' then raise exception 'not_in_phase'; end if;
  if p_l is null or p_l is distinct from (s.shift->>'L')::int or p_l<1 or p_l>k then raise exception 'bad_L'; end if;
 elsif p_kind in ('p0','p1','p2') then
  if s.phase<>'run'||substr(p_kind,2) then raise exception 'not_in_phase'; end if;
  select * into d from fl_decisions where team_id=p_team and period=substr(p_kind,2)::int;
  if not found or not d.complete or not d.renew or d.L<1 then raise exception 'not_producing'; end if;
  if p_l is distinct from d.L then raise exception 'bad_L'; end if;
 else raise exception 'bad_kind'; end if;
 select * into r from fl_runs where team_id=p_team and kind=p_kind and L=p_l;
 if found and r.shift_id=p_shift and r.client_seq>=p_seq then
  return jsonb_build_object('accepted',false,'seq',r.client_seq,'q',r.q);
 end if;
 insert into fl_runs(team_id,kind,L,q,status,reporter,shift_id,client_seq,flow_epoch)
 values(p_team,p_kind,p_l,p_q,'confirmed',p_team,p_shift,p_seq,s.flow_epoch)
 on conflict(team_id,kind,L) do update set q=excluded.q,status='confirmed',reporter=p_team,shift_id=excluded.shift_id,client_seq=excluded.client_seq,flow_epoch=excluded.flow_epoch,updated_at=now();
 perform fl_bump(c);
 return jsonb_build_object('accepted',true,'seq',p_seq,'q',p_q);
end $$;

-- A private completion check shared by teacher controls and SQL tests.
create or replace function fl_pending_v2(p_code text,p_all_trials boolean default false) returns jsonb
language sql stable security definer set search_path=public as $$
 select coalesce(jsonb_agg(t.id),'[]'::jsonb) from fl_teams t join fl_sessions s on s.code=t.code
 where t.code=p_code and t.present>0 and (
  (s.phase like 'decide%' and not exists(select 1 from fl_decisions d where d.team_id=t.id and d.period=right(s.phase,1)::int and d.complete))
  or (s.phase='trial' and exists(select 1 from generate_series(1,4) l where l<=t.present and (p_all_trials or l=(s.shift->>'L')::int)
      and not exists(select 1 from fl_runs r where r.team_id=t.id and r.kind='trial' and r.L=l and r.status in ('confirmed','host'))))
  or (s.phase like 'run%' and (not exists(select 1 from fl_decisions d where d.team_id=t.id and d.period=right(s.phase,1)::int and d.complete)
      or exists(select 1 from fl_decisions d where d.team_id=t.id and d.period=right(s.phase,1)::int and d.complete and d.renew and d.L>0
        and not exists(select 1 from fl_runs r where r.team_id=t.id and r.kind='p'||right(s.phase,1) and r.L=d.L and r.status in ('confirmed','host')))))
 )
$$;

create or replace function fl_host_set(p_code text,p_key text,p_patch jsonb) returns bigint
language plpgsql security definer set search_path=public as $$
declare s fl_sessions%rowtype; v bigint; nxt text; force_it boolean:=coalesce((p_patch->>'_force')::boolean,false); sh jsonb; k text; phases text[]:=array['lobby','practice','trial','market','decide0','run0','ledger0','decide1','run1','ledger1','decide2','run2','ledger2','debrief'];
begin
 perform fl_chk_host(p_code,p_key);
 select * into s from fl_sessions where code=p_code for update;
 if coalesce((s.params->>'classroom_v2')::boolean,false) and p_patch<>'{}'::jsonb then
  if (p_patch->>'_epoch')::bigint is distinct from s.flow_epoch then raise exception 'stale_phase'; end if;
  if p_patch->'params' ? 'classroom_v2' and p_patch->'params'->'classroom_v2'<>'true'::jsonb then raise exception 'wrong_version'; end if;
  if exists(select 1 from jsonb_each(coalesce(p_patch->'params','{}')) e where e.key in ('p','w','F') and e.value is distinct from s.params->e.key)
   and (s.phase not in ('lobby','practice','trial','market') or exists(select 1 from fl_decisions d join fl_teams t on t.id=d.team_id where t.code=p_code)) then raise exception 'market_locked'; end if;
  for k in select key from jsonb_each(coalesce(p_patch->'params','{}')) where key in ('p','w','F') loop
   if jsonb_typeof(p_patch->'params'->k)<>'number' or (p_patch->'params'->>k)::numeric<0 or (p_patch->'params'->>k)::numeric>100000 then raise exception 'bad_market'; end if;
  end loop;
  nxt:=coalesce(p_patch->>'phase',s.phase);
  if not nxt=any(phases) then raise exception 'bad_phase'; end if;
  if nxt<>s.phase then
   if not force_it and array_position(phases,nxt)<>array_position(phases,s.phase)+1 then raise exception 'unsafe_navigation'; end if;
   if not force_it and jsonb_array_length(fl_pending_v2(p_code,s.phase='trial'))>0 then raise exception 'teams_pending'; end if;
   if not force_it and (s.phase in ('practice','trial') or s.phase like 'run%') and
    (not s.shift ? 'ends_at' or s.shift ? 'paused_at' or (s.shift->>'ends_at')::numeric>fl_now()) then raise exception 'shift_not_finished'; end if;
   if s.phase='market' and not coalesce((coalesce(p_patch->'params'->>'market_published',s.params->>'market_published'))::boolean,false) then raise exception 'publish_first'; end if;
  end if;
  if p_patch ? 'shift' and p_patch->'shift' ? 'id' then
   sh:=p_patch->'shift';
   if sh->>'phase' is distinct from nxt then raise exception 'bad_shift'; end if;
   if sh->>'id' is distinct from s.shift->>'id' then
    if s.shift ? 'id' and not force_it and ((s.shift->>'ends_at')::numeric>fl_now() or s.shift ? 'paused_at' or jsonb_array_length(fl_pending_v2(p_code,false))>0 or (s.phase='trial' and sh->>'L'=s.shift->>'L')) then raise exception 'unsafe_restart'; end if;
    -- Use the database clock; the client cannot shorten official shifts or fake completion.
    sh:=sh || jsonb_build_object('starts_at',fl_now()+4000,'ends_at',fl_now()+4000+1000*(case when nxt='practice' then (s.params->>'practice_secs')::int when nxt='trial' then (s.params->>'trial_secs')::int else (s.params->>'secs')::int end));
    if nxt='trial' then
     if (sh->>'L')::int not between 1 and 4 then raise exception 'bad_L'; end if;
     delete from fl_runs where kind='trial' and L=(sh->>'L')::int and team_id in(select id from fl_teams where code=p_code);
    elsif nxt like 'run%' then
     delete from fl_runs where kind='p'||right(nxt,1) and team_id in(select id from fl_teams where code=p_code);
    end if;
    p_patch:=jsonb_set(p_patch,'{shift}',sh);
   end if;
  elsif p_patch ? 'shift' and not p_patch ? 'phase' and s.shift ? 'id' then
   if not force_it then raise exception 'unsafe_restart'; end if;
   delete from fl_runs where team_id in(select id from fl_teams where code=p_code) and
     (s.phase='trial' and kind='trial' and L=(s.shift->>'L')::int or s.phase like 'run%' and kind='p'||right(s.phase,1));
  end if;
 end if;
 v:=fl_legacy_host_set(p_code,p_key,p_patch);
 if p_patch ? 'phase' or p_patch ? 'shift' then update fl_sessions set flow_epoch=flow_epoch+1 where code=p_code; end if;
 return v;
end $$;

create or replace function fl_host_run_v2(p_code text,p_key text,p_team uuid,p_kind text,p_l int,p_q int,p_epoch bigint) returns void
language plpgsql security definer set search_path=public as $$
declare s fl_sessions%rowtype;
begin
 perform fl_chk_host(p_code,p_key);
 select * into s from fl_sessions where code=p_code for update;
 if p_epoch is distinct from s.flow_epoch then raise exception 'stale_phase'; end if;
 if not exists(select 1 from fl_teams where id=p_team and code=p_code) then raise exception 'wrong_session'; end if;
 if p_kind='trial' then
  if p_l is null or p_l<1 or p_l>(select present from fl_teams where id=p_team) then raise exception 'bad_L'; end if;
 elsif p_kind in ('p0','p1','p2') then
  if not exists(select 1 from fl_decisions where team_id=p_team and period=right(p_kind,1)::int and complete and renew and L=p_l and L>0) then raise exception 'not_producing'; end if;
 else raise exception 'bad_kind'; end if;
 if p_q is not null and p_q<0 then raise exception 'bad_q'; end if;
 perform fl_legacy_host_run(p_code,p_key,p_team,p_kind,p_l,p_q);
 update fl_runs set shift_id=case when s.phase='trial' and p_kind='trial' and (s.shift->>'L')::int=p_l or s.phase='run'||right(p_kind,1) then s.shift->>'id' else shift_id end,
 client_seq=greatest(client_seq,fl_now()*1000),flow_epoch=s.flow_epoch where team_id=p_team and kind=p_kind and L=p_l;
end $$;

create or replace function fl_host_decide_v2(p_code text,p_key text,p_team uuid,p_period int,p_renew boolean,p_l int,p_epoch bigint) returns void
language plpgsql security definer set search_path=public as $$
declare s fl_sessions%rowtype;
begin
 perform fl_chk_host(p_code,p_key);
 select * into s from fl_sessions where code=p_code for update;
 if p_epoch is distinct from s.flow_epoch then raise exception 'stale_phase'; end if;
 if p_l is null or p_renew is null then raise exception 'bad_decision'; end if;
 if s.phase<>'decide'||p_period::text and s.phase<>'run'||p_period::text then raise exception 'not_deciding'; end if;
 perform fl_legacy_host_decide(p_code,p_key,p_team,p_period,p_renew,p_l,null);
 update fl_decisions set complete=true,flow_epoch=s.flow_epoch,client_seq=greatest(client_seq,fl_now()*1000) where team_id=p_team and period=p_period;
 -- A changed headcount invalidates this round's old production, never another round.
 delete from fl_runs where team_id=p_team and kind='p'||p_period::text and (L<>case when p_renew then p_l else 0 end or not p_renew);
end $$;

create or replace function fl_host_reset(p_code text,p_key text,p_scope text) returns void
language plpgsql security definer set search_path=public as $$
begin
 perform fl_chk_host(p_code,p_key);
 if coalesce((select (params->>'classroom_v2')::boolean from fl_sessions where code=p_code),false) then raise exception 'refresh_required'; end if;
 perform fl_legacy_host_reset(p_code,p_key,p_scope);
end $$;

create or replace function fl_submit(p_team uuid, p_token text, p_period int, p_renew boolean, p_L int, p_predict int)
returns void language plpgsql security definer set search_path = public as $$
begin
 if coalesce((select (params->>'classroom_v2')::boolean from fl_sessions where code=fl_chk_team(p_team,p_token)),false) then raise exception 'refresh_required'; end if;
 perform fl_legacy_submit(p_team,p_token,p_period,p_renew,p_L,p_predict);
end $$;

create or replace function fl_report(p_team uuid, p_token text, p_target uuid, p_kind text, p_L int, p_q int)
returns void language plpgsql security definer set search_path = public as $$
begin
 if coalesce((select (params->>'classroom_v2')::boolean from fl_sessions where code=fl_chk_team(p_team,p_token)),false) then raise exception 'refresh_required'; end if;
 perform fl_legacy_report(p_team,p_token,p_target,p_kind,p_L,p_q);
end $$;

create or replace function fl_confirm(p_team uuid, p_token text, p_kind text, p_L int, p_ok boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
 if coalesce((select (params->>'classroom_v2')::boolean from fl_sessions where code=fl_chk_team(p_team,p_token)),false) then raise exception 'refresh_required'; end if;
 perform fl_legacy_confirm(p_team,p_token,p_kind,p_L,p_ok);
end $$;

create or replace function fl_host_run(p_code text, p_key text, p_team uuid, p_kind text, p_L int, p_q int)
returns void language plpgsql security definer set search_path = public as $$
begin
 if coalesce((select (params->>'classroom_v2')::boolean from fl_sessions where code=p_code),false) then raise exception 'refresh_required'; end if;
 perform fl_legacy_host_run(p_code,p_key,p_team,p_kind,p_L,p_q);
end $$;

create or replace function fl_host_decide(p_code text, p_key text, p_team uuid, p_period int, p_renew boolean, p_L int, p_predict int)
returns void language plpgsql security definer set search_path = public as $$
begin
 if coalesce((select (params->>'classroom_v2')::boolean from fl_sessions where code=p_code),false) then raise exception 'refresh_required'; end if;
 perform fl_legacy_host_decide(p_code,p_key,p_team,p_period,p_renew,p_L,p_predict);
end $$;

create or replace function fl_join(p_code text,p_name text,p_table int,p_present int) returns jsonb
language plpgsql security definer set search_path=public as $$
declare s fl_sessions%rowtype; nm text; c text:=upper(trim(p_code));
begin
 select * into s from fl_sessions where code=c for update;
 if coalesce((s.params->>'classroom_v2')::boolean,false) then
  if p_present is null or p_present not between 3 and 4 then raise exception 'bad_present'; end if;
  nm:=s.params->'roster'->'names'->>(p_table-1);
  if nm is null or lower(trim(p_name))<>lower(nm) then raise exception 'bad_name'; end if;
  p_name:=nm;
  if s.phase<>'lobby' and not exists(select 1 from fl_teams where code=c and table_no=p_table) then raise exception 'locked_phase'; end if;
 end if;
 return fl_legacy_join(c,p_name,p_table,p_present);
end $$;
create or replace function fl_update_team(p_team uuid,p_token text,p_present int) returns void
language plpgsql security definer set search_path=public as $$
declare c text; s fl_sessions%rowtype;
begin
 c:=fl_chk_team(p_team,p_token);
 select * into s from fl_sessions where code=c for update;
 if coalesce((s.params->>'classroom_v2')::boolean,false) and (s.phase<>'lobby' or p_present is null or p_present not between 3 and 4) then raise exception 'locked_phase'; end if;
 perform fl_legacy_update_team(p_team,p_token,p_present);
end $$;

create or replace function fl_snapshot(p_code text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  v_code text := upper(trim(p_code));
  s fl_sessions%rowtype;
begin
  select * into s from fl_sessions where code = v_code;
  if not found then return null; end if;
  return jsonb_build_object(
    'now', fl_now(),
    'session', jsonb_build_object('code', s.code, 'phase', s.phase, 'params', s.params,
                                  'shift', s.shift, 'reveal', s.reveal, 'rev', s.rev, 'flow_epoch',s.flow_epoch),
    'teams', coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'name', t.name,
                         'table_no', t.table_no, 'present', t.present) order by t.table_no)
                         from fl_teams t where t.code = v_code), '[]'::jsonb),
    'runs', coalesce((select jsonb_agg(jsonb_build_object('team_id', r.team_id, 'kind', r.kind,
                         'L', r.L, 'q', r.q, 'status', r.status, 'reporter', r.reporter,'shift_id',r.shift_id,'client_seq',r.client_seq,'flow_epoch',r.flow_epoch))
                         from fl_runs r join fl_teams t on t.id = r.team_id where t.code = v_code), '[]'::jsonb),
    'locked', coalesce((select jsonb_agg(jsonb_build_object('team_id', d.team_id, 'period', d.period))
                         from fl_decisions d join fl_teams t on t.id = d.team_id where t.code = v_code and d.complete), '[]'::jsonb),
    'decisions', coalesce((select jsonb_agg(jsonb_build_object('team_id', d.team_id, 'period', d.period,
                         'renew', d.renew, 'L', d.L, 'predict', d.predict))
                         from fl_decisions d join fl_teams t on t.id = d.team_id
                         where t.code = v_code and d.complete and ((d.period > 0 and d.period <= s.reveal) or (d.period = 0 and s.phase in ('run0','ledger0','decide1','run1','ledger1','decide2','run2','ledger2','debrief')))), '[]'::jsonb)
  );
end $$;

create or replace function fl_my_decisions(p_team uuid,p_token text) returns jsonb
language plpgsql stable security definer set search_path=public as $$
begin
 perform fl_chk_team(p_team,p_token);
 return coalesce((select jsonb_agg(jsonb_build_object('team_id',team_id,'period',period,'renew',renew,'L',case when complete then L end,'predict',predict,'complete',complete,'client_seq',client_seq,'flow_epoch',flow_epoch)) from fl_decisions where team_id=p_team),'[]'::jsonb);
end $$;
-- SECURITY DEFINER helpers are private. Only capability-checked RPCs are callable.
revoke all on function fl_legacy_submit(uuid,text,int,boolean,int,int) from public,anon,authenticated;
revoke all on function fl_legacy_report(uuid,text,uuid,text,int,int) from public,anon,authenticated;
revoke all on function fl_legacy_confirm(uuid,text,text,int,boolean) from public,anon,authenticated;
revoke all on function fl_legacy_host_set(text,text,jsonb) from public,anon,authenticated;
revoke all on function fl_legacy_host_run(text,text,uuid,text,int,int) from public,anon,authenticated;
revoke all on function fl_legacy_host_decide(text,text,uuid,int,boolean,int,int) from public,anon,authenticated;
revoke all on function fl_legacy_host_reset(text,text,text) from public,anon,authenticated;
revoke all on function fl_legacy_join(text,text,int,int) from public,anon,authenticated;
revoke all on function fl_legacy_update_team(uuid,text,int) from public,anon,authenticated;
revoke all on function fl_pending_v2(text,boolean) from public,anon,authenticated;
revoke all on function fl_decide_v2(uuid,text,int,boolean,int,bigint,bigint) from public;
grant execute on function fl_decide_v2(uuid,text,int,boolean,int,bigint,bigint) to anon,authenticated;
revoke all on function fl_report_self_v2(uuid,text,text,int,int,text,bigint,bigint) from public;
grant execute on function fl_report_self_v2(uuid,text,text,int,int,text,bigint,bigint) to anon,authenticated;
revoke all on function fl_host_run_v2(text,text,uuid,text,int,int,bigint) from public;
grant execute on function fl_host_run_v2(text,text,uuid,text,int,int,bigint) to anon,authenticated;
revoke all on function fl_host_decide_v2(text,text,uuid,int,boolean,int,bigint) from public;
grant execute on function fl_host_decide_v2(text,text,uuid,int,boolean,int,bigint) to anon,authenticated;

create or replace function fl_legacy_host_team(p_code text, p_key text, p_team uuid, p_patch jsonb, p_delete boolean default false)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform fl_chk_host(p_code, p_key);
  if not exists (select 1 from fl_teams where id = p_team and code = p_code) then raise exception 'wrong_session'; end if;
  if p_delete then
    delete from fl_teams where id = p_team;
  else
    update fl_teams set
        present  = coalesce((p_patch->>'present')::int, present),
        name     = coalesce(nullif(p_patch->>'name',''), name),
        table_no = coalesce((p_patch->>'table_no')::int, table_no)
     where id = p_team;
  end if;
  perform fl_bump(p_code);
end $$;

create or replace function fl_host_reset_v2(p_code text,p_key text,p_scope text,p_epoch bigint) returns void
language plpgsql security definer set search_path=public as $$
declare s fl_sessions%rowtype;
begin
 perform fl_chk_host(p_code,p_key);
 select * into s from fl_sessions where code=p_code for update;
 if p_epoch is distinct from s.flow_epoch then raise exception 'stale_phase'; end if;
 perform fl_legacy_host_reset(p_code,p_key,p_scope);
 update fl_sessions set flow_epoch=flow_epoch+1,shift='{}'::jsonb,params=params-'market_published' where code=p_code;
end $$;
create or replace function fl_host_team_v2(p_code text,p_key text,p_team uuid,p_patch jsonb,p_delete boolean,p_epoch bigint) returns void
language plpgsql security definer set search_path=public as $$
declare s fl_sessions%rowtype;
begin
 perform fl_chk_host(p_code,p_key);
 select * into s from fl_sessions where code=p_code for update;
 if p_epoch is distinct from s.flow_epoch then raise exception 'stale_phase'; end if;
 if not p_delete and p_patch<>'{}'::jsonb and s.phase<>'lobby' then raise exception 'locked_phase'; end if;
 perform fl_legacy_host_team(p_code,p_key,p_team,p_patch,p_delete);
end $$;
create or replace function fl_host_team(p_code text,p_key text,p_team uuid,p_patch jsonb,p_delete boolean default false) returns void
language plpgsql security definer set search_path=public as $$
begin
 perform fl_chk_host(p_code,p_key);
 if coalesce((select (params->>'classroom_v2')::boolean from fl_sessions where code=p_code),false) then raise exception 'refresh_required'; end if;
 perform fl_legacy_host_team(p_code,p_key,p_team,p_patch,p_delete);
end $$;
revoke all on function fl_legacy_host_team(text,text,uuid,jsonb,boolean) from public,anon,authenticated;
revoke all on function fl_host_reset_v2(text,text,text,bigint) from public;
revoke all on function fl_host_team_v2(text,text,uuid,jsonb,boolean,bigint) from public;
grant execute on function fl_host_reset_v2(text,text,text,bigint) to anon,authenticated;
grant execute on function fl_host_team_v2(text,text,uuid,jsonb,boolean,bigint) to anon,authenticated;
