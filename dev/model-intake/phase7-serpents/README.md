# Phase 7 authored continuous serpent candidates — staging only

The exact [Burmese python](https://mint.gg/free-3d-models/burmese-python) and [green anaconda](https://mint.gg/free-3d-models/anaconda) CC0 source candidates were individually downloaded and inspected in textured orthographic images. Their deeply coiled static poses/near-overlapping coil surfaces were rejected for continuous locomotion. Source SHA-256 values and reasons are retained in [the intake README](../phase7-nonmammal/README.md). **No source textures or source geometry were used** in these new GLBs: they are original procedurally authored review candidates, with realistic species references and independently measured geometry.

## Actual authored work
- Continuous anatomically tapering loft with different length, body girth, head widths and blunt/rounded profile for two species; ~13,525 vertices, ~26,144 triangles per asset.
- Species-distinct original patterned and scale-relief textures: tan/brown irregular python saddle/side markings vs olive anaconda dark oval and rimmed side spots. Embedded base-color JPEG and generated scale normal map PNG, non-metallic rough surface.
- Separate eyes/iris/pupil/nostril geometry and head/side stripe/jaw markings. Independent axial root and head pitch, 32 additional vertebral chain bones along the body, 2-nearest normalized skin weights; 34 joints total.
- Idle, Slither, Swim and Alert clips; 49 samples each with exact loop endpoints and traveling yaw-wave curvature. No quadruped limbs, no unrelated snake stand-in, no fake movement of coiled statue.
- Actual CPU-skinned textured full-body side/overhead/oblique samples and larger head/midbody detail sheets inspected. Current authored appearance still stylized; head taper/lip line, eye details, surface pattern, body thickness and gait need professional refinements, sex/age/mass and identity/rarity integration, physically grounded movement, actual wildlife field checks and mobile budget/LOD. A numeric pass is not visual acceptance.
- Both structural tests pass for each mesh: anatomical distinctness, expected continuous span, finite outward normals and triangle winding, normalized vertex weights and every weighted joint, exact separate-head hierarchy, normalized loop quaternions. Every one of the 49 frames in each clip passed numerical pose bounds: python worst P99 stretch 1.104, anaconda 1.121, y min 0. No real anatomy/harvest certification or physical-device performance claim.

## Reproduce and review
```sh
python dev/model-intake/phase7-serpents/build_serpents.py /tmp/serpent-review
python dev/model-intake/phase7-serpents/test_serpents.py /tmp/serpent-review
python dev/model-intake/phase7-nonmammal/render_review.py /tmp/serpent-review --serpents
```
Dedicated workflow renders actual game Three.js + existing GLTFLoader WebGL model preview for all eight staged assets at 844x390 and 568x320. This is a direct dev preview; no game region, species entry, hunting permit, campaign, save field, weapon or X-ray is exposed. The local machine has no working Chromium browser binary; browser workflow results must be checked separately and visual review repeated on its exact head.

Candidate bytes and SHA-256 recorded in manifest.json. Keep these out of src and the runtime cache/registry until independently accepted and actual lifecycle integration is verified.
