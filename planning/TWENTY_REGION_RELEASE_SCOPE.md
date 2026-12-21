# 20-region release scope — owner revised Dec 21, 2026

**Authoritative target for this update: 20 genuinely playable maps, retaining the eight existing maps and adding twelve distinct new ones.** Owner requests completion today; the deadline is a target, not proof of completion. The 50-region catalog remains unchanged. This supersedes the 18-region scope, retaining its detailed design for the first ten additions.

## Existing runtime IDs and slots
- 0: serengeti
- 1: rift-valley
- 2: okavango
- 3: kalahari
- 4: west-congo
- 5: east-congo
- 6: reserve
- 7: ohio

## Twelve additions (catalog order, not assigned save slots)
| Region ID | Map | Contracts | Required trophy hunts | Physical sites |
|---|---|---:|---:|---:|
| colorado | Colorado | 40 | 5 | 6 |
| florida | Florida | 40 | 5 | 6 |
| brazil | Brazil | 40 | 5 | 6 |
| canada | Canada | 40 | 5 | 6 |
| texas | Texas | 40 | 5 | 6 |
| alaska | Alaska | 40 | 5 | 6 |
| australian-outback | Australian Outback | 40 | 5 | 6 |
| montana | Montana Wilderness | 40 | 5 | 6 |
| siberia | Siberian Taiga | 40 | 5 | 6 |
| louisiana | Louisiana Bayou | 40 | 5 | 6 |
| new-zealand | New Zealand Highlands | 40 | 5 | 6 |
| himalayas | Himalayan Mountains | 40 | 5 | 6 |
| Total | 12 maps | 480 | 60 | 72 |

Reuse the existing draft compiler and authored jobs; do not regenerate duplicate contracts. Keep all eight legacy IDs and slots, preserve save migration and campaign access, and assign new slots only after runtime reconciliation.

## Additional work packages
### New Zealand Highlands
- Guide: Aroha Reid
- Physical sites: Tussock basin; Beech gully; Alpine tarn; Scree slope; River terrace; Fern saddle.
- Wildlife: Red deer, Himalayan tahr, Chamois, Fallow deer, Feral goat, Feral pig, Sika deer, European rabbit, Brushtail possum, Canada goose.
- Story: Aroha charts the high basins and documents a stag that appears in old lodge records.
- Required trophy chain: Fern Palm (Fallow deer; rifle) → Cloud Needle (Chamois; bow) → Golden Mantle (Himalayan tahr; survey) → Stone Hook (Feral goat; falling-block) → Crimson Crown (Red deer; special).
- Distinct map implementation: open tussock basins, beech gullies, fern cover and red stag-focused management; independent terrain from Colorado and Montana.
- Dependencies: species-appropriate rig, anatomy, trophy geometry, locomotion, equipment reachability, actual terrain and six route-safe viewpoints, authored evidence, save/offline/touch checks.

### Himalayan Mountains
- Guide: Pema Dorje
- Physical sites: Juniper slope; Glacial moraine; Rock ledge; Alpine grass; River notch; High saddle.
- Wildlife: Snow leopard, Blue sheep, Wild yak, Himalayan ibex, Musk deer, Himalayan tahr, Tibetan wolf, Himalayan marmot, Himalayan monal, Pika.
- Story: Pema's weather-station route becomes a high-altitude wildlife chronicle.
- Required trophy chain: Blue Stone (Blue sheep; survey) → Juniper Shade (Musk deer; bow) → High Mantle (Himalayan tahr; rifle) → Glacier Ox (Wild yak; special) → Mountain Phantom (Snow leopard; rifle).
- Distinct map implementation: high-altitude glacial moraine, exposed rock ledges, juniper slopes and a weather-station story; independent terrain and wildlife from New Zealand.
- Dependencies: species-appropriate rig, anatomy, trophy geometry, locomotion, equipment reachability, actual terrain and six route-safe viewpoints, authored evidence, save/offline/touch checks.

## Release requirements
Use the existing [first ten work packages](EIGHTEEN_REGION_RELEASE_SCOPE.md) for their detailed region designs. Use `v4TwentyRegionAudit.js` for the new scope and `test-twenty-region-release.mjs` for planning checks. The old audit is historical only. Distinct terrain, encounter routes, wildlife, actual 40+5 gameplay, gear, save integrity, launch locks and device/offline evidence remain mandatory. No placeholders, duplicates, premature unlocks, fake evidence or discarded owner-rejected models. Prioritize shared model and terrain dependencies, then integrate contiguous campaign releases and verify the real build. This commit is a planning and acceptance implementation, not a deployed map update.
