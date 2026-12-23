# Current progress

Initial vault baseline: main commit 18fe9b505a700cca7d470b5e0d84e01ef107644f, inspected 2026-12-23. This is a documentation snapshot, not a fresh gameplay or deployment audit.

- Existing root V4 roadmap and handoff documents, detailed phase documentation under docs/, and multiple development branches already exist.
- The owner-approved Phase 6 completion threshold is 50 distinct functional weapons. Actual registered, tested, reviewed and deployed counts need reconciliation against current code and evidence; no count asserted here.
- The 50-region long-term roadmap does not mean 50 regions are playable. Verify actual campaign gates and launch routes.
- Reconcile current genetics/rarity, animal model, map, X-ray, and weapon status from the latest commits and test results before reporting completion.
- Historical status labels in root V4 docs may be stale. Do not blindly copy them into a new report.

## Reporting template
| Work item | Status | Branch / commit | Test evidence | Visual / device evidence | Blocker / next step |
| --- | --- | --- | --- | --- | --- |
| Example (not an actual task) | Planned | — | — | — | Confirm scope |

Allowed stages: planned, in progress, implemented, tested, visually reviewed, deployed. List missing evidence explicitly. Do not claim physical iPhone tests from desktop emulation.

## Unity feasibility experiment — 2026-12-23
Owner-approved isolated experiment, not migration. [Source branch](https://github.com/hoyzd/Trophy-Collector/tree/experiment/unity-ohio-proof/experiments/unity-ohio), commit `abbff48893062350b070172d1ea5306f8513104e`: Unity 6000.3.28f1 project skeleton, C# free-roam/touch controller, deterministic 256m terrain scene generator, FPS display, WebGL build method and license-gated CI. [Preflight run](https://github.com/hoyzd/Trophy-Collector/actions/runs/51384026235) started; Unity editor/license not verified. Preflight only tests pure C# movement math and registry availability, not Unity compile or render. Real build blocked until supported legitimate Personal license activation and explicit opt-in; no spend, no live changes, no migration, no physical phone or wildlife quality claim. Preserve other workers and all current assets.


## Phase 7 verified checkpoint — 2026-12-23
- Private campaign progression: all 900 required steps structurally validated (800 regular contracts + 100 required trophies); **not** 900 completed gameplay missions. Actual legacy and expansion private named-target recovery verified through an actual saved downed actor, quit/reload and manual recovery, with identical source identity and validated report; ordinary recovery, legacy progression and locked public atlas regressions passed. Latest local exact runtime suite 761 pass, 1 explicit unavailable source skip, no failures. No new region unlocked.
- Shared water environment: [physical wetland depth draft #124](https://github.com/hoyzd/Trophy-Collector/pull/124), exact head `ecaebf7616d08c4d798bc98b6450f74219f8ae71`, 600/600 local and [exact CI](https://github.com/hoyzd/Trophy-Collector/actions/runs/51210230051) successful. Six real staged region renders and 30 actual terrain/water mesh ray checks verified physical depth; dry authored heights unchanged. Generic shared depth-aware navigation local suite 603/603, not yet integrated. Actual private Florida alligator adult 36/36 moving field poses across dry and swimming routes, physical water/bed clearance verified, actual source visible; no real gameplay release or visual approval.
- Source model reviews remain private: [alternate caribou #122](https://github.com/hoyzd/Trophy-Collector/pull/122) 620/620 local and exact CI successful, held for actual movement/visual quality; [Musk ox #123](https://github.com/hoyzd/Trophy-Collector/pull/123) 625/625 local and exact CI successful, actual 288 studio poses pass but held for art/field quality. Other model candidates also held unless owner-standard visual acceptance and actual release gates are separately satisfied.
- Platform preview limit interrupted work after these checkpoints; local artifacts and [branch ledger](https://github.com/hoyzd/Trophy-Collector/blob/phase7/development-ledger/PHASE7_DEVELOPMENT_LEDGER.md) preserved. No continuous execution claimed during that gap. Existing browser game and independent Unity feasibility experiment remain separate; no Phase 6 overlap or additional spend.


### 20:12 UTC continuation
- [Shared depth-aware navigation](https://github.com/hoyzd/Trophy-Collector/commit/a57359faa2eea21893abd57c3cf26228fbabd04b) now on draft #124: **604/604** exact local tests passed, including malformed saved routes returning safely without crashing. Actual Florida and Louisiana path review rendered 80 terrain-ray-checked positions across real dry bank, shallow shore and deep water. These are QA routes, not an animal transition or new public launch. [CI](https://github.com/hoyzd/Trophy-Collector/actions/runs/51427430136) pending.
- [Alligator staged source review](https://github.com/hoyzd/Trophy-Collector/tree/v4/phase7-alligator-source-review), commit `2f204f816137b9db1baf90c706a9991303e6a314`: 630/630 exact full local tests, 120 source studio and 108 actual wetland field poses (adult/juvenile/sex variation). Distinct licensed source, exact reproducible rig, inherited length/girth measurements and juvenile coloration. **Held visually**; no production registration, field movement was manual QA rather than seamless gameplay. Source quality, animation and visual review still blockers.
- Further local held-art verification: mountain lion 608/608 tests and 150 real rendered field poses; visual review rejects paws, texture and locomotion quality. Waterfowl both-sex 146 actual swimming poses reproduced with real shallow/dry rejection. Local campaign optional settled pose persistence 24/24 focused tests, exact full/live reload validation pending. No release changes.
