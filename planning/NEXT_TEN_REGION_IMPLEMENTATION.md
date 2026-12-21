# Ten-region implementation plan — regions 3–12

> Latest owner revision: [20-region release scope](TWENTY_REGION_RELEASE_SCOPE.md) is authoritative; eight retained plus twelve net-new maps.

> **Owner clarification, Dec 21 2026 — supersedes the selection below:** The delivery target is exactly 18 distinct runtime maps, consisting of the existing eight plus ten genuinely new maps. Serengeti (0), Rift Valley (1), Okavango (2), Kalahari (3), West Congo (4), East Congo (5), Cervid Reserve (6), Ohio (7) are existing maps; their conversions do not count as new additions. Do not renumber these indices. Distinguish the two Congo display names, and keep East Congo's legacy access and saves separate; do not add duplicate map IDs. The ten NEW maps, selected in existing approved catalog order, are Colorado, Florida, Brazil, Canada, Texas, Alaska, Australian Outback, Montana Wilderness, Siberian Taiga, and Louisiana Bayou. The four legacy regions detailed in this older work package remain useful conversion plans, but are not new map deliveries. See [18-region release scope](EIGHTEEN_REGION_RELEASE_SCOPE.md) for the authoritative count and revised checklist. The fifty-region long-term catalog remains unchanged. No premature launch access, no placeholder maps, no bypass of the canonical sequential campaign; legacy Rift Valley/East Congo accessibility must be reconciled separately. Current model/X-ray priorities remain intact.

Planning only. Dec 21 2026. Interpret the owner's request as the next ten regions within the approved fifty, after Ohio and Cervid Reserve, not adding ten beyond the existing 50. The whole world already has first-pass drafts; this pack makes the next ten actionable without inventing a parallel campaign. Region order is the approved working order; no existing numeric map/save indices move. New optional legend names, habitat refinements and acceptance budgets below are proposals, not deployed content.

## Scope and verified draft inventory

- 400 existing ordinary assignment drafts, 50 required trophy concepts, 60 named viewpoints, 110 roster slots. 71 slots use labels absent from the current main fauna/deer registry (57 distinct labels after the limited explicit aliases). An absent label may be a species alias or a separate art task, not proof that a new mesh is required. Runtime baseline: main b052c8f; explicit alias candidates only Mule deer -> Mule and African buffalo -> Buffalo. Do not auto-alias variants that need distinct anatomy.
- Objective counts from the chapter-card tuples: sighting: 171; harvest: 124; track: 49; evidence: 54; shed: 2.
- Explicit equipment requirements: rifle: 42; shotgun: 22; bow: 27; double-rifle: 4; pistol: 6; air-rifle: 6; heavy-rifle: 4; straight-pull: 3; ar: 6; spear: 2; revolver: 2. These are draft counts, not actual tested hunts.
- Keep the corrected animal art intake on its existing branch; current archive results include a skinned animated leopard and crocodile but neither is approved. No rejected models enter new regions.

## Reusable engineering prerequisites

