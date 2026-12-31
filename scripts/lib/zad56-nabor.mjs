// Печатные листы А4 для страниц zadachi-5-klass и zadachi-6-klass.
// На каждый класс 14 комплектов: 12 тематических, смешанный и проверочная на два варианта.
import { generirovat, TEMY } from '../../site/js/engine/zad56.js';
import { listyZad } from '../../site/js/engine/zad56-list.js';
import { listy } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';

/** Комплект: каждая часть – [название, подсказка, задачи, это ответы]. */
const komplekt = (...chasti) => () => {
  const stranicy = chasti.flatMap((c) => listyZad(...c));
  return listy(...stranicy.map((s) => () => s))();
};

/** Подбирает n задач одной темы с разными сюжетами. */
function podborTemy(klass, tema, n, baseSeed) {
  const out = [];
  const used = new Set();
  const urovni = [1, 2, 2, 3];
  for (let i = 0, s = baseSeed; out.length < n && i < 400; i++, s += 13) {
    const z = generirovat(klass, tema, urovni[out.length], s, { excludeIds: used });
    if (used.has(z.syuzhetId)) continue;
    used.add(z.syuzhetId);
    out.push(z);
  }
  return out;
}

/** По одной задаче из каждой названной темы. */
const podborTem = (klass, temy, baseSeed) => temy.map((tema, i) => generirovat(klass, tema, [1, 2, 2, 3][i], baseSeed + i * 17));

const POD = 'Прочитай задачу, запиши решение с пояснениями и ответ.';

function sozdatElementyKlassa(klass, baseSeed) {
  const temy = TEMY[klass];
  const ids = temy.map(([t]) => t);
  const elementy = temy.map(([id, nazv], idx) => {
    const zad = podborTemy(klass, id, 4, baseSeed + idx * 97);
    return {
      id: `k${klass}-${id}`,
      n: `${klass} класс: ${nazv}`,
      alt: `четыре задачи для ${klass} класса по теме «${nazv}» и ответы с решением`,
      t: `${klass} класс: ${nazv.replace('пропорциональность', 'пропорцио\u00adнальность')}`,
      listy: komplekt([`${nazv}, ${klass} класс`, POD, zad, false], [`${nazv}, ${klass} класс`, POD, zad, true]),
    };
  });

  const sm = podborTem(klass, [ids[0], ids[3], ids[7], ids[10]], baseSeed + 1501);
  elementy.push({
    id: `k${klass}-smeshannyy`,
    n: `${klass} класс: смешанный лист`,
    alt: `четыре задачи из разных тем для ${klass} класса и ответы с решением`,
    t: `${klass} класс: смешанный лист`,
    listy: komplekt([`Смешанный лист, ${klass} класс`, POD, sm, false], [`Смешанный лист, ${klass} класс`, POD, sm, true]),
  });

  const v1 = podborTem(klass, [ids[1], ids[4], ids[6], ids[9]], baseSeed + 2101);
  const v2 = podborTem(klass, [ids[2], ids[5], ids[8], ids[11]], baseSeed + 3101);
  elementy.push({
    id: `k${klass}-proverochnaya`,
    n: `${klass} класс: проверочная работа`,
    alt: `два варианта по четыре задачи для ${klass} класса и ответы с решением`,
    t: `${klass} класс: проверочная, 2 варианта`,
    listy: komplekt(
      [`Проверочная, ${klass} класс: вариант 1`, POD, v1, false],
      [`Проверочная, ${klass} класс: вариант 2`, POD, v2, false],
      [`Вариант 1, ${klass} класс`, POD, v1, true],
      [`Вариант 2, ${klass} класс`, POD, v2, true],
    ),
  });
  return elementy;
}

const znak = (klass) => `<rect x="18" y="18" width="84" height="58" rx="4" fill="#d9f2ff" stroke="#222" stroke-width="2"/><text x="60" y="42" font-size="11" font-weight="700" text-anchor="middle" fill="#222">ЗАДАЧИ</text><text x="60" y="61" font-size="13" font-weight="700" text-anchor="middle" fill="#1b4d8a">${klass} класс</text>`;
const sdelatNabor = (klass, baseSeed, cvet) => nabor(
  `zadachi-${klass}-klass`,
  sozdatElementyKlassa(klass, baseSeed),
  [0, 12, 13, cvet],
  [`Задачи, ${klass} класс`, 'с решением и ответами', znak(klass)],
);

export const NABORY = {
  zad565: sdelatNabor(5, 501, '#1b4d8a'),
  zad566: sdelatNabor(6, 701, '#b30062'),
};
