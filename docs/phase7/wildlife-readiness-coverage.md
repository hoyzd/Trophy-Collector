# Phase 7 staged model and habitat coverage audit

Internal developer snapshot. **No region, species or model is registered or approved by this audit.**

Inputs pinned at time of review:
- Campaign/actual runtime, species, canonical aliases and terrain/ecology: #85 `c4f58271ab20296f0895962c7ed4143bb021eb1e` (all audited canonical source file hashes matched local checkout).
- Mammal source/staged preview manifests: #83 `5ab56a2743251daea1f85662a3c144eec53689ed`.
- Nonmammal/serpent candidate manifests: #87 `aee6050887b8e97cc073e28cb420f83938432fec`.
- Legacy authored definitions: `ba7ddd75981ff35975c4ac18c604107a6fb4ffb4` (exact data blob confirmed).
- Test: **6/6 passed**, including exact all-20 authored data and all four manifest inputs; no skip in combined test. Fixtures are diagnostic, not real gameplay or visual approval.

## Scope and result

All **20** rosters contain 10–14 distinct conservative identity-review families within the region. No duplicate alias or related-variant families are present in any one authored roster. There are 219 region/species incidences across the 20 lists, 133 distinct canonical labels and 124 conservative identity-review families. The latter is a diagnostic grouping to spot variant or shared-donor risks, not a final taxonomic species count or a runtime alias grant. Only the canonical alias resolver can bind a live species.

| Current model coverage status | All region/species incidences | New 12 subset |
|---|---:|---:|
| existing-runtime-model | 68 | 10 |
| related-candidate-needs-identity-review | 11 | 9 |
| review-only-candidate | 25 | 19 |
| missing-model | 81 | 60 |
| source-only-candidate | 31 | 29 |
| unresolved-runtime-label-variant | 3 | 0 |

The 12 new regions have **127** planned incidences, only 10 currently available exact runtime model incidences and **zero registered**. Existing legacy runtime provides 45 exact region-member incidences. A globally available exact model may be reused but does not prove its new regional campaign, site, animation or visual review. Source-only indicates the pinned donor/source manifest is not an immutable released model registry; generated raw candidate outputs may already exist in CI and remain unapproved. Related labels/donors and unresolved potential spelling variants are not exact runtime models; no substitution is made. Existing `Buffalo` is not automatically accepted under the authored `African buffalo` label because the canonical alias resolver does not currently bind it. A generic wild turkey or black caiman candidate cannot be treated as a reviewed geographic wild turkey variant or unresolved generic Caiman identity.

| Region | Planned roster labels | Globally exact model incidences | Existing registered region incidences | Target model/site blockers (of 45) | Sites without configured eligibility (of 6) |
|---|---:|---:|---:|---:|---:|
| ohio | 12 | 1 | 1 | 5 | 0 |
| reserve | 11 | 4 | 4 | 45 | 6 |
| serengeti | 12 | 8 | 6 | 45 | 6 |
| rift-valley | 14 | 12 | 7 | 45 | 6 |
| okavango | 11 | 8 | 5 | 45 | 6 |
| kalahari | 11 | 9 | 7 | 45 | 6 |
| west-congo | 11 | 6 | 6 | 45 | 6 |
| east-congo | 10 | 10 | 9 | 45 | 6 |
| colorado | 11 | 2 | 0 | 33 | 0 |
| florida | 11 | 1 | 0 | 41 | 0 |
| brazil | 11 | 0 | 0 | 45 | 0 |
| canada | 11 | 1 | 0 | 37 | 0 |
| texas | 11 | 1 | 0 | 40 | 0 |
| alaska | 10 | 1 | 0 | 38 | 0 |
| australian-outback | 10 | 0 | 0 | 45 | 0 |
| montana | 11 | 2 | 0 | 28 | 0 |
| siberia | 10 | 1 | 0 | 37 | 0 |
| louisiana | 11 | 1 | 0 | 41 | 0 |
| new-zealand | 10 | 0 | 0 | 45 | 0 |
| himalayas | 10 | 0 | 0 | 45 | 0 |

