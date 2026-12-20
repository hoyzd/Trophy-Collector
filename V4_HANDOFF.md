# V4 continuation · December 20, 2026

Read [V4_MASTER_ROADMAP.md](V4_MASTER_ROADMAP.md). Check git status, fetch and inspect commits before editing. Check for concurrent work. Use expansion-v2 only for development. A separate assistant has v4-foundation, never overwrite its commits. V4 release authority applies during the user's specified Dec 20–21 run only.

- Development cc600b1 follows e1c006e, which synchronizes the identical local d005150 and GitHub 5931c9f release trees. Reconciled 17a47b4 with e606d4f at 640cea5, verified identical tree despite 34/2 history divergence. Documentation-only commits follow code checkpoints.
- **Verified in production** main 0170eb5, build 4.c85cb70b5ca1, [Publish game 50639007091](https://github.com/hoyzd/Trophy-Collector/actions/runs/50639007091). Live Chromium test/verify_release.py matched sw.js and all 122 staged payloads against the release, then reopened offline through the eight-region directory and Ohio setup. Previous recovery e606d4f.
- 7ac0d4e keeps classic trophies in a separate detail panel, never a regional plaque. All 11 hunts per African chapter are in the hunting series. src/board.js, src/app.js, src/regionalHub.js, test/story.test.js, test/regional-hub.test.js and test/mobile.py. No migration, new animal assets or license changes. See docs/wildlife/REVIEW.md for limits.

## V4 deployment and UI
Phases 1 and 2 tested locally. Build 4.c85cb70b5ca1. npm run build writes the inventory in sw.js and src/build.js after any runtime edit. npm test blocks stale manifests. The worker checks each payload before activation, reuses byte-identical cached art and isolates fetches by release. This includes all rigs, about 21 MiB for a cold installation. Settings can check and apply with one visible game window, otherwise close all game windows. Legacy v2 has no Apply button. Reopen online, let the new worker finish, then close every game tab and standalone instance and reopen. Never clear site storage.

31 Node files passed. Chromium test/updates.py staged a legacy e606d4f update, closed v2, relaunched offline, rejected a stale HTTP 200, protected two windows, applied a later build and restored an unchanged seeded Ohio save. test/mobile.py used camera assistance with actual rendered shots, v1 migration, equipment, touch controls, King of Embers and offline reload. test/regional_hub.py verified all eight preparations, Continue, gate and below-spec launch. Reviewed landscape captures at 568×320 and 844×390. No device or Safari results. Compact panels scroll. No change to the save schema.

Current focus Phase 3, no campaign conversion live. Next three tasks
1. Review and reuse the isolated progression work from v4-foundation (8244427 or later). Avoid its duplicate board and stale worker changes.
2. Exercise exact legacy equivalence, out-of-order awards and advancement across region boundaries. Keep the two existing wallets and saved permits.
3. Implement real field objectives and the opening Ohio chapter. Keep incomplete conversion work off production. Use npm run build before npm test and python test/verify_release.py https://hoyzd.github.io/Trophy-Collector/ after any release.
