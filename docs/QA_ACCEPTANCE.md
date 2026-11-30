# Classroom v2 acceptance evidence

This document distinguishes expected rejection tests from application failures. The isolated `classroom-qa.html` was used to finish browser acceptance before the production homepage release. The homepage release uses the same accepted v2.4 build.

## Passing automated checks

- Existing regression suite: PASS.
- Classroom SQL/model tests with additive migrations 004–006: PASS, 198 assertions, including 14 and 13 factories, mixed three/four-person groups, ownership, duplicate/older/stale requests, incomplete renewal, stops/exits, TA corrections, old-room compatibility and rollback without data loss.
- Classroom JSDOM tests: PASS, 84 bilingual role/phase screens, plus actual click-flow regression for selecting table 2 then changing attendance to 3 (table stays 2), automatic save failure/retry/latest intent, blank versus zero, corrections, recovery link, decision-cache reset and CSV.
- All 13 RPC argument contracts: PASS.
- Live phone-ownership regression: PASS. Original token resumes; a different token and legacy public rejoin are rejected; only an authenticated teacher can restore a phone; all scores remain intact.

## Completed real-clock full API runs

These are 14 simulated API clients, not 14 human groups. No timer was skipped or moved forward in SQL.

- Fast full run: YE66, 339.4 seconds, all three rounds, final assertion PASS.
- Official full run: 6TQ9, practice 30s, each trial 30s, each scored round 60s, 770.8 seconds, final assertion PASS.
- Each run includes extra negative-input tests, rapid-choice checks and TA corrections, so its duration is not a prediction of human class duration.
- The fast full run YE66 uses the hardened claim-based join and passed all stages; its structured report marks each deliberately invalid request as an expected rejection with PASS status.

### Meaning of the rejection messages in the older full-run logs

| Intentionally submitted request | Expected result | Actual result | Status |
|---|---|---|---|
| Three-person factory reports a four-worker trial | `bad_L` rejection; no row written | Rejected and matched by `assert.rejects(..., /bad_L/)` | PASS |
| Teacher advances before factories submit decisions | `teams_pending` rejection; stage unchanged | Rejected and matched by `assert.rejects(..., /teams_pending/)` | PASS |
| A prior-stage hiring request arrives after production begins | `stale_phase` rejection; decision unchanged | Rejected and matched by `assert.rejects(..., /stale_phase/)` | PASS |

The earlier harness logged every rejected RPC as “RPC failed”, including these expected negative tests. That wording was misleading. The harness now emits structured `{test: expected rejection, expected: ..., actual: rejected as required, status: PASS}` entries. An unexpectedly successful invalid request, an unexpected error, a calculation mismatch or an incomplete final run raises an assertion and fails the process. The two completed runs reached the final PASS assertion.

The first attempts did encounter network timeouts with a 10-second client timeout. The timeout was changed to 30 seconds, and both full runs above completed successfully afterward. Those earlier aborted attempts are not represented as passes.

## Browser findings and fixes

- Candidate homepage, teacher session creation and timing controls inspected in a real browser.
- Phone check-in at 390×844 exposed a table-selection reset after changing attendance. Fixed with persistent selected-table state and a regression test.
- Old public rejoin exposed existing factory tokens. Replaced for new classroom rooms with a device-held private claim; ordinary check-in remains table + attendance + Join. Teacher-only private recovery preserves records.
- Final projector ranking split into two readable seven-row tables for fourteen factories. Clock and host control heights stabilized. Actual renewal/exit totals retained.
- Real-browser acceptance on the isolated page is complete for the full three-round flow (TE7Z): fourteen factories, mixed attendance, self-report zero and correction, N/A fourth trial, rapid hiring changes, incomplete renewal gate, renewal with zero workers, phone/teacher refresh, private phone recovery, TA scored-output correction, final ranking and an actual CSV download. Teacher, student and projector agreed on Apple outputs 0/11/0 and profits -12/-2/-12, total -26. Four other factories exited with third-round profit 0. At 1363×936 the fourteen-factory projector and final two-column ranking fit without clipping. The earlier phone check-in was inspected at 390×844. Final native mobile screenshots and physical offline/reconnect remain separate unperformed checks; no human class timing is claimed.

## Deployment boundary

Browser acceptance and all automated checks passed before the production homepage release. The stable frontend is preserved on pre-classroom-20261201 (b009c6a0516444c19c4a4d25994e3de0f41c1840). Source, generated HTML and docs are committed together. Deployment workflow and official-URL smoke results are recorded in the delivery message. No classroom or historical records were deleted.
