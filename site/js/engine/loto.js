// Движок страницы «Лото»: карточки русского лото 3 × 9, ведущий (90 бочонков), своё лото 3 × 3 / 4 × 4, вероятность.
// Без DOM, сети и localStorage: работает и в браузере, и в node --test.
import { PROZVISHCHA } from './loto-slova.js';

export { PROZVISHCHA };

/** Детерминированный генератор (mulberry32) по целому номеру комплекта. */
export function sluch(seed) {
  let a = (Number(seed) | 0) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Перемешать копию массива по генератору rng. */
export function peremeshat(arr, rng = Math.random) {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Индекс столбца (0–8) для бочонка n (1–90): 1–9 → 0, 10–19 → 1, …, 80–90 → 8. */
export function stolbec(n) {
  if (!Number.isInteger(n) || n < 1 || n > 90) throw new RangeError(`Число вне 1–90: ${n}`);
  return n === 90 ? 8 : Math.floor(n / 10);
}

/** Диапазон [мин, макс] столбца с индексом c (0–8). */
export function diapazonStolbca(c) {
  if (c === 0) return [1, 9];
  if (c === 8) return [80, 90];
  return [c * 10, c * 10 + 9];
}

/** Все числа по 9 столбцам: [1..9], [10..19], …, [80..90]. */
function polnyeStolbcy() {
  return Array.from({ length: 9 }, (_, c) => {
    const [a, b] = diapazonStolbca(c);
    return Array.from({ length: b - a + 1 }, (_, i) => a + i);
  });
}

/** Безопасный целый номер комплекта. */
export function normSeed(seed) {
  const s = String(seed ?? '').trim().replace(/[\s\u00a0]/g, '');
  if (!/^\d+$/.test(s)) return 101;
  const n = Number(s);
  return Number.isSafeInteger(n) && n >= 0 ? n : 101;
}

/** Народное прозвище бочонка 1–90. */
export const prozvische = (n) => PROZVISHCHA[n] ?? '';

/**
 * Подобрать распределение количества чисел в 6 карточках × 9 столбцов.
 * Гарантирует:
 * - в каждой ячейке от 1 до 3 чисел;
 * - сумма по каждой карточке = 15;
 * - сумма по каждому столбцу равна размеру столбца (9, 10, 10, 10, 10, 10, 10, 10, 11).
 */
function raspredelitKolvo(rng) {
  const razmery = [9, 10, 10, 10, 10, 10, 10, 10, 11];
  for (let popytka = 0; popytka < 30; popytka++) {
    const counts = Array.from({ length: 6 }, () => Array(9).fill(1));
    const remCard = Array(6).fill(6);
    const cols = peremeshat([0, 1, 2, 3, 4, 5, 6, 7, 8], rng)
      .sort((a, b) => razmery[b] - razmery[a]);
    let ok = true;
    for (const c of cols) {
      let need = razmery[c] - 6;
      while (need > 0) {
        const dostupno = [];
        for (let k = 0; k < 6; k++) {
          if (counts[k][c] < 3 && remCard[k] > 0) dostupno.push(k);
        }
        if (!dostupno.length) {
          ok = false;
          break;
        }
        const maxRem = Math.max(...dostupno.map((k) => remCard[k]));
        const luchshie = dostupno.filter((k) => remCard[k] === maxRem);
        const k = luchshie[Math.floor(rng() * luchshie.length)];
        counts[k][c]++;
        remCard[k]--;
        need--;
      }
      if (!ok) break;
    }
    if (ok && remCard.every((x) => x === 0)) return counts;
  }
  throw new Error('Не удалось распределить числа по 6 карточкам');
}

/**
 * Разложить 9 столбцов с количеством чисел [1..3] (сумма 15) по 3 строкам так,
 * чтобы в каждой строке было ровно 5 чисел.
 */
function raslozhitPoStrokam(colCounts, rng) {
  const rows = [
    Array(9).fill(0),
    Array(9).fill(0),
    Array(9).fill(0),
  ];
  const cap = [5, 5, 5];

  // Сначала столбцы с 3 числами — занимают все три строки
  const colOrder = peremeshat([0, 1, 2, 3, 4, 5, 6, 7, 8], rng);
  for (const c of colOrder) {
    if (colCounts[c] === 3) {
      rows[0][c] = 1; rows[1][c] = 1; rows[2][c] = 1;
      cap[0]--; cap[1]--; cap[2]--;
    }
  }
  // Затем столбцы с 2 числами — всегда берём две строки с наибольшим остатком
  for (const c of colOrder) {
    if (colCounts[c] === 2) {
      const idx = peremeshat([0, 1, 2], rng).sort((a, b) => cap[b] - cap[a]);
      rows[idx[0]][c] = 1; rows[idx[1]][c] = 1;
      cap[idx[0]]--; cap[idx[1]]--;
    }
  }
  // Наконец столбцы с 1 числом — в строку с наибольшим остатком
  for (const c of colOrder) {
    if (colCounts[c] === 1) {
      const idx = peremeshat([0, 1, 2], rng).sort((a, b) => cap[b] - cap[a]);
      rows[idx[0]][c] = 1;
      cap[idx[0]]--;
    }
  }
  if (cap[0] !== 0 || cap[1] !== 0 || cap[2] !== 0) {
    throw new Error('Не удалось разложить числа по строкам карточки');
  }
  return rows;
}

/**
 * Сгенерировать один комплект (полосу) из 6 карточек русского лото.
 * Все 90 чисел (1–90) используются ровно по одному разу.
 */
export function komplekt6(seed = 101, polosa = 0) {
  const s = (normSeed(seed) * 10007 + (polosa + 1) * 7919) >>> 0;
  const rng = sluch(s);
  const pool = polnyeStolbcy().map((col) => peremeshat(col, rng));
  const counts = raspredelitKolvo(rng);
  const cards = [];

  for (let k = 0; k < 6; k++) {
    const mask = raslozhitPoStrokam(counts[k], rng);
    const setka = [
      Array(9).fill(0),
      Array(9).fill(0),
      Array(9).fill(0),
    ];
    const chisla = [];
    for (let c = 0; c < 9; c++) {
      const n = counts[k][c];
      const vzyat = pool[c].splice(0, n).sort((a, b) => a - b);
      let p = 0;
      for (let r = 0; r < 3; r++) {
        if (mask[r][c]) {
          setka[r][c] = vzyat[p++];
          chisla.push(setka[r][c]);
        }
      }
    }
    chisla.sort((a, b) => a - b);
    cards.push({
      nomer: polosa * 6 + k + 1,
      polosa: polosa + 1,
      setka,
      chisla,
    });
  }
  return cards;
}

/** Сгенерировать от 6 до 48 карточек русского лото (полными комплектами по 6). */
export function sozdatKartochki(kolvo = 24, seed = 101) {
  const n = Math.max(6, Math.min(48, Math.round(Number(kolvo) || 24)));
  const s = normSeed(seed);
  const polos = Math.ceil(n / 6);
  const out = [];
  for (let p = 0; p < polos; p++) {
    out.push(...komplekt6(s, p));
  }
  return out.slice(0, n);
}

/** Проверить одну карточку русского лото 3 × 9. Возвращает список ошибок (пустой = всё верно). */
export function proveritKartochku(card) {
  const oshibki = [];
  if (!card || !Array.isArray(card.setka) || card.setka.length !== 3) {
    return ['карточка должна иметь 3 строки'];
  }
  const vse = new Set();
  for (let r = 0; r < 3; r++) {
    if (!Array.isArray(card.setka[r]) || card.setka[r].length !== 9) {
      oshibki.push(`строка ${r + 1}: должно быть 9 клеток`);
      continue;
    }
    let vStroke = 0;
    for (let c = 0; c < 9; c++) {
      const val = card.setka[r][c];
      if (val === 0) continue;
      vStroke++;
      if (!Number.isInteger(val) || val < 1 || val > 90) {
        oshibki.push(`число вне 1–90: ${val}`);
        continue;
      }
      if (stolbec(val) !== c) {
        oshibki.push(`число ${val} стоит не в своём столбце (${c + 1})`);
      }
      if (vse.has(val)) {
        oshibki.push(`повтор числа ${val}`);
      }
      vse.add(val);
    }
    if (vStroke !== 5) oshibki.push(`строка ${r + 1}: должно быть 5 чисел, сейчас ${vStroke}`);
  }
  if (vse.size !== 15) oshibki.push(`всего чисел должно быть 15, сейчас ${vse.size}`);
  for (let c = 0; c < 9; c++) {
    const colVals = [0, 1, 2].map((r) => card.setka[r][c]).filter((v) => v > 0);
    for (let i = 1; i < colVals.length; i++) {
      if (colVals[i] <= colVals[i - 1]) {
        oshibki.push(`столбец ${c + 1}: нарушен порядок сверху вниз`);
      }
    }
  }
  return oshibki;
}

/** Проверить комплект карточек (каждую карточку и каждую полную полосу по 6). */
export function proveritKomplekt(cards) {
  const oshibki = [];
  if (!Array.isArray(cards) || !cards.length) return ['пустой комплект'];
  for (const card of cards) {
    const e = proveritKartochku(card);
    if (e.length) oshibki.push(`карточка №${card.nomer}: ${e.join('; ')}`);
  }
  for (let i = 0; i + 6 <= cards.length; i += 6) {
    const set = new Set();
    for (let k = 0; k < 6; k++) {
      for (const r of cards[i + k].setka) {
        for (const v of r) if (v > 0) set.add(v);
      }
    }
    if (set.size !== 90) {
      oshibki.push(`комплект ${i / 6 + 1}: найдено ${set.size} разных чисел вместо 90`);
    }
  }
  return oshibki;
}

/** Проверить состояние карточки против множества выпавших бочонков. */
export function sravnitKartochku(card, vyshedshie) {
  const set = vyshedshie instanceof Set ? vyshedshie : new Set(vyshedshie);
  const stroki = card.setka.map((r) => {
    const chisla = r.filter((v) => v > 0);
    const zakryto = chisla.filter((v) => set.has(v));
    return {
      vsego: chisla.length,
      zakryto: zakryto.length,
      polnaya: zakryto.length === chisla.length,
      ostalos: chisla.filter((v) => !set.has(v)),
    };
  });
  const vseChisla = card.chisla ?? card.setka.flat().filter((v) => v > 0);
  const zakrytoVsego = vseChisla.filter((v) => set.has(v)).length;
  const polnyhStrok = stroki.filter((s) => s.polnaya).length;
  return {
    nomer: card.nomer,
    zakryto: zakrytoVsego,
    vsego: vseChisla.length,
    ostalos: vseChisla.filter((v) => !set.has(v)),
    polnyhStrok,
    pobedaKorotkaya: polnyhStrok >= 1,
    pobedaDlinnaya: zakrytoVsego === vseChisla.length,
    stroki,
  };
}

/** Создать состояние ведущего: 90 перемешанных бочонков. */
export function sozdatVedushchiy(rng = Math.random) {
  const meshok = peremeshat(Array.from({ length: 90 }, (_, i) => i + 1), rng);
  const vyshli = [];
  return {
    meshok,
    vyshli,
    vytyanut() {
      if (!meshok.length) return null;
      const n = meshok.pop();
      vyshli.push(n);
      return n;
    },
    ostalos() {
      return meshok.length;
    },
    tekushchiy() {
      return vyshli.length ? vyshli[vyshli.length - 1] : null;
    },
  };
}

/** Разобрать список пользователя для «Своего лото» (до 24 элементов, без пустых и повторов). */
export function razobratSpisok(text) {
  const syroy = String(text ?? '')
    .split(/[\n,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const seen = new Set();
  const out = [];
  for (const s of syroy) {
    const k = s.toLowerCase();
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(s.slice(0, 28));
    if (out.length >= 24) break;
  }
  return out;
}

/**
 * Сгенерировать карточки для «Своего лото» (3 × 3 или 4 × 4).
 * Возвращает { oshibka } или { kartochki, razmer, spisok }.
 */
export function sozdatSvoeLoto(spisok, razmer = 3, kolvo = 6, seed = 101) {
  const r = Number(razmer) === 4 ? 4 : 3;
  const nuzhno = r * r;
  const k = Math.max(2, Math.min(24, Math.round(Number(kolvo) || 6)));
  const items = Array.isArray(spisok) ? spisok.filter(Boolean).slice(0, 24) : razobratSpisok(spisok);
  if (items.length < nuzhno) {
    return {
      oshibka: `Для карточки ${r} × ${r} нужно минимум ${nuzhno} разных элементов, сейчас ${items.length}.`,
    };
  }
  const rng = sluch(normSeed(seed));
  const kartochki = [];
  const usedKeys = new Set();
  for (let i = 0; i < k; i++) {
    let grid;
    for (let attempt = 0; attempt < 25; attempt++) {
      const pick = peremeshat(items, rng).slice(0, nuzhno);
      const key = pick.join('|');
      if (!usedKeys.has(key) || attempt === 24) {
        usedKeys.add(key);
        grid = Array.from({ length: r }, (_, row) => pick.slice(row * r, (row + 1) * r));
        break;
      }
    }
    kartochki.push({ nomer: i + 1, setka: grid });
  }
  return { kartochki, razmer: r, spisok: items };
}

/**
 * Простая задача о вероятности: если все карточки равновероятны,
 * шанс выиграть у игрока с `moi` карточками против `vsego` карточек на столе.
 */
export function veroyatnostPobedy(moi, vsego) {
  const m = Number(moi);
  const v = Number(vsego);
  if (!Number.isFinite(m) || !Number.isFinite(v) || m <= 0 || v <= 0 || m > v) return null;
  const dolya = m / v;
  const procent = Math.round(dolya * 1000) / 10;
  return { moi: m, vsego: v, dolya, procent };
}
