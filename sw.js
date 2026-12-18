const cacheName = "trophy-v2-wildlife5";
const files = [
  "./",
  "index.html",
  "style.css",
  "vendor/title.woff2",
  "vendor/three.module.min.js",
  "src/game.js",
  "src/dna.js",
  "src/records.js",
  "src/examine.js",
  "src/impact.js",
  "src/motion.js",
  "src/tracks.js",
  "src/sheds.js",
  "src/population.js",
  "src/profiles.js",
  "src/anatomy.js",
  "src/trophy.js",
  "src/bone.js",
  "src/studio.js",
  "src/reserve.js",
  "src/genetics.js",
  "src/free.js",
  "src/supplies.js",
  "src/inventory.js",
  "src/progression.js",
  "src/models.js",
  "src/world.js",
  "src/audio.js",
  "src/hunt.js",
  "src/app.js",
  "src/icons.js",
  "savanna.jpg",
  "kudu.svg",
  "manifest.webmanifest",
  "icon.png",
  "small.png",
];
self.addEventListener("install", (event) =>
  // Revalidate assets so the previous HTTP cache cannot seed a new offline build.
  event.waitUntil(
    caches.open(cacheName).then((cache) =>
      cache.addAll(files.map((file) => new Request(file, { cache: "reload" }))),
    ),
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
self.addEventListener("fetch", (event) => {
  if (event.request.method === "GET")
    event.respondWith(
      caches
        .match(event.request)
        .then((response) => response || fetch(event.request)),
    );
});
