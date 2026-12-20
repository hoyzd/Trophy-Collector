# V4 continuation · December 20, 2026

Read [V4_MASTER_ROADMAP.md](V4_MASTER_ROADMAP.md). Check git status, fetch and inspect commits before editing. Check for concurrent work. Use expansion-v2 only for development. A separate assistant has v4-foundation, never overwrite its commits. V4 release authority applies during the user's specified Dec 20–21 run only.

- Development base 640cea5 reconciles 17a47b4 with e606d4f. Verified identical tree before and after merge despite 34/2 history divergence. Use git log -1 for the latest documentation checkpoint.
- Production and last recorded live verification e606d4f, Pages 50583621928, five-case Cervid Reserve. No V4 release yet.
- Phase 1 in progress. Classic history now has a detail panel, never fills a regional plaque. All 11 classic hunts per chapter stay together in the atlas. src/board.js, src/app.js, src/regionalHub.js, test/story.test.js, test/regional-hub.test.js and test/mobile.py. Two targeted Node files passed. No save migration, new assets or license changes.
- Next three tasks are verified offline cache installation and safe update UX, mobile plus release regression tests, then publish and verify live assets. Release blocked pending those checks. Preserve old users' offline ability and all storage. See docs/wildlife/REVIEW.md for model limits. No device testing.

## Candidate after 7ac0d4e

Phases 1 and 2 tested locally. Build 4.c85cb70b5ca1. npm run build writes the inventory in sw.js and src/build.js after any runtime edit. npm test blocks stale manifests. The worker checks each payload before activation, reuses byte-identical cached art and isolates fetches by release. This includes all rigs, about 21 MiB for a cold installation. Settings can check and apply with one visible game window, otherwise close all game windows. Legacy v2 has no Apply button. Reopen online, let the new worker finish, then close every game tab and standalone instance and reopen. Never clear site storage.

31 Node files passed. Chromium test/updates.py staged a legacy e606d4f update, closed v2, relaunched offline, rejected a stale HTTP 200, protected two windows, applied a later build and restored an unchanged seeded Ohio save. test/mobile.py used camera assistance with actual rendered shots, v1 migration, equipment, touch controls, King of Embers and offline reload. test/regional_hub.py verified all eight preparations, Continue, gate and below-spec launch. Reviewed landscape captures at 568×320 and 844×390. No device or Safari results. Compact panels scroll. No change to the save schema.

Ready for Pages pending remote branch check. Next verify production using python test/verify_release.py https://hoyzd.github.io/Trophy-Collector/ at the release checkout, then establish Phase 3's shared contract gates and legacy equivalence tests. Do not publish incomplete region conversions.
