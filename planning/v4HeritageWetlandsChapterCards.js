// Individually authored game mission drafts; do not expose until physical proof is implemented.
export const heritageWetlandsChapterCards = {
  "australian-outback": [
    {
      "intro": "Tess: The station dam is nearly empty, and the emus keep crossing the red dunes. We need the first water ledger.",
      "after": "Dust Feather's distinctive plumage is now recorded.",
      "jobs": [
        [
          "dune-emu",
          "Dune Emu",
          "sighting",
          "Emu",
          0,
          2,
          null,
          "Identify separate birds.",
          null,
          null
        ],
        [
          "dam-rabbit",
          "Dam Rabbit",
          "harvest",
          "European rabbit",
          1,
          2,
          "air-rifle",
          "Invasive small-game assignment.",
          null,
          null
        ],
        [
          "spinifex-sign",
          "Spinifex Sign",
          "track",
          "Emu",
          4,
          1,
          null,
          "Record actual bird sign.",
          null,
          null
        ],
        [
          "mulga-corella",
          "Mulga Corella",
          "sighting",
          "Corella",
          2,
          3,
          null,
          "Protected flock count.",
          null,
          null
        ],
        [
          "dry-pig",
          "Dry Pig",
          "harvest",
          "Feral pig",
          5,
          1,
          "rifle",
          "Separate station management assignment.",
          null,
          null
        ],
        [
          "dam-kangaroo",
          "Dam Kangaroo",
          "sighting",
          "Red kangaroo",
          1,
          1,
          null,
          "Observe sustained feeding.",
          null,
          {
            "mode": "feeding"
          }
        ],
        [
          "dune-mix",
          "Dune Mix",
          "sighting",
          "Emu",
          0,
          1,
          null,
          "Record both dryland residents.",
          "Red kangaroo",
          null
        ],
        [
          "dust-feather-clue",
          "Dust Feather",
          "evidence",
          "Emu",
          0,
          1,
          null,
          "Document the marked plumage clue.",
          null,
          null
        ]
      ]
    },
    {
      "intro": "Tess: Goats have been using the rocky water route. The air-rifle and small-game series will cover the lower station, while we observe the old goat.",
      "after": "Red Horn has a verified lead.",
      "jobs": [
        [
          "rock-goats",
          "Rock Goats",
          "sighting",
          "Feral goat",
          3,
          2,
          null,
          "Identify distinct animals.",
          null,
          null
        ],
        [
          "goat-sign",
          "Goat Sign",
          "track",
          "Feral goat",
          3,
          1,
          null,
          "Read fresh track evidence.",
          null,
          null
        ],
        [
          "rabbit-rimfire",
          "Rabbit Rimfire",
          "harvest",
          "European rabbit",
          2,
          3,
          "small-game",
          "New small-game equipment assignment.",
          null,
          null
        ],
        [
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
        [
          "rock-goat-record",
          "Rock Goat Record",
          "harvest",
          "Feral goat",
          3,
          1,
          "rifle",
          "Mature management recovery.",
          null,
          {
            "minAge": 3
          }
        ],
        [
          "mulga-fox",
          "Mulga Fox",
          "sighting",
          "Red fox",
          2,
          1,
          null,
          "Record a scavenger.",
          null,
          null
        ],
        [
          "dam-camel",
          "Dam Camel",
          "sighting",
          "Feral camel",
          1,
          2,
          null,
          "Separate thirsty visitors.",
          null,
          null
        ],
        [
          "red-horn-clue",
          "Red Horn Clue",
          "evidence",
          "Feral goat",
          3,
          1,
          null,
          "Document the marked horn clue.",
          null,
          null
        ]
      ]
    },
    {
      "intro": "Tess: The old kangaroo crossed the flats just after sunrise. We also have a heritage small-game challenge near the station.",
      "after": "Long Stride has a confirmed route.",
      "jobs": [
        [
          "flats-roo",
          "Flats Roo",
          "sighting",
          "Red kangaroo",
          4,
          2,
          null,
          "Separate animals.",
          null,
          null
        ],
        [
          "roo-tracks",
          "Roo Tracks",
          "track",
          "Red kangaroo",
          4,
          1,
          null,
          "Read the fresh trail.",
          null,
          null
        ],
        [
          "rabbit-sling",
          "Rabbit Sling",
          "harvest",
          "European rabbit",
          2,
          1,
          "slingshot",
          "Fictional heritage small-game assignment; provide a fair starter and retry.",
          null,
          null
        ],
        [
          "creek-cat",
          "Creek Cat",
          "sighting",
          "Feral cat",
          5,
          1,
          null,
          "Protected observation.",
          null,
          null
        ],
        [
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
        [
          "dune-rimfire",
          "Dune Rimfire",
          "harvest",
          "European rabbit",
          0,
          2,
          "small-game",
          "Independent small-game record.",
          null,
          null
        ],
        [
          "flats-mix",
          "Flats Mix",
          "sighting",
          "Red kangaroo",
          4,
          1,
          null,
          "Record neighboring birds.",
          "Emu",
          null
        ],
        [
          "ear-clue",
          "Ear Clue",
          "evidence",
          "Red kangaroo",
          4,
          1,
          null,
          "Document the marked scarred-ear evidence.",
          null,
          null
        ]
      ]
    },
    {
      "intro": "Tess: A pale-tailed dingo keeps appearing near the dry creek. We need the archery and predator surveys in separate records.",
      "after": "Sand Wraith has a verified trail.",
      "jobs": [
        [
          "creek-dingo",
          "Creek Dingo",
          "sighting",
          "Dingo",
          5,
          1,
          null,
          "Protected observation.",
          null,
          null
        ],
        [
          "dingo-sign",
          "Dingo Sign",
          "track",
          "Dingo",
          5,
          1,
          null,
          "Read fresh track evidence.",
          null,
          null
        ],
        [
          "scrub-bow",
          "Scrub Bow",
          "harvest",
          "Feral goat",
          2,
          1,
          "bow",
          "Separate archery recovery.",
          null,
          null
        ],
        [
          "creek-pig",
          "Creek Pig",
          "harvest",
          "Feral pig",
          5,
          1,
          "bow",
          "Independent management record.",
          null,
          null
        ],
        [
          "mulga-cat",
          "Mulga Cat",
          "sighting",
          "Feral cat",
          2,
          1,
          null,
          "Observe the other predator.",
          null,
          null
        ],
        [
          "dam-fox",
          "Dam Fox",
          "sighting",
          "Red fox",
          1,
          1,
          null,
          "Protected observation.",
          null,
          null
        ],
        [
          "flats-goat",
          "Flats Goat",
          "harvest",
          "Feral goat",
          4,
          1,
          "rifle",
          "Complete an ordinary record.",
          null,
          null
        ],
        [
          "pale-tail",
          "Pale Tail",
          "evidence",
          "Dingo",
          5,
          1,
          null,
          "Document the marked tail clue.",
          null,
          null
        ]
      ]
    },
    {
      "intro": "Tess: The last tracks join two dry dams. Finish the water ledger before we investigate the old camel.",
      "after": "The Long Walk is the last regional lead.",
      "jobs": [
        [
          "dune-camels",
          "Dune Camels",
          "sighting",
          "Feral camel",
          0,
          2,
          null,
          "Count individuals.",
          null,
          null
        ],
        [
          "dam-camel-sign",
          "Dam Camel Sign",
          "track",
          "Feral camel",
          1,
          1,
          null,
          "Read the fresh route.",
          null,
          null
        ],
        [
          "creek-pig-final",
          "Creek Pig Final",
          "harvest",
          "Feral pig",
          5,
          2,
          "rifle",
          "Complete the management record.",
          null,
          null
        ],
        [
          "flats-camel-range",
          "Flats Camel Range",
          "sighting",
          "Feral camel",
          4,
          1,
          null,
          "Record actual distance.",
          null,
          {
            "minDistanceM": 90
          }
        ],
        [
          "scrub-rabbit-final",
          "Scrub Rabbit Final",
          "harvest",
          "European rabbit",
          2,
          2,
          "small-game",
          "Close the small-game ledger.",
          null,
          null
        ],
        [
          "dam-mixed-final",
          "Dam Mixed Final",
          "sighting",
          "Feral camel",
          1,
          1,
          null,
          "Record the shared water route.",
          "Red kangaroo",
          null
        ],
        [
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
        [
          "dam-route",
          "Dam Route",
          "evidence",
          "Feral camel",
          1,
          1,
          null,
          "Document the marked route between dams.",
          null,
          null
        ]
      ]
    }
  ],
  "montana": [
    {
      "intro": "Cal: The old lodgepole blaze is still visible. Our first heritage rifle series belongs on this family trail.",
      "after": "Lodgepole Fork has a verified lead.",
      "jobs": [
        [
          "lodgepole-mule",
          "Lodgepole Mule",
          "sighting",
          "Mule deer",
          0,
          2,
          null,
          "Two individual deer.",
          null,
          null
        ],
        [
          "ranch-lever",
          "Ranch Lever",
          "harvest",
          "Mule deer",
          5,
          1,
          "lever-action",
          "First heritage assignment.",
          null,
          null
        ],
        [
          "blaze-track",
          "Blaze Track",
          "track",
          "Mule deer",
          0,
          1,
          null,
          "Read fresh tracks.",
          null,
          null
        ],
        [
          "creek-grouse",
          "Creek Grouse",
          "harvest",
          "Dusky grouse",
          3,
          2,
          "shotgun",
          "Camp-kitchen record.",
          null,
          null
        ],
        [
          "meadow-pronghorn",
          "Meadow Pronghorn",
          "sighting",
          "Pronghorn",
          1,
          2,
          null,
          "Distinct plains residents.",
          null,
          null
        ],
        [
          "saddle-lever",
          "Saddle Lever",
          "harvest",
          "Pronghorn",
          2,
          1,
          "lever-action",
          "Separate heritage record.",
          null,
          null
        ],
        [
          "lodgepole-hare",
          "Lodgepole Hare",
          "sighting",
          "Snowshoe hare",
          0,
          1,
          null,
          "Small-game observation.",
          null,
          null
        ],
        [
          "blaze-clue",
          "Blaze Clue",
          "evidence",
          "Mule deer",
          0,
          1,
          null,
          "Document the marked twinned fork.",
          null,
          null
        ]
      ]
    },
    {
      "intro": "Cal: The answering elk call came from the meadow. Record the herd before following the old bull.",
      "after": "Bronze Bugler is ready for investigation.",
      "jobs": [
        [
          "meadow-elk",
          "Meadow Elk",
          "sighting",
          "Elk",
          1,
          2,
          null,
          "Two independent identities.",
          null,
          null
        ],
        [
          "creek-elk-track",
          "Creek Elk Track",
          "track",
          "Elk",
          3,
          1,
          null,
          "Read fresh herd sign.",
          null,
          null
        ],
        [
          "ranch-cow",
          "Ranch Cow",
          "harvest",
          "Elk",
          5,
          1,
          "lever-action",
          "Mature cow record.",
          null,
          {
            "sex": "Female",
            "minAge": 2
          }
        ],
        [
          "meadow-feeding",
          "Meadow Feeding",
          "sighting",
          "Elk",
          1,
          1,
          null,
          "Record actual feeding.",
          null,
          {
            "mode": "feeding"
          }
        ],
        [
          "lodgepole-bear",
          "Lodgepole Bear",
          "sighting",
          "Black bear",
          0,
          1,
          null,
          "Protected observation.",
          null,
          null
        ],
        [
          "saddle-elk-shed",
          "Saddle Elk Shed",
          "shed",
          "Elk",
          2,
          1,
          null,
          "Collect a verified shed during a reachable season.",
          null,
          null
        ],
        [
          "meadow-elk-final",
          "Meadow Elk Final",
          "harvest",
          "Elk",
          1,
          1,
          "rifle",
          "Independent mature recovery.",
          null,
          {
            "minAge": 3
          }
        ],
        [
          "bronze-call",
          "Bronze Call",
          "evidence",
          "Elk",
          1,
          1,
          null,
          "Document the marked call evidence.",
          null,
          null
        ]
      ]
    },
    {
      "intro": "Cal: A goat with a chipped horn appeared above the saddle. The falling-block heritage series opens here.",
      "after": "Cloud Step's lead is in the notebook.",
      "jobs": [
        [
          "ledge-goats",
          "Ledge Goats",
          "sighting",
          "Mountain goat",
          4,
          2,
          null,
          "Count separate goats.",
          null,
          null
        ],
        [
          "saddle-goat-tracks",
          "Saddle Goat Tracks",
          "track",
          "Mountain goat",
          2,
          1,
          null,
          "Read fresh crossing.",
          null,
          null
        ],
        [
          "saddle-falling",
          "Saddle Falling",
          "harvest",
          "Pronghorn",
          2,
          1,
          "falling-block",
          "New heritage equipment record.",
          null,
          null
        ],
        [
          "ledge-sheep",
          "Ledge Sheep",
          "sighting",
          "Bighorn sheep",
          4,
          1,
          null,
          "Observe another cliff resident.",
          null,
          null
        ],
        [
          "ranch-falling",
          "Ranch Falling",
          "harvest",
          "Mule deer",
          5,
          1,
          "falling-block",
          "Independent game assignment.",
          null,
          null
        ],
        [
          "ledge-range",
          "Ledge Range",
          "sighting",
          "Mountain goat",
          4,
          1,
          null,
          "Record actual range.",
          null,
          {
            "minDistanceM": 75
          }
        ],
        [
          "creek-hare",
          "Creek Hare",
          "harvest",
          "Snowshoe hare",
          3,
          2,
          "shotgun",
          "Close small-game record.",
          null,
          null
        ],
        [
          "broken-tip",
          "Broken Tip",
          "evidence",
          "Mountain goat",
          4,
          1,
          null,
          "Document the marked horn tip.",
          null,
          null
        ]
      ]
    },
    {
      "intro": "Cal: The wolf's gray saddle showed on the creek camera. We have separate archery records to finish.",
      "after": "Slate has a confirmed lead.",
      "jobs": [
        [
          "creek-wolf",
          "Creek Wolf",
          "sighting",
          "Gray wolf",
          3,
          1,
          null,
          "Protected observation.",
          null,
          null
        ],
        [
          "wolf-track",
          "Wolf Track",
          "track",
          "Gray wolf",
          0,
          1,
          null,
          "Read fresh tracks.",
          null,
          null
        ],
        [
          "meadow-bow",
          "Meadow Bow",
          "harvest",
          "Elk",
          1,
          1,
          "bow",
          "Archery recovery.",
          null,
          null
        ],
        [
          "ranch-bow",
          "Ranch Bow",
          "harvest",
          "Mule deer",
          5,
          1,
          "bow",
          "Separate archery recovery.",
          null,
          null
        ],
        [
          "ranch-coyote",
          "Ranch Coyote",
          "sighting",
          "Coyote",
          5,
          1,
          null,
          "Protected camera observation.",
          null,
          null
        ],
        [
          "creek-mix",
          "Creek Mix",
          "sighting",
          "Gray wolf",
          3,
          1,
          null,
          "Record neighboring animals.",
          "Coyote",
          null
        ],
        [
          "lodgepole-bow",
          "Lodgepole Bow",
          "harvest",
          "Mule deer",
          0,
          1,
          "bow",
          "Finish the archery ledger.",
          null,
          null
        ],
        [
          "slate-clue",
          "Slate Clue",
          "evidence",
          "Gray wolf",
          3,
          1,
          null,
          "Document the marked saddle-coat clue.",
          null,
          null
        ]
      ]
    },
    {
      "intro": "Cal: I found the old claw marks by the ranch cabin. Dad used to keep the heritage rifle there.",
      "after": "The Frontier King is the final case. The collectible rifle is a separate earned reward.",
      "jobs": [
        [
          "cabin-grizzly",
          "Cabin Grizzly",
          "sighting",
          "Grizzly",
          5,
          1,
          null,
          "Protected observation.",
          null,
          null
        ],
        [
          "grizzly-track",
          "Grizzly Track",
          "track",
          "Grizzly",
          3,
          1,
          null,
          "Read fresh tracks.",
          null,
          null
        ],
        [
          "meadow-lever-final",
          "Meadow Lever Final",
          "harvest",
          "Elk",
          1,
          1,
          "lever-action",
          "Close the heritage record.",
          null,
          null
        ],
        [
          "ledge-sheep-final",
          "Ledge Sheep Final",
          "sighting",
          "Bighorn sheep",
          4,
          2,
          null,
          "Distinct identities.",
          null,
          null
        ],
        [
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
        [
          "creek-bear-feed",
          "Creek Bear Feed",
          "sighting",
          "Grizzly",
          3,
          1,
          null,
          "Confirm feeding.",
          null,
          {
            "mode": "feeding"
          }
        ],
        [
          "lodgepole-grouse",
          "Lodgepole Grouse",
          "harvest",
          "Dusky grouse",
          0,
          2,
          "shotgun",
          "Last camp-kitchen record.",
          null,
          null
        ],
        [
          "claw-mark",
          "Claw Mark",
          "evidence",
          "Grizzly",
          5,
          1,
          null,
          "Document the marked cabin clue.",
          null,
          null
        ]
      ]
    }
  ],
  "siberia": [
    {
      "intro": "Anya: The old survey begins in the pine corridor. The sable camera image has an unusually dark coat.",
      "after": "Black Silk has a verified lead.",
      "jobs": [
        [
          "pine-sable",
          "Pine Sable",
          "sighting",
          "Sable",
          0,
          2,
          null,
          "Separate identities.",
          null,
          null
        ],
        [
          "pine-sign",
          "Pine Sign",
          "track",
          "Sable",
          0,
          1,
          null,
          "Read fresh sign.",
          null,
          null
        ],
        [
          "logging-hare",
          "Logging Hare",
          "harvest",
          "Mountain hare",
          4,
          2,
          "small-game",
          "Small-game record.",
          null,
          null
        ],
        [
          "birch-moose",
          "Birch Moose",
          "sighting",
          "Moose",
          1,
          1,
          null,
          "Record another resident.",
          null,
          null
        ],
        [
          "pine-capercaillie",
          "Pine Capercaillie",
          "harvest",
          "Capercaillie",
          0,
          1,
          "shotgun",
          "Bird assignment.",
          null,
          null
        ],
        [
          "berry-lynx",
          "Berry Lynx",
          "sighting",
          "Eurasian lynx",
          3,
          1,
          null,
          "Protected observation.",
          null,
          null
        ],
        [
          "snow-sable",
          "Snow Sable",
          "sighting",
          "Sable",
          5,
          1,
          null,
          "Confirm a second location.",
          null,
          null
        ],
        [
          "black-silk-clue",
          "Black Silk Clue",
          "evidence",
          "Sable",
          0,
          1,
          null,
          "Document the marked coat image.",
          null,
          null
        ]
      ]
    },
    {
      "intro": "Anya: The pale throat in the birch-marsh camera is not the same animal as the sable. Keep this page separate.",
      "after": "Birch Ghost now has a confirmed trail.",
      "jobs": [
        [
          "birch-musk",
          "Birch Musk",
          "sighting",
          "Siberian musk deer",
          1,
          2,
          null,
          "Two distinct residents.",
          null,
          null
        ],
        [
          "birch-musk-track",
          "Birch Musk Track",
          "track",
          "Siberian musk deer",
          1,
          1,
          null,
          "Read verified sign.",
          null,
          null
        ],
        [
          "logging-boar",
          "Logging Boar",
          "harvest",
          "Wild boar",
          4,
          1,
          "rifle",
          "Separate management recovery.",
          null,
          null
        ],
        [
          "ridge-wolverine",
          "Ridge Wolverine",
          "sighting",
          "Wolverine",
          5,
          1,
          null,
          "Protected observation.",
          null,
          null
        ],
        [
          "birch-hare",
          "Birch Hare",
          "harvest",
          "Mountain hare",
          1,
          2,
          "small-game",
          "Independent small-game record.",
          null,
          null
        ],
        [
          "pine-mix",
          "Pine Mix",
          "sighting",
          "Siberian musk deer",
          0,
          1,
          null,
          "Record both understory residents.",
          "Sable",
          null
        ],
        [
          "marsh-feeding",
          "Marsh Feeding",
          "sighting",
          "Siberian musk deer",
          1,
          1,
          null,
          "Record sustained feeding.",
          null,
          {
            "mode": "feeding"
          }
        ],
        [
          "throat-clue",
          "Throat Clue",
          "evidence",
          "Siberian musk deer",
          1,
          1,
          null,
          "Document the marked throat image.",
          null,
          null
        ]
      ]
    },
    {
      "intro": "Anya: The old river record describes broad uneven palms. The straight-pull series will cover our ordinary management recoveries.",
      "after": "Taiga Crown has a verified lead.",
      "jobs": [
        [
          "marsh-moose",
          "Marsh Moose",
          "sighting",
          "Moose",
          1,
          2,
          null,
          "Separate animals.",
          null,
          null
        ],
        [
          "river-moose-track",
          "River Moose Track",
          "track",
          "Moose",
          2,
          1,
          null,
          "Read fresh tracks.",
          null,
          null
        ],
        [
          "logging-straight",
          "Logging Straight",
          "harvest",
          "Wild boar",
          4,
          1,
          "straight-pull",
          "Equipment series record.",
          null,
          null
        ],
        [
          "pine-moose-shed",
          "Pine Moose Shed",
          "shed",
          "Moose",
          0,
          1,
          null,
          "Collect an actual shed during a reachable season.",
          null,
          null
        ],
        [
          "ridge-moose",
          "Ridge Moose",
          "harvest",
          "Moose",
          5,
          1,
          "straight-pull",
          "Mature recovery.",
          null,
          {
            "minAge": 3
          }
        ],
        [
          "river-wolf",
          "River Wolf",
          "sighting",
          "Gray wolf",
          2,
          1,
          null,
          "Protected observation.",
          null,
          null
        ],
        [
          "marsh-feed",
          "Marsh Feed",
          "sighting",
          "Moose",
          1,
          1,
          null,
          "Observe actual feeding.",
          null,
          {
            "mode": "feeding"
          }
        ],
        [
          "uneven-palms",
          "Uneven Palms",
          "evidence",
          "Moose",
          2,
          1,
          null,
          "Document the marked palm clue.",
          null,
          null
        ]
      ]
    },
    {
      "intro": "Anya: Deep rooting has appeared by the logging cut. The old boar is a separate named case, not an ordinary recovery.",
      "after": "Ivory Terror has a confirmed lead.",
      "jobs": [
        [
          "logging-boars",
          "Logging Boars",
          "sighting",
          "Wild boar",
          4,
          2,
          null,
          "Distinct animals.",
          null,
          null
        ],
        [
          "boar-trace",
          "Boar Trace",
          "track",
          "Wild boar",
          4,
          1,
          null,
          "Read fresh rooting sign.",
          null,
          null
        ],
        [
          "berry-boar",
          "Berry Boar",
          "harvest",
          "Wild boar",
          3,
          1,
          "rifle",
          "Ordinary management record.",
          null,
          null
        ],
        [
          "pine-wolf",
          "Pine Wolf",
          "sighting",
          "Gray wolf",
          0,
          1,
          null,
          "Protected predator observation.",
          null,
          null
        ],
        [
          "logging-bow",
          "Logging Bow",
          "harvest",
          "Wild boar",
          4,
          1,
          "bow",
          "Separate archery assignment.",
          null,
          null
        ],
        [
          "ridge-lynx",
          "Ridge Lynx",
          "sighting",
          "Eurasian lynx",
          5,
          1,
          null,
          "Protected observation.",
          null,
          null
        ],
        [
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
        [
          "ivory-clue",
          "Ivory Clue",
          "evidence",
          "Wild boar",
          4,
          1,
          null,
          "Document the marked tusk/rooting evidence.",
          null,
          null
        ]
      ]
    },
    {
      "intro": "Anya: Tracks lead to the old frozen river survey post. Finish the forest ledger before the final bear investigation.",
      "after": "Winter Gate is the last lead.",
      "jobs": [
        [
          "river-bear",
          "River Bear",
          "sighting",
          "Brown bear",
          2,
          1,
          null,
          "Protected observation in an appropriate season.",
          null,
          null
        ],
        [
          "bear-track",
          "Bear Track",
          "track",
          "Brown bear",
          2,
          1,
          null,
          "Read fresh sign.",
          null,
          null
        ],
        [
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
        [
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
        [
          "marsh-moose-final",
          "Marsh Moose Final",
          "harvest",
          "Moose",
          1,
          1,
          "rifle",
          "Mature recovery record.",
          null,
          {
            "minAge": 3
          }
        ],
        [
          "berry-bear-feed",
          "Berry Bear Feed",
          "sighting",
          "Brown bear",
          3,
          1,
          null,
          "Observe actual feeding in an appropriate season.",
          null,
          {
            "mode": "feeding"
          }
        ],
        [
          "pine-hare-final",
          "Pine Hare Final",
          "harvest",
          "Mountain hare",
          0,
          2,
          "small-game",
          "Close the small-game record.",
          null,
          null
        ],
        [
          "winter-route",
          "Winter Route",
          "evidence",
          "Brown bear",
          2,
          1,
          null,
          "Document the marked survey-post clue.",
          null,
          null
        ]
      ]
    }
  ],
  "louisiana": [
    {
      "intro": "Remy: The levee has been chewed away again. Start the flooded camp ledger with the bank residents and the returning birds.",
      "after": "Levee Chewer has a verified lead.",
      "jobs": [
        [
          "levee-nutria",
          "Levee Nutria",
          "sighting",
          "Nutria",
          2,
          2,
          null,
          "Identify separate animals.",
          null,
          null
        ],
        [
          "marsh-teal",
          "Marsh Teal",
          "harvest",
          "Blue-winged teal",
          1,
          2,
          "shotgun",
          "Waterfowl assignment.",
          null,
          null
        ],
        [
          "levee-sign",
          "Levee Sign",
          "track",
          "Nutria",
          2,
          1,
          null,
          "Read fresh sign.",
          null,
          null
        ],
        [
          "rice-nutria",
          "Rice Nutria",
          "harvest",
          "Nutria",
          5,
          2,
          "shotgun",
          "Separate management record.",
          null,
          null
        ],
        [
          "channel-alligator",
          "Channel Alligator",
          "sighting",
          "American alligator",
          0,
          1,
          null,
          "Protected observation.",
          null,
          null
        ],
        [
          "willow-rabbit",
          "Willow Rabbit",
          "harvest",
          "Swamp rabbit",
          4,
          1,
          "shotgun",
          "Small-game record.",
          null,
          null
        ],
        [
          "levee-mix",
          "Levee Mix",
          "sighting",
          "Nutria",
          2,
          1,
          null,
          "Record both bank residents.",
          "Raccoon",
          null
        ],
        [
          "chewed-bank",
          "Chewed Bank",
          "evidence",
          "Nutria",
          2,
          1,
          null,
          "Document the marked bank damage.",
          null,
          null
        ]
      ]
    },
    {
      "intro": "Remy: The cypress channel has a wood duck with recognizable plumage. Air-rifle work is for a separate invasive small-animal record.",
      "after": "Cypress Jewel has a confirmed lead.",
      "jobs": [
        [
          "channel-woodies",
          "Channel Woodies",
          "sighting",
          "Wood duck",
          0,
          3,
          null,
          "Identify distinct birds.",
          null,
          null
        ],
        [
          "levee-air",
          "Levee Air",
          "harvest",
          "Nutria",
          2,
          1,
          "air-rifle",
          "Separate management assignment.",
          null,
          null
        ],
        [
          "marsh-woodies",
          "Marsh Woodies",
          "harvest",
          "Wood duck",
          1,
          2,
          "shotgun",
          "Waterfowl record.",
          null,
          null
        ],
        [
          "willow-raccoon",
          "Willow Raccoon",
          "sighting",
          "Raccoon",
          4,
          1,
          null,
          "Protected observation.",
          null,
          null
        ],
        [
          "rice-mallards",
          "Rice Mallards",
          "harvest",
          "Mallard",
          5,
          2,
          "shotgun",
          "Separate bird record.",
          null,
          null
        ],
        [
          "grass-mottled",
          "Grass Mottled",
          "sighting",
          "Mottled duck",
          3,
          2,
          null,
          "Protected duck census.",
          null,
          null
        ],
        [
          "levee-air-final",
          "Levee Air Final",
          "harvest",
          "Nutria",
          2,
          2,
          "air-rifle",
          "Close the invasive-species record.",
          null,
          null
        ],
        [
          "jewel-plume",
          "Jewel Plume",
          "evidence",
          "Wood duck",
          0,
          1,
          null,
          "Document the marked plumage clue.",
          null,
          null
        ]
      ]
    },
    {
      "intro": "Remy: The rice edge has a bent trail marker and fresh rooting. The hog-management series is opening here.",
      "after": "Mud King now has a verified trail.",
      "jobs": [
        [
          "rice-hog-count",
          "Rice Hog Count",
          "sighting",
          "Feral hog",
          5,
          3,
          null,
          "Distinct animals.",
          null,
          null
        ],
        [
          "rice-track",
          "Rice Track",
          "track",
          "Feral hog",
          5,
          1,
          null,
          "Read fresh sign.",
          null,
          null
        ],
        [
          "levee-ar",
          "Levee Ar",
          "harvest",
          "Feral hog",
          2,
          2,
          "ar",
          "Management assignment.",
          null,
          null
        ],
        [
          "willow-deer",
          "Willow Deer",
          "sighting",
          "Whitetail",
          4,
          2,
          null,
          "Protected deer census.",
          null,
          null
        ],
        [
          "rice-ar",
          "Rice Ar",
          "harvest",
          "Feral hog",
          5,
          3,
          "ar",
          "Separate crop record.",
          null,
          null
        ],
        [
          "grass-raccoon",
          "Grass Raccoon",
          "sighting",
          "Raccoon",
          3,
          1,
          null,
          "Protected wetland observation.",
          null,
          null
        ],
        [
          "willow-ar",
          "Willow Ar",
          "harvest",
          "Feral hog",
          4,
          2,
          "ar",
          "Independent management record.",
          null,
          null
        ],
        [
          "bent-marker",
          "Bent Marker",
          "evidence",
          "Feral hog",
          5,
          1,
          null,
          "Document the marked trail damage.",
          null,
          null
        ]
      ]
    },
    {
      "intro": "Remy: The willow camera recorded a bobcat with a pale flank. Finish the woodland archery ledger without disturbing the survey.",
      "after": "Willow Shade has a confirmed lead.",
      "jobs": [
        [
          "willow-cat",
          "Willow Cat",
          "sighting",
          "Bobcat",
          4,
          1,
          null,
          "Protected observation.",
          null,
          null
        ],
        [
          "cat-track",
          "Cat Track",
          "track",
          "Bobcat",
          4,
          1,
          null,
          "Read fresh sign.",
          null,
          null
        ],
        [
          "willow-bow",
          "Willow Bow",
          "harvest",
          "Whitetail",
          4,
          1,
          "bow",
          "Archery assignment.",
          null,
          null
        ],
        [
          "levee-bow",
          "Levee Bow",
          "harvest",
          "Feral hog",
          2,
          1,
          "bow",
          "Separate management assignment.",
          null,
          null
        ],
        [
          "grass-rabbit",
          "Grass Rabbit",
          "harvest",
          "Swamp rabbit",
          3,
          1,
          "shotgun",
          "Small-game record.",
          null,
          null
        ],
        [
          "rice-deer-feed",
          "Rice Deer Feed",
          "sighting",
          "Whitetail",
          5,
          1,
          null,
          "Observe feeding behavior.",
          null,
          {
            "mode": "feeding"
          }
        ],
        [
          "willow-mix",
          "Willow Mix",
          "sighting",
          "Bobcat",
          4,
          1,
          null,
          "Record another resident.",
          "Raccoon",
          null
        ],
        [
          "willow-flank",
          "Willow Flank",
          "evidence",
          "Bobcat",
          4,
          1,
          null,
          "Document the marked camera pattern.",
          null,
          null
        ]
      ]
    },
    {
      "intro": "Remy: The landing camera shows a scarred alligator. Close the water and land ledgers before we begin the final case.",
      "after": "Bayou Anchor is the last regional lead.",
      "jobs": [
        [
          "landing-gator",
          "Landing Gator",
          "sighting",
          "American alligator",
          0,
          2,
          null,
          "Distinct residents.",
          null,
          null
        ],
        [
          "gator-sign",
          "Gator Sign",
          "track",
          "American alligator",
          0,
          1,
          null,
          "Read verified shoreline sign.",
          null,
          null
        ],
        [
          "marsh-mallard-final",
          "Marsh Mallard Final",
          "harvest",
          "Mallard",
          1,
          2,
          "shotgun",
          "Close the waterfowl record.",
          null,
          null
        ],
        [
          "rice-hog-final",
          "Rice Hog Final",
          "harvest",
          "Feral hog",
          5,
          2,
          "ar",
          "Close the management ledger.",
          null,
          null
        ],
        [
          "grass-gator",
          "Grass Gator",
          "sighting",
          "American alligator",
          3,
          1,
          null,
          "Protected observation.",
          null,
          null
        ],
        [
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
        [
          "channel-mix",
          "Channel Mix",
          "sighting",
          "American alligator",
          0,
          1,
          null,
          "Record shared habitat.",
          "Wood duck",
          null
        ],
        [
          "anchor-scar",
          "Anchor Scar",
          "evidence",
          "American alligator",
          0,
          1,
          null,
          "Document the marked tail scar.",
          null,
          null
        ]
      ]
    }
  ]
};
