# Staged species measurement and rarity readiness

This independent planning adapter is not a new economy, renderer, wildlife generator, score formula, registration or rarity table. It reuses `capturePhenotype`, `captureBodyDimensions`, `trophyMeasurement`, `trophyScoreCutoffs`, canonical eight `trophyRarities`, and the exact review candidate's identity. All outputs carry `reviewOnly:true` and `releaseAuthorized:false`. No historical save or harvest records are changed.

## Exact candidate evidence

- Pronghorn: terrain source b6506fd9776874356ebe296217fcefc516ba507b and Marmot: source fd2b0d4198be726f8e78d56c191f5129127b4a43, both pinned manifests verified at 41f24afbba6c3b05ae45c3c4ce15dfd1d7646009. Independently regenerated exact neutral donor GLB hashes in-memory. Model spans X/Y/Z are 140.45/122.87/40.55 cm and 67.07/27.07/21.96 cm respectively, assuming the actual authored metre-space X-forward, Y-up, Z-width convention. These are model extent measurements, not living animal body length, measured weight or an individual trophy rating.
- Pronghorn individual readiness uses existing canonical rendered horn/prong paths in cm and shared raw geometry measurement; absent visible sheath, wrong identity/revision/unit, or noncanonical path capture fails. It cannot award a female or immature individual an upper tier; `cohortEligibleForCalibration` is not an award. Wildlife worker separately owns shared Pronghorn genetics, annual sheath geometry, and thresholds. At first staging, canonical earlier 4a101ab did not yet accept Prong archival kind; fixture tests distinguish this from actual Pronghorn integration.
- Marmot individual readiness requires exact measured body dimensions from the renderer, canonical body-volume proxy, and separately labeled recorded simulated fractional kg, not physically measured mass. No fabricated crown. Worker owns candidate genetics, weight and game score. Static donor bounds do not become an individual measurement.
- Eastern wild turkey adult-male review source d5d08ea8bc93dcc7305c99921a1a65cdcaa5252f, candidate SHA-256 03896d913a385149f56ee1197538d5eec485432c0b03b8d3a60f39d7af5b5ab8. Shared candidate `easternAdultMale` rejects juveniles/females and preserves saved DNA/identity. The adapter records three independently measured spans (beard, left spur, right spur), converts metres to centimetres, never invents an aggregate official/game score, or an empirical rarity tier. Actual candidate GPU measurement report still pending; the staged API fixture vertices test identity validation only, not the rendered asset or calibration.

## Calibration

`auditCandidateRarityCalibration` audits the exact canonical candidate **game points** cutoff rows against a pinned mature-sex/revision score histogram. It does not apply the cutoff to raw cm or body extent, and it does not apply rare tier labels to an individual. Requires explicit canonical game-point method, at least 65,536 mature samples, unique score bins, ordered thresholds matching the canonical shared implementation, and nonzero strictly declining upper proportion within the existing ceilings 0.5% / 0.05% / 0.01%. The independent wildlife worker reported 393,216 sample rows pending exact published score histograms/threshold code; do not treat aggregate summaries or the unit test histogram as independent population validation. Female Pronghorn upper tiers remain ineligible; unknown sex/age and all currently unsupported species stay unsupported. Marmot sex-specific comparison is separate, never reuses whitetail points.

## Tests and integration

`node --test test/v4-species-measurement-readiness.test.mjs` in the combined staged source tree. Set `PHASE7_MEASUREMENT_MANIFESTS` only to verified exact manifests if independent candidate files are not in that tree, and `PHASE7_MEASUREMENT_MANIFEST_COMMIT` to exact source pin. Tested 6/6 without skips using pinned candidate manifests and exact Eastern candidate source; body/horn/appendage test vertices are fixtures clearly separated from actual rendered geometry. Additional calibration tests require the independently published canonical Pronghorn/Marmot implementation. No model is visually accepted, no campaign region is registered, no physically unverified anatomy or official hunting regulations introduced.

