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


## Follow-up content and integration milestone

Committed another **160 authored assignment drafts** in four 40-contract campaigns, bringing this pack to 200 drafted regular missions across five regions (separate from the existing Ohio development).

| File | Purpose |
|---|---|
| [v4DraftCompiler.js](v4DraftCompiler.js) | Expand authored chapter cards into canonical objective requirements, protection lists, explicit equipment and proof dependencies, five trophy gates, and stable contract IDs. No runtime publication. |
| [v4RegionalChapterCards.js](v4RegionalChapterCards.js) | Serengeti, Florida, Texas and Mississippi: 20 chapter introductions/conclusions, 160 distinct authored assignment records and task-specific briefing details. Titles and task/result text are generated from those records. |
| [v4RuntimeContractBinding.js](v4RuntimeContractBinding.js) | Fail-closed adapter mapping reviewed contracts to actual runtime indices, species, sites, physical clue IDs and model IDs. Requires integrator-provided reviewed IDs and implemented proof types. Rejects wrong equipment in recovery, off-target harvest, and any harvest during a survey. Never grants rewards, marks reviews complete or emits evidence. |
| [test-regional-chapters.mjs](test-regional-chapters.mjs) | 883 assertions against current canonical evaluator and progression rules, including 55 mandatory-equipment assignments. |
| [test-runtime-binding.mjs](test-runtime-binding.mjs) | 25 runtime binding, class, protection and review-gate fixture assertions. |

Serengeti: 40 assignments spanning 12 candidate species and 11 recovery assignments. Retain High Step, Red Earth, Dust Bell, Ink River and Night Watch. Florida: 40 across 11 species, 13 recovery assignments, starting with Uninvited Guests and the air rifle; protect the python's introductory narrative encounter. Texas: 40 across 11 species, 15 recovery assignments, including six AR hog management assignments. Mississippi: 40 across 12 species, 16 recovery assignments, with waterfowl and small game shotgun contracts plus later management/archery assignments.

**Test results:** 908 additional retained fixture assertions passed in the isolated JS evaluator with actual canonical V4 module source, 1,129 cumulative including the prior 221. No native Node run, browser, rendering, physical encounter, production release or real-world species validation. These are draft content/adapter files only. The data intentionally reserves null runtime indices for the new maps; do not guess or renumber save indices. Actual assets, story clues, surveys, hunting mechanics, equipment mappings, and reachability must be implemented and verified before a contract can be reviewed. The reviewed-binding flag is not sufficient alone to publish a region; use the canonical contiguous gate and save checks. The binding requires all candidate protection labels to resolve; if a roster is staged in smaller portions, explicitly author a reviewed protection roster and retain blanket off-target rejection. Gear checks at actual launch and settlement are both required, and protected/out-of-target events must reach the evaluator rather than be filtered out by the caller.

Run both added tests in the integration checkout:
```sh
node planning/test-regional-chapters.mjs
node planning/test-runtime-binding.mjs
```

Commits: compiler e3f905e; chapter cards a2816e3; regional tests 220c63a; binding 98fc4ec; binding tests d54297f.

Remaining: complete Ohio's actual playable conversion first, implement the Reserve prerequisites, then integrate Serengeti and the subsequent regions according to the approved order. Do not publish Florida, Texas or Mississippi just because their draft content exists. The other regional contract designs are still outstanding, with 200 of 2,000 in this pack (Ohio's separate work is not counted).


## Mountain, river and black-powder milestone

120 additional authored assignment drafts (three complete 40-contract draft campaigns), preserving the active Codex Ohio finale untouched. Codex development was 2d4d31a8c4a7b178ec3e90f75ef48baefbfdba23 when this work started.

