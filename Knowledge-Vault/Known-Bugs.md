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
