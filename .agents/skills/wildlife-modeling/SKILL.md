---
name: wildlife-modeling
description: "Create or repair species-specific game meshes, fur, anatomy, horns and asset intake; use for visual model defects, not gait or genetics alone."
---

# wildlife modeling

Follow root AGENTS.md and canonical vault first. Use this workflow only for the applicable approved task; load additional references only when necessary. Preserve active branch ownership.

Read Animals/Behavior-and-Quality.md and the relevant Known-Bugs entry in canonical vault. Identify exact active donor/asset revision and model owner; do not revive rejected prototypes.
- Establish source license, origin and redistribution rights before downloading; free only, no unrelated stand-in. Prefer improving a viable rig or licensed same-species source over restarting.
- Inspect mesh, UVs, materials, scale, skin weights and attachment landmarks; compare against real species references and docs/whitetail/README.md for fidelity, not anatomy.
- Reuse current pipeline under dev/model-intake and existing runtime asset loader. Work in an isolated review candidate; protect phenotype, scoring, rig and archived identity.
- Render actual game-engine side/front/rear/quarter/face and field views at comparable lighting and scale, including adult male/female/juvenile and coats. Reject visibly inferior candidates even if numeric checks pass.
- Run targeted existing asset/model tests and hand off animation validation only where relevant. Record exact SHA, provenance, actual views and remaining blockers; never register an unreviewed model.
