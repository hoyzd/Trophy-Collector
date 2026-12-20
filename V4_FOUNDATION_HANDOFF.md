# V4 foundation handoff

## 2026-12-20 — branch and write access verified
- Created `v4-foundation` from main `e606d4f5efda9b38b01809309841ef1a2fabdd20`.
- Added [cache lifecycle regression tests](https://github.com/hoyzd/Trophy-Collector/commit/862a6387045df8acd85ec8ca1708d64b13338528) in `test/v4-cache-lifecycle.test.js` covering required asset reload, optional artwork failures, required cache failure, and scoped activation cleanup. No runtime or save changes.
- Verified the commit and file by reading them back from GitHub. Node tests and browser/CI execution have not been verified; run `npm test` in a real checkout before treating this as a passing checkpoint.
- Read V3.md, CAMPAIGN_HANDOFF.md and OHIO_EVOLUTION.md introductions. V4_MASTER_ROADMAP.md and V4_HANDOFF.md were absent on the foundation branch at inspection.
- Codex's expansion-v2 already contains src/regionalHub.js; do not reimplement that hub. The foundation branch's board.js still displays the classic legend as a separate view, with its displayed plaque count derived after substituting the classic trophy. Review that count/identity isolation and actual routing, and add an isolated regression fix if not already addressed by Codex. Review the regional hub integration and cache manifests before any later merge.
- No main or expansion-v2 writes, merges or deployment authorized from this branch. Preserve player progress and archived trophy identities.
