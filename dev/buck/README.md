# Whitetail study · developer viewer

Adapted from [Little Buck 2.0](https://sketchfab.com/3d-models/little-buck-20-339b8902625e4f458882aeb764ecfb0c)
by [TheCaitasaurus](https://sketchfab.com/thecaitasaurus) under
[Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/).
The artist describes sculpting and painting the deer and warns about
animation topology. The license supplied in the original GLB and the
platform license agree. Attribution and these changes must travel with
the adaptation. No endorsement is implied. This is a general buck study,
with no assertion by the artist that the animal is a whitetail.

The adaptation (`src/buck/buck.glb`, CC BY 4.0) removes the existing rack, welds UV
splits, changes the proportions, refines the contours, converts materials
from specular/gloss to metallic/roughness and adds a 23-joint weighted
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

## Remaining species research

The public Sketchfab search API returned the following leads with the
downloadable, animated and CC Attribution filters, first 24 results per
species name. These are metadata checks, not license clearance or
approval for inclusion. No files from these listings are bundled.
Face and clip counts are platform metadata. Verify individual texture
rights, attribution chains, author provenance and downloaded license
before use. Inspectable GLB with embedded PBR maps and skin weights is
preferred. Blender rig sources can be exported to it. OBJ loses skinning.

| Species | Listing and uploader | Faces | Clips | Open concern |
| --- | --- | ---: | ---: | --- |
| Buffalo | [African Buffalo](https://sketchfab.com/3d-models/none-10430df80e6446f2a77cb0ba93ed5cd1) by kenchoo | 51,792 | 1 | Derivative. Check the Stephengury original and attribution chain. |
| Cheetah | [Cheetah](https://sketchfab.com/3d-models/none-8d3ba32a2ff34acc9b5c590bc06cb561) by planeta-elefante | 2,688 | 18 | Low face count. Verify provenance, markings and shoulder silhouette. |
| Crocodile | [Crocodile](https://sketchfab.com/3d-models/none-172fe452ff70488191ba92779e5f4c31) by planeta-elefante | 4,940 | 4 | Verify provenance and tail chain. |
| Elephant | [African Elephant](https://sketchfab.com/3d-models/none-b960467b14f34cfc84feeb3361a21f54) by jimmyho905 | 4,806 | 20 | Verify trunk rig, tusk separation and texture rights. |
| Elk | [Realistic Animated Elk 3D Model](https://sketchfab.com/3d-models/none-787834f9caa2474d9f1814b807c072d7) by WildMesh 3D | 7,886 | 53 | Creator reports rigging problems on this free version. Rework required. |
| Gazelle | [Gazelle](https://sketchfab.com/3d-models/none-cb987b6bd52f4811b452ca444205ce92) by planeta-elefante | 2,874 | 23 | Check proportions, provenance and horn sockets. |
| Giraffe | [Giraffe](https://sketchfab.com/3d-models/none-522c042aad9f4348a74c2985ec3f99f9) by BlueMesh | 3,932 | 1 | Advertised low-poly Blender model. Check neck weights and spot map. |
| Hippopotamus | [Hippopotamus](https://sketchfab.com/3d-models/none-c5c2aefc123241dfa5a77f8a3a345796) by planeta-elefante | 6,566 | 9 | Check jaw rig, teeth and river poses. |
| Leopard | [Camouflaged-leopard](https://sketchfab.com/3d-models/none-89b59872815b4a3295d6dc5b65d979e8) by eyork4633 | 4,892 | 15 | Check original authorship, coat and rig. |
| Lion | [Lion](https://sketchfab.com/3d-models/none-66be3258e2d64f32af2b73b2ecd47637) by kenchoo | 42,710 | 1 | Derivative. Check the daniel.jibi original and attribution chain. |
| Moose | [Lose the Moose](https://sketchfab.com/3d-models/none-900cafbf2ee3444d823026bd417010f0) by Miguelangelo Rosario | 4,286 | 2 | Stylized animation premise. Verify anatomy before further work. |
| Ostrich | [Ostrich](https://sketchfab.com/3d-models/none-878b929ac77e4af7a5cb068c1a06ee50) by kenchoo | 63,794 | 1 | Derivative. Check the Stephengury original and attribution chain. |
| Rhino | [Rhino Rebuilt](https://sketchfab.com/3d-models/none-5626816de2734e748f68cb0c00151d3b) by kenchoo | 32,418 | 3 | Derivative. Check the AIUM2 original and facial weights. |
| Wildebeest | [Wildebeest Run](https://sketchfab.com/3d-models/none-5598c9d1b1d94d6b9054ef7241cb49a5) by Ash | 3,374 | 1 | Single run. Verify authorship and other required poses. |
| Zebra | [Zebra - Rigged](https://sketchfab.com/3d-models/none-5d6ff2749afc438b9989f91ecb242574) by Noa Seller | 12,306 | 17 | Author describes Blender hand sculpt. Check native stripes and proportions. |

No results under those filters for bongo antelope, bushpig, duiker,
eland, kudu, lechwe, mule deer, okapi, oryx, sitatunga and waterbuck.
Impala, springbok and warthog returned no chosen animated lead in
this pass, including unrelated vehicle matches. Consider static sculpt
plus custom rig, commissioning or obtaining licensed source meshes for
those species. A search miss does not establish that no asset exists.

## Reproduce the study

Serve the repository root per the project README. Open /dev/buck/
or follow the link from /dev/. Each document owns a private instance and
never imports the game bootstrap. Click the view buttons, look or walk,
drag to orbit, pinch or scroll to zoom. The harvest dialog is the actual
inspection UI with an in-memory fixture and no reward. The field preset
uses the reserve scenery and 43° normal lens at 16 m. It does not simulate
a shot or replace the active hunt. The static side view is a relaxed
stance. Walking uses a four-beat cycle with elbow and stifle joints, controlled
carpal and hock flexion, planted hooves and independent ear flicks.
The isolated viewer walks in place. Ohio uses the same rig in motion
with grazing, contact handling and collapse. Runtime files now live in
src/buck. Deployment packaging excludes the development viewer.
A compact surface budget is used for the field and small canvases.
Append &full to request the higher detail level.

The URL accepts view (side, front, rear, quarter, face, rack, field,
harvest), seed, month (0–11), age in years, form and coat. Use clean
to hide study controls, old to reproduce the previous procedural model.
Examples

- /dev/buck/?view=face
- /dev/buck/?view=quarter&coat=Piebald&form=Non-typical
- /dev/buck/?view=front&month=2
- /dev/buck/?view=rack&seed=0123456789abcdef0123456789abcdef

Use python3 test/whitetail.py DIRECTORY with the local server and
Playwright Chromium. The eight main views share seed
ccccccccccccccccccccccccccccccaf at six years old in October. Extra
captures include a forced coat and form, shed season and previous
renderer. Realistic anatomy remains subject to visual review. The
hooves, eyelids, coat edges, joint deformation and tail require more
study, especially under motion. The mesh is a buck study only. No doe
or fawn topology has been approved. No mobile sign-off.

Choose **Traits** to edit the seed, age, calendar month, coat or rack.
Apply loads the chosen specimen. The resulting URL preserves the preset
and these parameters. A forced trait is for inspection only. Select
Inherited to return to the seeded coat and form. The age control drives
the existing growth and trophy curves. Young bucks use the scaled adult
body pending a separate juvenile shape. **Look** and **Walk** blend
between poses. **Pause** freezes the current frame.

Run `python3 test/buck_controls.py DIRECTORY` for touch layout and
interaction checks. Use `--skip-legacy` after the output directory
in test/whitetail.py to retain an existing baseline image.

In high detail, guard.js samples the adapted skinned body and interpolates
its UVs and skin influences for short guard hairs. These use the original
body's material and skeleton. antler.js softens the shading frame at the
branch joins, and varies surface texture and roughness from the burrs to
the polished tips. Velvet skips the hard bone treatment. These runtime
changes are part of the credited adaptation. The full quality study
remains too expensive to enable indiscriminately.
