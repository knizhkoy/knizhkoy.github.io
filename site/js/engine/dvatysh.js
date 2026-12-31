// Движок игры «2048» без привязки к странице: чистые функции, случайность по зерну.
// Режимы: classic (2048), fib (Фибоначчи), threes (тройки), bukvy (алфавит А–Я).

export const NAPRAVLENIYA = ['left', 'right', 'up', 'down'];

/** Детерминированный генератор псевдослучайных чисел (Mulberry32). */
export function rng(zerno = 1) {
  let a = (Number(zerno) >>> 0) || 1;
  return {
    sled() {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    sost() {
      return a;
    },
  };
}

/** Следующее случайное число [0, 1) из состояния зерна (чистая функция). */
export function sledRand(sost) {
  const a = (Number(sost) + 0x6d2b79f5) >>> 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return { sost: a, u: ((t ^ (t >>> 14)) >>> 0) / 4294967296 };
}

export const BUKVY = ['А', 'Б', 'В', 'Г', 'Д', 'Е', 'Ж', 'З', 'И', 'К', 'Л', 'М', 'Н', 'О', 'П', 'Р', 'С', 'Т', 'У', 'Ф'];

const FIB_MAP = (() => {
  const f = [1, 2];
  for (let i = 2; i < 30; i++) f.push(f[i - 1] + f[i - 2]);
  const m = new Map();
  for (let i = 0; i < f.length; i++) m.set(f[i], i);
  return m;
})();

/** Можно ли слить две плитки a и b в заданном режиме; возвращает новое значение или 0. */
export function sliyanie(a, b, rezhim = 'classic') {
  if (!a || !b) return 0;
  if (rezhim === 'classic' || rezhim === 'bukvy') {
    return a === b ? a * 2 : 0;
  }
  if (rezhim === 'fib') {
    if (a === 1 && b === 1) return 2;
    const ia = FIB_MAP.get(a);
    const ib = FIB_MAP.get(b);
    if (ia === undefined || ib === undefined) return 0;
    return Math.abs(ia - ib) === 1 ? a + b : 0;
  }
  if (rezhim === 'threes') {
    if ((a === 1 && b === 2) || (a === 2 && b === 1)) return 3;
    if (a >= 3 && a === b) return a + b;
    return 0;
  }
  return 0;
}

/** Очки за слияние в заданном режиме. */
function ochkiZa(nov, rezhim) {
  if (rezhim === 'bukvy') return nov;
  return nov;
}

/**
 * Сдвиг одной строки влево.
 * Одно слияние на плитку за ход: [2, 2, 2, 2] -> [4, 4, 0, 0].
 * Возвращает { ryad, ochki, izmenilos, sliyaniya }.
 */
export function sdvigRyad(ryad, rezhim = 'classic') {
  const n = ryad.length;
  const polnye = ryad.filter((x) => x > 0);
  const nov = [];
  let ochki = 0;
  let sliyaniya = 0;
  for (let i = 0; i < polnye.length; i++) {
    if (i + 1 < polnye.length) {
      const s = sliyanie(polnye[i], polnye[i + 1], rezhim);
      if (s > 0) {
        nov.push(s);
        ochki += ochkiZa(s, rezhim);
        sliyaniya++;
        i++;
        continue;
      }
    }
    nov.push(polnye[i]);
  }
  while (nov.length < n) nov.push(0);
  let izmenilos = false;
  for (let i = 0; i < n; i++) {
    if (nov[i] !== ryad[i]) { izmenilos = true; break; }
  }
  return { ryad: nov, ochki, izmenilos, sliyaniya };
}

/** Пустое поле n×n. */
export function pustoePole(n = 4) {
  return Array.from({ length: n }, () => Array(n).fill(0));
}

/** Копия поля. */
export function kopiyaPolya(pole) {
  return pole.map((r) => [...r]);
}

/** Сумма всех плиток на поле. */
export function summaPlitok(pole) {
  let s = 0;
  for (const r of pole) for (const x of r) s += x;
  return s;
}

/** Наибольшая плитка на поле. */
export function maksPlitka(pole) {
  let m = 0;
  for (const r of pole) for (const x of r) if (x > m) m = x;
  return m;
}

/** Список координат [r, c] пустых клеток. */
export function pustyeKletki(pole) {
  const out = [];
  for (let r = 0; r < pole.length; r++) {
    for (let c = 0; c < pole[r].length; c++) {
      if (pole[r][c] === 0) out.push([r, c]);
    }
  }
  return out;
}

/** Сдвиг всего поля без добавления новой плитки. */
export function sdvigPole(pole, napr, rezhim = 'classic') {
  const n = pole.length;
  const nov = pustoePole(n);
  let ochki = 0;
  let izmenilos = false;
  let sliyaniya = 0;

  if (napr === 'left' || napr === 'right') {
    for (let r = 0; r < n; r++) {
      const src = napr === 'left' ? [...pole[r]] : [...pole[r]].reverse();
      const res = sdvigRyad(src, rezhim);
      nov[r] = napr === 'left' ? res.ryad : res.ryad.reverse();
      ochki += res.ochki;
      sliyaniya += res.sliyaniya;
      if (res.izmenilos) izmenilos = true;
    }
  } else if (napr === 'up' || napr === 'down') {
    for (let c = 0; c < n; c++) {
      const col = [];
      for (let r = 0; r < n; r++) col.push(pole[r][c]);
      const src = napr === 'up' ? col : col.reverse();
      const res = sdvigRyad(src, rezhim);
      const out = napr === 'up' ? res.ryad : res.ryad.reverse();
      for (let r = 0; r < n; r++) nov[r][c] = out[r];
      ochki += res.ochki;
      sliyaniya += res.sliyaniya;
      if (res.izmenilos) izmenilos = true;
    }
  } else {
    throw new Error(`Неизвестное направление: ${napr}`);
  }
  return { pole: nov, ochki, izmenilos, sliyaniya };
}

/** Новое значение плитки для режима. */
function novoeZnach(u, rezhim) {
  if (rezhim === 'fib') return u < 0.8 ? 1 : 2;
  if (rezhim === 'threes') return u < 0.5 ? 1 : 2;
  return u < 0.9 ? 2 : 4;
}

/** Добавить одну случайную плитку по состоянию зерна. */
export function dobavitPlitku(pole, sost, rezhim = 'classic') {
  const pust = pustyeKletki(pole);
  if (!pust.length) return { pole: kopiyaPolya(pole), sost, dobavleno: null };
  const r1 = sledRand(sost);
  const idx = Math.floor(r1.u * pust.length);
  const [rr, cc] = pust[idx];
  const r2 = sledRand(r1.sost);
  const val = novoeZnach(r2.u, rezhim);
  const nov = kopiyaPolya(pole);
  nov[rr][cc] = val;
  return { pole: nov, sost: r2.sost, dobavleno: { r: rr, c: cc, v: val } };
}

/** Целевая плитка победы для режима и размера. */
export function celPobedy(rezhim = 'classic', razmer = 4) {
  if (rezhim === 'fib') return razmer === 3 ? 144 : razmer === 5 ? 2584 : 987;
  if (rezhim === 'threes') return razmer === 3 ? 96 : razmer === 5 ? 768 : 384;
  if (rezhim === 'bukvy') return razmer === 3 ? 128 : razmer === 5 ? 2048 : 1024;
  return razmer === 3 ? 256 : 2048;
}

/** Есть ли хотя бы один возможный ход. */
export function estHod(pole, rezhim = 'classic') {
  if (pustyeKletki(pole).length > 0) return true;
  const n = pole.length;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (c + 1 < n && sliyanie(pole[r][c], pole[r][c + 1], rezhim) > 0) return true;
      if (r + 1 < n && sliyanie(pole[r][c], pole[r + 1][c], rezhim) > 0) return true;
    }
  }
  return false;
}

