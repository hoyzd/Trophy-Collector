# Wildlife model reviews

Use the approved [Ohio whitetail](thicket-prince.png) as the floor for new animal work. Review species-specific anatomy and movement, eyes and face, surface detail in optics, and all four sides at gameplay distance. Preserve mature, juvenile and rare phenotypes and each individual's measured trophy. Keep legacy representations for older reports.

| Current scope | Runtime and open work |
| --- | --- |
| Whitetail, White Ghost | [Licensed Little Buck adaptation](../../src/buck/CREDITS.md). Approved visual reference. Ohio and new Cervid Reserve hunts share this body. |
| Mule deer | [Same licensed base, reshaped](switchback.png) with a separate rack and pigment treatment. Review rear markings, ear clearance at extreme spreads and gait on device. |
| Hippo | [Licensed Schwaab rig](../../src/assets/README.md). [Inspection](drumline.png) and [lower tusks](tusk.png). Profile the first encounter on hardware. Drinking, resting and collapse need more individual motion. |
| Coyote and silver-phase red fox | [Canid adaptations](../../src/story/README.md). [New and legacy versions](canids.png). Reviewed the faces and profiles together. The gait still comes from the shared wolf rig. |
| Copper King and The Plow | Illustrated encounter assets. Seek fully rigged, textured Eastern wild turkey and feral hog with fan and jaw control. |
| Elk and moose | Legacy bodies. The inspected elk and available low-poly moose fall below the reference. Preserve measured beams and palmation. |
| Crocodile | Legacy body. Needs jaw, tail and legs that work in both Dead Water encounters. No alligator substitutions. |
| Rhino | [LasquetiSpice adaptation](flint.png) with the original integrated horns reshaped, marked for hit detection and individually inspectable. Needs better idle and faster locomotion. |
| Elephant | [Licensed body](../../src/assets/README.md) with a custom rig and individually measured tusks. [The Delta Queen](delta-queen.png) and [Old Cathedral](old-cathedral.png) appear in Okavango and East Congo. Check trunk clearance on irregular ground, eye detail and full charge on hardware. |
| Lion | [Matched adult and juvenile views](night-watch.png) · [CC BY source models](../../src/assets/README.md). Original static male by daniel.jibi, lioness by Bromzii. Custom skins use the same joint names. Mane growth changes body at .44. Watch this discrete transition in long hunts. |
| Cheetah | [Matched comparison](streak.png) · [CC BY source](../../src/assets/README.md). Reposed paws, weighted tail separately and checked stretching at speed. Review tight turns on hardware. |
| Wildebeest | [Matched comparison](dust-bell.png) · [CC BY source](../../src/assets/README.md). Removed both horn islands. Smoothed the shoulder and tested chest classification on both sides. Review gait and distant black coat contrast on device. |
| Giraffe and leopard | Legacy bodies. Some candidate rigs exist. See below. |
| Gazelle, impala, lechwe, waterbuck and springbok | [Little Buck adaptations](../../src/buck/CREDITS.md) using shared motion and measured horn pairs. [The Acrobat in the Rift Valley](acrobat.png). Further check rear markings, head shape and gait against species references on hardware. |
| Kudu, oryx, bongo and sitatunga | [Matched studio comparison](spirals.png) using the [licensed adaptation](../../src/buck/CREDITS.md). Shared gait and face details need further review. Run `EXTRA_HERD=1 python dev/wildlife_review.py` for this sheet. |
| Eland and duiker | [Matched comparison](forest.png) and [front and rear quarter](forest-angles.png). CC BY 4.0 [Little Buck adaptations](../../src/buck/CREDITS.md). Searches found a detached eland horn set and noncommercial duikers without motion. Shared skin still gives the animals similar lower legs and eyes. |
| Plains zebra | [Matched Free Hunt and Ink River bodies](ink-river.png) from [hendrikReyneke, CC BY 4.0](../../src/assets/README.md). New 19-joint rig, shared leg solver, seeded pigment, forked side stripe on Ink River. Uses a shared stripe layout. Review the gallop and muzzle on steeper terrain. |
| Warthog | [Matched bodies](red-earth.png) · [CC BY source](../../src/assets/README.md). Smaller teeth retained. Both measured tusks replace the static upper ivory. Recheck tail lift and hind stride in long hunts. |
| Buffalo, ostrich, okapi and bushpig | Legacy bodies. No approved replacement yet. |

## Matched in-game previews

Run `ZEBRA_REVIEW=1 REVIEW_OUTPUT=docs/wildlife/ink-river.png python dev/wildlife_review.py` for both zebra profiles. Add `ANGLE_REVIEW=1` with a different output for alternate views. Use `CASE=zebra python test/drumline.py` with and without `SURVEY=1` for protected and dedicated encounters. The saved-trophy test also reopens the plaque offline and checks that no horn segments appear.

![Ten regional champions rendered with their original and current models](comparison.png)

Run `python dev/wildlife_review.py` with a local server on 3092. The script renders each pair in the game studio using the same current champion data, lighting, orbit and score. The camera fits each body. These comparisons illustrate the two renderers using current data. Previously earned trophies keep their recorded scores and original representation.

