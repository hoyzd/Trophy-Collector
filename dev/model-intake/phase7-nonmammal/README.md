# Phase 7 non-mammal candidates (review only)
These six distinct reconstructed model candidates are **not** live wildlife. They remain outside src and the runtime asset manifest. No existing region, species ID, campaign, weapon, or archive changes are made.

## Source provenance
Each exact source landing page states CC0 1.0 for mesh and included textures:
- [American alligator](https://mint.gg/free-3d-models/american-alligator) (Alligator mississippiensis)
- [Green iguana](https://mint.gg/free-3d-models/green-iguana) (Iguana iguana)
- [Mallard duck](https://mint.gg/free-3d-models/mallard-duck) (Anas platyrhynchos)
- [Black caiman](https://mint.gg/free-3d-models/black-caiman) (Melanosuchus niger)
- [Canada goose](https://mint.gg/free-3d-models/canada-goose) (Branta canadensis)
- [Wild turkey](https://mint.gg/free-3d-models/wild-turkey) (Meleagris gallopavo)

Direct immutable source URLs and exact validated SHA-256 hashes are pinned in sources.json. Rebuild reuses the existing single-mesh skin.py packing implementation. Original transformed texture coordinates remain, normal and base-color maps retained, with reduced texture memory and nonmetallic materials. No paid source, no unrelated species stand-in.

## Reproduce on a disposable directory
From the repo root (Python, NumPy, Pillow, ImageMagick):
```
python dev/model-intake/phase7-nonmammal/build_candidates.py /tmp/nonmammal-sources /tmp/nonmammal-build --fetch
python dev/model-intake/phase7-nonmammal/test_candidates.py /tmp/nonmammal-build
python dev/model-intake/phase7-nonmammal/render_review.py /tmp/nonmammal-build
```
The 54 images rendered from actual CPU-skinned geometry include three views of source-preserving bind and three sampled poses each in looped walk and swim/display clips. Every one of 25 frames in each of the four motion clips is sampled for edge stretch and ground bounds. `pose-report.json` records the measured results; numerical bounds are evidence only, not visual approval.

### Observed limitations and release blockers
- Alligator: recognizable broad rounded snout, ridged scutes and distinct source (not the African crocodile). The original curled-tail silhouette uses measured curved bind anchors; animated partial unroll and tail wave are visible from above. Body remains too stocky and walking stride needs authentic foot planting and jaw articulation before professional visual approval.
- Iguana: recognizably different head, green scales, dewlap, crest, stretched toes and long curved tail. A preliminary straightened vertex warp caused visibly torn tail surfaces; replaced with continuous curved bind and weighted segment unroll. A tip weighting cutoff was found and repaired by inspecting overhead poses. Some severe bending/kinking at the tail and the short/amplitude-limited walk cycle still require repair; not accepted.
- Mallard: recognizably drake plumage, bill and webbed feet; distinct head and leg animations. The folded source wings are fused to body and **no flight animation is claimed**. Separate extendable wings, female/juvenile plumage and waterline immersion/foot planting required before use in waterfowl gameplay.
- Black caiman: own distinct elongated dark-textured, narrow-snouted source and separately measured tail/limb anchors; the visible curved tail partially unrolls in swimming. Source foot plant and jaw deformation remain limited and stocky silhouette needs further high-quality review. Not reused alligator or African crocodile.
- Canada goose: distinct long black neck, white cheek patch and large body; head and separate legs rigged. Lightly detailed folded wing source cannot fly, feet need natural planting/paddling and age-specific appearance. No flight claim.
- Wild turkey: own male spread-fan source, distinct head and long red wattles. Added a separately weighted display-fan bone and Display clip instead of unsupported swimming. Source fan cannot naturally fold, feet/wing posture and sex/age variants need more work. No claim of an Osceola subspecies model; use appropriate regional markings later.
- All six still require species-specific persistent phenotype/mass/sex/age/rarity integration, actual level navigation, observation, X-ray/harvest, mobile rendering and screenshots. No release-ready flag or roster registration.

### Artifacts
Can be regenerated from verified inputs and inspected independently. Staged review-only GLBs and generated-byte hashes in manifest.json. Numeric review passed bound checks for all three; three structural Python tests passed including per-asset weight/joint integrity, provenance, animation quaternions and exact loop endpoints.

### Rejected snake source poses
Inspected actual textured GLBs [Burmese python](https://mint.gg/free-3d-models/burmese-python) (SHA-256 918bce7460fcfdd6027db91a85cf625864e80298010fd0e88ee76cbb6eced556) and [anaconda](https://mint.gg/free-3d-models/anaconda) (SHA-256 0172ed7c56afad15e6fc2824d47872e0e67da1d234dbd49fdc01060d54a4a46a). They are deeply coiled, compact static geometries with close/overlapping surfaces. No usable uncoiled centerline or independently moving slithering anatomy has been validated. Do not fake motion with the quadruped rig or treat them as ready candidate assets; A separate [authored continuous serpents candidate](../phase7-serpents/README.md) now stages independently proportioned mesh/texture/rig implementations and review tests; no usage of the rejected coiled binaries.

### Actual browser evidence and gait refinement
Exact prior eight-model head bf49c888 ran the game Three + GLTFLoader GPU browser workflow 51165019202 successfully, 16 actual contact sheets at 844×390 and 568×320. Artifact 17590464277 downloaded and examined. Images confirm true textured meshes and movement, but tall birds were cropped by the narrow vertical camera and serpent heads retain visible stylization. Corrected preview framing to account for landscape aspect and enforce whole-model border checks; snakes use an overhead-oblique whole-body view. Visual release remains rejected.
Reptile walking now uses shared measured 3-D two-link IK with conservative, species-specific body rise, phase-offset stance/swing targets, preserved limb lengths and inverse foot rotation. Initial large-stride IK caused visible/measured deformation (P99 up to 1.831), so it was reduced and the iguana uses an additional shorter stride. All six models subsequently passed numeric bounds; reptile Walk P99 alligator 1.360, iguana 1.517, caiman 1.395 and ground minima ≥0 in Walk. Actual prior GPU evidence used previous binary hashes, not this new revision; independent rerun required. No claim of runtime coordinated root travel or terrain-aware foot plants.

### Candidate individual phenotype adapter
`phenotype.mjs` uses the existing 92-character diploid DNA, inherited body axes, saved identity seed, exact age in months, sex and condition. It deliberately rejects missing/invalid identity rather than rerolling. Fictional-game reference growth and body-size tuning differ by species: adult crocodilians and iguana males usually larger, the two giant snakes females larger, birds have much faster growth curves; both giant snakes receive mass/condition from measured body extents, not antler methods. Candidate paint preserves original texture and uses the saved coat loci and deterministic seed for review-only natural shading, juvenile crocodilian stripes and iguana tint, rare pigmentation. Female/juvenile mallard and turkey meshes and juvenile goose are explicitly withheld: color or scale alone would not give feather anatomy. The geometry measurement adapter checks actual scaled visible mesh extents and computes an estimated review-only mass proportional to measured dimensions; curled projected span is not total body length, no actual harvest mass, rarity or trophy score is invented. Shared canonical runtime integration, life-cycle evidence and calibrated rarity remain pending.

Biological direction (approximate model references, not real-world hunting rules): [NPS American alligator adult dimorphism and juvenile banding](https://www.nps.gov/guis/learn/nature/alligators.htm), [University of Michigan ADW black caiman](https://animaldiversity.org/accounts/Melanosuchus_niger/) and [green iguana](https://animaldiversity.org/accounts/Iguana_iguana/), [Cornell mallard](https://www.allaboutbirds.org/guide/Mallard/id), [Canada goose](https://www.allaboutbirds.org/guide/Canada_Goose/id), [wild turkey](https://www.allaboutbirds.org/guide/Wild_Turkey/id), [USGS Florida python size distribution](https://pubs.usgs.gov/publication/70238463), [University of Michigan ADW green anaconda](https://animaldiversity.org/accounts/Eunectes_murinus/). Game reference averages/age curves are provisional balance anchors, not asserted wildlife records.

Three focused Node tests passed: valid canonical identity and deterministic saved DNA, species-appropriate opposite dimorphism and younger growth scale, geometry-first measurement rejecting a mismatched visible scale and refusing reward labels. The dedicated CI phenotype preview uses the same real Three/GLTFLoader assets and fixed camera framing for adult male/female/juvenile and constructed rare-allele review specimens; unsupported sex/age models are blank with an explicit unavailable label. No forced genotype is an actual encountered animal or actual population frequency.
