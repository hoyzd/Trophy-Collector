# Trophy Collector

An offline-capable, first-person safari game for landscape touchscreens. All rendering and simulation run locally. No account, analytics, paid service or build step is required.

## V2 development branch

This [Phase 3 review build](ROADMAP.md) opens at Hunting Camp. Campaign continues the
66 original African missions. Use Contracts to replay a hunt or see continent
progress. Trophy Lodge currently shows the original legend collection and
shot reports. African Free Hunt is playable on this branch. North America is planned for Phase 6.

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

## African Free Hunt

Choose Free Hunt in Hunting Camp. Start with an independent Frontier Scout,
basic binoculars, zero XP and zero credits. Use the shop and armory inside
Free Hunt. Campaign funds, upgrades, supplies and XP never cross modes.
Older saves keep all existing purchases on the campaign side.

Select a region, rifle and optional compatible gear. Each deployment deducts
one unit of each selected bait or scent. Field gear is available at rank one,
Pro at 1,000 Free Hunt XP. Callers work automatically for their species.
Preparation affects encounter odds while coats use an independent seed stream.
A full compatible Pro setup raises the fictional legendary chance per arrival
from 0.05% to 10%. Cameras shorten the normal 14–24 second interval by
two or four seconds. Restarting resets the wait. Wildlife keeps arriving as
the herd clears. Stay in place, scan with 8× and exit through Pause.
The most recent 30 reports appear in preparation. The save retains all
harvests, so export regularly to protect long careers against storage limits.

Run `node test/economy.test.js` for the deterministic equal-species baseline.
Across 26,000 unprepared lung shots the median was 189 CR. At that rate a
caller takes two harvests, a blind three and a stand four. This excludes
misses, consumables and travel time between arrivals. Playtesting is still
needed to evaluate the pace of a real session.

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

The art uses stylized procedural geometry, simple contact shadows and synthetic audio. Regions share scenery components and the missions vary by species, herd size, time, durability, location and legendary modifiers. Free Hunt is stationary. There is no walking or network sync.

## Assets

Original game code, illustrations, procedural textures, models, UI icons and generated sound. Three.js r160 is vendored under MIT (vendor/LICENSE). Barlow Condensed Bold Latin is bundled under the SIL Open Font License (vendor/FONT-LICENSE).

### Phase 2 branch controls

Use 8× or B to inspect an animal under the center of the binoculars. Exit
binoculars before shooting. Survey binoculars add approximate dimensions and
a value estimate assuming a lung shot. Hunts 41, 52 and 63 require a minimum
score. Basic binoculars indicate eligibility. All regular missions offer three
targets. New shot reports retain the seed and physical traits. Legacy reports
remain unchanged. Antlers for North American species depend on Phase 6.
