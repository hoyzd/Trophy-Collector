---
name: deployment
description: "Prepare, validate and publish an authorized game release; use for merge, CI, cache or GitHub Pages verification."
---

# deployment

Follow root AGENTS.md and canonical vault first. Use this workflow only for the applicable approved task; load additional references only when necessary. Preserve active branch ownership.

Read Development-Rules.md, Milestone-Verification.md and Agent-Coordination.md. Inspect actual PR state, release authority, base/head, exact CI checks and concurrent work.
- Never merge unreviewed art, unknown or failed checks, stale branch wholesale, or bypass policies. Confirm required build, npm test, targeted browser and visual evidence on applicable revision.
- Preserve save migrations, offline cache and stable IDs. Use ordinary authorized PR/Pages workflow only; do not force push.
- Verify exact published revision and actual live bytes using existing release scripts and workflow evidence. If unable to deploy, state the blocker and keep candidate separate.
- Record release SHA, checks, deployment and limitations; no claim of physical device or public availability without evidence.
