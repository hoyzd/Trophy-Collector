# Phase 4 · Individual foot placement on pool banks

- Bug recorded in 91a0f96. Development d2d4988985ee3e610b819e05a346372d281cc7dc, build 4.13d5a74653ac. Applies to the existing buffalo, bushpig and ostrich second revisions. No asset, save, genetics, reward or terrain changes.
- src/bankStance.js caches neutral contact samples and adjusts the body across the footprint. The existing leg solver bends on the high side. src/authoredWildlife.js checks the animated head against foot support and limits low reach before final whole-skin clearance. Running and injury reduce the stance correction. Existing joint lengths are unchanged.
- test/v4-bank-stance.test.js loads each real mesh without decoding textures, checks the steep approach in both stationary poses and returns to level ground. The largest gap in the drinking buffalo fixture dropped from 0.416 to under 0.018 world units.
- test/low_pose_herds.py ran in 844×390 touch Chromium, eight independent rigs per species, 240 steps per herd. All 120 sampled whole-skin contacts agreed with visible terrain within 0.001. Across 160 planted foot measurements, maximum gaps were 0.01782 buffalo, 0.00303 bushpig and 0.00399 ostrich, rounded up. At least one foot supported each standing and drinking animal. Largest root height change relative to terrain was 0.101 over a 0.1 second step. Reviewed rendered bank poses.
- This controlled workload does not measure live encounter rates, every possible bank, physical phone frame rates or every wildlife rig. Swing and folded resting legs are free to clear terrain. Retain the full surface checks for low poses.

## Candidate checks

- Development passed 139 Node test files at d2d4988, and test/authored-wildlife.py passed separately for each of the three affected species. [#135](https://github.com/hoyzd/Trophy-Collector/pull/135) at 9caf5c1362dca594588ffd58c38c13fdc1734fd3 passed all five GitHub checks, including the regional gameplay suite. The isolated build excluded the unfinished campaign pilot.
- Candidate 4.264800bf8fe2 passed test/low_pose_herds.py, test/field_replay.py with ten two-pose cases plus mixed, legacy and single contacts, test/updates.py including failed staging and multiple windows, and test/ohio.py with a touch harvest, measurement and offline reload.
- Development-only regression 8027276 adds REPLAY_BANK=1 to test/field_replay.py. Both the original ten and the steep-bank trio passed against the candidate. The latter records walking and drinking, checks real skin vertices on offline inspection, repeat recovery rejection and old record handling. The PR does not include this additional test switch.

## Verified in production

[#135](https://github.com/hoyzd/Trophy-Collector/pull/135) merged as fbabe47e53039689ee533c198eec207f32c8ce4c. [Pages](https://github.com/hoyzd/Trophy-Collector/actions/runs/51970849132) and [wildlife review](https://github.com/hoyzd/Trophy-Collector/actions/runs/51970849135) both succeeded on that commit. test/verify_release.py matched the worker and all 191 cached files for build 4.264800bf8fe2, then opened the atlas and Ohio setup offline.

On the public game all 18 rendered frames matched the candidate and development captures byte for byte. test/low_pose_herds.py repeated all 120 full surface and 160 per-foot checks. Median eight-actor grazing animation cost across 20 steps was 11.9 ms for buffalo, 13.6 ms for bushpig and 20.1 ms for ostrich. These are software Chromium batch timings excluding draws, higher than the previous single-run observations of 10.8, 11.85 and 16.5 ms. Profile under matched load before inferring sustained device performance. REPLAY_BANK=1 against the public URL passed all three two-pose offline inspections plus mixed, legacy and single-contact checks. No physical device measurements.
