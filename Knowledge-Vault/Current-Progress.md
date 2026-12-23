# Current progress

Initial vault baseline: main commit 18fe9b505a700cca7d470b5e0d84e01ef107644f, inspected 2026-12-23. This is a documentation snapshot, not a fresh gameplay or deployment audit.

- Existing root V4 roadmap and handoff documents, detailed phase documentation under docs/, and multiple development branches already exist.
- The owner-approved Phase 6 completion threshold is 50 distinct functional weapons. Actual registered, tested, reviewed and deployed counts need reconciliation against current code and evidence; no count asserted here.
- The 50-region long-term roadmap does not mean 50 regions are playable. Verify actual campaign gates and launch routes.
- Reconcile current genetics/rarity, animal model, map, X-ray, and weapon status from the latest commits and test results before reporting completion.
- Historical status labels in root V4 docs may be stale. Do not blindly copy them into a new report.

## Reporting template
| Work item | Status | Branch / commit | Test evidence | Visual / device evidence | Blocker / next step |
| --- | --- | --- | --- | --- | --- |
| Example (not an actual task) | Planned | — | — | — | Confirm scope |

Allowed stages: planned, in progress, implemented, tested, visually reviewed, deployed. List missing evidence explicitly. Do not claim physical iPhone tests from desktop emulation.

## Unity feasibility experiment — 2026-12-23
Owner-approved isolated experiment, not migration. [Source branch](https://github.com/hoyzd/Trophy-Collector/tree/experiment/unity-ohio-proof/experiments/unity-ohio), commit `abbff48893062350b070172d1ea5306f8513104e`: Unity 6000.3.28f1 project skeleton, C# free-roam/touch controller, deterministic 256m terrain scene generator, FPS display, WebGL build method and license-gated CI. [Preflight run](https://github.com/hoyzd/Trophy-Collector/actions/runs/51384026235) started; Unity editor/license not verified. Preflight only tests pure C# movement math and registry availability, not Unity compile or render. Real build blocked until supported legitimate Personal license activation and explicit opt-in; no spend, no live changes, no migration, no physical phone or wildlife quality claim. Preserve other workers and all current assets.
