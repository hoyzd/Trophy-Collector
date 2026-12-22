# Local model and material manifest

All eleven source assets below are [Poly Haven assets](https://polyhaven.com/license) released under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Modification, embedding and redistribution are permitted, including commercial use. Credits are voluntary. The files here are game derivatives, not catalog thumbnails. The separate [whitetail license and credits](../../dev/buck/README.md) still apply.

| Local file | Source | Creator | Game derivative |
|---|---|---|---|
| sky.webp | [Kloofendal 38d Partly Cloudy Pure Sky](https://polyhaven.com/a/kloofendal_38d_partly_cloudy_puresky) | Greg Zaal and Jarod Guest | Tonemapped panorama, upper hemisphere cropped at 2048 × 528 |
| straw.webp | [Withered Grass](https://polyhaven.com/a/withered_grass) | Charlotte Baglioni | Diffuse map reduced from 1K to 448 px |
| grass.glb | [Grass Medium 01](https://polyhaven.com/a/grass_medium_01) | Rob Tuytel and Rico Cilliers | Tiny B clump, 16 triangles |
| shrub.glb | [Shrub 01](https://polyhaven.com/a/shrub_01) | Rico Cilliers | Single plant, 415 triangles |
| fern.glb | [Fern 02](https://polyhaven.com/a/fern_02) | Rob Tuytel and Rico Cilliers | Single plant, 376 triangles |
| stone.glb | [Rock 07](https://polyhaven.com/a/rock_07) | Jenelle van Heerden | Creek bank, 361 triangles |
| stump.glb | [Tree Stump 01](https://polyhaven.com/a/tree_stump_01) | Rob Tuytel | 812 triangles |
| timber.glb | [Dead Tree Trunk](https://polyhaven.com/a/dead_tree_trunk) | Rob Tuytel | 914 triangles |
| tree.webp | [Tree Small 02](https://polyhaven.com/a/tree_small_02) | Rico Cilliers | Orthographic render from the textured glTF, 512² alpha card for fixed observation sites |
| litter.jpg | [Forest Floor](https://polyhaven.com/a/forest_floor) | eye-candy.xyz | 512² grayscale diffuse used to shade the existing ground paint |
| rifle.glb | [Bolt Action Rifle 7.62](https://polyhaven.com/a/bolt_action_rifle_7_62) | Mateusz Sadek | 11,223 triangles, named scope, wrap, bolt halves and trigger, loose round removed |

Source files came from the tonemapped JPG, 1K glTF and texture entries at
`https://api.polyhaven.com/files/{id}`. Download checks used the publisher's
MD5 values for transport integrity. ImageMagick combined vegetation opacity
and color, resized foliage and rock maps to 256 px and wood and rifle maps
to 512 px, and stripped metadata. gltfpack simplified the selected meshes
with unquantized output and embedded textures. No external decoder, network
API, third-party hosting or build tool is required at play time.

## Adding art

Search licensed libraries before building any complex model, including
animals, optics, equipment, foliage, terrain props and structures. Record the
source, author, permission for redistribution and changes here. Keep existing
art as a fallback. Prefer local GLBs and reuse the existing Three.js loader.
Treat cached templates as immutable. Clone before attaching to a scene and
use skeleton-aware cloning for rigs. Only single textured static meshes
belong in the unit-box scenery batches. Register optional files in sw.js,
bump its cache version and check offline play with test/assets.py.

### Phase 5 rifle revision

The original Poly Haven mesh and optic are shared across all five visual
profiles. The author's CC0 license above also covers the three additional
1K JPG maps (arm, accesories_arm and nor_gl). Verified against the source
manifest, resized to 512 px and embedded the roughness/metallic channels
and receiver normal map. Repacked with gltfpack using -kn to retain node
names for the animation pivots. The existing game suppressor shape remains
a separate attachment. No new runtime dependency or external requests.

## Timber Repeater · collectible

`repeater.glb` is adapted from [Repeater Rifle](https://sketchfab.com/3d-models/repeater-rifle-cbd4a49077c24a24bc396e2edfcaee78)
by [iedalton](https://sketchfab.com/iedalton), licensed under
[Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/).
The Sketchfab CC Attribution listing and embedded original license agree.
The original attribution and source remain in the GLB. The CC BY terms
apply to this model. The artist does not endorse Trophy Collector.
[Objaverse source copy](https://huggingface.co/datasets/allenai/objaverse/resolve/main/glbs/000-035/cbd4a49077c24a24bc396e2edfcaee78.glb).
Repack with `node dev/repeater.mjs /path/to/source.glb`. The script checks
the pinned file, separates the lever, strips tangents, narrows indices
and reduces the texture maps to 512/256 px with ImageMagick. The game
rescales, pivots and animates the model, mounts the CC0 optic credited
above, and optionally applies a suppressor and the Frost Birch finish.
11,322 triangles, three materials, four draw groups before the optic.

## Regional wildlife

[Hippopotamus](https://sketchfab.com/3d-models/hippopotamus-e3244268216244808d2603d23ef37310)
by [Mateus Schwaab (Mehrus)](https://sketchfab.com/Mehrus),
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
The Sketchfab download record and embedded attribution agree. Source GLB
obtained via the Objaverse mirror. The game derivative `hippo.glb` keeps
this license. Removed the 512 fixed lower canine faces from the index
buffer. The jaw now carries the two measured tusks. The original rig,
maps and five clips are retained, with individual proportions, material
changes and animation blending applied in the game. No endorsement implied.

[Animated Rhinoceros Walking Animal Loop](https://sketchfab.com/3d-models/animated-rhinoceros-walking-animal-loop-32abc12d4fe44bd0b116b294194d9615)
by [LasquetiSpice](https://sketchfab.com/LasquetiSpice),
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
Retrieved via Objaverse. The Sketchfab license and GLB credits agree.
`rhino.glb` retains this license. Converted specular/glossiness to a
metallic-roughness material, discarded the gloss map and redundant UV
semantics, transcoded the remaining maps to 1024px JPEG, and packed indices
as 16-bit. In-game changes include genetic horn shaping, skin and eye
shading, individual proportions, idle pose and motion blending.
No endorsement implied.

The shipped rhino was reduced from 32,418 to 14,500 triangles using
[meshoptimizer](https://github.com/zeux/meshoptimizer) 0.24.0 offline
with the eye and horn vertices locked. No optimizer code ships in the game.

### African elephant

[ELEPHANT](https://sketchfab.com/3d-models/elephant-93c389f9be37411c9ae4e97ef08bbeee)
by [onderonvermez](https://sketchfab.com/onderonvermez), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
The Sketchfab listing and embedded Objaverse GLB attribution agree. The
adapted `elephant.glb` retains this license. No endorsement implied.
Reduced the skin from 37,626 to 9,999 triangles with meshoptimizer 0.24.0
offline, preserving the eyes and trunk tip. Retained the skin texture, joined
the eye meshes, removed the author's static tusks and packed 16-bit indices.
The 25-joint skeleton, weights, locomotion, skin shading and individual
measured ivory are Trophy Collector adaptations. The original asset is static.

### Free Hunt specialists

Alder .22 WMR and Bastion .416 reuse Mateusz Sadek’s CC0 Poly Haven
rifle.glb and optic credited above. The two fictional variants use separate
stock stains, wrap settings, hardware finishes, optic scales and motion.
The stock shader uses the source metallic map to keep steel separate from
the wood. Both share the donor action and silhouette. No new model files,
external sounds or license requirements.

### Marsh 12

[sporting.glb](sporting.glb) adapts [Italian Hunting Shotgun](https://sketchfab.com/3d-models/italian-hunting-shotgun-3a0845fd82b94f728b5e330e8bf16d86) by [Icaro Arrigoni](https://sketchfab.com/IcaroArrigoni), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Obtained via [Objaverse](https://huggingface.co/datasets/allenai/objaverse/resolve/main/glbs/000-096/3a0845fd82b94f728b5e330e8bf16d86.glb). Trophy Collector reorients the mesh, merges fixed parts, separates the animated action, repacks indices and reduces three embedded textures. Reproduce with `node dev/sporting.mjs path/to/original.glb`. The script verifies the original SHA-256. Creator and license metadata remain embedded.

### Plains zebra

[zebra.glb](zebra.glb) adapts [Zebra by hendrikReyneke](https://sketchfab.com/3d-models/zebra-60c2a1b0a3004c979fdb1ed1152ac018), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), obtained from [Objaverse](https://huggingface.co/datasets/allenai/objaverse/resolve/main/glbs/000-044/60c2a1b0a3004c979fdb1ed1152ac018.glb). Source listing and embedded license agree. Trophy Collector changes the coordinate frame and scale, adds a 19-joint skeleton, skin weights and procedural animation, adjusts coat materials and compresses textures to 1024 px color and 512 px normals. Rebuild via `python dev/zebra.py original.glb` with ImageMagick. Source digest and landmarks are pinned to this revision. No endorsement implied.

### Serengeti and Kalahari lions

* [lion.glb](lion.glb) adapts [Lion by daniel.jibi](https://sketchfab.com/3d-models/lion-f94d39b60c5846148b63b523c8e85ed4), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [Source GLB](https://huggingface.co/datasets/allenai/objaverse/resolve/main/glbs/000-148/f94d39b60c5846148b63b523c8e85ed4.glb). Used the original static mesh. Neutralized walking pose, converted material, added genetic mane color and size.
* [lioness.glb](lioness.glb) adapts [Lioness by Bromzii](https://sketchfab.com/3d-models/lioness-bf63033eceb548839d7f5b5e4e73a13a), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [Source GLB](https://huggingface.co/datasets/allenai/objaverse/resolve/main/glbs/000-089/bf63033eceb548839d7f5b5e4e73a13a.glb). Combined eyes and teeth, repacked textures and adapted proportions for immature cats.

Both source listings and embedded credits identify the authors and CC Attribution license. Trophy Collector normalized coordinates, simplified geometry, compressed textures and added 19-joint skins, poses and gameplay motion. No endorsement implied. To reproduce, run `python -B dev/lion.py original-male.glb` and `python -B dev/lioness.py original-female.glb` from the repo with ImageMagick, Node and meshoptimizer 0.24.0 (MIT, build tool only) available via NODE_PATH. Both input digests are pinned.

### Kalahari cheetah

[cheetah.glb](cheetah.glb) adapts [Cheetah by hendrikReyneke](https://sketchfab.com/3d-models/cheetah-b36caff5df6148c191629c02e6fe36eb), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), via [Objaverse](https://huggingface.co/datasets/allenai/objaverse/resolve/main/glbs/000-061/b36caff5df6148c191629c02e6fe36eb.glb). Both listing and embedded credits indicate CC Attribution. Trophy Collector reposed the limbs and tail, rigged 19 joints, packed texture maps, adjusted the material and added genetic variations and animation. Rebuild with ImageMagick and `python -B dev/cheetah.py original.glb`. Source digest pinned. No endorsement implied.

### Warthog

[warthog.glb](warthog.glb) adapts [Warthog by hendrikReyneke](https://sketchfab.com/3d-models/warthog-77208f9196744bee8c2326ff3217c55c), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), via [Objaverse](https://huggingface.co/datasets/allenai/objaverse/resolve/main/glbs/000-111/77208f9196744bee8c2326ff3217c55c.glb). Listing and embedded license checked. Trophy Collector straightened the skull, removed fixed upper tusks, rigged 19 joints, reduced maps and added measured tusks, coat variations and animation. Rebuild with ImageMagick and `python -B dev/warthog.py original.glb`. Input digest pinned. No endorsement implied.

### Wildebeest

[wildebeest.glb](wildebeest.glb) adapts [Wildebeest by hendrikReyneke](https://sketchfab.com/3d-models/wildebeest-f01175538f7b4ffe8e2648d772e94c5c), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), via [Objaverse](https://huggingface.co/datasets/allenai/objaverse/resolve/main/glbs/000-107/f01175538f7b4ffe8e2648d772e94c5c.glb). Listing and embedded credit checked. Trophy Collector normalized the head and limb pose, smoothed the shoulder, replaced fixed horns with individually measured ones, compressed maps, weighted 19 bones and animated the animal. Rebuild with ImageMagick and `python -B dev/wildebeest.py original.glb`. Digest pinned. No endorsement implied.

### Okapi candidate revision

`okapi.glb` adapts [Mint's Okapi](https://mint.gg/free-3d-models/okapi), published CC0 1.0. Source digest `b1aee3ce9cb47106ab1f8a7cbfc9ae05eb637ff00ec9ae1ed3e44f3e65fb458b`. Trophy Collector reorients and centers the mesh, adds a 19-joint rig and weights, compresses embedded textures and adapts its coat material and gait. This source retains the donor's small head structures; dedicated sex/age morphs remain a visual-review item. Build with `python dev/okapi.py dev/model-intake/candidates/okapi.glb`. No third-party runtime requests.

### Elk candidate revision

`elk.glb` adapts [Mint's Cow Elk](https://mint.gg/free-3d-models/cow-elk), CC0 1.0. Source SHA-256 `c1118ab11b28760b64535530ecb11fe06afec94a697cbe1e23fcaf16a0cd25c8`. The antlerless body is reoriented, skinned to 19 joints, texture-packed and fitted with the existing individual seasonal measured crown. `python dev/elk.py dev/model-intake/candidates/elk.glb`. The donor is a cow body; male neck and shoulder development need further dedicated morphology review. No remote runtime dependencies.

### Giraffe candidate revision

`giraffe.glb` adapts [Mint's Giraffe](https://mint.gg/free-3d-models/giraffe), CC0 1.0. Source SHA-256 `36e1d03c693e325ea005ef7dec989a66cb6a3be6ac3860ae5abb25ef052765ab`. Reoriented, rigged with 20 joints including two neck segments, compressed textures, flattened donor ossicones and attached individually generated measured ossicones. `python dev/giraffe.py dev/model-intake/candidates/giraffe.glb`. Drinking posture and ossicone seating must pass visual review; no external runtime assets.

### Ostrich

`ostrich.glb` adapts [Mint Ostrich](https://mint.gg/free-3d-models/ostrich) (CC0 1.0), source SHA-256 `35717a309cf7cb9ae4daf352e7a3c1ab4c76335511c19c27f95faf8ed8f25aec`. Adaptation: independent 13-joint biped skeleton, reorientation, embedded texture compression and individual coat variations. The reproducible generator is `python dev/model-intake/batch_rig.py ostrich` when the pinned source is placed at dev/model-intake/candidates/ostrich.glb. Raw source not included in production.

### Moose

`moose.glb` adapts [Mint Cow Moose](https://mint.gg/free-3d-models/cow-moose) under CC0 1.0. Pinned source SHA-256: `3d674a471903ae8bffe0d319b0646677211632e3f82ff0fd62f293438c62c278`. Antlerless donor, 19-joint skeleton and compressed maps; individual antlers are generated and measured in game. Reproduce with `python dev/moose.py dev/model-intake/candidates/moose-cow.glb`. Donor is a cow body: mature bull morphology and trophy geometry remain follow-up art work.


### Leopard revision 2 (integration review)

`leopard-v2.glb` is the original 4,892-triangle, 47-joint [Leopard Animation Run](https://sketchfab.com/3d-models/leopard-animation-run-5a36868106f843d4a24d87334f1550fe) by [GremorySaiyan](https://sketchfab.com/GremorySaiyan), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Embedded GLB credits record the same license, author and source. The immutable donor blob is `51dfe1ecea8fdf42f48f0c6e2f73e18876d9f7e4`. The game changes the neutral stance, blends authored gallop with articulated walking, drinking, resting and collapse, and applies individual genetic proportions and texture pigmentation. No endorsement implied. Legacy trophies without a revision continue to use their original classic body. Release requires final visual approval and field/mobile/offline verification.


### Crocodile revision 2

`crocodile-v2.glb` adapts [Crocodile by renceed](https://sketchfab.com/3d-models/crocodile-a1477140d1b94982bf37de25c76b9ede), ([embedded source reference](https://sketchfab.com/3d-models/a1477140d1b94982bf37de25c76b9ede)), published under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) on the creator's public listing. The listing describes a creature model for a Skyrim mod; original authorship beyond the publisher's grant has not been independently established. Source acquired from the public [Objaverse archive](https://huggingface.co/datasets/allenai/objaverse/resolve/main/glbs/000-047/a1477140d1b94982bf37de25c76b9ede.glb). Adaptations: 19-joint skeleton, skin weights, normalized orientation, genetic frame/coat variations, articulated locomotion and threat display. Immutable rig blob dde5ac5ced4176b6949bd1fcd7fb0093803be827. No endorsement implied. Legacy reports without a body revision retain the classic renderer. Candidate release requires source-provenance and visual approval.

### Original anatomical wildlife revisions

`buffalo-v2.glb` (Buffalo, 27,228 triangles, 19 articulated joints) is newly authored for Trophy Collector, with a continuous anatomical surface, original vertex pigment, and no external donor geometry. Source generator `dev/authoredWildlife.mjs`; immutable asset blob `630ac2453971dec87babad4a6e8ffc0a09990a99`.

`bushpig-v2.glb` (Bushpig, 31,328 triangles, 19 articulated joints) is newly authored for Trophy Collector, with a continuous anatomical surface, original vertex pigment, 280 curved feather or bristle surfaces, and no external donor geometry. Source generator `dev/authoredWildlife.mjs`; immutable asset blob `bd6d210d12a525aa1a94c0f0e3be04befe5ece3d`.

`ostrich-v2.glb` (Ostrich, 45,084 triangles, 14 articulated joints) is newly authored for Trophy Collector, with a continuous anatomical surface, original vertex pigment, 214 curved feather surfaces, and no external donor geometry. Source generator `dev/authoredWildlife.mjs`; immutable asset blob `9e582cf8592ce6023d5a1b74c975f33dfd48b4ce`.

Generated trophies continue to use measured in-game crown paths. Earlier reports and `ostrich-1` remain available. Reproduce the exact three binary assets with `node dev/build-authored-wildlife.mjs --out candidate-review`; the output manifest records byte counts, rig topology and SHA-256. No rejected donor assets are included. These are review candidates until actual field and visual validation passes.

### Phase 7 staged conifer understory

`pine-card-1.webp`, `pine-card-2.webp`, and `pine-card-3.webp` are orthographic alpha-card derivatives of the three separately authored [Pine Sapling Small](https://polyhaven.com/a/pine_sapling_small) source meshes by Rico Cilliers and Rob Tuytel, licensed [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). The offline renderer reproduces each original mesh's foliage silhouette using the publisher's 1K color maps and needle alpha map; original source file paths and MD5 are pinned in `dev/scenery-intake/pine_cards.py`. The reproducible C++ rasterizer and per-asset SHA-256/dimensions are under `dev/scenery-intake`. These depict juvenile pine silhouettes, not mature conifers. Use only as small source-derived midground and understory trees; retain a solid collision trunk and deterministic geometry fallback. No external requests or third-party software are required in the game. Not a released region.

The staged source-needle mature pine assets `mature-pine-1.webp` and `mature-pine-2.webp` use original adult crown/trunk/branch structure with needle cluster textures extracted from the already locally rasterized CC0 Pine Sapling Small meshes. They are not enlarged juvenile plants or downloaded publisher example renders (Poly Haven excludes example renders from its CC0 asset grant). Authoring is reproducible in `dev/scenery-intake/mature_cards.py`, using the unchanged high-resolution source report; `pack_woodland_cards.py` creates the two mature cards and three smaller juvenile runtime derivatives, from exact sources, with separate immutable SHA-256 and byte counts in `woodland-card-report.json`. Copyright in new original branch art follows the repository; the underlying source needles remain CC0. At the original mature-pine pass, the five staged cards together were 256,266 bytes, below the unchanged 320 KiB regional budget and 50,950 bytes lower than the earlier three juvenile runtime cards. Physical trunks, obstacles and fallback geometry remain. No live region authorization.

`sabal-palm-card.webp` and `red-mangrove-card.webp` are newly authored original generated vegetation art specific to the Florida native sabal palm and red mangrove (not copied public example renders). The original generated transparent 1774×887 tree sheet is retained outside all game assets at `dev/scenery-intake/sources/coastal-original.png`; `coastal_cards.py` reproducibly removes the visible original pale matte around individual fronds, trims opaque silhouettes, centers physical trunk roots and encodes the runtime derivatives at 245/285px. Exact source and asset SHA-256, dimensions and byte counts are in `coastal-card-report.json`. Original art created for Trophy Collector, no third-party asset or brand. Real 3-D original segmented sabal leaves and multi-branch curved mangrove prop roots remain a fallback/physical mesh; roots have collision/occlusion and images are visual only. At the original coastal pass, both cards added 69,714 bytes and all seven staged tree cards totaled 325,980 bytes below the unchanged 320 KiB mobile scenery ceiling. The raw source PNG is outside src and is not cached or deployed as a game asset. No live registration of these regions.

`bald-cypress-card.webp` and `amazon-kapok-card.webp` are original generated full-tree source art, selected specifically for American swamp cypress and Brazilian tropical hardwood habitat. The raw generated 1536×1024 PNG is preserved outside runtime at `dev/scenery-intake/sources/forest-original.png`, and its SHA-256 and packed bytes are pinned by `forest-card-report.json`. Authored `forest_cards.py` extracts the tree alpha, removes stray neighboring foliage components, then packs each independently without external runtime dependencies. Cypress uses actual separate 3-D root-knee props; kapok has independent actual tapered buttress-root surfaces, both included in collision/occlusion alongside physical trunk. Florida's native sabal texture is not reused for Brazilian palms; Brazil uses the distinct fan-palm fallback pending botanically exact buriti art. Compact reauthoring of earlier source-backed conifer and coastal cards preserves 320 KiB regional transfer cap: nine total textures 318,284 bytes (182,426 pine, 57,660 coastal, 78,198 forest), down from 325,980 despite adding two full new species-specific tree silhouettes. Raw source images remain outside offline game cache. No live region registration.

`cypress-bark.webp` and `kapok-bark.webp` are small original bark texture tiles sampled from each corresponding visible trunk in the preserved original forest source image, then mapped onto actual physical trunk and species-specific root meshes using valid UVs. Added after local actual forest screenshots revealed flat untextured cylinder poles through the canopy art; physical tree objects remain fully visible and collision-tested, but now carry their own appropriate bark surface. Exact source hashes and packed tile bytes are in the same forest report. The original nine-card intermediate pack was 318,284 bytes; including these two opaque bark maps is still within the unchanged 320 KiB cap.
