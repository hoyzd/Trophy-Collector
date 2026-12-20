// Authored candidate Region 2 campaign using existing four resident cervids and canonical objective schema.
// Draft only: do not publish until actual site routing, proof, weapon, seeded encounter and trophy integration tests pass.
export const reserveContracts = [
  {
    "id": "reserve.fallen-shed",
    "regionId": "reserve",
    "region": 6,
    "chapter": 1,
    "site": 0,
    "series": "survey",
    "title": "The first pencil mark",
    "guide": 3,
    "intro": "Sam: Dad marked this bend twice. Glass a whitetail beside the fallen timber before we walk the trail.",
    "task": "Identify a whitetail at Fallen timber.",
    "after": "That was his stand. The mark is still on the trunk.",
    "reward": 180,
    "xp": 50,
    "survey": true,
    "objective": {
      "protect": [
        "Whitetail",
        "Mule",
        "Elk",
        "Moose"
      ],
      "requirements": [
        {
          "kind": "sighting",
          "where": {
            "species": "Whitetail",
            "site": 0
          },
          "count": 1,
          "distinctBy": "animalId"
        }
      ]
    },
    "readiness": "draft",
    "dependencies": [
      "reserve-viewpoint-routing",
      "authenticated-reserve-field-profile"
    ]
  },
  {
    "id": "reserve.old-stand",
    "regionId": "reserve",
    "region": 6,
    "chapter": 1,
    "site": 0,
    "series": "survey",
    "title": "Quiet beneath the stand",
    "guide": 3,
    "intro": "Sam: The old stand creaks in a wind. I want a count, not a photograph of the same deer twice.",
    "task": "Identify two distinct whitetails in one outing.",
    "after": "Two animals, two lines in the notebook.",
    "reward": 192,
    "xp": 50,
    "survey": true,
    "objective": {
      "protect": [
        "Whitetail",
        "Mule",
        "Elk",
        "Moose"
      ],
      "requirements": [
        {
          "kind": "sighting",
          "where": {
            "species": "Whitetail"
          },
          "count": 2,
          "distinctBy": "animalId"
        }
      ]
    },
    "readiness": "draft",
    "dependencies": [
      "reserve-viewpoint-routing",
      "authenticated-reserve-field-profile"
    ]
  },
  {
    "id": "reserve.thicket-doe",
    "regionId": "reserve",
    "region": 6,
    "chapter": 1,
    "site": 3,
    "series": "rifle",
    "title": "A quiet morning",
    "guide": 3,
    "intro": "Sam: The young deer need the willows. Recover a mature doe elsewhere, and leave the herd undisturbed.",
    "task": "Recover a mature female whitetail.",
    "after": "Dad would have written the age beside her weight.",
    "reward": 204,
    "xp": 50,
    "survey": false,
    "requiredClass": "rifle",
    "objective": {
      "protect": [
        "Mule",
        "Elk",
        "Moose"
      ],
      "requirements": [
        {
          "kind": "harvest",
          "where": {
            "species": "Whitetail",
            "sex": "Female",
            "minAge": 2
          },
          "count": 1,
          "distinctBy": "animalId"
        }
      ]
    },
    "readiness": "draft",
    "dependencies": [
      "reserve-viewpoint-routing"
    ]
  },
  {
    "id": "reserve.brow-sign",
    "regionId": "reserve",
    "region": 6,
    "chapter": 1,
    "site": 0,
    "series": "survey",
    "title": "The fork above the brow",
    "guide": 3,
    "intro": "Sam: Dad drew a fork on a shed. Find fresh antler sign, not the one on our shelf.",
    "task": "Collect a whitetail shed.",
    "after": "The fork is worth following.",
    "reward": 216,
    "xp": 50,
    "survey": true,
    "objective": {
      "protect": [
        "Whitetail",
        "Mule",
        "Elk",
        "Moose"
      ],
      "requirements": [
        {
          "kind": "shed",
          "where": {
            "species": "Whitetail"
          },
          "count": 1,
          "distinctBy": "animalId"
        }
      ]
    },
    "readiness": "draft",
    "dependencies": [
      "reserve-viewpoint-routing",
      "authenticated-reserve-shed-collection"
    ]
  },
  {
    "id": "reserve.meadow-watch",
    "regionId": "reserve",
    "region": 6,
    "chapter": 1,
    "site": 5,
    "series": "survey",
    "title": "The meadow count",
    "guide": 3,
    "intro": "Sam: Watch the open meadow long enough to see whether the deer really use it for feeding.",
    "task": "Observe a whitetail feeding at Meadow spring.",
    "after": "That meadow still gives them a place to settle.",
    "reward": 228,
    "xp": 50,
    "survey": true,
    "objective": {
      "protect": [
        "Whitetail",
        "Mule",
        "Elk",
        "Moose"
      ],
      "requirements": [
        {
          "kind": "sighting",
          "where": {
            "species": "Whitetail",
            "site": 5,
            "mode": "feeding"
          },
          "count": 1,
          "distinctBy": "animalId"
        }
      ]
    },
    "readiness": "draft",
    "dependencies": [
      "reserve-viewpoint-routing",
      "authenticated-reserve-field-profile"
    ]
  },
  {
    "id": "reserve.ridge-glass",
    "regionId": "reserve",
    "region": 6,
    "chapter": 1,
    "site": 4,
    "series": "survey",
    "title": "Across the clearing",
    "guide": 3,
    "intro": "Sam: Dad's old glass was cloudy. See if yours can distinguish a deer across the pass.",
    "task": "Identify a whitetail at a measured distance of at least 75 metres.",
    "after": "Clear enough to put a mark on the map.",
    "reward": 240,
    "xp": 50,
    "survey": true,
    "objective": {
      "protect": [
        "Whitetail",
        "Mule",
        "Elk",
        "Moose"
      ],
      "requirements": [
        {
          "kind": "sighting",
          "where": {
            "species": "Whitetail",
            "minDistanceM": 75
          },
          "count": 1,
          "distinctBy": "animalId"
        }
      ]
    },
    "readiness": "draft",
    "dependencies": [
      "reserve-viewpoint-routing",
      "authenticated-reserve-field-profile"
    ]
  },
  {
    "id": "reserve.thicket-trace",
    "regionId": "reserve",
    "region": 6,
    "chapter": 1,
    "site": 0,
    "series": "special",
    "title": "Two trails, one stand",
    "guide": 3,
    "intro": "Sam: Fresh prints cross the old path. Follow the sign and identify a deer nearby.",
    "task": "Read a whitetail track and identify a whitetail.",
    "after": "The trail is fresh. We're not following last year's sign.",
    "reward": 252,
    "xp": 50,
    "survey": true,
    "objective": {
      "protect": [
        "Whitetail",
        "Mule",
        "Elk",
        "Moose"
      ],
      "requirements": [
        {
          "kind": "track",
          "where": {
            "species": "Whitetail"
          },
          "count": 1,
          "distinctBy": "animalId"
        },
        {
          "kind": "sighting",
          "where": {
            "species": "Whitetail"
          },
          "count": 1,
          "distinctBy": "animalId"
        }
      ]
    },
    "readiness": "draft",
    "dependencies": [
      "reserve-viewpoint-routing",
      "authenticated-reserve-track-proof",
      "authenticated-reserve-field-profile"
    ]
  },
  {
    "id": "reserve.stand-return",
    "regionId": "reserve",
    "region": 6,
    "chapter": 1,
    "site": 0,
    "series": "rifle",
    "title": "One for the freezer",
    "guide": 3,
    "intro": "Sam: One clean recovery will finish our first page. Then we'll investigate the forked shed.",
    "task": "Recover a whitetail with one recorded hit.",
    "after": "Put the shed drawing at the top of the page.",
    "reward": 264,
    "xp": 50,
    "survey": false,
    "requiredClass": "rifle",
    "objective": {
      "protect": [
        "Mule",
        "Elk",
        "Moose"
      ],
      "requirements": [
        {
          "kind": "harvest",
          "where": {
            "species": "Whitetail",
            "hits": 1
          },
          "count": 1,
          "distinctBy": "animalId"
        }
      ]
    },
    "readiness": "draft",
    "dependencies": [
      "reserve-viewpoint-routing"
    ]
  },
  {
    "id": "reserve.hairpin-glass",
    "regionId": "reserve",
    "region": 6,
    "chapter": 2,
    "site": 1,
    "series": "survey",
    "title": "The second mark",
    "guide": 3,
    "intro": "Sam: Everyone says Dad drew the buck backwards. Watch the turn in the trail.",
    "task": "Identify a mule deer at Hairpin cut.",
    "after": "He really does come down that bend.",
    "reward": 220,
    "xp": 50,
    "survey": true,
    "objective": {
      "protect": [
        "Whitetail",
        "Mule",
        "Elk",
        "Moose"
      ],
      "requirements": [
        {
          "kind": "sighting",
          "where": {
            "species": "Mule",
            "site": 1
          },
          "count": 1,
          "distinctBy": "animalId"
        }
      ]
    },
    "readiness": "draft",
    "dependencies": [
      "reserve-viewpoint-routing",
      "authenticated-reserve-field-profile"
    ]
  },
  {
    "id": "reserve.mule-tally",
    "regionId": "reserve",
    "region": 6,
    "chapter": 2,
    "site": 1,
    "series": "survey",
    "title": "Two at the cut",
    "guide": 3,
    "intro": "Sam: A doe and buck passed the bend. Make sure the notebook records different animals.",
    "task": "Identify two distinct mule deer.",
    "after": "Two separate animals. That's a better count.",
    "reward": 232,
    "xp": 50,
    "survey": true,
    "objective": {
      "protect": [
        "Whitetail",
        "Mule",
        "Elk",
        "Moose"
      ],
      "requirements": [
        {
          "kind": "sighting",
          "where": {
            "species": "Mule"
          },
          "count": 2,
          "distinctBy": "animalId"
        }
      ]
    },
    "readiness": "draft",
    "dependencies": [
      "reserve-viewpoint-routing",
      "authenticated-reserve-field-profile"
    ]
  },
  {
    "id": "reserve.mule-prints",
    "regionId": "reserve",
    "region": 6,
    "chapter": 2,
    "site": 1,
    "series": "special",
    "title": "A trail doubled back",
    "guide": 3,
    "intro": "Sam: The tracks cross themselves. Read fresh sign from the mule deer trail.",
    "task": "Read a mule deer track.",
    "after": "The trail bends back toward the ridge.",
    "reward": 244,
    "xp": 50,
    "survey": true,
    "objective": {
      "protect": [
        "Whitetail",
        "Mule",
        "Elk",
        "Moose"
      ],
      "requirements": [
        {
          "kind": "track",
          "where": {
            "species": "Mule"
          },
          "count": 1,
          "distinctBy": "animalId"
        }
      ]
    },
    "readiness": "draft",
    "dependencies": [
      "reserve-viewpoint-routing",
      "authenticated-reserve-track-proof"
    ]
  },
  {
    "id": "reserve.mule-doe",
    "regionId": "reserve",
    "region": 6,
    "chapter": 2,
    "site": 1,
    "series": "rifle",
    "title": "Room on the slope",
    "guide": 3,
    "intro": "Sam: Keep the young animals protected. A mature doe is our management assignment.",
    "task": "Recover a mature mule deer doe.",
    "after": "We'll keep the young herd out of this assignment.",
    "reward": 256,
    "xp": 50,
    "survey": false,
    "requiredClass": "rifle",
    "objective": {
      "protect": [
        "Whitetail",
        "Elk",
        "Moose"
      ],
      "requirements": [
        {
          "kind": "harvest",
          "where": {
            "species": "Mule",
            "sex": "Female",
            "minAge": 2
          },
          "count": 1,
          "distinctBy": "animalId"
        }
      ]
    },
    "readiness": "draft",
    "dependencies": [
      "reserve-viewpoint-routing"
    ]
  },
  {
    "id": "reserve.mule-feed",
    "regionId": "reserve",
    "region": 6,
    "chapter": 2,
    "site": 5,
    "series": "survey",
    "title": "The grass shelf",
    "guide": 3,
    "intro": "Sam: That little grass shelf is more important than it looks. Watch a deer actually feed there.",
    "task": "Observe a feeding mule deer.",
    "after": "That shelf deserves its own mark.",
    "reward": 268,
    "xp": 50,
    "survey": true,
    "objective": {
      "protect": [
        "Whitetail",
        "Mule",
        "Elk",
        "Moose"
      ],
      "requirements": [
        {
          "kind": "sighting",
          "where": {
            "species": "Mule",
            "mode": "feeding"
          },
          "count": 1,
          "distinctBy": "animalId"
        }
      ]
    },
    "readiness": "draft",
    "dependencies": [
      "reserve-viewpoint-routing",
      "authenticated-reserve-field-profile"
    ]
  },
  {
    "id": "reserve.mule-buck",
    "regionId": "reserve",
    "region": 6,
    "chapter": 2,
    "site": 4,
    "series": "survey",
    "title": "The split fork",
    "guide": 3,
    "intro": "Sam: Mule racks branch differently from the deer in Ohio. Find a buck and record its visible points.",
    "task": "Identify a male mule deer with at least four points.",
    "after": "That's the shape Dad tried to draw.",
    "reward": 280,
    "xp": 50,
    "survey": true,
    "objective": {
      "protect": [
        "Whitetail",
        "Mule",
        "Elk",
        "Moose"
      ],
      "requirements": [
        {
          "kind": "sighting",
          "where": {
            "species": "Mule",
            "sex": "Male",
            "minPoints": 4
          },
          "count": 1,
          "distinctBy": "animalId"
        }
      ]
    },
    "readiness": "draft",
    "dependencies": [
      "reserve-viewpoint-routing",
      "authenticated-reserve-field-profile"
    ]
  },
  {
    "id": "reserve.clear-cut",
    "regionId": "reserve",
    "region": 6,
    "chapter": 2,
    "site": 1,
    "series": "rifle",
    "title": "Wait for the opening",
    "guide": 3,
    "intro": "Sam: We need a recovery at the bend, not a rushed second shot.",
    "task": "Recover a mule deer with one recorded hit.",
    "after": "The lower path is clear. Let's check the crossing.",
    "reward": 292,
    "xp": 50,
    "survey": false,
    "requiredClass": "rifle",
    "objective": {
      "protect": [
        "Whitetail",
        "Elk",
        "Moose"
      ],
      "requirements": [
        {
          "kind": "harvest",
          "where": {
            "species": "Mule",
            "hits": 1
          },
          "count": 1,
          "distinctBy": "animalId"
        }
      ]
    },
    "readiness": "draft",
    "dependencies": [
      "reserve-viewpoint-routing"
    ]
  },
  {
    "id": "reserve.lower-crossing",
    "regionId": "reserve",
    "region": 6,
    "chapter": 2,
    "site": 1,
    "series": "survey",
    "title": "Beyond the hairpin",
    "guide": 3,
    "intro": "Sam: Glass the doe and then the buck before we write the lead into the book.",
    "task": "Identify a female and a male mule deer in one outing.",
    "after": "Now we know which animal we're looking for.",
    "reward": 304,
    "xp": 50,
    "survey": true,
    "objective": {
      "protect": [
        "Whitetail",
        "Mule",
        "Elk",
        "Moose"
      ],
      "requirements": [
        {
          "kind": "sighting",
          "where": {
            "species": "Mule",
            "sex": "Female"
          },
          "count": 1,
          "distinctBy": "animalId"
        },
        {
          "kind": "sighting",
          "where": {
            "species": "Mule",
            "sex": "Male"
          },
          "count": 1,
          "distinctBy": "animalId"
        }
      ]
    },
    "readiness": "draft",
    "dependencies": [
      "reserve-viewpoint-routing",
      "authenticated-reserve-field-profile"
    ]
  },
  {
    "id": "reserve.echo-bowl",
    "regionId": "reserve",
    "region": 6,
    "chapter": 3,
    "site": 2,
    "series": "survey",
    "title": "The third pencil mark",
    "guide": 3,
    "intro": "Sam: There's an old bowl above camp. Find an elk in the opening before we investigate the calls.",
    "task": "Identify an elk at Echo bowl.",
    "after": "There's the first voice in the bowl.",
    "reward": 260,
    "xp": 50,
    "survey": true,
    "objective": {
      "protect": [
        "Whitetail",
        "Mule",
        "Elk",
        "Moose"
      ],
      "requirements": [
        {
          "kind": "sighting",
          "where": {
            "species": "Elk",
            "site": 2
          },
          "count": 1,
          "distinctBy": "animalId"
        }
      ]
    },
    "readiness": "draft",
    "dependencies": [
      "reserve-viewpoint-routing",
      "authenticated-reserve-field-profile"
    ]
  },
  {
    "id": "reserve.elk-count",
    "regionId": "reserve",
    "region": 6,
    "chapter": 3,
    "site": 2,
    "series": "survey",
    "title": "Not the same bull",
    "guide": 3,
    "intro": "Sam: I keep hearing two answers. Confirm two distinct elk, not one moving through the trees.",
    "task": "Identify two distinct elk.",
    "after": "Two animals. We still need to place the voices.",
    "reward": 272,
    "xp": 50,
    "survey": true,
    "objective": {
      "protect": [
        "Whitetail",
        "Mule",
        "Elk",
        "Moose"
      ],
      "requirements": [
        {
          "kind": "sighting",
          "where": {
            "species": "Elk"
          },
          "count": 2,
          "distinctBy": "animalId"
        }
      ]
    },
    "readiness": "draft",
    "dependencies": [
      "reserve-viewpoint-routing",
      "authenticated-reserve-field-profile"
    ]
  },
  {
    "id": "reserve.elk-cow",
    "regionId": "reserve",
    "region": 6,
    "chapter": 3,
    "site": 5,
    "series": "crossbow",
    "title": "The meadow group",
    "guide": 3,
    "intro": "Sam: Use the new crossbow series on a mature cow; keep the calves untouched.",
    "task": "Recover a mature female elk with the equipped crossbow.",
    "after": "A good recovery; we'll leave the rest of the group to feed.",
    "reward": 284,
    "xp": 50,
    "survey": false,
    "requiredClass": "crossbow",
    "objective": {
      "protect": [
        "Whitetail",
        "Mule",
        "Moose"
      ],
      "requirements": [
        {
          "kind": "harvest",
          "where": {
            "species": "Elk",
            "sex": "Female",
            "minAge": 2
          },
          "count": 1,
          "distinctBy": "animalId"
        }
      ]
    },
    "readiness": "draft",
    "dependencies": [
      "reserve-viewpoint-routing",
      "crossbow-gameplay-and-story-unlock"
    ]
  },
  {
    "id": "reserve.elk-branches",
    "regionId": "reserve",
    "region": 6,
    "chapter": 3,
    "site": 4,
    "series": "survey",
    "title": "An old broken tine",
    "guide": 3,
    "intro": "Sam: The last survey found a broken tine. Record an elk shed before we head up the ridge.",
    "task": "Collect an elk shed.",
    "after": "That curve looks familiar.",
    "reward": 296,
    "xp": 50,
    "survey": true,
    "objective": {
      "protect": [
        "Whitetail",
        "Mule",
        "Elk",
        "Moose"
      ],
      "requirements": [
        {
          "kind": "shed",
          "where": {
            "species": "Elk"
          },
          "count": 1,
          "distinctBy": "animalId"
        }
      ]
    },
    "readiness": "draft",
    "dependencies": [
      "reserve-viewpoint-routing",
      "authenticated-reserve-shed-collection"
    ]
  },
  {
    "id": "reserve.elk-feeding",
    "regionId": "reserve",
    "region": 6,
    "chapter": 3,
    "site": 2,
    "series": "survey",
    "title": "Before the calls",
    "guide": 3,
    "intro": "Sam: Watch how the herd behaves before the evening calls start.",
    "task": "Observe a feeding elk.",
    "after": "They were settled until the other sound came back.",
    "reward": 308,
    "xp": 50,
    "survey": true,
    "objective": {
      "protect": [
        "Whitetail",
        "Mule",
        "Elk",
        "Moose"
      ],
      "requirements": [
        {
          "kind": "sighting",
          "where": {
            "species": "Elk",
            "mode": "feeding"
          },
          "count": 1,
          "distinctBy": "animalId"
        }
      ]
    },
    "readiness": "draft",
    "dependencies": [
      "reserve-viewpoint-routing",
      "authenticated-reserve-field-profile"
    ]
  },
  {
    "id": "reserve.elk-woodline",
    "regionId": "reserve",
    "region": 6,
    "chapter": 3,
    "site": 4,
    "series": "special",
    "title": "Tracks above the bowl",
    "guide": 3,
    "intro": "Sam: The upper trail is muddy. Read fresh elk sign and glass an elk in the same outing.",
    "task": "Read an elk track and identify an elk.",
    "after": "We've got a route up to the bowl.",
    "reward": 320,
    "xp": 50,
    "survey": true,
    "objective": {
      "protect": [
        "Whitetail",
        "Mule",
        "Elk",
        "Moose"
      ],
      "requirements": [
        {
          "kind": "track",
          "where": {
            "species": "Elk"
          },
          "count": 1,
          "distinctBy": "animalId"
        },
        {
          "kind": "sighting",
          "where": {
            "species": "Elk"
          },
          "count": 1,
          "distinctBy": "animalId"
        }
      ]
    },
    "readiness": "draft",
    "dependencies": [
      "reserve-viewpoint-routing",
      "authenticated-reserve-track-proof",
      "authenticated-reserve-field-profile"
    ]
  },
  {
    "id": "reserve.elk-range",
    "regionId": "reserve",
    "region": 6,
    "chapter": 3,
    "site": 2,
    "series": "crossbow",
    "title": "The short clearing",
    "guide": 3,
    "intro": "Sam: The heritage equipment challenge is a deliberate short-range hunt. Use the crossbow and recover one animal.",
    "task": "Recover an elk within 50 metres using the equipped crossbow.",
    "after": "The new equipment has earned its place in the field book.",
    "reward": 332,
    "xp": 50,
    "survey": false,
    "requiredClass": "crossbow",
    "objective": {
      "protect": [
        "Whitetail",
        "Mule",
        "Moose"
      ],
      "requirements": [
        {
          "kind": "harvest",
          "where": {
            "species": "Elk",
            "maxDistanceM": 50
          },
          "count": 1,
          "distinctBy": "animalId"
        }
      ]
    },
    "readiness": "draft",
    "dependencies": [
      "reserve-viewpoint-routing",
      "crossbow-gameplay-and-story-unlock"
    ]
  },
  {
    "id": "reserve.second-voice",
    "regionId": "reserve",
    "region": 6,
    "chapter": 3,
    "site": 2,
    "series": "survey",
    "title": "Two answering bulls",
    "guide": 3,
    "intro": "Sam: Last time one call started before the other ended. Glass two different male elk.",
    "task": "Identify two distinct male elk.",
    "after": "That's the evidence we needed for Last Echo.",
    "reward": 344,
    "xp": 50,
    "survey": true,
    "objective": {
      "protect": [
        "Whitetail",
        "Mule",
        "Elk",
        "Moose"
      ],
      "requirements": [
        {
          "kind": "sighting",
          "where": {
            "species": "Elk",
            "sex": "Male"
          },
          "count": 2,
          "distinctBy": "animalId"
        }
      ]
    },
    "readiness": "draft",
    "dependencies": [
      "reserve-viewpoint-routing",
      "authenticated-reserve-field-profile"
    ]
  },
  {
    "id": "reserve.willow-bank",
    "regionId": "reserve",
    "region": 6,
    "chapter": 4,
    "site": 3,
    "series": "survey",
    "title": "The fourth mark",
    "guide": 3,
    "intro": "Sam: The willow bank has tracks deeper than my boot. Glass a moose from the thicket.",
    "task": "Identify a moose at Willow thicket.",
    "after": "Dad always circled this bank.",
    "reward": 300,
    "xp": 50,
    "survey": true,
    "objective": {
      "protect": [
        "Whitetail",
        "Mule",
        "Elk",
        "Moose"
      ],
      "requirements": [
        {
          "kind": "sighting",
          "where": {
            "species": "Moose",
            "site": 3
          },
          "count": 1,
          "distinctBy": "animalId"
        }
      ]
    },
    "readiness": "draft",
    "dependencies": [
      "reserve-viewpoint-routing",
      "authenticated-reserve-field-profile"
    ]
  },
  {
    "id": "reserve.moose-cow",
    "regionId": "reserve",
    "region": 6,
    "chapter": 4,
    "site": 3,
    "series": "survey",
    "title": "Bank-side census",
    "guide": 3,
    "intro": "Sam: Record the cow before we look for the old bull.",
    "task": "Identify a female moose.",
    "after": "The cow has her own line in the notes.",
    "reward": 312,
    "xp": 50,
    "survey": true,
    "objective": {
      "protect": [
        "Whitetail",
        "Mule",
        "Elk",
        "Moose"
      ],
      "requirements": [
        {
          "kind": "sighting",
          "where": {
            "species": "Moose",
            "sex": "Female"
          },
          "count": 1,
          "distinctBy": "animalId"
        }
      ]
    },
    "readiness": "draft",
    "dependencies": [
      "reserve-viewpoint-routing",
      "authenticated-reserve-field-profile"
    ]
  },
  {
    "id": "reserve.moose-mud",
    "regionId": "reserve",
    "region": 6,
    "chapter": 4,
    "site": 3,
    "series": "special",
    "title": "A print in the mud",
    "guide": 3,
    "intro": "Sam: Fresh mud tells a better story than the old drawing. Read a moose track.",
    "task": "Read a moose track.",
    "after": "That print is wider than the one at the bend.",
    "reward": 324,
    "xp": 50,
    "survey": true,
    "objective": {
      "protect": [
        "Whitetail",
        "Mule",
        "Elk",
        "Moose"
      ],
      "requirements": [
        {
          "kind": "track",
          "where": {
            "species": "Moose"
          },
          "count": 1,
          "distinctBy": "animalId"
        }
      ]
    },
    "readiness": "draft",
    "dependencies": [
      "reserve-viewpoint-routing",
      "authenticated-reserve-track-proof"
    ]
  },
  {
    "id": "reserve.moose-willow",
    "regionId": "reserve",
    "region": 6,
    "chapter": 4,
    "site": 3,
    "series": "survey",
    "title": "Along the willows",
    "guide": 3,
    "intro": "Sam: The willows are cropped low. Watch a moose actually feed.",
    "task": "Observe a feeding moose.",
    "after": "We'll keep this bank marked as a feeding site.",
    "reward": 336,
    "xp": 50,
    "survey": true,
    "objective": {
      "protect": [
        "Whitetail",
        "Mule",
        "Elk",
        "Moose"
      ],
      "requirements": [
        {
          "kind": "sighting",
          "where": {
            "species": "Moose",
            "mode": "feeding"
          },
          "count": 1,
          "distinctBy": "animalId"
        }
      ]
    },
    "readiness": "draft",
    "dependencies": [
      "reserve-viewpoint-routing",
      "authenticated-reserve-field-profile"
    ]
  },
  {
    "id": "reserve.moose-pair",
    "regionId": "reserve",
    "region": 6,
    "chapter": 4,
    "site": 3,
    "series": "survey",
    "title": "A quiet count",
    "guide": 3,
    "intro": "Sam: The marsh held more than one animal last week. Confirm two identities.",
    "task": "Identify two distinct moose.",
    "after": "Two identities, not two photographs of one bull.",
    "reward": 348,
    "xp": 50,
    "survey": true,
    "objective": {
      "protect": [
        "Whitetail",
        "Mule",
        "Elk",
        "Moose"
      ],
      "requirements": [
        {
          "kind": "sighting",
          "where": {
            "species": "Moose"
          },
          "count": 2,
          "distinctBy": "animalId"
        }
      ]
    },
    "readiness": "draft",
    "dependencies": [
      "reserve-viewpoint-routing",
      "authenticated-reserve-field-profile"
    ]
  },
  {
    "id": "reserve.moose-palm",
    "regionId": "reserve",
    "region": 6,
    "chapter": 4,
    "site": 4,
    "series": "survey",
    "title": "The first broad palm",
    "guide": 3,
    "intro": "Sam: Look for a male with developed antlers; we need a real observation, not a record score.",
    "task": "Identify a male moose with at least two antler points.",
    "after": "That's the broad outline I remember.",
    "reward": 360,
    "xp": 50,
    "survey": true,
    "objective": {
      "protect": [
        "Whitetail",
        "Mule",
        "Elk",
        "Moose"
      ],
      "requirements": [
        {
          "kind": "sighting",
          "where": {
            "species": "Moose",
            "sex": "Male",
            "minPoints": 2
          },
          "count": 1,
          "distinctBy": "animalId"
        }
      ]
    },
    "readiness": "draft",
    "dependencies": [
      "reserve-viewpoint-routing",
      "authenticated-reserve-field-profile"
    ]
  },
  {
    "id": "reserve.moose-management",
    "regionId": "reserve",
    "region": 6,
    "chapter": 4,
    "site": 3,
    "series": "rifle",
    "title": "A mature animal",
    "guide": 3,
    "intro": "Sam: One mature animal will complete our management record. Leave the young moose alone.",
    "task": "Recover a moose at least three years old.",
    "after": "We'll keep the measurements with the marsh survey.",
    "reward": 372,
    "xp": 50,
    "survey": false,
    "requiredClass": "rifle",
    "objective": {
      "protect": [
        "Whitetail",
        "Mule",
        "Elk"
      ],
      "requirements": [
        {
          "kind": "harvest",
          "where": {
            "species": "Moose",
            "minAge": 3
          },
          "count": 1,
          "distinctBy": "animalId"
        }
      ]
    },
    "readiness": "draft",
    "dependencies": [
      "reserve-viewpoint-routing"
    ]
  },
  {
    "id": "reserve.north-bank",
    "regionId": "reserve",
    "region": 6,
    "chapter": 4,
    "site": 3,
    "series": "special",
    "title": "Across North Fork",
    "guide": 3,
    "intro": "Sam: Read the track and confirm the bull before we begin the North Fork lead.",
    "task": "Read a moose track and identify a male moose.",
    "after": "The old fork is marked again.",
    "reward": 384,
    "xp": 50,
    "survey": true,
    "objective": {
      "protect": [
        "Whitetail",
        "Mule",
        "Elk",
        "Moose"
      ],
      "requirements": [
        {
          "kind": "track",
          "where": {
            "species": "Moose"
          },
          "count": 1,
          "distinctBy": "animalId"
        },
        {
          "kind": "sighting",
          "where": {
            "species": "Moose",
            "sex": "Male"
          },
          "count": 1,
          "distinctBy": "animalId"
        }
      ]
    },
    "readiness": "draft",
    "dependencies": [
      "reserve-viewpoint-routing",
      "authenticated-reserve-track-proof",
      "authenticated-reserve-field-profile"
    ]
  },
  {
    "id": "reserve.last-pencil",
    "regionId": "reserve",
    "region": 6,
    "chapter": 5,
    "site": 4,
    "series": "survey",
    "title": "The last pencil mark",
    "guide": 3,
    "intro": "Sam: There is only one mark left. Find an elk above the pass.",
    "task": "Identify an elk at High pass.",
    "after": "We're standing where Dad drew the last line.",
    "reward": 340,
    "xp": 50,
    "survey": true,
    "objective": {
      "protect": [
        "Whitetail",
        "Mule",
        "Elk",
        "Moose"
      ],
      "requirements": [
        {
          "kind": "sighting",
          "where": {
            "species": "Elk",
            "site": 4
          },
          "count": 1,
          "distinctBy": "animalId"
        }
      ]
    },
    "readiness": "draft",
    "dependencies": [
      "reserve-viewpoint-routing",
      "authenticated-reserve-field-profile"
    ]
  },
  {
    "id": "reserve.four-trails",
    "regionId": "reserve",
    "region": 6,
    "chapter": 5,
    "site": 5,
    "series": "survey",
    "title": "A reserve census",
    "guide": 3,
    "intro": "Sam: Before we finish the map, record all four resident deer types in the same expedition.",
    "task": "Identify a whitetail, mule deer, elk and moose.",
    "after": "Four species in one record. That is a reserve, not just a trophy.",
    "reward": 352,
    "xp": 50,
    "survey": true,
    "objective": {
      "protect": [
        "Whitetail",
        "Mule",
        "Elk",
        "Moose"
      ],
      "requirements": [
        {
          "kind": "sighting",
          "where": {
            "species": "Whitetail"
          },
          "count": 1,
          "distinctBy": "animalId"
        },
        {
          "kind": "sighting",
          "where": {
            "species": "Mule"
          },
          "count": 1,
          "distinctBy": "animalId"
        },
        {
          "kind": "sighting",
          "where": {
            "species": "Elk"
          },
          "count": 1,
          "distinctBy": "animalId"
        },
        {
          "kind": "sighting",
          "where": {
            "species": "Moose"
          },
          "count": 1,
          "distinctBy": "animalId"
        }
      ]
    },
    "readiness": "draft",
    "dependencies": [
      "reserve-viewpoint-routing",
      "authenticated-reserve-field-profile"
    ]
  },
  {
    "id": "reserve.old-tine",
    "regionId": "reserve",
    "region": 6,
    "chapter": 5,
    "site": 4,
    "series": "special",
    "title": "Dad's fragment",
    "guide": 3,
    "intro": "Sam: The old fragment has a distinctive curve. Collect a new elk shed for the comparison.",
    "task": "Collect an elk shed.",
    "after": "Now there are two pieces beside the map.",
    "reward": 364,
    "xp": 50,
    "survey": true,
    "objective": {
      "protect": [
        "Whitetail",
        "Mule",
        "Elk",
        "Moose"
      ],
      "requirements": [
        {
          "kind": "shed",
          "where": {
            "species": "Elk"
          },
          "count": 1,
          "distinctBy": "animalId"
        }
      ]
    },
    "readiness": "draft",
    "dependencies": [
      "reserve-viewpoint-routing",
      "authenticated-reserve-shed-collection"
    ]
  },
  {
    "id": "reserve.elk-bull",
    "regionId": "reserve",
    "region": 6,
    "chapter": 5,
    "site": 4,
    "series": "survey",
    "title": "Above the old trail",
    "guide": 3,
    "intro": "Sam: The animal we're looking for is an older bull. Confirm one with developed antlers.",
    "task": "Identify a male elk at least three years old.",
    "after": "He has the same heavy silhouette Dad described.",
    "reward": 376,
    "xp": 50,
    "survey": true,
    "objective": {
      "protect": [
        "Whitetail",
        "Mule",
        "Elk",
        "Moose"
      ],
      "requirements": [
        {
          "kind": "sighting",
          "where": {
            "species": "Elk",
            "sex": "Male",
            "minAge": 3
          },
          "count": 1,
          "distinctBy": "animalId"
        }
      ]
    },
    "readiness": "draft",
    "dependencies": [
      "reserve-viewpoint-routing",
      "authenticated-reserve-field-profile"
    ]
  },
  {
    "id": "reserve.meadow-recovery",
    "regionId": "reserve",
    "region": 6,
    "chapter": 5,
    "site": 5,
    "series": "rifle",
    "title": "One last management record",
    "guide": 3,
    "intro": "Sam: Recover a mature cow and finish our final population record before following the last mark.",
    "task": "Recover a mature female elk.",
    "after": "The herd record is complete.",
    "reward": 388,
    "xp": 50,
    "survey": false,
    "requiredClass": "rifle",
    "objective": {
      "protect": [
        "Whitetail",
        "Mule",
        "Moose"
      ],
      "requirements": [
        {
          "kind": "harvest",
          "where": {
            "species": "Elk",
            "sex": "Female",
            "minAge": 2
          },
          "count": 1,
          "distinctBy": "animalId"
        }
      ]
    },
    "readiness": "draft",
    "dependencies": [
      "reserve-viewpoint-routing"
    ]
  },
  {
    "id": "reserve.pass-distance",
    "regionId": "reserve",
    "region": 6,
    "chapter": 5,
    "site": 4,
    "series": "survey",
    "title": "From the high pass",
    "guide": 3,
    "intro": "Sam: The old glass could barely see the far ridge. Confirm an elk at distance.",
    "task": "Identify an elk at least 100 metres away.",
    "after": "The ridge is finally clear in the field book.",
    "reward": 400,
    "xp": 50,
    "survey": true,
    "objective": {
      "protect": [
        "Whitetail",
        "Mule",
        "Elk",
        "Moose"
      ],
      "requirements": [
        {
          "kind": "sighting",
          "where": {
            "species": "Elk",
            "minDistanceM": 100
          },
          "count": 1,
          "distinctBy": "animalId"
        }
      ]
    },
    "readiness": "draft",
    "dependencies": [
      "reserve-viewpoint-routing",
      "authenticated-reserve-field-profile"
    ]
  },
  {
    "id": "reserve.crown-trail",
    "regionId": "reserve",
    "region": 6,
    "chapter": 5,
    "site": 4,
    "series": "special",
    "title": "The dark ridge",
    "guide": 3,
    "intro": "Sam: Read the track of a passing elk and record the antlers of a bull before the last hunt.",
    "task": "Read an elk track and identify a male elk with at least four points.",
    "after": "The track and rack records match the route.",
    "reward": 412,
    "xp": 50,
    "survey": true,
    "objective": {
      "protect": [
        "Whitetail",
        "Mule",
        "Elk",
        "Moose"
      ],
      "requirements": [
        {
          "kind": "track",
          "where": {
            "species": "Elk"
          },
          "count": 1,
          "distinctBy": "animalId"
        },
        {
          "kind": "sighting",
          "where": {
            "species": "Elk",
            "sex": "Male",
            "minPoints": 4
          },
          "count": 1,
          "distinctBy": "animalId"
        }
      ]
    },
    "readiness": "draft",
    "dependencies": [
      "reserve-viewpoint-routing",
      "authenticated-reserve-track-proof",
      "authenticated-reserve-field-profile"
    ]
  },
  {
    "id": "reserve.one-more-day",
    "regionId": "reserve",
    "region": 6,
    "chapter": 5,
    "site": 4,
    "series": "rifle",
    "title": "One more day on the trail",
    "guide": 3,
    "intro": "Sam: Dad taught me to finish a hunt without rushing. Make one clean elk recovery; then we'll follow Thunder Crown.",
    "task": "Recover an elk with a single recorded hit.",
    "after": "The fifth page is complete. Let's go see what Dad left us.",
    "reward": 424,
    "xp": 50,
    "survey": false,
    "requiredClass": "rifle",
    "objective": {
      "protect": [
        "Whitetail",
        "Mule",
        "Moose"
      ],
      "requirements": [
        {
          "kind": "harvest",
          "where": {
            "species": "Elk",
            "hits": 1
          },
          "count": 1,
          "distinctBy": "animalId"
        }
      ]
    },
    "readiness": "draft",
    "dependencies": [
      "reserve-viewpoint-routing"
    ]
  }
];
export const reserveDraftDefinition = {
  "id": "reserve",
  "draft": true,
  "gates": [
    {
      "contracts": [
        "reserve.fallen-shed",
        "reserve.old-stand",
        "reserve.thicket-doe",
        "reserve.brow-sign",
        "reserve.meadow-watch",
        "reserve.ridge-glass",
        "reserve.thicket-trace",
        "reserve.stand-return"
      ],
      "trophy": "reserve.thicket-prince"
    },
    {
      "contracts": [
        "reserve.hairpin-glass",
        "reserve.mule-tally",
        "reserve.mule-prints",
        "reserve.mule-doe",
        "reserve.mule-feed",
        "reserve.mule-buck",
        "reserve.clear-cut",
        "reserve.lower-crossing"
      ],
      "trophy": "reserve.switchback"
    },
    {
      "contracts": [
        "reserve.echo-bowl",
        "reserve.elk-count",
        "reserve.elk-cow",
        "reserve.elk-branches",
        "reserve.elk-feeding",
        "reserve.elk-woodline",
        "reserve.elk-range",
        "reserve.second-voice"
      ],
      "trophy": "reserve.last-echo"
    },
    {
      "contracts": [
        "reserve.willow-bank",
        "reserve.moose-cow",
        "reserve.moose-mud",
        "reserve.moose-willow",
        "reserve.moose-pair",
        "reserve.moose-palm",
        "reserve.moose-management",
        "reserve.north-bank"
      ],
      "trophy": "reserve.north-fork"
    },
    {
      "contracts": [
        "reserve.last-pencil",
        "reserve.four-trails",
        "reserve.old-tine",
        "reserve.elk-bull",
        "reserve.meadow-recovery",
        "reserve.pass-distance",
        "reserve.crown-trail",
        "reserve.one-more-day"
      ],
      "trophy": "reserve.thunder-crown"
    }
  ]
};
