# V4 expansion implementation pack · December 20, 2026

Read [the owner-approved expansion roadmap](../V4_EXPANSION_ROADMAP.md) first. This pack converts design decisions into structured candidate content and reusable code. It is deliberately isolated from production and the active expansion-v2 checkout. None of these files is imported by the live game.

## Files

| File | Use |
|---|---|
| [v4WorldCatalog.js](v4WorldCatalog.js) | 50 region IDs; 523 roster slots across candidate species labels; 300 proposed named viewpoints; 50 guide/story arcs; 250 named trophy chapter concepts, clues and series. Existing Ohio, Reserve, Serengeti, Rift Valley, Okavango, Kalahari and West Congo identities are retained; new IDs are proposals until integrated. |
| [v4WorldAccess.js](v4WorldAccess.js) | Pure strict-access adapter wrapping canonical V4 receipt validation. Only contiguous implemented regions can enter; staged/draft/unknown maps cannot open later regions. Denies alternate launch routes to locked regions. |
| [v4EquipmentPlan.js](v4EquipmentPlan.js) | Candidate schedule: 23 classes, 59 standard weapon models, 15 exclusive models. Every region offers an equipment milestone. Starter story grants/free checkout proposed to prevent mandatory gear soft-locks; paid models remain provisional. |
| [v4EquipmentPolicy.js](v4EquipmentPolicy.js) | Story unlock/purchase eligibility, trusted owned-model/class validation, exclusive reward eligibility, and mandatory gear reachability linter. No wallet mutation or inventory implementation. |
| [v4ReserveContracts.js](v4ReserveContracts.js) | 40 individually authored Region 2 contracts with intro, task, after-dialogue, rewards, objective requirements, protected species, series, and implementation dependencies. 19 recovery contracts, 21 non-harvest assignments, 11 candidate species, five existing trophy chapter identities. Draft marker prevents accidental publication. |
| [test-world-plan.mjs](test-world-plan.mjs) | 49 deterministic fixture checks of data integrity, gate locks, weapon eligibility and affordability; 161 weapon-series chapters audited. |
| [test-reserve-contracts.mjs](test-reserve-contracts.mjs) | 172 deterministic schema, objective, protection, content and gear-reachability checks. |

## Integration instructions

1. Fetch roadmap-50-regions and read this directory. Do not merge its history into expansion-v2 wholesale. Copy or selectively cherry-pick the planning files into the authorized development checkout after checking current work and conflicts.
2. Run `node planning/test-world-plan.mjs` and `node planning/test-reserve-contracts.mjs` **in the integration checkout containing canonical src/v4RegionalProgression.js and src/v4Objectives.js**. The planning branch was based on main and may not contain those engine modules; these are intentionally not copied or forked. Atlas ran the actual current canonical module source and all retained fixture assertions in an isolated JS evaluator. Full Node, WebGL, browser and device testing remain pending. No deploy occurred.
3. Prioritize Ohio: preserve the eight live pilot contract IDs, finish the remaining 32 using the foundation continuation and proven field evidence, preserve the existing first four trophy cases, replace the required fifth with The Survivor and keep White Ghost optional. Do not require a later map, wallet threshold, random rare encounter or inaccessible weapon for progression.
4. Wrap every launch entry (regional atlas, direct hunt, trophy board, Free Hunt, optional contracts, legacy/classic shortcuts) with the shared strict access check **before** invoking existing route-specific gear/permit/evidence checks. The guard is additive, not a replacement for those checks. Validate canonical saves and rewards independently. Historical records and gear remain readable/owned; legacy access compatibility policy requires explicit reconciliation and must not be a new-campaign skip.
5. Never derive the published definition list from the candidate world catalog. Pass only a contiguous verified prefix of canonical campaign definitions. The final element may be staged; a draft definition cannot enter. Directory previews can show future destinations without creating launch paths. Existing map indices (0–7), legacy names/receipts and trophy save IDs cannot be reassigned by catalog order.
6. Inventory implementation must map stable equipment IDs to actual models, not raw numeric indexes; bind story unlocks to canonical receipts, grant starter gear/checkout at verified milestones and award exclusive models idempotently. Keep mandatory gear enforcement both at launch and actual contract settlement; the current canonical objective schema uses numeric weapon IDs, so equipment class must be enforced via trusted model mapping. Existing XP and two-wallet economy remain until migrated with tests. A loaner cannot bypass region locks.
7. Region 2 contract sites, roster and encounter availability are draft. Existing Reserve runtime has only Whitetail, Mule, Elk and Moose. Seven extra candidate residents, six viewpoint routes, tracking/shed evidence, sightings, crossbow mechanics and suitable shotgun/small-game mechanics require implementation and seeded playtests. No fabricated objective proof. Ensure multi-species surveys and multi-animal recoveries are reachable in one expedition, and seasonal/age/antler requirements have guaranteed fair encounters. Rebalance actual rewards and preserve Sam Gray's existing five cases. Expand only after the prior region is complete and validated.
8. The 50 region guide/story arcs and trophy clues are chapter briefs, not 250 implemented encounters. Candidate species names may use aliases (e.g. legacy Mule, regional common names); reconcile to a single stable species ID before use. Review geography, habitat, animation, rig, licensing and fictional permit design. No claim of 270 biologically distinct species from label counts. The remaining 1,960 ordinary contract designs (other than this 40-contract Reserve draft) are not individually authored in this pack; Ohio work lives in the existing development branches.
9. Preserve original maps, trophy archives, artwork, active cases, wildlife identities and player progress. Keep West/East Congo legacy identities separate; the proposed main Congo route retains west-congo, while old east-congo content is not silently discarded. No future order changes after published receipts without migration tests.

## Verification record

- Catalog authored c8ad67a, candidate IDs/roster link 5602458, Scottish series 20029a0.
- Strict guard f30f465, reject drafts f93ee34.
- Equipment policy 668e0a6 / 95becc5, schedule 7895f53.
- World fixture suite 25b5caf, final draft-denial regression 1fec813 (49 checks).
- Reserve authored 736b7a6, diverse roster c5704b3, retained test suite e0a5c22 (172 checks).
- Final retained fixture totals: **221 assertions**. The audit checks 161 chapter-level mandatory series and the actual 19 Reserve recovery assignments. This is synthetic fixture validation against canonical engine logic, not in-game playtesting. Earlier intermediate runs are not counted again.

Next development milestone: integrate strict access guard and actual canonical Ohio 40/5 continuation, test all entry routes and legacy saves, then implement the necessary Region 2 wildlife/locations and advance one verified chapter at a time.
