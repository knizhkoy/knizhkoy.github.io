// Сборка и проверка контрольных работ 9 класса: алгебра, геометрия, физика.
import { proveritOtvet, sozdatRng } from './konr78-util.js';
import { PREDMETY, TEMY, ballWord } from './konr9-data.js';
import { ALGEBRA } from './konr9-algebra.js';
import { GEOM } from './konr9-geom.js';
import { FIZIKA } from './konr9-fizika.js';

export { PREDMETY, TEMY, ballWord };
const BANK = { ...ALGEBRA, ...GEOM, ...FIZIKA };

export const FORMAT = {
  num: 'одно число',
  roots: 'все корни через «;»',
  pair: 'два числа через «;»',
  int: 'x < 3, x ≥ 3 или (−2; 5]',
};

export const temyPoPredmetu = (predmet) => TEMY.filter((t) => t.p === predmet);

const hesh = (s) => {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0;
  return h;
};
/** Что делает два задания одинаковыми: текст и данные чертежа. */
export const klyuch = (z) => `${z.vopros}|${z.chert ? z.chert.podpisi.map((p) => p.t).join(' ') : ''}`;

/** Собрать работу. Четыре варианта одной партии не повторяют заданий друг друга. */
export function sobratRabotu({ predmet = 'algebra', tema = '', variant = 1, partiya = 1 } = {}) {
  const pr = PREDMETY.find((p) => p.k === predmet) || PREDMETY[0];
  const temy = temyPoPredmetu(pr.k);
  const t = temy.find((x) => x.k === tema) || temy[0];
  const v = Math.max(1, Math.min(4, Math.round(Number(variant) || 1)));
  const p = Math.max(1, Math.round(Number(partiya) || 1));
  const rng = sozdatRng(hesh(`konr9|${t.k}|${p}`));
  const byli = new Set();
  let zadaniya = [];
  for (let i = 1; i <= v; i += 1) {
    zadaniya = BANK[t.k].map((gen, k) => {
      let z = gen(rng);
      for (let n = 0; n < 200 && byli.has(klyuch(z)); n += 1) z = gen(rng);
      byli.add(klyuch(z));
      return { ...z, id: `${t.k}-v${i}-p${p}-${k + 1}`, nomer: k + 1, bally: k < 3 ? 1 : 2 };
    });
  }
  return {
    klass: 9,
    predmet: pr.k,
    predmetNazv: pr.n,
    tema: t.k,
    temaNazv: t.n,
    temaKor: t.kor,
    variant: v,
    partiya: p,
    nazv: `9 класс · ${pr.n} · ${t.kor}`,
    zadaniya,
    maxBally: zadaniya.reduce((s, z) => s + z.bally, 0),
  };
}

/** Проверка ответов и примерная отметка. */
export function proveritRabotu(rabota, answers = {}) {
  const detali = rabota.zadaniya.map((z) => {
    const userOtvet = String(answers[z.id] ?? '').trim();
    const verno = proveritOtvet(userOtvet, z);
    return { id: z.id, verno, userOtvet, otvet: z.otvet, razbor: z.razbor, bally: verno ? z.bally : 0, maxBally: z.bally };
  });
  const nabrano = detali.reduce((s, d) => s + d.bally, 0);
  const dolya = nabrano / rabota.maxBally;
  const [otmetka, poyasnenie] = dolya >= 0.88 ? [5, 'Отличный результат.']
    : dolya >= 0.68 ? [4, 'Хорошая работа. Разберите задания, где не хватило баллов.']
      : dolya >= 0.48 ? [3, 'Основное получается, но стоит ещё потренироваться.']
        : [2, 'Стоит повторить формулы и разобрать решения по шагам.'];
  return { nabrano, maxBally: rabota.maxBally, otmetka, poyasnenie, detali };
}
