# Combined Phase 7 staged readiness gate (diagnostic)

One build-only invocation correlates both independently implemented audits over the **same** authored catalog/drafts, canonical model and weapon registry, exact candidate manifests and trusted review inputs. It also validates exact assignment IDs, kind, region and order across all 900 required steps; duplicate IDs, reorders and mismatched scenario digests fail closed.

The combined audit derives the economic trophy profiles and local class availability from the exact runtime registry supplied to wildlife readiness. A separately supplied divergent payout/site/class profile is rejected rather than allowing economic and wildlife checks to describe different encounters. Region-specific class mapping constrains the canonical global economy audit; legacy purchases and existing game wallet pricing remain unchanged. Classes or models not registered for that region cannot be counted through a global wealth shortcut. No new economy, wildlife registry, route or progression system is constructed.

The scenario digest is SHA-256 over deterministic canonical input serialized data and explicitly supplied, externally verified source pins. It identifies a reproducible build audit. The digest is not server-side proof of authenticity, and supplying a Git hash is not proof the source was fetched. Pin and compare actual source independently.

## Exact actual-source snapshot

- campaign: `400fbffd3f1fe9fbe0e0dd1179f71257a8a5481f`
- legacy: `ba7ddd75981ff35975c4ac18c604107a6fb4ffb4`
- reptile: `1b85a50e436dd1331c60a63d5950cd39ec962131`
- terrain: `9aa5b693f6f62f76b24c933ebcf79d093b65539c`
- Relevant campaign source files matched corresponding exact GitHub blobs, and candidate manifests were read at pinned terrain/reptile heads; legacy authored source blob matched the pinned legacy commit.
- Scenario SHA-256: `970ee23ba8ab7a1380de2b293b7ce14337e2a3b5f5917a26c18eab7a418dd9bf`
- 900 unique assignments; 815 distinct target-model/site/economy blocked (overlap between 204 economy and 795 wildlife/site blockers).
- Economically witnessed prefix: 8 assignments. Diagnostic region prefix: 0 of 20; **zero of 12 new regions are eligible to claim completed diagnostics**. First blocked region Ohio, first target assignment `ohio.copper-king` (unbound trophy profile/site, related but unapproved turkey donor).
- A later region with high conditional projected currency or its own local passes cannot become diagnostic-ready after an earlier unresolved region. Both model+habitat coverage and separately explicit exact manual visual approval are required; tests and candidate manifest flags cannot bypass those checks.
- 3/3 combined tests passed on combined exact source and manifestations; independent economy and wildlife test suites remain separate. Tests cover digest mismatch, duplicate/reordered IDs, impossible trophy profile divergence, narrower regional equipment mapping and predecessor gating. Fixtures are not real gameplay or visual approval.

## Integration

Requires the staged economy audit from #88 (head `fa550958b46eda6e797bf1b775aff3628265c0f0` or a verified successor with `modelsByRegion`) and staged wildlife readiness audit from #91. Use `planning/v4Phase7ReleaseReadiness.js` export `runPhase7ReadinessBundle({sourcePins,drafts,catalog,registry,manifests,...})`, with the actual all-20 authored definitions, canonical trusted registry and exact pinned manifests. Recompute when any source, asset review, class availability, site mapping or authored reward/proof changes.

Run `node --test test/v4-phase7-release-readiness.test.mjs` against the combined staging tree. Also run independent economy/wildlife tests. Do not accept missing dependency skips on final combined integration. Unit/coverage tests remain only one part of release acceptance. This diagnostic bundle always returns `releaseAuthorized:false`; it NEVER registers a model, publishes a region, grants progression/ownership/currency, substitutes a model, or replaces actual mobile browser gameplay, exact rendered QA, navigation, save/restore, wildlife persistence, harvest/X-ray and release verification.

Follow-up exact pinned Pronghorn authored candidate scenario: campaign `400fbffd3f1fe9fbe0e0dd1179f71257a8a5481f`, legacy `ba7ddd75981ff35975c4ac18c604107a6fb4ffb4`, terrain `43dc18855f5757ca08bc45179407e3a97c65f426`, reptile `47d6ad9a84370fb5882d88e53b233aa2d8ed2221`. Scenario SHA-256 `3cc9a8470f1f56fc0ddae17a8a13f92381dc9065fc0ce03ff73bcd3851d27cee`. Pronghorn exact review-only candidate recognized, not live. 815 distinct combined blockers remain and diagnostic region prefix remains 0. **3/3 combined tests passed** again, with all five exact manifest inputs including original Pronghorn.

## Staged legacy physical viewpoint evidence

42 exact physical anchor/focus profiles generated from staged `src/v4LegacyViewpoints.js`, source commit `02a42c6953f58cb3d59395b74a1af4032488c12c`, are now optionally ingested with strict stable identity, bounds and duplicate checks. All seven non-Ohio legacy regions retain six unverified campaign site bindings: staged physical labels may not match authored campaign labels and do not prove species-site compatibility or a launched route. No implicit by-index compatibility, no acceptance, no release. **8/8 wildlife and 3/3 combined tests passed** with zero skips against the exact staged inputs. Combined exact scenario digest `9c7ef962a5bd6093c048585baf655a25cffbf6e934607c45ad10eea1686770f1`, 815 union blockers, prefix 0. The combined bundle requires the additional exact legacy viewpoint source pin whenever physical profiles are supplied, and includes these profiles in its digest.

## Multiple exact candidates without duplicate roster progress

Independent original Marmot alternative is pinned at terrain `41f24afbba6c3b05ae45c3c4ce15dfd1d7646009`, source `fd2b0d4198be726f8e78d56c191f5129127b4a43`. Independent in-memory generation reproduced deterministic SHA-256 `0fde54804190bc127525e76ac366dcd824bf346154512edd3586139e326a94be` (17,318 vertices, 32,568 triangles, 19 joints, 1,204,984 bytes). It is an exact alternative for the same Marmot species, no new species or live acceptance. Candidate checksum duplicates for the same exact identity dedupe; the same artifact attached to distinct exact species is excluded and diagnosed. Staged legacy physical anchor/focus coordinates must remain inside actual terrain bounds.

Actual updated combined scenario source pins: campaign `4a101abaa37e4f38efe65358c8068717675eb83a`, terrain above, reptile `47d6ad9a84370fb5882d88e53b233aa2d8ed2221`, legacy `ba7ddd75981ff35975c4ac18c604107a6fb4ffb4`, physical legacy viewpoint `02a42c6953f58cb3d59395b74a1af4032488c12c`. Digest `62e2a95eb6b3c4287c12602a742ab6eb2771d328303a60472717e7dd10aabd17`. 28 review-only incidences (+1), 30 source-only (−1), 795 wildlife/204 economy/815 merged blocked assignments, diagnostic region prefix 0, all 42 physical poses staged only. 9/9 wildlife coverage and 3/3 combined tests passed without skips. No production exposure or manual visual acceptance.