| File | Purpose |
|---|---|
| [v4MountainRiverChapterCards.js](v4MountainRiverChapterCards.js) | Colorado, Brazil and Kenyan Rift Valley: 15 chapter intros/conclusions, 120 authored assignment records, equipment restrictions, named locations and clue links; Colorado 11 species/14 recovery assignments, Brazil 11/12, Kenya 14/11. |
| [test-mountain-river-chapters.mjs](test-mountain-river-chapters.mjs) | 644 assertions against canonical V4 receipt and objective engine, with 37 mandatory weapon assignments audited. Includes three Kenyan muzzleloader assignments and the Brazil protected introduction objective. |
| [v4NarrativeJournal.js](v4NarrativeJournal.js) | Reusable versioned, pure encounter journal: protected first scene, authenticated completed scene event, distinct clues, dedicated hunt route approval, exact named actor and session, reload/retry handling and one-time resolution. |
| [v4RiverDevilStory.js](v4RiverDevilStory.js) | Brazil story spec and exact mission/clue/trophy identity cross-references, two-deer apparent assignment, protected anaconda interruption, later investigation and eventual dedicated trophy hunt. |
| [test-narrative-journal.mjs](test-narrative-journal.mjs) | 48 deterministic assertions including protected intro, no premature harvest, failed settlement rollback, no replay after reload, duplicate clue rejection, canonical gate requirement, exact recovery actor/session, and actual compiled mission proof links. |

Integration: The River Devil intro is a protected scene/evidence contract, not a real two-deer harvest completion. The UI may initially present the apparent routine two-deer assignment, then transition before firing. The authored animation and actual scene controller must emit the evidence only after the scene finishes. No fictitious player harvest, penalty or charge. Persist the narrative journal and canonical verified contract receipt together via the existing save transaction; use the pure settlement helper to avoid revealing the journal before a rejected settlement. Clue events must come from authenticated physical evidence and be committed with the corresponding verified contract receipt; neither journal phase nor a UI click is proof of a harvest or trophy. Named actor damage and recovery are allowed only during the exact dedicated hunt session; ordinary resident anacondas are distinct. On successful dedicated recovery persist the canonical trophy receipt and resolved journal together. A retry or reload must not duplicate payouts. Actual 3D scene animation, animal-to-animal interaction, route integration and touch/offline playtests remain necessary. Apply the reusable journal to other authored introductory sightings only after adapting their own stable IDs and evidence.

Run in the canonical integration checkout:
```sh
node planning/test-mountain-river-chapters.mjs
node planning/test-narrative-journal.mjs
```

Commits: chapter cards 4cc5dd2, fixtures 8442b64, narrative journal 5caa1e6, atomic settlement and route checks 1dfc6fa, River Devil specification 74e3a06, narrative fixtures 2ac6399. An initial update call had an invalid extra argument; it was rejected and the corrected write succeeded. Final new retained assertions: **692**, cumulative **1,821**. These are synthetic deterministic checks run against canonical V4 source in the isolated JS evaluator, not native Node, browser, actual animation or production testing. No release.

Campaign draft coverage in this pack: **320 / 2,000** ordinary assignments (eight of 50 regions), excluding Ohio's separate development. Remaining 1,680 are not individually authored in this pack. Keep unfinished definitions and proposed runtime IDs off production. Continue to prioritize Ohio and Reserve for playable integration.


## Delta and frontier milestone

Added 200 authored regular-assignment drafts, five complete 40-contract candidate campaigns:

| Region | Species used | Recovery assignments |
|---|---:|---:|
| Okavango Delta | 11 | 11 |
| Canada | 11 | 13 |
| Kalahari | 11 | 11 |
| Congo (west-congo) | 11 | 11 |
| Alaska | 10 | 13 |

New files and changes:
- [v4DeltaFrontierChapterCards.js](v4DeltaFrontierChapterCards.js): 25 chapter intros/conclusions and 200 authored assignment records with clues, equipment and locations.
- [v4DraftCompiler.js](v4DraftCompiler.js): supports all planned equipment classes, shed collection and explicit authenticated field conditions. Age, behavior, range, time and other permitted facts cannot override species or site. Rejects invalid and contradictory conditions.
- [test-delta-frontier-chapters.mjs](test-delta-frontier-chapters.mjs): 1,095 fixture assertions; 59 weapon-required assignments and 28 checks rejecting missing conditional evidence.
- [v4DraftPack.js](v4DraftPack.js): unified draft-only import entry point, stable legacy indices, duplicate region rejection, ordered catalog, dependency inventory by region. No auto-publication.
- [test-draft-pack.mjs](test-draft-pack.mjs): 124 cross-pack assertions including all 520 objective schemas, unique IDs, five gates per draft, roster variety, preserved runtime indices, and reachability audit of 170 required-equipment assignments.

