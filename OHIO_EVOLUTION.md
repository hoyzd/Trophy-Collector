> Historical checkpoint. [V4 handoff](V4_HANDOFF.md) and [V4 roadmap](V4_MASTER_ROADMAP.md) supersede the priorities and campaign structure below.

# Ohio Living Wildlife · development log

**Current handoff** — Read [V3.md](V3.md) first for the worldwide campaigns, board standard, release and next playable milestones.

**Ongoing studio directive supersedes the Ohio pilot scope.** Historical phase approval
gates below are superseded. Read the latest entry for the next task.
Work on `expansion-v2`. The Ohio pilot shipped as `dac80be` on main, corresponding
to `db35e2f` on this branch. Phase 1 code and tests are in `a7273e5`.
Use the latest entry for subsequent milestones.

## Scope and handoff

Build on the playable Big Buck Farm in Free Hunt. Use its shared hunting systems for new standard regions. Preserve campaign, other reserves, equipment,
balances, unlocks, trophy history and saves. Retain the approved whitetail
and the existing genetics, scoring and persistence systems. Use configurable
profiles where a system can serve other species later.

On resume, run `git status -sb` and `git log -6 --oneline`, inspect local
changes and read this file. Avoid overlapping sessions. Work in stable
increments, test affected paths and playtest where possible. Fix regressions,
checkpoint on expansion-v2, update this log and continue while resources
permit. Stop on unresolved critical issues. Conserve included usage. Never
authorize credit purchases, auto-reload, paid services or monetization.
Do not assume an allowance reset or schedule fixed-interval retries.
The current directive authorizes tested releases through the existing
main merge and GitHub Pages workflow. Verify the deployed revision.

New species, regions and gameplay-earned permits are in scope. Keep paid
assets, Blender, monetization and engine replacement out of scope.
[Earlier expansion](ROADMAP.md) and [wildlife history](WILDLIFE.md) retain
the wider backlog, prior measurements, completed simulations and asset work.

## Roadmap

| Phase | Intended outcome | Complexity | Status |
| --- | --- | --- | --- |
| 1 | Quick menu polish, compatibility audit and development log | Very low | Complete |
| 2 | Starter, Intermediate, Advanced and Endgame equipment tiers. Balance cash and XP against hunts, milestones and trophy quality. Show next unlocks, prices and comparisons. Preserve both wallets and all owned gear. | Low | Complete |
| 3 | Full menu, Ohio map, shop, inventory, progression and HUD presentation. Organize harvest details, rewards and interactive Lodge inspection around the animal. Show only functional controls. | Low–moderate | Complete |
| 3B | Mobile interface refinement, illustrated destinations and equipment feedback | Low–moderate | Complete |
| 4 | Small licensed, optimized GLB and material sample for deer, vegetation, terrain, equipment and firearms. Reuse loaders, preserve fallbacks and document redistribution rights. | Moderate | Complete · sample |
| 5 | Improve Ohio firearm models, handling, optics, feedback, shared animations and sound. Keep equipment ownership and tier benefits. | Moderate | Complete · audio deferred by owner |
| 6 | Expand four connected Ohio views toward 200–300 acres of apparent scale and varied 25–350+ yard encounters. Add relief, cover, habitat, lighting, ambient sound and an accurate map. Keep travel fast. | Moderate–high | Complete |
| 7 | Make optics, stands, blinds, tripods, rangefinding, food and attractants useful. Expose feeding, cover, bedding and water to wildlife. | Moderate–high | Complete |
| 8 | Profile a shared herd of 40–60 persistent deer. Scale background movement and replenishment, protect individual identity, inheritance, coats, procedural racks and geometry-based scoring. | High | Complete |
| 9 | Blend skeletal movement and terrain contact. Improve fictional impact reactions, persistent injuries, tracking, varied falls and accurate reports using lightweight physics. | High | Complete · animated falls, rest in cover abstract |
| 10 | Autonomous needs, social groups, habitat selection, senses, memory and hunting pressure. Integrate and profile mobile rendering and simulation toward 30 FPS. Regress gameplay, other modes and old saves. Split by approval if needed. | Very high | 10A–E tested · physical device validation remains |

## Phase 1 audit

Paths in this table are relative to `src/`. These are existing systems to reuse.

| System | Working foundation | Compatibility and unfinished work |
| --- | --- | --- |
| Campaign and saves | `game.js`, `app.js`, `progression.js` handle 66 missions, gates, validated restore and export. A first v2 load can copy `trophy.v1` into `trophy.v2`. | Keep the v1 source, unreadable-save protection, stored IDs and existing report values. Test imports on isolated origins. |
| Economy | `game.js` holds five rifles, pricing, upgrades and campaign settlement. `free.js` handles Free Hunt rewards. `inventory.js` and `supplies.js` handle stock, XP gates, compatibility and consumption. | Campaign and Free Hunt have separate wallets and gear. Stock validation checks the exact set of keys. New items need compatible restore defaults. Rifle and species indices are persisted. |
| Firearms and feedback | `models.js`, `hunt.js`, `audio.js`, `impact.js` and `tracks.js` already handle previews, aiming, scopes, reloading, hits, sound and pooled evidence. | Keep the touch and keyboard paths, stored impact data and hit tests in agreement with future visuals. In-field tracks and bodies are transient. |
| Genetics and Lodge | `dna.js` has 23 paired loci. `genetics.js`, `trophy.js` and `bone.js` express traits and measure the rack. `records.js`, `examine.js` and `studio.js` support records, orbit, naming, measurements, impact review and photos. | Preserve allele order, seeds, saved generation versions, metric data and original scores. Convert to pounds and inches for display only. |
| Wildlife | `population.js` and `farm.js` share six initial Ohio whitetails across four sites. Births, inheritance, aging, seasonal sheds, retirement and weighted travel already exist. | The current cap is nine per species group. One simulated month takes 30 active seconds. The map pauses time. Revisit scheduling, validation and visible deer budgets together before raising the cap. |
| Rendering and terrain | `buck/model.js` caches the [licensed GLB](src/buck/CREDITS.md) and clones independent rigs. `buck/field.js` handles poses and contacts. `property.js`, `farm.svg`, `ohioWorld.js` and `farm.js` connect the map, fixtures, instanced scenery, light and routes. | Four stationary views use abstract travel and level lanes. Young deer and does share the buck base. Preserve separate procedural crowns. Future terrain changes must coordinate feet, impacts, scenery and sightlines. |
| Delivery | Static ES modules, bundled Three.js and font, explicit `sw.js` cache, separate `dev/` viewers and Node and Playwright tests. | Change cache versions with runtime changes. Keep previews and tests out of Pages. The workflow publishes on main pushes or manual dispatch. |

