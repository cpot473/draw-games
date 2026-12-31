// Offline support for the launcher and every game: cache every file on install, serve from cache first.
// VERSION holds a hash of the files' contents. tests/offline.test.js fails until it matches (and says
// what to set), so no change ships without a new VERSION; the next online visit then fetches the new files.
// The brain's two big files (models/ and the runtime's .wasm) are not in FILES: engine/brain.js keeps them in
// BRAIN_CACHE the first time a game loads them, and that cache outlives a new VERSION, so an update of the
// app does not download them again. Its name carries a hash of the two files, the same as BRAIN.cache in
// engine/brain.js: tests/offline.test.js says what to set when they change.
const VERSION = "draw-games-b673665e";
const BRAIN_CACHE = "draw-games-brain-95ba4aa0";
// Everything else the app needs (tests/offline.test.js checks the list). An index.html is listed by its
// folder, the URL that the links use.
const FILES = [
  "./", "launcher.js", "manifest.webmanifest", "icon-192.png", "icon-512.png",
  "engine/draw.css", "engine/match.js", "engine/fullscreen.js", "engine/centre.js", "engine/brain.js",
  "engine/paper.js", "engine/game.js",
  "vendor/ort/ort.wasm.min.js", "vendor/ort/ort-wasm-simd-threaded.mjs",
  "games/index.js",
  "games/pokemon/", "games/pokemon/data.js", "games/pokemon/embeddings.js", "games/pokemon/theme.css",
  "games/bluey/", "games/bluey/data.js", "games/bluey/embeddings.js", "games/bluey/theme.css",
  "games/peppa/", "games/peppa/data.js", "games/peppa/embeddings.js", "games/peppa/theme.css",
  "games/pawpatrol/", "games/pawpatrol/data.js", "games/pawpatrol/embeddings.js", "games/pawpatrol/theme.css",
  "games/gabby/", "games/gabby/data.js", "games/gabby/embeddings.js", "games/gabby/theme.css",
  "games/sprunki/", "games/sprunki/data.js", "games/sprunki/embeddings.js", "games/sprunki/theme.css",
  "games/mrmen/", "games/mrmen/data.js", "games/mrmen/embeddings.js", "games/mrmen/theme.css",
  "games/minecraftmobs/", "games/minecraftmobs/data.js", "games/minecraftmobs/embeddings.js", "games/minecraftmobs/theme.css",
  "games/minecraftblocks/", "games/minecraftblocks/data.js", "games/minecraftblocks/embeddings.js", "games/minecraftblocks/theme.css",
  "games/animals/", "games/animals/data.js", "games/animals/embeddings.js", "games/animals/theme.css",
  "games/fruitveg/", "games/fruitveg/data.js", "games/fruitveg/embeddings.js", "games/fruitveg/theme.css",
  "games/mythical/", "games/mythical/data.js", "games/mythical/embeddings.js", "games/mythical/theme.css",
  "games/flags/", "games/flags/data.js", "games/flags/embeddings.js", "games/flags/theme.css",
  "games/landmarks/", "games/landmarks/data.js", "games/landmarks/embeddings.js", "games/landmarks/theme.css",
  "games/instruments/", "games/instruments/data.js", "games/instruments/embeddings.js", "games/instruments/theme.css",
];

self.addEventListener("install", e => {
  // cache: "reload" skips the HTTP cache, so a new VERSION never stores stale copies.
  e.waitUntil(caches.open(VERSION)
    .then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" }))))
    .then(() => self.skipWaiting()));
});

// Delete this app's old caches, but never the brain's. Other caches on the origin
// (other sites under the same github.io address) are left alone.
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== BRAIN_CACHE && k.startsWith("draw-games-")).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request)));
});
