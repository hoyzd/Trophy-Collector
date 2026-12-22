# Phase 7 non-mammal candidates (review only)
These 3 distinct reconstructed model candidates are **not** live wildlife. They remain outside src and the runtime asset manifest. No existing region, species ID, campaign, weapon, or archive changes are made.

## Source provenance
Each exact source landing page states CC0 1.0 for mesh and included textures:
- [American alligator](https://mint.gg/free-3d-models/american-alligator) (Alligator mississippiensis)
- [Green iguana](https://mint.gg/free-3d-models/green-iguana) (Iguana iguana)
- [Mallard duck](https://mint.gg/free-3d-models/mallard-duck) (Anas platyrhynchos)

Direct immutable source URLs and exact validated SHA-256 hashes are pinned in sources.json. Rebuild reuses the existing single-mesh skin.py packing implementation. Original transformed texture coordinates remain, normal and base-color maps retained, with reduced texture memory and nonmetallic materials. No paid source, no unrelated species stand-in.

## Reproduce on a disposable directory
From the repo root (Python, NumPy, Pillow, ImageMagick):
```
python dev/model-intake/phase7-nonmammal/build_candidates.py /tmp/nonmammal-sources /tmp/nonmammal-build --fetch
python dev/model-intake/phase7-nonmammal/test_candidates.py /tmp/nonmammal-build
python dev/model-intake/phase7-nonmammal/render_review.py /tmp/nonmammal-build
```
The 27 images rendered from actual CPU-skinned geometry include three views of source-preserving bind and three sampled poses each in looped walk and swim clips. Every one of 25 frames in each of the four motion clips is sampled for edge stretch and ground bounds. `pose-report.json` records the measured results; numerical bounds are evidence only, not visual approval.

### Observed limitations and release blockers
- Alligator: recognizable broad rounded snout, ridged scutes and distinct source (not the African crocodile). The original curled-tail silhouette uses measured curved bind anchors; animated partial unroll and tail wave are visible from above. Body remains too stocky and walking stride needs authentic foot planting and jaw articulation before professional visual approval.
- Iguana: recognizably different head, green scales, dewlap, crest, stretched toes and long curved tail. A preliminary straightened vertex warp caused visibly torn tail surfaces; replaced with continuous curved bind and weighted segment unroll. A tip weighting cutoff was found and repaired by inspecting overhead poses. Some severe bending/kinking at the tail and the short/amplitude-limited walk cycle still require repair; not accepted.
- Mallard: recognizably drake plumage, bill and webbed feet; distinct head and leg animations. The folded source wings are fused to body and **no flight animation is claimed**. Separate extendable wings, female/juvenile plumage and waterline immersion/foot planting required before use in waterfowl gameplay.
- All three still require species-specific persistent phenotype/mass/sex/age/rarity integration, actual level navigation, observation, X-ray/harvest, mobile rendering and screenshots. No release-ready flag or roster registration.

### Artifacts
Can be regenerated from verified inputs and inspected independently. Staged review-only GLBs and generated-byte hashes in manifest.json. Numeric review passed bound checks for all three; two structural Python tests passed including per-asset weight/joint integrity, provenance, animation quaternions and exact loop endpoints.
