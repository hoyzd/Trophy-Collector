# Known bugs and verification queue

These are historical user-reported concerns, not verified current defects. Reproduce against the latest build before editing or closing.

- Save persistence across releases and offline updates.
- Incorrect or duplicate regional trophy identity and strict gate enforcement.
- Ohio Free Hunt and regional layout quality; visible despawns and narrow movement lanes.
- Wildlife proportions, rig/animation quality and natural death reactions, including historically weaker species.
- Weapon models, class handling and functional attachment integration.
- Compact mobile controls, binocular profile persistence and meaningful scopes.
- Harvest X-ray alignment with actual recorded hits and body pose.

For each issue: record reproduction, affected build, expected behavior, evidence, fix commit, regression tests, and current deployment status. Do not treat this list as proof these defects remain open.

## wildlife-20261223-pronghorn-model
- Status: approved / open; owner request 2026-12-23.
- Scope: correct the pronghorn model only; identify current model and branch, compare with real pronghorn anatomy (slender legs and torso, distinctive white rump/throat, dark hooked forked horns for males), preserve existing identity, animation, phenotype, genetics and recovery compatibility. Exact visual defect not specified; inspect rendered asset before selecting changes.
- Acceptance: believable species-specific proportions and markings, actual in-game visual/animation review, relevant regression tests and release evidence; do not mark completed without evidence. Coordinate with Phase 7 model owner; no overlapping edits.
- Category: [Animals](Animals/README.md).

- Owner refinement 2026-12-23: continue realistic antelope/pronghorn model work until it matches the existing Ohio whitetail deer visual quality standard. Whitetail is the benchmark for fidelity, not a donor species or anatomical template. Compare actual in-engine renders at comparable close-up and field framing, lighting and LOD: coherent silhouette and head/muzzle, species-specific horn anatomy, leg/hoof/joint structure, textured fur and markings, natural eye appearance, and smooth grounded movement. Preserve all tested gait, genetic/scoring, age/sex/coat, save and recovery behavior. Automated test success alone is insufficient; do not close or release merely because the model is recognizable. If existing source quality limits fidelity, evaluate a better legally usable same-species asset or original source refinement, without paid assets or duplicate work.
- Scope clarification: 'antelope' refers to the ongoing pronghorn task in this context; no new unrelated species replacement is authorized by this entry.

### Verification checkpoint — 2026-12-23
The [Phase 7 ledger](https://github.com/hoyzd/Trophy-Collector/blob/phase7/development-ledger/PHASE7_DEVELOPMENT_LEDGER.md) records explicit rejection of the original procedural pronghorn and a separate licensed donor replacement (FennecFyre). V5 recorded 540/540 continuous inherited mobile field frames, but V6 remained visually held due to source limitations. These are ledger-reported candidate results, not a new independent test or production approval. [Active review PR #83](https://github.com/hoyzd/Trophy-Collector/pull/83) remains open; keep its source branch isolated. Prioritize a materially better legally adaptable same-species source or substantial original anatomical refinement, especially the muzzle/lip, eye socket and horn seats/profile; use actual whitetail comparison plates before accepting. No paid asset or raw redistribution contrary to license. Existing rejected models stay barred. Status remains open; do not substitute further numeric-only passes for art improvement.

### Independent eye component checkpoint — 2026-12-23
[Draft PR #127](https://github.com/hoyzd/Trophy-Collector/pull/127), head `57eefda1c21f52ded6460aab09d57d9ce47e68cb`, adds original landmark-fitted eye and eyelid geometry study (1,872 triangles per eye at default review resolution), dark iris and horizontal pupil, convex cornea, asymmetric lids and albino pigment. Direct numerical checks passed for index bounds, finite geometry, nondegenerate triangles, opposite-side orientation and pigment. Included Node tests not independently run, no actual donor fitting or visual verification. Phase 7 #83 remote still holds older rejected source; newer licensed donor local commit inaccessible in this session. Evaluate component with actual current donor only, preserve skull attachments and test rendered close/field views before any acceptance. Additional source search found no verified free higher-quality adaptable full-body model. NPS anatomical references: https://www.nps.gov/yell/learn/nature/pronghorn.htm and https://www.nps.gov/thro/learn/nature/pronghorn.htm. Status open, not deployed.

### Owner continuation and sheath checkpoint — 2026-12-23
Owner directs continued pronghorn work until complete at the Ohio whitetail visual standard. Give this model priority within the Phase 7 wildlife stream, not numeric-only iteration or unrelated substitutions. [Draft PR #127](https://github.com/hoyzd/Trophy-Collector/pull/127) now contains an independent tapered rounded keratin sheath loft, with stable frames, base flare, subtle relief and preserved measured centerline, plus regression fixtures. A synthetic main-sheath direct check passed for 3,136 nondegenerate triangles, closed edge incidence and unchanged path; new Node tests not yet executed. Prong junction and source fitting still require actual current donor and in-engine review; separate loft meshes are not fused. Coordinate with the existing Phase 7 owner to integrate only useful reviewed components. Resume the actual licensed donor locally, prioritize major head/fur/anatomy improvements or a better legal same-species source, compare actual whitetail plates, then run full field and persistence verification. No release before quality acceptance. Status remains open.
