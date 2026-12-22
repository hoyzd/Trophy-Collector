# Phase 7 staged economy readiness audit

Internal developer checkpoint, not playable campaign progression, not a release claim.

- Inputs: reviewed parent candidate #85 exact `25d3c8a229ede81a260094a6914035641574a11a` and authored legacy data `ba7ddd75981ff35975c4ac18c604107a6fb4ffb4`. The locally imported campaign sources matched the corresponding GitHub blob SHAs. All 900 distinct proposed assignments traversed in canonical order; 10/10 tests passed including the legacy-content integration test on the combined source checkout.
- Use `planning/v4CampaignEconomyAudit.js` with the actual 20 compiled drafts, 20 region catalogs, and reviewed build trophy profiles. Reviewed trophy profiles must explicitly declare a nonempty, unique `permittedModels` set within both their runtime class and canonical class mapping; the audit cannot substitute a cheaper model outside that set. The audit reuses `game.fresh().freeHunt`, `game.unlocked`, `game.cost`, `game.buy`, the regional class binding map, and actual archery launch restriction. Existing owned gear is retained; CR/XP from other wallets, optional hunts, TC and unimplemented starter grants are not projected.
- Class milestones mirror the active-scope class entries in the earlier roadmap equipment schedule, not its fictional starter model prices. This is an audit of the existing design: do not move a gate, invent a model or change the established weapon wallet to clear a blocker without canonical Phase 6 integration. Existing Ohio-only playable archery is not a verified regional campaign class binding.
- Earliest equipment/economy witness prefix: **8 of 900** (first trophy profile not reviewed). Distinct blocked steps: **204** (multiple reasons can attach to a step). Reasons: 100 unbound trophy profiles, 99 missing runtime class occurrences, two late story unlocks, four no-CR-acquisition occurrences. This is not a live gameplay readiness score; complete encounters, art, launch, save and other acceptance gates still apply.
- Conditional diagnostic only: regular authored rewards total 298,135 CR and 43,200 XP; known mandatory purchases on the projection total 7,700 CR. Unknown trophy rewards are zero; subsequent payouts after any hard blocker are never represented as guaranteed player money.
- Earliest presently blocked assignment per mandatory weapon class:

| Class | Stable internal assignment ID | Reason |
|---|---|---|
| bow | ohio.the-survivor | unbound-trophy-profile, missing-runtime-class |
| crossbow | reserve.elk-cow | missing-runtime-class |
| double-rifle | serengeti.buffalo-record | missing-runtime-class |
| muzzleloader | rift-valley.blackpowder-impala | missing-runtime-class |
| heavy-rifle | rift-valley.escarpment-heavy | late-story-unlock |
| spear | west-congo.fruit-spear | missing-runtime-class |
| pistol | colorado.ridge-pistol | missing-runtime-class |
| air-rifle | florida.uninvited-guests | missing-runtime-class |
| straight-pull | canada.caribou-straight | missing-runtime-class |
| ar | texas.hog-ar-one | missing-runtime-class |
| revolver | alaska.bluff-revolver | missing-runtime-class |
| slingshot | australian-outback.rabbit-sling | missing-runtime-class |
| lever-action | montana.ranch-lever | no-credit-acquisition |
| falling-block | montana.saddle-falling | missing-runtime-class |

The existing Timber Repeater is an earned-Trophy-Credits option, not a guaranteed CR purchase; no optional achievements may be assumed to fund required story missions. The heavy-rifle class schedule must be reconciled before the earliest required mission, not after a later region's gate. Missing regional class bindings must remain unexposed pending canonical support.

Run `node --test test/v4-campaign-economy-audit.test.mjs` against the combined candidate. The full authored-data test skips only if the independent legacy data module is absent from this isolated branch; it must run without skip at final combined integration. Unit/economic fixtures are not actual mobile gameplay, validated trophy profiles, or launch authorization.

## Independently tested correction candidate

`proposeEarlierClassMilestones` reruns the same audit with an isolated copied schedule. For the first heavy-rifle requirement (`rift-valley.escarpment-heavy`), the proposed class unlock moves from **Okavango after trophy gate four** to **Rift Valley after trophy gate four**, immediately before the relevant chapter. The actual current class map supplies model ID 7 at the canonical 4,600 CR price; preceding regular rewards in the conditional projection leave 45,030 CR / 7,670 XP before this assignment. Re-evaluation removes both late-story-unlock blockers (204 → 202 distinct blocked steps) without increasing total projected mandatory spend (7,700 CR), adding blockers, or granting ownership. Because earlier trophy profiles remain unreviewed, the result is explicitly conditional and is **not** a default unlock, reward grant, or live readiness approval. Lever-action remains unsolved until canonical required-gameplay acquisition is available; no substitution or optional TC award is fabricated.

