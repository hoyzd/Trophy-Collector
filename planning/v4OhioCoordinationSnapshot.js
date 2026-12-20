// READ-ONLY coordination snapshot: 32 canonical contracts from expansion-v2
// commit 2d4d31a8c4a7b178ec3e90f75ef48baefbfdba23 plus eight foundation finale drafts.
// DO NOT replace src/ohioContracts.js, import this into production, or
// overwrite newer Codex work. The canonical active checkout is authoritative.
// Last chapter needs actual mechanics, fair season/encounter alternatives,
// compound bow gameplay and The Survivor's protected dedicated encounter.
export const ohioSnapshot = {
  "jobs": [
    {
      "id": "ohio.margin",
      "title": "Notes in the margin",
      "site": 0,
      "guide": 0,
      "intro": "Ruth drew a little ear of corn every time the deer beat me to a row. Damn near filled the whole margin.",
      "task": "Glass a whitetail in the crop field.",
      "reward": 80,
      "after": "Same row. She could’ve saved me a fortune in seed.",
      "xp": 40,
      "survey": true,
      "regionId": "ohio",
      "region": 7,
      "objective": {
        "any": false,
        "protect": [
          "Whitetail"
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
      "chapter": 1,
      "readiness": "canonical-snapshot",
      "dependencies": [
        "refer-to-active-expansion-v2"
      ]
    },
    {
      "id": "ohio.creek",
      "title": "The low bridge",
      "site": 1,
      "guide": 1,
      "intro": "Earl wants to pull the old bridge. Before he puts the tractor down there, I need to know if the does still use the bank.",
      "task": "Identify a doe at the creek bottom.",
      "reward": 100,
      "after": "There she is. I’ll keep him out of the creek till the fawns move on.",
      "xp": 40,
      "survey": true,
      "regionId": "ohio",
      "region": 7,
      "objective": {
        "any": false,
        "protect": [
          "Whitetail"
        ],
        "requirements": [
          {
            "kind": "sighting",
            "where": {
              "species": "Whitetail",
              "site": 1,
              "sex": "Female"
            },
            "count": 1,
            "distinctBy": "animalId"
          }
        ]
      },
      "chapter": 1,
      "readiness": "canonical-snapshot",
      "dependencies": [
        "refer-to-active-expansion-v2"
      ]
    },
    {
      "id": "ohio.table",
      "title": "An extra mouth",
      "site": 2,
      "guide": 0,
      "intro": "Something’s picking the pile clean. Don’t count a deer just passing through. Wait till you see one put its head down.",
      "task": "Glass a deer eating at the feeding area. If corn runs out, switch on the feeder in Map.",
      "reward": 120,
      "after": "That accounts for some of it. What’s making those three-toed tracks?",
      "xp": 40,
      "survey": true,
      "regionId": "ohio",
      "region": 7,
      "objective": {
        "any": false,
        "protect": [
          "Whitetail"
        ],
        "requirements": [
          {
            "kind": "sighting",
            "where": {
              "species": "Whitetail",
              "site": 2,
              "mode": "feeding"
            },
            "count": 1,
            "distinctBy": "animalId"
          }
        ]
      },
      "chapter": 1,
      "readiness": "canonical-snapshot",
      "dependencies": [
        "refer-to-active-expansion-v2"
      ]
    },
    {
      "id": "ohio.tally",
      "title": "Double entry",
      "site": 5,
      "guide": 1,
      "intro": "Last flood we counted the same doe six times. Take the ford and check the creek if you lose sight of the herd.",
      "task": "Glass two different deer at Willow ford or the creek bottom in one outing.",
      "reward": 140,
      "after": "Two different faces. That’s a count I can stand behind.",
      "xp": 40,
      "survey": true,
      "regionId": "ohio",
      "region": 7,
      "objective": {
        "any": false,
        "protect": [
          "Whitetail"
        ],
        "requirements": [
          {
            "kind": "sighting",
            "where": {
              "species": "Whitetail",
              "sites": [
                1,
                5
              ]
            },
            "count": 2,
            "distinctBy": "animalId"
          }
        ]
      },
      "chapter": 1,
      "readiness": "canonical-snapshot",
      "dependencies": [
        "refer-to-active-expansion-v2"
      ]
    },
    {
      "id": "ohio.orchard",
      "title": "The last apple trees",
      "site": 0,
      "guide": 0,
      "intro": "Ten trees left on the west end. The does stripped the rest clean. Put some venison in the freezer, but leave the youngsters be.",
      "task": "Harvest a doe aged two years or older anywhere on the farm.",
      "reward": 160,
      "after": "I’ll take it from here. Ruth used to trade a roast for a whole pie.",
      "xp": 40,
      "survey": false,
      "regionId": "ohio",
      "region": 7,
      "objective": {
        "any": false,
        "protect": [],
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
      "chapter": 1,
      "readiness": "canonical-snapshot",
      "dependencies": [
        "refer-to-active-expansion-v2"
      ]
    },
    {
      "id": "ohio.skyline",
      "title": "Above the wire",
      "site": 4,
      "guide": 1,
      "intro": "That wire fence disappears in the stubble. Get up on the high ground and watch where a deer cuts across the far side.",
      "task": "Glass a whitetail at least 100 yards away from High ridge.",
      "reward": 135,
      "after": "There’s a gap. And something bright on the bottom strand. I’ll go look.",
      "xp": 40,
      "survey": true,
      "regionId": "ohio",
      "region": 7,
      "objective": {
        "any": false,
        "protect": [
          "Whitetail"
        ],
        "requirements": [
          {
            "kind": "sighting",
            "where": {
              "species": "Whitetail",
              "site": 4,
              "minDistanceM": 91.44
            },
            "count": 1,
            "distinctBy": "animalId"
          }
        ]
      },
      "chapter": 1,
      "readiness": "canonical-snapshot",
      "dependencies": [
        "refer-to-active-expansion-v2"
      ]
    },
    {
      "id": "ohio.spurs",
      "title": "Spurs in the dust",
      "site": 3,
      "guide": 0,
      "intro": "Mara brought back a copper feather. I found a line of scrapes up the trail. If it’s bucks tearing it up, I want to see the headgear.",
      "task": "Glass a buck with at least four points or collect a whitetail shed anywhere on the farm.",
      "reward": 155,
      "after": "That rake’s wider than the marks. Those aren’t antler scratches.",
      "xp": 40,
      "survey": true,
      "regionId": "ohio",
      "region": 7,
      "objective": {
        "any": true,
        "protect": [
          "Whitetail"
        ],
        "requirements": [
          {
            "kind": "sighting",
            "where": {
              "species": "Whitetail",
              "sex": "Male",
              "minPoints": 4
            },
            "count": 1,
            "distinctBy": "animalId"
          },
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
      "chapter": 1,
      "readiness": "canonical-snapshot",
      "dependencies": [
        "refer-to-active-expansion-v2"
      ]
    },
    {
      "id": "ohio.last-row",
      "title": "The quiet cut",
      "site": 3,
      "guide": 0,
      "intro": "I hear that bird again every time the deer leave the cut. We need one deer off that trail. Make it a clean one and listen.",
      "task": "Recover a whitetail in the travel corridor with a single recorded hit.",
      "reward": 190,
      "after": "There’s a feather on the fence again. Get Ruth’s book. I know which page we need.",
      "xp": 40,
      "survey": false,
      "regionId": "ohio",
      "region": 7,
      "objective": {
        "any": false,
        "protect": [],
        "requirements": [
          {
            "kind": "harvest",
            "where": {
              "species": "Whitetail",
              "site": 3,
              "hits": 1
            },
            "count": 1,
            "distinctBy": "animalId"
          }
        ]
      },
      "chapter": 1,
      "readiness": "canonical-snapshot",
      "dependencies": [
        "refer-to-active-expansion-v2"
      ]
    },
    {
      "id": "ohio.fence-check",
      "title": "Fence check",
      "guide": 0,
      "site": 3,
      "reward": 120,
      "intro": "One lamb short. Found a tuft of wool on the bottom wire. Before I go banging on the neighbor’s door, check who else fits through that gap.",
      "task": "Glass a whitetail on the travel corridor.",
      "after": "A deer steps right over it. Whatever crawled under left hair on the barbs.",
      "xp": 40,
      "survey": true,
      "regionId": "ohio",
      "region": 7,
      "objective": {
        "any": false,
        "protect": [
          "Whitetail"
        ],
        "requirements": [
          {
            "kind": "sighting",
            "where": {
              "species": "Whitetail",
              "site": 3
            },
            "count": 1,
            "distinctBy": "animalId"
          }
        ]
      },
      "chapter": 2,
      "readiness": "canonical-snapshot",
      "dependencies": [
        "refer-to-active-expansion-v2"
      ]
    },
    {
      "id": "ohio.ridge-watch",
      "title": "Ridge watch",
      "guide": 1,
      "site": 4,
      "reward": 145,
      "intro": "Earl reckons something ran two deer across the ridge at dawn. The trail camera clock’s an hour slow. Could’ve been the same deer twice.",
      "task": "Identify two different deer from High ridge in one outing.",
      "after": "Two individuals. I’ll line those frames up with the camera at the barn.",
      "xp": 40,
      "survey": true,
      "regionId": "ohio",
      "region": 7,
      "objective": {
        "any": false,
        "protect": [
          "Whitetail"
        ],
        "requirements": [
          {
            "kind": "sighting",
            "where": {
              "species": "Whitetail",
              "site": 4
            },
            "count": 2,
            "distinctBy": "animalId"
          }
        ]
      },
      "chapter": 2,
      "readiness": "canonical-snapshot",
      "dependencies": [
        "refer-to-active-expansion-v2"
      ]
    },
    {
      "id": "ohio.mud-print",
      "title": "Mud print",
      "guide": 1,
      "site": 1,
      "reward": 135,
      "intro": "Fresh mud on both banks. Watch where a deer steps, then let it walk on. I need a clean print for scale.",
      "task": "Center binoculars on hoofprints on dry ground at Creek bottom before they fade.",
      "after": "Those are split hooves. The other set has four toes and two little nail marks.",
      "xp": 40,
      "survey": true,
      "regionId": "ohio",
      "region": 7,
      "objective": {
        "any": false,
        "protect": [
          "Whitetail"
        ],
        "requirements": [
          {
            "kind": "track",
            "where": {
              "species": "Whitetail",
              "site": 1
            },
            "count": 1,
            "distinctBy": "animalId"
          }
        ]
      },
      "chapter": 2,
      "readiness": "canonical-snapshot",
      "dependencies": [
        "refer-to-active-expansion-v2"
      ]
    },
    {
      "id": "ohio.last-light",
      "title": "Last light",
      "guide": 0,
      "site": 2,
      "reward": 150,
      "intro": "The sheep bunch up by the barn every afternoon now. Used to be I could set my watch by the deer coming to feed.",
      "task": "Glass a deer at the feeding area from 16:00 until dusk on the farm clock.",
      "after": "Still coming in. Whatever’s worrying the sheep is sticking close to the barn.",
      "xp": 40,
      "survey": true,
      "regionId": "ohio",
      "region": 7,
      "objective": {
        "any": false,
        "protect": [
          "Whitetail"
        ],
        "requirements": [
          {
            "kind": "sighting",
            "where": {
              "species": "Whitetail",
              "site": 2,
              "minHour": 16
            },
            "count": 1,
            "distinctBy": "animalId"
          }
        ]
      },
      "chapter": 2,
      "readiness": "canonical-snapshot",
      "dependencies": [
        "refer-to-active-expansion-v2"
      ]
    },
    {
      "id": "ohio.corridor-pair",
      "title": "Corridor pair",
      "guide": 1,
      "site": 3,
      "reward": 190,
      "intro": "Earl promised venison to two families down the road. Take the south trail. I’ll check the fence while you’re out.",
      "task": "Recover two different whitetails on the travel corridor in one outing.",
      "after": "I’ve got both tags. And a strip of gray guard hair caught in the wire.",
      "xp": 40,
      "survey": false,
      "regionId": "ohio",
      "region": 7,
      "objective": {
        "any": false,
        "protect": [],
        "requirements": [
          {
            "kind": "harvest",
            "where": {
              "species": "Whitetail",
              "site": 3
            },
            "count": 2,
            "distinctBy": "animalId"
          }
        ]
      },
      "chapter": 2,
      "readiness": "canonical-snapshot",
      "dependencies": [
        "refer-to-active-expansion-v2"
      ]
    },
    {
      "id": "ohio.close-cover",
      "title": "Close cover",
      "guide": 0,
      "site": 1,
      "reward": 155,
      "intro": "I took a long shot through a gap down there three winters ago. I still think about that buck. Wait for a clear, close one.",
      "task": "Harvest a whitetail within 65 yards at Creek bottom.",
      "after": "That’s how I should’ve done it. Don’t ask me about the arrow tonight.",
      "xp": 40,
      "survey": false,
      "regionId": "ohio",
      "region": 7,
      "objective": {
        "any": false,
        "protect": [],
        "requirements": [
          {
            "kind": "harvest",
            "where": {
              "species": "Whitetail",
              "site": 1,
              "maxDistanceM": 59.436
            },
            "count": 1,
            "distinctBy": "animalId"
          }
        ]
      },
      "chapter": 2,
      "readiness": "canonical-snapshot",
      "dependencies": [
        "refer-to-active-expansion-v2"
      ]
    },
    {
      "id": "ohio.feeding-doe",
      "title": "The orchard fence",
      "guide": 0,
      "site": 2,
      "reward": 165,
      "intro": "The does are squeezing through the same hole in that orchard fence again. Take one at the feed pile. Leave the little ones.",
      "task": "Harvest a doe aged two years or older at the feeding area.",
      "after": "Got the fence mended. Found a drag mark going the other way, back toward the ridge.",
      "xp": 40,
      "survey": false,
      "regionId": "ohio",
      "region": 7,
      "objective": {
        "any": false,
        "protect": [],
        "requirements": [
          {
            "kind": "harvest",
            "where": {
              "species": "Whitetail",
              "site": 2,
              "sex": "Female",
              "minAge": 2
            },
            "count": 1,
            "distinctBy": "animalId"
          }
        ]
      },
      "chapter": 2,
      "readiness": "canonical-snapshot",
      "dependencies": [
        "refer-to-active-expansion-v2"
      ]
    },
    {
      "id": "ohio.camera-ridge",
      "title": "Crossed signals",
      "guide": 1,
      "site": 4,
      "reward": 210,
      "intro": "Turn on trail cameras at the ridge and along the approaches. A deer on two cameras gives me a time check. Then I can isolate whatever followed it.",
      "task": "Use Map to set cameras at multiple sites. Glass a deer on High ridge logged at two different sites.",
      "after": "Clocks agree now. Look at the next frame. That’s no farm dog. Meet me on the south ridge.",
      "xp": 40,
      "survey": true,
      "regionId": "ohio",
      "region": 7,
      "objective": {
        "any": false,
        "protect": [
          "Whitetail"
        ],
        "requirements": [
          {
            "kind": "sighting",
            "where": {
              "species": "Whitetail",
              "site": 4,
              "minCameraSites": 2
            },
            "count": 1,
            "distinctBy": "animalId"
          }
        ]
      },
      "chapter": 2,
      "readiness": "canonical-snapshot",
      "dependencies": [
        "refer-to-active-expansion-v2"
      ]
    },
    {
      "id": "ohio.ford-watch",
      "title": "Ford watch",
      "guide": 1,
      "site": 5,
      "reward": 145,
      "intro": "The latch held. Now Earl says Scragg’s back from the dead. Something small crosses behind the deer at the ford. Stay quiet and watch the bank.",
      "task": "Identify a whitetail at Willow ford without firing.",
      "after": "There’s the wake from the deer. That second little ripple is what I’m after.",
      "xp": 40,
      "survey": true,
      "regionId": "ohio",
      "region": 7,
      "objective": {
        "any": false,
        "protect": [
          "Whitetail"
        ],
        "requirements": [
          {
            "kind": "sighting",
            "where": {
              "species": "Whitetail",
              "site": 5
            },
            "count": 1,
            "distinctBy": "animalId"
          }
        ]
      },
      "chapter": 3,
      "readiness": "canonical-snapshot",
      "dependencies": [
        "refer-to-active-expansion-v2"
      ]
    },
    {
      "id": "ohio.morning-mist",
      "title": "Morning mist",
      "guide": 1,
      "site": 1,
      "reward": 165,
      "intro": "Dad could pick out an ear in fog I couldn’t see my boots through. I want to know how close the deer come to his old hide.",
      "task": "Glass a deer at Creek bottom in mist before 10:00, or within 45 yards in any weather.",
      "after": "They’re right on top of that old hide. Take a look underneath it next time.",
      "xp": 40,
      "survey": true,
      "regionId": "ohio",
      "region": 7,
      "objective": {
        "any": true,
        "protect": [
          "Whitetail"
        ],
        "requirements": [
          {
            "kind": "sighting",
            "where": {
              "species": "Whitetail",
              "site": 1,
              "weather": "Mist",
              "minHour": 6,
              "maxHour": 10
            },
            "count": 1,
            "distinctBy": "animalId"
          },
          {
            "kind": "sighting",
            "where": {
              "species": "Whitetail",
              "site": 1,
              "maxDistanceM": 41.147999999999996
            },
            "count": 1,
            "distinctBy": "animalId"
          }
        ]
      },
      "chapter": 3,
      "readiness": "canonical-snapshot",
      "dependencies": [
        "refer-to-active-expansion-v2"
      ]
    },
    {
      "id": "ohio.creek-shed",
      "title": "Under the blind",
      "guide": 0,
      "site": 1,
      "reward": 175,
      "intro": "Ruth kept a six-point shed on the windowsill. She found it at the creek. Always wondered if the next buck used the same trail.",
      "task": "Collect a shed at Creek bottom or identify a buck with at least six points there.",
      "after": "Ruth had an eye for a buck. Mara found a tuft of black hair down there, too.",
      "xp": 40,
      "survey": true,
      "regionId": "ohio",
      "region": 7,
      "objective": {
        "any": true,
        "protect": [
          "Whitetail"
        ],
        "requirements": [
          {
            "kind": "shed",
            "where": {
              "species": "Whitetail",
              "site": 1
            },
            "count": 1,
            "distinctBy": "animalId"
          },
          {
            "kind": "sighting",
            "where": {
              "species": "Whitetail",
              "site": 1,
              "sex": "Male",
              "minPoints": 6
            },
            "count": 1,
            "distinctBy": "animalId"
          }
        ]
      },
      "chapter": 3,
      "readiness": "canonical-snapshot",
      "dependencies": [
        "refer-to-active-expansion-v2"
      ]
    },
    {
      "id": "ohio.three-trails",
      "title": "Three trails",
      "guide": 1,
      "site": 3,
      "reward": 200,
      "intro": "Dad’s trapping map shows three runs on this side of the creek. Half those trees are gone. Let’s see which trails still carry deer.",
      "task": "Glass hoofprints at three different locations in one outing. Use Map to travel. Look on dry ground just behind a walking deer.",
      "after": "Three live runs. All of them pass the culvert. Dad drew a little star there.",
      "xp": 40,
      "survey": true,
      "regionId": "ohio",
      "region": 7,
      "objective": {
        "any": false,
        "protect": [
          "Whitetail"
        ],
        "requirements": [
          {
            "kind": "track",
            "where": {
              "species": "Whitetail"
            },
            "count": 3,
            "distinctBy": "site"
          }
        ]
      },
      "chapter": 3,
      "readiness": "canonical-snapshot",
      "dependencies": [
        "refer-to-active-expansion-v2"
      ]
    },
    {
      "id": "ohio.light-rack",
      "title": "Young timber",
      "guide": 0,
      "site": 0,
      "reward": 185,
      "intro": "A young buck’s been stripping bark off the new trees. Leave the old boy with the bad shoulder alone. I know that one.",
      "task": "Recover a buck aged two to four years. Check his age in binoculars first.",
      "after": "That’s the age I figured. The old one hardly ever comes out this early anymore.",
      "xp": 40,
      "survey": false,
      "regionId": "ohio",
      "region": 7,
      "objective": {
        "any": false,
        "protect": [],
        "requirements": [
          {
            "kind": "harvest",
            "where": {
              "species": "Whitetail",
              "sex": "Male",
              "minAge": 2,
              "maxAge": 4
            },
            "count": 1,
            "distinctBy": "animalId"
          }
        ]
      },
      "chapter": 3,
      "readiness": "canonical-snapshot",
      "dependencies": [
        "refer-to-active-expansion-v2"
      ]
    },
    {
      "id": "ohio.one-recovery",
      "title": "One clean recovery",
      "guide": 1,
      "site": 2,
      "reward": 190,
      "intro": "The feed crew’s coming back in. One clean recovery before they get here. I’ll keep an eye on that culvert.",
      "task": "Recover a whitetail in the feeding area with one recorded hit.",
      "after": "The crew found fur on the pipe. Black at the roots, silver at the ends. Dad would’ve kept that in his hat.",
      "xp": 40,
      "survey": false,
      "regionId": "ohio",
      "region": 7,
      "objective": {
        "any": false,
        "protect": [],
        "requirements": [
          {
            "kind": "harvest",
            "where": {
              "species": "Whitetail",
              "site": 2,
              "hits": 1
            },
            "count": 1,
            "distinctBy": "animalId"
          }
        ]
      },
      "chapter": 3,
      "readiness": "canonical-snapshot",
      "dependencies": [
        "refer-to-active-expansion-v2"
      ]
    },
    {
      "id": "ohio.bank-and-field",
      "title": "Bank and field",
      "guide": 0,
      "site": 5,
      "reward": 230,
      "intro": "One crew wants a deer for the church supper. The other’s filling the pantry. Split the pressure between the ford and the crops.",
      "task": "Recover a deer at Willow ford and another in the crop field in one outing. Switch with Map.",
      "steps": [
        "Willow ford",
        "Crop field"
      ],
      "after": "Two good meals. Mara’s still down by that pipe. Told me to bring her dad’s field glasses.",
      "xp": 40,
      "survey": false,
      "regionId": "ohio",
      "region": 7,
      "objective": {
        "any": false,
        "protect": [],
        "requirements": [
          {
            "kind": "harvest",
            "where": {
              "species": "Whitetail",
              "site": 5
            },
            "count": 1,
            "distinctBy": "animalId"
          },
          {
            "kind": "harvest",
            "where": {
              "species": "Whitetail",
              "site": 0
            },
            "count": 1,
            "distinctBy": "animalId"
          }
        ]
      },
      "chapter": 3,
      "readiness": "canonical-snapshot",
      "dependencies": [
        "refer-to-active-expansion-v2"
      ]
    },
    {
      "id": "ohio.clear-glass",
      "title": "Clear glass",
      "guide": 1,
      "site": 0,
      "reward": 175,
      "intro": "Dad ground a scratch into the left lens. For years I thought every doe had a white spot on her rump. Help me check two sightings before I trust this pair.",
      "task": "Identify a buck in the crop field and a doe at Creek bottom in one outing. Use Map to switch. Keep both alive.",
      "steps": [
        "Crop field buck",
        "Creek bottom doe"
      ],
      "after": "Your count matches mine. That flash of white below the bank moved after both deer left. Come down to the creek.",
      "xp": 40,
      "survey": true,
      "regionId": "ohio",
      "region": 7,
      "objective": {
        "any": false,
        "protect": [
          "Whitetail"
        ],
        "requirements": [
          {
            "kind": "sighting",
            "where": {
              "species": "Whitetail",
              "site": 0,
              "sex": "Male"
            },
            "count": 1,
            "distinctBy": "animalId"
          },
          {
            "kind": "sighting",
            "where": {
              "species": "Whitetail",
              "site": 1,
              "sex": "Female"
            },
            "count": 1,
            "distinctBy": "animalId"
          }
        ]
      },
      "chapter": 3,
      "readiness": "canonical-snapshot",
      "dependencies": [
        "refer-to-active-expansion-v2"
      ]
    },
    {
      "id": "ohio.feed-survey",
      "title": "The empty hopper",
      "guide": 0,
      "site": 2,
      "reward": 175,
      "intro": "I filled that hopper yesterday. This morning I could see daylight through the damn thing. Stay by the pile and give me a head count.",
      "task": "Identify three different deer at the feeding area in one outing. Use Map to set out corn or a feeder.",
      "updates": [
        "That one’s in the book. I’ll watch the back trail.",
        "Two down. Look for a third face before we blame the deer."
      ],
      "after": "Even if all three brought friends, they couldn’t put a dent like that in a steel drum.",
      "xp": 40,
      "survey": true,
      "regionId": "ohio",
      "region": 7,
      "objective": {
        "any": false,
        "protect": [
          "Whitetail"
        ],
        "requirements": [
          {
            "kind": "sighting",
            "where": {
              "species": "Whitetail",
              "site": 2
            },
            "count": 3,
            "distinctBy": "animalId"
          }
        ]
      },
      "chapter": 4,
      "readiness": "canonical-snapshot",
      "dependencies": [
        "refer-to-active-expansion-v2"
      ]
    },
    {
      "id": "ohio.ridge-shed",
      "title": "The fence post",
      "guide": 1,
      "site": 4,
      "reward": 180,
      "intro": "There’s a top rail missing from the old pen. Bucks rub up here every fall. Get me evidence of a rack before we write that off.",
      "task": "On High ridge, collect a shed or identify a buck logged by a trail camera. Set the camera in Map.",
      "after": "Bucks use the hill all right. But something pushed the bottom rail uphill, against the current.",
      "xp": 40,
      "survey": true,
      "regionId": "ohio",
      "region": 7,
      "objective": {
        "any": true,
        "protect": [
          "Whitetail"
        ],
        "requirements": [
          {
            "kind": "sighting",
            "where": {
              "species": "Whitetail",
              "site": 4,
              "sex": "Male",
              "minCameraSites": 1
            },
            "count": 1,
            "distinctBy": "animalId"
          },
          {
            "kind": "shed",
            "where": {
              "species": "Whitetail",
              "site": 4
            },
            "count": 1,
            "distinctBy": "animalId"
          }
        ]
      },
      "chapter": 4,
      "readiness": "canonical-snapshot",
      "dependencies": [
        "refer-to-active-expansion-v2"
      ]
    },
    {
      "id": "ohio.heavy-timber",
      "title": "Deep in the mud",
      "guide": 0,
      "site": 3,
      "reward": 205,
      "intro": "My boot sinks halfway to the ankle in those prints. I need a weight for comparison. I’ll bring the big scale.",
      "task": "Recover a whitetail weighing at least 165 lb. Check the estimated weight before committing.",
      "after": "Even that much deer barely breaks the crust. Whatever’s been here weighs a hell of a lot more.",
      "xp": 40,
      "survey": false,
      "regionId": "ohio",
      "region": 7,
      "objective": {
        "any": false,
        "protect": [],
        "requirements": [
          {
            "kind": "harvest",
            "where": {
              "species": "Whitetail",
              "minWeightKg": 74.84274105
            },
            "count": 1,
            "distinctBy": "animalId"
          }
        ]
      },
      "chapter": 4,
      "readiness": "canonical-snapshot",
      "dependencies": [
        "refer-to-active-expansion-v2"
      ]
    },
    {
      "id": "ohio.long-look",
      "title": "Across the cut",
      "guide": 1,
      "site": 4,
      "reward": 170,
      "intro": "Every time we walk the bottom, the far end goes quiet. Stay on the ridge. I want to watch the whole cut without tipping anything off.",
      "task": "Glass a whitetail at least 200 yards away from High ridge. Look beyond the first hedgerow.",
      "after": "I can see a trench in the beans from here. It stops at the old north pen.",
      "xp": 40,
      "survey": true,
      "regionId": "ohio",
      "region": 7,
      "objective": {
        "any": false,
        "protect": [
          "Whitetail"
        ],
        "requirements": [
          {
            "kind": "sighting",
            "where": {
              "species": "Whitetail",
              "site": 4,
              "minDistanceM": 182.88
            },
            "count": 1,
            "distinctBy": "animalId"
          }
        ]
      },
      "chapter": 4,
      "readiness": "canonical-snapshot",
      "dependencies": [
        "refer-to-active-expansion-v2"
      ]
    },
    {
      "id": "ohio.hard-antler",
      "title": "Three winters",
      "guide": 0,
      "site": 0,
      "reward": 205,
      "intro": "I took my bow out of the case last night. First time in three years. Found a bit of broken shaft in the lining. Leave that old buck with the shoulder scar be.",
      "task": "Recover a hard-antlered buck or a two-year-old buck in any season.",
      "after": "Thank you for leaving me the time. There’s more to that arrow than I’ve let on.",
      "xp": 40,
      "survey": false,
      "regionId": "ohio",
      "region": 7,
      "objective": {
        "any": true,
        "protect": [],
        "requirements": [
          {
            "kind": "harvest",
            "where": {
              "species": "Whitetail",
              "sex": "Male",
              "stage": "Hard"
            },
            "count": 1,
            "distinctBy": "animalId"
          },
          {
            "kind": "harvest",
            "where": {
              "species": "Whitetail",
              "sex": "Male",
              "minAge": 2,
              "maxAge": 2.99
            },
            "count": 1,
            "distinctBy": "animalId"
          }
        ]
      },
      "chapter": 4,
      "readiness": "canonical-snapshot",
      "dependencies": [
        "refer-to-active-expansion-v2"
      ]
    },
    {
      "id": "ohio.crossing-tracks",
      "title": "Above the flood line",
      "guide": 1,
      "site": 5,
      "reward": 210,
      "intro": "I’ve got Ruth’s flood notes. She drew a line from the ford to the trail above the barn. See if deer still take that route.",
      "task": "Glass hoofprints on dry land at Willow ford and the travel corridor in one outing. Travel with Map.",
      "steps": [
        "Willow ford",
        "Travel corridor"
      ],
      "after": "Her line fits. There’s another run parallel to it, low enough to go under the wire.",
      "xp": 40,
      "survey": true,
      "regionId": "ohio",
      "region": 7,
      "objective": {
        "any": false,
        "protect": [
          "Whitetail"
        ],
        "requirements": [
          {
            "kind": "track",
            "where": {
              "species": "Whitetail",
              "site": 5
            },
            "count": 1,
            "distinctBy": "animalId"
          },
          {
            "kind": "track",
            "where": {
              "species": "Whitetail",
              "site": 3
            },
            "count": 1,
            "distinctBy": "animalId"
          }
        ]
      },
      "chapter": 4,
      "readiness": "canonical-snapshot",
      "dependencies": [
        "refer-to-active-expansion-v2"
      ]
    },
    {
      "id": "ohio.field-pair",
      "title": "Two rows gone",
      "guide": 0,
      "site": 0,
      "reward": 230,
      "intro": "Somebody’s been tearing up my beans. One row nipped off neat, the next dug up by the roots. We need two for the pantry. Let’s take them off the far line.",
      "task": "Recover two different whitetails at least 70 yards away in the crop field in one outing.",
      "after": "That settles the browsing. The roots are another story. Found a piece of an old ear tag in the dirt.",
      "xp": 40,
      "survey": false,
      "regionId": "ohio",
      "region": 7,
      "objective": {
        "any": false,
        "protect": [],
        "requirements": [
          {
            "kind": "harvest",
            "where": {
              "species": "Whitetail",
              "site": 0,
              "minDistanceM": 64.008
            },
            "count": 2,
            "distinctBy": "animalId"
          }
        ]
      },
      "chapter": 4,
      "readiness": "canonical-snapshot",
      "dependencies": [
        "refer-to-active-expansion-v2"
      ]
    },
    {
      "id": "ohio.clouded-ridge",
      "title": "The north pen",
      "guide": 1,
      "site": 4,
      "reward": 185,
      "intro": "Earl saw something move below the north pen. In this glare all he could make out was a dark back. Check the ridge when the sun’s in, or get a camera match.",
      "task": "On High ridge, glass a deer under cloudy skies or one recorded by a trail camera. Enable cameras in Map.",
      "after": "Ruth kept the sale slips in a flour tin. Earl’s coming up with the tin and a dented feed bucket. I think he knows.",
      "xp": 40,
      "survey": true,
      "regionId": "ohio",
      "region": 7,
      "objective": {
        "any": true,
        "protect": [
          "Whitetail"
        ],
        "requirements": [
          {
            "kind": "sighting",
            "where": {
              "species": "Whitetail",
              "site": 4,
              "weather": "Cloudy"
            },
            "count": 1,
            "distinctBy": "animalId"
          },
          {
            "kind": "sighting",
            "where": {
              "species": "Whitetail",
              "site": 4,
              "minCameraSites": 1
            },
            "count": 1,
            "distinctBy": "animalId"
          }
        ]
      },
      "chapter": 4,
      "readiness": "canonical-snapshot",
      "dependencies": [
        "refer-to-active-expansion-v2"
      ]
    },
    {
      "id": "ohio.six-views",
      "title": "Six views",
      "guide": 1,
      "description": "Identify whitetails at all six farm locations.",
      "objective": {
        "requirements": [
          {
            "kind": "sighting",
            "count": 6,
            "where": {
              "species": "Whitetail"
            },
            "distinctBy": "site"
          }
        ],
        "protect": [
          "Whitetail"
        ]
      },
      "site": 0,
      "reward": 225,
      "xp": 40,
      "intro": "Before the last hunt, I want every farm viewpoint checked. Identify deer at all six locations.",
      "after": "Every viewpoint accounted for. The old route makes more sense now.",
      "task": "Identify whitetails at all six farm locations.",
      "regionId": "ohio",
      "region": 7,
      "chapter": 5,
      "survey": true,
      "readiness": "draft",
      "dependencies": [
        "canonical-ohio-field-session",
        "tested-finale-reachability",
        "authenticated-sighting"
      ]
    },
    {
      "id": "ohio.old-buck-watch",
      "title": "Old buck watch",
      "guide": 0,
      "description": "Identify a male deer at least five years old.",
      "objective": {
        "requirements": [
          {
            "kind": "sighting",
            "count": 1,
            "where": {
              "species": "Whitetail",
              "sex": "Male",
              "minAge": 5
            }
          }
        ],
        "protect": [
          "Whitetail"
        ]
      },
      "site": 3,
      "reward": 205,
      "xp": 40,
      "intro": "There is an old buck I haven't forgotten. Identify a male at least five years old; do not shoot.",
      "after": "An older buck confirmed. I need to tell you what happened on that ridge.",
      "task": "Identify a male deer at least five years old.",
      "regionId": "ohio",
      "region": 7,
      "chapter": 5,
      "survey": true,
      "readiness": "draft",
      "dependencies": [
        "canonical-ohio-field-session",
        "tested-finale-reachability",
        "authenticated-sighting"
      ]
    },
    {
      "id": "ohio.paired-sheds",
      "title": "Paired evidence",
      "guide": 1,
      "description": "Record two distinct shed finds anywhere on the farm.",
      "objective": {
        "requirements": [
          {
            "kind": "shed",
            "count": 2,
            "where": {
              "species": "Whitetail"
            },
            "distinctBy": "evidenceId"
          }
        ],
        "protect": [
          "Whitetail"
        ]
      },
      "site": 1,
      "reward": 215,
      "xp": 40,
      "intro": "Find two distinct sheds anywhere on the farm. Each recovered side tells its own story.",
      "after": "Both finds are recorded. Keep the measurements with their original animals.",
      "task": "Record two distinct shed finds anywhere on the farm.",
      "regionId": "ohio",
      "region": 7,
      "chapter": 5,
      "survey": true,
      "readiness": "draft",
      "dependencies": [
        "canonical-ohio-field-session",
        "tested-finale-reachability",
        "authenticated-shed",
        "reachable-shed-season"
      ]
    },
    {
      "id": "ohio.short-window",
      "title": "Short window",
      "guide": 0,
      "description": "Recover a whitetail in the travel corridor within 45 metres.",
      "objective": {
        "requirements": [
          {
            "kind": "harvest",
            "count": 1,
            "where": {
              "species": "Whitetail",
              "site": 3,
              "maxDistanceM": 45
            }
          }
        ]
      },
      "site": 3,
      "reward": 205,
      "xp": 40,
      "intro": "Recover a deer inside forty-five metres in the corridor. Keep the distance honest.",
      "after": "The short-range recovery is recorded. Distance matters for the last hunt.",
      "task": "Recover a whitetail in the travel corridor within 45 metres.",
      "regionId": "ohio",
      "region": 7,
      "chapter": 5,
      "survey": false,
      "readiness": "draft",
      "dependencies": [
        "canonical-ohio-field-session",
        "tested-finale-reachability",
        "authenticated-harvest"
      ]
    },
    {
      "id": "ohio.natural-rack",
      "title": "Natural rack",
      "guide": 1,
      "description": "Recover a typical buck with at least eight points.",
      "objective": {
        "requirements": [
          {
            "kind": "harvest",
            "count": 1,
            "where": {
              "species": "Whitetail",
              "sex": "Male",
              "form": "Typical",
              "minPoints": 8
            }
          }
        ]
      },
      "site": 4,
      "reward": 230,
      "xp": 40,
      "intro": "Recover a typical buck carrying at least eight measurable points.",
      "after": "That's a proper measured record. No need to inflate the estimate.",
      "task": "Recover a typical buck with at least eight points.",
      "regionId": "ohio",
      "region": 7,
      "chapter": 5,
      "survey": false,
      "readiness": "draft",
      "dependencies": [
        "canonical-ohio-field-session",
        "tested-finale-reachability",
        "authenticated-harvest"
      ]
    },
    {
      "id": "ohio.evening-crossing",
      "title": "Evening crossing",
      "guide": 0,
      "description": "Identify a deer after 4 PM at the creek bottom.",
      "objective": {
        "requirements": [
          {
            "kind": "sighting",
            "count": 1,
            "where": {
              "species": "Whitetail",
              "site": 1,
              "minHour": 16
            }
          }
        ],
        "protect": [
          "Whitetail"
        ]
      },
      "site": 1,
      "reward": 195,
      "xp": 40,
      "intro": "Watch the creek bottom after four. Don't disturb the deer on their evening route.",
      "after": "You've confirmed the evening crossing. I've seen him take that route before.",
      "task": "Identify a deer after 4 PM at the creek bottom.",
      "regionId": "ohio",
      "region": 7,
      "chapter": 5,
      "survey": true,
      "readiness": "draft",
      "dependencies": [
        "canonical-ohio-field-session",
        "tested-finale-reachability",
        "authenticated-sighting"
      ]
    },
    {
      "id": "ohio.three-cameras",
      "title": "Three cameras",
      "guide": 1,
      "description": "Recover a deer recorded on three distinct trail cameras.",
      "objective": {
        "requirements": [
          {
            "kind": "harvest",
            "count": 1,
            "where": {
              "species": "Whitetail",
              "minCameraSites": 3
            }
          }
        ]
      },
      "site": 4,
      "reward": 260,
      "xp": 40,
      "intro": "Follow a deer through three distinct camera sites, then match the recovered animal to those visits.",
      "after": "Three cameras, one identity. I can trust that route.",
      "task": "Recover a deer recorded on three distinct trail cameras.",
      "regionId": "ohio",
      "region": 7,
      "chapter": 5,
      "survey": false,
      "readiness": "draft",
      "dependencies": [
        "canonical-ohio-field-session",
        "tested-finale-reachability",
        "authenticated-harvest"
      ]
    },
    {
      "id": "ohio.earls-last-page",
      "title": "Earl's last page",
      "guide": 0,
      "description": "Inspect the broken-arrow evidence during the investigation. Leave wildlife untouched.",
      "objective": {
        "requirements": [
          {
            "kind": "evidence",
            "count": 1,
            "where": {
              "evidenceId": "ohio.survivor.broken-arrow"
            }
          }
        ],
        "protect": [
          "Whitetail"
        ]
      },
      "site": 3,
      "reward": 200,
      "xp": 40,
      "intro": "There is one last page in my field book. Look for the broken-arrow evidence before we talk about the final hunt.",
      "after": "You found it. The next hunt is personal, but it needs the right equipment.",
      "task": "Inspect the broken-arrow evidence during the investigation. Leave wildlife untouched.",
      "regionId": "ohio",
      "region": 7,
      "chapter": 5,
      "survey": true,
      "readiness": "draft",
      "dependencies": [
        "canonical-ohio-field-session",
        "tested-finale-reachability",
        "authenticated-evidence",
        "authored-clue:ohio.survivor.broken-arrow"
      ]
    }
  ],
  "definition": {
    "id": "ohio",
    "draft": true,
    "gates": [
      {
        "contracts": [
          "ohio.margin",
          "ohio.creek",
          "ohio.table",
          "ohio.tally",
          "ohio.orchard",
          "ohio.skyline",
          "ohio.spurs",
          "ohio.last-row"
        ],
        "trophy": "ohio.copper-king"
      },
      {
        "contracts": [
          "ohio.fence-check",
          "ohio.ridge-watch",
          "ohio.mud-print",
          "ohio.last-light",
          "ohio.corridor-pair",
          "ohio.close-cover",
          "ohio.feeding-doe",
          "ohio.camera-ridge"
        ],
        "trophy": "ohio.scragg"
      },
      {
        "contracts": [
          "ohio.ford-watch",
          "ohio.morning-mist",
          "ohio.creek-shed",
          "ohio.three-trails",
          "ohio.light-rack",
          "ohio.one-recovery",
          "ohio.bank-and-field",
          "ohio.clear-glass"
        ],
        "trophy": "ohio.silver-streak"
      },
      {
        "contracts": [
          "ohio.feed-survey",
          "ohio.ridge-shed",
          "ohio.heavy-timber",
          "ohio.long-look",
          "ohio.hard-antler",
          "ohio.crossing-tracks",
          "ohio.field-pair",
          "ohio.clouded-ridge"
        ],
        "trophy": "ohio.the-plow"
      },
      {
        "contracts": [
          "ohio.six-views",
          "ohio.old-buck-watch",
          "ohio.paired-sheds",
          "ohio.short-window",
          "ohio.natural-rack",
          "ohio.evening-crossing",
          "ohio.three-cameras",
          "ohio.earls-last-page"
        ],
        "trophy": "ohio.the-survivor"
      }
    ]
  },
  "provenance": {
    "canonicalCommit": "2d4d31a8c4a7b178ec3e90f75ef48baefbfdba23",
    "canonicalBlob": "39e9e79f83432909eefa0eff5cfc83f4b6389591",
    "foundationCampaignBlob": "ed90081670bd7672f07bdd81e114ace7be67611d",
    "foundationBriefingsBlob": "6dbc69310d68dcce1ae6480d8c3dd4b8287fd234"
  },
  "finale": {
    "trophyId": "ohio.the-survivor",
    "requiredClass": "bow",
    "starterModel": "bow.starter",
    "protectedIntroduction": true,
    "optionalLegends": [
      "ohio.white-ghost",
      "ohio.the-protector"
    ],
    "arrowEvidence": "ohio.survivor.broken-arrow"
  }
};
