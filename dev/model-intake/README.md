# Wildlife visual-quality intake

Owner priority: pause further species-specific X-ray expansion while the wildlife art foundation is improved. This branch is not a release.

The shipped models already include individual imported and adapted bodies for zebra, wildebeest, warthog, lion, cheetah, hippo, rhino and elephant; whitetail/mule and eleven antelope species use variants of a shared rig. The remaining nine procedural species are Giraffe, Buffalo, Leopard, Crocodile, Ostrich, Okapi, Bushpig, Elk and Moose. First candidate batch targets eight of those; Bushpig still needs an actual species-appropriate licensed source, not a generic domestic pig.

The sources manifest identifies exact public download URLs and publisher-granted CC0 licenses. The candidate intake workflow acquires, checks and stages files only on its own branch. Published GLB content and file dimensions/triangles need inspection; the label "realistic" is the publisher's description, not our quality approval. Mint models are AI-generated static meshes; tevy moose is published with clips and LODs. No attribution is legally required under CC0, but retain provenance.

Acceptance per species:
- Compare against existing in-game model in consistent side, front, close, and distant views.
- Inspect topology, posture, silhouette, textures and mobile cost; reject anything worse than existing model.
- Rig/retarget and check walk, run, rest, alert and collapse. Remove fixed trophy geometry; retain generated crowns/tusks, genetic morphology, sex, age and coat variants.
- Use a new immutable bodyVersion, retain old saved builders; match actual virtual hit classifier and do not invent anatomy or shot data.
- Local self-contained optimized GLB, no remote runtime assets; regenerate release manifest; verify offline load, browser and saves.
- Only activate after passing species-specific playable validation. This intake does not change any live animal.

Continue after source acquisition with actual asset adaptation and model-by-model releases. Do not mistake downloaded source meshes for completed replacements.
