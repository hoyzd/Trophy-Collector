const cacheName = "trophy-v2-reserve63-v4-foundation13";
const files = [
  "./",
  "index.html",
  "style.css",
  "vendor/title.woff2",
  "vendor/three.module.min.js",
  "src/farm.js","src/v4CameraHistory.js","src/v4Habitat.js","src/v4BreathMeter.js","src/v4SightStyle.js","src/v4AmmoProfiles.js","src/predators.js",
  "src/series.js", "src/specialists.js", "src/shells.js", "src/trials.js",
  "src/story.js","src/board.js","src/episodes.js","src/story/contours.svg",
  "src/wildlife.js","src/lion.js","src/zebra.js","src/hippo.js","src/rhino.js","src/elephant.js",
  "src/rig.js","src/canid.js","src/story/README.md","src/story/fence0.webp","src/story/fence1.webp","src/story/fence2.webp",
  "src/story/guide0.webp","src/story/guide1.webp","src/story/guide2.webp","src/story/guide3.webp",
  "src/story/king.webp","src/story/scragg.webp","src/story/streak.webp","src/story/plow.webp","src/story/plates.webp",
  "src/whiteGhost.js",
  "src/ghost.webp",
  "src/landscape.js",
  "src/ohioTerrain.js",
  "src/property.js",
  "src/ohioWorld.js",
  "src/assets.js",
  "src/firearm.js",
  "src/farm.svg",
  "src/destinations.jpg",
  "src/buck/stride.js",
  "src/buck/coat.js","src/buck/antelope.js",
  "src/buck/model.js","src/buck/fieldRacks.js","src/buck/rackWorker.js",
  "src/buck/guard.js",
  "src/buck/buck.glb",
  "src/buck/field.js",
  "src/buck/CREDITS.md",
  "src/buck/antler.js",
  "src/buck/utils/BufferGeometryUtils.js",
  "src/buck/loaders/GLTFLoader.js",
  "src/game.js",
  "src/dna.js",
  "src/records.js",
  "src/examine.js",
  "src/impact.js",
  "src/motion.js",
  "src/tracks.js",
  "src/v4TrackProof.js",
  "src/v4FieldEvidence.js",
  "src/v4RenderedCrown.js",
  "src/v4Objectives.js",
  "src/v4ShedProof.js",
  "src/v4CameraProof.js",
  "src/sheds.js",
  "src/population.js",
  "src/profiles.js",
  "src/anatomy.js",
  "src/trophy.js",
  "src/bone.js",
  "src/studio.js",
  "src/reserve.js",
  "src/genetics.js",
  "src/v4FieldHandling.js",
  "src/free.js",
  "src/supplies.js",
  "src/v4ArmoryOptics.js",
  "src/v4ArmoryUpgrades.js",
  "src/inventory.js",
  "src/progression.js",
  "src/models.js",
  "src/world.js",
  "src/audio.js",
  "src/hunt.js",
  "src/v4LocalProfile.js",
  "src/app.js",
  "src/icons.js",
  "savanna.jpg",
  "kudu.svg",
  "manifest.webmanifest",
  "icon.png",
  "small.png",
];
const optional = [
  "tree.webp", "sky.webp", "straw.webp", "litter.jpg", "grass.glb", "shrub.glb", "fern.glb",
  "stone.glb", "timber.glb", "stump.glb", "rifle.glb", "repeater.glb", "sporting.glb",
];
self.addEventListener("install", (event) =>
  // Revalidate assets so the previous HTTP cache cannot seed a new offline build.
  event.waitUntil(
    caches.open(cacheName).then(async (cache) => {
      await cache.addAll(files.map((file) => new Request(file, { cache: "reload" })));
      // Missing artwork must never prevent offline play.
      await Promise.allSettled(["src/story/canis.glb",...optional.map(file=>"src/assets/"+file)].map(file =>
        cache.add(new Request(file, {cache:"reload"}))));
    }),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("trophy-") && k !== cacheName)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  ),
);
// Larger regional rigs are fetched on first visit and retained for
// subsequent offline hunts. Never delay installation for these downloads.
const regional = new Set(["src/assets/wildebeest.glb","src/assets/warthog.glb","src/assets/cheetah.glb","src/assets/lion.glb","src/assets/lioness.glb","src/assets/zebra.glb","src/assets/hippo.glb","src/assets/rhino.glb","src/assets/elephant.glb"]
  .map(file=>new URL(file,self.location.href).href));
self.addEventListener("fetch", (event) => {
  if(event.request.method==="GET"&&regional.has(event.request.url)){
    event.respondWith((async()=>{
      const cache=await caches.open(cacheName);
      const found=await cache.match(event.request);
      if(found)return found;
      const response=await fetch(event.request);
      if(response.ok)await cache.put(event.request,response.clone()).catch(()=>{});
      return response;
    })());
    return;
  }
  if (event.request.method === "GET")
    event.respondWith(
      caches
        .match(event.request)
        .then((response) => response || fetch(event.request)),
    );
});
