// Authored Region 2 candidate campaign, canonical V4 objective schema; extra residents and sites must be implemented first.
// DRAFT ONLY: no publication until actual site routing, proofs, equipment, seeded encounter and trophy integration tests pass.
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
        "Moose",
        "Fallow deer",
        "Red deer",
        "Black bear",
        "Coyote",
        "Ruffed grouse",
        "Snowshoe hare",
        "Red squirrel"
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
    "series": "shotgun",
    "title": "Under the old stand",
    "guide": 3,
    "intro": "Sam: Dad always heard grouse drumming under this stand. Let's put two birds in the camp kitchen.",
    "task": "Recover two distinct ruffed grouse using the equipped shotgun.",
    "after": "That's a different sound in the woods. We'll keep the stand quiet for the deer now.",
    "reward": 192,
    "xp": 50,
    "survey": false,
    "objective": {
      "protect": [
        "Whitetail",
        "Mule",
        "Elk",
        "Moose",
        "Fallow deer",
        "Red deer",
        "Black bear",
        "Coyote",
        "Snowshoe hare",
        "Red squirrel"
      ],
      "requirements": [
        {
          "kind": "harvest",
          "where": {
            "species": "Ruffed grouse"
          },
          "count": 2,
          "distinctBy": "animalId"
        }
      ]
    },
    "readiness": "draft",
    "dependencies": [
      "reserve-viewpoint-routing",
      "verified-shotgun-unlock-and-bird/small-game-gameplay",
      "new-validated-resident:Ruffed grouse"
    ],
    "requiredClass": "shotgun"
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
        "Moose",
        "Fallow deer",
        "Red deer",
        "Black bear",
        "Coyote",
        "Ruffed grouse",
        "Snowshoe hare",
        "Red squirrel"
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
        "Moose",
        "Fallow deer",
        "Red deer",
        "Black bear",
        "Coyote",
        "Ruffed grouse",
        "Snowshoe hare",
        "Red squirrel"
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
    "series": "shotgun",
    "title": "The meadow edge",
    "guide": 3,
    "intro": "Sam: The brush is moving along the meadow. The kitchen has asked for a hare, not another deer.",
    "task": "Recover a snowshoe hare.",
    "after": "Small game has its own trails. Keep the notes beside the deer count.",
    "reward": 228,
    "xp": 50,
    "survey": false,
    "objective": {
      "protect": [
        "Whitetail",
        "Mule",
        "Elk",
        "Moose",
        "Fallow deer",
        "Red deer",
        "Black bear",
        "Coyote",
        "Ruffed grouse",
        "Red squirrel"
      ],
      "requirements": [
        {
          "kind": "harvest",
          "where": {
            "species": "Snowshoe hare"
          },
          "count": 1,
          "distinctBy": "animalId"
        }
      ]
    },
    "readiness": "draft",
    "dependencies": [
      "reserve-viewpoint-routing",
      "verified-shotgun-unlock-and-bird/small-game-gameplay",
      "new-validated-resident:Snowshoe hare"
    ],
    "requiredClass": "shotgun"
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
    "intro": "Sam: The pass has deer in the distance and squirrels right beside us. Record both scales of the reserve.",
    "task": "Identify a whitetail at least 75 metres away and a red squirrel.",
    "after": "There's more going on here than the rack at the end of the trail.",
    "reward": 240,
    "xp": 50,
    "survey": true,
    "objective": {
      "protect": [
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
      "requirements": [
        {
          "kind": "sighting",
          "where": {
            "species": "Whitetail",
            "minDistanceM": 75
          },
          "count": 1,
          "distinctBy": "animalId"
        },
        {
          "kind": "sighting",
          "where": {
            "species": "Red squirrel"
          },
          "count": 1,
          "distinctBy": "animalId"
        }
      ]
    },
    "readiness": "draft",
    "dependencies": [
      "reserve-viewpoint-routing",
      "authenticated-reserve-field-profile",
      "new-validated-resident:Red squirrel"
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
        "Moose",
        "Fallow deer",
        "Red deer",
        "Black bear",
        "Coyote",
        "Ruffed grouse",
        "Snowshoe hare",
        "Red squirrel"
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
      "authenticated-reserve-field-profile",
      "authenticated-reserve-track-proof"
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
        "Moose",
        "Fallow deer",
        "Red deer",
        "Black bear",
        "Coyote",
        "Ruffed grouse",
        "Snowshoe hare",
        "Red squirrel"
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
        "Moose",
        "Fallow deer",
        "Red deer",
        "Black bear",
        "Coyote",
        "Ruffed grouse",
        "Snowshoe hare",
        "Red squirrel"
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
    "series": "rifle",
    "title": "The other trail",
    "guide": 3,
    "intro": "Sam: There are little canine tracks along the bend. The management team has assigned one coyote recovery.",
    "task": "Recover one coyote.",
    "after": "The deer use a separate route from that predator. Mark them both.",
    "reward": 232,
    "xp": 50,
    "survey": false,
    "objective": {
      "protect": [
        "Whitetail",
        "Mule",
        "Elk",
        "Moose",
        "Fallow deer",
        "Red deer",
        "Black bear",
        "Ruffed grouse",
        "Snowshoe hare",
        "Red squirrel"
      ],
      "requirements": [
        {
          "kind": "harvest",
          "where": {
            "species": "Coyote"
          },
          "count": 1,
          "distinctBy": "animalId"
        }
      ]
    },
    "readiness": "draft",
    "dependencies": [
      "reserve-viewpoint-routing",
      "new-validated-resident:Coyote"
    ],
    "requiredClass": "rifle"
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
        "Moose",
        "Fallow deer",
        "Red deer",
        "Black bear",
        "Coyote",
        "Ruffed grouse",
        "Snowshoe hare",
        "Red squirrel"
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
        "Moose",
        "Fallow deer",
        "Red deer",
        "Black bear",
        "Coyote",
        "Ruffed grouse",
        "Snowshoe hare",
        "Red squirrel"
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
    "series": "rifle",
    "title": "The grass shelf",
    "guide": 3,
    "intro": "Sam: We counted the young deer below. Our next management record is an older male from the upland herd.",
    "task": "Recover a mature male mule deer.",
    "after": "We'll compare his measurements to Dad's notes.",
    "reward": 268,
    "xp": 50,
    "survey": false,
    "objective": {
      "protect": [
        "Whitetail",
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
      "requirements": [
        {
          "kind": "harvest",
          "where": {
            "species": "Mule",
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
      "reserve-viewpoint-routing"
    ],
    "requiredClass": "rifle"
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
        "Moose",
        "Fallow deer",
        "Red deer",
        "Black bear",
        "Coyote",
        "Ruffed grouse",
        "Snowshoe hare",
        "Red squirrel"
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
        "Moose",
        "Fallow deer",
        "Red deer",
        "Black bear",
        "Coyote",
        "Ruffed grouse",
        "Snowshoe hare",
        "Red squirrel"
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
        "Moose",
        "Fallow deer",
        "Red deer",
        "Black bear",
        "Coyote",
        "Ruffed grouse",
        "Snowshoe hare",
        "Red squirrel"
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
        "Moose",
        "Fallow deer",
        "Red deer",
        "Black bear",
        "Coyote",
        "Ruffed grouse",
        "Snowshoe hare",
        "Red squirrel"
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
    "title": "At the berry edge",
    "guide": 3,
    "intro": "Sam: The berry slope draws a bear as well as the herd. Identify both before we investigate the calls.",
    "task": "Identify a black bear and an elk during one outing.",
    "after": "Two very different animals sharing one hillside.",
    "reward": 272,
    "xp": 50,
    "survey": true,
    "objective": {
      "protect": [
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
      "requirements": [
        {
          "kind": "sighting",
          "where": {
            "species": "Black bear"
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
      "authenticated-reserve-field-profile",
      "new-validated-resident:Black bear"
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
        "Moose",
        "Fallow deer",
        "Red deer",
        "Black bear",
        "Coyote",
        "Ruffed grouse",
        "Snowshoe hare",
        "Red squirrel"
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
        "Moose",
        "Fallow deer",
        "Red deer",
        "Black bear",
        "Coyote",
        "Ruffed grouse",
        "Snowshoe hare",
        "Red squirrel"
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
    "series": "crossbow",
    "title": "Before the calls",
    "guide": 3,
    "intro": "Sam: Red deer use the far meadow in our reserve. This crossbow contract is for one mature animal.",
    "task": "Recover a mature red deer using the equipped crossbow.",
    "after": "Different antlers, different movement. That's a useful comparison.",
    "reward": 308,
    "xp": 50,
    "survey": false,
    "objective": {
      "protect": [
        "Whitetail",
        "Mule",
        "Elk",
        "Moose",
        "Fallow deer",
        "Black bear",
        "Coyote",
        "Ruffed grouse",
        "Snowshoe hare",
        "Red squirrel"
      ],
      "requirements": [
        {
          "kind": "harvest",
          "where": {
            "species": "Red deer",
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
      "crossbow-gameplay-and-story-unlock",
      "new-validated-resident:Red deer"
    ],
    "requiredClass": "crossbow"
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
        "Moose",
        "Fallow deer",
        "Red deer",
        "Black bear",
        "Coyote",
        "Ruffed grouse",
        "Snowshoe hare",
        "Red squirrel"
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
      "authenticated-reserve-field-profile",
      "authenticated-reserve-track-proof"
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
        "Moose",
        "Fallow deer",
        "Red deer",
        "Black bear",
        "Coyote",
        "Ruffed grouse",
        "Snowshoe hare",
        "Red squirrel"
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
        "Moose",
        "Fallow deer",
        "Red deer",
        "Black bear",
        "Coyote",
        "Ruffed grouse",
        "Snowshoe hare",
        "Red squirrel"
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
        "Moose",
        "Fallow deer",
        "Red deer",
        "Black bear",
        "Coyote",
        "Ruffed grouse",
        "Snowshoe hare",
        "Red squirrel"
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
        "Moose",
        "Fallow deer",
        "Red deer",
        "Black bear",
        "Coyote",
        "Ruffed grouse",
        "Snowshoe hare",
        "Red squirrel"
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
        "Moose",
        "Fallow deer",
        "Red deer",
        "Black bear",
        "Coyote",
        "Ruffed grouse",
        "Snowshoe hare",
        "Red squirrel"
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
    "series": "rifle",
    "title": "The willow neighbors",
    "guide": 3,
    "intro": "Sam: The fallow group came down to the willows after the rain. Record a mature animal, then return to the moose survey.",
    "task": "Recover a mature fallow deer.",
    "after": "The palms are nothing like the moose's, even from a distance.",
    "reward": 336,
    "xp": 50,
    "survey": false,
    "objective": {
      "protect": [
        "Whitetail",
        "Mule",
        "Elk",
        "Moose",
        "Red deer",
        "Black bear",
        "Coyote",
        "Ruffed grouse",
        "Snowshoe hare",
        "Red squirrel"
      ],
      "requirements": [
        {
          "kind": "harvest",
          "where": {
            "species": "Fallow deer",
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
      "new-validated-resident:Fallow deer"
    ],
    "requiredClass": "rifle"
  },
  {
    "id": "reserve.moose-pair",
    "regionId": "reserve",
    "region": 6,
    "chapter": 4,
    "site": 3,
    "series": "rifle",
    "title": "The neighboring ridge",
    "guide": 3,
    "intro": "Sam: The berry ridge has a separate management assignment. Record one mature bear before we go back to North Fork.",
    "task": "Recover a mature black bear.",
    "after": "The bear's movement is worth keeping in a separate field record.",
    "reward": 348,
    "xp": 50,
    "survey": false,
    "objective": {
      "protect": [
        "Whitetail",
        "Mule",
        "Elk",
        "Moose",
        "Fallow deer",
        "Red deer",
        "Coyote",
        "Ruffed grouse",
        "Snowshoe hare",
        "Red squirrel"
      ],
      "requirements": [
        {
          "kind": "harvest",
          "where": {
            "species": "Black bear",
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
      "new-validated-resident:Black bear"
    ],
    "requiredClass": "rifle"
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
    "intro": "Sam: Glass both types of palm without confusing their measurements.",
    "task": "Identify a male moose with at least two antler points and a male fallow deer.",
    "after": "Two very different crowns. Keep the records separate.",
    "reward": 360,
    "xp": 50,
    "survey": true,
    "objective": {
      "protect": [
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
        },
        {
          "kind": "sighting",
          "where": {
            "species": "Fallow deer",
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
      "authenticated-reserve-field-profile",
      "new-validated-resident:Fallow deer"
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
        "Elk",
        "Fallow deer",
        "Red deer",
        "Black bear",
        "Coyote",
        "Ruffed grouse",
        "Snowshoe hare",
        "Red squirrel"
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
        "Moose",
        "Fallow deer",
        "Red deer",
        "Black bear",
        "Coyote",
        "Ruffed grouse",
        "Snowshoe hare",
        "Red squirrel"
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
      "authenticated-reserve-field-profile",
      "authenticated-reserve-track-proof"
    ]
  },
  {
    "id": "reserve.last-pencil",
    "regionId": "reserve",
    "region": 6,
    "chapter": 5,
    "site": 4,
    "series": "rifle",
    "title": "The last pencil mark",
    "guide": 3,
    "intro": "Sam: Dad's last mark is up by the pass. The survey crew needs one elk recovery to finish its ledger.",
    "task": "Recover an elk at High pass.",
    "after": "One field record left beside the last pencil mark.",
    "reward": 340,
    "xp": 50,
    "survey": false,
    "objective": {
      "protect": [
        "Whitetail",
        "Mule",
        "Moose",
        "Fallow deer",
        "Red deer",
        "Black bear",
        "Coyote",
        "Ruffed grouse",
        "Snowshoe hare",
        "Red squirrel"
      ],
      "requirements": [
        {
          "kind": "harvest",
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
      "reserve-viewpoint-routing"
    ],
    "requiredClass": "rifle"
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
        "Moose",
        "Fallow deer",
        "Red deer",
        "Black bear",
        "Coyote",
        "Ruffed grouse",
        "Snowshoe hare",
        "Red squirrel"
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
    "intro": "Sam: Find a new elk shed for the comparison; the management crew also needs a coyote recovery along the upper trail.",
    "task": "Collect an elk shed and recover one coyote in the same outing.",
    "after": "The two records are independent. The fragment belongs next to Dad's map.",
    "reward": 364,
    "xp": 50,
    "survey": false,
    "objective": {
      "protect": [
        "Whitetail",
        "Mule",
        "Elk",
        "Moose",
        "Fallow deer",
        "Red deer",
        "Black bear",
        "Ruffed grouse",
        "Snowshoe hare",
        "Red squirrel"
      ],
      "requirements": [
        {
          "kind": "shed",
          "where": {
            "species": "Elk"
          },
          "count": 1,
          "distinctBy": "animalId"
        },
        {
          "kind": "harvest",
          "where": {
            "species": "Coyote"
          },
          "count": 1,
          "distinctBy": "animalId"
        }
      ]
    },
    "readiness": "draft",
    "dependencies": [
      "reserve-viewpoint-routing",
      "authenticated-reserve-shed-collection",
      "new-validated-resident:Coyote"
    ],
    "requiredClass": "rifle"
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
        "Moose",
        "Fallow deer",
        "Red deer",
        "Black bear",
        "Coyote",
        "Ruffed grouse",
        "Snowshoe hare",
        "Red squirrel"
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
        "Moose",
        "Fallow deer",
        "Red deer",
        "Black bear",
        "Coyote",
        "Ruffed grouse",
        "Snowshoe hare",
        "Red squirrel"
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
    "series": "rifle",
    "title": "From the high pass",
    "guide": 3,
    "intro": "Sam: The ridge opens into the red deer meadow. Our final range record is one confirmed recovery.",
    "task": "Recover a red deer at a measured distance of at least 75 metres.",
    "after": "The ledger has the actual distance this time.",
    "reward": 400,
    "xp": 50,
    "survey": false,
    "objective": {
      "protect": [
        "Whitetail",
        "Mule",
        "Elk",
        "Moose",
        "Fallow deer",
        "Black bear",
        "Coyote",
        "Ruffed grouse",
        "Snowshoe hare",
        "Red squirrel"
      ],
      "requirements": [
        {
          "kind": "harvest",
          "where": {
            "species": "Red deer",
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
      "new-validated-resident:Red deer"
    ],
    "requiredClass": "rifle"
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
        "Moose",
        "Fallow deer",
        "Red deer",
        "Black bear",
        "Coyote",
        "Ruffed grouse",
        "Snowshoe hare",
        "Red squirrel"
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
      "authenticated-reserve-field-profile",
      "authenticated-reserve-track-proof"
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
        "Moose",
        "Fallow deer",
        "Red deer",
        "Black bear",
        "Coyote",
        "Ruffed grouse",
        "Snowshoe hare",
        "Red squirrel"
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
