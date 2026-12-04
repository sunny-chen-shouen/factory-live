-- 2026-12-04: cap reported rings at 200 (a mistyped 6,464,646 froze the projector chart).
do $do$
declare r record; d text; nd text;
begin
 for r in select p.oid from pg_proc p join pg_namespace n on n.oid=p.pronamespace
   where n.nspname='public' and p.proname in ('fl_report_self_v2','fl_host_run_v2') loop
  d:=pg_get_functiondef(r.oid);
  nd:=regexp_replace(d, $$p_q<0 then raise exception 'bad_q'$$, $$p_q<0 or p_q>200 then raise exception 'bad_q'$$, 'g');
  if nd<>d then execute nd; end if;
 end loop;
end $do$;
