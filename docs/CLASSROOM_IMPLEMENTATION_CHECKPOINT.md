# Classroom v2 implementation checkpoint — NOT DEPLOYED

The execution environment disconnected before source commit, live migration, browser QA, timed rehearsal or deployment could complete. This commit preserves documentation only. It does not contain the uncommitted implementation, and is not a tested application release.

## Production safety

- Main remains b009c6a0516444c19c4a4d25994e3de0f41c1840 (tree 93ba09d38a36a03848f98f717a938f4862bbc5c6).
- Backup branch: pre-classroom-20261201.
- Supabase project qafavlcilrgnhaoeneka: checked after interruption; no flow_epoch column, no fl_decide_v2 RPC, migration list still has only init/search_path/extended_rounds. Do not blindly retry the additive migration; inspect first.
- No existing classroom data was cleared and no frontend was deployed in this task.

## Working files to recover when the environment returns

Workspace: /workspace/scratch/03dbc54e68ff/factory-rounds, local branch classroom-final, local base e601d84 (same source tree as remote b009c6a). Local backup tag classroom-stable-local-e601d84.

New files: src/app/classroom.js; src/sql/004_classroom_v2.sql; src/sql/rollback_classroom_v2.sql; src/test/classroom_v2_test.mjs; src/test/classroom_ui_test.mjs; src/test/classroom_sql_smoke.mjs.

Modified: src/app/api.js, calc.js, core.js, i18n.js, index.src.html, style.css, views_host.js, views_screen.js; src/build.py; src/test/package.json.

The node_modules symlink is untracked and must not be committed. Root index.html has not yet been updated with the new generated artifact. Verify whether the build finished after the last test run before trusting src/dist/index.html.

## Observed local validation

- Original npm test suite passed before changes.
- Original suite passed after changes.
- Classroom v2 PGlite SQL/model regression: 177 assertions passed, covering 14 and 13 factories, mixed 3/4 attendance, N/A trial, missing vs zero, own reports, duplicate/older sequence suppression, private decisions, incomplete renewal, stops/exits, TA corrections, capability checks and reset epoch fencing.
- Classroom JSDOM regression: all 84 bilingual role/phase screens passed; local full flow, autosave failure/retry/latest intent, blank/0/correction, private decision art, CSV and identity recovery passed.
- Final combined npm test log ended ALL PASSED.
- These tests use a controlled clock. They are not real-duration rehearsals or real-browser layout verification.

Logs: /workspace/scratch/03dbc54e68ff/qa_classroom_baseline.log, qa_classroom_legacy.log, qa_classroom_sql.log, qa_classroom_ui.log, qa_classroom_all.log.

## Work still required before deployment

1. Recover and commit actual source to this branch; inspect all changed code and new SQL, preserve source/build parity.
2. Add expected-epoch protection to host reset/team mutations as needed, and test delayed administrative operations across reset. Current new student writes are epoch-fenced, but all administrative paths need final review.
3. Review LocalApi transaction parity, especially validation before mutations in hostSet. Expand stale-response/timeout/offline tests and test rollback against old rooms after the migration is loaded.
4. Reinspect live schema, functions and grants; apply the compatible migration only after checks, then live API regression. Preserve private legacy helpers and capability restrictions.
5. Complete fast full multiplayer rehearsal and a real 30/30/60-second run with stage timings. Do not label controlled-clock tests as these runs.
6. Actual browser checks: phone, laptop, projector, English/Chinese, 14 factories, refresh, network interruption, buttons/layout/export.
7. Rebuild, verify source/build and remote-file equality, commit, update main only if necessary checks pass, confirm Pages workflow and smoke-test the unchanged production URL. Do not deploy to bypass blocked QA.
8. Update documentation status and replace draft timing with measured observations. Physical materials/collection and 14-factory human timing remain host checks.

## Documents

Native Google Doc: https://docs.google.com/document/d/1N1eRcWhyk_j2_FHheWHyeGSoEupIMsE45zpdylOWAkQ/edit?tab=t.mufqogipa26u

A new first tab holds the revised SOP, bilingual spoken rules, 25+5 minute target, contingency guidance, A2 seven answers and synchronization locations. It explicitly says NOT DEPLOYED. Original tab is retained as historical material. IT/GT questions and answers were not edited.
