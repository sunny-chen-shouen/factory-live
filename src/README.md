# Factory LIVE maintained source

New rooms use classroom v2. Historical rooms retain their original flow and API contracts.

## Build and test

Run `npm --prefix src/test ci` and `npm --prefix src/test test` (Node 24+).
Build `python3 src/build.py` for the local-storage demo, or pass the existing public Supabase URL and publishable key for multiplayer. Output is `src/dist/index.html`; copy exactly to root `index.html` for GitHub Pages. Never supply a service-role key.

Explicit live regressions create disposable QA rooms: `node --use-env-proxy src/test/classroom_live.mjs fast` or `official`. The official run waits for real 30/30/60-second clocks. Ignored fixtures contain test capabilities and must never be committed. Simulated runs do not establish human classroom duration.

## Classroom contract

- English default; practice 30s, four trials 30s, three scored rounds 60s; p=2, w=6, F=12.
- One chain; starting ring excluded; hired workers only; own counts under TA supervision; collect finished chains every shift.
- Device-held private check-in claim. Teacher-only private recovery link for a replacement phone. No normal Leave button.
- Hiring autosaves with server acknowledgment, latest-choice sequencing and stage/epoch fences. No Lock button. Renewal without workers stays incomplete; zero workers is valid.
- Own output uses one explicit Submit, corrections before advance, valid nonnegative integers, no neighbor pairing. Stops, exits and inapplicable trials need no report.
- Three-person factories skip trial four as N/A. Missing remains missing. Trial estimate scales by actual production/trial seconds and never substitutes for scored output.
- Prepaid rent 24 is allocated as 12 in each first round; no extra 24 deduction. Third exit earns 0, renewal with zero workers -12.
- Teacher main command area shows current stage, completion and missing factories. Exceptions, recovery, bots, CSV and settings remain secondary.
- Projector conceals individual choices until production; fourteen-factory final ranking uses two tables. No prediction or economic-answer spoilers.

## Database and rollback

Apply SQL 001–003, then additive 004_classroom_v2.sql, 005_factory_claims.sql and 006_reset_trial_scope.sql. These are already applied to the connected production project. They retain historical records and predict fields. Direct writes and secret-table reads remain revoked; mutations use authenticated capabilities in RPCs.

Stable frontend backup: branch `pre-classroom-20261201`, commit `b009c6a0516444c19c4a4d25994e3de0f41c1840`. For rollback, first finish/stop active v2 sessions. Restore that frontend and apply `rollback_classroom_v2.sql` to restore captured original RPC definitions. Keep additive columns and records; do not drop tables or clear historical sessions. New v2 RPCs may remain unused. Do not resume a v2 session through the legacy frontend.

## Operator documents

See [SOP and bilingual scripts](../docs/CLASSROOM_SOP_ZH.md), [QA evidence](../docs/QA_ACCEPTANCE.md) and [delivery report](../docs/CLASSROOM_REPORT_ZH.md). IT and GT questions/answers are unchanged. The old TA zip and slide 2 still need their obsolete physical rules synchronized as listed in the SOP.
