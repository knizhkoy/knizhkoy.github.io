// Движок тестов по истории для 7, 8 и 9 классов (без DOM).
import { TEMY_7, VOPROSY_7 } from './istk79-d7.js';
import { TEMY_8, VOPROSY_8 } from './istk79-d8.js';
import { TEMY_9, VOPROSY_9 } from './istk79-d9.js';

export const KLASSY = [7, 8, 9];

const DANNYE = {
  7: { temy: TEMY_7, voprosy: VOPROSY_7 },
  8: { temy: TEMY_8, voprosy: VOPROSY_8 },
  9: { temy: TEMY_9, voprosy: VOPROSY_9 },
};

export const temy = (g) => DANNYE[g]?.temy ?? [];
export const imyaTemy = (g, k) => temy(g).find(([id]) => id === k)?.[1] ?? k;

export function voprosy(g, tema = 'all') {
  const vse = DANNYE[g]?.voprosy ?? [];
  return !tema || tema === 'all' ? vse : vse.filter((q) => q.t === tema);
}

const lcg = (seed) => {
  let s = (Number(seed) || 1) >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
};

export function peremeshat(arr, rand = Math.random) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Возвращает понятную строку правильного ответа. */
export function vernyyTekst(q) {
  if (q.typ === 'one') return `${'АБВГ'[q.v]}) ${q.o[q.v]}`;
  if (q.typ === 'multi') return q.v.map((i) => `${'АБВГ'[i]}) ${q.o[i]}`).join('; ');
  if (q.typ === 'order') return q.v.map((i) => q.items[i]).join(' – ');
  if (q.typ === 'tf') return q.v ? 'Верно' : 'Неверно';
  return '';
}

/** Пояснение без повтора слов «Верно:» и «Неверно:»: ответ печатается отдельно. */
export function poyasnenie(q) {
  if (q.typ !== 'tf') return q.e;
  const t = q.e.replace(/^(Верно|Неверно): /, '');
  return t[0].toUpperCase() + t.slice(1);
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
