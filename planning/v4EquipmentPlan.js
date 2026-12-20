// Candidate unlock and collectible schedule; not balanced prices or live inventory.
// Zero-price starters are guaranteed story grants/free checkouts; advanced models cost CR.
export const equipmentPlan = [
  {
    "id": "rifle",
    "kind": "class",
    "name": "Bolt-action rifle",
    "region": "ohio",
    "afterGate": 0,
    "price": 0
  },
  {
    "id": "rifle.starter",
    "classId": "rifle",
    "kind": "model",
    "name": "Frontier Scout",
    "region": "ohio",
    "afterGate": 0,
    "price": 0,
    "acquisition": "story-grant-or-free-checkout"
  },
  {
    "id": "shotgun",
    "kind": "class",
    "name": "Pump shotgun",
    "region": "ohio",
    "afterGate": 2,
    "price": 0
  },
  {
    "id": "shotgun.starter",
    "classId": "shotgun",
    "kind": "model",
    "name": "Creek Pump",
    "region": "ohio",
    "afterGate": 2,
    "price": 0,
    "acquisition": "story-grant-or-free-checkout"
  },
  {
    "id": "bow",
    "kind": "class",
    "name": "Compound bow",
    "region": "ohio",
    "afterGate": 4,
    "price": 0
  },
  {
    "id": "bow.starter",
    "classId": "bow",
    "kind": "model",
    "name": "Mercer Compound",
    "region": "ohio",
    "afterGate": 4,
    "price": 0,
    "acquisition": "story-grant-or-free-checkout"
  },
  {
    "id": "crossbow",
    "kind": "class",
    "name": "Crossbow",
    "region": "reserve",
    "afterGate": 2,
    "price": 0
  },
  {
    "id": "crossbow.starter",
    "classId": "crossbow",
    "kind": "model",
    "name": "Timber Crossbow",
    "region": "reserve",
    "afterGate": 2,
    "price": 0,
    "acquisition": "story-grant-or-free-checkout"
  },
  {
    "id": "double-rifle",
    "kind": "class",
    "name": "Double rifle",
    "region": "serengeti",
    "afterGate": 4,
    "price": 0
  },
  {
    "id": "double-rifle.starter",
    "classId": "double-rifle",
    "kind": "model",
    "name": "Savanna Double",
    "region": "serengeti",
    "afterGate": 4,
    "price": 0,
    "acquisition": "story-grant-or-free-checkout"
  },
  {
    "id": "pistol",
    "kind": "class",
    "name": "Single-shot hunting pistol",
    "region": "colorado",
    "afterGate": 3,
    "price": 0
  },
  {
    "id": "pistol.starter",
    "classId": "pistol",
    "kind": "model",
    "name": "Ridge Single",
    "region": "colorado",
    "afterGate": 3,
    "price": 0,
    "acquisition": "story-grant-or-free-checkout"
  },
  {
    "id": "air-rifle",
    "kind": "class",
    "name": "Air rifle",
    "region": "florida",
    "afterGate": 0,
    "price": 0
  },
  {
    "id": "air-rifle.starter",
    "classId": "air-rifle",
    "kind": "model",
    "name": "Canal Air",
    "region": "florida",
    "afterGate": 0,
    "price": 0,
    "acquisition": "story-grant-or-free-checkout"
  },
  {
    "id": "heavy-rifle",
    "kind": "class",
    "name": "Heavy sporting rifle",
    "region": "okavango",
    "afterGate": 4,
    "price": 0
  },
  {
    "id": "heavy-rifle.starter",
    "classId": "heavy-rifle",
    "kind": "model",
    "name": "Delta Heavy",
    "region": "okavango",
    "afterGate": 4,
    "price": 0,
    "acquisition": "story-grant-or-free-checkout"
  },
  {
    "id": "straight-pull",
    "kind": "class",
    "name": "Straight-pull rifle",
    "region": "canada",
    "afterGate": 2,
    "price": 0
  },
  {
    "id": "straight-pull.starter",
    "classId": "straight-pull",
    "kind": "model",
    "name": "Boreal Straight",
    "region": "canada",
    "afterGate": 2,
    "price": 0,
    "acquisition": "story-grant-or-free-checkout"
  },
  {
    "id": "ar",
    "kind": "class",
    "name": "AR sporting rifle",
    "region": "texas",
    "afterGate": 3,
    "price": 0
  },
  {
    "id": "ar.starter",
    "classId": "ar",
    "kind": "model",
    "name": "Ranch Patrol",
    "region": "texas",
    "afterGate": 3,
    "price": 0,
    "acquisition": "story-grant-or-free-checkout"
  },
  {
    "id": "spear",
    "kind": "class",
    "name": "Traditional spear",
    "region": "west-congo",
    "afterGate": 3,
    "price": 0
  },
  {
    "id": "spear.starter",
    "classId": "spear",
    "kind": "model",
    "name": "Forest Heritage",
    "region": "west-congo",
    "afterGate": 3,
    "price": 0,
    "acquisition": "story-grant-or-free-checkout"
  },
  {
    "id": "revolver",
    "kind": "class",
    "name": "Hunting revolver",
    "region": "alaska",
    "afterGate": 3,
    "price": 0
  },
  {
    "id": "revolver.starter",
    "classId": "revolver",
    "kind": "model",
    "name": "Frontier Revolver",
    "region": "alaska",
    "afterGate": 3,
    "price": 0,
    "acquisition": "story-grant-or-free-checkout"
  },
  {
    "id": "small-game",
    "kind": "class",
    "name": "Small-game rifle",
    "region": "australian-outback",
    "afterGate": 1,
    "price": 0
  },
  {
    "id": "small-game.starter",
    "classId": "small-game",
    "kind": "model",
    "name": "Station Rimfire",
    "region": "australian-outback",
    "afterGate": 1,
    "price": 0,
    "acquisition": "story-grant-or-free-checkout"
  },
  {
    "id": "slingshot",
    "kind": "class",
    "name": "Slingshot",
    "region": "australian-outback",
    "afterGate": 2,
    "price": 0
  },
  {
    "id": "slingshot.starter",
    "classId": "slingshot",
    "kind": "model",
    "name": "Station Sling",
    "region": "australian-outback",
    "afterGate": 2,
    "price": 0,
    "acquisition": "story-grant-or-free-checkout"
  },
  {
    "id": "lever-action",
    "kind": "class",
    "name": "Lever-action rifle",
    "region": "montana",
    "afterGate": 0,
    "price": 0
  },
  {
    "id": "lever-action.starter",
    "classId": "lever-action",
    "kind": "model",
    "name": "Timber Repeater",
    "region": "montana",
    "afterGate": 0,
    "price": 0,
    "acquisition": "story-grant-or-free-checkout"
  },
  {
    "id": "falling-block",
    "kind": "class",
    "name": "Falling-block rifle",
    "region": "montana",
    "afterGate": 2,
    "price": 0
  },
  {
    "id": "falling-block.starter",
    "classId": "falling-block",
    "kind": "model",
    "name": "High Country Single",
    "region": "montana",
    "afterGate": 2,
    "price": 0,
    "acquisition": "story-grant-or-free-checkout"
  },
  {
    "id": "over-under",
    "kind": "class",
    "name": "Over-under shotgun",
    "region": "scotland",
    "afterGate": 0,
    "price": 0
  },
  {
    "id": "over-under.starter",
    "classId": "over-under",
    "kind": "model",
    "name": "Highland Sporting",
    "region": "scotland",
    "afterGate": 0,
    "price": 0,
    "acquisition": "story-grant-or-free-checkout"
  },
  {
    "id": "longbow",
    "kind": "class",
    "name": "Traditional longbow",
    "region": "scotland",
    "afterGate": 2,
    "price": 0
  },
  {
    "id": "longbow.starter",
    "classId": "longbow",
    "kind": "model",
    "name": "Heather Longbow",
    "region": "scotland",
    "afterGate": 2,
    "price": 0,
    "acquisition": "story-grant-or-free-checkout"
  },
  {
    "id": "combination-gun",
    "kind": "class",
    "name": "Combination gun",
    "region": "black-forest",
    "afterGate": 0,
    "price": 0
  },
  {
    "id": "combination-gun.starter",
    "classId": "combination-gun",
    "kind": "model",
    "name": "Wald Combination",
    "region": "black-forest",
    "afterGate": 0,
    "price": 0,
    "acquisition": "story-grant-or-free-checkout"
  },
  {
    "id": "recurve",
    "kind": "class",
    "name": "Traditional recurve bow",
    "region": "mongolia",
    "afterGate": 0,
    "price": 0
  },
  {
    "id": "recurve.starter",
    "classId": "recurve",
    "kind": "model",
    "name": "Steppe Recurve",
    "region": "mongolia",
    "afterGate": 0,
    "price": 0,
    "acquisition": "story-grant-or-free-checkout"
  },
  {
    "id": "flintlock",
    "kind": "class",
    "name": "Flintlock rifle",
    "region": "appalachia",
    "afterGate": 0,
    "price": 0
  },
  {
    "id": "flintlock.starter",
    "classId": "flintlock",
    "kind": "model",
    "name": "Pioneer Flintlock",
    "region": "appalachia",
    "afterGate": 0,
    "price": 0,
    "acquisition": "story-grant-or-free-checkout"
  },
  {
    "id": "muzzleloader",
    "kind": "class",
    "name": "Muzzleloader",
    "region": "rift-valley",
    "afterGate": 1,
    "price": 0
  },
  {
    "id": "muzzleloader.starter",
    "classId": "muzzleloader",
    "kind": "model",
    "name": "Rift Black Powder",
    "region": "rift-valley",
    "afterGate": 1,
    "price": 0,
    "acquisition": "story-grant-or-free-checkout"
  },
  {
    "id": "blowgun",
    "kind": "class",
    "name": "Blowgun",
    "region": "borneo",
    "afterGate": 3,
    "price": 0
  },
  {
    "id": "blowgun.starter",
    "classId": "blowgun",
    "kind": "model",
    "name": "Canopy Heritage",
    "region": "borneo",
    "afterGate": 3,
    "price": 0,
    "acquisition": "story-grant-or-free-checkout"
  },
  {
    "id": "reserve.north-fork-scout",
    "kind": "model",
    "classId": "rifle",
    "region": "reserve",
    "afterGate": 5,
    "name": "North Fork Scout",
    "price": 1800
  },
  {
    "id": "reserve.willow-field",
    "kind": "model",
    "classId": "shotgun",
    "region": "reserve",
    "afterGate": 3,
    "name": "Willow Field",
    "price": 1400
  },
  {
    "id": "serengeti.ivory-iron",
    "kind": "exclusive",
    "classId": "double-rifle",
    "region": "serengeti",
    "afterGate": 5,
    "name": "Ivory & Iron",
    "price": 0
  },
  {
    "id": "colorado.aspen-single",
    "kind": "model",
    "classId": "pistol",
    "region": "colorado",
    "afterGate": 5,
    "name": "Aspen Single",
    "price": 1700
  },
  {
    "id": "florida.canal-whisper",
    "kind": "model",
    "classId": "air-rifle",
    "region": "florida",
    "afterGate": 5,
    "name": "Canal Whisper",
    "price": 1600
  },
  {
    "id": "okavango.ferry-guardian",
    "kind": "model",
    "classId": "heavy-rifle",
    "region": "okavango",
    "afterGate": 5,
    "name": "Ferry Guardian",
    "price": 3800
  },
  {
    "id": "ohio.earls-redemption",
    "kind": "exclusive",
    "classId": "bow",
    "region": "ohio",
    "afterGate": 5,
    "name": "Earl's Redemption",
    "price": 0
  },
  {
    "id": "brazil.riverbank-scout",
    "kind": "model",
    "classId": "rifle",
    "region": "brazil",
    "afterGate": 4,
    "name": "Riverbank Scout",
    "price": 2400
  },
  {
    "id": "canada.cabin-ridge",
    "kind": "model",
    "classId": "straight-pull",
    "region": "canada",
    "afterGate": 5,
    "name": "Cabin Ridge",
    "price": 3200
  },
  {
    "id": "kalahari.saltpan-double",
    "kind": "model",
    "classId": "double-rifle",
    "region": "kalahari",
    "afterGate": 5,
    "name": "Saltpan Double",
    "price": 5200
  },
  {
    "id": "texas.ranch-sentinel",
    "kind": "model",
    "classId": "ar",
    "region": "texas",
    "afterGate": 5,
    "name": "Ranch Sentinel",
    "price": 3400
  },
  {
    "id": "west-congo.canopy-heritage",
    "kind": "exclusive",
    "classId": "spear",
    "region": "west-congo",
    "afterGate": 5,
    "name": "Canopy Heritage",
    "price": 0
  },
  {
    "id": "alaska.tidewatch",
    "kind": "model",
    "classId": "revolver",
    "region": "alaska",
    "afterGate": 5,
    "name": "Tidewatch",
    "price": 3500
  },
  {
    "id": "australian-outback.station-underlever",
    "kind": "model",
    "classId": "air-rifle",
    "region": "australian-outback",
    "afterGate": 5,
    "name": "Station Underlever",
    "price": 2200
  },
  {
    "id": "montana.the-frontier-king",
    "kind": "exclusive",
    "classId": "lever-action",
    "region": "montana",
    "afterGate": 5,
    "name": "The Frontier King",
    "price": 0
  },
  {
    "id": "siberia.taiga-heritage",
    "kind": "model",
    "classId": "falling-block",
    "region": "siberia",
    "afterGate": 5,
    "name": "Taiga Heritage",
    "price": 3100
  },
  {
    "id": "louisiana.bayou-sporter",
    "kind": "model",
    "classId": "shotgun",
    "region": "louisiana",
    "afterGate": 5,
    "name": "Bayou Sporter",
    "price": 2800
  },
  {
    "id": "new-zealand.tahr-ridge",
    "kind": "model",
    "classId": "bow",
    "region": "new-zealand",
    "afterGate": 5,
    "name": "Tahr Ridge",
    "price": 3100
  },
  {
    "id": "himalayas.high-saddle",
    "kind": "model",
    "classId": "rifle",
    "region": "himalayas",
    "afterGate": 5,
    "name": "High Saddle",
    "price": 4000
  },
  {
    "id": "madagascar.baobab-field",
    "kind": "model",
    "classId": "small-game",
    "region": "madagascar",
    "afterGate": 5,
    "name": "Baobab Field",
    "price": 2400
  },
  {
    "id": "arizona.canyon-single",
    "kind": "model",
    "classId": "pistol",
    "region": "arizona",
    "afterGate": 5,
    "name": "Canyon Single",
    "price": 3700
  },
  {
    "id": "scotland.glen-sporting",
    "kind": "exclusive",
    "classId": "over-under",
    "region": "scotland",
    "afterGate": 5,
    "name": "Glen Sporting",
    "price": 0
  },
  {
    "id": "patagonia.southern-wind",
    "kind": "model",
    "classId": "rifle",
    "region": "patagonia",
    "afterGate": 5,
    "name": "Southern Wind",
    "price": 4800
  },
  {
    "id": "india.sal-forest",
    "kind": "model",
    "classId": "heavy-rifle",
    "region": "india",
    "afterGate": 5,
    "name": "Sal Forest",
    "price": 6200
  },
  {
    "id": "yukon.north-trail",
    "kind": "model",
    "classId": "revolver",
    "region": "yukon",
    "afterGate": 5,
    "name": "North Trail",
    "price": 4800
  },
  {
    "id": "egypt.wadi-field",
    "kind": "model",
    "classId": "air-rifle",
    "region": "egypt",
    "afterGate": 5,
    "name": "Wadi Field",
    "price": 2900
  },
  {
    "id": "black-forest.clocktower",
    "kind": "exclusive",
    "classId": "combination-gun",
    "region": "black-forest",
    "afterGate": 5,
    "name": "Clocktower",
    "price": 0
  },
  {
    "id": "mexico.sierra-arc",
    "kind": "model",
    "classId": "bow",
    "region": "mexico",
    "afterGate": 5,
    "name": "Sierra Arc",
    "price": 4000
  },
  {
    "id": "indonesia.rainline",
    "kind": "model",
    "classId": "rifle",
    "region": "indonesia",
    "afterGate": 5,
    "name": "Rainline",
    "price": 5700
  },
  {
    "id": "wyoming.old-range",
    "kind": "exclusive",
    "classId": "falling-block",
    "region": "wyoming",
    "afterGate": 5,
    "name": "Old Range",
    "price": 0
  },
  {
    "id": "bushveld.kopje-double",
    "kind": "model",
    "classId": "double-rifle",
    "region": "bushveld",
    "afterGate": 5,
    "name": "Kopje Double",
    "price": 7800
  },
  {
    "id": "mongolia.sky-curve",
    "kind": "exclusive",
    "classId": "recurve",
    "region": "mongolia",
    "afterGate": 5,
    "name": "Sky Curve",
    "price": 0
  },
  {
    "id": "appalachia.founders-legacy",
    "kind": "exclusive",
    "classId": "flintlock",
    "region": "appalachia",
    "afterGate": 5,
    "name": "Founder's Legacy",
    "price": 0
  },
  {
    "id": "tasmania.island-field",
    "kind": "model",
    "classId": "small-game",
    "region": "tasmania",
    "afterGate": 5,
    "name": "Island Field",
    "price": 4100
  },
  {
    "id": "norway.fjord-master",
    "kind": "model",
    "classId": "straight-pull",
    "region": "norway",
    "afterGate": 5,
    "name": "Fjord Master",
    "price": 6800
  },
  {
    "id": "rift-valley.pass-heritage",
    "kind": "exclusive",
    "classId": "muzzleloader",
    "region": "rift-valley",
    "afterGate": 5,
    "name": "Pass Heritage",
    "price": 0
  },
  {
    "id": "california.coastal-sporting",
    "kind": "model",
    "classId": "shotgun",
    "region": "california",
    "afterGate": 5,
    "name": "Coastal Sporting",
    "price": 4400
  },
  {
    "id": "central-asian-desert.saxaul-arc",
    "kind": "model",
    "classId": "recurve",
    "region": "central-asian-desert",
    "afterGate": 5,
    "name": "Saxaul Arc",
    "price": 4900
  },
  {
    "id": "spain.dehesa-sporting",
    "kind": "model",
    "classId": "over-under",
    "region": "spain",
    "afterGate": 5,
    "name": "Dehesa Sporting",
    "price": 5600
  },
  {
    "id": "mississippi.timber-jewel",
    "kind": "exclusive",
    "classId": "shotgun",
    "region": "mississippi",
    "afterGate": 5,
    "name": "Timber Jewel",
    "price": 0
  },
  {
    "id": "borneo.rainforest-heritage",
    "kind": "exclusive",
    "classId": "blowgun",
    "region": "borneo",
    "afterGate": 5,
    "name": "Rainforest Heritage",
    "price": 0
  },
  {
    "id": "british-columbia.cedar-summit",
    "kind": "model",
    "classId": "straight-pull",
    "region": "british-columbia",
    "afterGate": 5,
    "name": "Cedar Summit",
    "price": 7900
  },
  {
    "id": "ethiopia.plateau-sentinel",
    "kind": "model",
    "classId": "rifle",
    "region": "ethiopia",
    "afterGate": 5,
    "name": "Plateau Sentinel",
    "price": 8000
  },
  {
    "id": "greenland.icebound",
    "kind": "model",
    "classId": "heavy-rifle",
    "region": "greenland",
    "afterGate": 5,
    "name": "Icebound",
    "price": 9000
  },
  {
    "id": "japan.cedar-moon",
    "kind": "exclusive",
    "classId": "bow",
    "region": "japan",
    "afterGate": 5,
    "name": "Cedar Moon",
    "price": 0
  },
  {
    "id": "pakistan.spiral-ridge",
    "kind": "model",
    "classId": "rifle",
    "region": "pakistan",
    "afterGate": 5,
    "name": "Spiral Ridge",
    "price": 9500
  },
  {
    "id": "australian-wetlands.floodplain-patrol",
    "kind": "model",
    "classId": "ar",
    "region": "australian-wetlands",
    "afterGate": 5,
    "name": "Floodplain Patrol",
    "price": 6500
  },
  {
    "id": "romania.carpathian-heritage",
    "kind": "exclusive",
    "classId": "combination-gun",
    "region": "romania",
    "afterGate": 5,
    "name": "Carpathian Heritage",
    "price": 0
  },
  {
    "id": "nevada.basin-master",
    "kind": "model",
    "classId": "pistol",
    "region": "nevada",
    "afterGate": 5,
    "name": "Basin Master",
    "price": 6900
  },
  {
    "id": "venezuela.llanos-sentinel",
    "kind": "model",
    "classId": "revolver",
    "region": "venezuela",
    "afterGate": 5,
    "name": "Llanos Sentinel",
    "price": 7600
  },
  {
    "id": "kamchatka.volcanic-crown",
    "kind": "exclusive",
    "classId": "heavy-rifle",
    "region": "kamchatka",
    "afterGate": 5,
    "name": "Volcanic Crown",
    "price": 0
  }
];
