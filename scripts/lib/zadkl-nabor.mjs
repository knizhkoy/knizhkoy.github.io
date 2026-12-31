// Печатные листы А4 для трёх страниц: zadachi-2-klass, zadachi-3-klass, zadachi-4-klass.
// По 14 листов на каждый класс: 12 тематических + 1 смешанный + 1 проверочная на 2 варианта.
import { generirovat, sobratNabor, TEMY } from '../../site/js/engine/zadkl.js';
import { listy } from './chasti-lista.mjs';
import { listyZadach } from '../../site/js/engine/zadkl-list.js';
import { nabor } from './shkola-listy.mjs';

/** Подбирает n задач одной темы с разными syuzhetId и уровнями 1–3. */
function podborTemy(klass, tema, n, baseSeed) {
  const out = [];
  const used = new Set();
  const urovni = [1, 2, 2, 3];
  let s = baseSeed;
  let guard = 0;
  while (out.length < n && guard < 400) {
    const u = urovni[out.length % urovni.length];
    const z = generirovat(klass, tema, u, s);
    s += 13;
    guard++;
    if (used.has(z.syuzhetId)) continue;
    used.add(z.syuzhetId);
    out.push(z);
  }
  return out;
}

/** Подбирает n задач из разных тем с разными syuzhetId. */
function podborRaznyhTem(klass, temyIds, n, baseSeed, usedGlobal = new Set()) {
  const out = [];
  const used = new Set(usedGlobal);
  let s = baseSeed;
  for (let i = 0; i < n; i++) {
    const tema = temyIds[i % temyIds.length];
    const u = i === 0 ? 1 : (i === n - 1 ? 3 : 2);
    let guard = 0;
    let z = null;
    while (guard < 200) {
      const cand = generirovat(klass, tema, u, s);
      s += 17;
      guard++;
      if (!used.has(cand.syuzhetId)) {
        z = cand;
        break;
      }
    }
    if (!z) z = generirovat(klass, tema, u, s);
    used.add(z.syuzhetId);
    usedGlobal.add(z.syuzhetId);
    out.push(z);
  }
  return out;
}

/** Темы: пять задач, если они входят на один лист, иначе четыре. */
function pyat(sobrat) {
  for (const n of [6, 5, 4]) { const z = sobrat(n); if (z.length === n && listyZadach('Задачи', 'под', z).length === 1 && listyZadach('Задачи', 'под', z, true).length === 1) return z; }
  throw new Error('четыре задачи не входят на лист');
}
// ответы без пустых строчек внизу
const dvaChistyh = (f) => listy(() => f(false), () => f(true));
const odin = (nazv, pod, zad, o = false) => listyZadach(nazv, pod, zad, o)[0];
/** Строит массив из 14 листов для заданного класса (12 тем + 1 смешанный + 1 проверочная). */
function sozdatElementy(klass, baseSeed) {
  const temy = TEMY[klass];
  const elementy = [];

  temy.forEach(([id, nazv], idx) => {
    const zad = pyat((n) => podborTemy(klass, id, n, baseSeed + idx * 97));
    elementy.push({
      id: `k${klass}-${id}`,
      n: `Задачи ${klass} класс: ${nazv}`,
      alt: `${zad.length === 4 ? 'четыре задачи' : zad.length === 5 ? 'пять задач' : 'шесть задач'} для ${klass} класса по теме «${nazv}» и лист ответов с решением`,
      t: nazv,
      listy: dvaChistyh((o) => odin(`${nazv.replace('…', '...')}, ${klass} класс`, 'Прочитай условие, запиши решение и ответ', zad, o)),
    });
  });

  const temyIds = temy.map(([t]) => t);
  const usedMixed = new Set();
  const smesh = podborRaznyhTem(klass, [temyIds[0], temyIds[3], temyIds[7], temyIds[10]], 4, baseSeed + 1501, usedMixed);
  elementy.push({
    id: `k${klass}-smeshannyy`,
    n: `Смешанный лист, ${klass} класс`,
    alt: `четыре задачи из разных тем для ${klass} класса и лист ответов с решением`,
    t: 'Смешанный лист (4 темы)',
    listy: dvaChistyh((o) => odin(`Смешанный лист, ${klass} класс`, 'Задачи из разных тем: сначала краткая запись, потом действия', smesh, o)),
  });

  const usedProv = new Set();
  const v1 = podborRaznyhTem(klass, [temyIds[1], temyIds[4], temyIds[6], temyIds[9]], 4, baseSeed + 2101, usedProv);
  const v2 = podborRaznyhTem(klass, [temyIds[2], temyIds[5], temyIds[8], temyIds[11]], 4, baseSeed + 3101, usedProv);
  elementy.push({
    id: `k${klass}-proverochnaya`,
    n: `Проверочная работа, ${klass} класс`,
    alt: `два варианта по четыре задачи для ${klass} класса и лист ответов с решением`,
    t: 'Проверочная: 2 варианта',
    listy: listy(
      () => odin(`Проверочная, ${klass} класс: вариант 1`, 'Реши 4 задачи и запиши полный ответ к каждой', v1, false),
      () => odin(`Проверочная, ${klass} класс: вариант 2`, 'Реши 4 задачи и запиши полный ответ к каждой', v2, false),
      () => odin(`Вариант 1, ${klass} класс`, 'п', v1, true),
      () => odin(`Вариант 2, ${klass} класс`, 'п', v2, true),
    ),
  });

  return elementy;
}

const znak2 = '<rect x="18" y="18" width="84" height="58" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/><text x="60" y="42" font-size="11" font-weight="700" text-anchor="middle" fill="#222">ЗАДАЧИ</text><text x="60" y="61" font-size="13" font-weight="700" text-anchor="middle" fill="#b30062">2 класс</text>';
const znak3 = '<rect x="18" y="18" width="84" height="58" rx="4" fill="#d9f2ff" stroke="#222" stroke-width="2"/><text x="60" y="42" font-size="11" font-weight="700" text-anchor="middle" fill="#222">ЗАДАЧИ</text><text x="60" y="61" font-size="13" font-weight="700" text-anchor="middle" fill="#1b4d8a">3 класс</text>';
const znak4 = '<rect x="18" y="18" width="84" height="58" rx="4" fill="#e1f5e5" stroke="#222" stroke-width="2"/><text x="60" y="42" font-size="11" font-weight="700" text-anchor="middle" fill="#222">ЗАДАЧИ</text><text x="60" y="61" font-size="13" font-weight="700" text-anchor="middle" fill="#1d7a37">4 класс</text>';

export { sobratNabor };

export const NABORY = {
  zadkl2: nabor(
    'zadachi-2-klass',
    sozdatElementy(2, 201),
    [1, 3, 0, '#b30062'],
    ['Задачи, 2 класс', 'с решением и ответами', znak2],
  ),
  zadkl3: nabor(
    'zadachi-3-klass',
    sozdatElementy(3, 401),
    [1, 3, 0, '#1b4d8a'],
    ['Задачи, 3 класс', 'с решением и ответами', znak3],
  ),
  zadkl4: nabor(
    'zadachi-4-klass',
    sozdatElementy(4, 601),
    [1, 3, 0, '#1d7a37'],
    ['Задачи, 4 класс', 'с решением и ответами', znak4],
  ),
};