/** Создать новую партию. */
export function novayaIgra({ razmer = 4, rezhim = 'classic', zerno = 1 } = {}) {
  const n = razmer >= 3 && razmer <= 5 ? razmer : 4;
  let sost = (Number(zerno) >>> 0) || 1;
  let pole = pustoePole(n);
  const a = dobavitPlitku(pole, sost, rezhim);
  pole = a.pole; sost = a.sost;
  const b = dobavitPlitku(pole, sost, rezhim);
  pole = b.pole; sost = b.sost;
  return {
    razmer: n,
    rezhim,
    zerno: (Number(zerno) >>> 0) || 1,
    sost,
    pole,
    schet: 0,
    hodov: 0,
    pobeda: false,
    prodolzhaem: false,
    konec: false,
    poslednyaya: b.dobavleno,
  };
}

/** Сделать ход в игре. Возвращает { igra, izmenilos, dobavleno, ochki }. */
export function sdelatHod(igra, napr) {
  if (igra.konec) return { igra, izmenilos: false, dobavleno: null, ochki: 0 };
  const s = sdvigPole(igra.pole, napr, igra.rezhim);
  if (!s.izmenilos) return { igra, izmenilos: false, dobavleno: null, ochki: 0 };
  const d = dobavitPlitku(s.pole, igra.sost, igra.rezhim);
  const novSchet = igra.schet + s.ochki;
  const cel = celPobedy(igra.rezhim, igra.razmer);
  const pobeda = igra.pobeda || maksPlitka(d.pole) >= cel;
  const konec = !estHod(d.pole, igra.rezhim);
  const nov = {
    ...igra,
    pole: d.pole,
    sost: d.sost,
    schet: novSchet,
    hodov: igra.hodov + 1,
    pobeda,
    konec,
    poslednyaya: d.dobavleno,
  };
  return { igra: nov, izmenilos: true, dobavleno: d.dobavleno, ochki: s.ochki };
}

