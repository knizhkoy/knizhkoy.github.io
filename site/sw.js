// Работа без интернета для установленного сайта. Всегда сначала сеть — чтобы после каждой
// выкладки у всех была свежая версия; сохранённая копия — только если сети нет.
// Сохраняется лишь то, что человек уже открывал (ничего лишнего не скачивается заранее).
const CACHE = 'knizhkoy-v1';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() =>
        caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match(new URL('./', self.registration.scope).href)),
      ),
  );
});
