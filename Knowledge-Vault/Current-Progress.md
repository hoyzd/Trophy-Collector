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


### 20:21 UTC verification
- Draft #124 previous shared navigation head `a57359f` passed [exact CI](https://github.com/hoyzd/Trophy-Collector/actions/runs/51427430136). New shared minimum footprint depth and buoyancy support [head `6a028237be4c79a4ec3a267befb4ba3518fe12bb`](https://github.com/hoyzd/Trophy-Collector/commit/6a028237be4c79a4ec3a267befb4ba3518fe12bb) **607/607** exact local tests; [exact CI](https://github.com/hoyzd/Trophy-Collector/actions/runs/51429212959) successful.
- Actual physical shoreline transition [isolated review](https://github.com/hoyzd/Trophy-Collector/commit/006537c26316a6b03700666e869b47989cb390b2) found and corrected body clipping during partial-water entry; both actual Florida/Louisiana continuous paths entered, turned and returned to dry land, 242 chronological skin samples with zero numeric violations, **638/638** exact local tests. Existing motion defaults retained. Model still held below visual benchmark; no autonomous resident public registration or phone performance claim.
- [Isolated campaign settled-recovery review](https://github.com/hoyzd/Trophy-Collector/tree/v4/phase7-settled-recovery-review), exact reviewed runtime `1d38a7f005102c0c32007b8509f02b011160d0fc`, evidence-only head `00bd0e5fca9c1b438e3cc822643a3c7e541c3fae`: **765 passed, 0 failed, 1 explicit unavailable-source skip**; actual software WebGL legacy named, expansion named and ordinary same-individual recovery all passed exact quit/reload/manual control. Root position exact and actual 23-bone poses preserved within 0.000006 component, no premature archive or loss of original report evidence. Exact local tree archived on GitHub; no new region unlock, no public launch, no whole-campaign completion claim. Evidence folder intentionally contains encounter spoilers; ordinary progress reports remain spoiler-free.
- Production source remains separate; the held campaign branch depends on staged source not present in current main, so wholesale release would be unsafe. Continue independent review, supported integrations and visual quality improvement.

### 20:27 UTC source quality trial
- Existing original marmot source is already held; no duplicate sculpt. Accessible alternative free source search did not verify a better quadrupedal marmot donor. [Dall sheep independent photo-derived reconstruction](https://github.com/hoyzd/Trophy-Collector/tree/review/phase7-dall-photo-reconstruction), commit `c35ba1115a88741547a228d6449defecc8382523), uses a genuinely different licensed public-domain same-species photo and the existing open-model CPU pipeline. Current public repository standard Linux runner [actual run](https://github.com/hoyzd/Trophy-Collector/actions/runs/51430590623) in progress; no credits, paid runner or new schedule. Reference inspected, source script syntax and workflow YAML validated; actual geometry/render result pending. Reject fused limbs or poor art; no model registration or production changes. Do not overlap the independently scoped pronghorn effort.


### 20:31 UTC actual reconstruction result
The no-cost Dall sheep CPU run 51430590623 completed successfully; artifact 17702704549 recovered and independently rendered using actual WebGL. [Archived review evidence](https://github.com/hoyzd/Trophy-Collector/commit/4ede8a5522db5e542d4ce8922df428b6696c9917), exact exported candidate SHA256 `cb14f7b21a39ac922a482e3b7a313116793948cae0453bac755d52465da6a4e2`, 14,476 vertices / 28,944 triangles / three watertight components. Actual worker and independent eight-angle renders inspected with existing Dall source and whitetail body comparison. **Held/rejected visually**: fused/unequal foreleg silhouettes, imperfect horns/backside, unclear eyes/hooves and dark surface in browser. More organic body texture than prior source does not overcome defects. No runtime registration, rig/genetics, device or release claim. Do not repeat this fixed occluded photo reconstruction; a substantially better unoccluded source or calibrated reconstruction method is required. No paid compute used.

### Owner pause — 2026-12-23 20:53 UTC
Carson directed Dot to stop Trophy Collector work for now. Dot's Phase 7 development and recurring schedule are paused, not complete. Existing isolated branches and [latest development ledger](https://github.com/hoyzd/Trophy-Collector/blob/phase7/development-ledger/PHASE7_DEVELOPMENT_LEDGER.md) retain verified checkpoints and outstanding held work. Do not resume Dot Phase 7 until Carson explicitly requests it. No release or other assistant's independent workflow changed by this pause.

### Codex · 2026-12-26 · Phase 4/5
[Field animation and replay](Development-Logs/2026-12-26-field-replay.md) tested in Chromium. Candidate 5cc1ea4 reuses actual grazing surfaces and adds seven recorded pose revisions with offline contact selection. Development integration 2af4de6 keeps the unfinished pilot separate. Release and device status require independent verification.

### Codex · 2026-12-26 · Feeding and drinking
[Buffalo and bushpig correction](Development-Logs/2026-12-26-feeding-support.md) on expansion-v2 373c678, production candidate c77e964. Browser-tested with 864 new frames and offline pose replay. See the branch handoff for release status. Other wildlife and both phases remain subject to separate checks.

### Production verification · 2026-12-26
[Recorded pose replay](Development-Logs/2026-12-26-field-replay.md) deployed in 7726e04. [Feeding and drinking](Development-Logs/2026-12-26-feeding-support.md) deployed in f1577f6. Both releases matched all 189 published payloads and reopened Ohio setup offline. Seven paired inspections passed on the latter live release with emulated touch. Additional rigs and physical device testing remain open. Development sync 21f2f72 includes the c2f4a59 legacy upgrade test correction.

### Codex · 2026-12-26 · Contact history
[Phase 5 replay](Development-Logs/2026-12-26-contact-history.md) tested on development in 0338522 and ead94a9. Mixed saves keep older contact markers and newer pose data in order. Current ostrich-2 adds a separate recorded bird pose. Device testing and other rigs remain open.

### Codex · 2026-12-26 · Feeding performance
[Full skin grounding](Development-Logs/2026-12-26-pose-cost.md) on expansion-v2 3fe9799. Browser checks passed for all three affected rigs and their rendered review sheets matched before and after. CPU measurements cover one part of animation, with hardware performance still unverified.

### Verified production · 2026-12-26 · Contact history
[Release #131](Development-Logs/2026-12-26-contact-history.md) deployed and verified on a7c1774. All 189 live files, Ohio offline setup, eight replay pairs and mixed/legacy/single contacts passed. [Performance release #132](Development-Logs/2026-12-26-pose-cost.md) merged separately as 9bc6585. See expansion-v2 handoff for the latest publication status.

### Verified production · 2026-12-26 · Low pose performance
[Release #132](Development-Logs/2026-12-26-pose-cost.md) deployed and verified on 9bc6585 (4.50301b622134). Browser setup timed out waiting for the worker after the first publication. Independent live verification and the unchanged GitHub retry passed, with all 190 assets matched again after the retry. Development sync bfa6035. Monitoring the intermittent timeout remains appropriate. No physical phone test. Phase 4/5 remain in progress.

### 2026-12-26 · Recorded river wildlife poses
Phase 5 in progress. [Crocodile and hippo replay](Development-Logs/2026-12-26-river-replay.md) implemented on expansion-v2 at 7324103. The ten-species offline replay fixture passed the two-pose checks. Older trophies keep their original markers. Other rigs and Phase 4 habitat validation remain open.

### 2026-12-26 · Phase 4 bank support
[Regional ground contact](Development-Logs/2026-12-26-bank-support.md) at 9afb80d passed mesh and animated herd contact checks. Individual foot placement on steep terrain remains open.

### 2026-12-26 · Replay production verification
[PR #133](https://github.com/hoyzd/Trophy-Collector/pull/133) released as 8448b38, build 4.e447c881320c. Pages 51936809860 succeeded. Verified 190 files, offline Ohio setup, ten pairs of animated contacts and three compatibility cases on the published game.

### 2026-12-26 · Phase 4 ground contact verified
[Regional terrain support](Development-Logs/2026-12-26-bank-support.md) shipped in [#134](https://github.com/hoyzd/Trophy-Collector/pull/134), main 67e0c03, build 4.8d386f4535b8. Both production workflows succeeded. Verified all 190 files, offline Ohio setup and 96 animated ground samples. All 18 public render samples matched candidate. Software Chromium only. Steep slope posture and remaining rig coverage keep Phases 4 and 5 open.

### 2026-12-26 · Phase 4 bank posture
[Individual foot placement](Development-Logs/2026-12-26-bank-stance.md) at d2d4988 passed three rig regressions and a controlled Chromium run with 160 foot measurements across 24 animals. Wider terrain and wildlife coverage remains open.

### 2026-12-26 · Independent replay validation
[Frame audit](Development-Logs/2026-12-26-replay-frames.md) on ff0c571 measured two independent models per species and confirmed that joint-only transfer loses the leopard's animated parent offsets. No new model revisions or archived poses enabled. [Bank posture](Development-Logs/2026-12-26-bank-stance.md) merged in #135 as fbabe47. Development now also checks steep offline replays with REPLAY_BANK=1.

### 2026-12-26 · Pool bank stance verified
[Production evidence](Development-Logs/2026-12-26-bank-stance.md) for fbabe47, build 4.264800bf8fe2. Both workflows passed. Verified 191 cached files, all 18 matching render samples, three offline steep-bank replays and compatibility cases. Monitor animation cost, especially ostrich. Phase 4 and Phase 5 remain open.
