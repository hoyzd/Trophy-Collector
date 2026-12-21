# V4 foundation handoff

## 2026-12-20 — branch and write access verified
- Created `v4-foundation` from main `e606d4f5efda9b38b01809309841ef1a2fabdd20`.
- Added [cache lifecycle regression tests](https://github.com/hoyzd/Trophy-Collector/commit/862a6387045df8acd85ec8ca1708d64b13338528) in `test/v4-cache-lifecycle.test.js` covering required asset reload, optional artwork failures, required cache failure, and scoped activation cleanup. No runtime or save changes.
- Verified the commit and file by reading them back from GitHub. Node tests and browser/CI execution have not been verified; run `npm test` in a real checkout before treating this as a passing checkpoint.
- Read V3.md, CAMPAIGN_HANDOFF.md and OHIO_EVOLUTION.md introductions. V4_MASTER_ROADMAP.md and V4_HANDOFF.md were absent on the foundation branch at inspection.
- Codex's expansion-v2 already contains src/regionalHub.js; do not reimplement that hub. The foundation branch's board.js still displays the classic legend as a separate view, with its displayed plaque count derived after substituting the classic trophy. Review that count/identity isolation and actual routing, and add an isolated regression fix if not already addressed by Codex. Review the regional hub integration and cache manifests before any later merge.
- No main or expansion-v2 writes, merges or deployment authorized from this branch. Preserve player progress and archived trophy identities.


## 2026-12-20 — classic archive isolation
- Runtime fix [6c60044](https://github.com/hoyzd/Trophy-Collector/commit/6c60044e3f07f3357133c6242adc92ecaffb4109): viewing a classic campaign trophy no longer substitutes it for the regional crown or inflates regional progress. The classic trophy remains in its own archive panel; every regional plaque still routes to its own entry. Unmatched classic species use a neutral archive mark rather than an unrelated animal print.
- Regression tests [2889044](https://github.com/hoyzd/Trophy-Collector/commit/2889044ac36d88dbe08f4cf8ac9c8b46134503c1): five fixture cases (0/5, 4/5, 5/5, absent classic report, unmatched artwork) passed by executing the committed board renderer and assertion bodies in a JS fixture harness with injected dependencies. This is not a full Node/npm, CI, browser, or device test.
- Cache revision [ccef837](https://github.com/hoyzd/Trophy-Collector/commit/ccef837c3a0787f8031495798b249977908ae756) changed only the cache name on this branch to invalidate stale board assets. Reconcile cache version and manifests with Codex when integrating.
- Next: run full npm and browser tests when a checkout is available. Check classic harvest summary, atlas routes and offline restoration in the integrated build. Begin isolated unified progression rules and compatibility fixtures without replacing the regional hub. Do not deploy or merge automatically.


## 2026-12-20 — additional checkpoint 1/50, unified regional gate engine
- [7514e1a](https://github.com/hoyzd/Trophy-Collector/commit/7514e1a14401ab707731d5116485e7b8f6d96369): added pure region definition validation and progression/access evaluation in src/v4RegionalProgression.js. Five gates, eight authored contract IDs per gate and one required trophy each; all 45 requirements must be satisfied before the next region. Unknown IDs, duplicates and wallet balances cannot bypass the gates. Explicit legacy free-hunt access remains separate from V4 campaign completion.
- [cbf5870](https://github.com/hoyzd/Trophy-Collector/commit/cbf58703a6fc6179e5298d325261a80f8a7b04a8): seven Node regression tests. Ran all seven committed assertion bodies in a JS harness using the committed module (7/7 pass); earlier 13 direct fixture checks also passed. Full npm, browser and live tests not run. No new save fields, content placeholders, live route wiring or deployment.
- Read Codex's V4_MASTER_ROADMAP.md and V4_HANDOFF.md at expansion-v2 7ac0d4e; Codex independently fixed classic archive isolation, so avoid merging our duplicate archive change. Main remains e606d4f. User now authorizes integration and deployment of independently validated fixes; earlier no-release language is superseded, not the validation requirements. Never touch expansion-v2.
- Next: add validated additive receipts and award guards with exact contract/trophy IDs, then map authored Ohio contracts and migration fixtures before exposing new progression. Coordinate with Codex's release and integrate only nonduplicative tested changes.

## 2026-12-20 — additional checkpoint 2/50, versioned completion receipts
- Added versioned receipt validation, immutable award guards, duplicate prevention, sequential gate checks and malformed predecessor rejection in [d3fff00](https://github.com/hoyzd/Trophy-Collector/commit/d3fff0022ef53727e97164f3c08573a1327a7e90) and [0ee3dcb](https://github.com/hoyzd/Trophy-Collector/commit/0ee3dcbc47374dc945abac59738171b562ca114e).
- Tests [15a0f01](https://github.com/hoyzd/Trophy-Collector/commit/15a0f01adda2de7592b314726ff39ffbee35cec9), [28b9882](https://github.com/hoyzd/Trophy-Collector/commit/28b9882e3dbe5922a3fe8b19d376e67c8d334624). All 13 assertion bodies across both progression suites passed in a JS fixture harness using fetched committed code; full Node/npm and browser verification pending. No gameplay wiring or live deployment. Award caller must verify actual gameplay objective success; this engine checks identity and order only.
- Next: author objective evaluation and real Ohio contracts, connect only playable content, add non-destructive save migration tests. Fifty is an interim target; development continues on the existing hourly schedule until explicitly stopped, subject to platform limits. Five-minute recurring schedules were rejected by platform.


## 2026-12-20 — additional checkpoint 3/50, field objective engine
- [e5a5095](https://github.com/hoyzd/Trophy-Collector/commit/e5a50951e80460792983bd0ed78af5562eca42a6) introduces src/v4Objectives.js: mission-scoped harvest, sighting, shed, track and evidence objectives; species, sex, age, measured rack points/score, site, weapon, range in metres and distinct camera sites; rejects duplicate event/animal identities and protected harvests. Existing Free Hunt reports map through harvestEvent without fabricating missing traits or counting optional legends.
- [90a911a](https://github.com/hoyzd/Trophy-Collector/commit/90a911a6753bcfdaf88d9f1bc642044f0ee83ab0) contains seven targeted tests. All seven passed using fetched committed source and assertion bodies in an isolated JS harness, not a full Node/npm/browser run.
- Production main 0170eb5 now has Codex's verified atlas/archive/cache release according to expansion-v2 V4_HANDOFF.md at 14a19dc. Do not merge our duplicate board/worker edits; the new production build uses a generated manifest and npm run build before npm test. Codex is preparing to reuse foundation progression work. No production writes from this checkpoint.
- Next: authored Ohio opening chapter objectives and mission-specific award binding, additive save migration preserving all eight existing Free Hunt destinations. Do not expose objectives until real game events and routes are connected and tested.


## 2026-12-20 — additional checkpoint 4/50, authored opening Ohio chapter
- [a76d4d6](https://github.com/hoyzd/Trophy-Collector/commit/a76d4d6d0e56850dd97e87c62a946d638912f6fb) adds eight authored objectives leading to Copper King in src/v4OhioOpening.js. Uses existing Ohio region/site IDs, Earl and Mara, stored harvest traits and same-animal camera records. Scouting contracts protect deer; the opening chapter is staged and not yet exposed. No claim that the eight contracts are playable end to end.
- [34a6e3f](https://github.com/hoyzd/Trophy-Collector/commit/34a6e3ff5336a7e0bb3e70f3792def50a01520b0) tests eight distinct IDs, the first two scouting tasks and every harvest constraint. All three test bodies passed in isolated JS against fetched committed modules; full Node/browser not run.
- Next: bind each mission's real event source to its exact contract, add versioned migration with legacy access, and connect a tested playable opening chapter with Codex's current integration. No release from this branch. Do not publish incomplete content.


## 2026-12-20 — checkpoints 5–14/50 (ten implemented checkpoints in one manual session)
All changes are staged on v4-foundation, not wired into production. Main 0170eb5 and Codex expansion-v2 14a19dc were inspected at the start; no changes made to either branch. The existing live atlas/cache release remains the integration base. Do not merge the old foundation branch wholesale; selectively integrate current modules/tests (and rebuild the generated manifest) in coordination with Codex.

| Checkpoint | Implementation | Regression tests |
|---|---|---|
| 5 — additive save extension, preserves legacy access and both wallets | [1f0c706](https://github.com/hoyzd/Trophy-Collector/commit/1f0c706ba5fddb7e9e8f2d3a4e3b5264a8184d75) | [a576c2f](https://github.com/hoyzd/Trophy-Collector/commit/a576c2f50644b3227c4975266c44822d8a6d92b7) |
| 6 — mission-scoped canonical contract sessions and once-only settlement | [283f6f3](https://github.com/hoyzd/Trophy-Collector/commit/283f6f3b509334ee5d2056b3052db1aac1d15e2d) | [c2d11fc](https://github.com/hoyzd/Trophy-Collector/commit/c2d11fcbd2b72dd48fea4b99e9c0c68e5f53d7a3) |
| 7 — dedicated named trophy launch and identity proof | [42d43b0](https://github.com/hoyzd/Trophy-Collector/commit/42d43b08fdf381d8bf80a9848396e12a06e1c610) | [77d155d](https://github.com/hoyzd/Trophy-Collector/commit/77d155d5d1963829e11a611d29fd15dc40cd7d17) |
| 8 — additional objective filters: age, weight, form, coat, impacts, weather, time and evidence | [a464078](https://github.com/hoyzd/Trophy-Collector/commit/a464078116f75f0399cd08e36e281379c7d1fb52) | [277698f](https://github.com/hoyzd/Trophy-Collector/commit/277698f325def35ee8b7328e8ab7d5ba33891e2e) |
| 9 — 40 authored Ohio contracts, five required trophy gates, optional legacy White Ghost/Protector | [3f6d43d](https://github.com/hoyzd/Trophy-Collector/commit/3f6d43d288cd3b0c98536bdd6765a084821f61a4) | [b3e01b8](https://github.com/hoyzd/Trophy-Collector/commit/b3e01b86ea651ba84a79397f5048a1c03281f515) |
| 10 — versioned capture of rendered trophy paths and measurement-only geometry index | [6e9b36f](https://github.com/hoyzd/Trophy-Collector/commit/6e9b36f72aba8f7d31c5e3b63d0464b5ca664415) | [40bb095](https://github.com/hoyzd/Trophy-Collector/commit/40bb095190f20f6ec40dc31e1cbe7f36c9cb916b) |
| 11 — seven-tier, species/cohort/method-specific rarity calibration and highest-tier anchor requirement | [5163ea8](https://github.com/hoyzd/Trophy-Collector/commit/5163ea88c64c9e0664172c403288076858bc7962) | [0f06c23](https://github.com/hoyzd/Trophy-Collector/commit/0f06c23f560c7f58d8b4674c47c12ff778389036) |
| 12 — deterministic binocular estimates, improving precision and withholding unobserved traits | [749d229](https://github.com/hoyzd/Trophy-Collector/commit/749d229b33e401f67da8ccb40f974cb76e6450d2) | [7384575](https://github.com/hoyzd/Trophy-Collector/commit/73845752eae943ef106ba745d1ccbdbd9d20cd8d) |
| 13 — advisory versus mandatory equipment policy; no launch for unimplemented mandatory classes | [4fefa6e](https://github.com/hoyzd/Trophy-Collector/commit/4fefa6e4aa47c6bf6733fe08eb88f0588991f7b2) | [c218d85](https://github.com/hoyzd/Trophy-Collector/commit/c218d85d25a45ab92a94e0f5ab4d5344cf32c03a) |
| 14 — protected narrative sightings and persistent evidence progression before a dedicated boss hunt | [5c3a2d6](https://github.com/hoyzd/Trophy-Collector/commit/5c3a2d6764a53a45e24648256364ce586b4be627) | [73520dd](https://github.com/hoyzd/Trophy-Collector/commit/73520dde5acdb8ffb7cef0a427d2cec1e7c815c6) |

Validation: 27 new test cases plus 17 earlier tests (44 total) passed when re-fetching the committed modules and executing the test bodies in two isolated JS harness batches, with the actual existing trophy measure() function extracted for the phenotype tests. The initial combined retrieval exceeded the tool-call limit and was split; neither a real Node module loader nor npm/browser/CI/device tests were executed. The rarity distribution test is synthetic, not a simulation of actual wildlife and not a real-world record calibration. The phenotype snapshot covers measured paths/surface marks and is not a full renderer replacement or complete archived model format. The save extension expects an already validated legacy save and a trustworthy existing-player flag. Mission/encounter proof APIs require trusted game-generated events and canonical catalog entries; do not expose them directly to UI input.

Next integration priorities: (1) connect real hunt callbacks and field observations to canonical mission sessions; test recovery, camera, sighting, track, shed and weather evidence sources and confirm each authored objective can be achieved in actual maps; (2) hook additive migration into the current save validator with old-save fixtures; (3) implement a genuinely playable Ohio opening chapter with actual UI and boss launch, and leave later gates hidden until supported. Survivor needs functional archery and physical wound/arrow evidence; do not advertise an unimplemented hunt. White Ghost records/permits must survive. (4) integrate geometry-based measurements into actual rendered phenotypes and archive versioning, obtain documented species/cohort-specific record references, simulate real mature populations before setting live rarity thresholds; (5) connect binocular and gear/story modules to the actual game, validate mobile UI and safe narrative actors. Reuse existing implementations from Codex when available. Run npm run build, npm test, browser and live release checks before deployment. No user authorization question is necessary for validated releases, but do not deploy incomplete or unverified systems. Continue beyond 50 until explicitly stopped subject to platform limits.


## 2026-12-20 — large manual batch, checkpoints 15–41/50

This batch comprises 59 implementation/test/data commits plus this handoff, not 60 fully integrated gameplay releases. Prior foundation head b5821ba1cf4cde5d1331612d07a01e1c0df85b19; code head 70fe4d9a35cccd4fe4b6fb335ff1246c3de7a45f. 24 source modules changed, 28 new test files, 3 calibration JSON files, and this handoff. Count 27 substantive checkpoints including the all-species validation matrix, excluding duplicate field-profile implementation as a separate feature. No direct deployment or production branch write from this session.

### Implementation checkpoints (selective integration, in dependency order)

| Area | Source commit(s) |
|---|---|
| Preserve actual crown geometry, taper, palm and damage | 6af5fc1 |
| Existing-generator population sampling baseline | 73d3859, e13ac1f |
| Documented cervid references and turkey scoring | 522e670 |
| Geometry-first inherited phenotype candidate | ca6b904 |
| Validated recovered trophy archive | 57b7a8a |
| In-game bow draw/release/virtual collision controller | 9256b14 |
| Pin generator revisions to residents | b995c65 |
| Renderer-confirmed physical markings | cf8fa13 |
| Separate calibration cohorts and farm gross | 792b0b3, b86dcf1 |
| Separate crown/body measurement paths | 6e94922 |
| Unique encounter rates and Wilson uncertainty | 43841e0 |
| Tune candidate ordinary growth and upper tail | 3376655, 951f51b |
| Deterministic eight-region weather | ef6becd |
| Persistent decaying localized pressure | 0130a84 |
| Species maturity cohorts | 1224fee |
| Freeze crown measurement revision and per-side detail | 08079ab |
| Capture snapshot using frozen measurement | 7cd9456 |
| Lossless packed crown geometry | b0d32d4 |
| Track evidence tied to actual observation | ffbfc66 |
| Shed evidence tied to individual side/season | 2bcf773 |
| Camera proof tied to persisted visits | f5dc309 |
| Packed archive with body measurements | d31035c |
| Versioned rarity receipts | 776d111 |
| Named boss readiness and visible proof requirements | bc8b6f1 |
| Required-gear affordability audit | 7d82ac3 |
| Hide unsupported mission capabilities | 3fa67ed |
| Symmetric offspring DNA and stable parent identities | 3989ec6 |
| All 30 supported natural species regression matrix | 70fe4d9 |

Alternative field profile adapter 7ab443e/6fb7cbc is available for reference only. Codex integrated its own field profile and our earlier binocular work independently during this run. Preserve its current fieldPhenotype export when integrating the new v4Phenotype.js and frozen crown measure. Do not replace working UI or merge the old board/service-worker files wholesale.

### Validation and limitations

- 28 new suites with 86 targeted test cases passed via isolated JS fixture execution against committed module contents (including 30 species-specific matrix tests covering 540 age/sex/season combinations). The final focused reruns passed 19 + 16 (including two earlier phenotype tests) + 11 + 12 test cases. The full project build, native Node test suite, browser/mobile validation, save migration and live smoke tests remain outstanding; the attempted git checkout could not resolve github.com in the runtime.
- 42,000 generated sample observations: 12,000 legacy baseline, 18,000 candidate comparison, 12,000 final whitetail tuning. These are generated training/held-out samples, with seeds repeated between versions, not 42,000 unique real animals, and not a live ecology simulation. Fixed-age/sex/season cohorts cannot establish actual player encounter frequencies. The tuned whitetail 45th-percentile game gross cutoff is 118 inches versus 114 legacy (initial candidate 141). Earlier candidate baseline is superseded by final tuning. No live rarity thresholds approved. Official B&C records and game gross measurements are not interchangeable; the highest rarity remains withheld without a comparable documented record anchor.
- The bow is a tested game-unit controller, not a playable weapon until rendered model, controls, equipment, collision and hunt integration exist. Physical markings, boss evidence and availability require actual model/renderer proof. Reconcile Survivor evidence IDs (ohio.survivor.broken-arrow versus survivor.arrow-fragment) before enabling the hunt. No fictional evidence should be accepted from UI input.
- Track/shed/camera proofs, weather/pressure, archives and generator versioning are candidate modules, not wired into the current game. Preserve all old saves/records and verify storage limits, packed-geometry roundtrip, trusted live events, exact mission IDs and migration. Provisional species ages and weather effects need gameplay tuning.

### Concurrent Codex work and next handoff

Observed expansion-v2 5a0a3d74b837fc59e361be54cbc52355f72f07b0 and main 0336a952e566301022c94acc46270dbbee626645 (separate binocular release). Codex's first eight Ohio contracts/gate are implemented on its development branch; retain its canonical IDs and tested routes. No independent Pages smoke test for the concurrent release from this session. Coordinate selective integration against current main/expansion, connect real field hooks and save schema, add rendered bow/boss assets, test actual gameplay with legacy/new saves, run npm test/build and browser checks, then safely deploy validated increments only. Continue until explicitly stopped subject to platform limits; 50 is an interim milestone, not a stopping condition.

## 2026-12-20 — checkpoints 42–44: physical field proof integration
Base foundation head 7dd8c06fa16b3523c160e9447693497088124859. Main 0336a952; Codex expansion-v2 5a0a3d74. The atlas/cache release is verified live per Codex notes; the subsequent binocular main deployment failed at Pages artifact lookup (run 50641449801), after npm test and artifact upload passed. Do not overwrite or retry Codex's release from this branch.

- **42:** [track renderer and scoped proof tests](https://github.com/hoyzd/Trophy-Collector/commit/030469a4a5a8dfc36bac4b3bfd9af94714e714e4). Actual ring-buffer slots get unique site-scoped IDs and the real actor seed; selection and HUD share front-facing, unexpired and terrain-unblocked evidence; no water/blood counted as hoofprints. Hunt creates layers with actual region/site. Optional submit hook is available but canonical contract UI is not yet connected. Five fixture cases and renderer syntax passed.
- **43:** Camera history capture in src/v4CameraProof.js and src/free.js; stored, distinct, chronological site history is captured before retire() clears watch. Unpinned actual camera logs qualify; invalid/future/other-animal records are rejected. Existing report.cameraSites field only, no save migration. Tests test/v4-camera-recovery.test.js.
- **44:** [shed visibility and recovery hooks](https://github.com/hoyzd/Trophy-Collector/commit/612dd85a470fd72ba2617269d946e17857723f74). Selection rejects behind-camera and blocked geometry; collection checks current location and ground record, calls hook only after collect succeeds, and saves. Proof matches stored side/season/site. Existing + new camera/shed assertions and an injected actual free.harvest fixture passed (9 total). The original tool batch stopped after six commits; missing test was committed separately and confirmed.
- Cache dependency update [7076bc0](https://github.com/hoyzd/Trophy-Collector/commit/7076bc0ab45aa8a9a125f8fc19874438e04cdee4) on old foundation branch only. New modules included in old precache; production uses generated manifest and must rebuild rather than copying this old worker.

14 targeted fixture assertions passed across this batch, plus syntax/manifest checks; no complete npm, browser, device or production release test. All work staged only. Next: integrate exact mission evidence controller and canonical Ohio chapter IDs without duplicating Codex. Ledger 44/50.

## 2026-12-20 — checkpoints 45–50: evidence bridge and canonical campaign continuation
- **45:** [field evidence adapter, hunt hooks, and cache](https://github.com/hoyzd/Trophy-Collector/commit/95ac7bc9101197e1129a3e7761b944873b5ff6d7). Verified dwell and line-of-sight, actual farm clock/weather/site, actual stored recoveries, shed and track callback adapters. Four fixture cases pass. Optional h.onFieldProof/h.fieldSessionId seam is staged; Codex must wire its recordProof callback, not create a second UI settlement path.
- **46:** [atomic canonical reward](https://github.com/hoyzd/Trophy-Collector/commit/97af654c5c964f68b0691db9677d4e2bfb319231). Receipt and field wallet/xp update in a single immutable transition, no caller-supplied payout and overflow/duplicate guards. Two tests.
- **47:** [contract controller](https://github.com/hoyzd/Trophy-Collector/commit/a91813fc731b8224a1922485e63686cdf72539fe). Protected harvest cannot be filtered out, distinct proof, latest-wallet settlement retry and one-time publish; three tests.
- **48:** [32 remaining Ohio briefings and provisional rewards](https://github.com/hoyzd/Trophy-Collector/commit/61db2d6a2e410e4af80e6a6d0bdc15168fdd2024). Authored original dialogue and completion lines for four chapters and appropriate starting sites/rewards; no placeholders, but mechanics and trophy availability not asserted. One test.
- **49:** [canonical Ohio continuation](https://github.com/hoyzd/Trophy-Collector/commit/e39334e1a77de767dd1ff0373f6a1559131f2d99). Preserve Codex's actual eight IDs and their objectives; assemble 40 distinct contracts; only contiguous fully verified chapters enter staged gate definition. Two tests plus actual Codex opening fixture. Requires current Codex staged progression support; no new live routes.
- **50:** [Survivor evidence identity](https://github.com/hoyzd/Trophy-Collector/commit/635d4ef18e27d5b6efb06bc73fa522d6ed2103ec). One canonical arrow evidence ID shared by final contract and named hunt, replacing staged conflicting ID. One regression test.

Ten earlier/new targeted tests plus four field adapter and one canonical Codex opening fixture: 14 targeted checks across checkpoints 45–50 (4+5+4+1); no full npm, browser or release verification. Ledger **50/50 interim target reached**, nine of the user's requested twenty additional tasks completed in this session so far. Continue toward 61 and beyond, prioritize true renderer phenotype capture and exact archive measurements. No main or expansion-v2 writes.


## Owner-approved expansion roadmap (December 20, 2026)
Read [V4_EXPANSION_ROADMAP.md on roadmap-50-regions](https://github.com/hoyzd/Trophy-Collector/blob/roadmap-50-regions/V4_EXPANSION_ROADMAP.md) (commit e6d1f0f9dd5f53c0f7d290a1c9288f50ce55f3d1). This records the approved 50 maps, Ohio-first strict 40-contract/5-trophy sequential gate, region-appropriate wildlife and weapon series, and delayed story-based weapon unlocks. Preserve existing data and current V4 delivery order; treat later unlock dates and map order as proposals. Documentation only; not an implementation checkpoint. Codex should read this branch directly; do not merge unrelated history.

## Checkpoints 51–54 · exact archives, renderer provenance and universal permanent morphology
- **51–52** are staged separately in draft [PR #4](https://github.com/hoyzd/Trophy-Collector/pull/4), not yet merged into this branch. Archive and Lodge changes with 12 targeted fixture assertions recorded in that PR's handoff. Do not duplicate or wholesale merge the divergent history.
- **53**: [renderer stamp invalidation](https://github.com/hoyzd/Trophy-Collector/commit/7143957a2ff9a6c2e852d64d6adb8c0bf623fee1), [regression tests](https://github.com/hoyzd/Trophy-Collector/commit/f0b3e18fa8535ccdb1cb51787e9cc7672adb6f5f). Bind ordered meshes and focus markers to the original position attribute and version, allow index-only LOD changes, invalidate on replacement or failed restamp. Seven fixture tests passed. Existing Codex immutable-path cache should be retained during selective integration. Renderer proof does not detect raw buffer mutation without the usual position version update.
- **54**: [permanent shape and wear](https://github.com/hoyzd/Trophy-Collector/commit/a92d0fc2b5ac1b9d6fd60cc735e8b87561a7508a), [candidate generator opt-in](https://github.com/hoyzd/Trophy-Collector/commit/51755d360b25cc6a181cdba9b174af766c62ce8c), [revision validation](https://github.com/hoyzd/Trophy-Collector/commit/423f502deda4415529b194a483b1f0e4fc2d48e1), [ten-species fixtures](https://github.com/hoyzd/Trophy-Collector/commit/7f08c9f5fa7385c802f6ceeece685bbca8a16f18). Explicit permanentMorph:1 candidate changes normalized centerlines with inherited curl/fork/width/height/balance and deterministic side-specific variation. Keeps existing skull sockets and Rhino midline; deterministic age-based broken tips shorten geometry before measurement and persist across calendar year. Legacy animals have no marker and unchanged generation. Four committed test bodies passed against actual DNA, trophy, genetics, profile and candidate-generator modules in isolated JS harness (ten representative permanent-feature species, 200 elephant identities for wear, revision validation and female/deer exclusions). No npm/Three/browser/device tests; no real population or archive reconstruction validation. Candidate is NOT enabled in live population, and cannot be enabled until revision pinning at birth, old-save tests, representative model screenshots and actual hunt recovery pass. Do not change generator-v1 defaults or reassign saved animals.
- **Mandatory owner scope**: unique physically expressed inherited antler, horn, tusk and ossicone shapes for all applicable current/future wildlife; age/sex/growth/shedding, left/right variation, wear, both-parent inheritance, species-specific silhouettes, measurable rarity, stable identity, exact archive. Non-crowned wildlife get appropriate coat/body/mane/feather and other species-specific traits. Audit all current species and future region additions, including normal through exceptional and damaged specimens. No generic rescaled template or independently rolled tier. Both development schedules now carry this requirement.
- Baseline for new 250-commit planning milestone: PR #4 at 08d1594c1ed4d9bbc1fa2744d4857463db4bfd15. Three subsequent substantive commits on PR #4 and six on foundation (53–54) = 9 additional implementation/test commits; ledger 54 checkpoints total. Handoff-only changes excluded. No writes to main/expansion-v2 or release. Main dc3ccb7 and expansion-v2 2d4d31a8 inspected before edits.
- Next: pin permanentMorph for new persistent residents only with version-aware birth/restore tests, audit actual horn/tusk silhouettes and variation across remaining species, improve non-whitetail antler branching, integrate the archive into studio reconstruction without stale stamps or losing original geometry. Coordinate with Codex; all browser/release checks outstanding. Continue toward actual completion regardless of the 250 milestone.
