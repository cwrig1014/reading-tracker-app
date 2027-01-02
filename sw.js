// Keeps the app working without a connection. Change the version (V) whenever any file changes, or phones keep the old copy.
// A phone picks up a new version when the app is opened online, and host.js then shows it.
const V = "7d2f41b6aa",
  FILES = [
    "./",
    "fonts/figtree-400.woff2",
    "fonts/figtree-600.woff2",
    "fonts/figtree-700.woff2",
    "icon-180.png",
    "icon-192.png",
    "icon-512.png",
    "manifest.webmanifest",
    "pixel.woff2",
    "anim.js",
    "art.js",
    "backup.js",
    "battle.css",
    "bronzemoves.js",
    "classgear.js",
    "classmoves.js",
    "closeup.js",
    "cloud.js",
    "ease.css",
    "ease.js",
    "extras.css",
    "field.js",
    "fx.js",
    "gear.js",
    "gearfit.js",
    "gearmenu.js",
    "goldmoves.js",
    "grim.css",
    "guide.css",
    "guide.js",
    "host.css",
    "host.js",
    "import.js",
    "library.css",
    "library.js",
    "light.css",
    "main.css",
    "main.js",
    "medals.js",
    "moves.js",
    "mythicmoves.js",
    "nav.css",
    "pets.js",
    "quotes.js",
    "rpg.css",
    "rpg.js",
    "scan.js",
    "secondmoves.js",
    "settings.js",
    "shell.js",
    "social.css",
    "social.js",
    "sound.js",
    "sources.js",
    "theme.css",
    "timer.css",
    "timer.js",
    "words.css",
    "words.js",
  ];

// A new version: save a copy of every file.
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open("app-" + V)
      .then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" }))))
      .then(() => self.skipWaiting()),
  ),
);

// Then delete the old version's copies.
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((ks) =>
        Promise.all(ks.filter((k) => k.startsWith("app-") && k !== "app-" + V).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  ),
);

// The app's own files come from the saved copy. Covers are saved the first time they're seen. Everything else goes online.
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  if (u.origin === location.origin)
    e.respondWith(
      caches
        .match(e.request, { ignoreSearch: true })
        .then((r) => r || fetch(e.request))
        .catch(() => caches.match("./")),
    );
  else if (u.hostname === "covers.openlibrary.org")
    e.respondWith(
      caches.open("covers").then(async (c) => {
        const hit = await c.match(e.request);
        if (hit) return hit;
        const r = await fetch(e.request);
        if (r.ok || r.type === "opaque") c.put(e.request, r.clone());
        return r;
      }),
    );
});
