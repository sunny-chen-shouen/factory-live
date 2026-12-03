-- 2026-12-03: pause/resume could store fractional shift times (e.g. 1796284593820.5);
-- casting them to bigint failed and blocked every Next. Compare as numeric instead.
do $do$
declare r record; d text; nd text;
begin
 for r in select p.oid from pg_proc p join pg_namespace n on n.oid=p.pronamespace
   where n.nspname='public' and p.proname in ('fl_host_set','fl_report_self_v2') loop
  d:=pg_get_functiondef(r.oid);
  nd:=regexp_replace(d, $$(shift->>'(ends_at|starts_at|paused_at)'\))::bigint$$, '\1::numeric', 'g');
  if nd<>d then execute nd; end if;
 end loop;
end $do$;
