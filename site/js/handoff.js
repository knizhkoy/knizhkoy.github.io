// Передача файлов, выбранных на главной, в нужный раздел. Файлы не уходят в интернет:
// они лежат в хранилище этого браузера (IndexedDB) несколько минут — до открытия раздела —
// и сразу удаляются, как только раздел их забрал.

const DB = 'knizhkoy';
const STORE = 'handoff';
const KEY = 'files';
const TTL = 10 * 60 * 1000; // забытые больше 10 минут назад — не подхватываем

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

/** Положить файлы для раздела. false — хранилище недоступно (частный режим и т. п.). */
export async function putFiles(files) {
  try {
    const db = await openDb();
    const items = await Promise.all(
      [...files].map(async (f) => ({ name: f.name, type: f.type, bytes: await f.arrayBuffer() })),
    );
    await run(db, 'readwrite', (s) => s.put({ at: Date.now(), items }, KEY));
    db.close();
    return true;
  } catch {
    return false;
  }
}

/** Забрать файлы, выбранные на главной (и сразу удалить из хранилища). Нет — пустой массив. */
export async function takeFiles() {
  if (!('indexedDB' in globalThis)) return [];
  try {
    const db = await openDb();
    const saved = await run(db, 'readonly', (s) => s.get(KEY));
    if (saved) await run(db, 'readwrite', (s) => s.delete(KEY));
    db.close();
    if (!saved || Date.now() - saved.at > TTL) return [];
    return saved.items.map((it) => new File([it.bytes], it.name, { type: it.type }));
  } catch {
    return [];
  }
}
