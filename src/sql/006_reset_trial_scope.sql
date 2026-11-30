-- Clearing trials during a scored round must not stop that round's clock or
-- withdraw the published market. Reset epochs still fence delayed requests.
create or replace function fl_host_reset_v2(p_code text,p_key text,p_scope text,p_epoch bigint) returns void
language plpgsql security definer set search_path=public as $$
declare s fl_sessions%rowtype;
begin
 perform fl_chk_host(p_code,p_key);
 select * into s from fl_sessions where code=p_code for update;
 if p_epoch is distinct from s.flow_epoch then raise exception 'stale_phase'; end if;
 perform fl_legacy_host_reset(p_code,p_key,p_scope);
 update fl_sessions set flow_epoch=flow_epoch+1,
  shift=case when p_scope<>'trial' or s.phase='trial' then '{}'::jsonb else shift end,
  params=case when p_scope<>'trial' then params-'market_published' else params end where code=p_code;
end $$;