New retained checks: 1,219. Cumulative retained checks: 3,040 (synthetic JS fixtures against the canonical engine; not a browser test count). Content coverage: **520 of 2,000 draft ordinary assignments, 13 of 50 regional campaigns**, excluding Ohio's separate active implementation. 1,480 assignments remain unprepared in this pack. All are draft content, not playable expansions. The 170 recovery assignments in the pack require actual weapons, resident wildlife, field evidence and tested encounter availability before publication.

Implementation order remains Ohio first, then Reserve and the contiguous region sequence. Preserve all original region indices and legacy case IDs. Maintain the existing separate East Congo content. Use the dependency report to avoid opening contracts before their assets, conditions, evidence and weapon unlocks are physically achievable. The traditional spear and handgun series are game concepts; all equipment remains subject to fictional gameplay implementation and review.

Run in the canonical integration checkout:
```sh
node planning/test-delta-frontier-chapters.mjs
node planning/test-draft-pack.mjs
```

Commits: compiler 6ac41c8, chapter cards 0496e25, tests c73299c, unified pack 6d07d41, pack tests 465cf18. A preliminary malformed patch script was rejected without writing; corrected compiler update succeeded. No native Node, WebGL, device or deployment testing in this batch. No production or expansion-v2 edits.


## Heritage and wetlands milestone — 100-update request

Added 160 individually authored assignment records across four 40-contract draft campaigns, exceeding the requested count if counted as content additions. This is not 100 independent gameplay patches or published features.

| Region | Species used | Recovery assignments |
|---|---:|---:|
| Australian Outback | 10 | 13 |
| Montana Wilderness | 11 | 14 |
| Siberian Taiga | 10 | 12 |
| Louisiana Bayou | 11 | 16 |

- [v4HeritageWetlandsChapterCards.js](v4HeritageWetlandsChapterCards.js): 20 chapter introductions/conclusions, 160 distinct mission records, region-specific equipment, field evidence and story clues. Includes Montana heritage series, Outback invasive small-game assignments, Siberian straight-pull series and Louisiana wetland management.
- [v4DraftCompiler.js](v4DraftCompiler.js): reject duplicate trophy identities, contract/trophy ID collisions, and invalid hour boundaries. A first fixture run found the Outback Dust Feather clue shared the trophy ID; changed the draft clue ID and retained the regression test.
- [test-heritage-wetlands-chapters.mjs](test-heritage-wetlands-chapters.mjs): 888 passing fixture assertions including 55 required-equipment assignments and 17 missing-condition checks.
- [v4DraftPack.js](v4DraftPack.js) and [test-draft-pack.mjs](test-draft-pack.mjs): now load 680 assignments across 17 regions in campaign order; 160 aggregate checks (36 more than prior suite), 225 required-equipment assignments audited.
- [v4RegionReview.js](v4RegionReview.js): draft-only dependency and review report. Requires current build-specific contract/trophy test evidence, trusted runtime binding, verified dependencies and regional save/touch/offline/route/gear/unseeded campaign checks. Reports earliest unfinished chapter; never creates receipts, marks anything tested, or publishes a region.
- [test-region-review.mjs](test-region-review.mjs): 18 passing synthetic assertions on the new release-review helper, including stale evidence, missing dependencies, incomplete trophy and unseeded career test blockers.

**Coverage:** 680 of 2,000 regular mission drafts (34%), 17 of 50 regional campaigns, excluding Ohio's separate active implementation. 1,320 mission records still outstanding in this pack. The 225 mandatory equipment assignments passed the static starter-unlock audit, not a real playthrough. New retained assertion count: 942 (888 + 18 + 36 additional aggregate checks); cumulative retained checks 3,982, counting replaced aggregate suite only once. Actual targeted suites ran in an isolated JS evaluator with canonical V4 modules from 2d4d31a. Attempt to rerun all older suites in a single batch hit the connector tool-call ceiling; prior retained counts are from their earlier successful runs. Native Node, browser, actual assets, physical gameplay and release testing remain for integration.

Run in the canonical integration checkout:
```sh
node planning/test-heritage-wetlands-chapters.mjs
node planning/test-draft-pack.mjs
node planning/test-region-review.mjs
```

