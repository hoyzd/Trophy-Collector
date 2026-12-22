// Staged canonical source-card edits. Apply only to the exact reviewed source baseline.
const edits=[
  {
    "region": "colorado",
    "before": [
      "bowl-elk",
      "Bowl Elk",
      "sighting",
      "Elk",
      1,
      2,
      null,
      "Two identities.",
      null
    ],
    "after": [
      "bowl-elk",
      "Bowl visitor",
      "sighting",
      "Elk",
      1,
      1,
      null,
      "Record a single elk visitor in the rocky bowl; elk only occasionally use that ground.",
      null,
      null
    ]
  },
  {
    "region": "colorado",
    "before": [
      "talus-marmot",
      "Talus Marmot",
      "sighting",
      "Marmot",
      1,
      2,
      null,
      "A small-animal census.",
      null
    ],
    "after": [
      "talus-marmot",
      "Two scales of the talus",
      "sighting",
      "Marmot",
      1,
      1,
      null,
      "Compare one burrow resident with one sheep on the rocky slope.",
      "Bighorn sheep",
      null
    ]
  },
  {
    "region": "colorado",
    "before": [
      "pass-hare",
      "Pass Hare",
      "harvest",
      "Snowshoe hare",
      5,
      1,
      "shotgun",
      "Camp-kitchen assignment.",
      null
    ],
    "after": [
      "pass-hare",
      "Pass close-range record",
      "harvest",
      "Snowshoe hare",
      5,
      1,
      "shotgun",
      "Complete one independent close-range small-game assignment.",
      null,
      {
        "maxDistanceM": 40
      }
    ]
  },
  {
    "region": "colorado",
    "before": [
      "canyon-pistol",
      "Canyon Pistol",
      "harvest",
      "Coyote",
      4,
      1,
      "pistol",
      "A second field assignment.",
      null
    ],
    "after": [
      "canyon-pistol",
      "Canyon Pistol",
      "harvest",
      "Coyote",
      4,
      1,
      "pistol",
      "Complete the close-range game assignment at the canyon shelf.",
      null,
      {
        "maxDistanceM": 45
      }
    ]
  },
  {
    "region": "colorado",
    "before": [
      "grouse-final",
      "Grouse Final",
      "harvest",
      "Dusky grouse",
      3,
      2,
      "shotgun",
      "Close the camp-kitchen record.",
      null
    ],
    "after": [
      "grouse-final",
      "Morning kitchen record",
      "harvest",
      "Dusky grouse",
      3,
      1,
      "shotgun",
      "Complete one recorded morning recovery before the field activity changes.",
      null,
      {
        "maxHour": 11
      }
    ]
  },
  {
    "region": "colorado",
    "before": [
      "aspen-final",
      "Aspen Final",
      "harvest",
      "Mule deer",
      0,
      1,
      "rifle",
      "Finish the deer ledger.",
      null
    ],
    "after": [
      "aspen-final",
      "Aspen management closeout",
      "harvest",
      "Mule deer",
      0,
      1,
      "rifle",
      "Record one adult doe; do not confuse the management assignment with a named trophy.",
      null,
      {
        "sex": "Female",
        "minAge": 2
      }
    ]
  },
  {
    "region": "florida",
    "before": [
      "canal-return",
      "Canal Return",
      "harvest",
      "Green iguana",
      0,
      2,
      "air-rifle",
      "Continue restoration management.",
      null
    ],
    "after": [
      "canal-return",
      "Close canal management",
      "harvest",
      "Green iguana",
      0,
      1,
      "air-rifle",
      "One close-range verified management recovery.",
      null,
      {
        "maxDistanceM": 30
      }
    ]
  },
  {
    "region": "florida",
    "before": [
      "pond-census",
      "Pond Census",
      "sighting",
      "Mottled duck",
      5,
      2,
      null,
      "Survey the waterbirds.",
      null
    ],
    "after": [
      "pond-census",
      "Pond neighbors",
      "sighting",
      "Mottled duck",
      5,
      1,
      null,
      "Record a waterbird and a separate land visitor.",
      "Raccoon",
      null
    ]
  },
  {
    "region": "florida",
    "before": [
      "canal-trio",
      "Canal Trio",
      "harvest",
      "Green iguana",
      0,
      3,
      "air-rifle",
      "A separate management record.",
      null
    ],
    "after": [
      "canal-trio",
      "Adult canal management",
      "harvest",
      "Green iguana",
      0,
      2,
      "air-rifle",
      "Document two separate adult male iguana recoveries.",
      null,
      {
        "sex": "Male",
        "minAge": 2
      }
    ]
  },
  {
    "region": "florida",
    "before": [
      "canal-final",
      "Canal Final",
      "harvest",
      "Green iguana",
      0,
      3,
      "air-rifle",
      "Close out the canal assignment.",
      null
    ],
    "after": [
      "canal-final",
      "Adult canal record",
      "harvest",
      "Green iguana",
      0,
      1,
      "air-rifle",
      "Close the management ledger with one adult iguana.",
      null,
      {
        "minAge": 2
      }
    ]
  },
  {
    "region": "florida",
    "before": [
      "mangrove-glass",
      "Mangrove Glass",
      "sighting",
      "American alligator",
      4,
      1,
      null,
      "Record the shared habitat.",
      "Raccoon"
    ],
    "after": [
      "mangrove-glass",
      "Older mangrove resident",
      "sighting",
      "American alligator",
      4,
      1,
      null,
      "Observe an adult alligator; the protected survey is separate from the named case.",
      null,
      {
        "minAge": 4
      }
    ]
  },
  {
    "region": "brazil",
    "before": [
      "flooded-deer",
      "Flooded Deer",
      "sighting",
      "Brocket deer",
      1,
      2,
      null,
      "Confirm the ordinary herd.",
      null
    ],
    "after": [
      "flooded-deer",
      "Grove signs",
      "track",
      "Brocket deer",
      1,
      1,
      null,
      "Document fresh ordinary deer sign after the protected introduction; do not claim a named animal.",
      null,
      null
    ]
  },
  {
    "region": "brazil",
    "before": [
      "river-mix",
      "River Mix",
      "sighting",
      "Capybara",
      2,
      1,
      null,
      "Observe both bank residents.",
      "Caiman"
    ],
    "after": [
      "river-mix",
      "Sandbar crossing",
      "track",
      "Capybara",
      2,
      1,
      null,
      "Read fresh capybara sign at the sandbar to complement the earlier mixed sighting.",
      null,
      null
    ]
  },
  {
    "region": "brazil",
    "before": [
      "sandbar-caiman",
      "Sandbar Caiman",
      "sighting",
      "Caiman",
      2,
      2,
      null,
      "Protected reptile census.",
      null
    ],
    "after": [
      "sandbar-caiman",
      "Older sandbar resident",
      "sighting",
      "Caiman",
      2,
      1,
      null,
      "Observe one mature caiman; leave the other wildlife protected.",
      null,
      {
        "minAge": 5
      }
    ]
  },
  {
    "region": "brazil",
    "before": [
      "palm-final",
      "Palm Final",
      "harvest",
      "Collared peccary",
      4,
      1,
      "bow",
      "Finish an ordinary management record.",
      null
    ],
    "after": [
      "palm-final",
      "Palm management closeout",
      "harvest",
      "Collared peccary",
      4,
      1,
      "bow",
      "One adult female ordinary peccary recovery, distinct from the named case.",
      null,
      {
        "sex": "Female",
        "minAge": 2
      }
    ]
  },
  {
    "region": "texas",
    "before": [
      "javelina-survey",
      "Javelina Survey",
      "sighting",
      "Collared peccary",
      0,
      2,
      null,
      "Distinguish javelina from hogs.",
      null
    ],
    "after": [
      "javelina-survey",
      "Peccary and hog comparison",
      "sighting",
      "Collared peccary",
      0,
      1,
      null,
      "Identify one native peccary and a separate feral hog without firing.",
      "Feral hog",
      null
    ]
  },
  {
    "region": "texas",
    "before": [
      "last-field",
      "Last Field",
      "harvest",
      "Feral hog",
      1,
      2,
      "ar",
      "Finish the crop recovery record.",
      null
    ],
    "after": [
      "last-field",
      "Adult hog management",
      "harvest",
      "Feral hog",
      1,
      1,
      "ar",
      "A final adult sow recovery, distinct from the earlier general crop assignment.",
      null,
      {
        "sex": "Female",
        "minAge": 2
      }
    ]
  },
  {
    "region": "texas",
    "before": [
      "creek-management",
      "Creek Management",
      "harvest",
      "Feral hog",
      4,
      3,
      "ar",
      "Separate management assignment.",
      null
    ],
    "after": [
      "creek-management",
      "Creek close-range record",
      "harvest",
      "Feral hog",
      4,
      2,
      "ar",
      "Two independent close-range game recoveries along the creek.",
      null,
      {
        "maxDistanceM": 45
      }
    ]
  },
  {
    "region": "alaska",
    "before": [
      "tundra-final",
      "Tundra Final",
      "harvest",
      "Caribou",
      2,
      1,
      "bow",
      "Final archery record.",
      null,
      null
    ],
    "after": [
      "tundra-final",
      "Adult caribou record",
      "harvest",
      "Caribou",
      2,
      1,
      "bow",
      "One adult female ordinary caribou recovery for the separate archery series.",
      null,
      {
        "sex": "Female",
        "minAge": 3
      }
    ]
  },
  {
    "region": "alaska",
    "before": [
      "stream-kodiak",
      "Stream Kodiak",
      "sighting",
      "Kodiak bear",
      0,
      1,
      null,
      "Protected observation.",
      null,
      null
    ],
    "after": [
      "stream-kodiak",
      "Older stream visitor",
      "sighting",
      "Kodiak bear",
      0,
      1,
      null,
      "Protected observation of one mature Kodiak bear, not the named encounter.",
      null,
      {
        "minAge": 5
      }
    ]
  },
  {
    "region": "australian-outback",
    "before": [
      "dam-rabbit-air",
      "Dam Rabbit Air",
      "harvest",
      "European rabbit",
      1,
      2,
      "air-rifle",
      "Separate canal-edge record.",
      null,
      null
    ],
    "after": [
      "dam-rabbit-air",
      "Dam close-range assignment",
      "harvest",
      "European rabbit",
      1,
      1,
      "air-rifle",
      "An independent close-range invasive small-game record.",
      null,
      {
        "maxDistanceM": 30
      }
    ]
  },
  {
    "region": "australian-outback",
    "before": [
      "dam-roo-feed",
      "Dam Roo Feed",
      "sighting",
      "Red kangaroo",
      1,
      1,
      null,
      "Observe real feeding.",
      null,
      {
        "mode": "feeding"
      }
    ],
    "after": [
      "dam-roo-feed",
      "Separate feeding identities",
      "sighting",
      "Red kangaroo",
      1,
      2,
      null,
      "Observe two different feeding residents; repeated viewing of one does not qualify.",
      null,
      {
        "mode": "feeding"
      }
    ]
  },
  {
    "region": "australian-outback",
    "before": [
      "rock-goat-final",
      "Rock Goat Final",
      "harvest",
      "Feral goat",
      3,
      1,
      "rifle",
      "Independent mature recovery.",
      null,
      {
        "minAge": 3
      }
    ],
    "after": [
      "rock-goat-final",
      "Adult goat management",
      "harvest",
      "Feral goat",
      3,
      1,
      "rifle",
      "One mature female invasive goat recovery.",
      null,
      {
        "minAge": 3,
        "sex": "Female"
      }
    ]
  },
  {
    "region": "montana",
    "before": [
      "ranch-falling-final",
      "Ranch Falling Final",
      "harvest",
      "Mule deer",
      5,
      1,
      "falling-block",
      "Close the single-shot game series.",
      null,
      null
    ],
    "after": [
      "ranch-falling-final",
      "Ranch management closeout",
      "harvest",
      "Mule deer",
      5,
      1,
      "falling-block",
      "A separate adult doe recovery with the unlocked heritage game equipment.",
      null,
      {
        "sex": "Female",
        "minAge": 2
      }
    ]
  },
  {
    "region": "siberia",
    "before": [
      "pine-birds",
      "Pine Birds",
      "harvest",
      "Capercaillie",
      0,
      1,
      "shotgun",
      "Independent bird record.",
      null,
      null
    ],
    "after": [
      "pine-birds",
      "Morning pine record",
      "harvest",
      "Capercaillie",
      0,
      1,
      "shotgun",
      "One recorded morning bird recovery, not a repeat of the earlier open-time assignment.",
      null,
      {
        "maxHour": 11
      }
    ]
  },
  {
    "region": "siberia",
    "before": [
      "ridge-wolverine-final",
      "Ridge Wolverine Final",
      "sighting",
      "Wolverine",
      5,
      1,
      null,
      "Separate resident survey.",
      null,
      null
    ],
    "after": [
      "ridge-wolverine-final",
      "Ridge sign",
      "track",
      "Wolverine",
      5,
      1,
      null,
      "Read fresh wolverine tracks; do not require an additional duplicate sighting.",
      null,
      null
    ]
  },
  {
    "region": "siberia",
    "before": [
      "logging-boar-final",
      "Logging Boar Final",
      "harvest",
      "Wild boar",
      4,
      1,
      "straight-pull",
      "Final equipment recovery.",
      null,
      null
    ],
    "after": [
      "logging-boar-final",
      "Adult boar closeout",
      "harvest",
      "Wild boar",
      4,
      1,
      "straight-pull",
      "One mature female ordinary boar recovery for the equipment series.",
      null,
      {
        "minAge": 3,
        "sex": "Female"
      }
    ]
  },
  {
    "region": "louisiana",
    "before": [
      "willow-deer-final",
      "Willow Deer Final",
      "harvest",
      "Whitetail",
      4,
      1,
      "bow",
      "Final archery record.",
      null,
      null
    ],
    "after": [
      "willow-deer-final",
      "Willow management closeout",
      "harvest",
      "Whitetail",
      4,
      1,
      "bow",
      "One adult doe recovery, independent of earlier archery records.",
      null,
      {
        "sex": "Female",
        "minAge": 2
      }
    ]
  },
  {
    "region": "new-zealand",
    "before": [
      "terrace-rabbit-final",
      "Terrace Rabbit Final",
      "harvest",
      "European rabbit",
      4,
      2,
      "small-game",
      "Close the small-game ledger.",
      null,
      null
    ],
    "after": [
      "terrace-rabbit-final",
      "Terrace close-range record",
      "harvest",
      "European rabbit",
      4,
      1,
      "small-game",
      "One independent close-range invasive small-game recovery.",
      null,
      {
        "maxDistanceM": 30
      }
    ]
  },
  {
    "region": "himalayas",
    "before": [
      "notch-pika-final",
      "Notch Pika Final",
      "sighting",
      "Pika",
      4,
      2,
      null,
      "Record small residents.",
      null,
      null
    ],
    "after": [
      "notch-pika-final",
      "River notch small residents",
      "sighting",
      "Pika",
      4,
      1,
      null,
      "Identify a pika and a separate marmot instead of repeating the same census.",
      "Himalayan marmot",
      null
    ]
  },
  {
    "region": "himalayas",
    "before": [
      "ledge-ibex-final",
      "Ledge Ibex Final",
      "harvest",
      "Himalayan ibex",
      2,
      1,
      "bow",
      "Final archery assignment.",
      null,
      null
    ],
    "after": [
      "ledge-ibex-final",
      "Adult ibex closeout",
      "harvest",
      "Himalayan ibex",
      2,
      1,
      "bow",
      "One ordinary adult female ibex recovery; keep the named predator separate.",
      null,
      {
        "sex": "Female",
        "minAge": 3
      }
    ]
  }
];
export function expansionMissionRefinementEdits(){return structuredClone(edits);}
export function refineExpansionChapterCards(cards){
 const result=structuredClone(cards);
 for(const {region,before,after} of edits){
  const matches=(result[region]??[]).flatMap(ch=>ch.jobs).filter(row=>row[0]===before[0]);
  if(matches.length!==1||JSON.stringify(matches[0])!==JSON.stringify(before))throw Error("Stale mission source: "+region+"."+before[0]);
  matches[0].splice(0,matches[0].length,...structuredClone(after));
 }
 return result;
}
