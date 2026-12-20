# V4 foundation handoff

## 2026-12-20 — branch and write access verified
- Created `v4-foundation` from main `e606d4f5efda9b38b01809309841ef1a2fabdd20`.
- Added [cache lifecycle regression tests](https://github.com/hoyzd/Trophy-Collector/commit/862a6387045df8acd85ec8ca1708d64b13338528) in `test/v4-cache-lifecycle.test.js` covering required asset reload, optional artwork failures, required cache failure, and scoped activation cleanup. No runtime or save changes.
- Verified the commit and file by reading them back from GitHub. Node tests and browser/CI execution have not been verified; run `npm test` in a real checkout before treating this as a passing checkpoint.
- Read V3.md, CAMPAIGN_HANDOFF.md and OHIO_EVOLUTION.md introductions. V4_MASTER_ROADMAP.md and V4_HANDOFF.md were absent on the foundation branch at inspection.
- Codex's expansion-v2 already contains src/regionalHub.js; do not reimplement that hub. The foundation branch's board.js still displays the classic legend as a separate view, with its displayed plaque count derived after substituting the classic trophy. Review that count/identity isolation and actual routing, and add an isolated regression fix if not already addressed by Codex. Review the regional hub integration and cache manifests before any later merge.
- No main or expansion-v2 writes, merges or deployment authorized from this branch. Preserve player progress and archived trophy identities.


## 2026-12-20 — classic archive isolation
- Runtime fix [6c60044](https://github.com/hoyzd/Trophy-Collector/commit/6c60044e3f07f3357133c6242adc92ecaffb4109): viewing a classic campaign trophy no longer substitutes it for the regional crown or inflates regional progress. The classic trophy remains in its own archive panel; every regional plaque still routes to its own entry. Unmatched classic species use a neutral archive mark rather than an unrelated animal print.
- Regression tests [2889044](https://github.com/hoyzd/Trophy-Collector/commit/2889044ac36d88dbe08f4cf8ac9c8b46134503c1): five fixture cases (0/5, 4/5, 5/5, absent classic report, unmatched artwork) passed by executing the committed board renderer and assertion bodies in a JS fixture harness with injected dependencies. This is not a full Node/npm, CI, browser, or device test.
- Cache revision [ccef837](https://github.com/hoyzd/Trophy-Collector/commit/ccef837c3a0787f8031495798b249977908ae756) changed only the cache name on this branch to invalidate stale board assets. Reconcile cache version and manifests with Codex when integrating.
- Next: run full npm and browser tests when a checkout is available. Check classic harvest summary, atlas routes and offline restoration in the integrated build. Begin isolated unified progression rules and compatibility fixtures without replacing the regional hub. Do not deploy or merge automatically.


## 2026-12-20 — additional checkpoint 1/50, unified regional gate engine
- [7514e1a](https://github.com/hoyzd/Trophy-Collector/commit/7514e1a14401ab707731d5116485e7b8f6d96369): added pure region definition validation and progression/access evaluation in src/v4RegionalProgression.js. Five gates, eight authored contract IDs per gate and one required trophy each; all 45 requirements must be satisfied before the next region. Unknown IDs, duplicates and wallet balances cannot bypass the gates. Explicit legacy free-hunt access remains separate from V4 campaign completion.
- [cbf5870](https://github.com/hoyzd/Trophy-Collector/commit/cbf58703a6fc6179e5298d325261a80f8a7b04a8): seven Node regression tests. Ran all seven committed assertion bodies in a JS harness using the committed module (7/7 pass); earlier 13 direct fixture checks also passed. Full npm, browser and live tests not run. No new save fields, content placeholders, live route wiring or deployment.
- Read Codex's V4_MASTER_ROADMAP.md and V4_HANDOFF.md at expansion-v2 7ac0d4e; Codex independently fixed classic archive isolation, so avoid merging our duplicate archive change. Main remains e606d4f. User now authorizes integration and deployment of independently validated fixes; earlier no-release language is superseded, not the validation requirements. Never touch expansion-v2.
- Next: add validated additive receipts and award guards with exact contract/trophy IDs, then map authored Ohio contracts and migration fixtures before exposing new progression. Coordinate with Codex's release and integrate only nonduplicative tested changes.
