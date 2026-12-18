# Whitetail study · experimental, excluded from Pages

Adapted from [Little Buck 2.0](https://sketchfab.com/3d-models/little-buck-20-339b8902625e4f458882aeb764ecfb0c)
by [TheCaitasaurus](https://sketchfab.com/thecaitasaurus) under
[Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/).
The artist describes sculpting and painting the deer and warns about
animation topology. The license supplied in the original GLB and the
platform license agree. Attribution and these changes must travel with
the adaptation. No endorsement is implied. This is a general buck study,
with no assertion by the artist that the animal is a whitetail.

The adaptation (`buck.glb`, CC BY 4.0) removes the existing rack, welds UV
splits, changes the proportions, refines the contours, converts materials
from specular/gloss to metallic/roughness and adds a 19-joint weighted
skeleton and a skull attachment. It retains the artist's UVs, painted
coat, eyes and normal texture. Source and modification credits are also
in asset.extras. To rebuild from the pinned Objaverse copy, from repo root

    curl -fL https://huggingface.co/datasets/allenai/objaverse/resolve/main/glbs/000-066/339b8902625e4f458882aeb764ecfb0c.glb -o /tmp/buck-original.glb
    blender -b -t 3 -noaudio -P dev/buck/rig.py -- /tmp/buck-original.glb

The source digest is checked in rig.py. Use Blender 4.3.2. GLTFLoader and
BufferGeometryUtils are from three@0.160.1 examples/jsm, with import
paths changed to the existing vendored Three.js. See [MIT](../../vendor/LICENSE).

## Candidate review

Searched Sketchfab CC Attribution listings and checked available glTF
files in the Allen Institute Objaverse collection against original
metadata. The [explicit whitetail listing](https://sketchfab.com/3d-models/d8192bb6909042a0b8ba08774358a8f1)
by avatarka lists CC BY, with no animations and an authenticated
download. No source file was available here to verify its topology.
Animated samples included classroom and stylized meshes with insufficient
coat detail. Skull scans cannot supply body topology. No third-party
game extractions used. Only the credited buck and the two MIT loader
modules are included. For remaining species review individually authored
meshes, require rights to redistribute source geometry and textures
to browsers and retain author, license and derivative notices. No vetted
rig library covering all 30 species yet. A commissioned topology and
species-specific motion set remains an option.
