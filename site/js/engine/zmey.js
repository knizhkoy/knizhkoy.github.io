// Чистый движок игры «Змейка»: без DOM, случайность через зерно, проверка 12 карт и BFS-решатель задач.
import { KARTY, PLODY, RAZMERY, SKOROSTI, ZADACHI } from './zmey-slova.js';

export { KARTY, PLODY, RAZMERY, SKOROSTI, ZADACHI };

// Направления: 0 = вправо, 1 = вниз, 2 = влево, 3 = вверх
export const DX = [1, 0, -1, 0];
export const DY = [0, 1, 0, -1];

export const klyuch = (x, y) => `${x},${y}`;

/** Детерминированный генератор случайных чисел (mulberry32) по зерну. */
export function sozdatRng(zerno) {
  let s = (Number(zerno) || 1) >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function skorostMs(stupen) {
  const f = SKOROSTI.find((x) => x.id === Number(stupen));
  return f ? f.ms : SKOROSTI[1].ms;
}

export function formatChislo(n) {
  return String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
}

/** Противоположное ли направление b к a. */
export const obratnoe = (a, b) => ((a + 2) & 3) === b;

/** Стартовая змейка длиной 3 клетки по центру, движется вправо. */
export function startovoeTelo(n) {
  const cx = Math.floor(n / 2);
  const cy = Math.floor(n / 2);
  return [
    { x: cx, y: cy },
    { x: cx - 1, y: cy },
    { x: cx - 2, y: cy },
  ];
}

/** Координаты препятствий для одной из 12 карт на поле n × n. Стартовая зона всегда свободна. */
export function razmerKarty(kartaId, n) {
  const id = Math.max(0, Math.min(11, Number(kartaId) || 0));
  const m = Math.floor(n / 2);
  const steny = [];
  const dob = (x, y) => {
    if (x < 0 || y < 0 || x >= n || y >= n) return;
    // Не ставим стену на стартовую змейку и на 2 клетки перед ней
    if (y === m && x >= m - 3 && x <= m + 2) return;
    if (!steny.some((p) => p[0] === x && p[1] === y)) steny.push([x, y]);
  };

  if (id === 0) return steny;

  if (id === 1) {
    // Рамка с воротами
    for (let i = 0; i < n; i++) {
      if (Math.abs(i - m) <= 1) continue;
      dob(i, 0); dob(i, n - 1); dob(0, i); dob(n - 1, i);
    }
  } else if (id === 2) {
    // Два забора
    const x1 = Math.floor(n * 0.28);
    const x2 = n - 1 - x1;
    for (let y = 2; y < n - 2; y++) {
      if (y === m) continue;
      dob(x1, y); dob(x2, y);
    }
  } else if (id === 3) {
    // Четыре столба
    const a = Math.max(2, Math.floor(n * 0.22));
    const b = n - 1 - a;
    for (const px of [a, b]) for (const py of [a, b]) { dob(px, py); if (n >= 15) { dob(px + (px === a ? 1 : -1), py); } }
  } else if (id === 4) {
    // Крест с проходами
    for (let i = 1; i < n - 1; i++) {
      if (Math.abs(i - m) <= 1) continue;
      dob(m, i); dob(i, m);
    }
  } else if (id === 5) {
    // Уголки
    const k = n >= 15 ? 3 : 2;
    for (let i = 0; i < k; i++) {
      dob(1 + i, 1); dob(1, 1 + i);
      dob(n - 2 - i, 1); dob(n - 2, 1 + i);
      dob(1 + i, n - 2); dob(1, n - 2 - i);
      dob(n - 2 - i, n - 2); dob(n - 2, n - 2 - i);
    }
  } else if (id === 6) {
    // Коридор
    const y1 = Math.max(2, Math.floor(n * 0.25));
    const y2 = n - 1 - y1;
    for (let x = 2; x < n - 2; x++) {
      if (x === m) continue;
      dob(x, y1); dob(x, y2);
    }
  } else if (id === 7) {
    // Острова
    const a = Math.max(2, Math.floor(n * 0.2));
    const b = n - 2 - a;
    for (const ox of [a, b]) for (const oy of [a, b]) {
      dob(ox, oy); dob(ox + 1, oy); dob(ox, oy + 1);
    }
  } else if (id === 8) {
    // Змейка из стен
    const p1 = Math.max(2, Math.floor(n * 0.28));
    const p2 = n - 1 - p1;
    for (let x = 0; x < n - 2; x++) dob(x, p1);
    for (let x = 2; x < n; x++) dob(x, p2);
  } else if (id === 9) {
    // Ступеньки
    const step = Math.max(2, Math.floor(n / 5));
    for (let i = 1; i < n - 1; i += step) {
      if (i !== m) dob(i, Math.min(n - 2, i));
      if (n - 1 - i !== m) dob(n - 1 - i, Math.min(n - 2, i));
    }
  } else if (id === 10) {
    // Рамка с крестом
    for (let i = 0; i < n; i++) {
      if (Math.abs(i - m) > 1) { dob(i, 0); dob(i, n - 1); }
    }
    for (let y = 2; y < n - 2; y++) {
      if (Math.abs(y - m) > 1) dob(m, y);
    }
  } else if (id === 11) {
    // Шахматные блоки
    const s = n >= 15 ? 4 : 3;
    for (let y = 2; y < n - 2; y += s) {
      for (let x = 2; x < n - 2; x += s) {
        dob(x, y);
      }
    }
  }
  return steny;
}

export function maksDlina(n, kartaId = 0) {
  return n * n - razmerKarty(kartaId, n).length;
}

export function kluchRezhima(igra) {
  return `${igra.n}-${igra.skvoz ? 1 : 0}-${igra.karta}`;
}

/** Размещает новый плод на случайной свободной клетке (вне змейки и препятствий). */
export function postavitEdu(igra, rng = null) {
  const zanyato = new Set();
  for (const s of igra.telo) zanyato.add(klyuch(s.x, s.y));
  for (const [x, y] of igra.steny) zanyato.add(klyuch(x, y));

  const svobodno = [];
  for (let y = 0; y < igra.n; y++) {
    for (let x = 0; x < igra.n; x++) {
      if (!zanyato.has(klyuch(x, y))) svobodno.push({ x, y });
    }
  }
  if (!svobodno.length) return null;

  const r = rng || sozdatRng((igra.rngState || igra.zerno || 1) + igra.shagov * 997 + igra.telo.length * 31);
  const idx = Math.floor(r() * svobodno.length);
  const plodRoll = r();
  const plod = plodRoll < 0.6 ? PLODY[0] : plodRoll < 0.85 ? PLODY[1] : PLODY[2];
  return { x: svobodno[idx].x, y: svobodno[idx].y, tip: plod.id, ochki: plod.ochki };
}

/** Создаёт новую партию. */
export function sozdatIgru(nastroyki = {}) {
  const dopRaz = RAZMERY.some((r) => r.n === Number(nastroyki.razmer)) ? Number(nastroyki.razmer) : 15;
  const skorost = Math.max(1, Math.min(4, Number(nastroyki.skorost) || 2));
  const skvoz = Boolean(nastroyki.skvoz);
  const karta = Math.max(0, Math.min(11, Number(nastroyki.karta) || 0));
  const zerno = Math.abs(Math.floor(Number(nastroyki.zerno) || 12345)) || 1;
  const steny = razmerKarty(karta, dopRaz);
  const telo = startovoeTelo(dopRaz);
  const igra = {
    n: dopRaz,
    skorost,
    skvoz,
    karta,
    zerno,
    rngState: zerno,
    telo,
    dir: 0,
    ochered: [],
    steny,
    eda: null,
    schet: 0,
    yablok: 0,
    shagov: 0,
    status: 'igra', // 'igra' | 'pauza' | 'proigrysh' | 'pobeda'
    prichina: '',
  };
  const rng = sozdatRng(igra.rngState);
  igra.eda = postavitEdu(igra, rng);
  igra.rngState = Math.floor(rng() * 0x7fffffff) || 1;
  return igra;
}

/** Добавляет поворот в очередь (до 2 быстрых поворотов подряд, без разворота на 180°). */
export function povoroti(igra, newDir) {
  if (igra.status === 'proigrysh' || igra.status === 'pobeda') return igra;
  const d = Number(newDir);
  if (d < 0 || d > 3 || !Number.isInteger(d)) return igra;
  const och = igra.ochered.slice(0, 2);
  const posled = och.length ? och[och.length - 1] : igra.dir;
  if (d === posled || obratnoe(posled, d)) return igra;
  if (och.length >= 2) return igra;
  och.push(d);
  return { ...igra, ochered: och };
}

/** Выполняет один шаг змейки. Чистая функция: возвращает новое состояние. */
export function shag(igra) {
  if (igra.status !== 'igra') return igra;

  let dir = igra.dir;
  const ochered = igra.ochered.slice();
  if (ochered.length) {
    const next = ochered.shift();
    if (!obratnoe(dir, next)) dir = next;
  }

  const head = igra.telo[0];
  let nx = head.x + DX[dir];
  let ny = head.y + DY[dir];

  if (igra.skvoz) {
    nx = (nx + igra.n) % igra.n;
    ny = (ny + igra.n) % igra.n;
  } else if (nx < 0 || ny < 0 || nx >= igra.n || ny >= igra.n) {
    return { ...igra, dir, ochered, status: 'proigrysh', prichina: 'stena' };
  }

  if (igra.steny.some((p) => p[0] === nx && p[1] === ny)) {
    return { ...igra, dir, ochered, status: 'proigrysh', prichina: 'prepyatstvie' };
  }

  const syela = Boolean(igra.eda && igra.eda.x === nx && igra.eda.y === ny);
  // Если не съели плод, последний сегмент хвоста освобождает клетку на этом же ходу.
  const teloProverka = syela ? igra.telo : igra.telo.slice(0, -1);
  if (teloProverka.some((s) => s.x === nx && s.y === ny)) {
    return { ...igra, dir, ochered, status: 'proigrysh', prichina: 'hvost' };
  }

  const novoeTelo = [{ x: nx, y: ny }, ...igra.telo];
  if (!syela) novoeTelo.pop();

  const shagov = igra.shagov + 1;
  if (!syela) {
    return { ...igra, telo: novoeTelo, dir, ochered, shagov };
  }

  const schet = igra.schet + (igra.eda.ochki || 1);
  const yablok = igra.yablok + 1;
  const maxSvobod = igra.n * igra.n - igra.steny.length;
  if (novoeTelo.length >= maxSvobod) {
    return { ...igra, telo: novoeTelo, dir, ochered, shagov, schet, yablok, eda: null, status: 'pobeda', prichina: 'polnoe' };
  }

  const rng = sozdatRng(igra.rngState + shagov * 131 + yablok * 17);
  const vremen = { ...igra, telo: novoeTelo, dir, ochered, shagov, schet, yablok };
  const novayaEda = postavitEdu(vremen, rng);
  const rngState = Math.floor(rng() * 0x7fffffff) || 1;
  return { ...vremen, eda: novayaEda, rngState };
}

/** Проверка корректности и разворачивание списка команд с блоками повторов. */
export function razvernutKomandy(komandy, limit = 200) {
  const flat = [];
  const obhod = (list) => {
    for (const item of list) {
      if (flat.length >= limit) break;
      if (typeof item === 'string') {
        if (item === 'F' || item === 'R' || item === 'L') flat.push(item);
      } else if (item && typeof item === 'object' && item.povtor && Array.isArray(item.telo)) {
        const k = Math.max(1, Math.min(20, Math.floor(Number(item.povtor) || 1)));
        for (let i = 0; i < k; i++) obhod(item.telo);
      }
    }
  };
  obhod(komandy || []);
  return flat;
}

/** Исполняет программу на задаче режима «Программа». */
export function zapustitProgrammu(zadacha, komandy) {
  const flat = razvernutKomandy(komandy, 300);
  const stenySet = new Set(zadacha.steny.map(([x, y]) => klyuch(x, y)));
  const yablokiMap = new Map();
  zadacha.yabloki.forEach(([x, y], i) => yablokiMap.set(klyuch(x, y), i));

  let [x, y, dir] = zadacha.start;
  let mask = 0;
  const fullMask = (1 << zadacha.yabloki.length) - 1;
  const startKey = klyuch(x, y);
  if (yablokiMap.has(startKey)) mask |= 1 << yablokiMap.get(startKey);

  const trassa = [{ x, y, dir, cmd: null, mask, oshibka: '' }];
  let oshibka = '';

  for (const cmd of flat) {
    if (cmd === 'R') {
      dir = (dir + 1) & 3;
    } else if (cmd === 'L') {
      dir = (dir + 3) & 3;
    } else if (cmd === 'F') {
      const nx = x + DX[dir];
      const ny = y + DY[dir];
      if (nx < 0 || ny < 0 || nx >= zadacha.n || ny >= zadacha.n) {
        oshibka = 'stena';
        trassa.push({ x, y, dir, cmd, mask, oshibka });
        break;
      }
      if (stenySet.has(klyuch(nx, ny))) {
        oshibka = 'prepyatstvie';
        trassa.push({ x, y, dir, cmd, mask, oshibka });
        break;
      }
      x = nx;
      y = ny;
      const k = klyuch(x, y);
      if (yablokiMap.has(k)) mask |= 1 << yablokiMap.get(k);
    }
    trassa.push({ x, y, dir, cmd, mask, oshibka: '' });
    if (mask === fullMask) break;
  }

  return {
    resheno: !oshibka && mask === fullMask,
    oshibka,
    sobrano: zadacha.yabloki.filter((_, i) => (mask & (1 << i)) !== 0).length,
    vsego: zadacha.yabloki.length,
    komand: flat.length,
    trassa,
    flat,
  };
}

/** BFS-поиск самого короткого решения (в командах F, R, L). */
export function naytiReshenie(zadacha) {
  const n = zadacha.n;
  const stenySet = new Set(zadacha.steny.map(([x, y]) => klyuch(x, y)));
  const yablokiMap = new Map();
  zadacha.yabloki.forEach(([x, y], i) => yablokiMap.set(klyuch(x, y), i));
  const fullMask = (1 << zadacha.yabloki.length) - 1;

  const [sx, sy, sd] = zadacha.start;
  let sMask = 0;
  if (yablokiMap.has(klyuch(sx, sy))) sMask |= 1 << yablokiMap.get(klyuch(sx, sy));
  if (sMask === fullMask) return [];

  const startState = `${sx},${sy},${sd},${sMask}`;
  const seen = new Set([startState]);
  const parent = new Map();
  const queue = [{ x: sx, y: sy, d: sd, m: sMask, key: startState }];
  let head = 0;

  while (head < queue.length) {
    const cur = queue[head++];
    for (const cmd of ['F', 'R', 'L']) {
      let nx = cur.x;
      let ny = cur.y;
      let nd = cur.d;
      let nm = cur.m;
      if (cmd === 'R') nd = (nd + 1) & 3;
      else if (cmd === 'L') nd = (nd + 3) & 3;
      else {
        nx += DX[nd];
        ny += DY[nd];
        if (nx < 0 || ny < 0 || nx >= n || ny >= n) continue;
        if (stenySet.has(klyuch(nx, ny))) continue;
        const yIdx = yablokiMap.get(klyuch(nx, ny));
        if (yIdx !== undefined) nm |= 1 << yIdx;
      }
      const key = `${nx},${ny},${nd},${nm}`;
      if (seen.has(key)) continue;
      seen.add(key);
      parent.set(key, { prev: cur.key, cmd });
      if (nm === fullMask) {
        const res = [];
        let k = key;
        while (k !== startState) {
          const p = parent.get(k);
          res.push(p.cmd);
          k = p.prev;
        }
        return res.reverse();
      }
      queue.push({ x: nx, y: ny, d: nd, m: nm, key });
    }
  }
  return null;
}

/** Перевод списка команд в понятную запись на русском (с простым сжатием подряд идущих F). */
export function tekstKomand(flat) {
  const slovo = { F: 'вперёд', R: 'направо', L: 'налево' };
  const parts = [];
  let i = 0;
  while (i < flat.length) {
    const c = flat[i];
    let j = i + 1;
    while (j < flat.length && flat[j] === c) j++;
    const cnt = j - i;
    if (c === 'F' && cnt >= 2) parts.push(`повтори ${cnt}: ${slovo[c]}`);
    else for (let k = 0; k < cnt; k++) parts.push(slovo[c]);
    i = j;
  }
  return parts.join(', ');
}