## Reproducible review

1. Run a local server at the project root. Open [the lab](../../dev/index.html) through that server, for example `/dev/?species=Mule&seed=oak&angle=Side`. Select **Field** and check the loaded revision. A missing asset or a classic fallback must stay visible in the review record.
2. Use **Whitetail reference** to open a separate view with matching seed, controls, angle and lighting. Compare **Classic** with **Field** on the candidate. Save side, front, rear, quarter, facial and trophy views. Verify poses, slope contact, debug joints, actual hit paths, and settled fall. Capture binoculars and harvest in real play too. Never infer approval from triangles or gallery thumbnails.
3. Record the model URL, creator, license and modifications. Confirm both redistribution and adaptation, including underlying materials. Do not accept other games' extracted assets or branded characters. Keep originals outside the production bundle. Include the optimized derivative and required credits.
4. Register a versioned builder in src/wildlife.js. Keep old revisions loadable. Retain the individual seed, measured attachments and local impact transforms. Include the runtime module in the worker and budget the file separately if loaded on demand. Update test/assets.test.js and the reviewed inventory in test/wildlife.test.js.
5. Run npm test. With the local server on port 3092 run test/rigs.py and test/lab_rigs.py with Python and Playwright. The first enumerates the registered field species. Also run the affected campaign, free hunt and offline Lodge tests. Record device, performance and open issues in V3.md.

## Candidate notes for the next asset pass

The [rhino asset conversion](../../src/assets/README.md) is complete. Run `CASE=flint python test/drumline.py` for its regional hunt, or omit CASE for the hippo. `RIG=rhino python test/river_benchmark.py` compares its inspection rendering to the classic version. These scripts require a server at port 3092 or GAME_URL.

The animated elephant with only an idle clip was excluded after an NPC material name raised a provenance question. Other candidates included an Asian elephant and a morph-only walk. The shipped derivative uses the independently credited static African body with separate original tusks. Run `CASE=queen python test/drumline.py`, `CASE=cathedral python test/drumline.py` and `RIG=elephant python test/river_benchmark.py`.

The leopard clips emphasize running. The new wildebeest uses a separate static source. The earlier animated lion candidates were superseded by two licensed static models. The current giraffe candidate is too simple. These files are outside the game. Recheck licenses, provenance, motion coverage and on-device cost before shipping any of them.

### The Plow sourcing follow-up

Searched Sketchfab and the Objaverse mirror for adult boars, including wild hog, feral pig, Sus scrofa, jabalí, sanglier, cinghiale and other regional names. Screened twelve additional thumbnails. The naturalistic polynudj entry is a juvenile with a running pose. The mounted heads and stylized, voxel and low-detail bodies do not suit a 638 lb adult with a distinct tusk and ear notch. No boar file from this search ships. Keep the current illustration while sourcing an adult from a different library. Accept a well-textured static body for rigging if the jaw and feet can be separated cleanly. Check the creator license, mouth, tusks, mane, impact coordinates and preserved legacy records before switching the encounter.

### African antelopes

Checked the Poly Haven model inventory, Vinish free catalog and Paprika3D and 3DAssets.dev sitemaps. The [free impala](https://3dassets.dev/assets/savanna-wildlife-impala-ram-46cb6825) had no skin, textures or animation in the GLB. No external art was added. The licensed ungulate mesh already in the game has a working skeleton, surface maps, eyes and skull attachment. The five variants use the existing genetic scoring paths, retain the original sex rules and share locomotion. They still have some deer-like facial and tail features. Use `CASE=impala python test/drumline.py` or `CASE=gazelle python test/drumline.py` for the two first hunts.

### Ohio canids

Run `python dev/canid_review.py` to compare both saved versions under identical lighting. Use `python test/canid.py` for moving contacts and terrain checks. `python test/canid_hunts.py` uses an isolated browser with prepared campaign prerequisites. It takes both hunts through the fire lock, identification, award, offline reload and inspection. RENDER_SCALE reduces software render resolution independently of the simulated touch viewport. Check motion, sight lines, eyes and brush clearance on physical hardware before declaring parity with the reference.

### Leopard provenance check

Do not ship the [2021 run](https://sketchfab.com/3d-models/leopard-animation-run-5a36868106f843d4a24d87334f1550fe) or the [2019 camouflaged model](https://sketchfab.com/3d-models/camouflaged-leopard-0fe63446f4e9480dae8d79f60525272c) without upstream evidence. Both listings carry CC BY 4.0 metadata. Each has 4,892 triangles, 2,830 unique vertex positions and 1,672 unique UV pairs. 1,662 UVs coincide at four decimals despite different vertex orders and rigs. The earlier mesh is named U3DMesh_CH_NPC_MOB_SLeopard_A01_MI_BYN_0. This suggests shared source artwork. Neither listing identifies who created that underlying mesh or where it originated. No files imported. Screen a different creator for both Sundown and Canopy King.