1. Finish Ohio 40+5 and strict shared access; Reserve 40+5 follows. Publish only a contiguous tested prefix. Preserve legacy free-hunt/archives by explicit compatibility policy. Use catalog IDs, compiler, runtime binder, region review and canonical receipt engine; never publish the draft catalog as runtime state.
2. Regional descriptor registry: stable ID, existing numeric index where applicable, six physical routes, site bounds, terrain/cover/water graph, season and time tables, roster and population parameters, guide, chapter IDs, gear schedule, atlas art, audio and story data. Generalize src/world.js habitat assumptions (fixed legacy terrain palette/index) rather than renumbering maps. Ground animals on terrain and use occluded spawn/exit routes. No placeholders for inaccessible sites.
3. Species registry: canonical ID, alias mapping, body revision, real source license and digest, sex/age sizes, physical phenotype, trophy metric type, coat/materials, skeleton/animation profile, group/needs/alert states, hit classification and X-ray adapter. Keep independent identities, geometry snapshots and prior body-version readers. Shared meshes only if appropriate to the species. New families: cervids, caprines, bears, canids, felids, suids/peccaries, reptiles (including snake locomotion and amphibious gators), birds (including flightless, ground and flying), rodents/small mammals, primates and tropical mammals. Implement in order of first regional dependency.
4. Environment: terrain collision, route-safe navigation, world scale, foliage LOD and occlusion, water/shore transitions, weather effects, local seasonal day lengths, sound/concealment, camera/track/shed evidence. No purely decorative proof. Use region-specific resident groups, predator/prey and activity schedules.
5. Gear: audited unlock before every mandatory contract and trophy. Guaranteed affordable starter/checkout; no wealth bypass, circular unlock or requirement for rare harvest. Use model-ID class mapping at actual launch and settlement. Reuse generic firearm, archery and gear handling only after class-specific playability checks; no real-world weapons instructions.
6. Story: five blocks of 8 plus dedicated trophy sessions. Distinct clues and protected introductory scenes, named individual appearance, verified trophy recovery, one-time rewards, reload/retry safety, optional legend separate. Authenticated evidence from scene completion, actual harvest or field observation. Intro scenes do not allow early boss harvest. Use existing narrative journal and River Devil draft; no fabricated kill.
7. UI: atlas preview, locked launch routes, guide portraits, series artwork, recommended gear, progress 0–40 and five hidden trophy slots, direct gear link, compatible Free Hunt. Use original visuals. Reuse harvest workspace and field profile with correct body revision; later universal UI redesign remains queued.
8. Economy and persistence: one-time chapter/mission rewards, repeat rewards balanced, both wallets, migration idempotency, no reset, stable trophy and animal IDs, save/resume/leave/retry, no extra region unlock by gear or money. Preserve East Congo legacy slot 5 and Rift Valley legacy slot 1.
9. Release assets: per-family local self-contained GLBs, provenance, texture atlas/LOD, independent skeleton ownership, offline manifest/cache, original artwork and no remote runtime dependencies. Profile low-end mobile with max visible group size. Proposed gates: no sustained regression from established device baseline, no missing mesh/texture, no excessive frame spikes or memory growth over repeated hunts; set numeric budgets from measured real-device baseline rather than inventing verified FPS.
10. Test matrix: deterministic contract schema and reachability, each physical objective and trophy with real runtime events, all launch routes locked before prior 40+5, protection, equipment checkout/ownership, actual hit/harvest evidence, old saves and migration, offline reload and update, UI touch/landscape/portrait, full unseeded campaign from previous gate, duplicate payout rejection and independent comparison of release bytes. Store build-specific evidence via v4RegionReview. Failed/unknown checks block release. Do not seed fake progress to claim end-to-end playability.

## Region-by-region work packages

## Region 3 — Serengeti

- Guide: Jonas Ndele. Runtime slot: 0.
- Six sites: Dry wash; Termite flats; Herd crossing; River bank; Acacia ridge; Open savanna.
- Habitat: Open grassland, acacia woodland, riparian cover, seasonal herd crossing; distinguish dry and rainy seasons.
- Wildlife (12 roster slots): Gazelle, Warthog, Wildebeest, Zebra, Lion, Impala, Spotted hyena, Ostrich, African buffalo, Eland, Jackal, Guinea fowl.
- Imported-body species in current main: Warthog, Wildebeest, Zebra, Lion.
- Current shared/legacy runtime species requiring visual and phenotype review: Gazelle, Impala, Eland.
- Owner-rejected replacements blocking this region: Ostrich, African buffalo.
- Labels absent from current main's fauna/deer registry (new definition or reviewed alias needed, not necessarily distinct new meshes): Spotted hyena, Jackal, Guinea fowl.
- Behavioral requirements: Large synchronized herds, zebra/wildebeest migration, grazing and predator avoidance, lion social groups, hyena scavenging, ostrich biped and flightless bird behavior.
- New art and mechanical dependencies: Reuse savanna terrain and imported ungulates; add hyena, jackal and guinea fowl models; finish buffalo and ostrich replacements.
- Story class milestones from existing equipment draft: Double rifle (after gate 4).
- Optional legend proposal: Maneater: optional one-eyed scarred lion; distinct from Night Watch. Protected first sighting and physical evidence.

