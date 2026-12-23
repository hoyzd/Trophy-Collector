---
name: gameplay-testing
description: "Reproduce and verify game bugs, progression, controls, harvest, mobile behavior and regression tests; use when evidence or debugging is the deliverable."
---

# gameplay testing

Follow root AGENTS.md and canonical vault first. Use this workflow only for the applicable approved task; load additional references only when necessary. Preserve active branch ownership.

Read relevant vault acceptance criteria and root package.json, inspect existing test scripts. Reproduce on exact affected revision before editing when possible.
- Start with the smallest relevant deterministic test or browser scenario; capture expected versus observed and root cause. Reuse existing fixtures and targeted scripts, not duplicate suites.
- For runtime changes run required npm run build and npm test before release, plus applicable browser tests. Inspect existing Python test invocation and CI rather than guessing flags.
- Test real gameplay interactions, relevant old saves, reload/offline and touch viewport cases. Capture actual screenshots for visual changes; avoid huge logs, repeated unchanged failures and test-count vanity.
- Record commands, exact SHA, pass/fail/skip and blockers. Never equate emulation with physical-device verification or report unexecuted tests as passed.
