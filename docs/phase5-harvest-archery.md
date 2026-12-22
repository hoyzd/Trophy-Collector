# Phase 5: Harvest, X-ray and archery

Owner-approved scope: internal hitbox overhaul, interactive recorded X-ray and harvest inspection, playable conventional bow (compound bow as first implementation) and crossbow. Keep development isolated from the pending whitetail ragdoll release.

## Internal hitboxes and harvest
- Use one versioned set of fictional game-space organ volumes for the damage classifier and X-ray overlay; add species-specific coverage and bind to animated rigs.
- Preserve existing report revisions and legacy saves. Display recorded contacts and outcomes; do not invent missing paths.
- Separate recorded impact pose from final carcass pose, with optional ragdoll integration once its release is validated.
- Validate rig revision, visual alignment, classifier/overlay agreement, save round-trips and touch controls before rollout.

## Archery
- Compound bow: distinct model, draw/hold/release cycle, aiming presentation and reload/nocking animation.
- Crossbow: distinct model, aiming, reload/cocking cycle and bolt animation.
- Use fictional gameplay projectile curves, equipment progression, sound/alert behavior, ammunition inventory and harvest records. Preserve existing firearm balance and controls.
- Include both in the armory, compatible hunt selection, upgrade UI and recorded harvest/X-ray support.
- Start with Ohio whitetail integration; validate campaign/free-hunt economy separation, touch inputs, cancellation and reload states, save compatibility and browser performance before wider rollout.
- Recurve and other bow styles remain possible follow-on variants, not substitutes for the two requested weapons.

## Release gates
Keep the current ragdoll candidate unchanged. Do not merge stale X-ray branches wholesale. Regenerate the offline release manifest for runtime changes and require full tests, visual review and verified deployment. These are acceptance criteria, not a claim that these mechanics are implemented.
