# Trophy Collector

An offline-capable, first-person safari game for landscape touchscreens. All rendering and simulation run locally. No account, analytics, paid service or build step is required.

## V2 development branch

Start with the [Ohio Living Wildlife roadmap and current checkpoint](OHIO_EVOLUTION.md)
for the active phase, approval status, audit and test results.

The [wildlife update](WILDLIFE.md) builds on the [expansion](ROADMAP.md).
Campaign retains the original 66 African missions and continent gates.
Free Hunt includes African regions and a separate Cervid Reserve for
whitetail, mule deer, elk and moose. The North American campaign remains
planned. See the [whitetail review set](docs/whitetail/README.md) and
[asset credits](dev/buck/README.md). Ohio uses the approved skinned whitetail
in both Free Hunt and saved inspections. Other locations keep their
previous body renderer. The isolated viewer remains at /dev/buck/.

The Hunting Supply Shop sells a permanent cartridge belt (450 CR after 100 XP)
and automatic quick loaders (35 CR each). The belt shortens reloads by 20%.
Each loader halves the remaining duration and is spent when a reload starts,
even if you leave. Equipment Inventory shows stock and owned rifles.

When no v2 save exists, the game validates and copies the local `trophy.v1`
profile into `trophy.v2`. Settings accepts either export version. Importing
replaces v2 progress after confirmation. The original game reads only v1, so
changes made in the two versions do not synchronize. Export before switching.
Use an isolated browser profile or origin for testing.

## Run

Use a modern WebGL browser. From the checkout run `python3 -m http.server 3000 --bind 127.0.0.1` and visit http://127.0.0.1:3000/. Opening index.html through file:// blocks modules in many browsers.

## Free Hunt

Choose Free Hunt in Hunting Camp. Start with an independent Frontier Scout,
basic binoculars, zero XP and zero credits. Use the shop and armory inside
Free Hunt. Campaign funds, upgrades, supplies and XP never cross modes.
Older saves keep all existing purchases on the campaign side.

### Equipment progression

Campaign and Free Hunt both use this rifle ladder. Each rifle needs the listed
XP and credits. Only credits are spent. Previously owned rifles stay available
at any XP. You can save toward a later rifle without buying every earlier one.

| Tier | Rifle | XP | CR |
| --- | --- | ---: | ---: |
| Starter | Frontier Scout | 0 | Included |
| Intermediate | Savanna Hunter | 400 | 1,500 |
| Advanced | Expedition Magnum | 1,200 | 3,400 |
| Advanced | Phantom Elite | 2,200 | 5,800 |
| Endgame | Congo Sovereign | 3,600 | 10,000 |

The Armory shows the amount still needed for the next rifle, comparisons
with your equipped rifle and the effect of upgrading it. Survey binoculars
cost 250 CR at 100 XP. Free Hunt earns 90 base XP per harvest. In both
modes, Uncommon, Rare, Epic and Legendary animals add 15, 40, 85 and 150 XP
respectively. Cash also depends on size, score, coat and final hit.

### Ohio — Big Buck Farm

Choose **Free Hunt → Ohio · Big Buck Farm**, select a rifle and pick a
numbered marker. **Hunt here** starts the hunt. During play, use **Map**
or **M**, select another marker and tap **Go here**. The open map pauses
the hunt. Travel keeps your magazine, current wildlife clock, herd and
earnings. [See the property and all four views](docs/ohio/README.md).

| Location | What to look for |
| --- | --- |
| Crop field | Long views across stubble toward the barn and silo, especially early and late. |
| Creek bottom | Wooded banks past a shallow crossing. Deer prefer cover in clear midday light. |
| Feeding area | A clearing with corn already out. Watch the feeding stops. |
| Travel corridor | Shorter stops on crossing woodland trails. |

Use the five toggles on each marker. The property supplies this equipment
at no charge. A ground blind lowers the viewpoint and a tree stand raises
it. Select either or neither. Corn piles and feeders attract future visits.
Trail cameras show the nine most recent visits with ID, sex and elapsed
game seconds. Match IDs with the binocular readout. Bought rangefinders
work on the farm. Property items never alter shop stock or reroll genes.

