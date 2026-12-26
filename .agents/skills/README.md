# Trophy Collector Codex skills

Owner-approved workflow: Knowledge-Vault/Development-Rules.md#development-20261223-specialized-skills. These project-local skills provide task workflows, not a competing roadmap.

Invoke with the named $skill in a Codex session on a revision containing these files. Codex may select relevant skills automatically; the instructions do not guarantee availability on every ChatGPT surface. Read required main vault baseline first, then the one applicable skill and only the category references needed. Add another skill only when the work genuinely crosses its scope.

- `$wildlife-modeling` — Create or repair species-specific game meshes, fur, anatomy, horns and asset intake; use for visual model defects, not gait or genetics alone.
- `$wildlife-animation` — Fix wildlife gait, skinning deformation, ground contact, alert and death poses or animation integration; use for movement defects.
- `$weapon-development` — Implement or repair in-game weapon models, class mechanics, sights and attachments, armory, purchase and unlock flows.
- `$environment-design` — Build or improve regional terrain, viewpoints, habitat cover, scenery and hunting sightlines; use for map layout and environment art.
- `$genetics` — Implement or validate inherited phenotype, rarity, horns/antlers, age growth, populations and trophy scoring.
- `$gameplay-testing` — Reproduce and verify game bugs, progression, controls, harvest, mobile behavior and regression tests; use when evidence or debugging is the deliverable.
- `$graphics-optimization` — Profile and improve game rendering, memory, frame time, asset size or mobile performance without lowering approved visual quality.
- `$deployment` — Prepare, validate and publish an authorized game release; use for merge, CI, cache or GitHub Pages verification.
- `$vault-management` — Record approved or proposed project decisions, resolve roadmap conflicts and log verified checkpoints in the canonical Knowledge Vault.

## Efficiency
Use the simplest adequate model/reasoning setting available. Batch related changes into one tested checkpoint, not arbitrary commit quotas. Reuse existing source and tests, inspect narrow diffs/logs, stop repeating identical blocked calls. If a needed tool is unavailable, use existing local tools or report the blocker. Optional Context7 for version-specific docs, Superpowers for difficult debugging or TDD, Magnific for reference/asset generation only if free allowance and rights verified. No paid dependencies or new schedules. GitHub remains source of truth.

## Evaluation
Use the following representative prompts on the same starting revision with and without the skills. Measure completed accepted deliverables, failed or duplicate actions, test evidence, elapsed time and usage if the interface reports it. Do not infer usage savings from shorter instructions. Explicitly invoke the skill first, then test auto-selection; unrelated tasks should not activate it. Never use evaluation as authorization to modify production.

- wildlife-modeling: Improve pronghorn facial mesh without overwriting the active donor.
- wildlife-animation: Fix the deer hoof sliding during a walk cycle.
- weapon-development: Repair compound bow sight alignment and verify equip persistence.
- environment-design: Add natural cover to a narrow approved Colorado viewpoint.
- genetics: Check seeded rarity distribution and score consistency.
- gameplay-testing: Reproduce a save migration regression and test the fix.
- graphics-optimization: Profile frame time in a dense herd without lowering fidelity.
- deployment: Verify whether an approved exact-head build is published.
- vault-management: Record an owner-approved idea and link it to the proper category.

Official references: https://developers.openai.com/plugins/build/skills and https://developers.openai.com/blog/rethinking-skills-and-prompts-for-gpt-6-astra