Commit references: 864f92f (authored content), 0ac5c89 (clue ID fix), 72c876e (initial tests), 1f99d42 (compiler hardening), d28ec62 (unified pack), 29c0474 (review helper), 66f76c1 (review tests), b0bde93 (aggregate tests), 927c1db (retained compiler regressions). All changes staged in roadmap-50-regions only. No edit to main or expansion-v2, no production release. Do not treat a synthetic review manifest or the compiler's successful output as a readiness certificate. Preserve Ohio-first integration and all existing saves, map IDs, trophy receipts and equipment ownership.


## Halfway content milestone — double previous batch

Added 320 individually authored assignment drafts, twice the preceding 160-record batch. Eight additional complete 40-contract draft campaigns:

| Region | Candidate species used | Recovery assignments |
|---|---:|---:|
| New Zealand Highlands | 10 | 13 |
| Himalayan Mountains | 10 | 9 |
| Madagascar | 10 | 10 |
| Arizona Badlands | 10 | 14 |
| Scottish Highlands | 10 | 14 |
| Patagonia | 10 | 12 |
| Indian Jungle | 11 | 11 |
| Yukon Territory | 10 | 12 |

- [v4HighlandIslandChapterCards.js](v4HighlandIslandChapterCards.js): New Zealand heritage falling-block series and Crimson Crown lead; Himalayan elevation surveys and Mountain Phantom investigation; Madagascar habitat-transition census; Arizona pistol, shotgun and bow series.
- [v4MoorSteppeChapterCards.js](v4MoorSteppeChapterCards.js): Scotland over-under and traditional longbow series; Patagonia wind survey and ordinary management; Indian Jungle Black Sultan investigation; Yukon cabin-map storyline and handgun heritage series.
- [test-highland-moor-chapters.mjs](test-highland-moor-chapters.mjs): 1,768 passing targeted fixture assertions, 95 required-equipment assignments audited, 37 missing-condition checks, no premature named tiger or snow leopard recovery, and protected primate surveys.
- [v4DraftPack.js](v4DraftPack.js) / [test-draft-pack.mjs](test-draft-pack.mjs): 1,000 regular mission drafts across 25 regions, 232 aggregate assertions (72 more than the prior suite); all 320 equipment-required assignments pass the static starter-unlock audit. Stable legacy map indices preserved; all newly proposed indices remain null.

**Coverage:** 1,000 / 2,000 ordinary mission drafts (50%), 25 / 50 regional campaign drafts, excluding the separate active Ohio implementation. The other 1,000 are not authored in this pack. All 250 trophy chapter concepts and 50 map concepts remain in the catalog, not implemented hunts or rendered locations. New retained fixture assertions: 1,840 (1,768 + 72 incremental aggregate assertions); cumulative 5,822, counting the replaced aggregate suite once. Targeted and aggregate suites ran against actual canonical V4 objective and progression source from 2d4d31a in an isolated JS evaluator. Older retained suites were not rerun this session. No native Node execution, browser testing, wildlife/geographic validation, rendered assets, in-game playthrough or release verification was performed for these drafts.

Before integration, give each region distinct habitat layouts and animal behavior, validate common-name species mappings and fictional permits, check actual encounter/condition reachability, author physical clues and full named trophy encounters, and balance hunting vs survey pacing through playtesting. Maintain the strict eight-contract/five-trophy structure, verified story unlocks, and Ohio-first order. A chapter's declared weapon series describes the surrounding contracts; its trophy's actual equipment requirement needs a separate explicit tested design. No special-contract evidence or survey is itself a trophy receipt.

Run in the canonical integration checkout:
```sh
node planning/test-highland-moor-chapters.mjs
node planning/test-draft-pack.mjs
```

Commits: highland/island cards 39435f0, moor/steppe cards f71e629, new fixture suite eed4779, unified pack 89ccf85, aggregate tests c115870. All changes are on roadmap-50-regions only; expansion-v2 and main remain untouched by this session. Do not merge the planning branch wholesale or publish candidate definitions. Codex can selectively use these files, with the existing runtime binding and release-readiness checks, after completing the active Ohio finale.


## Complete main-campaign first-pass drafting milestone

**Design coverage: 2,000 regular assignments / 50 regions and 250 required trophy gates.** The unified non-Ohio planning pack now includes 1,960 draft contracts across 49 regions. Ohio remains authoritative on Codex's active branch: the separate coordination snapshot references its existing 32 contracts and eight previously authored foundation finale drafts. The combined audit counts each of these once, not as new gameplay implementation.