Routes advance with active hunting time. The same deer can visit all four
sites. No real time elapses in storage. Use **Pause → Leave hunt** and
inspect recent harvests in Free Hunt or revisit them in the Trophy Lodge.

### Other regions

Select a region, rifle and optional compatible gear. Each deployment deducts
one unit of each selected bait or scent. Field gear is available at rank one,
Pro at 1,000 Free Hunt XP. Callers work automatically for their species.
Preparation weights species arrivals, selection among existing residents
and the potential of immigrants. The configured 0.05% to 10% Legendary
curve applies to potential under preparation, with age and condition
limiting expression. Each resident retains its DNA. Arrival rates in a
particular herd will vary. Cameras cut the 14–24 second wait by two or
four seconds. Restarting resets the wait. Wildlife keeps arriving as
the herd clears. Stay in place, scan with 8× and exit through Pause.
The most recent 30 reports appear in preparation. The save retains all
harvests, so export regularly to protect long careers against storage limits.

Run `node test/economy.test.js` for the deterministic equal-species baseline.
Across 26,000 simulated unprepared lung rewards the median was 208 CR. At that rate a
caller takes two harvests, a blind three and a stand three. This excludes
misses, consumables and travel time between arrivals. Playtesting is still
needed to evaluate the pace of a real session.

## Watching residents and collecting sheds

Each 30 seconds of active Free Hunt advances discovered herds one month.
Use binoculars to log a sighting in Field notes. The first and two most
recent observations stay with each living resident. Animals mature,
breed, move into depleted groups and age out. Cast antlers remain on
the reserve floor or the originating Ohio plot for up to five game months. Point 8× at a shed and
tap Collect. Match the same animal ID and season across opposite sides.

[See the menu and harvest gallery](docs/phase3/README.md). A successful
campaign hunt opens the highest-scoring animal first. Continue to see
all reports and hunt totals. In Free Hunt, tap **Review** on a receipt
or choose **Pause → Review harvest** to inspect the latest animal during
the hunt. Closing the viewer returns you to play or the pause menu.

Trophy Lodge includes campaign reports, Free Hunt harvests and collected
sheds. Select Inspect 3D or a name, drag to rotate, pinch to zoom and
double-click a detail. Measure focuses individual points. Impact shows
fictional contact paths when recorded. Save PNG exports a clean view.
Old reports retain their original values. Records use available data only.
The score is specific to this game. Neither the score nor the internal
overlay has real-world predictive or certification status.

## Campaign controls

- Start a hunt, rotate to landscape and identify the named animal. Shooting other wildlife ends the hunt. The upper left shows the quota and timer.
- Move the left stick gently for precision or drag the scene toward the direction you want to look. Tap 4× to scope, the gold crosshair to fire and the circular arrow to reload. On desktop use arrow keys or drag, Z, Space, R and Escape. Sensitivity is available in Settings and Pause.
- The center ray hits the nearest visible animal surface. No probability roll or aim correction is applied. The fictional chest zones move with each animal. The final hit modifies the genetic trophy value. Heart awards 120%, lungs 100%, neck and unhorned head 80%, abdomen 50%, other body hits 35% and horned head hits 0%. Each trophy lists its sequence of hits.
- Gunfire scares the herd. A suppressor delays flight or aggression until the second shot. Complete the quota before an escape, attack or timeout. Contracts replay completed missions without advancing progress. Earn credits for five rifles and their upgrades. Accuracy counters legendary sway.
- Settings exports and imports JSON. Progress lives in localStorage on the current browser origin. Back up before clearing website data, moving between the preview and Pages, or switching to the installed app. Offline cache and saves may be evicted by the OS.

## Deploy on GitHub Pages

1. Push the checkout to the main branch of hoyzd/Trophy-Collector with an account allowed to publish workflows. On an empty remote use `git push -u origin main`. If starting from Trophy-Collector.bundle, use `git clone -b main Trophy-Collector.bundle Trophy-Collector`, enter it and run `git remote set-url origin https://github.com/hoyzd/Trophy-Collector.git` first.
2. Under Settings → Pages select GitHub Actions for the deployment source. Enable Actions if disabled. Run **Publish game** manually from Actions if the first push preceded configuration. GitHub Free supports Pages on public repositories.
3. After successful deployment visit https://hoyzd.github.io/Trophy-Collector/ in Safari. Use Share → Add to Home Screen, enable Open as Web App if offered, and launch the icon online once. Landscape orientation and fullscreen APIs vary by iOS version. Rotate manually if needed.
4. All imports, manifest URLs and service worker resources are relative to the project directory. Increment cacheName in sw.js when changing assets and update its files array for new resources. Close all old tabs to activate a new version.

