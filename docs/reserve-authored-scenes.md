# Cervid Reserve physical authored scenes — staged Phase 7

This candidate implements the six exact authored Reserve site labels through an **explicit** site-to-viewpoint mapping. Authored mission indices are independent of Free Hunt viewpoint indices. Every ordinary existing route still constructs its original unchanged world and camera; the authored landmark module is not imported by gameplay. No save field, launch access, resident reroll, evidence witness or payout is issued.

The supplemental original geometry is grounded on the existing Reserve's `world.height`, existing water mask and obstacle footprints. It checks placement, keeps landmarks distinct, contributes physical obstacle footprints and actual ray intersections, and adds a feeder seep that connects to the shared existing water. It returns null if any defining geometry cannot be placed or the supplied measured sightline callback reports no open lane. All generated props are original procedural shapes, no external art/rig/license dependencies. Configuration is deterministic and independent of cover or saved wildlife identity.

| Authored site | Explicit physical scene feature |
| --- | --- |
| Fallen timber | Tapered deadfall logs with branch stubs and ground stumps at the existing default viewpoint (only in authored mode). |
| Hairpin cut | A continuous ground-following winding trail searched across clear dry terrain, edged with rocks. |
| Echo bowl | Rock arc enclosing a clear central natural landing. |
| Willow thicket | Articulated branched trunks and hanging textured-shape leaf clusters, physically solid trunks and line-of-sight cover. |
| High pass | Opposing taller rock outcrops that frame a pass. |
| Meadow spring | A real continuous feeder inlet to the existing pool, with dry-bank sedges/stones and an actual additional wet mask. |

Ordinary Free Hunt never calls this module. `reserveLandmarkScene(scene,world,site,exactAuthoredLabel,{cover,clearSightline})` returns an owned scene layer, composed physical terrain interface, observer pose, semantic feature inventory and cleanup. `reviewed:false` is always returned. The caller-supplied clearSightline callback must exercise the composed actual renderer raycaster, not a save boolean. Later integration must use actual reviewed canonical registry and verify exact current build and launch, real resident site metadata, sighting/tracks/shed/harvest proofs, progression, controls, old saves and return. Reserve authored site material comes from the same canonical roster/contract labels; no new clue identities or fabricated historical site proof.

`auditLegacyAuthoredSites(legacyCampaignCatalog())` is an explicit compatibility audit; it reports all 42 non-Ohio authored mission sites unavailable. The six Reserve candidates and the only two exact generic African default name matches use explicit region/site/label mappings. The other 34 require actual authored terrain/feature geometry, not numeric index or fuzzy-label matches. No candidate is marked reviewed. Sightline and visible landmark QA via the dedicated Chromium workflow is a feature review only, not actual site launch/region readiness.
