// Передача файлов, выбранных на главной, в нужный раздел. Файлы не уходят в интернет:
// они лежат в хранилище этого браузера (IndexedDB) до открытия раздела — и удаляются,
// как только любая страница-инструмент их прочитала. Открываются только в том разделе,
// куда их отправили, и только в первые 2 минуты (закрыли вкладку на полпути — файл не всплывёт потом).

const DB = 'knizhkoy';
const STORE = 'handoff';
const KEY = 'files';
const TTL = 2 * 60 * 1000;

function openDb() {
  return new Promise((ok, fail) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => ok(req.result);
    req.onerror = () => fail(req.error);
  });
}

function run(db, mode, fn) {
  return new Promise((ok, fail) => {
    const tx = db.transaction(STORE, mode);
    const result = fn(tx.objectStore(STORE));
    tx.oncomplete = () => ok(result && 'result' in result ? result.result : undefined);
    tx.onerror = () => fail(tx.error);
    tx.onabort = () => fail(tx.error);
  });
}

/** Положить файлы для раздела to (путь страницы, например /broshyura/). false — хранилище недоступно. */
export async function putFiles(files, to) {
  try {
    const db = await openDb();
    const items = await Promise.all(
      [...files].map(async (f) => ({ name: f.name, type: f.type, bytes: await f.arrayBuffer() })),
    );
    await run(db, 'readwrite', (s) => s.put({ at: Date.now(), to, items }, KEY));
    db.close();
    return true;
  } catch {
    return false;
  }
}

/** Забрать файлы, выбранные на главной для этой страницы (и сразу удалить из хранилища). Нет — пустой массив. */
export async function takeFiles(here) {
  if (!('indexedDB' in globalThis)) return [];
  try {
    const db = await openDb();
    const saved = await run(db, 'readonly', (s) => s.get(KEY));
    if (saved) await run(db, 'readwrite', (s) => s.delete(KEY));
    db.close();
    if (!saved || Date.now() - saved.at > TTL || saved.to !== here) return [];
    return saved.items.map((it) => new File([it.bytes], it.name, { type: it.type }));
  } catch {
    return [];
  }
}