## Verified shared Pronghorn and Marmot calibration follow-up

Exact wildlife source `65ffd1e297ca0d484d3d6b8c53de9289d23fbbec` is now published; independent byte checks verified shared genetics, trophy, capture, measurement, crown, species configuration, cutoff and full histogram JSON against the tested checkout. The full independent source report covers **393,216** mature game-score samples (six 65,536 cohorts). Recomputed observed upper-tail counts match every canonical cutoff and apply caps 0.5% / 0.05% / 0.01%:

|Species|Revision|Sex|Cutoff game points|Observed upper-tail counts|
|---|---|---|---|---|
|Pronghorn|legacy|Male|161/169/172 | 287/31/6 |
|Pronghorn|2|Male|142/155/162 | 311/26/6 |
|Marmot|legacy|Male|136/145/148 | 298/27/6 |
|Marmot|legacy|Female|108/115/118 | 281/27/6 |
|Marmot|2|Male|129/141/147 | 285/30/5 |
|Marmot|2|Female|102/112/117 | 304/28/3 |

A real generated mature Pronghorn identity now survives exact shared horn and distinct prong formation/phenotype capture, and the recorded raw geometry metric is reproduced without a substitute score. Damaged/mismatched rendered geometry is rejected rather than rewriting a saved measurement; shed sheath fails and the growing stage is ineligible for upper-tier calibration. The individual Marmot GLB still requires actual renderer body dimensions for measured size; fractional stored weight is not a scale reading. The adult male Eastern candidate continues to await actual GPU span report. **7/7 tests passed, no skips**, with exact shared source and both candidate manifests. This is deterministic software verification, not manual art approval, a production region or physical device result.

## Paired Eastern actual-model report consistency adapter

`auditEasternAgeSequence` now validates immutable candidate/source/report pins, same saved seed/DNA at distinct adult ages, three exact appendage span outputs, independently enumerated skinned geometry vertex counts (at least 20 per appendage and unchanged between poses), and strictly increasing spans under the staged age-specific geometry. It cannot grant a score, upper tier, visual release, gameplay registration or physical device result. **8/8 tests passed, no skips** using actual staged Eastern phenotype API and a clearly synthetic paired-report fixture until the independently rendered browser measurement report is available. For actual report checks, pass `PHASE7_EASTERN_MEASUREMENT_REPORT`, `PHASE7_EASTERN_SOURCE_COMMIT`, `PHASE7_EASTERN_CANDIDATE_SHA`, and `PHASE7_EASTERN_MEASUREMENT_SHA` after obtaining verified exact artifacts. The actual browser source tests one adult male identity at 24 and 72 months; no unsupported female or juvenile claim.

## Exact Eastern report received — visual rejected

Software-browser workflow 51170766093 passed; artifact 17594688904. Exact source d5d08ea8bc93dcc7305c99921a1a65cdcaa5252f, candidate SHA 03896d913a385149f56ee1197538d5eec485432c0b03b8d3a60f39d7af5b5ab8, raw measurement report SHA-256 06880b160fe3851f062157326ecbe6e1840a147859a0dc69af1eed45280bb142 (immutable raw evidence `evidence/eastern-rejected-measurement-51170766093.json`). Independently read/checksummed and ran adapter against it: 24-month same male model recorded beard/left/right spur spans 21.8/2.7/2.6 cm, 72-month 30.9/4.8/4.7 cm; matched skinned vertex counts 7,956/156/156. All 8 tests passed, no skips, **actual browser-derived report** not fixture this run. The visual reviewer rejected floating spur attachment and overextended older spurs. This is retained only to verify geometry-report mechanics, not real trophy anatomy, scoring calibration, professional art acceptance, or region release. New corrected geometry must supersede the report with a new exact candidate hash and review. The paired audit carries explicit `visualStatus:rejected` and rejects any attempted promotion to approved status.
