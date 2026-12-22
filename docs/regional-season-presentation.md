# Staged regional seasonal presentation
The exact existing region IDs consume local season labels from the existing
canonical weather lifecycle, including northern/southern seasonal shifts
and tropical wet/dry classification. This adapter never derives another
calendar, adds new weather rolls, alters wildlife or mutates progression/save
records. Ohio's existing native seasonal surface remains untouched.

Original procedural low surface forms: irregular feather-edged terrain-following
snow patches, leaf litter, dormant straw, small green shoots and seed heads.
They are intentionally cosmetic, not snow depth, mud physics, wildlife cover,
sound evidence or collision. The planner samples the actual existing field
height, water and obstacle footprints deterministically from a stable site
anchor; it never adds terrain height, changes routes/masks, or rerolls resident
identity. Meshes remain low and nonblocking, geometry budgets bounded, one
owned reusable scene group and explicit disposal on scene/site change.

The existing renderer already manages broad seasonal ground tint and weather
light/fog. This module leaves those untouched. Optional
`seasonalVegetationColor(base,style,role)` and
`applySeasonalVegetationColor(material,base,style,role)` accept only explicit
renderer-supplied semantic vegetation roles and the current existing
weather-derived base color, never infer tree species from mesh shape or
opacity and never cumulatively multiply live color. Source foliage materials
are not currently classified/exposed by the shared renderer, so controlled
role color probes are separate from actual field surface imagery; integrate
only after terrain worker provides known role references.

Integration: `regionalSeasonPresenter(scene,world,{id,siteId,anchor})` is created
once for an already authorized physical site with its stable actual observer
anchor. Call apply with the existing authoritative sky on real season/weather
changes. It reuses identical style state, replaces only its own decoration
group when changed and must dispose on site exit. No launch route is wired.
For Ohio this returns an explicit no-op presenter; keep the existing native
Ohio seasonalSurface and sky behavior.

Node checks cover all 20 IDs, actual canonical weather, no false tropical snow,
dry physical geometry, scene cleanup and explicit material role colors.
Chromium separately compares January/July authoritative actual field scenes
(and Reserve autumn), verifies unchanged water/height/collider data, exact
old scene after decoration disposal, original Ohio pixels unchanged, and
new visible geometry. On the actual staged expansion terrain branch use
EXPANSION_SEASON_QA=1 for source-backed real fields. These are software browser
candidate checks, not physical-device tests or visual release approval.