| Gate | Series | Required trophy | Existing 8-contract draft mix | Clue |
|---:|---|---|---|---|
| 1 | rifle | High Step (Gazelle) | 4 sighting, 2 harvest, 1 track, 1 evidence | Chipped hoof across the wash |
| 2 | special | Red Earth (Warthog) | 3 sighting, 1 track, 3 harvest, 1 evidence | Clay-stained tusks |
| 3 | rifle | Dust Bell (Wildebeest) | 4 sighting, 1 track, 2 harvest, 1 evidence | A torn bell strap |
| 4 | bow | Ink River (Zebra) | 4 sighting, 1 track, 2 harvest, 1 evidence | Lightning stripe at the bank |
| 5 | double-rifle | The Night Watch (Lion) | 1 track, 4 sighting, 2 harvest, 1 evidence | Bell near camp |

## Region 4 — Colorado

- Guide: June Calder. Runtime slot: unassigned; allocate new stable index after migration review.
- Six sites: Aspen draw; Talus bowl; Alpine meadow; Timber edge; Canyon shelf; Snow pass.
- Habitat: Wide aspen valleys, steep talus, conifer edge and snow shelf; horizontal and vertical sightlines with terrain-safe paths.
- Wildlife (11 roster slots): Elk, Mule deer, Bighorn sheep, Mountain lion, Black bear, Pronghorn, Mountain goat, Coyote, Dusky grouse, Snowshoe hare, Marmot.
- Imported-body species in current main: Elk.
- Current shared/legacy runtime species requiring visual and phenotype review: Mule deer.
- Owner-rejected replacements blocking this region: none.
- Labels absent from current main's fauna/deer registry (new definition or reviewed alias needed, not necessarily distinct new meshes): Bighorn sheep, Mountain lion, Black bear, Pronghorn, Mountain goat, Coyote, Dusky grouse, Snowshoe hare, Marmot.
- Behavioral requirements: Elk rut calls, altitude-specific resident groups, climbing bighorn/goats, bear feeding and mountain lion stalking.
- New art and mechanical dependencies: New mountain terrain meshes, snow/rock materials, bighorn and goat horn geometry, large felid and bear rigs; grouse/hare/marmot bodies.
- Story class milestones from existing equipment draft: Single-shot hunting pistol (after gate 3).
- Optional legend proposal: The White Ridge: optional unusually pale bighorn, spotted above a rock ledge; no mandatory random rare gate.

| Gate | Series | Required trophy | Existing 8-contract draft mix | Clue |
|---:|---|---|---|---|
| 1 | rifle | Aspen Split (Mule deer) | 3 sighting, 3 harvest, 1 track, 1 evidence | Split tine near a carved tree |
| 2 | bow | Frost Bugler (Elk) | 3 sighting, 3 harvest, 1 track, 1 evidence | Late call in the bowl |
| 3 | survey | Stone Ladder (Bighorn sheep) | 4 sighting, 1 track, 2 harvest, 1 evidence | Chipped curl above talus |
| 4 | pistol | Coal Patch (Black bear) | 3 sighting, 1 track, 3 harvest, 1 evidence | Pale chest patch at berry slope |
| 5 | special | The Ridge Walker (Mountain lion) | 3 sighting, 1 track, 3 harvest, 1 evidence | Tracks outside an abandoned lookout |

## Region 5 — Florida