/** Подпись плитки (для режима «буквы» показывает букву алфавита). */
export function podpisPlitki(val, rezhim = 'classic') {
  if (!val) return '';
  if (rezhim === 'bukvy') {
    const idx = Math.round(Math.log2(val)) - 1;
    return BUKVY[idx] ?? String(val);
  }
  return String(val);
}

/** Оценка позиции для подсказки. */
function ocenitPole(pole, rezhim = 'classic') {
  const n = pole.length;
  const pust = pustyeKletki(pole).length;
  let mono = 0;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n - 1; c++) {
      if (pole[r][c] >= pole[r][c + 1]) mono += 1;
    }
  }
  for (let c = 0; c < n; c++) {
    for (let r = 0; r < n - 1; r++) {
      if (pole[r][c] >= pole[r + 1][c]) mono += 1;
    }
  }
  let glad = 0;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const v = pole[r][c];
      if (!v) continue;
      if (c + 1 < n && pole[r][c + 1]) {
        glad -= Math.abs(Math.log2(v) - Math.log2(pole[r][c + 1]));
      }
      if (r + 1 < n && pole[r + 1][c]) {
        glad -= Math.abs(Math.log2(v) - Math.log2(pole[r + 1][c]));
      }
    }
  }
  const m = maksPlitka(pole);
  const vUglu =
    pole[0][0] === m || pole[0][n - 1] === m || pole[n - 1][0] === m || pole[n - 1][n - 1] === m
      ? 1
      : 0;
  const hody = estHod(pole, rezhim) ? 0 : -1000;
  return pust * 4.5 + mono * 1.4 + glad * 0.9 + vUglu * 6 + hody;
}

/**
 * Подсказка лучшего хода: перебор вперёд с ограничением по времени (по умолчанию 220 мс).
 * Возвращает направление ('left' | 'right' | 'up' | 'down') или null.
 */
export function podskazka(pole, rezhim = 'classic', limitMs = 220) {
  const start = Date.now();
  const dostupnye = [];
  for (const d of NAPRAVLENIYA) {
    const s = sdvigPole(pole, d, rezhim);
    if (s.izmenilos) dostupnye.push({ d, s });
  }
  if (!dostupnye.length) return null;
  if (dostupnye.length === 1) return dostupnye[0].d;

  function ocenkaGlub(p, glub) {
    if (glub <= 0 || Date.now() - start > limitMs) return ocenitPole(p, rezhim);
    const pust = pustyeKletki(p);
    if (!pust.length) {
      let best = -Infinity;
      for (const d of NAPRAVLENIYA) {
        const s = sdvigPole(p, d, rezhim);
        if (s.izmenilos) {
          const v = ocenkaGlub(s.pole, glub - 1) + s.ochki * 0.05;
          if (v > best) best = v;
        }
      }
      return best === -Infinity ? -1000 : best;
    }
    const vybor = pust.slice(0, Math.min(4, pust.length));
    let sum = 0;
    for (const [rr, cc] of vybor) {
      const np = kopiyaPolya(p);
      np[rr][cc] = rezhim === 'classic' || rezhim === 'bukvy' ? 2 : 1;
      let best = -Infinity;
      for (const d of NAPRAVLENIYA) {
        const s = sdvigPole(np, d, rezhim);
        if (s.izmenilos) {
          const v = ocenkaGlub(s.pole, glub - 1) + s.ochki * 0.05;
          if (v > best) best = v;
        }
      }
      sum += best === -Infinity ? -1000 : best;
    }
    return sum / vybor.length;
  }

  let luchshiy = dostupnye[0].d;
  let luchBall = -Infinity;
  for (const { d, s } of dostupnye) {
    const base = ocenkaGlub(s.pole, 1) + s.ochki * 0.1 + s.sliyaniya * 0.8;
    if (base > luchBall) {
      luchBall = base;
      luchshiy = d;
    }
  }
  return luchshiy;
}

/**
 * Проверка и поиск решения задачи «собери нужное число за maxHodov ходов» (без случайных плиток).
 * Возвращает массив направлений или null, если решения за maxHodov нет.
 */
export function reshitZadachu(nachPole, cel, maxHodov, rezhim = 'classic') {
  if (maksPlitka(nachPole) >= cel) return [];
  const klyuch = (p) => p.map((r) => r.join(',')).join('|');
  const seen = new Set([klyuch(nachPole)]);
  const ochered = [{ pole: nachPole, put: [] }];
  let i = 0;
  while (i < ochered.length) {
    const { pole, put } = ochered[i++];
    if (put.length >= maxHodov) continue;
    for (const d of NAPRAVLENIYA) {
      const s = sdvigPole(pole, d, rezhim);
      if (!s.izmenilos) continue;
      const novPut = [...put, d];
      if (maksPlitka(s.pole) >= cel) return novPut;
      if (novPut.length < maxHodov) {
        const k = klyuch(s.pole);
        if (!seen.has(k)) {
          seen.add(k);
          ochered.push({ pole: s.pole, put: novPut });
        }
      }
    }
  }
  return null;
}
