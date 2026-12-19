
const CACHE_NAME = "vaibhav-enterprises-v1";

const APP_FILES = [
  "/Vaibhav-Enterprises/",
  "/Vaibhav-Enterprises/index.html",
  "/Vaibhav-Enterprises/manifest.json",
  "/Vaibhav-Enterprises/icon-192.png",
  "/Vaibhav-Enterprises/icon-512.png"
];

// Install: App files cache करा
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      for (const file of APP_FILES) {
        try {
          await cache.add(file);
        } catch (error) {
          console.warn("Cache failed:", file, error);
        }
      }
    })
  );

  self.skipWaiting();
});

// Activate: जुन्या App Cache काढा
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name.startsWith("vaibhav-enterprises-") && name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      );
    })
  );

  self.clients.claim();
});

// Fetch: आधी Cache मधून, नंतर Internet मधून
self.addEventListener("fetch", (event) => {
  const request = event.request;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // फक्त आपल्या GitHub Pages App साठी
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      if (cachedResponse) return cachedResponse;

      return fetch(request).then((response) => {
        if (response && response.ok) {
          const responseCopy = response.clone();

          caches.open(CACHE_NAME).then((cache) => {
            cache.put(request, responseCopy);
          });
        }

        return response;
      }).catch(() => {
        if (request.mode === "navigate") {
          return caches.match("/Vaibhav-Enterprises/index.html");
        }

        return new Response("Offline: Internet connection is not available.", {
          status: 503,
          headers: { "Content-Type": "text/plain; charset=utf-8" }
        });
      });
    })
  );
});