- Guide: Elena Reyes. Runtime slot: unassigned; allocate new stable index after migration review.
- Six sites: Canal wall; Cypress dome; Sawgrass edge; Hammock; Mangrove creek; Drainage pond.
- Habitat: Cypress wetlands, sawgrass, canal edges, hammock and mangrove; wet/dry seasons and high water.
- Wildlife (11 roster slots): Green iguana, Burmese python, American alligator, Feral hog, Whitetail, Osceola turkey, Bobcat, Raccoon, Coyote, Mottled duck, Nine-banded armadillo.
- Imported-body species in current main: none.
- Current shared/legacy runtime species requiring visual and phenotype review: Whitetail.
- Owner-rejected replacements blocking this region: none.
- Labels absent from current main's fauna/deer registry (new definition or reviewed alias needed, not necessarily distinct new meshes): Green iguana, Burmese python, American alligator, Feral hog, Osceola turkey, Bobcat, Raccoon, Coyote, Mottled duck, Nine-banded armadillo.
- Behavioral requirements: Iguana basking and climbing, python slithering, alligator land/water transition, turkey and duck flight, feral hog rooting.
- New art and mechanical dependencies: Waterline rendering, wetland vegetation, reptile rigs and hit anatomy, bird locomotion, hog morphology, air-rifle game equipment.
- Story class milestones from existing equipment draft: Air rifle (after gate 0).
- Optional legend proposal: The Canal Phantom: optional large pale python with authored identity; protect initial glimpse.

| Gate | Series | Required trophy | Existing 8-contract draft mix | Clue |
|---:|---|---|---|---|
| 1 | air-rifle | Canal Crown (Green iguana) | 2 harvest, 4 sighting, 1 track, 1 evidence | Unusually bright crest by the wall |
| 2 | shotgun | Root Breaker (Feral hog) | 1 track, 3 harvest, 3 sighting, 1 evidence | Recurring damaged seedlings |
| 3 | bow | Palmetto Fan (Osceola turkey) | 3 sighting, 3 harvest, 1 track, 1 evidence | Distinctive fan silhouette |
| 4 | special | The Drainpipe (Burmese python) | 3 sighting, 2 evidence, 2 harvest, 1 track | Repeated shed skins |
| 5 | rifle | Old Floodgate (American alligator) | 3 sighting, 1 track, 3 harvest, 1 evidence | Scarred back near sluice |

## Region 6 — Okavango Delta

- Guide: Jonas Ndele / Kago Molefe. Runtime slot: 2.
- Six sites: Ferry landing; Reed island; Floodplain; Papyrus channel; Termite island; Elephant path.
- Habitat: Reed channels, islands, water crossing and floodplain with seasonal water level.
- Wildlife (11 roster slots): Lechwe, Waterbuck, Crocodile, Hippo, Elephant, African buffalo, Sitatunga, Impala, Warthog, African fish eagle, Spur-winged goose.
- Imported-body species in current main: Hippo, Elephant, Warthog.
- Current shared/legacy runtime species requiring visual and phenotype review: Lechwe, Waterbuck, Sitatunga, Impala.
- Owner-rejected replacements blocking this region: Crocodile, African buffalo.
- Labels absent from current main's fauna/deer registry (new definition or reviewed alias needed, not necessarily distinct new meshes): African fish eagle, Spur-winged goose.
- Behavioral requirements: Lechwe floodplain herds, hippo and crocodile amphibious behavior, elephant family groups and buffalo aggregation.
- New art and mechanical dependencies: Reuse wetland and elephant/hippo rigs; replace crocodile and buffalo; add waterbirds and deep-water navigation.
- Story class milestones from existing equipment draft: Heavy sporting rifle (after gate 4).
- Optional legend proposal: The Broken Tusk: optional elephant with asymmetric measured ivory; separate from Delta Queen.

| Gate | Series | Required trophy | Existing 8-contract draft mix | Clue |
|---:|---|---|---|---|
| 1 | survey | Floodmark (Lechwe) | 4 sighting, 2 harvest, 1 track, 1 evidence | Last dry island |
| 2 | rifle | The Ferryman (Waterbuck) | 4 sighting, 1 track, 2 harvest, 1 evidence | Hair on ferry rope |
| 3 | special | Dead Water (Crocodile) | 4 sighting, 1 track, 2 harvest, 1 evidence | Wake across the ferry line |
| 4 | double-rifle | Drumline (Hippo) | 4 sighting, 1 track, 2 harvest, 1 evidence | Damaged hull |
| 5 | heavy-rifle | The Delta Queen (Elephant) | 3 sighting, 1 track, 3 harvest, 1 evidence | Old family migration path |

