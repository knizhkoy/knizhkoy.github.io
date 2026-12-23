// Миниатюры страниц для предпросмотра. PDF рисует pdf.js (библиотека Mozilla, та же, что
// показывает PDF в Firefox; ≈ 1,9 МБ, сжатой ≈ 0,6 МБ) — она загружается, только когда человек
// выбрал PDF. Страницы рисуются по одной и только те, что нужно показать; готовые запоминаются.
// Всё — в браузере: файл никуда не отправляется.

const LIB = new URL('../vendor/pdfjs/', import.meta.url);

let libPromise = null;
function lib() {
  if (!libPromise) {
    libPromise = import(new URL('pdf.min.mjs', LIB).href).then((m) => {
      m.GlobalWorkerOptions.workerSrc = new URL('pdf.worker.min.mjs', LIB).href;
      return m;
    });
    libPromise.catch(() => (libPromise = null)); // нет сети — попробуем в другой раз
  }
  return libPromise;
}

const openPdf = (m, bytes) => m.getDocument({
  data: new Uint8Array(bytes.slice(0)), // копия: pdf.js забирает массив себе
  wasmUrl: new URL('wasm/', LIB).href,
  enableXfa: false,
});

/** Страница документа на новом холсте; px — длинная сторона в точках. */
async function drawPage(d, n, px) {
  const page = await d.getPage(n);
  const v = page.getViewport({ scale: 1 });
  const vp = page.getViewport({ scale: px / Math.max(v.width, v.height) });
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(vp.width));
  canvas.height = Math.max(1, Math.round(vp.height));
  await page.render({ canvas, viewport: vp, background: '#ffffff' }).promise;
  page.cleanup();
  return canvas;
}

/** Одна страница PDF крупно, холстом. */
export async function pdfPage(bytes, n, px) {
  const task = openPdf(await lib(), bytes);
  try {
    return await drawPage(await task.promise, n, px);
  } finally {
    task.destroy();
  }
}

/**
 * Миниатюры страниц PDF: get(n, urgent) → Promise<адрес картинки | null>.
 * urgent = false — заранее (следующий лист): такие рисуются после срочных.
 * size — длинная сторона миниатюры в точках экрана.
 */
export function pdfThumbs(bytes, { size = 380 } = {}) {
  const px = Math.round(size * Math.min(2, globalThis.devicePixelRatio || 1));
  let docPromise = null;
  let task = null; // загрузка pdf.js: её destroy() закрывает и документ
  let dead = false;
  const jobs = new Map(); // страница → { promise, resolve, urgent }
  const queue = [];
  const urls = [];
  let busy = false;

  function doc() {
    if (!docPromise) {
      docPromise = lib().then((m) => (task = openPdf(m, bytes)).promise);
      docPromise.catch(() => {});
    }
    return docPromise;
  }

  async function draw(n) {
    const d = await doc();
    if (dead) return null;
    const canvas = await drawPage(d, n, px);
    const blob = await new Promise((ok) => canvas.toBlob(ok, 'image/jpeg', 0.82));
    if (dead || !blob) return null;
    const url = URL.createObjectURL(blob);
    urls.push(url);
    return url;
  }

  function pump() {
    if (busy || dead || !queue.length) return;
    // Сначала срочные (то, что на экране), потом заранее; внутри — по очереди.
    let i = queue.findIndex((j) => j.urgent);
    if (i < 0) i = 0;
    const [job] = queue.splice(i, 1);
    busy = true;
    draw(job.n)
      .catch(() => null)
      .then((url) => {
        job.resolve(url);
        busy = false;
        pump();
      });
  }

  return {
    pages: () => doc().then((d) => d.numPages),
    get(n, urgent = true) {
      let job = jobs.get(n);
      if (!job) {
        let resolve;
        const promise = new Promise((r) => (resolve = r));
        job = { n, promise, resolve, urgent };
        jobs.set(n, job);
        queue.push(job);
        pump();
      } else if (urgent) job.urgent = true;
      return job.promise;
    },
    destroy() {
      dead = true;
      for (const job of queue) job.resolve(null);
      queue.length = 0;
      urls.forEach((u) => URL.revokeObjectURL(u));
      if (docPromise) docPromise.finally(() => task?.destroy()).catch(() => {});
    },
  };
}

/** Фото (книжка из картинок): адреса уже есть. */
export function imageThumbs(images) {
  return {
    get: (n) => Promise.resolve(images[n - 1] ? images[n - 1].url : null),
    destroy() {},
  };
}
