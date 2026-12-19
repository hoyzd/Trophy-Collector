# Wildlife overhaul · expansion-v2

**Current cycle** · [Ohio Living Wildlife](OHIO_EVOLUTION.md) tracks approvals,
checkpoints and remaining work. The phases below describe the earlier overhaul.

Resume with git status -sb, git log -6 --oneline and this document.
Inspect uncommitted work first. Target verification to affected paths.
Retain prior test and population results unless relevant code changes.
Keep the branch separate from main and deployment. Baseline c9e50d1 builds
on f627110 (seeded traits) and 61a21b9 (mode isolation). Clean at intake.
The working game has 26 African species, 66 campaign missions and two
wallets. No deer, walking player, height field, weather controller, external
animal rigs or physics library existed at intake.

## Previous milestone · Ohio — Big Buck Farm

The player approved the whitetail study at 8ae06a2 as the minimum
visual standard. Scope now covers a playable Ohio Free Hunt property
only. The master phase table and remaining species work below stay on
the backlog. Do not merge or deploy.

**Playable on expansion-v2.** [Play guide](README.md#ohio--big-buck-farm)
and [live screenshots](docs/ohio/README.md). Use Free Hunt → Ohio · Big
Buck Farm. The skinned renderer is active here and for Ohio trophies.
Follow 5e90561 for population, 2d76d34 for integration and 385e8b9 for
contact and route checks. See the last entries for results and limits.

### Population checkpoint after 8ae06a2

Added src/farm.js and region
7 alongside the unchanged campaign and reserve. Store four plot setups
and camera histories in optional wildlife.farm v1 and one scheduled trip
per Ohio resident. Movement depends on inherited temperament, habitat,
food, simulated daylight and weather. Regional genetics, breeding,
mortality and harvest removal remain shared code. Ground sheds carry
an optional Ohio site so reserve players cannot pick them up elsewhere.
node test/ohio.test.js passed route, reload, retirement, customization
and malformed trip checks. The affected population suite passed including
the new region in the long-run test. The integration is recorded below.

## Earlier checkpoint · visual review in Phase 2

Review the [whitetail plates](docs/whitetail/README.md), [source license
and candidates](dev/buck/README.md) and the chronological log below.
The study began in /dev/buck/ and is now shared with Ohio. The other
species retain their existing rendering architecture. For comparison,
see the [African baseline](docs/wildlife/baseline.png), [procedural field
models](docs/wildlife/field.png) and [reserve models](docs/wildlife/deer.png).

Recovered 13 commits through 338f0d7 and the uncommitted capture set after
the interruption. Inspection, Free Hunt, mobile and 11 Node files passed
in the prior run including the directional contact and notes work. Keep
the existing 100,000-founder and 100-year results. The mission sample
after these changes was 1,891 ms startup, 207.5 ms mean, 250 ms p95,
4.82 FPS and 12.00 MB reported heap. Original sample below. A different
test/rig_benchmark.py orbit sample at 704×396 showed the first skinned
preview at 552 ms mean, 1.81 FPS and 119,696 triangles versus the earlier
procedural study at 160 ms, 6.23 FPS and 9,810 triangles. Initial runs
overlapped other browser work. All are Chromium SwiftShader samples.
The measurements above predate the newer rig and material pass. See
the latest entries below for the changed study. The full skin and
antlers need profiling on devices before rollout.

### Current status by phase

| Phase | Implemented and exercised | Open work |
| --- | --- | --- |
| 1 | Baseline, seeded identity, development lab, legacy restore and optional wildlife state | Continue checking corruption, storage limits and older imports as the schema evolves. |
| 2 | Genetics, measured trophy paths, approved male buck GLB in src/buck, 23 joints, flat-ground walk, look, shader coat and skull socket | Review eyes, ears, fur, proportions and gait on devices. Juveniles still adapt the adult mesh. No new architecture for the other 29 species. |
| 3 | Bounded Free Hunt herds, aging, breeding, migration, scouting notes, harvest removal, seasonal expression and matching sheds | Validate long-term storage in trophy-heavy profiles, relatedness and regional balance over more cohorts. Keep campaign encounters authored. |
| 4 | Procedural field motion, local terrain sampling, social and rut interactions, audio, tracks, grass and breath | More skinned gaits, irregular terrain and obstacle tests, more varied locomotion and convincing social transitions. No dynamic rain or snow system. |
| 5 | Directional local impacts, fictional volumes, deterioration, evidence, spring-assisted collapse and sleep on field models | Ohio handles bone contacts and a constrained fall. Refine the transition into collapse. No independent rigid-body collisions. |
| 6 | Lodge, linked records, names, orbit, photo, measurements and impact overlay on recorded data | Assess boss-specific silhouettes and motion. No historical reconstruction for missing legacy geometry. The standalone study has no shot. The live Ohio Lodge uses real game reports. |
| 7 | Regression results, bounded field effects, compact preview and orbit benchmarks | Device measurements, longer sessions, realistic ecology and visual review. No physical phone tests. |

**Next milestone** is playtesting the complete Ohio loop on physical
mobile devices, including long sessions, large herds, wounded animals
crossing sites and older saves. Keep the other reserves and species
out of scope until Ohio meets the quality and performance goals. The
full master update remains open. No main merge or deployment approved.

## Initial decisions and checklist (historical)

1. Foundation (in progress). Preserve species indices, existing v1 → v2
   restore and both accounts. Add optional versioned wildlife data to v2,
   version new phenotypes, never infer missing legacy measurements. Keep
   reproducible lab and benchmarks outside the Pages artifact.
2. Anatomy / genetics (pending). Use original parametric cross sections,
   joint chains and tapered sweeps. Share physical measurements between
   renderer and scoring. Leave old reports intact.
3. Ecology (pending). Persistent, bounded regional groups in stationary
   Free Hunt. Campaign missions keep their authored quota, guaranteed
   score opportunity, protected species and replay rules. Add a separate
   cervid reserve without changing continent gates. Inheritance, age,
   condition, growth, shedding, collection and migration.
4. Locomotion / behavior (pending). Foot placement, rest, social behavior,
   obstacle steering, seasonal cues, tracks, terrain and sound.
5. Reactions (pending). Local hits, deterioration, trails, grounded collapse.
6. Collection (pending). Inspection, photos, measurements, names, records,
   lifetime stats, legend differentiation and links from results.
7. Verification (pending). Migration, long runs, distribution, visual,
   browser, performance, offline and physical device tests.

The original asset plan changed during visual review. See the current checkpoint.

## Baseline

npm test passed (five files). test/benchmark.py before with the README
localhost server, Playwright Chromium SwiftShader 844×390 DPR 0.5, fixed
mission 1 seeds, 40 frame intervals, gave 1629 ms tap to first frame,
227.5 ms average / 266.7 ms p95, 4.40 FPS and 10.15 MB reported JS heap.
Software rendering and coarse Chromium memory estimates only. Images
are written to /tmp with the argument as prefix, not to the game cache.

## Foundation · after b8f1d3c

Both original Playwright suites passed on the unmodified game, including
v1 copy, boss, offline, purchases, two wallets and field harvest. Added
src/dna.js (23 diploid loci, seeded segregation and mutation), reserve
species definitions and a save-independent dev/ lab using src/studio.js.
Open /dev/ locally. The Pages copy list excludes dev/. npm test passed
including segregation checks. Next integrate expression, geometry and
the shared viewer. Lab UI and mutation frequencies still need exercising.

## Anatomy and expression · after 23e598b

src/profiles.js, anatomy.js, trophy.js, models.js and genetics.js add
30 profiles, lofted bodies, joint chains, coat detail, 4 antler growth
patterns, spirals, bosses, tusks, ossicones, seeded season and condition,
and a game score using sampled path lengths, spread, summed base girth
and side imbalance. Unarmed animals use weight and mane where applicable.
Old unversioned phenotypes retain the old builder. Freeze v2 algorithms
or branch by version on future geometry changes. No external assets.

Seven Node files passed. Reviewed side and oblique SwiftShader sheets,
fixed distorted withers and buried roots, repeated capture. Stylized
transitions remain visible, especially mane tufts, legs and ears. Forks
intersect tapered bases rather than having welded topology. Rare palm,
cactus and damage need further visual tuning. Next connect the live
population, strengthen save validation and add shed discovery.

## Population · after 7df0829

src/population.js, sheds.js, reserve.js and the existing game, Free Hunt,
HUD, supply and world modules now support a separate Cervid Reserve and
regional residents. Optional freeHunt.wildlife v1 starts on deployment.
One active Free Hunt month = 30 seconds. Discovered herds advance together.
Herd size capped at nine per species per region. Harvest removes by ID.
Migrations restore depleted groups. Annual breeding excludes immediate
relatives. Hard racks create bounded (32, five months) field sheds.
Collect through 8×. No new North American campaign missions or gate changes.
Profiles retain trophy.v2 and preserve the original v1 slot.

Eight Node suites passed including 100 years, depletion, JSON reload and
exact matching sheds. Fixed negative zero in home coordinates. node
dev/survey.mjs (100,000 founders) reported 68 Legendary, 43 albino,
164 leucistic, 286 piebald, 124 melanistic, 2 combined Legendary and
unusual coats. 494 of 13,332 antlered non-typical/cactus. 100-year sample
134,619 wildlife bytes before collections. Small isolated groups showed
coat drift (20 albino in 3,755 sampled births). Tune migration, review
prepared encounter odds, verify reserve UI. Active visitors retain their
arrival snapshot until leaving. Campaign remains mission-based.

## Movement and reactions · after ac11c21

src/motion.js, tracks.js, hunt.js, world.js, audio.js, game.js, free.js,
dev/lab.js. Two-bone leg placement, blended postures, ear/head/tail,
sloped reserve floor, local steering, rut posture, water contact, pooled
tracks, distance sound, joint-local impacts, wound state, slowed flight,
limited deterioration and constrained collapse. Motion test passed for
all 30 species, including contact at root elevation on a test slope and
sleep. This is not a rigid-body ragdoll. Test full-foot contacts and
fallen antler clipping on more slopes. No full sensory AI, tree rubbing,
predator hunts, vegetation response, cold breath or weather system.
Campaign and offline smoke tests to be repeated after the lodge.

## Inspection · after 5f880bf

Added src/examine.js and records.js, extended studio, app, save checks,
offline manifest and style. Trophy Lodge combines campaign and Free Hunt
reports and sheds with linked bests, dated improvements, totals, filters,
individual measurements, impact analysis, naming, orbit and clean PNG.
Original reports without genes remain text-only. Coat rarity ordering is
a game heuristic. No historical dates or traits are assigned to old data.

Original Chromium suites passed after motion changes. test/inspection.py
exercised Lodge, save, photo, reserve and lab isolation. Visual review
caught an overlay redraw omission. Fixed and rerunning. Records and
malformed import checks passed. Next compare render cost, reduce resource
churn, visually review and rerun the regression suites.

## Optimization and follow-up · after 212214e

Capped texture cache at 20 coats, reduced texture strokes, added distance
index buffers (same rack paths), batched static shed parts, cached shed
centers, avoided unnecessary effort scoring and reduce high DPR after
sustained slow frames. Updated visitor expressions monthly except after
contact to preserve impact references. Binocular IDs populate regional
field notes. Adjusted genetic exchange via unrelated visiting sires.
Same 100-year survey now sampled 4,000 newborns including 2 albinos,
with 135,988 simulated wildlife bytes. This is one deterministic cohort,
not validation of real-world rates. Ten Node suites passed before the
latest field notes and migration adjustments. Browser inspection,
including an actual shed collected through 8×, passed. Visually confirmed
the internal overlay. Rerun all tests after final integration.

## Social and field detail · after f91acd3

Free Hunt now has short reactive trots near predators, herd following,
paired rut displays and tree rubbing near suitable trunks. Added local
grass deflection, terrain particle and cold breath pooling, varied calls
and trunk/rock occlusion checks. This supersedes the earlier no-rubbing
and no-vegetation notes. These are lightweight interactions, not full
predator or weather simulations. Node tests passed after the changes.
Before these additions the 40-interval mission 1 sample was 217.1 ms
average, 250 ms p95, 4.61 FPS, 10.93 MB JS and 1699 ms start.

## Verification and visual review gate · after c8dcb3b

Ten Node files passed including a pinned formation snapshot. Chromium
mobile.py, free.py and inspection.py passed including offline, pinch,
photography and an optics pickup. Latest repeat of the baseline sample
gave 2000 ms start, 222.5 ms average, 383.3 ms p95, 4.49 FPS and 12.09
MB reported JS. Tail latency needs further work and device tests.

**Phase 2 reopened by visual review.** Existing procedural meshes fail
the requested realism standard. Keep them for continuity. Investigate
licensed GLB, whitetail skinning, independent skull sockets, heavier bone
and eight reproducible views before considering any other species.
Do not treat the topology, tests or these performance numbers as visual
sign-off. External assets now under consideration, subject to attribution.

## Asset investigation · after 9814917

Selected a CC BY 4.0 deer study. See dev/buck/README.md for candidates,
provenance, licensing, changes and reproducible build. Converted material
extensions and authored and exported a weighted 19-joint skeleton with
a separate antler attachment. Blender reported 2 skinned meshes. This
is a development-only evaluation. Pending deformation tests, new antler
surface, visual review and side-by-side evidence. No rollout decision.

## Rack revision 3 and whitetail proof · after 79acb6a

Added new whitetail-only path generation with a low sweeping basket,
hooked beam tips, re-spaced curved tines and longer brows. New phenotypes
carry rack=3. Missing revision preserves the pinned v2 paths and scores.
src/bone.js generates an implicit surface per side with tapered volumes,
smooth branch unions, axial grooves, pearling and progressive wear.
The Lodge uses a smaller grid. Field LOD and shed placement use the
same centre lines and radii in lightweight sweeps. Other species retain
their existing generator. The inspector supports an injected body and
camera presets. The lab loads the GLB locally with animated bones, UV
maps, genetic morphs, pigment patterns, fur detail and eye reflections.

Rebuilt from 6.9 to 3.1 MiB. Initial test/whitetail.py pass at 1250×880
exercised six studio angles, the 16 m scene, harvest UI, previous renderer,
piebald and cast season. Skeleton and socket checks passed. Reviewed
the imagery, fixed earlier rear framing, rigid-looking legs, eye glints,
muzzle and visible branch overlaps. Current images still show simplified
hooves, face, fur edges and tail, and a generic buck silhouette. No
visual sign-off. Verify the shared lower-memory rack code in the actual
Lodge, repeat capture, mobile and regression tests. Keep GLB outside
the normal build pending review.

## Reaction follow-up · after b72c846

Saved interior hit points now follow the original mesh. src/impact.js
defines the fictional torso volumes for analysis and play. Direct rack
contact alerts without causing health loss. Injured residents save on
contact. Added angular spring links with short integration steps, grade
and impact bias, moving support plane and a final terrain clearance test
over visible geometry. Test/motion checks all 30 species, root rotation,
sloped clearance, socket retention, sleep and different directions at the
same contact. Passed locally. Separate physical bodies, joint collisions
with rocks, and whole-limb terrain solving remain open. Rerun gameplay
suites after the changes.

The preceding Chromium run passed mobile, free, inspection and all 11
proof captures. Renders repeated byte-for-byte after extracting the
shared rack renderer. Node tests and the 100k/100-year survey passed.

## Scouting · after 58126bc

Record what optics revealed, including a resident's first and last two
sightings. The player can compare age and visible traits while scouting
in Free Hunt. Use the same description as the equipped binoculars.
New optional observations on resident records validate on import.
Added Free Hunt per-species best notification across both collections.
Node tests passed including bounded observations, old reports and
malformed logs. The active hunting renderer remains procedural.

## Resumed whitetail optimization · after 02ed0fb

The interrupted orbit run had finished. Retained that baseline and
changed only the study. The fixed key shadow is reused during orbit
and invalidated by pose changes. At small sizes and in the field the
renderer uses the existing lower-budget fused mesh and a 768-pixel
shadow map. Append &full to force detail. The score and centerlines
are unchanged. No new game dependencies or save schema.

Ran only the affected skinned orbit variant at 704×396 on SwiftShader.
24 frame intervals yielded 161.1 ms mean, 183.4 ms p95, 6.21 FPS,
2,484 ms ready, 38.0 MB reported heap, six calls and 53,744 triangles.
The initial high-detail study used 552.1 ms mean, 1,283 ms p95,
8,062 ms ready, 104.7 MB reported heap and 119,696 triangles. The
original run shared the machine with other work. Results are indicative,
and the GLB still needs mobile hardware profiling. Next isolate controls
from app styles and address the leg chains and contact in the rig.

## Whitetail leg rig · after 26272c9

Rebuilt the credited GLB from its pinned source with four additional
joints for a total of 23. Adjusted belly and brow weights. Added
dev/buck/stride.js with fore and hind chain solvers and a four-beat
in-place walk. Inspected three poses. The first stance bent the carpus
too far and the belly followed the leg. Adjusted both and checked again.
A 40-step sample of the four skinned hooves had no planted vertical gaps
over 3 mm on the flat floor. Initial diagnostic used reversed left/right
phase labels, corrected using the GLB +Z right axis. Integrated gap,
slide and lift checks into test/whitetail.py for the next capture pass.
The rig is for the isolated study. Field animation retargeting is open.

## Surface detail and controls · after 2d396b7

Reshaped the eyelid, ear, muzzle, jaw, neck, withers, stifle and hoof
cleft in dev/buck/model.js. Added eye highlights, mouth and nose pigment,
hooves, fur breakup and local roughness in coat.js. Study controls now
sit outside the canvas. Traits, season and camera presets survive in a
shareable URL. Look and walk blend and Pause holds the skeleton.
No changes to the live game or data formats.

Focused Chromium run of test/whitetail.py with --skip-legacy passed.
Captured the eight review angles plus forced piebald and shed season.
On a 40-sample level stride the maximum planted gap was 0.38 mm
(rounded up), maximum horizontal drift per planted step was below
0.001 mm after compensating for virtual travel. Swing clearance was
55–65 mm. These are local model coordinates on a flat plane. Measured
one vertex per foot for drift and the lowest hoof vertex for ground
contact. Socket tracking, deformation, harvest measurements, editing
the isolated name and zero localStorage writes passed. The new
test/buck_controls.py passed at 390×844 and 844×390 in Chromium touch
emulation, including camera switch, walk, pause, accessible credit and
a seeded trait change. No device testing. Next review surface continuity
on the rack and refresh the gallery. Keep the original before image.

## Close-up surfaces · after 84bcded

dev/buck/antler.js smooths shading across welded tines and adds skull-space
grain, darker bases, irregular pearling, pores and polished hard tips.
dev/buck/guard.js samples the shaped skin and interpolates UVs and joint
weights for a single draw of tapered guard hairs. Limited to 18,000
tufts in the detailed study. No individual hair simulation. The compact
preview uses the painted coat with shader detail. No changes to saved
curves, scores, active models or storage. Both additions stay in dev/.

The initial fur pass had 178,604 triangles. After reducing density,
the default high-detail view has 14,688 tufts and 149,072 total
triangles. Focused Chromium proof passed, including new finite normals,
shared skeleton, normalized weights, tuft cap, absence in the field
and pointwise agreement of the measured paths with the viewer markers.
Visually reviewed all eight images, forced piebald and shed season.
The compact field and full harvest contexts differ in their detail.
The new full-detail orbit at 704×396, 24 intervals, measured 3,084 ms
ready, 262.5 ms average, 316.5 ms p95, 3.81 FPS, seven draws, 125.7 MB
reported JS heap in SwiftShader. Address intermediate allocation in
hair creation. Keep this level off small canvases by default.

## Preview allocation · after c92cf45

Changed dev/buck/guard.js to write once into bounded typed arrays,
with subarray views limited to the actual vertex count. The maximum is
54,000 vertices. Compared the default 1250×880 three-quarter PNG
byte-for-byte against the previous pass. Identical. Ran only the
changed full-detail benchmark via python3 test/rig_benchmark.py full.
Reported heap was 105.8 MB, down from 125.7 MB, and ready time was
2,453 ms. Mean 272.9 ms, p95 316.6 ms, 3.66 FPS, 149,072 triangles and
seven draws. No frame rate improvement observed from the buffer change.
These are single software-rendered samples with GC variability, without
physical device or GPU memory measurements. Keep the detailed study
separate. No reason to repeat unchanged game or population tests.

## Visual checkpoint · after ce7fdb6

Updated docs/whitetail/ with the eight requested captures and two
seasonal or genetic comparisons. Retained the previous procedural
before.png. The original skinned plates are recoverable at 02ed0fb.
Key references for the resumed work are 26272c9 (compact study),
2d396b7 (GLB and gait), 84bcded (face, coat and controls), c92cf45
(guard coat and antler finish), and ce7fdb6 (bounded buffers).

Review the gallery before further species work. Prefer a marked-up
side, face or rack image and the URL with the same seed to reproduce
an issue. In the meantime, preserve the separate GLB adapter and
versioned trophy paths. No game profile migration was needed in the
resumed rendering pass.

## Ohio hunt integration · after 5e90561

Moved the licensed model adapter into src/buck so the real Free Hunt and
Lodge can share it with the existing development study. Cloned the bones,
geometry and materials per deer from one parsed GLB, sharing textures.
The map and four lazily built local scenes use src/property.js, farm.svg,
ohioWorld.js and style.css. Site equipment is provided by the property
at no charge. Blinds and stands change viewpoint, food affects travel and
cameras retain nine sightings. The Free Hunt rifle and optional owned
rangefinder remain selectable. Other regions keep their existing kits.
The hunt ray intersects animated triangles, attaches contacts to the
dominant bone and uses the existing directional torso volumes. Tracks
use separate site pools. The flat lanes use the approved hoof rig.
Added on-demand close inspection for Ohio harvests and updated the
offline manifest and license notice.

First 844×390 touch-emulation pass in Chromium switched all sites and
returned in 1.42–1.65 seconds per transition, measured from tapping Go
here until the curtain was removed. Reload and equipment persisted.
The affected full Node run passed 12 files. The browser harvest test
verified removal, payment, optical identification, Lodge, impacts,
measurements and offline reload. The known specimen scored 130 instead
of 133. Reproduced a negative first-frame interval crossing the initial
month boundary and recomputing nutrition. Clamped the clock and added
score and spread assertions. Retest this path before marking it done.

## Ohio contact, route and save checks · after 2d76d34

The rerun kept the approved specimen's original 133 points and 60.3 cm
spread. A recorded simulated lung hit paid 283 Free Hunt credits once.
The deer was removed. The skinned Lodge view, overlay, measurement list
and offline reload passed. The second browser test (test/ohio_map.py)
used all five items, traversed all sites and compared seeds, DNA and
birth months after every transition. The last settings and wildlife
survived reload. Observed 1.48–1.59 s including automation overhead
with software Chromium at 844×390 in landscape touch emulation.

Extended routes beyond the central view, varied lanes and stop points
and targeted the corn where installed. Fixed a large rack dipping
7 cm into the floor by testing the actual animated rack surface and
limiting neck rotation. test/ohio_pose.py sampled 22 poses for each of
a mature male, female, juvenile and non-typical. Lowest point in the
four sequences was 0.19–0.39 mm above the level floor. All settled
at ground level after collapse. Ohio reports now validate the species,
site and genetic version. Population and Ohio Node checks passed.

Initial Ohio field sample on SwiftShader, 844×390 DPR 1, measured
254.2 ms mean, 300 ms p95 and 3.93 FPS over 16 frame intervals, with
31.9 MB reported JS heap. Early desktop campaign samples used DPR 0.5
and a different scene. These are not a hardware or mobile comparison.
Next check regressions, handle sustained low frame rates and document
the limits. Main remains untouched.


## Ohio field performance and handoff · after 385e8b9

The affected browser regressions passed. test/mobile.py covered campaign
harvest and save, migration with the v1 slot retained, purchases, boss
launch, controls, legendary completion and offline reload. test/free.py
covered supply compatibility, a deployment, the two wallets, encounter
and reload. test/inspection.py covered Lodge, impact, naming, PNG,
collection of a field shed through 8×, reserve and lab save isolation.
A focused check confirmed the development viewer loads the relocated
full-detail GLB, retains 23 bones and 133 points, and leaves storage empty.

Enabled frustum culling against conservative skinned bounds. After
sustained slow frames in Ohio, the unscoped raster drops to 0.76 of
CSS width while the HUD and geometry remain unchanged. Optics restore
1 pixel per CSS pixel when available. In test/ohio_map.py --profile the
844×390 Chromium SwiftShader sample after warmup used 641 raster pixels
across, 226.0 ms average, 283.3 ms p95, 4.42 FPS and 31.5 MB JS heap.
The scope returned to 844 pixels across. The earlier full-width sample
included initial frames. Small samples, different warmup, no hardware
measurements. Actual mobile stability is unverified.

### Limits and follow-up

- Four stationary windows onto one simulated property. Travel between
  lanes is abstract. Time advances during active hunting and pauses on
  the map and outside hunts. The 06–18 daylight cycle and Clear, Mist
  and Cloudy conditions are accelerated. There is no continuous walking
  map, nocturnal play or precipitation simulation.
- Supplies here are fixtures. Corn and feeder availability is toggled.
  Cameras keep visit histories with IDs, sex and elapsed time. They do
  not save photographs. Review food balance and camera usefulness.
- Terrain is flat along shooting lanes. Deer use a skinned gait, blended
  grazing, accelerated flight, directional wounds and articulated falls.
  Improve running, obstacle avoidance and anatomy for does and fawns.
  The original buck mesh is adapted for both. Validate low-end devices,
  optical views and long sessions before increasing herd size or detail.
- In-session blood, tracks, wounds and bodies are transient. Health,
  DNA, age, trips, sightings, equipment, harvests, impacts in reports
  and sheds are saved. Older game builds do not know Ohio. Keep backup
  exports before testing different builds. No account or campaign reset.
- Continue the master work on additional species models, physical
  variation, advanced AI, environments, injury and joint physics,
  developer previews, progression and performance from the phase table
  when Ohio testing permits. Do not restart the completed systems.