All 72 new expansion profiles have at least one configured eligible authored species, no authored species are missing all six expansion eligibility mappings, and no expansion contract has configured-incompatible target habitat in the current exact source. These are configuration checks only: not validated rendered navigation/encounter/visual evidence. Ohio's six original base site identities and existing Whitetail roster are recognized. The seven other legacy regions currently lack independently verified six-site wildlife routing; the audit refuses to infer six distinct site bindings from a generic legacy field profile.

795 of 900 assignments currently have target model/site blockers; 475 of 540 in new regions. This excludes other mandatory gameplay, progression, gear, story, save, quality and review blockers. All 20 still require regional model/visual acceptance; no approved manual new-region records are supplied. Earliest entire-region blocker Ohio, where Whitetail is the only current exact live roster member. Earliest concrete target blocker `ohio.copper-king`: exact Eastern wild turkey model variant and reviewed trophy site are absent; the generic `wild-turkey` donor is not an approved replacement. First missing new-region target `colorado.meadow-pronghorn`: Pronghorn has configured meadow eligibility but no exact registered model or candidate source in these manifests. Prioritize exact source and species-appropriate rig rather than substituting existing antelope. Do not reveal trophy/story details in player-facing updates.

## Usage and acceptance

`planning/v4RegionalWildlifeReadiness.js` reuses the canonical species, trait table, body version lookup, legacy live roster, expansion habitat weighting and exact terrain site resolver. Pass all 20 authored catalogs/drafts, the actual staged candidate manifest objects, optional trusted build registry and separate explicit manual visual evidence. `auditRegionalWildlifeReadiness` returns region and per-assignment target blocker details, conservative family duplication, exact current/candidate/missing statuses, per-site eligibility, earliest blocked region and assignment. CI success or candidate approval flags never become accepted models. A manual review must match the exact region, build, canonical species and current body revision and a corresponding registry test record; it still cannot authorize a regional release. `releaseAuthorized` is always false.

Run `node --test test/v4-regional-wildlife-readiness.test.mjs` against the combined staging tree. The authored-data tests skip only if the independent legacy data module is unavailable; do not accept a skip for the final integration. If specialist candidate manifests are on separate branches, provide their exact pinned JSON together with the combined tree in test-only `PHASE7_READINESS_MANIFESTS`; no save input or runtime state is used as evidence. Reevaluate when candidate sources/identities, runtime registration, terrain or authored data advance. Preserve source/asset licenses and actual manual quality gates separately.

## Follow-up: original Pronghorn candidate and prioritized model intake

Exact terrain head `43dc18855f5757ca08bc45179407e3a97c65f426` now contains `dev/model-intake/pronghorn-original-manifest.json`, which pins the original review-only model generated by `dev/model-intake/build_pronghorn.mjs` at `b6506fd9776874356ebe296217fcefc516ba507b`. Independent in-memory generator rerun matched SHA-256 `9ab05e6b16e8000d8385c4e9d1bda8412890d82c88682fa59312fc978e5a2a85` (14,136 vertices, 28,272 triangles, 19 joints). The exact Pronghorn donor is now classified as a staged **review-only candidate** in both Colorado and Montana, not an accepted or registered runtime model. Manifest explicitly records original provenance, review-only, no live registration and no visual acceptance. No target blocker is removed yet.

Updated source pins: campaign `400fbffd3f1fe9fbe0e0dd1179f71257a8a5481f`, terrain `43dc18855f5757ca08bc45179407e3a97c65f426`, reptile `47d6ad9a84370fb5882d88e53b233aa2d8ed2221`, legacy unchanged `ba7ddd75981ff35975c4ac18c604107a6fb4ffb4`. All other coverage dimensions unchanged: review-only incidences now 27 (new 12 subset 21), missing 79 (new subset 58), globally existing 68, source-only 31, related donor 11, unresolved live alias 3. No model acceptance or newly playable region. **7/7 wildlife readiness tests pass** on exact combined source.

