// Работа без интернета для установленного сайта. Всегда сначала сеть — и с проверкой у сервера
// (cache: 'no-cache'): иначе 10 минут после выкладки новая страница могла бы работать со старыми
// скриптами из памяти браузера. Не изменилось — сервер отвечает коротко «304», это почти бесплатно.
// Сохранённая копия — только если сети нет; сохраняется лишь то, что человек уже открывал.
const CACHE = 'knizhkoy-v143';
// Нейросеть для раскраски из фото, 8 МБ. От выпуска к выпуску она та же, поэтому из сети берём один раз
// и при смене версии сайта не выбрасываем. Поменяются файлы в vendor/onnx — увеличить номер.
const ONNX = 'knizhkoy-onnx-1';

// Лёгкое ядро (страницы, стили, скрипты — без больших библиотек) сохраняем сразу, чтобы без сети
// открывались главная и разделы, даже если человек их ещё не открывал после установки.
// Большие библиотеки (раскладка PDF, шрифты) сохраняются, когда ими впервые воспользовались.
const CORE = [
  './',
  'knizhka-iz-lista/',
  'broshyura/',
  'kniga-iz-tetradey/',
  'kartinka-na-neskolko-listov-a4/',
  'foto-v-pdf/',
  'kalendar-2027/',
  'css/style.css',
  'js/app.js',
  'js/stats.js',
  'js/pwa.js',
  'js/handoff.js',
  'js/home.js',
  'js/pick.js',
  'js/memo.js',
  'js/preview.js',
  'js/fold.js',
  'js/fold-paper.js',
  'js/fold-mini.js',
  'js/fold-booklet.js',
  'js/fold-book.js',
  'js/sheets.js',
  'js/flipbook.js',
  'js/thumbs.js',
  'js/advice.js',
  'js/words.js',
  'js/engine/layouts.js',
  'manifest.webmanifest',
  'fonts/web/unbounded-cyrillic-wght-normal.woff2',
  'fonts/web/unbounded-latin-wght-normal.woff2',
  'fonts/web/onest-cyrillic-wght-normal.woff2',
  'fonts/web/onest-latin-wght-normal.woff2',
  'fonts/web/jetbrains-mono-cyrillic-500-normal.woff2',
  'fonts/web/jetbrains-mono-latin-500-normal.woff2',
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE).then((c) => Promise.all(CORE.map((u) => c.add(new Request(u, { cache: 'no-cache' })).catch(() => {})))),
  );
});
self.addEventListener('activate', (event) =>
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== ONNX).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  ),
);

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (req.url.includes('/vendor/onnx/')) {
    event.respondWith(
      caches.open(ONNX).then(async (c) => {
        const hit = await c.match(req);
        if (hit) return hit;
        const res = await fetch(req);
        if (res.ok) event.waitUntil(c.put(req, res.clone()));
        return res;
      }),
    );
    return;
  }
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
        caches.match(req, { ignoreSearch: true }).then((hit) => hit || (req.mode === 'navigate' ? caches.match(new URL('./', self.registration.scope).href) : Response.error())),
      ),
  );
});