## Structure

| File | Responsibilities |
| --- | --- |
| src/population.js, src/dna.js, src/sheds.js | Regional life cycles, inheritance, cast antlers and observations |
| src/anatomy.js, src/profiles.js, src/trophy.js, src/bone.js | Bodies, measured trophy paths, inspection surfaces |
| src/motion.js, src/impact.js, src/tracks.js | Gait, contact, terrain, effects and collapse |
| src/studio.js, src/examine.js, src/records.js | Orbit viewer, harvest analysis, photography and records |
| src/genetics.js | Seeded traits, visual parameters, rating, valuation and estimates |
| src/free.js, src/supplies.js, src/inventory.js | Habitat matching, encounter tuning, deployment, rewards and purchases |
| src/game.js | Campaign tables, species, stats, economy, achievement rules, save validation and alarm transitions |
| src/app.js, src/icons.js, style.css | Menu navigation, armory, receipts, journal, input settings and saves |
| src/hunt.js | Three.js rendering, animal states, joystick, scope, recoil, raycasting, hit classification, showroom camera |
| src/models.js | Procedural textured meshes and articulated body parts, weapon models |
| src/world.js | Region generation, instanced plants, water, lighting and atmosphere |
| src/audio.js | Synthesized Web Audio effects |
| sw.js, manifest.webmanifest | Offline app shell and installation |
| .github/workflows/pages.yml | Test and publish only runtime files |

## Verification and limits

Run `npm test` on Node 22 or 24. The rules tests simulate all campaign gates and check score, purchase, alarm, sway and save behavior. For a browser smoke test install Python Playwright and Chromium at /usr/bin/chromium, start the local server above and run `python3 test/mobile.py` and `python3 test/free.py`. It uses a temporary profile and seeds a save for the boss check. Real iPhone Safari performance, installation and orientation still need device testing.

For Ohio, run `python3 test/ohio_map.py`, `python3 test/ohio_pose.py`
and `python3 test/ohio.py` against the same local server. Each creates a
disposable Chromium profile. The map and harvest tests write captures
to /tmp/ohio-review or the OHIO_SHOTS directory.

For the Lodge and wildlife lab, run `python3 test/inspection.py` and
`python3 test/whitetail.py`. Open /dev/ for the isolated generator or
run `node dev/survey.mjs` for distributions and a century of simulation.
The Pages artifact omits dev/, docs/ and test/.

The field art uses stylized procedural geometry, simple contact shadows and synthetic audio. Regions share scenery components and the missions vary by species, herd size, time, durability, location and legendary modifiers. Free Hunt is stationary. There is no walking or network sync.

## Assets

See the [Phase 4 manifest](src/assets/README.md) for the CC0 Ohio scenery and Armory sample, sources and optimization details.

The [Ohio model credits](src/buck/CREDITS.md) cover the adaptation of
[Little Buck 2.0](https://sketchfab.com/3d-models/little-buck-20-339b8902625e4f458882aeb764ecfb0c)
by TheCaitasaurus under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
The property illustration, procedural scenery and synthetic sounds are original. Three.js r160 is vendored under MIT (vendor/LICENSE). Barlow Condensed Bold Latin is bundled under the SIL Open Font License (vendor/FONT-LICENSE).

### Phase 2 branch controls

Use 8× or B to inspect an animal under the center of the binoculars. Exit
binoculars before shooting. Survey binoculars add approximate dimensions and
a value estimate assuming a lung shot. Hunts 41, 52 and 63 require a minimum
score. Basic binoculars indicate eligibility. All regular missions offer three
targets. New shot reports retain the seed and physical traits. Legacy reports
remain unchanged. Seasonal racks use the saved genetic and growth parameters.