Export `prioritizeModelCoverage(audit,{expansionOnly})` orders exact unresolved model identities by earliest region then earliest directly blocked required assignment, counts repeated assignment and roster demand, and preserves geographically distinct variant identities. Overall Ohio release priority: Eastern wild turkey exact variant, Coyote review-only (13 blocked required assignments across 6 region rosters), Red fox review-only (9 across 4), Feral hog exact variant (29 across 4), Raccoon source/rig review (10 across 4), then remaining Ohio roster requirements. New Colorado priority: Pronghorn review-only, Dusky grouse missing exact model (5 blocked required assignments across 2 region rosters), Marmot and Snowshoe hare source/rig review, Coyote, Bighorn sheep, Mountain goat, Black bear, Mountain lion. Priority queue is an engineering allocation diagnostic, not a release decision or instruction to skip other approved work.

## Staged legacy physical viewpoint evidence

42 exact physical anchor/focus profiles generated from staged `src/v4LegacyViewpoints.js`, source commit `02a42c6953f58cb3d59395b74a1af4032488c12c`, are now optionally ingested with strict stable identity, bounds and duplicate checks. All seven non-Ohio legacy regions retain six unverified campaign site bindings: staged physical labels may not match authored campaign labels and do not prove species-site compatibility or a launched route. No implicit by-index compatibility, no acceptance, no release. **8/8 wildlife and 3/3 combined tests passed** with zero skips against the exact staged inputs. Combined exact scenario digest `9c7ef962a5bd6093c048585baf655a25cffbf6e934607c45ad10eea1686770f1`, 815 union blockers, prefix 0. The combined bundle requires the additional exact legacy viewpoint source pin whenever physical profiles are supplied, and includes these profiles in its digest.

## Multiple exact candidates without duplicate roster progress

Independent original Marmot alternative is pinned at terrain `41f24afbba6c3b05ae45c3c4ce15dfd1d7646009`, source `fd2b0d4198be726f8e78d56c191f5129127b4a43`. Independent in-memory generation reproduced deterministic SHA-256 `0fde54804190bc127525e76ac366dcd824bf346154512edd3586139e326a94be` (17,318 vertices, 32,568 triangles, 19 joints, 1,204,984 bytes). It is an exact alternative for the same Marmot species, no new species or live acceptance. Candidate checksum duplicates for the same exact identity dedupe; the same artifact attached to distinct exact species is excluded and diagnosed. Staged legacy physical anchor/focus coordinates must remain inside actual terrain bounds.

Actual updated combined scenario source pins: campaign `4a101abaa37e4f38efe65358c8068717675eb83a`, terrain above, reptile `47d6ad9a84370fb5882d88e53b233aa2d8ed2221`, legacy `ba7ddd75981ff35975c4ac18c604107a6fb4ffb4`, physical legacy viewpoint `02a42c6953f58cb3d59395b74a1af4032488c12c`. Digest `62e2a95eb6b3c4287c12602a742ab6eb2771d328303a60472717e7dd10aabd17`. 28 review-only incidences (+1), 30 source-only (−1), 795 wildlife/204 economy/815 merged blocked assignments, diagnostic region prefix 0, all 42 physical poses staged only. 9/9 wildlife coverage and 3/3 combined tests passed without skips. No production exposure or manual visual acceptance.

## Exact Eastern adult-male candidate and independent CR lever milestone

Eastern candidate source ref `c69341c318a88b44324130859d2908cb5e197a46`, model SHA-256 ae8bef60c98b9210461ec3e37d9e7735f21c3feb268eb92fc2c85437a1d5baa2, exact machine-readable license/provenance, explicit Eastern adult male authored calibration of same-species but unclassified source. Review-only separate manifest ingestion accepts that specific evidence, not generic donor renamed to Eastern, not Osceola/Rio Grande or a different variant. Earlier rendered candidate revisions were visually rejected; new corrected geometry remains pending review. Coverage shifts one incidence from related donor to review-only (29 review-only, 10 related), no acceptance or blocker removal. Combined audit now consumes the independent new CR model milestone from economy #88 `7b164f6100937dcdf549ba7f1c2fe9065d870e65`; exact reviewed class mapping still must expose ID13 before removing the TC-only acquisition blocker. No direct gear integration or conditional reward inflation.