This session added the remaining **960 non-Ohio mission briefs** (24 × 40), plus the Ohio coordination snapshot. The final 960 use explicitly selected species, objectives, sites, counts, equipment and five chapter-specific clue links per region, with compact first-pass briefing and result prose expanded by a deterministic decoder. They are not 960 individually polished dialogue scripts. All proposed species in each of those 24 regional rosters appear in the briefs.

| Files | Regions |
|---|---|
| [v4DesertForestBriefs.js](v4DesertForestBriefs.js) | Egypt, Black Forest, Mexico, Indonesia, Wyoming, South African Bushveld, Mongolia, Appalachia |
| [v4CoastHighlandBriefs.js](v4CoastHighlandBriefs.js) | Tasmania, Norway, California, Central Asian Desert, Spain, Borneo, British Columbia, Ethiopia |
| [v4FinalFrontierBriefs.js](v4FinalFrontierBriefs.js) | Greenland, Japan, Pakistan, Australian Wetlands, Romania, Nevada, Venezuela, Kamchatka |
| [v4CompactBriefs.js](v4CompactBriefs.js) | Converts explicit eight-assignment chapter briefs into compiler-compatible cards, rejecting invalid species/site/count/class and mismatched trophy clues. |
| [v4OhioCoordinationSnapshot.js](v4OhioCoordinationSnapshot.js) | Read-only 40-job design snapshot: 32 existing canonical contracts from expansion-v2 commit 2d4d31a plus eight foundation drafts for The Broken Arrow. Retain canonical source as authoritative; never overwrite newer Ohio work. |
| [v4DraftPack.js](v4DraftPack.js) | Loads all 49 non-Ohio campaigns in approved catalog order and reports dependencies. Ohio snapshot deliberately not loaded as a publishable definition. |
| [test-final-briefs.mjs](test-final-briefs.mjs) | 5,328 passing targeted assertions: 960 drafts, 258 equipment-required assignments, 74 missing-condition checks, 120 final chapter clues, distinct identities, protected species and roster coverage. |
| [test-draft-pack.mjs](test-draft-pack.mjs) | 462 passing aggregate assertions, including 2,000 unique contract IDs, 250 unique trophy IDs, 2,250 unique combined IDs, all objective schemas, canonical legacy map indices, all 578 non-Ohio required-equipment assignments and Survivor's bow starter. |

**Validation:** 5,558 newly retained assertions (5,328 targeted plus 230 incremental aggregate assertions). Cumulative retained suite count: 11,380; earlier counts were from earlier runs, not all rerun here. Targeted and aggregate fixtures used the actual canonical objective/progression modules from expansion-v2 2d4d31a in an isolated JS evaluator. These are schema and synthetic proof tests, not actual hunts, asset tests, native Node, browser or release tests. No geography, species taxonomy, realistic equipment suitability or legal verification performed. Keep the fictional game framing and review rosters/series for suitability and variety before integration.

**Next work is integration, not more ordinary contract drafting:** complete Ohio's current campaign with the final eight contracts, actual bow mechanics, protected Survivor encounter, optional Protector and White Ghost preservation. Validate reachability/season alternatives for paired sheds, six-site survey, camera recovery and broken-arrow evidence. Enforce strict region locks everywhere. Then implement and playtest the remaining regions in sequence. Each needs real wildlife, habitat layouts, distinct behaviors, physical clue events, a fully authored trophy encounter (250 chapter concepts are not 250 playable trophy hunts), suitable gear, balanced recovery/survey pacing, polished dialogue, save safety and touch/offline checks. All 50 region concepts, 300 viewpoint concepts and 74 weapon model concepts remain proposals where not implemented. Do not publish draft definitions or treat a fixture pass as physical gameplay proof.

Run on the canonical integration checkout after selectively bringing over the planning files:
```sh
node planning/test-final-briefs.mjs
node planning/test-draft-pack.mjs
```

Commit references: compact decoder ea52478; desert/forest briefs 02145ed; coast/highland briefs c420e68; final frontier briefs 9b70239; Ohio snapshot 809dda1; unified pack 014d963; final targeted fixtures 9410bf1; combined audit ccf1ba4. All writes on roadmap-50-regions, no main or expansion-v2 edits and no deployment.