The audit also supports an explicit per-model story milestone. Stable released IDs preserve their existing game XP/CR rules; a newly added Phase 6 model requires a reviewed per-model milestone before it can be counted as a new purchase. Legitimately owned compatible gear remains owned. The added settlement regression uses the canonical first-time reward helper and an objective proof fixture, confirming failed persistence rolls back, a first successful award changes only the Free Hunt wallet, replay/stale settlement is rejected, and the other campaign account is untouched. This fixture is not actual hunt evidence.

For production-readiness review tooling, `summarizeCampaignEconomy(audit)` reports all 20 region entries in fixed order, each with local blockers, first blocked stable ID, conditional carry-in/out, known rewards, actual projected purchases, lowest remaining balance and how far the economically witnessed prefix reaches. A later region cannot appear ready merely because its projected balance is large. This output helps pacing review after real trophies and classes are implemented; do not adjust cash awards just to clear a diagnostic projection.

The combined build audit can supply a trusted `modelsByRegion` map from its exact reviewed runtime registry. Within a reviewed region this local class mapping overrides the broader globally available class map: global gear ownership does not prove regional class binding. Unreviewed future regions can still use the global class map for explicitly conditional design diagnostics; no region is ready merely because that provisional projection is affordable.

## Independent Phase 6 CR lever purchase reconciliation

Verified production source `923cf8f525f3ed0e25beb3e17c3d114b0a7082f1` (exact `game.js`, `specialists.js`, `series.js` blobs) includes Meridian Ranch, permanent model ID **13**, canonical CR price **1950**, XP **650**. Independently exercised actual main `fresh().freeHunt`, `cost`, `unlocked`, `buy`: locked at 649 XP, unlock at 650 XP, actual 1950 CR deduction, exact owned ID13. Existing ID5 collectible still has no finite CR price. Existing prior gear ownership remains legitimate; no TC conversion or credit award added.

`campaignModelMilestones()` now explicitly binds the exact new ID13 to the already approved Phase 7 lever-action class milestone **Montana gate 0**. Candidate audit still refuses it unless the independent reviewed `expansionWeaponModels()` actually includes ID13 and the per-region approved class includes it. Global wealth or XP does not bypass class/missing-model/late-model story checks. Missing/late separately identified if the only legally credit-purchasable candidate cannot yet be acquired. The independent campaign worker is reconciling the actual class binding; on older staged source `1e105e8631c0c18048ca1bb892801592424f516c`, **11/11 tests pass**, 204 blockers remain exactly (old map has only ID5), and the new model explicitly fails closed against an unrecognized mapping. Re-run complete 900-step scenario after the reviewed canonical class binding lands before reporting fewer blockers. No production release, no Gear/Phase6 edits and no fabricated economy change.

## Actual reconciled canonical candidate: four economy blockers cleared conditionally

Exact published campaign source `2fd8ff9d3fafa6720b669619ab610772118ab051` includes actual independently integrated canonical lever class [5,13], verified 11 relevant file blobs against the tested clean staged sources. 11/11 economy tests (no skips); direct 900 authored required assignments verified. The four original TC-only lever requirements now have a viable conditional CR path: first required ID `montana.ranch-lever` sees projected preceding required balance 213,180 CR / 32,255 XP, buys exact model13 for 1,950 CR; subsequent three reuse that model without another charge. No fictional trophy rewards, optional hunts or other wallet used. Total economy blockers **200** (was204); projected required regular CR298,135 / XP43,200; purchase spend 9,650 CR (was7,700), remaining 288,485 CR. Equipment witness prefix remains only 8; this is NOT completed campaign progression, regional release or real player balances. Exact first class model availability does not permit opening a region, skipping preceding story, or substituting other models.

Combined exact source scenario digest `90258d9483db647d8931afb036167b7a01a13e92a18701d57c4984cffcfd8a05`, 795 wildlife/200 economy/**812** unique union blockers (was 815; one cleared economy step remains wildlife-blocked), diagnostic region prefix0. Same pinned terrain/reptile/legacy/physical-view evidence as preceding snapshot. No production Phase7 deployment.