## Region 7 — Brazil

- Guide: Lia Duarte. Runtime slot: unassigned; allocate new stable index after migration review.
- Six sites: Forest trail; Flooded grove; Sandbar; Ox-bow lake; Palm clearing; River bluff.
- Habitat: Dense rainforest corridors, flooded grove, oxbow lake and bluff; shorter sightlines with layered canopy.
- Wildlife (11 roster slots): Jaguar, Green anaconda, Capybara, Lowland tapir, Caiman, Brocket deer, Collared peccary, Agouti, Paca, Giant anteater, Capuchin monkey.
- Imported-body species in current main: none.
- Current shared/legacy runtime species requiring visual and phenotype review: none.
- Owner-rejected replacements blocking this region: none.
- Labels absent from current main's fauna/deer registry (new definition or reviewed alias needed, not necessarily distinct new meshes): Jaguar, Green anaconda, Capybara, Lowland tapir, Caiman, Brocket deer, Collared peccary, Agouti, Paca, Giant anteater, Capuchin monkey.
- Behavioral requirements: Arboreal activity, capybara groups, tapir and peccary movement, snake swimming/slithering, jaguar stalking.
- New art and mechanical dependencies: Species-specific snake/cat/reptile/rodent/tapir/anteater/monkey rigs, jungle materials, predator interaction and scripted scene controller.
- Story class milestones from existing equipment draft: existing classes; review gate-specific equipment.
- Optional legend proposal: River Devil remains REQUIRED final trophy; optional The Midnight Coat, a separately authored jaguar. Preserve protected anaconda interruption.

| Gate | Series | Required trophy | Existing 8-contract draft mix | Clue |
|---:|---|---|---|---|
| 1 | rifle | Red Bank (Brocket deer) | 2 harvest, 3 sighting, 2 evidence, 1 track | Red clay on the legs |
| 2 | survey | Reed Admiral (Capybara) | 3 sighting, 2 harvest, 1 track, 2 evidence | Unusual pale patch |
| 3 | bow | Root Ledger (Collared peccary) | 3 sighting, 3 harvest, 1 track, 1 evidence | Distinct broken tusk |
| 4 | pistol | Shadow Crossing (Jaguar) | 3 sighting, 1 track, 3 harvest, 1 evidence | Rosette pattern on camera |
| 5 | special | River Devil (Green anaconda) | 4 sighting, 2 evidence, 2 harvest | A vanished deer and recurring wake |

## Region 8 — Canada

- Guide: Nora Baptiste. Runtime slot: unassigned; allocate new stable index after migration review.
- Six sites: Boreal lake; Spruce cut; Muskeg; Gravel bar; Alpine shelf; Old cabin.
- Habitat: Boreal lake, muskeg, alpine shelf, spruce and snow; summer/winter shifts.
- Wildlife (11 roster slots): Grizzly, Caribou, Gray wolf, Moose, Black bear, Canada lynx, Snowshoe hare, Ruffed grouse, Beaver, Red fox, Wolverine.
- Imported-body species in current main: Moose.
- Current shared/legacy runtime species requiring visual and phenotype review: none.
- Owner-rejected replacements blocking this region: none.
- Labels absent from current main's fauna/deer registry (new definition or reviewed alias needed, not necessarily distinct new meshes): Grizzly, Caribou, Gray wolf, Black bear, Canada lynx, Snowshoe hare, Ruffed grouse, Beaver, Red fox, Wolverine.
- Behavioral requirements: Bear feeding, wolf packs, caribou migration, beaver water activity, lynx stalking and moose seasonal behavior.
- New art and mechanical dependencies: Reuse moose, elk/cervid family; new caribou crown, wolf, bears, lynx, wolverine, grouse, beaver and small-mammal rigs.
- Story class milestones from existing equipment draft: Straight-pull rifle (after gate 2).
- Optional legend proposal: The Frost Antlers: optional caribou with distinctive asymmetric crown; independent from Tundra Lantern.

