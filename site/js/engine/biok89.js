// Движок тестов по биологии для 8 и 9 классов (без DOM).
import { TEMY_8A, VOPROSY_8A } from './biok89-d8a.js';
import { TEMY_8B, VOPROSY_8B } from './biok89-d8b.js';
import { TEMY_9A, VOPROSY_9A } from './biok89-d9a.js';
import { TEMY_9B, VOPROSY_9B } from './biok89-d9b.js';
import { shemaPoId, shemyKlassa, schemaSvg } from './biok89-shemy.js';

export const KLASSY = [8, 9];

const lcg = (seed) => {
  let s = (Number(seed) || 1) >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
};

/**
 * В банке верный вариант стоит первым, а пункты порядка – по порядку. Здесь варианты перемешиваются
 * всегда одинаково, чтобы экран, лист и лист ответов совпадали. В каждой четвёрке вопросов с одним
 * ответом верный по одному разу попадает на А, Б, В и Г, но очередь букв каждый раз другая.
 */
function razlozhit(bank, zerno) {
  const rand = lcg(zerno);
  let mesta = [];
  return bank.map((q) => {
    if (q.typ === 'one') {
      if (!mesta.length) mesta = peremeshat([0, 1, 2, 3], rand);
      const v = mesta.pop();
      const o = peremeshat(q.o.slice(1), rand);
      o.splice(v, 0, q.o[0]);
      return { ...q, o, v };
    }
    if (q.typ === 'multi') {
      const p = peremeshat(q.o.map((_, i) => i), rand);
      return { ...q, o: p.map((i) => q.o[i]), v: q.v.map((i) => p.indexOf(i)).sort((a, b) => a - b) };
    }
    if (q.typ === 'order') {
      let p = q.v;
      while (p.every((x, i) => x === i)) p = peremeshat(p, rand);
      return { ...q, items: p.map((i) => q.items[i]), v: q.v.map((i) => p.indexOf(i)) };
    }
    return q;
  });
}

const DANNYE = {
  8: {
    temy: [...TEMY_8A, ...TEMY_8B],
    voprosy: razlozhit([...VOPROSY_8A, ...VOPROSY_8B], 811),
  },
  9: {
    temy: [...TEMY_9A, ...TEMY_9B],
    voprosy: razlozhit([...VOPROSY_9A, ...VOPROSY_9B], 947),
  },
};

export const temy = (g) => DANNYE[g]?.temy ?? [];
export const imyaTemy = (g, k) => temy(g).find(([id]) => id === k)?.[1] ?? k;

export function voprosy(g, tema = 'all') {
  const vse = DANNYE[g]?.voprosy ?? [];
  return !tema || tema === 'all' ? vse : vse.filter((q) => q.t === tema);
}

export function peremeshat(arr, rand = Math.random) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Возвращает человекочитаемую строку правильного ответа. */
export function vernyyTekst(q) {
  if (q.typ === 'one') return `${'АБВГ'[q.v]}) ${q.o[q.v]}`;
  if (q.typ === 'multi') return q.v.map((i) => `${'АБВГ'[i]}) ${q.o[i]}`).join('; ');
  if (q.typ === 'order') return q.v.map((i) => q.items[i]).join(' – ');
  if (q.typ === 'tf') return q.v ? 'Верно' : 'Неверно';
  return '';
}

/** Подготовка набора вопросов заданной длины (10, 15, 20). */
export function naborVoprosov(g, tema = 'all', dlina = 10, seed = null) {
  const rand = seed === null ? Math.random : lcg(seed);
  const baza = voprosy(g, tema);
  const col = Math.min(Number(dlina) || 10, baza.length);
  const chosen = peremeshat(baza, rand).slice(0, col);
  return chosen.map((q, idx) => {
    if (q.typ === 'order') {
      const sh = peremeshat(q.items.map((_, i) => i), rand);
      const same = sh.every((x, i) => x === q.v[i]);
      if (same && sh.length > 1) [sh[0], sh[1]] = [sh[1], sh[0]];
      return { ...q, n: idx + 1, pokaz: sh };
    }
    return { ...q, n: idx + 1 };
  });
}

/** Проверка ответа на один вопрос. */
export function proveritOtvet(q, otvet) {
  let ok = false;
  if (q.typ === 'one') {
    ok = otvet !== null && otvet !== undefined && Number(otvet) === q.v;
  } else if (q.typ === 'tf') {
    ok = typeof otvet === 'boolean' && otvet === q.v;
  } else if (q.typ === 'multi') {
    if (Array.isArray(otvet)) {
      const a = [...new Set(otvet.map(Number))].sort((x, y) => x - y);
      const b = [...new Set(q.v.map(Number))].sort((x, y) => x - y);
      ok = a.length === b.length && a.every((x, i) => x === b[i]);
    }
  } else if (q.typ === 'order') {
    if (Array.isArray(otvet) && otvet.length === q.v.length) {
      ok = otvet.every((x, i) => Number(x) === q.v[i]);
    }
  }
  return { ok, vernyyTekst: vernyyTekst(q) };
}

/** Итог прохождения теста и список тем для повторения. */
export function itogi(g, sp, otvety) {
  const po = {};
  let verno = 0;
  sp.forEach((q, i) => {
    const r = proveritOtvet(q, otvety[i]);
    if (!po[q.t]) po[q.t] = { k: q.t, imya: imyaTemy(g, q.t), verno: 0, vsego: 0 };
    po[q.t].vsego++;
    if (r.ok) {
      verno++;
      po[q.t].verno++;
    }
  });
  const spisok = Object.values(po);
  const povtorit = spisok.filter((x) => x.verno < x.vsego);
  return { verno, vsego: sp.length, po: spisok, povtorit };
}

export { shemaPoId, shemyKlassa, schemaSvg };
