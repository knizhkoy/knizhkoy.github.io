// Передача файлов, выбранных на главной, в нужный раздел. Файлы не уходят в интернет:
// они лежат в хранилище этого браузера (IndexedDB) до открытия раздела и сразу удаляются,
// как только раздел их забрал. У каждой передачи свой номер — он едет в адресе раздела (#file=…),
// поэтому две вкладки не перепутают файлы. Забытое (закрыли вкладку на полпути) удаляет
// любая страница сайта: дольше 2 минут файл в браузере не лежит.

const DB = 'knizhkoy';
const STORE = 'handoff';
const TTL = 2 * 60 * 1000;

function openDb() {
  return new Promise((ok, fail) => {
    const req = indexedDB.open(DB, 2);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (db.objectStoreNames.contains(STORE)) db.deleteObjectStore(STORE); // прежний вид хранилища
      db.createObjectStore(STORE);
    };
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

/** Положить файлы для раздела. Возвращает номер передачи — или null, если хранилище недоступно. */
export async function putFiles(files) {
  try {
    const db = await openDb();
    const items = await Promise.all(
      [...files].map(async (f) => ({ name: f.name, type: f.type, bytes: await f.arrayBuffer() })),
    );
    const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
    await run(db, 'readwrite', (s) => s.put({ at: Date.now(), items }, id));
    db.close();
    return id;
  } catch {
    return null;
  }
}

/** Забрать файлы передачи id (и сразу удалить из хранилища). Нет или устарели — пустой массив. */
export async function takeFiles(id) {
  if (!id || !('indexedDB' in globalThis)) return [];
  try {
    const db = await openDb();
    const saved = await run(db, 'readonly', (s) => s.get(id));
    await run(db, 'readwrite', (s) => s.delete(id));
    db.close();
    if (!saved || Date.now() - saved.at > TTL) return [];
    return saved.items.map((it) => new File([it.bytes], it.name, { type: it.type }));
  } catch {
    return [];
  }
}

/** Удалить забытые передачи старше 2 минут. Хранилище не создаём, если его ещё нет. */
export async function sweep() {
  try {
    if (!('indexedDB' in globalThis) || !indexedDB.databases) return;
    if (!(await indexedDB.databases()).some((d) => d.name === DB)) return;
    const db = await openDb();
    await run(db, 'readwrite', (s) => {
      const req = s.openCursor();
      req.onsuccess = () => {
        const cur = req.result;
        if (!cur) return;
        if (!cur.value || !(Date.now() - cur.value.at <= TTL)) cur.delete();
        cur.continue();
      };
    });
    db.close();
  } catch {
    /* не вышло — удалим в следующий раз */
  }
}