| Gate | Series | Required trophy | Existing 8-contract draft mix | Clue |
|---:|---|---|---|---|
| 1 | rifle | Tundra Lantern (Caribou) | 3 sighting, 3 harvest, 1 track, 1 evidence | Distinct branched crown at dusk |
| 2 | survey | Willow Giant (Moose) | 4 sighting, 1 track, 1 harvest, 1 shed, 1 evidence | Broad tracks by the lake |
| 3 | straight-pull | Snow Velvet (Canada lynx) | 3 sighting, 1 track, 3 harvest, 1 evidence | Unusual ear tuft |
| 4 | bow | Ashline (Gray wolf) | 3 sighting, 1 track, 3 harvest, 1 evidence | Pale muzzle on camera |
| 5 | special | The Cabin Keeper (Grizzly) | 3 sighting, 1 track, 3 harvest, 1 evidence | Scar across a shoulder |

## Region 9 — Kalahari

- Guide: Jonas Ndele / Naledi Dube. Runtime slot: 3.
- Six sites: Salt pan; Dune crest; Thorn fence; Dry wash; Waterhole; Rock outcrop.
- Habitat: Dunes, salt pans, sparse thorn scrub, waterhole and heat haze; dry and wet seasons.
- Wildlife (11 roster slots): Oryx, Springbok, Ostrich, Cheetah, Rhino, Leopard, Kudu, Black-backed jackal, Warthog, Eland, Meerkat.
- Imported-body species in current main: Cheetah, Rhino, Warthog.
- Current shared/legacy runtime species requiring visual and phenotype review: Oryx, Springbok, Kudu, Eland.
- Owner-rejected replacements blocking this region: Ostrich, Leopard.
- Labels absent from current main's fauna/deer registry (new definition or reviewed alias needed, not necessarily distinct new meshes): Black-backed jackal, Meerkat.
- Behavioral requirements: Desert travel and watering, springbok groups, cheetah stalking, ostrich and rhino behavior; distant approach.
- New art and mechanical dependencies: Reuse desert terrain and existing cheetah/rhino; finish leopard/ostrich; distinct oryx and springbok geometry, jackal/meerkat bodies.
- Story class milestones from existing equipment draft: existing classes; review gate-specific equipment.
- Optional legend proposal: The Black Dune: optional melanistic leopard; no required rare RNG.

| Gate | Series | Required trophy | Existing 8-contract draft mix | Clue |
|---:|---|---|---|---|
| 1 | rifle | Long Shadow (Oryx) | 4 sighting, 2 harvest, 1 track, 1 evidence | Twin lines in salt |
| 2 | survey | The Dancer (Springbok) | 4 sighting, 1 track, 2 harvest, 1 evidence | Fence-clearing tracks |
| 3 | special | Dust Storm (Ostrich) | 4 sighting, 1 track, 2 harvest, 1 evidence | Feather in the grille |
| 4 | bow | The Streak (Cheetah) | 4 sighting, 1 track, 2 harvest, 1 evidence | Released collar |
| 5 | heavy-rifle | Flint (Rhino) | 3 sighting, 1 track, 3 harvest, 1 evidence | Polished stump |

## Region 10 — Texas

