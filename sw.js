/*
 * sw.js: the "service worker". It lets the site open with no internet.
 *
 * The browser runs this file in the background, between the page and the network.
 *  - Site files: try the network first (so you always get the newest version),
 *    and fall back to the saved copy when you're offline.
 *  - Fonts: use the saved copy first (they never change).
 * Python (Pyodide) is not stored here; the browser's normal cache keeps it.
 */
const CACHE = "code-journey-v12";
const FILES = [
  "./", "index.html", "css/style.css", "js/syllabus.js", "js/lessons.js", "js/practice.js", "js/quiz.js", "js/glossary.js", "js/checker.js", "js/markdown.js", "js/app.js",
  "manifest.webmanifest", "icons/icon.svg", "icons/icon-192.png", "icons/apple-touch-icon.png",
];

self.addEventListener("install", (ev) => {
  ev.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (ev) => {
  ev.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", (ev) => {
  const req = ev.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  if (url.origin === location.origin) {
    // Network first, with a 4-second limit, then the saved copy.
    ev.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const res = await Promise.race([
          fetch(req),
          new Promise((_, no) => setTimeout(() => no(new Error("slow")), 4000)),
        ]);
        if (res.ok) cache.put(req, res.clone());
        return res;
      } catch {
        return (await cache.match(req, { ignoreSearch: true })) || (await cache.match("index.html")) || Response.error();
      }
    })());
    return;
  }

  if (url.host === "fonts.googleapis.com" || url.host === "fonts.gstatic.com") {
    ev.respondWith(caches.open(CACHE).then(async (cache) => {
      const hit = await cache.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok || res.type === "opaque") cache.put(req, res.clone());
      return res;
    }));
  }
});
