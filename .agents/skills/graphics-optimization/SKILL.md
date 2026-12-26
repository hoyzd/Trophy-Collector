---
name: graphics-optimization
description: "Profile and improve game rendering, memory, frame time, asset size or mobile performance without lowering approved visual quality."
---

# graphics optimization

Follow root AGENTS.md and canonical vault first. Use this workflow only for the applicable approved task; load additional references only when necessary. Preserve active branch ownership.

Read applicable vault quality requirements and identify actual performance bottleneck on current source.
- Measure a repeatable baseline using existing benchmark scripts (test/benchmark.py, test/rig_benchmark.py or relevant regional benchmark) and inspect how they are invoked. Use same seed, viewport and scene for comparison.
- Profile before optimizing; prioritize geometry/texture budgets, LOD, draw calls, culling, allocation and animation cost based on evidence. Preserve natural group sizes, field appearance and interaction.
- Compare baseline and candidate metrics with actual rendered close/field views; verify no popping, clipping, broken hit/harvest or lost save identity.
- Report measured results, environment and tradeoffs. No unmeasured speed claims, no paid tools, and don't silently reduce fidelity.
