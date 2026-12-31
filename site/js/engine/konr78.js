// Главный движок контрольных работ для 7 и 8 классов (алгебра, геометрия, физика).
import { TEMY_7 } from './konr78-7.js';
import { TEMY_8 } from './konr78-8.js';
import { proveritOtvet, sozdatRng } from './konr78-util.js';

export const PREDMETY = [
  { k: 'algebra', n: 'Алгебра' },
  { k: 'geometry', n: 'Геометрия' },
  { k: 'physics', n: 'Физика' },
];
const BALLY = [1, 1, 2, 2, 2];
export const FORMAT = {
  num: 'число; дробь – через косую черту: 3/4',
  expr: 'выражение; степень: x^2, корень: √3, дробь: (x − 1)/2',
  roots: 'все корни через точку с запятой',
  pair: 'два числа: (2; −3)',
  int: 'например, x > 3 или (3; +∞)',
  text: 'выберите вариант',
};

export const temyDlya = (klass, predmet = null) => {
  const list = Number(klass) === 8 ? TEMY_8 : TEMY_7;
  return predmet ? list.filter((t) => t.predmet === predmet) : list;
};
export const nazvaniePredmeta = (k) => PREDMETY.find((p) => p.k === k)?.n || 'Алгебра';

export function primernayaOtmetka(nabrano, maxBally) {
  const dolya = maxBally ? nabrano / maxBally : 0;
  if (dolya >= 0.9) return { otmetka: 5, poyasnenie: 'Отличный результат (ориентир: от 90% баллов).' };
  if (dolya >= 0.7) return { otmetka: 4, poyasnenie: 'Хороший результат (ориентир: от 70% баллов).' };
  if (dolya >= 0.5) return { otmetka: 3, poyasnenie: 'Основное получается (ориентир: от 50% баллов).' };
  return { otmetka: 2, poyasnenie: 'Стоит повторить правила и разобрать ошибки (меньше 50% баллов).' };
}

const zerno = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i += 1) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };

/** Одна контрольная работа. Варианты одной партии не повторяют задания друг друга. */
export function sobratRabotu({ klass = 7, predmet = 'algebra', tema = null, variant = 1, partiya = 1 } = {}) {
  const kl = Number(klass) === 8 ? 8 : 7;
  const v = Math.max(1, Math.min(4, Number(variant) || 1));
  const pt = Math.max(1, Math.floor(Number(partiya)) || 1);
  const temy = temyDlya(kl, predmet);
  const tObj = temy.find((t) => t.id === tema) || temy[0] || temyDlya(kl)[0];
  const byli = new Set();
  let zad;
  for (let i = 0; i < v; i += 1) {
    for (let sol = 0; sol < 40; sol += 1) {
      const ctx = { v: i, r: sozdatRng(zerno(`${tObj.id}|${pt}|${i}|${sol}`)), obsh: (slot) => sozdatRng(zerno(`${tObj.id}|${pt}|obsh|${slot}`)) };
      zad = tObj.gen(ctx);
      if (zad.every((z) => !byli.has(z.vopros))) break;
    }
    zad.forEach((z) => byli.add(z.vopros));
  }
  const zadaniya = zad.map((z, i) => ({
    ...z,
    nomer: i + 1,
    bally: BALLY[i],
    tip: i === 4 ? 'Потруднее' : z.varianty ? 'Выбор ответа' : 'Задание с ответом',
    id: `${tObj.id}-${v}-${pt}-${i + 1}`,
  }));
  return {
    klass: kl,
    predmet: tObj.predmet,
    predmetNazv: nazvaniePredmeta(tObj.predmet),
    tema: tObj.id,
    temaNazv: tObj.n,
    variant: v,
    partiya: pt,
    nazv: `${kl} класс · ${nazvaniePredmeta(tObj.predmet)}: ${tObj.n}`,
    zadaniya,
    maxBally: zadaniya.reduce((s, z) => s + z.bally, 0),
  };
}

/** Проверяет ответы ученика. */
export function proveritRabotu(rabota, answers = {}) {
  let nabrano = 0;
  const detali = rabota.zadaniya.map((z) => {
    const userOtvet = String(answers[z.id] ?? '').trim();
    const verno = proveritOtvet(userOtvet, z);
    const bally = verno ? z.bally : 0;
    nabrano += bally;
    return { id: z.id, nomer: z.nomer, userOtvet, verno, otvet: z.otvet, bally, maxBally: z.bally, razbor: z.razbor };
  });
  const { otmetka, poyasnenie } = primernayaOtmetka(nabrano, rabota.maxBally);
  return { nabrano, maxBally: rabota.maxBally, otmetka, poyasnenie, detali };
}
