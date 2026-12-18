# Whitetail visual review

**Review pending.** Unedited Playwright Chromium captures, 1250 × 880.
The eight primary images show the same six-year-old male in October,
seed `ccccccccccccccccccccccccccccccaf`. The current rack measures 60.3 cm
across, with 10 points, a 73.3 cm longer beam and a game score of 133.
The previous procedural renderer uses the same identity and age with
the earlier rack revision. The base game at c9e50d1 had no whitetail.

The skinned study adapts [Little Buck 2.0](https://sketchfab.com/3d-models/little-buck-20-339b8902625e4f458882aeb764ecfb0c)
by [TheCaitasaurus](https://sketchfab.com/thecaitasaurus),
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
The adaptation reshapes and skins the body, updates materials and
replaces the antlers. See [license and reproduction notes](../../dev/buck/README.md).
The artist identifies the source as a buck. This whitetail interpretation
still needs visual and anatomical review.

The current captures use the 23-joint study, painted coat with skinning,
short guard hairs around the ears, throat, tail and body edges, and
separate procedural antlers. The field preset uses the compact version
without the extra guard hairs. Reproduce the views at /dev/buck/ on a
local server. Use **Traits** to reproduce a seed and **Walk** or **Look**
to examine the rig in motion. The earlier 19-joint set is archived in
commit 02ed0fb.

| Previous procedural study | Skinned proof, three-quarter |
| --- | --- |
| [![Before](before.png)](before.png) | [![Three-quarter](quarter.png)](quarter.png) |

## Side

![Side](side.png)

| Front | Rear |
| --- | --- |
| [![Front](front.png)](front.png) | [![Rear](rear.png)](rear.png) |

## Face

![Face and ear](face.png)

## Antlers

![Burrs, tines and beams](rack.png)

## Field distance

A staged view in the game's Cervid Reserve at 16 m, 43° field of view
and 1.46 m eye height. Uses the normal environment, without the HUD.
The GLB remains isolated from the player-facing hunt.

![Field](field.png)

## Harvest inspection

The existing inspection dialog with the skinned study and an in-memory
fixture. Naming and photo controls use the game's actual viewer.
This example has no simulated impact or reward.

![Harvest](harvest.png)

## Additional variations

| Forced piebald and non-typical form | Same identity after seasonal casting |
| --- | --- |
| [![Piebald](piebald.png)](piebald.png) | [![Cast](shed-season.png)](shed-season.png) |

## Remaining visual work

The eye sockets, muzzle, tail and hooves need further anatomical review.
The main coat is painted with directional shader detail. The extra
edge hairs in high detail use a bounded layer of tapered triangles.
Check ear edges, the throat, the tail and the shoulder under movement.
The walking rig has been checked on a level plane. Uneven surfaces,
running and transitions to downed poses need separate review.
The field foliage is the existing stylized game environment. A normal
hunt still uses the lighter procedural bodies. Future integration requires
approved visuals, retargeted movement and contacts, age and sex variants,
LOD and device profiling. See [progress](../../WILDLIFE.md).
