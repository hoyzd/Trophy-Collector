# Universal genetics release calibration

Candidate revision 2 now decouples physical trophy quality from preparation. All 30 species share the inherited axes; female cervids remain ineligible for upper rarity tiers in PR #19. Historical farm gross inches are a separate measurement domain and are not calibrated by this survey.

## Evidence

- Four synthetic generations, 512 individuals per species per generation, deterministic two-parent DNA and supplemental alleles: 61,440 phenotypes across 30 species, no invalid gene records. Mutation intents counted: facial pigmentation 162, unusual permanent structure 78, exceptional frame 96, double beam 7. These are genotype intent counts, not renderer-confirmed occurrences or wild population odds.
- New integration test simulates 24 months of persistent region populations, checks retained resident data and round-trip validation. Passed in CI #28; an older Ohio-only switch regression was fixed in the following commit.
- Score survey: 8,192 training seeds and 4,096 independent seeds per eligible species/sex, 688,128 generated phenotypes, September mature sample (maturity >= .95), prep=0, default nutrition and health. 190,993 independent mature eligible samples. Existing legacy cutoffs from PR #19 admitted 226 Mythical-or-higher, 10 Once-in-a-Lifetime-or-higher and zero Unicorn scores. Candidate revision-2 cutoffs below admitted 894, 229 and 94 respectively; ten species/sex groups still had no independent Unicorn observation.
- These provisional cutoffs are not release-ready: independent upper-tail observations exceed the intended 0.01% target overall, with uneven species-specific counts. Use a larger sample and persistent age/condition distributions before selecting final thresholds. A missing observation is not proof that a trophy is impossible.
- Preserve the legacy scoring thresholds for old phenotypes, use explicit generator provenance for new phenotypes, and keep Ohio 250/300/350 inch boundaries separate. Reconcile PR #19 against #21 before release; do not replace either draft with the other.

## Provisional score-only cutoffs

Each row: male [Mythical, Once in a Lifetime, Unicorn], female equivalent or null for cervids. Not yet wired into the live rarity classifier.

```json
{
  "Impala": [
    [
      151,
      163,
      167
    ],
    [
      101,
      109,
      112
    ]
  ],
  "Gazelle": [
    [
      157,
      170,
      174
    ],
    [
      113,
      121,
      124
    ]
  ],
  "Zebra": [
    [
      128,
      137,
      142
    ],
    [
      101,
      109,
      112
    ]
  ],
  "Wildebeest": [
    [
      170,
      186,
      190
    ],
    [
      122,
      132,
      135
    ]
  ],
  "Lion": [
    [
      154,
      169,
      175
    ],
    [
      101,
      109,
      112
    ]
  ],
  "Kudu": [
    [
      151,
      163,
      166
    ],
    [
      101,
      109,
      112
    ]
  ],
  "Eland": [
    [
      170,
      185,
      189
    ],
    [
      122,
      132,
      135
    ]
  ],
  "Warthog": [
    [
      186,
      201,
      207
    ],
    [
      133,
      144,
      148
    ]
  ],
  "Giraffe": [
    [
      252,
      276,
      282
    ],
    [
      181,
      197,
      201
    ]
  ],
  "Buffalo": [
    [
      209,
      229,
      234
    ],
    [
      148,
      162,
      165
    ]
  ],
  "Leopard": [
    [
      127,
      137,
      142
    ],
    [
      101,
      109,
      113
    ]
  ],
  "Waterbuck": [
    [
      153,
      166,
      170
    ],
    [
      101,
      109,
      113
    ]
  ],
  "Lechwe": [
    [
      152,
      165,
      168
    ],
    [
      101,
      109,
      113
    ]
  ],
  "Hippo": [
    [
      220,
      239,
      246
    ],
    [
      157,
      170,
      174
    ]
  ],
  "Crocodile": [
    [
      127,
      137,
      142
    ],
    [
      101,
      109,
      112
    ]
  ],
  "Elephant": [
    [
      161,
      174,
      178
    ],
    [
      116,
      125,
      128
    ]
  ],
  "Oryx": [
    [
      131,
      141,
      144
    ],
    [
      95,
      102,
      104
    ]
  ],
  "Springbok": [
    [
      164,
      178,
      183
    ],
    [
      118,
      127,
      130
    ]
  ],
  "Ostrich": [
    [
      128,
      137,
      142
    ],
    [
      101,
      109,
      112
    ]
  ],
  "Cheetah": [
    [
      127,
      137,
      142
    ],
    [
      102,
      109,
      112
    ]
  ],
  "Rhino": [
    [
      181,
      199,
      204
    ],
    [
      128,
      141,
      144
    ]
  ],
  "Bongo": [
    [
      162,
      175,
      179
    ],
    [
      116,
      125,
      128
    ]
  ],
  "Okapi": [
    [
      128,
      137,
      142
    ],
    [
      101,
      109,
      112
    ]
  ],
  "Duiker": [
    [
      196,
      213,
      217
    ],
    [
      140,
      153,
      155
    ]
  ],
  "Bushpig": [
    [
      191,
      207,
      213
    ],
    [
      138,
      148,
      152
    ]
  ],
  "Sitatunga": [
    [
      154,
      167,
      171
    ],
    [
      101,
      109,
      112
    ]
  ],
  "Whitetail": [
    [
      155,
      179,
      187
    ],
    null
  ],
  "Mule": [
    [
      235,
      283,
      311
    ],
    null
  ],
  "Elk": [
    [
      219,
      251,
      272
    ],
    null
  ],
  "Moose": [
    [
      193,
      224,
      234
    ],
    null
  ]
}
```

Reproduce with `node dev/universal-genetics-survey.mjs`. This diagnostic does not mutate save data or runtime assets.
