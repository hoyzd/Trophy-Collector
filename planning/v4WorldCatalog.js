// Owner-approved destinations; authored candidate content, NOT a live campaign registry.
// Preserve existing numeric map indices and case/receipt IDs. New names/species need validation.
// Do not import these drafts into the production game until mechanics, assets and save compatibility are tested.
export const worldCatalog = [
  {
    "id": "ohio",
    "name": "Ohio",
    "guide": "Earl Mercer / Mara Bell",
    "sites": [
      "Crop field",
      "Creek bottom",
      "Feeding area",
      "Travel corridor",
      "High ridge",
      "Willow ford"
    ],
    "species": [
      "Whitetail",
      "Eastern wild turkey",
      "Coyote",
      "Red fox",
      "Gray fox",
      "Feral hog",
      "Eastern gray squirrel",
      "Eastern cottontail",
      "Groundhog",
      "Raccoon",
      "Mallard",
      "Canada goose"
    ],
    "chapters": [
      {
        "series": "survey",
        "trophy": {
          "species": "Eastern wild turkey",
          "name": "Copper King",
          "clue": "Ruth's double-bearded turkey",
          "id": "ohio.copper-king"
        },
        "index": 1
      },
      {
        "series": "rifle",
        "trophy": {
          "species": "Coyote",
          "name": "Scragg",
          "clue": "The missing lamb and split shoulder scar",
          "id": "ohio.scragg"
        },
        "index": 2
      },
      {
        "series": "shotgun",
        "trophy": {
          "species": "Red fox",
          "name": "Silver Streak",
          "clue": "Silver guard hairs at the creek",
          "id": "ohio.silver-streak"
        },
        "index": 3
      },
      {
        "series": "special",
        "trophy": {
          "species": "Feral hog",
          "name": "The Plow",
          "clue": "Escaped prize boar with notched ear",
          "id": "ohio.the-plow"
        },
        "index": 4
      },
      {
        "series": "bow",
        "trophy": {
          "species": "Whitetail",
          "name": "The Survivor",
          "clue": "Earl's healed broken-arrow buck",
          "id": "ohio.the-survivor"
        },
        "index": 5
      }
    ],
    "arc": "Ruth's field book leads Earl and Mara from farm surveys to the mistake Earl must finally confront."
  },
  {
    "id": "reserve",
    "name": "Cervid Reserve",
    "guide": "Sam Gray",
    "sites": [
      "Fallen timber",
      "Hairpin cut",
      "Echo bowl",
      "Willow thicket",
      "High pass",
      "Meadow spring"
    ],
    "species": [
      "Whitetail",
      "Mule",
      "Elk",
      "Moose",
      "Fallow deer",
      "Red deer",
      "Black bear",
      "Coyote",
      "Ruffed grouse",
      "Snowshoe hare",
      "Red squirrel"
    ],
    "chapters": [
      {
        "series": "rifle",
        "trophy": {
          "species": "Whitetail",
          "name": "Thicket Prince",
          "clue": "Father's forked shed",
          "id": "reserve.thicket-prince"
        },
        "index": 1
      },
      {
        "series": "survey",
        "trophy": {
          "species": "Mule",
          "name": "Switchback",
          "clue": "A doubled-back trail",
          "id": "reserve.switchback"
        },
        "index": 2
      },
      {
        "series": "crossbow",
        "trophy": {
          "species": "Elk",
          "name": "Last Echo",
          "clue": "Two overlapping calls",
          "id": "reserve.last-echo"
        },
        "index": 3
      },
      {
        "series": "special",
        "trophy": {
          "species": "Moose",
          "name": "North Fork",
          "clue": "Wide prints in mud",
          "id": "reserve.north-fork"
        },
        "index": 4
      },
      {
        "series": "rifle",
        "trophy": {
          "species": "Elk",
          "name": "Thunder Crown",
          "clue": "The old tine fragment",
          "id": "reserve.thunder-crown"
        },
        "index": 5
      }
    ],
    "arc": "Sam revisits five pencil marks on his father's old map and rediscovers their shared trails."
  },
  {
    "id": "serengeti",
    "name": "Serengeti",
    "guide": "Jonas Ndele",
    "sites": [
      "Dry wash",
      "Termite flats",
      "Herd crossing",
      "River bank",
      "Acacia ridge",
      "Open savanna"
    ],
    "species": [
      "Gazelle",
      "Warthog",
      "Wildebeest",
      "Zebra",
      "Lion",
      "Impala",
      "Spotted hyena",
      "Ostrich",
      "African buffalo",
      "Eland",
      "Jackal",
      "Guinea fowl"
    ],
    "chapters": [
      {
        "series": "rifle",
        "trophy": {
          "species": "Gazelle",
          "name": "High Step",
          "clue": "Chipped hoof across the wash",
          "id": "serengeti.high-step"
        },
        "index": 1
      },
      {
        "series": "special",
        "trophy": {
          "species": "Warthog",
          "name": "Red Earth",
          "clue": "Clay-stained tusks",
          "id": "serengeti.red-earth"
        },
        "index": 2
      },
      {
        "series": "rifle",
        "trophy": {
          "species": "Wildebeest",
          "name": "Dust Bell",
          "clue": "A torn bell strap",
          "id": "serengeti.dust-bell"
        },
        "index": 3
      },
      {
        "series": "bow",
        "trophy": {
          "species": "Zebra",
          "name": "Ink River",
          "clue": "Lightning stripe at the bank",
          "id": "serengeti.ink-river"
        },
        "index": 4
      },
      {
        "series": "double-rifle",
        "trophy": {
          "species": "Lion",
          "name": "The Night Watch",
          "clue": "Bell near camp",
          "id": "serengeti.the-night-watch"
        },
        "index": 5
      }
    ],
    "arc": "A missing cattle bell becomes a trail across the savanna. Preserve the separate one-eyed Maneater arc."
  },
  {
    "id": "colorado",
    "name": "Colorado",
    "guide": "June Calder",
    "sites": [
      "Aspen draw",
      "Talus bowl",
      "Alpine meadow",
      "Timber edge",
      "Canyon shelf",
      "Snow pass"
    ],
    "species": [
      "Elk",
      "Mule deer",
      "Bighorn sheep",
      "Mountain lion",
      "Black bear",
      "Pronghorn",
      "Mountain goat",
      "Coyote",
      "Dusky grouse",
      "Snowshoe hare",
      "Marmot"
    ],
    "chapters": [
      {
        "series": "rifle",
        "trophy": {
          "species": "Mule deer",
          "name": "Aspen Split",
          "clue": "Split tine near a carved tree",
          "id": "colorado.aspen-split"
        },
        "index": 1
      },
      {
        "series": "bow",
        "trophy": {
          "species": "Elk",
          "name": "Frost Bugler",
          "clue": "Late call in the bowl",
          "id": "colorado.frost-bugler"
        },
        "index": 2
      },
      {
        "series": "survey",
        "trophy": {
          "species": "Bighorn sheep",
          "name": "Stone Ladder",
          "clue": "Chipped curl above talus",
          "id": "colorado.stone-ladder"
        },
        "index": 3
      },
      {
        "series": "pistol",
        "trophy": {
          "species": "Black bear",
          "name": "Coal Patch",
          "clue": "Pale chest patch at berry slope",
          "id": "colorado.coal-patch"
        },
        "index": 4
      },
      {
        "series": "special",
        "trophy": {
          "species": "Mountain lion",
          "name": "The Ridge Walker",
          "clue": "Tracks outside an abandoned lookout",
          "id": "colorado.the-ridge-walker"
        },
        "index": 5
      }
    ],
    "arc": "June restores her shuttered mountain lookout and resolves the mysterious tracks around it."
  },
  {
    "id": "florida",
    "name": "Florida",
    "guide": "Elena Reyes",
    "sites": [
      "Canal wall",
      "Cypress dome",
      "Sawgrass edge",
      "Hammock",
      "Mangrove creek",
      "Drainage pond"
    ],
    "species": [
      "Green iguana",
      "Burmese python",
      "American alligator",
      "Feral hog",
      "Whitetail",
      "Osceola turkey",
      "Bobcat",
      "Raccoon",
      "Coyote",
      "Mottled duck",
      "Nine-banded armadillo"
    ],
    "chapters": [
      {
        "series": "air-rifle",
        "trophy": {
          "species": "Green iguana",
          "name": "Canal Crown",
          "clue": "Unusually bright crest by the wall",
          "id": "florida.canal-crown"
        },
        "index": 1
      },
      {
        "series": "shotgun",
        "trophy": {
          "species": "Feral hog",
          "name": "Root Breaker",
          "clue": "Recurring damaged seedlings",
          "id": "florida.root-breaker"
        },
        "index": 2
      },
      {
        "series": "bow",
        "trophy": {
          "species": "Osceola turkey",
          "name": "Palmetto Fan",
          "clue": "Distinctive fan silhouette",
          "id": "florida.palmetto-fan"
        },
        "index": 3
      },
      {
        "series": "special",
        "trophy": {
          "species": "Burmese python",
          "name": "The Drainpipe",
          "clue": "Repeated shed skins",
          "id": "florida.the-drainpipe"
        },
        "index": 4
      },
      {
        "series": "rifle",
        "trophy": {
          "species": "American alligator",
          "name": "Old Floodgate",
          "clue": "Scarred back near sluice",
          "id": "florida.old-floodgate"
        },
        "index": 5
      }
    ],
    "arc": "A wetland restoration project uncovers escalating invasive wildlife problems, beginning with Uninvited Guests."
  },
  {
    "id": "okavango",
    "name": "Okavango Delta",
    "guide": "Jonas Ndele / Kago Molefe",
    "sites": [
      "Ferry landing",
      "Reed island",
      "Floodplain",
      "Papyrus channel",
      "Termite island",
      "Elephant path"
    ],
    "species": [
      "Lechwe",
      "Waterbuck",
      "Crocodile",
      "Hippo",
      "Elephant",
      "African buffalo",
      "Sitatunga",
      "Impala",
      "Warthog",
      "African fish eagle",
      "Spur-winged goose"
    ],
    "chapters": [
      {
        "series": "survey",
        "trophy": {
          "species": "Lechwe",
          "name": "Floodmark",
          "clue": "Last dry island",
          "id": "okavango.floodmark"
        },
        "index": 1
      },
      {
        "series": "rifle",
        "trophy": {
          "species": "Waterbuck",
          "name": "The Ferryman",
          "clue": "Hair on ferry rope",
          "id": "okavango.the-ferryman"
        },
        "index": 2
      },
      {
        "series": "special",
        "trophy": {
          "species": "Crocodile",
          "name": "Dead Water",
          "clue": "Wake across the ferry line",
          "id": "okavango.dead-water"
        },
        "index": 3
      },
      {
        "series": "double-rifle",
        "trophy": {
          "species": "Hippo",
          "name": "Drumline",
          "clue": "Damaged hull",
          "id": "okavango.drumline"
        },
        "index": 4
      },
      {
        "series": "heavy-rifle",
        "trophy": {
          "species": "Elephant",
          "name": "The Delta Queen",
          "clue": "Old family migration path",
          "id": "okavango.the-delta-queen"
        },
        "index": 5
      }
    ],
    "arc": "The flooded ferry route links the five existing cases; preserve original evidence and dialogue."
  },
  {
    "id": "brazil",
    "name": "Brazil",
    "guide": "Lia Duarte",
    "sites": [
      "Forest trail",
      "Flooded grove",
      "Sandbar",
      "Ox-bow lake",
      "Palm clearing",
      "River bluff"
    ],
    "species": [
      "Jaguar",
      "Green anaconda",
      "Capybara",
      "Lowland tapir",
      "Caiman",
      "Brocket deer",
      "Collared peccary",
      "Agouti",
      "Paca",
      "Giant anteater",
      "Capuchin monkey"
    ],
    "chapters": [
      {
        "series": "rifle",
        "trophy": {
          "species": "Brocket deer",
          "name": "Red Bank",
          "clue": "Red clay on the legs",
          "id": "brazil.red-bank"
        },
        "index": 1
      },
      {
        "series": "survey",
        "trophy": {
          "species": "Capybara",
          "name": "Reed Admiral",
          "clue": "Unusual pale patch",
          "id": "brazil.reed-admiral"
        },
        "index": 2
      },
      {
        "series": "bow",
        "trophy": {
          "species": "Collared peccary",
          "name": "Root Ledger",
          "clue": "Distinct broken tusk",
          "id": "brazil.root-ledger"
        },
        "index": 3
      },
      {
        "series": "pistol",
        "trophy": {
          "species": "Jaguar",
          "name": "Shadow Crossing",
          "clue": "Rosette pattern on camera",
          "id": "brazil.shadow-crossing"
        },
        "index": 4
      },
      {
        "series": "special",
        "trophy": {
          "species": "Green anaconda",
          "name": "River Devil",
          "clue": "A vanished deer and recurring wake",
          "id": "brazil.river-devil"
        },
        "index": 5
      }
    ],
    "arc": "The routine deer contract is interrupted by the River Devil dragging a deer underwater; a protected introduction becomes the final investigation."
  },
  {
    "id": "canada",
    "name": "Canada",
    "guide": "Nora Baptiste",
    "sites": [
      "Boreal lake",
      "Spruce cut",
      "Muskeg",
      "Gravel bar",
      "Alpine shelf",
      "Old cabin"
    ],
    "species": [
      "Grizzly",
      "Caribou",
      "Gray wolf",
      "Moose",
      "Black bear",
      "Canada lynx",
      "Snowshoe hare",
      "Ruffed grouse",
      "Beaver",
      "Red fox",
      "Wolverine"
    ],
    "chapters": [
      {
        "series": "rifle",
        "trophy": {
          "species": "Caribou",
          "name": "Tundra Lantern",
          "clue": "Distinct branched crown at dusk",
          "id": "canada.tundra-lantern"
        },
        "index": 1
      },
      {
        "series": "survey",
        "trophy": {
          "species": "Moose",
          "name": "Willow Giant",
          "clue": "Broad tracks by the lake",
          "id": "canada.willow-giant"
        },
        "index": 2
      },
      {
        "series": "straight-pull",
        "trophy": {
          "species": "Canada lynx",
          "name": "Snow Velvet",
          "clue": "Unusual ear tuft",
          "id": "canada.snow-velvet"
        },
        "index": 3
      },
      {
        "series": "bow",
        "trophy": {
          "species": "Gray wolf",
          "name": "Ashline",
          "clue": "Pale muzzle on camera",
          "id": "canada.ashline"
        },
        "index": 4
      },
      {
        "series": "special",
        "trophy": {
          "species": "Grizzly",
          "name": "The Cabin Keeper",
          "clue": "Scar across a shoulder",
          "id": "canada.the-cabin-keeper"
        },
        "index": 5
      }
    ],
    "arc": "Nora follows an old winter trail to a cabin her family once maintained."
  },
  {
    "id": "kalahari",
    "name": "Kalahari",
    "guide": "Jonas Ndele / Naledi Dube",
    "sites": [
      "Salt pan",
      "Dune crest",
      "Thorn fence",
      "Dry wash",
      "Waterhole",
      "Rock outcrop"
    ],
    "species": [
      "Oryx",
      "Springbok",
      "Ostrich",
      "Cheetah",
      "Rhino",
      "Leopard",
      "Kudu",
      "Black-backed jackal",
      "Warthog",
      "Eland",
      "Meerkat"
    ],
    "chapters": [
      {
        "series": "rifle",
        "trophy": {
          "species": "Oryx",
          "name": "Long Shadow",
          "clue": "Twin lines in salt",
          "id": "kalahari.long-shadow"
        },
        "index": 1
      },
      {
        "series": "survey",
        "trophy": {
          "species": "Springbok",
          "name": "The Dancer",
          "clue": "Fence-clearing tracks",
          "id": "kalahari.the-dancer"
        },
        "index": 2
      },
      {
        "series": "special",
        "trophy": {
          "species": "Ostrich",
          "name": "Dust Storm",
          "clue": "Feather in the grille",
          "id": "kalahari.dust-storm"
        },
        "index": 3
      },
      {
        "series": "bow",
        "trophy": {
          "species": "Cheetah",
          "name": "The Streak",
          "clue": "Released collar",
          "id": "kalahari.the-streak"
        },
        "index": 4
      },
      {
        "series": "heavy-rifle",
        "trophy": {
          "species": "Rhino",
          "name": "Flint",
          "clue": "Polished stump",
          "id": "kalahari.flint"
        },
        "index": 5
      }
    ],
    "arc": "Retain the existing dry-season breakdown and collar story while building a broader cast of wildlife."
  },
  {
    "id": "texas",
    "name": "Texas",
    "guide": "Wade Salazar",
    "sites": [
      "Mesquite flat",
      "Sorghum field",
      "Ranch pond",
      "Oak mott",
      "Dry creek",
      "Blind ridge"
    ],
    "species": [
      "Feral hog",
      "Axis deer",
      "Whitetail",
      "Collared peccary",
      "Rio Grande turkey",
      "Coyote",
      "Mourning dove",
      "Bobwhite",
      "Black-tailed jackrabbit",
      "Raccoon",
      "Bobcat"
    ],
    "chapters": [
      {
        "series": "rifle",
        "trophy": {
          "species": "Axis deer",
          "name": "Spotted Crown",
          "clue": "Distinct antler fork",
          "id": "texas.spotted-crown"
        },
        "index": 1
      },
      {
        "series": "shotgun",
        "trophy": {
          "species": "Rio Grande turkey",
          "name": "Copper Spur",
          "clue": "Uneven spurs",
          "id": "texas.copper-spur"
        },
        "index": 2
      },
      {
        "series": "bow",
        "trophy": {
          "species": "Whitetail",
          "name": "Fence Rake",
          "clue": "Wide rack at the fence",
          "id": "texas.fence-rake"
        },
        "index": 3
      },
      {
        "series": "ar",
        "trophy": {
          "species": "Coyote",
          "name": "Dust Runner",
          "clue": "Light muzzle on camera",
          "id": "texas.dust-runner"
        },
        "index": 4
      },
      {
        "series": "special",
        "trophy": {
          "species": "Feral hog",
          "name": "The Bulldozer",
          "clue": "Recurring damaged ranch ground",
          "id": "texas.the-bulldozer"
        },
        "index": 5
      }
    ],
    "arc": "Wade's damaged ranch leads to a sustained hog management series and the identification of one old boar."
  },
  {
    "id": "west-congo",
    "name": "Congo",
    "guide": "Jonas Ndele / Amina Moke",
    "sites": [
      "Fruit trail",
      "Salt lick",
      "Logging fork",
      "Cassava edge",
      "Canopy crossing",
      "Swamp trail"
    ],
    "species": [
      "Duiker",
      "Bongo",
      "Okapi",
      "Bushpig",
      "Leopard",
      "Gorilla",
      "Forest elephant",
      "Forest buffalo",
      "Sitatunga",
      "Red river hog",
      "Guereza"
    ],
    "chapters": [
      {
        "series": "survey",
        "trophy": {
          "species": "Duiker",
          "name": "The Whisper",
          "clue": "Fallen fruit moving",
          "id": "west-congo.the-whisper"
        },
        "index": 1
      },
      {
        "series": "rifle",
        "trophy": {
          "species": "Bongo",
          "name": "Ember",
          "clue": "Paired grooves in fresh silt",
          "id": "west-congo.ember"
        },
        "index": 2
      },
      {
        "series": "special",
        "trophy": {
          "species": "Okapi",
          "name": "Cartographer",
          "clue": "Striped legs at a blocked trail",
          "id": "west-congo.cartographer"
        },
        "index": 3
      },
      {
        "series": "bow",
        "trophy": {
          "species": "Bushpig",
          "name": "Night Shift",
          "clue": "Empty root crate",
          "id": "west-congo.night-shift"
        },
        "index": 4
      },
      {
        "series": "rifle",
        "trophy": {
          "species": "Leopard",
          "name": "Canopy King",
          "clue": "A carcass in the tree fork",
          "id": "west-congo.canopy-king"
        },
        "index": 5
      }
    ],
    "arc": "Preserve the existing western logging-road cases; eastern Congo archive and clinic story remain distinct legacy content; optional Silverback storyline."
  },
  {
    "id": "alaska",
    "name": "Alaska",
    "guide": "Ivy Ross",
    "sites": [
      "Salmon stream",
      "Alder slope",
      "Tundra bench",
      "Glacier moraine",
      "Spruce edge",
      "Coastal bluff"
    ],
    "species": [
      "Kodiak bear",
      "Moose",
      "Dall sheep",
      "Caribou",
      "Gray wolf",
      "Red fox",
      "Wolverine",
      "Willow ptarmigan",
      "Snowshoe hare",
      "Black bear"
    ],
    "chapters": [
      {
        "series": "rifle",
        "trophy": {
          "species": "Caribou",
          "name": "Ice Branch",
          "clue": "Unusual crown silhouette",
          "id": "alaska.ice-branch"
        },
        "index": 1
      },
      {
        "series": "survey",
        "trophy": {
          "species": "Dall sheep",
          "name": "White Spiral",
          "clue": "Broken outer curl",
          "id": "alaska.white-spiral"
        },
        "index": 2
      },
      {
        "series": "bow",
        "trophy": {
          "species": "Moose",
          "name": "Alder Crown",
          "clue": "Broad asymmetric palms",
          "id": "alaska.alder-crown"
        },
        "index": 3
      },
      {
        "series": "revolver",
        "trophy": {
          "species": "Gray wolf",
          "name": "Sleet",
          "clue": "Silver muzzle in storm",
          "id": "alaska.sleet"
        },
        "index": 4
      },
      {
        "series": "special",
        "trophy": {
          "species": "Kodiak bear",
          "name": "King of the Tide",
          "clue": "Distinct scar beside stream",
          "id": "alaska.king-of-the-tide"
        },
        "index": 5
      }
    ],
    "arc": "Ivy's supply cache disappears along a shifting river; the final bear encounter resolves the interrupted supply route."
  },
  {
    "id": "australian-outback",
    "name": "Australian Outback",
    "guide": "Tess Warrin",
    "sites": [
      "Red dunes",
      "Station dam",
      "Mulga scrub",
      "Rocky escarpment",
      "Spinifex flats",
      "Dry creek"
    ],
    "species": [
      "Red kangaroo",
      "Feral camel",
      "Dingo",
      "Feral goat",
      "Emu",
      "Feral pig",
      "European rabbit",
      "Red fox",
      "Feral cat",
      "Corella"
    ],
    "chapters": [
      {
        "series": "rifle",
        "trophy": {
          "species": "Emu",
          "name": "Dust Feather",
          "clue": "Distinct feather patch",
          "id": "australian-outback.dust-feather"
        },
        "index": 1
      },
      {
        "series": "air-rifle",
        "trophy": {
          "species": "Feral goat",
          "name": "Red Horn",
          "clue": "Asymmetric horn",
          "id": "australian-outback.red-horn"
        },
        "index": 2
      },
      {
        "series": "special",
        "trophy": {
          "species": "Red kangaroo",
          "name": "Long Stride",
          "clue": "Scarred ear",
          "id": "australian-outback.long-stride"
        },
        "index": 3
      },
      {
        "series": "bow",
        "trophy": {
          "species": "Dingo",
          "name": "Sand Wraith",
          "clue": "Pale tail marking",
          "id": "australian-outback.sand-wraith"
        },
        "index": 4
      },
      {
        "series": "rifle",
        "trophy": {
          "species": "Feral camel",
          "name": "The Long Walk",
          "clue": "Old tracks between dams",
          "id": "australian-outback.the-long-walk"
        },
        "index": 5
      }
    ],
    "arc": "Tess investigates wildlife movements as water points dry out across the station."
  },
  {
    "id": "montana",
    "name": "Montana Wilderness",
    "guide": "Cal Boone",
    "sites": [
      "Lodgepole forest",
      "Elk meadow",
      "Rocky saddle",
      "Creek bend",
      "High ledge",
      "Old ranch"
    ],
    "species": [
      "Grizzly",
      "Elk",
      "Mule deer",
      "Gray wolf",
      "Mountain goat",
      "Bighorn sheep",
      "Pronghorn",
      "Black bear",
      "Coyote",
      "Dusky grouse",
      "Snowshoe hare"
    ],
    "chapters": [
      {
        "series": "lever-action",
        "trophy": {
          "species": "Mule deer",
          "name": "Lodgepole Fork",
          "clue": "Twinned fork at old blaze",
          "id": "montana.lodgepole-fork"
        },
        "index": 1
      },
      {
        "series": "survey",
        "trophy": {
          "species": "Elk",
          "name": "Bronze Bugler",
          "clue": "Distinct call from meadow",
          "id": "montana.bronze-bugler"
        },
        "index": 2
      },
      {
        "series": "falling-block",
        "trophy": {
          "species": "Mountain goat",
          "name": "Cloud Step",
          "clue": "Broken horn tip",
          "id": "montana.cloud-step"
        },
        "index": 3
      },
      {
        "series": "bow",
        "trophy": {
          "species": "Gray wolf",
          "name": "Slate",
          "clue": "Gray saddle patch",
          "id": "montana.slate"
        },
        "index": 4
      },
      {
        "series": "special",
        "trophy": {
          "species": "Grizzly",
          "name": "The Frontier King",
          "clue": "Old claw marks at cabin",
          "id": "montana.the-frontier-king"
        },
        "index": 5
      }
    ],
    "arc": "Cal rebuilds a family camp along a historic trail; heritage series unlocks a collectible lever-action."
  },
  {
    "id": "siberia",
    "name": "Siberian Taiga",
    "guide": "Anya Sokolova",
    "sites": [
      "Pine corridor",
      "Birch marsh",
      "Frozen river",
      "Berry slope",
      "Logging cut",
      "Snow ridge"
    ],
    "species": [
      "Brown bear",
      "Sable",
      "Moose",
      "Eurasian lynx",
      "Siberian musk deer",
      "Wild boar",
      "Gray wolf",
      "Wolverine",
      "Capercaillie",
      "Mountain hare"
    ],
    "chapters": [
      {
        "series": "rifle",
        "trophy": {
          "species": "Sable",
          "name": "Black Silk",
          "clue": "Unusual dark coat",
          "id": "siberia.black-silk"
        },
        "index": 1
      },
      {
        "series": "survey",
        "trophy": {
          "species": "Siberian musk deer",
          "name": "Birch Ghost",
          "clue": "Distinct pale throat",
          "id": "siberia.birch-ghost"
        },
        "index": 2
      },
      {
        "series": "straight-pull",
        "trophy": {
          "species": "Moose",
          "name": "Taiga Crown",
          "clue": "Uneven palms",
          "id": "siberia.taiga-crown"
        },
        "index": 3
      },
      {
        "series": "special",
        "trophy": {
          "species": "Wild boar",
          "name": "Ivory Terror",
          "clue": "Deep rooting and curved tusks",
          "id": "siberia.ivory-terror"
        },
        "index": 4
      },
      {
        "series": "bow",
        "trophy": {
          "species": "Brown bear",
          "name": "Winter Gate",
          "clue": "Old tracks near the river",
          "id": "siberia.winter-gate"
        },
        "index": 5
      }
    ],
    "arc": "Anya reconstructs the route of a long-abandoned forest survey through changing snow."
  },
  {
    "id": "louisiana",
    "name": "Louisiana Bayou",
    "guide": "Remy Landry",
    "sites": [
      "Cypress channel",
      "Marsh blind",
      "Levee",
      "Floating grass",
      "Willow island",
      "Rice edge"
    ],
    "species": [
      "American alligator",
      "Nutria",
      "Feral hog",
      "Bobcat",
      "Wood duck",
      "Mallard",
      "Blue-winged teal",
      "Raccoon",
      "Whitetail",
      "Swamp rabbit",
      "Mottled duck"
    ],
    "chapters": [
      {
        "series": "shotgun",
        "trophy": {
          "species": "Nutria",
          "name": "Levee Chewer",
          "clue": "Fresh bank damage",
          "id": "louisiana.levee-chewer"
        },
        "index": 1
      },
      {
        "series": "air-rifle",
        "trophy": {
          "species": "Wood duck",
          "name": "Cypress Jewel",
          "clue": "Distinct plumage",
          "id": "louisiana.cypress-jewel"
        },
        "index": 2
      },
      {
        "series": "ar",
        "trophy": {
          "species": "Feral hog",
          "name": "Mud King",
          "clue": "Bent trail marker",
          "id": "louisiana.mud-king"
        },
        "index": 3
      },
      {
        "series": "bow",
        "trophy": {
          "species": "Bobcat",
          "name": "Willow Shade",
          "clue": "Pale flank spot",
          "id": "louisiana.willow-shade"
        },
        "index": 4
      },
      {
        "series": "special",
        "trophy": {
          "species": "American alligator",
          "name": "Bayou Anchor",
          "clue": "Scarred tail at landing",
          "id": "louisiana.bayou-anchor"
        },
        "index": 5
      }
    ],
    "arc": "A damaged levee and flooded camp lead Remy through waterfowl and wetland management."
  },
  {
    "id": "new-zealand",
    "name": "New Zealand Highlands",
    "guide": "Aroha Reid",
    "sites": [
      "Tussock basin",
      "Beech gully",
      "Alpine tarn",
      "Scree slope",
      "River terrace",
      "Fern saddle"
    ],
    "species": [
      "Red deer",
      "Himalayan tahr",
      "Chamois",
      "Fallow deer",
      "Feral goat",
      "Feral pig",
      "Sika deer",
      "European rabbit",
      "Brushtail possum",
      "Canada goose"
    ],
    "chapters": [
      {
        "series": "rifle",
        "trophy": {
          "species": "Fallow deer",
          "name": "Fern Palm",
          "clue": "Uneven palms",
          "id": "new-zealand.fern-palm"
        },
        "index": 1
      },
      {
        "series": "bow",
        "trophy": {
          "species": "Chamois",
          "name": "Cloud Needle",
          "clue": "Distinct horn curve",
          "id": "new-zealand.cloud-needle"
        },
        "index": 2
      },
      {
        "series": "survey",
        "trophy": {
          "species": "Himalayan tahr",
          "name": "Golden Mantle",
          "clue": "Old bull at scree",
          "id": "new-zealand.golden-mantle"
        },
        "index": 3
      },
      {
        "series": "falling-block",
        "trophy": {
          "species": "Feral goat",
          "name": "Stone Hook",
          "clue": "Chipped horn",
          "id": "new-zealand.stone-hook"
        },
        "index": 4
      },
      {
        "series": "special",
        "trophy": {
          "species": "Red deer",
          "name": "Crimson Crown",
          "clue": "Exceptional non-typical rack",
          "id": "new-zealand.crimson-crown"
        },
        "index": 5
      }
    ],
    "arc": "Aroha charts the high basins and documents a stag that appears in old lodge records."
  },
  {
    "id": "himalayas",
    "name": "Himalayan Mountains",
    "guide": "Pema Dorje",
    "sites": [
      "Juniper slope",
      "Glacial moraine",
      "Rock ledge",
      "Alpine grass",
      "River notch",
      "High saddle"
    ],
    "species": [
      "Snow leopard",
      "Blue sheep",
      "Wild yak",
      "Himalayan ibex",
      "Musk deer",
      "Himalayan tahr",
      "Tibetan wolf",
      "Himalayan marmot",
      "Himalayan monal",
      "Pika"
    ],
    "chapters": [
      {
        "series": "survey",
        "trophy": {
          "species": "Blue sheep",
          "name": "Blue Stone",
          "clue": "Unusual horn sweep",
          "id": "himalayas.blue-stone"
        },
        "index": 1
      },
      {
        "series": "bow",
        "trophy": {
          "species": "Musk deer",
          "name": "Juniper Shade",
          "clue": "Distinct throat patch",
          "id": "himalayas.juniper-shade"
        },
        "index": 2
      },
      {
        "series": "rifle",
        "trophy": {
          "species": "Himalayan tahr",
          "name": "High Mantle",
          "clue": "Dark mane",
          "id": "himalayas.high-mantle"
        },
        "index": 3
      },
      {
        "series": "special",
        "trophy": {
          "species": "Wild yak",
          "name": "Glacier Ox",
          "clue": "One damaged horn",
          "id": "himalayas.glacier-ox"
        },
        "index": 4
      },
      {
        "series": "rifle",
        "trophy": {
          "species": "Snow leopard",
          "name": "Mountain Phantom",
          "clue": "Recurring pawprints above the pass",
          "id": "himalayas.mountain-phantom"
        },
        "index": 5
      }
    ],
    "arc": "Pema's weather-station route becomes a high-altitude wildlife chronicle."
  },
  {
    "id": "madagascar",
    "name": "Madagascar",
    "guide": "Mialy Ranaivo",
    "sites": [
      "Baobab grove",
      "Dry forest",
      "River strip",
      "Spiny thicket",
      "Rock clearing",
      "Rainforest edge"
    ],
    "species": [
      "Fossa",
      "Greater hedgehog tenrec",
      "Ring-tailed lemur",
      "Bushpig",
      "Helmeted guinea fowl",
      "Verreaux's sifaka",
      "Common tenrec",
      "Madagascar ground boa",
      "Brown lemur",
      "Madagascar flying fox"
    ],
    "chapters": [
      {
        "series": "survey",
        "trophy": {
          "species": "Helmeted guinea fowl",
          "name": "Spotted Drum",
          "clue": "Distinct crest",
          "id": "madagascar.spotted-drum"
        },
        "index": 1
      },
      {
        "series": "small-game",
        "trophy": {
          "species": "Bushpig",
          "name": "Red Root",
          "clue": "Chipped ear",
          "id": "madagascar.red-root"
        },
        "index": 2
      },
      {
        "series": "special",
        "trophy": {
          "species": "Greater hedgehog tenrec",
          "name": "Spine Patch",
          "clue": "Unusual coat pattern",
          "id": "madagascar.spine-patch"
        },
        "index": 3
      },
      {
        "series": "bow",
        "trophy": {
          "species": "Ring-tailed lemur",
          "name": "Ringkeeper",
          "clue": "Distinct tail bands",
          "id": "madagascar.ringkeeper"
        },
        "index": 4
      },
      {
        "series": "rifle",
        "trophy": {
          "species": "Fossa",
          "name": "Baobab Shadow",
          "clue": "Camera silhouette at dusk",
          "id": "madagascar.baobab-shadow"
        },
        "index": 5
      }
    ],
    "arc": "Mialy's survey stations document transitions from dry woodland to rainforest; fictional permits clearly separated."
  },
  {
    "id": "arizona",
    "name": "Arizona Badlands",
    "guide": "Mateo Cruz",
    "sites": [
      "Saguaro wash",
      "Canyon rim",
      "Pinyon slope",
      "Desert spring",
      "Rock shelf",
      "Grass bench"
    ],
    "species": [
      "Coues deer",
      "Collared peccary",
      "Mountain lion",
      "Coyote",
      "Desert bighorn sheep",
      "Mule deer",
      "Gambel's quail",
      "Black-tailed jackrabbit",
      "Bobcat",
      "Gray fox"
    ],
    "chapters": [
      {
        "series": "rifle",
        "trophy": {
          "species": "Coues deer",
          "name": "Cactus Fork",
          "clue": "Distinct brow tine",
          "id": "arizona.cactus-fork"
        },
        "index": 1
      },
      {
        "series": "pistol",
        "trophy": {
          "species": "Collared peccary",
          "name": "Desert Shield",
          "clue": "Old shoulder scar",
          "id": "arizona.desert-shield"
        },
        "index": 2
      },
      {
        "series": "shotgun",
        "trophy": {
          "species": "Gambel's quail",
          "name": "Crown Dot",
          "clue": "Distinct crest",
          "id": "arizona.crown-dot"
        },
        "index": 3
      },
      {
        "series": "bow",
        "trophy": {
          "species": "Desert bighorn sheep",
          "name": "Canyon Spiral",
          "clue": "Deep curl",
          "id": "arizona.canyon-spiral"
        },
        "index": 4
      },
      {
        "series": "special",
        "trophy": {
          "species": "Mountain lion",
          "name": "Red Rim",
          "clue": "Recurring prints along canyon edge",
          "id": "arizona.red-rim"
        },
        "index": 5
      }
    ],
    "arc": "Mateo follows a chain of springs through a drought and a broken trail marker."
  },
  {
    "id": "scotland",
    "name": "Scottish Highlands",
    "guide": "Eilidh Fraser",
    "sites": [
      "Heather moor",
      "Pine glen",
      "Loch edge",
      "Rock crag",
      "Peat hollow",
      "Fern hill"
    ],
    "species": [
      "Red deer",
      "Roe deer",
      "Mountain hare",
      "Red fox",
      "Red grouse",
      "Sika deer",
      "Fallow deer",
      "Wood pigeon",
      "Greylag goose",
      "Rabbit"
    ],
    "chapters": [
      {
        "series": "over-under",
        "trophy": {
          "species": "Roe deer",
          "name": "Heather Fork",
          "clue": "Uneven points",
          "id": "scotland.heather-fork"
        },
        "index": 1
      },
      {
        "series": "survey",
        "trophy": {
          "species": "Red grouse",
          "name": "Moor Ember",
          "clue": "Distinct plumage",
          "id": "scotland.moor-ember"
        },
        "index": 2
      },
      {
        "series": "longbow",
        "trophy": {
          "species": "Mountain hare",
          "name": "White Heather",
          "clue": "Seasonal coat",
          "id": "scotland.white-heather"
        },
        "index": 3
      },
      {
        "series": "rifle",
        "trophy": {
          "species": "Red fox",
          "name": "Peat Brush",
          "clue": "Pale tail tip",
          "id": "scotland.peat-brush"
        },
        "index": 4
      },
      {
        "series": "special",
        "trophy": {
          "species": "Red deer",
          "name": "The Glen Crown",
          "clue": "Old crown stag at the pass",
          "id": "scotland.the-glen-crown"
        },
        "index": 5
      }
    ],
    "arc": "Eilidh reopens an old sporting lodge and retraces its illustrated estate ledger."
  },
  {
    "id": "patagonia",
    "name": "Patagonia",
    "guide": "Lucia Vidal",
    "sites": [
      "Steppe",
      "Beech valley",
      "Lake bank",
      "Rock bluff",
      "Wind saddle",
      "River grass"
    ],
    "species": [
      "Puma",
      "Guanaco",
      "Red deer",
      "Feral hog",
      "Lesser rhea",
      "Patagonian mara",
      "Gray fox",
      "European hare",
      "Upland goose",
      "Armadillo"
    ],
    "chapters": [
      {
        "series": "rifle",
        "trophy": {
          "species": "Guanaco",
          "name": "Wind Sail",
          "clue": "Distinct neck patch",
          "id": "patagonia.wind-sail"
        },
        "index": 1
      },
      {
        "series": "bow",
        "trophy": {
          "species": "Lesser rhea",
          "name": "Grass Runner",
          "clue": "Unusual feather pattern",
          "id": "patagonia.grass-runner"
        },
        "index": 2
      },
      {
        "series": "survey",
        "trophy": {
          "species": "Feral hog",
          "name": "Root Sail",
          "clue": "Split ear",
          "id": "patagonia.root-sail"
        },
        "index": 3
      },
      {
        "series": "special",
        "trophy": {
          "species": "Red deer",
          "name": "Southern Crown",
          "clue": "Asymmetric antlers",
          "id": "patagonia.southern-crown"
        },
        "index": 4
      },
      {
        "series": "rifle",
        "trophy": {
          "species": "Puma",
          "name": "Windline",
          "clue": "Pawprints by a survey marker",
          "id": "patagonia.windline"
        },
        "index": 5
      }
    ],
    "arc": "Lucia's lost wind survey links open steppe to sheltered forest."
  },
  {
    "id": "india",
    "name": "Indian Jungle",
    "guide": "Dev Mehta",
    "sites": [
      "Sal forest",
      "River grass",
      "Bamboo brake",
      "Dry ridge",
      "Waterhole",
      "Teak edge"
    ],
    "species": [
      "Tiger",
      "Gaur",
      "Sambar",
      "Nilgai",
      "Wild boar",
      "Chital",
      "Muntjac",
      "Sloth bear",
      "Leopard",
      "Peafowl",
      "Jackal"
    ],
    "chapters": [
      {
        "series": "survey",
        "trophy": {
          "species": "Chital",
          "name": "Spotted Banner",
          "clue": "Distinct rack",
          "id": "india.spotted-banner"
        },
        "index": 1
      },
      {
        "series": "rifle",
        "trophy": {
          "species": "Sambar",
          "name": "Dark Fork",
          "clue": "Old antler break",
          "id": "india.dark-fork"
        },
        "index": 2
      },
      {
        "series": "bow",
        "trophy": {
          "species": "Nilgai",
          "name": "Blue Sentinel",
          "clue": "Pale flank",
          "id": "india.blue-sentinel"
        },
        "index": 3
      },
      {
        "series": "special",
        "trophy": {
          "species": "Gaur",
          "name": "Iron Brow",
          "clue": "Uneven horn",
          "id": "india.iron-brow"
        },
        "index": 4
      },
      {
        "series": "heavy-rifle",
        "trophy": {
          "species": "Tiger",
          "name": "Black Sultan",
          "clue": "Fictional melanistic coat",
          "id": "india.black-sultan"
        },
        "index": 5
      }
    ],
    "arc": "Dev's camera records reveal an unusual coat and a missing survey station; use fictional game permits."
  },
  {
    "id": "yukon",
    "name": "Yukon Territory",
    "guide": "Mack Ellis",
    "sites": [
      "Willow flat",
      "River gravel",
      "Spruce ridge",
      "Rock shoulder",
      "Tundra pass",
      "Cabin lake"
    ],
    "species": [
      "Moose",
      "Caribou",
      "Gray wolf",
      "Black bear",
      "Dall sheep",
      "Grizzly",
      "Wolverine",
      "Canada lynx",
      "Snowshoe hare",
      "Ptarmigan"
    ],
    "chapters": [
      {
        "series": "rifle",
        "trophy": {
          "species": "Black bear",
          "name": "Berry Patch",
          "clue": "Cream chest mark",
          "id": "yukon.berry-patch"
        },
        "index": 1
      },
      {
        "series": "survey",
        "trophy": {
          "species": "Caribou",
          "name": "Pale Branch",
          "clue": "Uneven brow palms",
          "id": "yukon.pale-branch"
        },
        "index": 2
      },
      {
        "series": "bow",
        "trophy": {
          "species": "Dall sheep",
          "name": "White Arch",
          "clue": "Chipped curl",
          "id": "yukon.white-arch"
        },
        "index": 3
      },
      {
        "series": "revolver",
        "trophy": {
          "species": "Moose",
          "name": "River Palm",
          "clue": "Distinct wide palms",
          "id": "yukon.river-palm"
        },
        "index": 4
      },
      {
        "series": "special",
        "trophy": {
          "species": "Gray wolf",
          "name": "The Long Trail",
          "clue": "Recurring pack-camera identity",
          "id": "yukon.the-long-trail"
        },
        "index": 5
      }
    ],
    "arc": "Mack reconstructs a missing route map from river and tundra observations."
  },
  {
    "id": "egypt",
    "name": "Egyptian Desert",
    "guide": "Nadia Farouk",
    "sites": [
      "Wadi mouth",
      "Sandstone ledge",
      "Desert well",
      "Gravel plain",
      "Dune edge",
      "Oasis scrub"
    ],
    "species": [
      "Nubian ibex",
      "Dorcas gazelle",
      "Fennec fox",
      "Striped hyena",
      "Cape hare",
      "Golden jackal",
      "Desert monitor",
      "Sandgrouse",
      "Barbary sheep",
      "Wildcat"
    ],
    "chapters": [
      {
        "series": "survey",
        "trophy": {
          "species": "Dorcas gazelle",
          "name": "Mirage",
          "clue": "Pale facial stripe",
          "id": "egypt.mirage"
        },
        "index": 1
      },
      {
        "series": "rifle",
        "trophy": {
          "species": "Cape hare",
          "name": "Sand Stitch",
          "clue": "Distinct ear",
          "id": "egypt.sand-stitch"
        },
        "index": 2
      },
      {
        "series": "air-rifle",
        "trophy": {
          "species": "Striped hyena",
          "name": "Dune Stripe",
          "clue": "Distinct stripe pattern",
          "id": "egypt.dune-stripe"
        },
        "index": 3
      },
      {
        "series": "bow",
        "trophy": {
          "species": "Barbary sheep",
          "name": "Red Mane",
          "clue": "Older shaggy ram",
          "id": "egypt.red-mane"
        },
        "index": 4
      },
      {
        "series": "special",
        "trophy": {
          "species": "Nubian ibex",
          "name": "The Wadi Crown",
          "clue": "Long backward horns",
          "id": "egypt.the-wadi-crown"
        },
        "index": 5
      }
    ],
    "arc": "Nadia's old well records reveal a seasonal route through the wadis."
  },
  {
    "id": "black-forest",
    "name": "German Black Forest",
    "guide": "Lena Weber",
    "sites": [
      "Beech stand",
      "Spruce hollow",
      "Meadow edge",
      "Stream bridge",
      "Oak mast",
      "Forest road"
    ],
    "species": [
      "Wild boar",
      "Red deer",
      "Roe deer",
      "Red fox",
      "European badger",
      "Fallow deer",
      "European hare",
      "Pine marten",
      "Wood pigeon",
      "Capercaillie"
    ],
    "chapters": [
      {
        "series": "combination-gun",
        "trophy": {
          "species": "Roe deer",
          "name": "Beech Fork",
          "clue": "Asymmetric crown",
          "id": "black-forest.beech-fork"
        },
        "index": 1
      },
      {
        "series": "survey",
        "trophy": {
          "species": "Red fox",
          "name": "Copper Brush",
          "clue": "Dark tail band",
          "id": "black-forest.copper-brush"
        },
        "index": 2
      },
      {
        "series": "crossbow",
        "trophy": {
          "species": "Fallow deer",
          "name": "Forest Palm",
          "clue": "Wide palm",
          "id": "black-forest.forest-palm"
        },
        "index": 3
      },
      {
        "series": "rifle",
        "trophy": {
          "species": "Wild boar",
          "name": "The Mast King",
          "clue": "Recurring root beds",
          "id": "black-forest.the-mast-king"
        },
        "index": 4
      },
      {
        "series": "special",
        "trophy": {
          "species": "Red deer",
          "name": "Clocktower Crown",
          "clue": "Distinct tine beside old road",
          "id": "black-forest.clocktower-crown"
        },
        "index": 5
      }
    ],
    "arc": "Lena traces wildlife around a reclaimed logging route and family clockmaker's old forest diary."
  },
  {
    "id": "mexico",
    "name": "Mexico Sierra Madre",
    "guide": "Rafael Vega",
    "sites": [
      "Oak canyon",
      "Pine slope",
      "Agave flat",
      "Creek bend",
      "Rock pass",
      "Forest clearing"
    ],
    "species": [
      "Coues deer",
      "Jaguar",
      "Collared peccary",
      "Wild turkey",
      "Black bear",
      "Mule deer",
      "Coati",
      "Gray fox",
      "Coyote",
      "Montezuma quail"
    ],
    "chapters": [
      {
        "series": "rifle",
        "trophy": {
          "species": "Coues deer",
          "name": "Agave Fork",
          "clue": "Uneven brow",
          "id": "mexico.agave-fork"
        },
        "index": 1
      },
      {
        "series": "shotgun",
        "trophy": {
          "species": "Wild turkey",
          "name": "Sierra Fan",
          "clue": "Distinct feather band",
          "id": "mexico.sierra-fan"
        },
        "index": 2
      },
      {
        "series": "bow",
        "trophy": {
          "species": "Collared peccary",
          "name": "Rock Shield",
          "clue": "Scarred shoulder",
          "id": "mexico.rock-shield"
        },
        "index": 3
      },
      {
        "series": "special",
        "trophy": {
          "species": "Black bear",
          "name": "Pine Ember",
          "clue": "Pale chest",
          "id": "mexico.pine-ember"
        },
        "index": 4
      },
      {
        "series": "pistol",
        "trophy": {
          "species": "Jaguar",
          "name": "The Canyon Rosette",
          "clue": "Recognizable camera pattern",
          "id": "mexico.the-canyon-rosette"
        },
        "index": 5
      }
    ],
    "arc": "Rafael surveys old canyon routes and identifies the cat repeatedly appearing near his camera posts."
  },
  {
    "id": "indonesia",
    "name": "Indonesian Rainforest",
    "guide": "Sari Putri",
    "sites": [
      "River bank",
      "Forest gap",
      "Rattan trail",
      "Mud wallow",
      "Ridge forest",
      "Waterfall"
    ],
    "species": [
      "Sumatran tiger",
      "Malayan tapir",
      "Sun bear",
      "Reticulated python",
      "Sambar",
      "Wild boar",
      "Muntjac",
      "Siamang",
      "Malay porcupine",
      "Great argus"
    ],
    "chapters": [
      {
        "series": "survey",
        "trophy": {
          "species": "Muntjac",
          "name": "Rattan Horn",
          "clue": "Distinct small crown",
          "id": "indonesia.rattan-horn"
        },
        "index": 1
      },
      {
        "series": "bow",
        "trophy": {
          "species": "Sambar",
          "name": "River Fork",
          "clue": "Broken tine",
          "id": "indonesia.river-fork"
        },
        "index": 2
      },
      {
        "series": "special",
        "trophy": {
          "species": "Sun bear",
          "name": "Crescent",
          "clue": "Unique chest marking",
          "id": "indonesia.crescent"
        },
        "index": 3
      },
      {
        "series": "rifle",
        "trophy": {
          "species": "Reticulated python",
          "name": "Rain Pattern",
          "clue": "Recognizable scales",
          "id": "indonesia.rain-pattern"
        },
        "index": 4
      },
      {
        "series": "pistol",
        "trophy": {
          "species": "Sumatran tiger",
          "name": "Rain King",
          "clue": "Distinct flank stripe",
          "id": "indonesia.rain-king"
        },
        "index": 5
      }
    ],
    "arc": "Sari replaces washed-out camera posts and pieces together a recurring tiger's route."
  },
  {
    "id": "wyoming",
    "name": "Wyoming Plains",
    "guide": "Dale Mercer",
    "sites": [
      "Sage flat",
      "Badland rim",
      "Grass basin",
      "Creek draw",
      "Pine island",
      "Windmill"
    ],
    "species": [
      "Pronghorn",
      "Bison",
      "Mule deer",
      "Elk",
      "Coyote",
      "Bighorn sheep",
      "Greater sage-grouse",
      "Prairie dog",
      "Black-tailed jackrabbit",
      "Bobcat"
    ],
    "chapters": [
      {
        "series": "lever-action",
        "trophy": {
          "species": "Pronghorn",
          "name": "Sage Crown",
          "clue": "Uneven prongs",
          "id": "wyoming.sage-crown"
        },
        "index": 1
      },
      {
        "series": "small-game",
        "trophy": {
          "species": "Mule deer",
          "name": "Draw Fork",
          "clue": "Forked brow",
          "id": "wyoming.draw-fork"
        },
        "index": 2
      },
      {
        "series": "rifle",
        "trophy": {
          "species": "Elk",
          "name": "Windmill Bugler",
          "clue": "Distinct call",
          "id": "wyoming.windmill-bugler"
        },
        "index": 3
      },
      {
        "series": "falling-block",
        "trophy": {
          "species": "Coyote",
          "name": "Prairie Ash",
          "clue": "Pale muzzle",
          "id": "wyoming.prairie-ash"
        },
        "index": 4
      },
      {
        "series": "special",
        "trophy": {
          "species": "Bison",
          "name": "The Old Range",
          "clue": "Scarred horn and old trail",
          "id": "wyoming.the-old-range"
        },
        "index": 5
      }
    ],
    "arc": "Dale follows survey stakes from an old ranch boundary to a forgotten grassland route."
  },
  {
    "id": "bushveld",
    "name": "South African Bushveld",
    "guide": "Thandi Maseko",
    "sites": [
      "Thornveld",
      "Rock kopje",
      "Water pan",
      "Mopane grove",
      "Grass flat",
      "River thicket"
    ],
    "species": [
      "Kudu",
      "Sable antelope",
      "African buffalo",
      "Nyala",
      "White rhino",
      "Impala",
      "Warthog",
      "Giraffe",
      "Waterbuck",
      "Leopard",
      "Guinea fowl"
    ],
    "chapters": [
      {
        "series": "rifle",
        "trophy": {
          "species": "Nyala",
          "name": "Copper Spiral",
          "clue": "Distinct horn curve",
          "id": "bushveld.copper-spiral"
        },
        "index": 1
      },
      {
        "series": "bow",
        "trophy": {
          "species": "Kudu",
          "name": "The Twisted Stair",
          "clue": "Large spiral pair",
          "id": "bushveld.the-twisted-stair"
        },
        "index": 2
      },
      {
        "series": "survey",
        "trophy": {
          "species": "Sable antelope",
          "name": "Black Arc",
          "clue": "Uneven sweep",
          "id": "bushveld.black-arc"
        },
        "index": 3
      },
      {
        "series": "double-rifle",
        "trophy": {
          "species": "African buffalo",
          "name": "Iron Boss",
          "clue": "Distinct horn boss",
          "id": "bushveld.iron-boss"
        },
        "index": 4
      },
      {
        "series": "special",
        "trophy": {
          "species": "White rhino",
          "name": "The Stone Sentinel",
          "clue": "Old rubbing post",
          "id": "bushveld.the-stone-sentinel"
        },
        "index": 5
      }
    ],
    "arc": "Thandi follows a historic water network through thornveld and restores abandoned survey markers."
  },
  {
    "id": "mongolia",
    "name": "Mongolian Steppe",
    "guide": "Bat Erdene",
    "sites": [
      "Open steppe",
      "Rock fold",
      "River grass",
      "Dry basin",
      "High ridge",
      "Marmot hill"
    ],
    "species": [
      "Argali",
      "Mongolian gazelle",
      "Gray wolf",
      "Siberian ibex",
      "Marmot",
      "Corsac fox",
      "Pallas's cat",
      "Tolai hare",
      "Goitered gazelle",
      "Wild camel"
    ],
    "chapters": [
      {
        "series": "recurve",
        "trophy": {
          "species": "Mongolian gazelle",
          "name": "Grass Arrow",
          "clue": "Distinct ear",
          "id": "mongolia.grass-arrow"
        },
        "index": 1
      },
      {
        "series": "survey",
        "trophy": {
          "species": "Marmot",
          "name": "Steppe Watch",
          "clue": "Unusual coat",
          "id": "mongolia.steppe-watch"
        },
        "index": 2
      },
      {
        "series": "rifle",
        "trophy": {
          "species": "Siberian ibex",
          "name": "Rock Saber",
          "clue": "Chipped tip",
          "id": "mongolia.rock-saber"
        },
        "index": 3
      },
      {
        "series": "longbow",
        "trophy": {
          "species": "Argali",
          "name": "Sky Curl",
          "clue": "Broad asymmetric spiral",
          "id": "mongolia.sky-curl"
        },
        "index": 4
      },
      {
        "series": "special",
        "trophy": {
          "species": "Gray wolf",
          "name": "Wind Keeper",
          "clue": "Recognizable saddle coat",
          "id": "mongolia.wind-keeper"
        },
        "index": 5
      }
    ],
    "arc": "Bat's family route across the steppe becomes a survey of seasonal migrations."
  },
  {
    "id": "appalachia",
    "name": "Appalachian Mountains",
    "guide": "Rowan Hale",
    "sites": [
      "Rhododendron hollow",
      "Oak ridge",
      "Creek ford",
      "Old orchard",
      "Fern gap",
      "Fire road"
    ],
    "species": [
      "Black bear",
      "Whitetail",
      "Eastern wild turkey",
      "Bobcat",
      "Ruffed grouse",
      "Gray squirrel",
      "Eastern cottontail",
      "Raccoon",
      "Gray fox",
      "Coyote"
    ],
    "chapters": [
      {
        "series": "flintlock",
        "trophy": {
          "species": "Ruffed grouse",
          "name": "Fern Drum",
          "clue": "Distinct plumage",
          "id": "appalachia.fern-drum"
        },
        "index": 1
      },
      {
        "series": "shotgun",
        "trophy": {
          "species": "Eastern wild turkey",
          "name": "Ridge Fan",
          "clue": "Unusual tail band",
          "id": "appalachia.ridge-fan"
        },
        "index": 2
      },
      {
        "series": "longbow",
        "trophy": {
          "species": "Whitetail",
          "name": "Orchard Crown",
          "clue": "Forked rack",
          "id": "appalachia.orchard-crown"
        },
        "index": 3
      },
      {
        "series": "survey",
        "trophy": {
          "species": "Bobcat",
          "name": "Hollow Shade",
          "clue": "Distinct flank markings",
          "id": "appalachia.hollow-shade"
        },
        "index": 4
      },
      {
        "series": "special",
        "trophy": {
          "species": "Black bear",
          "name": "The Founder's Legacy",
          "clue": "Chest mark beside old homestead",
          "id": "appalachia.the-founders-legacy"
        },
        "index": 5
      }
    ],
    "arc": "Rowan restores an old family homestead and its pioneer-era field journal."
  },
  {
    "id": "tasmania",
    "name": "Tasmania",
    "guide": "Mara Doyle",
    "sites": [
      "Eucalypt edge",
      "Button grass",
      "Fern gully",
      "Coastal scrub",
      "Creek fern",
      "High pasture"
    ],
    "species": [
      "Wombat",
      "Bennett's wallaby",
      "Tasmanian devil",
      "Brushtail possum",
      "Fallow deer",
      "Pademelon",
      "European rabbit",
      "Eastern quoll",
      "Forest raven",
      "Wild turkey"
    ],
    "chapters": [
      {
        "series": "survey",
        "trophy": {
          "species": "Bennett's wallaby",
          "name": "Fern Jumper",
          "clue": "Distinct ear",
          "id": "tasmania.fern-jumper"
        },
        "index": 1
      },
      {
        "series": "air-rifle",
        "trophy": {
          "species": "Fallow deer",
          "name": "Island Palm",
          "clue": "Uneven palm",
          "id": "tasmania.island-palm"
        },
        "index": 2
      },
      {
        "series": "small-game",
        "trophy": {
          "species": "Wombat",
          "name": "Grass Burrow",
          "clue": "Recognizable coat",
          "id": "tasmania.grass-burrow"
        },
        "index": 3
      },
      {
        "series": "bow",
        "trophy": {
          "species": "Eastern quoll",
          "name": "Star Patch",
          "clue": "Distinct spots",
          "id": "tasmania.star-patch"
        },
        "index": 4
      },
      {
        "series": "special",
        "trophy": {
          "species": "Tasmanian devil",
          "name": "Night Ember",
          "clue": "Unique chest band",
          "id": "tasmania.night-ember"
        },
        "index": 5
      }
    ],
    "arc": "Mara records nocturnal camera visitors while a storm damages the island's trails."
  },
  {
    "id": "norway",
    "name": "Norwegian Fjords",
    "guide": "Ingrid Solberg",
    "sites": [
      "Birch slope",
      "Fjord meadow",
      "Pine ridge",
      "Snow saddle",
      "Lake edge",
      "Rock bench"
    ],
    "species": [
      "Moose",
      "Reindeer",
      "Eurasian lynx",
      "Red deer",
      "Red fox",
      "Mountain hare",
      "Willow ptarmigan",
      "Capercaillie",
      "Wolverine",
      "Roe deer"
    ],
    "chapters": [
      {
        "series": "straight-pull",
        "trophy": {
          "species": "Roe deer",
          "name": "Birch Fork",
          "clue": "Unequal points",
          "id": "norway.birch-fork"
        },
        "index": 1
      },
      {
        "series": "survey",
        "trophy": {
          "species": "Reindeer",
          "name": "Fjord Crown",
          "clue": "Distinct brow palm",
          "id": "norway.fjord-crown"
        },
        "index": 2
      },
      {
        "series": "shotgun",
        "trophy": {
          "species": "Red deer",
          "name": "Snow Stag",
          "clue": "Asymmetric crown",
          "id": "norway.snow-stag"
        },
        "index": 3
      },
      {
        "series": "bow",
        "trophy": {
          "species": "Eurasian lynx",
          "name": "Ice Tuft",
          "clue": "Distinct ear tufts",
          "id": "norway.ice-tuft"
        },
        "index": 4
      },
      {
        "series": "special",
        "trophy": {
          "species": "Moose",
          "name": "North Lantern",
          "clue": "Broad palms at twilight",
          "id": "norway.north-lantern"
        },
        "index": 5
      }
    ],
    "arc": "Ingrid follows an old mountain rescue route and its weather-marked shelters."
  },
  {
    "id": "rift-valley",
    "name": "Kenyan Rift Valley",
    "guide": "Jonas Ndele",
    "sites": [
      "Dry pass",
      "Thorn trees",
      "Salt truck bend",
      "Lookout grove",
      "Bus road",
      "Escarpment"
    ],
    "species": [
      "Impala",
      "Kudu",
      "Eland",
      "Leopard",
      "Buffalo",
      "Giraffe",
      "Zebra",
      "Lion",
      "Rhino",
      "Ostrich",
      "Baboon",
      "Warthog",
      "Gazelle",
      "Hyena"
    ],
    "chapters": [
      {
        "series": "survey",
        "trophy": {
          "species": "Impala",
          "name": "The Acrobat",
          "clue": "Matched chipped hoof prints",
          "id": "rift-valley.the-acrobat"
        },
        "index": 1
      },
      {
        "series": "muzzleloader",
        "trophy": {
          "species": "Kudu",
          "name": "Corkscrew",
          "clue": "Spiral bark scratches",
          "id": "rift-valley.corkscrew"
        },
        "index": 2
      },
      {
        "series": "rifle",
        "trophy": {
          "species": "Eland",
          "name": "The Passenger",
          "clue": "Salt-truck tracks",
          "id": "rift-valley.the-passenger"
        },
        "index": 3
      },
      {
        "series": "special",
        "trophy": {
          "species": "Leopard",
          "name": "Sundown",
          "clue": "Branch above lookout",
          "id": "rift-valley.sundown"
        },
        "index": 4
      },
      {
        "series": "heavy-rifle",
        "trophy": {
          "species": "Buffalo",
          "name": "The Tollkeeper",
          "clue": "Blocked bus road",
          "id": "rift-valley.the-tollkeeper"
        },
        "index": 5
      }
    ],
    "arc": "Retain the existing pass and school bus storyline; extend it with the approved black-powder series."
  },
  {
    "id": "california",
    "name": "California Coast",
    "guide": "Sofia Hart",
    "sites": [
      "Oak savanna",
      "Coastal bluff",
      "Chaparral",
      "Creek canyon",
      "Redwood edge",
      "Grass pasture"
    ],
    "species": [
      "Blacktail deer",
      "Tule elk",
      "Feral hog",
      "Mountain lion",
      "California quail",
      "Bobcat",
      "Coyote",
      "Wild turkey",
      "Brush rabbit",
      "Gray fox"
    ],
    "chapters": [
      {
        "series": "shotgun",
        "trophy": {
          "species": "California quail",
          "name": "Valley Crest",
          "clue": "Distinct plume",
          "id": "california.valley-crest"
        },
        "index": 1
      },
      {
        "series": "bow",
        "trophy": {
          "species": "Blacktail deer",
          "name": "Oak Fork",
          "clue": "Unequal fork",
          "id": "california.oak-fork"
        },
        "index": 2
      },
      {
        "series": "ar",
        "trophy": {
          "species": "Feral hog",
          "name": "Chaparral Root",
          "clue": "Notched ear",
          "id": "california.chaparral-root"
        },
        "index": 3
      },
      {
        "series": "rifle",
        "trophy": {
          "species": "Tule elk",
          "name": "Coastal Crown",
          "clue": "Broad crown",
          "id": "california.coastal-crown"
        },
        "index": 4
      },
      {
        "series": "special",
        "trophy": {
          "species": "Mountain lion",
          "name": "Bluff Walker",
          "clue": "Recurring camera prints",
          "id": "california.bluff-walker"
        },
        "index": 5
      }
    ],
    "arc": "Sofia tracks wildlife through seasonal fog and a coastal corridor restoration."
  },
  {
    "id": "central-asian-desert",
    "name": "Central Asian Desert",
    "guide": "Aida Karim",
    "sites": [
      "Clay pan",
      "Gravel ridge",
      "Saxaul scrub",
      "Desert spring",
      "Dune corridor",
      "Rock basin"
    ],
    "species": [
      "Saiga",
      "Goitered gazelle",
      "Wild camel",
      "Gray wolf",
      "Corsac fox",
      "Tolai hare",
      "Asian wild ass",
      "Desert monitor",
      "Sandgrouse",
      "Argali"
    ],
    "chapters": [
      {
        "series": "survey",
        "trophy": {
          "species": "Goitered gazelle",
          "name": "Saxaul Horn",
          "clue": "Distinct horn",
          "id": "central-asian-desert.saxaul-horn"
        },
        "index": 1
      },
      {
        "series": "rifle",
        "trophy": {
          "species": "Corsac fox",
          "name": "Dust Brush",
          "clue": "Pale tail",
          "id": "central-asian-desert.dust-brush"
        },
        "index": 2
      },
      {
        "series": "recurve",
        "trophy": {
          "species": "Saiga",
          "name": "Wind Nose",
          "clue": "Distinct horn symmetry",
          "id": "central-asian-desert.wind-nose"
        },
        "index": 3
      },
      {
        "series": "air-rifle",
        "trophy": {
          "species": "Wild camel",
          "name": "Salt Caravan",
          "clue": "Recognizable old coat",
          "id": "central-asian-desert.salt-caravan"
        },
        "index": 4
      },
      {
        "series": "special",
        "trophy": {
          "species": "Asian wild ass",
          "name": "The Last Spring",
          "clue": "Recurring waterhole visitor",
          "id": "central-asian-desert.the-last-spring"
        },
        "index": 5
      }
    ],
    "arc": "Aida reconstructs historic spring records through a season of changing water access."
  },
  {
    "id": "spain",
    "name": "Spanish Countryside",
    "guide": "Isabel Ruiz",
    "sites": [
      "Olive grove",
      "Rock crag",
      "Oak dehesa",
      "Dry ravine",
      "Meadow edge",
      "Pine saddle"
    ],
    "species": [
      "Iberian ibex",
      "Red deer",
      "Wild boar",
      "Mouflon",
      "European rabbit",
      "Red-legged partridge",
      "Roe deer",
      "Fallow deer",
      "Red fox",
      "Iberian hare"
    ],
    "chapters": [
      {
        "series": "over-under",
        "trophy": {
          "species": "Red-legged partridge",
          "name": "Red Spur",
          "clue": "Distinct leg color",
          "id": "spain.red-spur"
        },
        "index": 1
      },
      {
        "series": "survey",
        "trophy": {
          "species": "Mouflon",
          "name": "Oak Spiral",
          "clue": "Curled horn",
          "id": "spain.oak-spiral"
        },
        "index": 2
      },
      {
        "series": "rifle",
        "trophy": {
          "species": "Wild boar",
          "name": "Olive Root",
          "clue": "Broken tusk",
          "id": "spain.olive-root"
        },
        "index": 3
      },
      {
        "series": "bow",
        "trophy": {
          "species": "Red deer",
          "name": "Dehesa Crown",
          "clue": "Unusual tines",
          "id": "spain.dehesa-crown"
        },
        "index": 4
      },
      {
        "series": "special",
        "trophy": {
          "species": "Iberian ibex",
          "name": "The Crag King",
          "clue": "Asymmetric horn sweep",
          "id": "spain.the-crag-king"
        },
        "index": 5
      }
    ],
    "arc": "Isabel restores her family's hillside trail and seasonal observation log."
  },
  {
    "id": "mississippi",
    "name": "Mississippi Delta",
    "guide": "Ellis Reed",
    "sites": [
      "Flooded timber",
      "Marsh blind",
      "Rice field",
      "Levee",
      "Oak flat",
      "Oxbow"
    ],
    "species": [
      "Mallard",
      "Wood duck",
      "Blue-winged teal",
      "Canada goose",
      "Whitetail",
      "Feral hog",
      "American alligator",
      "Raccoon",
      "Bobcat",
      "Eastern wild turkey",
      "Swamp rabbit",
      "Gray squirrel"
    ],
    "chapters": [
      {
        "series": "shotgun",
        "trophy": {
          "species": "Wood duck",
          "name": "Timber Jewel",
          "clue": "Distinct plumage",
          "id": "mississippi.timber-jewel"
        },
        "index": 1
      },
      {
        "series": "shotgun",
        "trophy": {
          "species": "Mallard",
          "name": "Green Banner",
          "clue": "Recognizable feather pattern",
          "id": "mississippi.green-banner"
        },
        "index": 2
      },
      {
        "series": "survey",
        "trophy": {
          "species": "Eastern wild turkey",
          "name": "Oak Drummer",
          "clue": "Unequal beard",
          "id": "mississippi.oak-drummer"
        },
        "index": 3
      },
      {
        "series": "ar",
        "trophy": {
          "species": "Feral hog",
          "name": "Levee Breaker",
          "clue": "Recurring root damage",
          "id": "mississippi.levee-breaker"
        },
        "index": 4
      },
      {
        "series": "bow",
        "trophy": {
          "species": "Whitetail",
          "name": "Delta Crown",
          "clue": "Distinct rack near oxbow",
          "id": "mississippi.delta-crown"
        },
        "index": 5
      }
    ],
    "arc": "Ellis rebuilds his flood-damaged duck blind and follows shifting birds and wildlife as water recedes."
  },
  {
    "id": "borneo",
    "name": "Borneo Rainforest",
    "guide": "Nina Liew",
    "sites": [
      "Dipterocarp forest",
      "River mud",
      "Peat swamp",
      "Fruit gap",
      "Ridge trail",
      "Bamboo edge"
    ],
    "species": [
      "Orangutan",
      "Sunda clouded leopard",
      "Bearded pig",
      "Sun bear",
      "Sambar",
      "Muntjac",
      "Proboscis monkey",
      "Binturong",
      "Reticulated python",
      "Hornbill"
    ],
    "chapters": [
      {
        "series": "survey",
        "trophy": {
          "species": "Bearded pig",
          "name": "Peat Bristle",
          "clue": "Distinct beard",
          "id": "borneo.peat-bristle"
        },
        "index": 1
      },
      {
        "series": "bow",
        "trophy": {
          "species": "Muntjac",
          "name": "Forest Bell",
          "clue": "Distinct antler fork",
          "id": "borneo.forest-bell"
        },
        "index": 2
      },
      {
        "series": "special",
        "trophy": {
          "species": "Sun bear",
          "name": "Golden Crescent",
          "clue": "Chest crescent",
          "id": "borneo.golden-crescent"
        },
        "index": 3
      },
      {
        "series": "blowgun",
        "trophy": {
          "species": "Sambar",
          "name": "River Crown",
          "clue": "Broken tine",
          "id": "borneo.river-crown"
        },
        "index": 4
      },
      {
        "series": "rifle",
        "trophy": {
          "species": "Sunda clouded leopard",
          "name": "Canopy Clouds",
          "clue": "Recognizable markings",
          "id": "borneo.canopy-clouds"
        },
        "index": 5
      }
    ],
    "arc": "Nina's fallen camera network documents a peat-swamp wildlife corridor; protect survey species."
  },
  {
    "id": "british-columbia",
    "name": "British Columbia",
    "guide": "Avery Chen",
    "sites": [
      "Cedar forest",
      "Salmon river",
      "Alpine shelf",
      "Clearcut edge",
      "Lake shore",
      "Rock chute"
    ],
    "species": [
      "Grizzly",
      "Mountain goat",
      "Black bear",
      "Elk",
      "Mountain lion",
      "Mule deer",
      "Gray wolf",
      "Wolverine",
      "Canada lynx",
      "Ruffed grouse"
    ],
    "chapters": [
      {
        "series": "rifle",
        "trophy": {
          "species": "Elk",
          "name": "Cedar Bugler",
          "clue": "Distinct call",
          "id": "british-columbia.cedar-bugler"
        },
        "index": 1
      },
      {
        "series": "bow",
        "trophy": {
          "species": "Mountain goat",
          "name": "Cloud Horn",
          "clue": "Chipped tip",
          "id": "british-columbia.cloud-horn"
        },
        "index": 2
      },
      {
        "series": "survey",
        "trophy": {
          "species": "Black bear",
          "name": "River Patch",
          "clue": "Chest marking",
          "id": "british-columbia.river-patch"
        },
        "index": 3
      },
      {
        "series": "straight-pull",
        "trophy": {
          "species": "Mountain lion",
          "name": "Cedar Shadow",
          "clue": "Distinct camera pattern",
          "id": "british-columbia.cedar-shadow"
        },
        "index": 4
      },
      {
        "series": "special",
        "trophy": {
          "species": "Grizzly",
          "name": "The Salmon Gate",
          "clue": "Old scar near river",
          "id": "british-columbia.the-salmon-gate"
        },
        "index": 5
      }
    ],
    "arc": "Avery maps the seasonal transition from salmon runs to alpine snow."
  },
  {
    "id": "ethiopia",
    "name": "Ethiopian Highlands",
    "guide": "Mekdes Alemu",
    "sites": [
      "High grass",
      "Giant lobelia slope",
      "Rock escarpment",
      "River notch",
      "Juniper grove",
      "Heather plateau"
    ],
    "species": [
      "Gelada",
      "Ethiopian wolf",
      "Mountain nyala",
      "Bushbuck",
      "Spotted hyena",
      "Walia ibex",
      "Common duiker",
      "Rock hyrax",
      "Ethiopian hare",
      "Guinea fowl"
    ],
    "chapters": [
      {
        "series": "survey",
        "trophy": {
          "species": "Bushbuck",
          "name": "Juniper Twist",
          "clue": "Distinct horn",
          "id": "ethiopia.juniper-twist"
        },
        "index": 1
      },
      {
        "series": "rifle",
        "trophy": {
          "species": "Gelada",
          "name": "Red Heart",
          "clue": "Recognizable chest patch",
          "id": "ethiopia.red-heart"
        },
        "index": 2
      },
      {
        "series": "bow",
        "trophy": {
          "species": "Mountain nyala",
          "name": "Heather Crown",
          "clue": "Large spiral horns",
          "id": "ethiopia.heather-crown"
        },
        "index": 3
      },
      {
        "series": "special",
        "trophy": {
          "species": "Walia ibex",
          "name": "Cliff Lantern",
          "clue": "Uneven horn",
          "id": "ethiopia.cliff-lantern"
        },
        "index": 4
      },
      {
        "series": "rifle",
        "trophy": {
          "species": "Spotted hyena",
          "name": "Plateau Echo",
          "clue": "Recurring call and camera identity",
          "id": "ethiopia.plateau-echo"
        },
        "index": 5
      }
    ],
    "arc": "Mekdes restores elevation survey markers and documents distinct highland animal communities."
  },
  {
    "id": "greenland",
    "name": "Greenland Arctic",
    "guide": "Nivi Petersen",
    "sites": [
      "Tundra shelf",
      "Fjord shore",
      "Rock moraine",
      "Snow hollow",
      "Coastal grass",
      "Ice edge"
    ],
    "species": [
      "Musk ox",
      "Reindeer",
      "Polar bear",
      "Arctic fox",
      "Arctic hare",
      "Rock ptarmigan",
      "Snow goose",
      "Barnacle goose",
      "Ringed seal",
      "Arctic wolf"
    ],
    "chapters": [
      {
        "series": "survey",
        "trophy": {
          "species": "Arctic fox",
          "name": "White Brush",
          "clue": "Distinct seasonal coat",
          "id": "greenland.white-brush"
        },
        "index": 1
      },
      {
        "series": "rifle",
        "trophy": {
          "species": "Arctic hare",
          "name": "Snow Stitch",
          "clue": "Recognizable ear mark",
          "id": "greenland.snow-stitch"
        },
        "index": 2
      },
      {
        "series": "shotgun",
        "trophy": {
          "species": "Reindeer",
          "name": "Ice Crown",
          "clue": "Broad brow palms",
          "id": "greenland.ice-crown"
        },
        "index": 3
      },
      {
        "series": "bow",
        "trophy": {
          "species": "Musk ox",
          "name": "Tundra Shield",
          "clue": "Distinct horn boss",
          "id": "greenland.tundra-shield"
        },
        "index": 4
      },
      {
        "series": "special",
        "trophy": {
          "species": "Polar bear",
          "name": "The Ice Wanderer",
          "clue": "Recurring track identity",
          "id": "greenland.the-ice-wanderer"
        },
        "index": 5
      }
    ],
    "arc": "Nivi records changing seasonal routes across a fictional Arctic expedition."
  },
  {
    "id": "japan",
    "name": "Japanese Mountains",
    "guide": "Ren Mori",
    "sites": [
      "Cedar path",
      "Bamboo edge",
      "Snow meadow",
      "Stream gorge",
      "Oak slope",
      "Rice terrace"
    ],
    "species": [
      "Sika deer",
      "Japanese macaque",
      "Wild boar",
      "Asian black bear",
      "Japanese serow",
      "Japanese hare",
      "Raccoon dog",
      "Japanese marten",
      "Copper pheasant",
      "Green pheasant"
    ],
    "chapters": [
      {
        "series": "survey",
        "trophy": {
          "species": "Sika deer",
          "name": "Cedar Crown",
          "clue": "Distinct antlers",
          "id": "japan.cedar-crown"
        },
        "index": 1
      },
      {
        "series": "shotgun",
        "trophy": {
          "species": "Copper pheasant",
          "name": "Copper Banner",
          "clue": "Unusual tail pattern",
          "id": "japan.copper-banner"
        },
        "index": 2
      },
      {
        "series": "bow",
        "trophy": {
          "species": "Japanese serow",
          "name": "Stone Horn",
          "clue": "Distinct horn",
          "id": "japan.stone-horn"
        },
        "index": 3
      },
      {
        "series": "rifle",
        "trophy": {
          "species": "Wild boar",
          "name": "Terrace Root",
          "clue": "Damaged terrace",
          "id": "japan.terrace-root"
        },
        "index": 4
      },
      {
        "series": "special",
        "trophy": {
          "species": "Asian black bear",
          "name": "Moon Crest",
          "clue": "Distinct chest crescent",
          "id": "japan.moon-crest"
        },
        "index": 5
      }
    ],
    "arc": "Ren's seasonal mountain diary leads from terrace damage to high forest camera stations."
  },
  {
    "id": "pakistan",
    "name": "Pakistan Highlands",
    "guide": "Hassan Shah",
    "sites": [
      "Juniper ridge",
      "Scree basin",
      "Snow saddle",
      "River notch",
      "Rock ledge",
      "Alpine pasture"
    ],
    "species": [
      "Markhor",
      "Siberian ibex",
      "Urial",
      "Snow leopard",
      "Gray wolf",
      "Blue sheep",
      "Himalayan brown bear",
      "Himalayan marmot",
      "Chukar",
      "Tolai hare"
    ],
    "chapters": [
      {
        "series": "survey",
        "trophy": {
          "species": "Chukar",
          "name": "Rock Crest",
          "clue": "Distinct plumage",
          "id": "pakistan.rock-crest"
        },
        "index": 1
      },
      {
        "series": "rifle",
        "trophy": {
          "species": "Urial",
          "name": "Red Curl",
          "clue": "Uneven spiral",
          "id": "pakistan.red-curl"
        },
        "index": 2
      },
      {
        "series": "bow",
        "trophy": {
          "species": "Siberian ibex",
          "name": "Snow Saber",
          "clue": "Broken tip",
          "id": "pakistan.snow-saber"
        },
        "index": 3
      },
      {
        "series": "special",
        "trophy": {
          "species": "Markhor",
          "name": "The Spiral Crown",
          "clue": "Distinct corkscrew horns",
          "id": "pakistan.the-spiral-crown"
        },
        "index": 4
      },
      {
        "series": "rifle",
        "trophy": {
          "species": "Snow leopard",
          "name": "White Ravine",
          "clue": "Recognizable rosettes",
          "id": "pakistan.white-ravine"
        },
        "index": 5
      }
    ],
    "arc": "Hassan follows historic elevation markers to a remote wildlife corridor."
  },
  {
    "id": "australian-wetlands",
    "name": "Australian Wetlands",
    "guide": "Tess Warrin / Jack Ngara",
    "sites": [
      "Billabong",
      "Floodplain",
      "Paperbark grove",
      "Mud bank",
      "Reed lagoon",
      "Dry island"
    ],
    "species": [
      "Saltwater crocodile",
      "Water buffalo",
      "Feral pig",
      "Feral cattle",
      "Magpie goose",
      "Brolga",
      "Feral horse",
      "Dingo",
      "Agile wallaby",
      "Whistling duck"
    ],
    "chapters": [
      {
        "series": "shotgun",
        "trophy": {
          "species": "Magpie goose",
          "name": "Flood Banner",
          "clue": "Distinct plumage",
          "id": "australian-wetlands.flood-banner"
        },
        "index": 1
      },
      {
        "series": "ar",
        "trophy": {
          "species": "Feral pig",
          "name": "Mud Tiller",
          "clue": "Notched ear",
          "id": "australian-wetlands.mud-tiller"
        },
        "index": 2
      },
      {
        "series": "rifle",
        "trophy": {
          "species": "Water buffalo",
          "name": "The Black Sweep",
          "clue": "Wide horns",
          "id": "australian-wetlands.the-black-sweep"
        },
        "index": 3
      },
      {
        "series": "survey",
        "trophy": {
          "species": "Feral cattle",
          "name": "Flood Horn",
          "clue": "Distinct horn",
          "id": "australian-wetlands.flood-horn"
        },
        "index": 4
      },
      {
        "series": "special",
        "trophy": {
          "species": "Saltwater crocodile",
          "name": "Saltwater King",
          "clue": "Scarred back near landing",
          "id": "australian-wetlands.saltwater-king"
        },
        "index": 5
      }
    ],
    "arc": "A flooded station landing becomes a long investigation of changing water levels and one enormous crocodile."
  },
  {
    "id": "romania",
    "name": "Romanian Carpathians",
    "guide": "Mira Popescu",
    "sites": [
      "Beech valley",
      "Spruce saddle",
      "Rock pasture",
      "Creek meadow",
      "Old orchard",
      "High pass"
    ],
    "species": [
      "Brown bear",
      "Gray wolf",
      "Red deer",
      "Wild boar",
      "Eurasian lynx",
      "Roe deer",
      "Chamois",
      "Red fox",
      "Capercaillie",
      "European hare"
    ],
    "chapters": [
      {
        "series": "combination-gun",
        "trophy": {
          "species": "Roe deer",
          "name": "Beech Star",
          "clue": "Distinct points",
          "id": "romania.beech-star"
        },
        "index": 1
      },
      {
        "series": "bow",
        "trophy": {
          "species": "Chamois",
          "name": "Carpathian Hook",
          "clue": "Uneven horns",
          "id": "romania.carpathian-hook"
        },
        "index": 2
      },
      {
        "series": "survey",
        "trophy": {
          "species": "Wild boar",
          "name": "Orchard Root",
          "clue": "Broken tusk",
          "id": "romania.orchard-root"
        },
        "index": 3
      },
      {
        "series": "rifle",
        "trophy": {
          "species": "Red deer",
          "name": "Castle Crown",
          "clue": "Asymmetric antlers",
          "id": "romania.castle-crown"
        },
        "index": 4
      },
      {
        "series": "special",
        "trophy": {
          "species": "Brown bear",
          "name": "The High Pass",
          "clue": "Old scar at pass",
          "id": "romania.the-high-pass"
        },
        "index": 5
      }
    ],
    "arc": "Mira documents the rewilding of an old mountain pasture and its forgotten trail."
  },
  {
    "id": "nevada",
    "name": "Nevada Great Basin",
    "guide": "Jesse Ortiz",
    "sites": [
      "Sage flat",
      "Pinyon ridge",
      "Dry lake",
      "Spring gulch",
      "Rock slope",
      "Salt brush"
    ],
    "species": [
      "Mule deer",
      "Pronghorn",
      "Desert bighorn sheep",
      "Mountain lion",
      "Coyote",
      "Chukar",
      "Sage-grouse",
      "Black-tailed jackrabbit",
      "Bobcat",
      "Kit fox"
    ],
    "chapters": [
      {
        "series": "rifle",
        "trophy": {
          "species": "Pronghorn",
          "name": "Salt Prong",
          "clue": "Uneven prongs",
          "id": "nevada.salt-prong"
        },
        "index": 1
      },
      {
        "series": "pistol",
        "trophy": {
          "species": "Chukar",
          "name": "Red Rock",
          "clue": "Distinct plumage",
          "id": "nevada.red-rock"
        },
        "index": 2
      },
      {
        "series": "shotgun",
        "trophy": {
          "species": "Mule deer",
          "name": "Pinyon Fork",
          "clue": "Distinct rack",
          "id": "nevada.pinyon-fork"
        },
        "index": 3
      },
      {
        "series": "bow",
        "trophy": {
          "species": "Desert bighorn sheep",
          "name": "Basin Spiral",
          "clue": "Chipped curl",
          "id": "nevada.basin-spiral"
        },
        "index": 4
      },
      {
        "series": "special",
        "trophy": {
          "species": "Mountain lion",
          "name": "The Dry Crossing",
          "clue": "Recurring tracks between springs",
          "id": "nevada.the-dry-crossing"
        },
        "index": 5
      }
    ],
    "arc": "Jesse restores a series of spring survey markers after a dry season."
  },
  {
    "id": "venezuela",
    "name": "Venezuelan Llanos",
    "guide": "Marisol Rojas",
    "sites": [
      "Flooded savanna",
      "River sand",
      "Gallery forest",
      "Cattle flat",
      "Marsh bank",
      "Palm ridge"
    ],
    "species": [
      "Jaguar",
      "Capybara",
      "Green anaconda",
      "Spectacled caiman",
      "Whitetail",
      "Collared peccary",
      "Giant anteater",
      "Orinoco goose",
      "Paca",
      "Red howler monkey"
    ],
    "chapters": [
      {
        "series": "survey",
        "trophy": {
          "species": "Whitetail",
          "name": "Palm Fork",
          "clue": "Distinct rack",
          "id": "venezuela.palm-fork"
        },
        "index": 1
      },
      {
        "series": "bow",
        "trophy": {
          "species": "Capybara",
          "name": "Marsh Admiral",
          "clue": "Distinct coat patch",
          "id": "venezuela.marsh-admiral"
        },
        "index": 2
      },
      {
        "series": "rifle",
        "trophy": {
          "species": "Collared peccary",
          "name": "Forest Shield",
          "clue": "Shoulder mark",
          "id": "venezuela.forest-shield"
        },
        "index": 3
      },
      {
        "series": "special",
        "trophy": {
          "species": "Spectacled caiman",
          "name": "River Plate",
          "clue": "Distinct scute damage",
          "id": "venezuela.river-plate"
        },
        "index": 4
      },
      {
        "series": "pistol",
        "trophy": {
          "species": "Jaguar",
          "name": "The Llanos Shadow",
          "clue": "Recurring rosette camera identity",
          "id": "venezuela.the-llanos-shadow"
        },
        "index": 5
      }
    ],
    "arc": "Marisol follows the annual flood cycle and documents a recurring jaguar corridor, distinct from Brazil's anaconda arc."
  },
  {
    "id": "kamchatka",
    "name": "Kamchatka Peninsula",
    "guide": "Yelena Volkov",
    "sites": [
      "Salmon river",
      "Volcanic gravel",
      "Birch grove",
      "Tundra slope",
      "Snow ledge",
      "Coastal grass"
    ],
    "species": [
      "Brown bear",
      "Moose",
      "Snow sheep",
      "Sable",
      "Red fox",
      "Wolverine",
      "Gray wolf",
      "Mountain hare",
      "Rock ptarmigan",
      "Reindeer"
    ],
    "chapters": [
      {
        "series": "rifle",
        "trophy": {
          "species": "Red fox",
          "name": "Ash Brush",
          "clue": "Distinct dark tail",
          "id": "kamchatka.ash-brush"
        },
        "index": 1
      },
      {
        "series": "survey",
        "trophy": {
          "species": "Sable",
          "name": "Volcanic Silk",
          "clue": "Unusual coat",
          "id": "kamchatka.volcanic-silk"
        },
        "index": 2
      },
      {
        "series": "straight-pull",
        "trophy": {
          "species": "Snow sheep",
          "name": "Obsidian Curl",
          "clue": "Distinct horn",
          "id": "kamchatka.obsidian-curl"
        },
        "index": 3
      },
      {
        "series": "bow",
        "trophy": {
          "species": "Moose",
          "name": "Birch King",
          "clue": "Wide palms",
          "id": "kamchatka.birch-king"
        },
        "index": 4
      },
      {
        "series": "special",
        "trophy": {
          "species": "Brown bear",
          "name": "Bone Collector",
          "clue": "Old scar at river",
          "id": "kamchatka.bone-collector"
        },
        "index": 5
      }
    ],
    "arc": "Yelena traces a former survey route from volcanic slopes to the salmon run and the final great bear."
  }
];