Scenario pins: campaign `1e105e8631c0c18048ca1bb892801592424f516c`, terrain `65ffd1e297ca0d484d3d6b8c53de9289d23fbbec`, reptile `c69341c318a88b44324130859d2908cb5e197a46`, legacy `ba7ddd75981ff35975c4ac18c604107a6fb4ffb4`, physical legacy views `02a42c6953f58cb3d59395b74a1af4032488c12c`, independent Phase6 production reference `923cf8f525f3ed0e25beb3e17c3d114b0a7082f1`. Exact combined digest `47952b1c18f3ae5a07519b0b01836b9c81e5d1694908dce47699aa147bfa95e9`, 795 wildlife / 204 economy / 815 union blockers, prefix0. Earlier candidate map deliberately remains fail-closed. 10/10 wildlife tests, 3/3 combined tests with no skips and actual exact manifests. No new region or accepted model.

## Exact review-only male/female, adult and seasonal model alternatives

Latest pinned reptile/bird candidate sources: a723a22ec9077dfb848a3ce2fef02fa0d361f06f. Eastern adult hen and tom each retain their own hash and explicit authored sex, but represent one roster species; original Dusky female and male do likewise. Candidate lists record sex cohorts and unresolved juvenile coverage without inferring an age from an adult-looking photograph. Mallard drake and hen, Canada goose and male winter-only Rock ptarmigan LOD pairs are only admitted when the actual licensed source/LOD evidence agrees. A winter Rock candidate cannot stand in for Willow ptarmigan. Australian emu remains source evidence only: the present exact manifest lacks machine-readable explicit licensing and provenance fields; no implicit approval inferred.

Original Pronghorn and Marmot revised model source manifests exact b87665b77abefda5584faf97aa11897bd9808110, reproducible actual geometry source ff4b9a4e32746aca08702a5aec38d9d33ac08861. Their latest hashes replace earlier donor revisions without changing regional or species identity; both remain explicitly review-only, Pronghorn still requires motion repair and Marmot awaits visual review.

11/11 wildlife and 4/4 combined targeted tests passed against exact published integrated campaign source b4ea2fac09ca1d5778c181297579b81d9dd869fd (local d6beac2). 31 review-only, 77 missing (two shifted to review-only); 68 exact existing runtime, 10 related candidate, 30 source-only, 3 unresolved variant incidences. One invalid candidate record (emu). 795 wildlife blockers, 196 economy blockers, 812 unique combined blockers, zero diagnostic region prefix. Exact source-pinned digest af96db38e7e3f34626a5e4fd6951872f4b38bf7dca0dd43c159eac653e3eb2d0 (legacy ba7ddd75981ff35975c4ac18c604107a6fb4ffb4, physical-viewpoint 02a42c6953f58cb3d59395b74a1af4032488c12c) is a diagnostic digest, not a publication or visual approval. 42 staged legacy site profiles still not accepted. No candidate is reclassified as live and no completed region is asserted.

## Emu exact provenance and revised Eastern source reviewed-only evidence

Latest independent reptile source bdf445676ce683715bda7faf9b98a7cb6d0ff8f2 adds explicit Emu CC0-1.0 and provenance fields, source SHA d9a0104f8abc3079348b3ba4d62f79fc2f25348a82c9a91eaa8856ec94900ec3, model SHA dc3376f80b984dc0a051d91d3122d784db27101afaa1644c74bfd5576c9d797b. The exact species moves from missing to review-only, never to runtime approval. Test rejects absent license/provenance, wrong species and duplicate artifact inflation. Eastern updated exact tom 1fd59cd970b0a6cef6f45666b822cbf4e049a06cbc6a2361835033b4ecff5964 and hen bd5fc3d2a18a9b578cd4ccc4c07373b22ca4503e814f02b193d6d96e8a94625a remain distinct sex alternatives, no release. Actual software-browser measurement evidence independently pinned #96 23b143d43e1acccb27c8ce329c9eaa64a8da6904; physical-device and professional visual QA outstanding.

12/12 wildlife, 4/4 combined checks pass against actual source b4ea2fac09ca1d5778c181297579b81d9dd869fd and previous documented other source pins. 32 review-only, 76 missing, zero invalid candidate records; 795 wildlife/196 economy/812 union blockers, prefix 0. Exact combined digest 3bfc2a466251bb12dcdc6f43bda931d8ffaa238c2ec7c633673ee9dc245b4fcd. No live model promoted.
