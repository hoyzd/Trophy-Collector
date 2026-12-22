# Phase 7 development ledger — twenty unique regions

Owner directive: December 22, 2026. Scope is Phase 7 only, with authorized normal integration and publication of verified compatible improvements. Phase 6 is developed separately. Do not release incomplete regions.

## Current baseline and reconciliation (Dec 22)
- Main inspected at `2e58cd1d34907d8b3454b99a624feea450894faf`, subsequently advanced to `854598c` per parallel checkout. Recheck exact main before any integration.
- Existing runtime slots 0–7 remain unchanged: serengeti, rift-valley, okavango, kalahari, west-congo, east-congo, reserve, ohio. Campaign order starts Ohio, Cervid Reserve; save slot order is not campaign order.
- Append Colorado, Florida, Brazil, Canada, Texas, Alaska, Australian Outback, Montana Wilderness, Siberian Taiga, Louisiana Bayou, New Zealand Highlands and Himalayan Mountains, in that order, without duplicate IDs.
- `v4/twenty-region-terrain` is a heavily diverged branch (206 ahead and 212 behind main at inspection); contains 480 draft contracts, 60 trophy gates, 72 terrain sites, and staged models. Its review registry deliberately locks unfinished regions. Selectively adapt instead of wholesale merge.
- `roadmap-50-regions` contains the 20-region scope and authored work packages. Earlier 12/18/50 milestones and seven-tier rarity documentation do not override the latest direction and canonical runtime.
- Read V4_MASTER_ROADMAP.md, V4_HANDOFF.md, V4_FOUNDATION_HANDOFF.md on v4-foundation, V4_EXPANSION_ROADMAP.md on roadmap-50-regions. Some status labels are historical: PRs #46, #78, #79 have published; Phase 6 PRs #80–82 are separate work.
- Active independent tracks: campaign/region registration and progression; wildlife, models and terrain. Isolated branches based on current main, no overlapping Phase 6 changes. No new tested or deployed Phase 7 changes claimed yet.
- Acceptance: exact 40+5 per region, 5 sequential 8+1 chapters, real launch gating, accurate individual persistence/genetics, professional licensed models and distinct environments, playable contracts and trophy boards, touch/browser/offline/save checks; no exposure until dependencies and actual visual/gameplay validation pass.
- Next: selectively port and test campaign modules and legacy-safe slots, assess actual runtime dependencies and authored roster/terrain/model candidates, then combine on current main after branch-specific tests. Recheck concurrent commits and regenerate offline manifest for runtime changes. Record exact implementation SHAs and tests here before reporting completion.

## Substantive checkpoints
None recorded yet; this initial coordination ledger is not an implementation checkpoint.
