const cacheName = "trophy-v2-phase1";
const files = [
  "./",
  "index.html",
  "style.css",
  "vendor/title.woff2",
  "vendor/three.module.min.js",
  "src/game.js",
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
  event.waitUntil(caches.open(cacheName).then((c) => c.addAll(files))),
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
