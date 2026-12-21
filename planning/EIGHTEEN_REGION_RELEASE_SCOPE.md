# 18-region release scope — owner clarified Dec 21, 2026

> Superseded by the [20-region release scope](TWENTY_REGION_RELEASE_SCOPE.md). Retained as design detail for the first ten additions.

Deliver ten net-new playable maps in addition to the eight currently registered maps. This supersedes the interpretation of NEXT_TEN_REGION_IMPLEMENTATION.md. The 50-region long-term plan is not a claim that 50 maps are implemented. The eight existing maps are retained; upgrading their campaigns does not count as adding maps.

## Retained runtime slots

| Slot | Stable region ID | Display name |
|---:|---|---|
| 0 | serengeti | Serengeti |
| 1 | rift-valley | Rift Valley |
| 2 | okavango | Okavango Delta |
| 3 | kalahari | Kalahari |
| 4 | west-congo | West Congo |
| 5 | east-congo | East Congo |
| 6 | reserve | Cervid Reserve |
| 7 | ohio | Ohio |

## Ten net-new regions

| Region ID | Name | Roster slots | Contracts | Required trophies |
|---|---|---:|---:|---|
| colorado | Colorado | 11 | 40 | Aspen Split, Frost Bugler, Stone Ladder, Coal Patch, The Ridge Walker |
| florida | Florida | 11 | 40 | Canal Crown, Root Breaker, Palmetto Fan, The Drainpipe, Old Floodgate |
| brazil | Brazil | 11 | 40 | Red Bank, Reed Admiral, Root Ledger, Shadow Crossing, River Devil |
| canada | Canada | 11 | 40 | Tundra Lantern, Willow Giant, Snow Velvet, Ashline, The Cabin Keeper |
| texas | Texas | 11 | 40 | Spotted Crown, Copper Spur, Fence Rake, Dust Runner, The Bulldozer |
| alaska | Alaska | 10 | 40 | Ice Branch, White Spiral, Alder Crown, Sleet, King of the Tide |
| australian-outback | Australian Outback | 10 | 40 | Dust Feather, Red Horn, Long Stride, Sand Wraith, The Long Walk |
| montana | Montana Wilderness | 11 | 40 | Lodgepole Fork, Bronze Bugler, Cloud Step, Slate, The Frontier King |
| siberia | Siberian Taiga | 10 | 40 | Black Silk, Birch Ghost, Taiga Crown, Ivory Terror, Winter Gate |
| louisiana | Louisiana Bayou | 11 | 40 | Levee Chewer, Cypress Jewel, Mud King, Willow Shade, Bayou Anchor |

These are the first ten nonexisting region IDs in the approved world catalog. All ten already have 40 draft contracts; reuse those drafts rather than duplicate them. The new maps collectively require 400 contracts, 50 trophy hunts and 60 physical viewpoints. New numeric slots must be appended only after inspecting current runtime and migrations; do not assume the planning order is a save index.

### Colorado
- Guide: June Calder
- Sites: Aspen draw; Talus bowl; Alpine meadow; Timber edge; Canyon shelf; Snow pass.
- Candidate wildlife: Elk, Mule deer, Bighorn sheep, Mountain lion, Black bear, Pronghorn, Mountain goat, Coyote, Dusky grouse, Snowshoe hare, Marmot.
- Chapter series: rifle, bow, survey, pistol, special.

### Florida
- Guide: Elena Reyes
- Sites: Canal wall; Cypress dome; Sawgrass edge; Hammock; Mangrove creek; Drainage pond.
- Candidate wildlife: Green iguana, Burmese python, American alligator, Feral hog, Whitetail, Osceola turkey, Bobcat, Raccoon, Coyote, Mottled duck, Nine-banded armadillo.
- Chapter series: air-rifle, shotgun, bow, special, rifle.

### Brazil
- Guide: Lia Duarte
- Sites: Forest trail; Flooded grove; Sandbar; Ox-bow lake; Palm clearing; River bluff.
- Candidate wildlife: Jaguar, Green anaconda, Capybara, Lowland tapir, Caiman, Brocket deer, Collared peccary, Agouti, Paca, Giant anteater, Capuchin monkey.
- Chapter series: rifle, survey, bow, pistol, special.