- Guide: Wade Salazar. Runtime slot: unassigned; allocate new stable index after migration review.
- Six sites: Mesquite flat; Sorghum field; Ranch pond; Oak mott; Dry creek; Blind ridge.
- Habitat: Mesquite, crop fields, ponds, oak motts and dry creek; alternate long sightlines and brush.
- Wildlife (11 roster slots): Feral hog, Axis deer, Whitetail, Collared peccary, Rio Grande turkey, Coyote, Mourning dove, Bobwhite, Black-tailed jackrabbit, Raccoon, Bobcat.
- Imported-body species in current main: none.
- Current shared/legacy runtime species requiring visual and phenotype review: Whitetail.
- Owner-rejected replacements blocking this region: none.
- Labels absent from current main's fauna/deer registry (new definition or reviewed alias needed, not necessarily distinct new meshes): Feral hog, Axis deer, Collared peccary, Rio Grande turkey, Coyote, Mourning dove, Bobwhite, Black-tailed jackrabbit, Raccoon, Bobcat.
- Behavioral requirements: Feral hog sounders, axis and whitetail groups, small bird flushing/flocking, coyote pairs.
- New art and mechanical dependencies: Adapt whitetail, new axis coat/antlers, feral hog/peccary, turkey, dove and quail rigs; regional sporting rifle gameplay and field management.
- Story class milestones from existing equipment draft: AR sporting rifle (after gate 3).
- Optional legend proposal: The Fence Breaker: optional large scarred hog; distinct from Bulldozer; population-control narrative.

| Gate | Series | Required trophy | Existing 8-contract draft mix | Clue |
|---:|---|---|---|---|
| 1 | rifle | Spotted Crown (Axis deer) | 4 sighting, 1 track, 2 harvest, 1 evidence | Distinct antler fork |
| 2 | shotgun | Copper Spur (Rio Grande turkey) | 4 harvest, 2 sighting, 1 track, 1 evidence | Uneven spurs |
| 3 | bow | Fence Rake (Whitetail) | 3 sighting, 1 track, 3 harvest, 1 evidence | Wide rack at the fence |
| 4 | ar | Dust Runner (Coyote) | 3 sighting, 3 harvest, 1 track, 1 evidence | Light muzzle on camera |
| 5 | special | The Bulldozer (Feral hog) | 3 sighting, 3 harvest, 1 track, 1 evidence | Recurring damaged ranch ground |

## Region 11 — Congo

- Guide: Jonas Ndele / Amina Moke. Runtime slot: 4.
- Six sites: Fruit trail; Salt lick; Logging fork; Cassava edge; Canopy crossing; Swamp trail.
- Habitat: Dense forest, fruit trail, salt lick, logging fork, swamp and canopy; humidity and wet cover.
- Wildlife (11 roster slots): Duiker, Bongo, Okapi, Bushpig, Leopard, Gorilla, Forest elephant, Forest buffalo, Sitatunga, Red river hog, Guereza.
- Imported-body species in current main: Okapi.
- Current shared/legacy runtime species requiring visual and phenotype review: Duiker, Bongo, Sitatunga.
- Owner-rejected replacements blocking this region: Bushpig, Leopard.
- Labels absent from current main's fauna/deer registry (new definition or reviewed alias needed, not necessarily distinct new meshes): Gorilla, Forest elephant, Forest buffalo, Red river hog, Guereza.
- Behavioral requirements: Forest elephant and buffalo distinct body morphs, bushpig groups, leopard stalking, primate group/arboreal behavior.
- New art and mechanical dependencies: Keep East Congo separate; new primate/forest variants, finish bushpig/leopard/buffalo; verify bongo/duiker/sitatunga shared rig morphology.
- Story class milestones from existing equipment draft: Traditional spear (after gate 3).
- Optional legend proposal: The Silverback: optional scarred gorilla with protected introduction; no duplication of classic legends.

| Gate | Series | Required trophy | Existing 8-contract draft mix | Clue |
|---:|---|---|---|---|
| 1 | survey | The Whisper (Duiker) | 4 sighting, 1 track, 2 harvest, 1 evidence | Fallen fruit moving |
| 2 | rifle | Ember (Bongo) | 4 sighting, 1 track, 2 harvest, 1 evidence | Paired grooves in fresh silt |
| 3 | special | Cartographer (Okapi) | 4 sighting, 1 track, 2 harvest, 1 evidence | Striped legs at a blocked trail |
| 4 | bow | Night Shift (Bushpig) | 3 sighting, 1 track, 3 harvest, 1 evidence | Empty root crate |
| 5 | rifle | Canopy King (Leopard) | 4 sighting, 1 track, 2 harvest, 1 evidence | A carcass in the tree fork |