## Phase 1 checkpoint

[Camp screenshot](docs/ohio/phase1-camp.jpg) · [Free Hunt screenshot](docs/ohio/phase1-free-hunt.jpg)
from Chromium at 844 × 390. These files are documentation only.

- `style.css` reuses Barlow, existing scenery and icons with charcoal,
  forest green, warm tan and brass. The two game modes are distinct.
  Filter spacing, card button contrast, compact navigation, safe-area
  padding, focus rings and press feedback changed. Menu and dialog
  animations respect reduced motion.
- `src/app.js` shares active navigation markup across modes and names
  the settings icon for assistive technology. Existing actions are intact.
  `index.html` and `manifest.webmanifest` share the shell color.
  `sw.js` advances the cache from `trophy-v2-ohio5` to `trophy-v2-ohio6`.
- No new game assets, dependencies, save migration, economy, rendering,
  wildlife or hunting changes. CSS grew from 18,553 to 20,614 bytes
  uncompressed. The offline list remains at 50 entries. The configured
  menu transition is 180 ms, previously 300 ms. No FPS claim.

### Verification

Served the checkout with the [local server](README.md#run). These checks
passed using disposable Chromium profiles with touch emulation and software
WebGL where needed. Run each Python script from the repository root.

| Check | Result |
| --- | --- |
| `python test/menus.py` (new) | Navigation, current tab, settings focus, reduced motion, four Ohio map controls, horizontal fit and 44 px minimum camp, settings and nav targets at 320×568, 390×844, 568×320, 844×390 and 1366×768. Also compared camp and Free Hunt screenshots visually. |
| `python test/mobile.py` | Campaign hunt, save and reload, v1 copy, purchases, scope, touch stick, boss completion, pause and offline reload. |
| `python test/free.py` | Separate balances, purchases, compatible gear, consumables, deployment, wildlife arrival, harvest and inventory persistence. |
| `python test/ohio.py` | Seeded whitetail, optics, scoped harvest, 133 points, 283 CR, removal, impact and imperial measurements, saved trophy after offline reload. |
| Local offline update | Loaded a copy of the previous release, selected Travel corridor and toggled its camera. After worker installation, closed the old client and waited for activation. Only the new 50-file cache remained. The updated UI opened offline and the serialized save matched byte for byte. The first probe checked before activation and was corrected to wait for the transition. |
| Static checks | Node syntax checks for the app and service worker, manifest JSON parse and Git whitespace check. |

For the baseline check, the previously approved release at `c201bbe`
loaded all four locations, retained the six distinct genomes
through travel and reload, and passed the seeded harvest and inspection
test. Phase 1 remains on the development branch.

No critical regressions found. Physical iPhone, Safari safe areas, device
performance and prolonged play remain unverified. The gameplay simulation
was unchanged and long-running population tests were not repeated.

## Phase 2 checkpoint · 424c415

- [Equipment ladder](README.md#equipment-progression) covers five rifles in
  four tiers. Existing XP plus CR gates new purchases in each wallet.
  Players can save for a later rifle. Owned rifles always remain usable
  and upgradable. Gear indices, stored balances, scores, prior rewards and
  the save format stay unchanged.
- `src/game.js`, `free.js`, `inventory.js` and `hunt.js` adjust prices,
  improve campaign boss pay and Free Hunt trophy premiums, and add quality
  XP in both modes. Free Hunt receipts show earned XP. The binocular
  estimate uses the same premium as settlement.
- `src/app.js` shows tiers, remaining CR and XP, purchase readiness,
  equipped comparisons and upgrade previews. Cache bumped to ohio7.
  No new assets, dependencies, simulation loops or release.
- Six targeted Node suites passed (economy, game, expansion, free,
  genetics, ohio). Added boundary, independent wallet, legacy ownership,
  saved reward and trophy quality tests. Chromium touch emulation passed
  at 399/400 XP, including comparison, purchase, optics, inventory and
  reload. The Free Hunt browser test also passed with an extra XP receipt
  check. Syntax and whitespace checks passed.
- The 26,000-animal African sample returned 208 CR median for a lung hit.
  A separate check of 200 seeded Ohio starting herds (1,200 deer) returned
  163 CR median. At that rate, survey binoculars take two harvests, a
  starter stat upgrade three, Savanna Hunter ten and Congo Sovereign 62,
  assuming no other spending. These are individual affordability estimates,
  not timed playthroughs. Long-session pacing, physical iPhone performance
  and Safari remain unverified. No critical regressions observed.

## Phase 3 checkpoint · 1ab99b9

[Review screenshots](docs/phase3/README.md) from disposable Chromium
profiles. No deployment, new game assets, libraries or model changes.

- `src/app.js`, `src/property.js` and `style.css` separate hunting modes
  from camp utilities, expose campaign progress, feature the Ohio map,
  group setup controls, show XP and wallet meters, organize stock and
  highlight rifle unlocks at campaign completion.
- `src/hunt.js` keeps weapon information out of optics. Review a Free
  Hunt receipt or use Pause for the latest harvest. The original pause
  state returns on close. Campaign opens the top trophy before the full
  results list.
- `src/examine.js` and `src/studio.js` share one on-demand viewer for
  harvests and Lodge. Added a gradient backdrop, score and rarity banner,
  record and reward feedback, grouped measurements and shot details,
  sticky close control and a reduced-motion-aware exceptional award.
- `src/game.js`, `src/free.js` and the campaign result handler retain
  optional weapon and Free Hunt XP information on new records. Existing
  saves need no migration. Unknown past fields stay absent. Campaign
  XP is shown as a hunt total. Cache version ohio8, unchanged file list.
- Passed targeted Node suites for game, Free Hunt, economy, expansion,
  Ohio and records. Chromium tests menus, mobile, free, ohio and inspection
  passed, including two review entry points, campaign and boss hunts,
  dual wallets, v1 copy, offline reload, naming, PNG, measures, impact,
  shed pickup and developer isolation. Corrected the score check to read
  underlying text independent of uppercase styling. The Ohio fixture
  earned 431 CR and 130 XP for 133 points.
- Checked five viewport sizes from 320×568 to 1366×768, compared captures
  and exercised all four Ohio markers. Fixed duplicate compass art and
  weapon text over binoculars. No critical regression observed. Small
  screens scroll for details. Physical iPhone, Safari and sustained
  frame rates remain unverified. The paused field stays in memory during
  live inspection, which warrants future device profiling.

## Phase 3B checkpoint · 9d74e02

[Phone captures](docs/phase3b/README.md) · [Prior Phase 3 gallery](docs/phase3/README.md)

- Studied the [Deer Hunter Classic Android listing screenshots](https://ws75.aptoide.com/api/7/app/get/package_name=com.glu.deerhunt2)
  for wildlife-led selection, angled framing and edge controls. All game
  artwork comes from Trophy Collector. No third-party screenshot assets.
- Camp now leads with the game title, chapter and paired hunt actions.
  Free Hunt offers a swipeable eight-region strip, keeps the region
  dropdown and puts deployment near loadout selection. Each scene in
  `src/destinations.jpg` was rendered from the existing game models and
  scenery. [Buck attribution](src/buck/CREDITS.md). The single 139,937-byte
  sheet is cached in ohio9. No live 3D rendering needed for region cards.
- The Armory uses a fitted orthographic preview and segmented stat
  comparisons. Green indicates an increase and red a loss. Added original
  equipment icons, retained shop scroll after purchase, and made feedback
  reflect the resulting stat or quantity. Adjusted HUD ammo, fire feedback
  and the animated credit and XP breakdown. No reward, save or rule changes.
- Five Node suites passed (game, expansion, free, ohio and records).
  Chromium touch checks passed at five sizes, including all eight region
  selections at 844 × 390. Free Hunt purchase, deployment, harvest review
  and resume passed. Separate checks covered XP gates, comparisons before
  and after buying, upgrades, rifle rotation, wallet separation, reloading
  and offline access to the image sheet. Inspected the gallery locally.
- No critical regression observed. Preview scenes illustrate representative
  species, not current sightings. Physical iPhone, Safari and sustained FPS
  are unverified. No new dependency, production change or Phase 4 work.

**Next, only after approval** — Phase 4, moderate complexity. Verify
redistribution and modification rights for a small free 3D sample, keep
an attribution manifest and reuse existing loaders with tested fallbacks.

## Phase 4 · external asset integration · c67584d

**Asset-first rule for subsequent phases.** Search free, reusable art before
modeling complex wildlife, firearms, optics, vegetation, stones, equipment,
blinds, stands, feeders or buildings. Verify download, modification and
in-game redistribution rights. Prefer textured, rigged, animated glTF where
appropriate. Keep dynamic antlers, genetic variation and terrain. No Blender,
paid service or manual player setup.

- [Manifest](src/assets/README.md) and [comparison gallery](docs/phase4/README.md).
  Poly Haven provided nine verified CC0 sources. Reviewed Sketchfab results
  for deer, rifles, blinds, stands, feeders and barns. Some had unsuitable
  detail or terms and no verified Sketchfab download was acquired. Reviewed
  ambientCG licensing, Vinish and Paprika3D catalogs. No substantial compatible
  improvement to the approved deer was established. Retain Little Buck 2.0,
  existing fixtures and structures. Equipment and building coverage remains limited.
- src/assets.js shares the vendored GLTFLoader, cached templates and material
  batches. src/app.js prepares scenery alongside the deer. src/ohioWorld.js
  instances six static GLBs, textured tree cards and ground detail across the
  four sites. A two-second selection window retains available art per hunt,
  with existing scenery for missing replacements. A failed download can retry.
  sw.js caches optional files independently of the required app shell.
- src/hunt.js uses a scoped imported rifle in the unsuppressed Frontier Scout
  Armory preview only. Original first-person and suppressed variants remain.
  No gameplay data, economy, progression, genetics or save schema changes.
- Validation on temporary local Chromium profiles with SwiftShader. npm test
  passed all 12 existing test files. The new test/assets.test.js passed
  separately (GLB structure, embedded resources and budgets). test/assets.py
  passed offline loading, blocked requests then retry, template reuse, 8,640
  blocker comparisons per run and preview switching. test/ohio_map.py passed
  gear, four sites, unchanged deer identities and resume. test/ohio.py passed
  optics, shooting, 133-point harvest, credit, removal, inspection, impact,
  measurements and offline persistence. Reviewed field, creek, feeding area,
  corridor, scope and Armory captures. No physical phone test.
- Pack weighs 1,338,024 bytes including the 628,492-byte rifle. Isolated
  844×390 scenery sample, 10 frame intervals per site after warmup, same
  seed and view with fallback versus imported assets. Setup 163 → 260 ms.
  Field, creek, feeding area and trail respectively averaged 152 → 142,
  175 → 212, 181 → 196 and 183 → 191 ms. Draw calls rose from 5–7 to
  7–11, submitted triangles fell from 56–83k to 38–57k. Short software
  rendering samples include scheduling delays and do not fence GPU completion.
  In the full touch test the field averaged 257 ms (3.9 FPS, 41.7 MB JS heap)
  and location changes took 1.28–1.51 s. Mobile frame-rate target unverified.
  Watch foliage overdraw, especially in the creek. Tree cards suit stationary
  views and may repeat or appear flat under optics. Check parallax and trunk
  alignment before enabling other camera positions.

**Stop.** Phase 5 requires separate approval. Moderate complexity. Start with
licensed Ohio first-person firearm candidates and reusable handling, optics,
animation and audio. Preserve the existing tier and attachment behavior.

## Phase 5 · firearm presentation · 44ef1da

- Reused the [licensed Poly Haven rifle and scope](src/assets/README.md)
  after reviewing the existing Poly Haven and Sketchfab candidates.
  Repacked the original named moving parts, with three additional verified
  texture maps. One 793,972-byte rifle GLB (+165,480 bytes) covers all five
  profiles. All optional art still fits the 1.5 MiB test budget.
- src/firearm.js owns visual profiles, material clones, separate parts,
  lighting, flash and bolt/trigger poses. src/hunt.js mounts the rig in Ohio,
  driven by existing cooldown, reload and optic state. Retains original model
  fallback and other reserves' field rigs. Armory supports tilt, rotation and
  tap magnification. Updated src/app.js, style.css, src/assets.js and sw.js.
  No economy, save, accuracy, ammunition, inventory or timing changes.
- [Ohio field](docs/phase5/field.jpg) · [Starter](docs/phase5/scout.jpg) ·
  [Endgame](docs/phase5/sovereign.jpg) · [Detail](docs/phase5/detail.jpg)
- npm test passed 13 files. Local Chromium with SwiftShader and simulated
  touch passed test/assets.py (offline and retry), test/firearm.py (fallback,
  profiles, paired suppressed and regular rigs, mechanical poses, Ohio fire
  and reload) and test/ohio.py (optics, 133-point harvest, impact review,
  measurements and offline reload). Visually inspected field and Armory
  screenshots and isolated bolt and reload poses. Isolated samples submitted
  5–7 draws and up to 11,223 triangles for the displayed poses. No physical
  iPhone or sustained FPS measurement.
- Shared silhouette and optic, varied tint, wrap, hardware, scope length
  and recoil. Reload is a weapon animation without hands or cartridge loading.
  Existing simple suppressor retained. Owner deferred audio. No player skins,
  engravings, component marketplace or expedition systems implemented.

**Stop.** Phase 6 requires approval. Moderate–high complexity. Expand Ohio
sightlines, terrain and connected habitats while protecting fast switching,
first-person controls and mobile performance.

## Phase 6 · Ohio environment expansion · 9d8d7da

[Map](docs/phase6/map.jpg) · [Crop field](docs/phase6/crop.jpg) ·
[Creek](docs/phase6/creek.jpg) · [Feeding area](docs/phase6/feeding.jpg) ·
[Corridor](docs/phase6/trail.jpg)

- src/landscape.js defines a 1,350 × 720 m parcel equivalent (~240 acres),
  four observation points and cover, bed, creek, trail and range profiles.
  Existing connected sites share the saved herd and clock. Each is a local
  view built on demand and cached. No continuous walkable world or surveyed
  acreage. Only the active plot renders. src/property.js and src/farm.svg
  show the parcel, site ranges, sightlines, contours and thickets.
- src/farm.js maps the existing normalized lane to the new distances.
  A saved deer may be farther from the camera after updating. Identity,
  timing, trip, genetics and harvest records keep their existing format.
  Changes to src/hunt.js and src/buck/field.js align viewpoints, shadow,
  rack clearance and collapse with the new ground. Crossing strips are
  level from side to side with distance-dependent elevation. No general
  slope IK or roaming AI added. Map ranges are yards, saved distances and
  existing rangefinder readouts remain metres.
- src/ohioTerrain.js and src/ohioWorld.js add nonuniform terrain sampling,
  distant ridges, farm rows, woodland islands, a winding animated stream,
  time/weather lighting, wind and mist. Reused instancing, tree cards and
  shared tile maps. Distant tree shadows are omitted. src/audio.js adds
  filtered wind and creek layers alongside existing bird calls. No audio
  fidelity assessment. The water is a visual surface, not a fluid simulation.
- [Two new CC0 images](src/assets/README.md) verified against Poly Haven
  source MD5s and compressed to 63,168 bytes together. src/assets.js and
  sw.js cache them with fallbacks. All optional assets total 1,566,672 bytes.
- npm test passed all 13 files. Local Chromium with SwiftShader at 844 × 390
  passed test/ohio_map.py (gear, unchanged herd, four transfers in 1.28–1.83 s,
  reload), test/ohio.py (optics, 133-point harvest, removal, inspection,
  offline reload), test/assets.py (offline, retry, blockers, preview) and
  test/landscape.py (one active plot, 24 centerline deer mesh intersections,
  ground within 2.5 cm, distant resting height). Farthest test hits were
  367/118/86/195 yd in menu order. These are ray checks. The playable
  scoped harvest test used a closer deer. Inspected all four scenes and map.
- Short isolated scenery samples at 844 × 390, 10 frame intervals per site,
  averaged 139/211/237/207 ms in menu order versus Phase 4's 142/212/196/191.
  Setup 185 ms. 7–11 draws, 55,748–71,574 submitted triangles. Full field
  touch sample averaged 308 ms (3.24 FPS, 41 MB JS heap). These software
  measurements include scheduling and differ in camera settings. Watch
  foliage overdraw and the feeding area. No physical iPhone test or mobile
  FPS guarantee. Tree repetition and the stationary views remain limitations.

**Stop.** Phase 7 needs explicit approval. Moderate–high complexity.
Reuse the habitat profiles for functional feeding and water, equipment and
optics. Keep the new site ranges and saved gear compatible.

## Phase 7 · equipment and feeding

- Ohio uses the existing Free Hunt wallet, shop, loadout and stock defaults.
  New permanent 4–6× and 4–12× scopes and a scoped tripod join the rangefinders
  and Survey binoculars. Select a scope before deployment and tap the power
  button while scoped. The upgraded binoculars reach 12×. Ohio range readings
  are yards to the actual targeted mesh. Pro holds the last value for 1.2 s.
  Fast uncovered sweeps alert nearby deer in clear sight. Stands reduce
  detection range and blinds conceal sweeps. Gun statistics are unchanged.
- farm.js connects front lanes to the same food coordinates used by
  ohioWorld.js. Timed visits consume individual portions, including off
  camera. A feeder dispenses again after 28 simulated seconds. Deer corn
  replenishes the starting pile and boosts attraction. Lure boosts that
  site temporarily. The map reports availability. The free initial pile is
  finite and toggling cannot refill it. Water and bedding coordinates are
  exposed for later behavior. No new assets, dependencies or wallet formats.
- Node checks covered both wallets, old stock migration, XP gates, loadouts,
  depletion, off-camera rations, feeder delay, movement and saves. In local
  Chromium the first gear test exposed a lingering zoom button. Fixed the
  hidden rule and moved the yard label off the crosshair. test/ohio.py
  passed the standard 133-point harvest, impact review and offline reload.
  test/gear.py passed the shop, 29.8 yd target, scanning, zoom, kit debit
  and exit after correcting a case-sensitive assertion on styled text.
  [Optic capture](docs/phase7/optics.jpg). No physical phone testing.
- Next task is Phase 8. Expand the herd without rendering every resident.
  Preserve old identities and test long-term replenishment and switch costs.

## Phase 8 · Ohio herd expansion

- Phase 7 checkpoint `408a649`. population.js adds a one-time census on
  entering Ohio. Existing residents stay intact. New herds start at 44
  (including six inherited fawns) and cap at 52. Other groups retain their
  nine-animal limit. The monthly system still handles inheritance, deaths,
  sheds and low-density immigration. No payouts or rarity odds changed.
- farm.js stores compact bedding times and sites between visits. Food,
  home, time, weather and relatives influence the next patch of cover.
  The first scheduling test caught residents stuck at a full site.
  Destination selection now precedes crossing admission. hunt.js updates
  admissions roughly four times per simulated second and reserves two
  live crossings per site. Older in-flight routes finish naturally.
  Field notes show known residents against the herd total.
- npm test passed 15 files including legacy migration, permanent retirement,
  parent DNA, depletion, 20 Ohio years and 100 years across all regions.
  Separate 20-year sample saw 44–52 deer, peak two crossings per site,
  136 individual visitors and 66,420 bytes peak sampled save size.
  100 seeded new herds yielded 4,400 deer, 600 fawns, 18 piebald, nine
  melanistic, seven leucistic and three albino. Four had legendary potential.
  The approved rig, skin shader, genetically measured racks and odds are reused.
- test/ohio_map.py passed camera, gear, identity, four transfers (1.50–1.88 s)
  and resume. Full field sampled 337 ms (2.96 FPS), 46.6 MB JS heap in
  software Chromium. Phase 6 was 308 ms/41 MB. Not physical phone results.
  test/ohio.py passed the seeded 133-point harvest and offline reload.
- Next task is Phase 9. Preserve wound history after a player leaves,
  improve moving impact and collapse poses and help players read trails.
  Animals in cover are abstract. Full needs and pressure belong to Phase 10.

## Phase 9 · Ohio movement, impacts and tracking

- Phase 8 checkpoint `6225923`. The imported whitetail skeleton now blends
  into a paired running gait with a raised tail and injury-dependent lift.
  Contact direction and severity affect the jolt. Collapse blends from the
  current gait and feeding posture, varying the lead joint and duration.
  This uses procedural skeletal animation and terrain contact, no new assets.
- Living Ohio deer retain up to four validated contacts, limp, distance and
  bleed through re-entry. Simulated time drives deterioration and recovery.
  Binoculars read direction and age of prints or blood under the reticle.
  Pooled tracks are per location for this hunt only. Rest in cover is abstract.
- npm test passed 16 files. Chromium test/ohio.py with TEST_WOUND=1 saved
  an abdomen hit across quit and reload. Standard run saved a 133-point
  lung harvest and reloaded offline. test/ohio_pose.py sampled four rigs,
  including two running with a limp, verified tail movement and both
  collapse orders. Final ground error <1 mm on flat lanes. No device test.
- Next task is Phase 10A. Connect needs, drinking and disturbance memory
  to existing habitat travel. Follow with senses, social decisions and
  integrated performance and regression checks. No release authorized.

## Phase 10A · habitat decisions and hunting pressure

- Phase 9 checkpoint `7ace7cf`. farm.js evaluates hunger and thirst from
  recent meals and drinks, and adjusts time in bedding cover after long
  trips and escapes. Crop grazing and visits along the far creek bank
  restore needs. Interrupted drinks do not. One bank visitor at a time.
- Disturbed deer remember the site for up to 240 simulated seconds. Loud
  shots discourage new crossings more than suppressed ones. Pressure
  fades on the wildlife clock and the map displays Quiet, Settling or High
  pressure. Existing deer can still cross. No wall-clock gate or new assets.
- Targeted Node checks passed for habitat preferences, depletion,
  interruption, rest, deterrence, decay, restoration and invalid memory.
  Chromium test/landscape.py checked the lowered muzzle over the creek,
  terrain and sightlines through 367 yd. test/ohio.py with TEST_WOUND=1
  uncovered a touch-through bug. Leave hunt now waits for click so the
  restored property map cannot receive the same tap. The rerun verified
  the correct plot, pressure and injury on reload.
- Non-Ohio test/free.py passed separate purchases, Free Hunt, exit, harvest,
  inventory and reload. test/mobile.py previously matched two headings and
  a random-sized impala could survive the fixed shot. Scoped the heading
  and fixed the test profile's first seed. The rerun passed campaign,
  v1 migration, purchase, scope, touch stick, boss and offline checks.
- Next task is Phase 10B. Add social travel, wind and alert responses,
  then profile the integrated hunt. All browser tests use emulated touch
  or headless Chromium. No physical iPhone results.

## Phase 10B · social travel and senses

- Phase 10A checkpoint `41bf78f`. On new crossings, mothers and fawns,
  doe pairs and younger bucks outside the rut can leave cover together.
  Shared direction and speed, separate open lanes and staggered starts
  respect the two-rig limit. Mature bucks have no bachelor pairing bonus.
- Wind direction on the HUD and map matches the simulated scent cone.
  Twice per second, nearby deer assess scent, concealment and fleeing
  neighbors. Alert deer look up and can settle or flee. Fast player sweeps
  require line of sight. Suppressed shots have a smaller alarm radius.
- test/needs.test.js passed wind, cover, obstruction cue, pairing, rut,
  stagger, spacing and persistence checks. A Chromium hunt with TEST_WIND=1
  showed a downwind warning, then flight, and saved the buck's location
  memory without a shot. Targeted herd, gear and Ohio tests passed.
- Next task is Phase 10C. Optimize the field and run integrated regression
  tests. Social units are pairs, sight is constrained to clear crossings,
  and animals in bedding cover still use scheduled state, not active rigs.

## Phase 10C · integrated field and performance

- Phase 10B checkpoint `51f1029`. Culling now works on smaller grass
  patches. Trees submit front-to-back and opaque surfaces occlude the sky
  before shading. Touch hunts skip multisampling. This can show more edge
  aliasing at low resolution. Distant healthy deer use fewer unscoped
  pose updates. Sight checks reject distant misses before skin intersection.
- 844×390 emulated touch, software Chromium, test/ohio_map.py. Tap to
  populated HUD 0.93 s. 16 frame intervals averaged 157 ms (6.36 FPS),
  slowest 383 ms, JS heap sample 36.4 MB. Phase 8 measured 337 ms
  (2.96 FPS) and 46.6 MB. Short software samples are noisy. The 30 FPS
  target is unverified and a physical iPhone is still needed. Four switches
  took 1.35, 1.12, 1.37 and 1.31 s with identity, gear and reload intact.
- All 17 npm test files passed. Chromium test/gear.py passed the shop,
  consumables, optics, support and 29.8 yd lock. test/ohio.py passed a
  133-point, 431 CR harvest, inspection, impact and offline reload.
  test/landscape.py passed all sightlines, creek and ground checks.
  Reviewed screenshots. Missing direction glyphs prompted an inline SVG
  arrow, verified on map and [HUD](docs/phase10/downwind.png) in the
  TEST_WIND rerun. No new third-party assets or dependencies.
- Next task is to vary the remaining straight non-creek crossing paths
  within safe habitat lanes. Preserve the fixed positions of food stops,
  body alignment on slopes, route continuity after flight and saved trips.
  Keep new work in Ohio. No public release or main merge.

## Phase 10D · Ohio paths and ground contact

- Phase 10C checkpoint `7b37f6a`. New non-bank crossings reserve space
  between groves and active neighbors. Two offsets per trip give curved
  approaches and departures. Flight accelerates along the same path.
  The stop remains at the configured feeding position. Legacy crossings
  without the offsets finish along their original lines.
- The whitetail follows the tangent and local slope. Momentum follows
  its heading and the final collapse tests skin and rack vertices against
  terrain beneath each point. Paths avoid reserved cover bands, not a
  general navigation mesh. Creek travel follows the existing shoreline.
- All 17 Node test files passed. Over 5,000 path samples checked lane
  limits, clearances, heading and immediate escape continuity. Chromium
  test/landscape.py verified the sloping gait, final contact and all four
  views. test/ohio_pose.py passed four distinct rigs and both fall orders.
  test/ohio.py rerun saved the same 133-point trophy, 431 CR and impact
  data, removed the deer and reloaded offline. Frame sample above predates
  the path change. Physical iPhone performance is unknown.
- Next unfinished task is visible bedding and rising at cover edges.
  First verify a reversible folded-leg rest pose on the existing rig in
  test/ohio_pose.py, including an alert interrupt and rack clearance.
  Only then connect occasional restful stops to the current two visible
  slots. Retain abstract sleep for the rest of the herd, unchanged saves
  and no new dependencies. Follow with sustained mobile profiling.

## Phase 10E · quiet cover

- Ohio woodland crossings may pause to bed in quiet cover, especially
  around midday. Feeding, drinking, wounded visitors and followers retain
  their existing behavior. No extra active rigs or change to old paths.
- stride.js and field.js fold the existing skeleton, lower it using measured
  skin clearance and keep the torso and attached rack together. farm.js
  saves the transition on the simulation clock. A disturbance reverses
  even a partial kneel. The first test found a premature slide. Calculating
  the fold before changing escape speed fixed it.
- Chromium test/ohio_pose.py passed the adult, doe, fawn and non-typical
  rigs, ground tolerance 9 mm, antler clearance, interrupted rise and fall.
  Reviewed a rendered resting buck. Node herd, Ohio, needs and gear tests
  passed including reload during rest and escape. No physical phone test.
- Next milestone pairs a multi-region contract book with earned Trophy
  Credits and an optional Ohio legend. Future work includes weapon variety,
  region-specific animal rigs, new Ohio-style maps and separate expeditions.

## Field series · first special permit

- Previous checkpoint `4f7549b` added the bedding and recovery poses. This
  cycle adds 18 contracts in src/series.js. Each pays once from existing
  permanent records (including past achievements) or a four-bit binocular
  survey. Free Hunt and campaign share Trophy Credits, keeping the original
  wallets independent. Leave published awards and conditions stable. There
  is one 4 TC permit today. Surplus TC remains for future encounters.
- Field series opens from Free Hunt or Contracts. Scout Creek bottom and
  Travel corridor and identify White Ghost in a separate encounter. The
  protected doe and fleeing buck use the existing Ohio renderer and shot
  system. No wildlife, equipped consumables or in-progress visits on the
  real farm are spent. Retry for free until collected. The 245-point
  albino, 2,000 CR, 300 XP and toggleable Frost Birch finish are one-time
  rewards. The finish shows in the Free Hunt armory and Ohio. Permit
  trophies count in the Lodge separately from natural personal bests and
  rarity contracts. Original GLB and coat assets reused, portrait credit
  in src/buck/CREDITS.md. No new dependencies. Optional v2 field data.
- npm test passed 18 files. Chromium touch test/series.py verified initial
  and returning accounts, portrait width, permit purchase, scouting link,
  trigger lock, identification, scoped shot, intact population, full rewards,
  finish and offline reinspection. It seeds earlier surveys. test/ohio.py
  verified a real binocular survey, harvest, inspection and offline reload.
  test/ohio_map.py passed all locations (1.11–1.37 s travel, field 5.75 FPS
  and ~39 MB JS heap in software Chromium, not a device benchmark).
  First campaign run missed a fixed-input kill and the impala escaped.
  Replayed with a binocular screenshot and hit diagnostics, passed first
  harvest, v1 migration, purchase, touch stick, scope, boss and offline
  reload. Fixed-screen aim remains timing-sensitive. No physical iPhone.
- Next connect trail-camera records across sites so a player can follow
  one recognizable deer without seeing private simulator locations.
  Then prioritize new weapon families, authentic licensed wildlife assets,
  other properties, additional permits and separately themed expeditions.

## Camera routes · release candidate ohio22

- Builds on `f66f24f`. Tap Watch on a live trail-camera record to pin one
  animal by its full saved seed. The map shows its last recorded visit
  per camera, most recent first. Select a sighting to plan travel. New
  off-site camera reports can alert the hunter. Binoculars identify the
  watched deer. No hidden location, schedule or lure is granted.
- Evidence uses the existing nine events per camera. Older visits rotate
  out. The pin clears on harvest or departure. Harvest records optionally
  store the route as up to four unique site IDs. Trophy inspection shows
  those cameras. The 19th contract, On the trail, awards 2 TC once for
  harvesting a watched animal logged by at least two cameras. No other
  prices, unlocks or balances change. No new asset or dependency.
- npm test passed 18 files, including save validation, recorded versus
  unrecorded visits and repeated sightings, archive handling and actual
  species rosters in all six African locations and the Cervid Reserve.
  Built the Pages package and verified all 69 cache paths locally.
  Chromium touch tests passed Ohio pin, restore, scan, impact, trophy,
  offline reload, permit and campaign paths. The mobile campaign rerun
  showed the impala shot registered, then passed migration and the boss.
  test/ohio_map.py kept the pin and the same herd through all four
  locations and reload. Checked 375px portrait and 844px landscape.
  Travel 1.22–1.40 s. The short software-rendered sample with a second
  browser test active returned 3.76 FPS, 41.7 MB JS heap. These runs are
  unsuitable for judging native GPU performance. No physical iPhone.
- Next task after release verification is a weapon variety checkpoint.
  Identify a freely redistributable textured sporting model with usable
  pivots. Design a distinct play style, test equip and restore with the
  existing five-slot saves before changing sales or unlocks. If no asset
  qualifies, keep the current collection intact and pursue the next
  earned permit or a shared property profile. Remaining backlog includes
  new species, properties, campaigns, uncommon expeditions, more natural
  movement and sustained device profiling.

### Published ohio22

Camera routes `54839fd`, merged as `0dfc5b1`. [Build and Pages publication](https://github.com/hoyzd/Trophy-Collector/actions/runs/50507800182)
succeeded. Live service worker matched. Fresh Chromium profiles passed
test/series.py, test/ohio.py and test/ohio_map.py including offline trophy
checks. Live travel 1.10–1.35 s, 6.32 software FPS, 41.9 MB JS heap.
GitHub warns that several stock v4 actions target deprecated Node 20.
Separate maintenance item, no workflow change in this release.

## Timber Repeater · ohio23

- A collectible lever action available from **Free Hunt → Field series**
  or the last Free Hunt Armory slot. Costs 6 earned TC, leaving the
  4 TC permit as an independent choice. Seven rounds, 0.36 s between
  shots instead of 0.51, 42% longer reload, 142 power and 32 accuracy
  before upgrades. Trades precision for quicker follow-ups. Uses existing
  recoil, optics, permanent upgrade rules and wallet. Standard unlocks
  and campaign loadouts stay unchanged.
- Fresh and historical accounts retain their five slots. Only redemption
  appends the sixth slot to Free Hunt. No migration or score recalculation.
  Validation rejects overspending or a campaign sixth slot. Existing
  clients older than ohio23 cannot import the new six-slot save. Do not
  open a second, stale game tab against the same profile.
- Compared CC Attribution sporting models with the Objaverse collection.
  The Legominds alternative had 17 materials. Chose iedalton's three-
  material model. [Source, changes and CC BY 4.0](src/assets/README.md).
  dev/repeater.mjs repacks it offline, retaining the artist metadata.
  The imported lever animates independently. The trigger and loading
  gate are static. 652,668 B optional offline download on top of the
  original pack. Cached locally, decoded on demand. Existing fallback
  remains usable if the optional GLB or optic is unavailable.
- Chromium touch captures from disposable saves. [Armory](docs/field-series/repeater.jpg)
  and [field view](docs/field-series/field.jpg) show the adapted repeater
  by iedalton. [White Ghost](docs/field-series/white-ghost.png) uses the
  [adapted whitetail by TheCaitasaurus](src/buck/CREDITS.md), CC BY 4.0.
  [Camera selection](docs/field-series/cameras.png) at 375 px width.
- Local npm test passed 18 files. Additional Node coverage confirmed both
  purchases on one save, retained legacy harvest and inspection IDs,
  no second debit, and insufficient TC rejection. Initial browser run
  found a missing GLB buffer index. Corrected the exporter, checked every
  embedded view and verified all 70 offline paths in the Pages package.
  Chromium test/firearm.py passed the original five profiles, fallback,
  shot and reload. test/repeater.py passed the disabled and earned states,
  equip, lever motion, preview, offline shot and reload, campaign isolation.
  No physical iPhone or sustained FPS test.
  test/series.py passed again with the collectible in the field book.
- Next playable milestone is wildlife variety. Evaluate an original-author
  licensed elk rig with walk and idle for the existing Cervid Reserve.
  Check species identity, skeleton, antler separation, surface detail,
  credit terms and transfer size before replacing any fallback. If there
  is no qualifying model, prioritize a species-specific observational
  challenge and the next permit rather than manufacturing a substitute.
  Keep the existing Ohio-style shared-property conversion on the backlog.

### Published ohio23 · current handoff

- Development `f242a7b`, production `9a29a0b`.
  [Pages run 50508896838](https://github.com/hoyzd/Trophy-Collector/actions/runs/50508896838)
  passed the production tests and deployment. Live sw.js and repeater.glb
  matched the checked-in bytes. test/repeater.py passed on the public URL
  using a disposable profile, including offline equip, shoot, reload and
  campaign check. Full permit, farm travel and harvest checks ran live on
  ohio22 and the permit reran locally on ohio23. No personal save was used.
- Elk review, no new animal shipped. Compared 12 animated CC Attribution
  Sketchfab search results against the Objaverse index. The available
  low-poly WIP describes just a run. Rendered [Stacy Jnsn's Elk](https://sketchfab.com/3d-models/elk-6bd89c96005d42ba91e5696a5cece020)
  locally (33 joints, one 1.625 s clip). The smooth monochrome body, long
  moose-like muzzle and plain face do not meet the Ohio standard. Do not
  package it. The 53-clip listings were absent from this index.
- Resume on expansion-v2. Next implement an observational Cervid Reserve
  contract using binoculars to distinguish adult bull elk and cows across
  seasonal visits. Check what is actually persisted by observe() first.
  Award only verified sightings, retain historical records without inventing
  sex or age and keep normal hunts unrestricted. Follow with a second
  distinct permit, alternative licensed wildlife art and longer mobile
  profiling. The broader studio backlog remains open.
