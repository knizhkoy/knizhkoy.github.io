// Набор из 16 печатных листов А4 для страницы zadachi-1-klass.
import { generirovat, TEMY } from '../../site/js/engine/zadk1.js';
import {
  kartochkiList,
  listyZadach,
  pamyatkaList,
  pridumayList,
} from '../../site/js/engine/zadk1-list.js';
import { listy } from './chasti-lista.mjs';
import { dva, nabor } from './shkola-listy.mjs';

function podborTemy(tema, n, uroven, baseSeed) {
  const out = [];
  const used = new Set();
  let s = baseSeed;
  let guard = 0;
  while (out.length < n && guard < 300) {
    const z = generirovat(tema, uroven, s);
    s += 19;
    guard++;
    if (used.has(z.syuzhetId)) continue;
    used.add(z.syuzhetId);
    out.push(z);
  }
  return out;
}

function podborRaznyh(temyIds, n, uroven, baseSeed, usedGlobal = new Set()) {
  const out = [];
  let s = baseSeed;
  for (let i = 0; i < n; i++) {
    const tema = temyIds[i % temyIds.length];
    let z = null;
    for (let g = 0; g < 120; g++) {
      const cand = generirovat(tema, uroven, s);
      s += 23;
      if (!usedGlobal.has(cand.syuzhetId)) {
        z = cand;
        break;
      }
    }
    if (!z) z = generirovat(tema, uroven, s);
    usedGlobal.add(z.syuzhetId);
    out.push(z);
  }
  return out;
}

const elementi = [];

// 1–10: тематические листы (по 4 задачи + ответы)
TEMY.forEach(([id, nazv], idx) => {
  const uroven = id === 'dva' ? 10 : (idx % 3 === 0 ? 5 : 10);
  const zad = podborTemy(id, 4, uroven, 301 + idx * 113);
  elementi.push({
    id: `t-${id}`,
    n: `Задачи 1 класс: ${nazv}`,
    alt: `четыре задачи для 1 класса по теме «${nazv}» с клетками и лист ответов`,
    t: nazv,
    listy: dva((o) => listyZadach(`${nazv}, 1 класс`, 'Посмотри на рисунок, реши в клетках и запиши ответ', zad, o)[0]),
  });
});

// 11: Задачи до 10
const zDo10 = podborRaznyh(['summa', 'ostatok', 'bolshe', 'sravnenie'], 4, 10, 2111);
elementi.push({
  id: 'do-10',
  n: 'Задачи до 10, 1 класс',
  alt: 'четыре разные задачи в пределах 10 с рисунками и лист ответов',
  t: 'Сборник до 10',
  listy: dva((o) => listyZadach('Задачи до 10, 1 класс', 'Реши 4 задачи: сначала рисунок, потом пример и ответ', zDo10, o)[0]),
});

// 12: Задачи до 20 с переходом через десяток
const zDo20 = podborRaznyh(['summa', 'ostatok', 'bolshe', 'bylo'], 4, 20, 2411);
elementi.push({
  id: 'do-20',
  n: 'Задачи до 20, 1 класс',
  alt: 'четыре задачи с переходом через десяток до 20 и лист ответов',
  t: 'Сборник до 20',
  listy: dva((o) => listyZadach('Задачи до 20, 1 класс', 'Посчитай с переходом через десяток и запиши ответ', zDo20, o)[0]),
});

// 13: Карточки для разрезания (8 шт.)
const zKart = podborRaznyh(TEMY.map(([t]) => t).slice(0, 8), 8, 10, 3107);
elementi.push({
  id: 'kartochki',
  n: 'Карточки для разрезания, 1 класс',
  alt: 'восемь карточек с задачами для разрезания и лист ответов',
  t: 'Карточки (8 шт.)',
  listy: dva((o) => kartochkiList(zKart, o)),
});

// 14: Придумай задачу по рисунку
const zPrid = podborRaznyh(['summa', 'ostatok', 'dve', 'sravnenie'], 4, 10, 4111);
elementi.push({
  id: 'pridumay',
  n: 'Придумай задачу по рисунку, 1 класс',
  alt: 'четыре рисунка для составления своих задач и образцы ответов',
  t: 'Придумай по рисунку',
  listy: dva((o) => pridumayList(zPrid, o)),
});

// 15: Проверочная на 2 варианта
const usedProv = new Set();
const v1 = podborRaznyh(['summa', 'ostatok', 'bolshe', 'sravnenie'], 4, 10, 5101, usedProv);
const v2 = podborRaznyh(['summa', 'ostatok', 'menshe', 'bylo'], 4, 10, 6101, usedProv);
elementi.push({
  id: 'proverochnaya',
  n: 'Проверочная работа, 1 класс',
  alt: 'два варианта по четыре задачи для 1 класса и листы ответов',
  t: 'Проверочная: 2 варианта',
  listy: listy(
    () => listyZadach('Проверочная, 1 класс: вариант 1', 'Реши 4 задачи и запиши ответ', v1, false)[0],
    () => listyZadach('Проверочная, 1 класс: вариант 2', 'Реши 4 задачи и запиши ответ', v2, false)[0],
    () => listyZadach('Вариант 1, 1 класс', 'Проверь решение и ответ', v1, true)[0],
    () => listyZadach('Вариант 2, 1 класс', 'Проверь решение и ответ', v2, true)[0],
  ),
});

// 16: Памятка А4
elementi.push({
  id: 'pamyatka',
  n: 'Памятка: как решать задачи, 1 класс',
  alt: 'памятка на одном листе А4 с частями задачи, выбором знака и схемами из кружков',
  t: 'Памятка на одном листе',
  listy: listy(() => pamyatkaList()),
});

const znak1 = '<rect x="18" y="18" width="84" height="58" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/><text x="60" y="42" font-size="11" font-weight="700" text-anchor="middle" fill="#222">ЗАДАЧИ</text><text x="60" y="61" font-size="13" font-weight="700" text-anchor="middle" fill="#b30062">1 класс</text>';

export const NABORY = {
  zadk1: nabor(
    'zadachi-1-klass',
    elementi,
    [0, 1, 15, '#b30062'],
    ['Задачи, 1 класс', 'с решением и ответами', znak1],
  ),
};
