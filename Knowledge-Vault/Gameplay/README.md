# Gameplay

- Campaign: meaningful contracts, required trophies, optional distinct stories and protected introductions; no penalty for scripted story interruptions, no early trophy bypass.
- Field: bounded lateral movement based on stand/blind/ground setup; natural wildlife routes, sound, wind, scent, pressure, tracking, recovery, seasons and dynamic weather with actual gameplay effects.
- Tags: clearly show which tag is consumed, encourage strategic harvest and advancing time; maintain persistent herds and management incentives.
- Harvest: record actual hits and trajectories, match anatomy to pose, allow rotatable same-animal normal/X-ray view, individual shot replay and measured results. Validate Ohio first and adapt per species.
- Equipment: meaningful optics, zeroing, breath control and class-specific handling; avoid cosmetic-only upgrades described as functional.
- Backlog: trail cameras, family trees, habitat/property improvements, annual reports, records, collection books, trophy hall of fame and age-by-age same-individual rack viewing.

See [X-ray pilot](../../V4_XRAY_PILOT.md), [Ohio evolution](../../OHIO_EVOLUTION.md), and source/test evidence before claiming any system complete.

See [property, ecology and career](Property-and-Career.md) for the detailed approved backlog.

See [detailed playtest and field requirements](Field-Playtest-Requirements.md).

### Phase 4/5 implementation notes · 2026-12-26
The [field replay checkpoint](../Development-Logs/2026-12-26-field-replay.md) covers grazing clearance and joint-based contact replay. New records for elk, moose, okapi, giraffe, elephant, buffalo and bushpig use the actor's animated game torso and its recorded pose. Older reports without that pose retain their previous impact view. The diagrams represent game hit volumes and recorded motion at contact. They cannot establish real anatomical accuracy or an unrecorded exit.

[Contact history](../Development-Logs/2026-12-26-contact-history.md) includes the second ostrich revision and mixed records. Keep the original contact order when an injury predates pose capture. A missing pose must remain identifiable as a normal-model marker.

[River wildlife replay](../Development-Logs/2026-12-26-river-replay.md) extends contact history to crocodile-2 and hippo-1. Save all joints needed to restore the animal, including hidden animation controls. Keep surface-only contacts distinct from recorded internal points.

[Regional ground contact](../Development-Logs/2026-12-26-bank-support.md) covers the seven current visitor terrains. Test against the visible surface when evaluating low postures on uneven banks.

[Phase 5 frame validation](../Development-Logs/2026-12-26-replay-frames.md) measured the remaining rhino and leopard skin transforms in isolation. Preserve moving parent frames when comparing field contacts to archived geometry.