## Region 12 — Alaska

- Guide: Ivy Ross. Runtime slot: unassigned; allocate new stable index after migration review.
- Six sites: Salmon stream; Alder slope; Tundra bench; Glacier moraine; Spruce edge; Coastal bluff.
- Habitat: Salmon stream, coastal bluff, tundra, moraine, spruce and snow; daylight/weather variation.
- Wildlife (10 roster slots): Kodiak bear, Moose, Dall sheep, Caribou, Gray wolf, Red fox, Wolverine, Willow ptarmigan, Snowshoe hare, Black bear.
- Imported-body species in current main: Moose.
- Current shared/legacy runtime species requiring visual and phenotype review: none.
- Owner-rejected replacements blocking this region: none.
- Labels absent from current main's fauna/deer registry (new definition or reviewed alias needed, not necessarily distinct new meshes): Kodiak bear, Dall sheep, Caribou, Gray wolf, Red fox, Wolverine, Willow ptarmigan, Snowshoe hare, Black bear.
- Behavioral requirements: Bear salmon feeding, caribou movement, Dall sheep on slopes, wolf groups and ptarmigan seasonal plumage.
- New art and mechanical dependencies: Reuse Canada bears/cervids and Colorado sheep rig where anatomically suitable; new ptarmigan, snow and coastal terrain, revolver class.
- Story class milestones from existing equipment draft: Hunting revolver (after gate 3).
- Optional legend proposal: The Glacier Ghost: optional exceptionally pale Dall sheep, authored rather than random progression requirement.

| Gate | Series | Required trophy | Existing 8-contract draft mix | Clue |
|---:|---|---|---|---|
| 1 | rifle | Ice Branch (Caribou) | 3 sighting, 3 harvest, 1 track, 1 evidence | Unusual crown silhouette |
| 2 | survey | White Spiral (Dall sheep) | 4 sighting, 1 track, 2 harvest, 1 evidence | Broken outer curl |
| 3 | bow | Alder Crown (Moose) | 3 sighting, 1 track, 2 harvest, 1 shed, 1 evidence | Broad asymmetric palms |
| 4 | revolver | Sleet (Gray wolf) | 3 sighting, 1 track, 3 harvest, 1 evidence | Silver muzzle in storm |
| 5 | special | King of the Tide (Kodiak bear) | 3 sighting, 1 track, 3 harvest, 1 evidence | Distinct scar beside stream |

## Delivery batches (proposal)

- Gate zero: model replacements + X-ray foundation + Ohio/Reserve physical integration; do not pause active art work for these docs.
- Batch A: Serengeti, Colorado, Florida. Reuse savanna rig; establish mountain, wetland, bear/canid/bird/reptile family work.
- Batch B: Okavango, Brazil, Canada. Waterline and tropical forest, protected predator event, boreal families.
- Batch C: Kalahari, Texas, Congo, Alaska. Desert, ranch and forest variants, primate behavior, coastal/arctic terrain. Release sequentially within batches; no simultaneous unlocks.
- Existing 400 drafts are the authoritative assignment starting point; selectively integrate after real dependency work rather than generating duplicates. Before each release, author polished chapter dialogue and dedicated trophy encounter scripts using the listed clues, review every roster for ecological plausibility, and ensure fictional permits are clear. Optional legends in this file need approval/authoring; they never gate the next region.

## Open limitations

This is an implementation specification, not 10 playable regions. Current source does not prove all roster assets, actual site routing, canonical campaign conversion, exact equipment availability, or real device performance. No runtime code, save schema or production release changes here. The data checks above were computed from the source drafts; full fixture/browser tests were not run in this session.
