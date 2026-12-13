// Работа без интернета для установленного сайта. Всегда сначала сеть — и с проверкой у сервера
// (cache: 'no-cache'): иначе 10 минут после выкладки новая страница могла бы работать со старыми
// скриптами из памяти браузера. Не изменилось — сервер отвечает коротко «304», это почти бесплатно.
// Сохранённая копия — только если сети нет; сохраняется лишь то, что человек уже открывал.
const CACHE = 'knizhkoy-v2';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) =>
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  ),
);

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(req, { cache: 'no-cache' })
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
