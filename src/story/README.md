# Regional art

The guide portraits and king, scragg, streak and plow illustrations were generated for this game with OpenAI image generation. The sprites are individual cropped atlas entries packed to WebP. The contour drawing is original SVG. The plates atlas is rendered with the game's existing wildlife geometry and the saved regional profiles in story.js. The White Ghost image retains the attribution in ../buck/CREDITS.md.

The first illustrated encounters used no third-party rigs. The available pxltiger Fox and jbnotjeebe Wild Boar GLBs (CC BY) were inspected locally and rejected for exaggerated or low-detail forms. Neither is distributed. No game extracts were used.

## Canid rig

[Animated Wolf Scene](https://sketchfab.com/3d-models/animated-wolf-scene-5d55506494e5460eaadf04370e07cd5c) by [Roo](https://sketchfab.com/roo3d), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The author listing and embedded GLB metadata both specify attribution and allow commercial reuse. Source GLB via [Objaverse](https://huggingface.co/datasets/allenai/objaverse/resolve/main/glbs/000-063/5d55506494e5460eaadf04370e07cd5c.glb). Run dev/canid.mjs with the source GLB to reproduce canis.glb. Removed alpha fur planes, redundant animations and unused buffers. The game adapts the underlying wolf to a fictional coyote by changing proportions, coat, ears, tail and shoulder markings. Silver Streak uses a smaller version of that same rig with a widened and extended white-tipped brush, tall ears, black legs and silver guard hairs. The asset remains credited to Roo. No endorsement implied.

fence0.webp through fence2.webp are game renders made with dev/contact_sheet.py from this modified CC BY 4.0 rig and the farm's [CC0 scenery](../assets/README.md). The creator credit and license above also apply to these renders.

Scragg and Silver Streak revision 2 and the comparison in
[docs/wildlife/canids.png](../../docs/wildlife/canids.png) adapt that same
Roo model under CC BY 4.0. The new variants change muzzle, ear, cheek,
torso and eye shape, iris shading, fur markings and fox brush. The middle
camera frame was rendered again with the updated coyote. Both generations
retain the same triangle numbering for saved coat contacts.