### Canada
- Guide: Nora Baptiste
- Sites: Boreal lake; Spruce cut; Muskeg; Gravel bar; Alpine shelf; Old cabin.
- Candidate wildlife: Grizzly, Caribou, Gray wolf, Moose, Black bear, Canada lynx, Snowshoe hare, Ruffed grouse, Beaver, Red fox, Wolverine.
- Chapter series: rifle, survey, straight-pull, bow, special.

### Texas
- Guide: Wade Salazar
- Sites: Mesquite flat; Sorghum field; Ranch pond; Oak mott; Dry creek; Blind ridge.
- Candidate wildlife: Feral hog, Axis deer, Whitetail, Collared peccary, Rio Grande turkey, Coyote, Mourning dove, Bobwhite, Black-tailed jackrabbit, Raccoon, Bobcat.
- Chapter series: rifle, shotgun, bow, ar, special.

### Alaska
- Guide: Ivy Ross
- Sites: Salmon stream; Alder slope; Tundra bench; Glacier moraine; Spruce edge; Coastal bluff.
- Candidate wildlife: Kodiak bear, Moose, Dall sheep, Caribou, Gray wolf, Red fox, Wolverine, Willow ptarmigan, Snowshoe hare, Black bear.
- Chapter series: rifle, survey, bow, revolver, special.

### Australian Outback
- Guide: Tess Warrin
- Sites: Red dunes; Station dam; Mulga scrub; Rocky escarpment; Spinifex flats; Dry creek.
- Candidate wildlife: Red kangaroo, Feral camel, Dingo, Feral goat, Emu, Feral pig, European rabbit, Red fox, Feral cat, Corella.
- Chapter series: rifle, air-rifle, special, bow, rifle.

### Montana Wilderness
- Guide: Cal Boone
- Sites: Lodgepole forest; Elk meadow; Rocky saddle; Creek bend; High ledge; Old ranch.
- Candidate wildlife: Grizzly, Elk, Mule deer, Gray wolf, Mountain goat, Bighorn sheep, Pronghorn, Black bear, Coyote, Dusky grouse, Snowshoe hare.
- Chapter series: lever-action, survey, falling-block, bow, special.

### Siberian Taiga
- Guide: Anya Sokolova
- Sites: Pine corridor; Birch marsh; Frozen river; Berry slope; Logging cut; Snow ridge.
- Candidate wildlife: Brown bear, Sable, Moose, Eurasian lynx, Siberian musk deer, Wild boar, Gray wolf, Wolverine, Capercaillie, Mountain hare.
- Chapter series: rifle, survey, straight-pull, special, bow.

### Louisiana Bayou
- Guide: Remy Landry
- Sites: Cypress channel; Marsh blind; Levee; Floating grass; Willow island; Rice edge.
- Candidate wildlife: American alligator, Nutria, Feral hog, Bobcat, Wood duck, Mallard, Blue-winged teal, Raccoon, Whitetail, Swamp rabbit, Mottled duck.
- Chapter series: shotgun, air-rifle, ar, bow, special.

## Distinct map acceptance

- Exactly 18 unique playable runtime IDs after delivery, with all eight existing IDs retained and ten new ones present. Count maps, not menu entries, contracts, duplicate aliases, optional expeditions or reskins. Distinguish West Congo and East Congo in the UI; preserve their separate legacy save slots. If any concurrent map changes appear, reconcile the count before implementation.
- Every new map needs its own six actual sites, terrain/cover, wildlife roster, ecology, authored story and meaningful hunting mechanics. Review overlap: Louisiana's levee, marsh and waterfowl management must differ from Florida's canals and invasive reptiles; Montana's heritage series and lodgepole/rocky terrain must differ from Colorado's alpine hunting; Siberia's taiga and frozen rivers must differ from Canada's boreal lake and muskeg and Alaska's salmon coast/tundra.
- Reuse licensed models and shared systems, not entire maps. All ten require physically achievable contracts, trophy routes, stable animal identity, verified gear paths, actual hit/harvest events, touch/offline and save migration tests. Preserve canonical Ohio-first sequential campaign rules. Do not prematurely unlock regions to hit a count. Legacy Rift Valley and East Congo are retained independently; reconcile their career access without counting either twice.
- Current priority: finish rejected animal replacements and X-ray work. Complete Ohio and Reserve, then integrate the approved contiguous campaign order, including legacy conversions when they arise. No claim of 18 playable maps until real runtime and deployment checks pass.

Planning-only checkpoint: catalog audit found 18 distinct IDs in the combined scope and 400 existing draft jobs across the ten additions. No runtime integration, asset implementation or deployment in this commit.
