// Листы А4 для страниц «Примеры для 5 и 6 класса»: по 16 готовых наборов на класс.
import { listyOtvetov, listyZadaniy, razbitDrobi, risovatStrokuDrob, sgenerirovat, TEMY, znakPosle } from '../../site/js/engine/prim56.js';
import { levo, liniya, listy, OTV, pole, T } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';

const INK = '#222222';
const MUTED = '#555555';
const KEGL = 5.4;

/** Заголовок листа: подзаголовок не мельче 4,6. */
const zagolovok = (t, pod) => [T(t, 105, 17, 6.6), T(pod, 105, 25, 4.6, { c: MUTED })];

/** Набор готовых страниц-списков в листы (копия частей: сборка листа может их дополнять). */
const izStranic = (pages) => listy(...pages.map((p) => () => p.map((q) => ({ ...q }))));

/** Лист заданий по теме и лист ответов с ходом решения. */
const listTema = (nazv, pod, items) => izStranic([...listyZadaniy(items, { nazv, pod }), ...listyOtvetov(items, { nazv })]);

/** Лист «На неделю»: понедельник – пятница, по 4 задания в день. */
function listNedelya(klass, seedBase) {
  const dni = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница'];
  const temy = klass === 5
    ? ['nat-deystviya', 'poryadok-5', 'drobi-slozh', 'des-plus', 'uravneniya-5']
    : ['nod-nok', 'drobi-all-6', 'proporcii-6', 'otr-plus', 'uravneniya-6'];
  const bloki = dni.map((den, i) => ({
    den,
    data: sgenerirovat({ klass, tema: temy[i], trudnost: 'klass', skolko: 4, seed: seedBase + i * 13 }),
  }));

  return (otvety) => () => {
    const out = zagolovok(
      otvety ? `Неделя, ${klass} класс: ответы` : `Задания на неделю, ${klass} класс`,
      otvety ? 'Ответы по дням недели' : 'По 4 задания в день. Отмечай сделанный день галочкой',
    );
    let y = 31;
    for (const b of bloki) {
      out.push(pole(14, y, 182, 47, otvety ? '#fffdf3' : '#f8f6ef', 0.3));
      out.push(levo(`${b.den}. ${b.data.temaNazv}`, 18, y + 6.5, 4.6, { zhirno: true, c: OTV }));
      if (!otvety) out.push(pole(186, y + 2, 7, 7, '#fff', 0.35));
      b.data.items.forEach((p, j) => {
        const px = 18 + (j % 2) * 90;
        const py = y + 16.5 + Math.floor(j / 2) * 21;
        const text = otvety ? `${j + 1}) ${p.otvetStr}` : `${j + 1}) ${p.text}${znakPosle(p)}`;
        const stroki = razbitDrobi(text, 80, KEGL, otvety);
        stroki.forEach((t, n) => out.push(...risovatStrokuDrob(t, px, py + n * 9, KEGL, { c: otvety ? OTV : INK, zhirno: otvety }).list));
        if (!otvety) out.push(liniya(px + 4, py + (stroki.length - 1) * 9 + 8, px + 82, py + (stroki.length - 1) * 9 + 8, 0.2, '#888'));
      });
      y += 49;
    }
    out.push(levo(otvety ? 'Отметь темы, где были ошибки, и повтори их.' : 'В конце недели попроси взрослого проверить все пять дней.', 14, 281, 4.6, { c: MUTED }));
    return out;
  };
}

/** Проверочная работа на 2 варианта: 2 листа заданий + 1 лист ответов. */
function listProverochnaya(klass, seedBase) {
  const temy = klass === 5
    ? ['nat-deystviya', 'poryadok-5', 'uravneniya-5', 'stepen-5', 'drobi-sokr', 'perevod-5', 'drobi-slozh', 'des-plus', 'des-umn', 'des-del']
    : ['nod-nok', 'drobi-all-6', 'drobi-smesh-6', 'proporcii-6', 'procenty-6', 'otr-plus', 'otr-umn', 'raskrytie-6', 'uravneniya-6', 'modul-6'];

  const sobratVar = (seed) => temy.map((tid, idx) => {
    const it = sgenerirovat({ klass, tema: tid, trudnost: 'klass', skolko: 1, seed: seed + idx * 19 }).items[0];
    return { ...it, id: idx + 1 };
  });

  const v1 = sobratVar(seedBase);
  const v2 = sobratVar(seedBase + 211);

  const odinVar = (num, items) => () => {
    const out = zagolovok(`${klass} класс: проверочная, вариант ${num}`, 'Реши все 10 заданий и запиши ответы на линиях');
    out.push(
      levo('Имя', 14, 36, 4.8),
      liniya(25, 37, 118, 37, 0.25, '#888'),
      levo('Дата', 126, 36, 4.8),
      liniya(138, 37, 196, 37, 0.25, '#888'),
    );
    let y = 52;
    for (const p of items) {
      const stroki = razbitDrobi(`${p.id}) ${p.text}${znakPosle(p)}`, 118, KEGL);
      stroki.forEach((t, n) => out.push(...risovatStrokuDrob(t, 14, y + n * 9.5, KEGL, { c: INK }).list));
      out.push(liniya(138, y + 3, 196, y + 3, 0.25, '#888'));
      y += 22.5;
    }
    out.push(levo('Баллы: ______    Что повторить: ____________________________', 14, 281, 4.6, { c: MUTED }));
    return out;
  };

  const otv = () => {
    const out = zagolovok(`Проверочная, ${klass} класс: ответы`, 'Вариант 1 и Вариант 2');
    const drawCol = (title, items, x) => {
      out.push(levo(title, x, 38, 5.4, { zhirno: true, c: OTV }));
      let y = 51;
      for (const p of items) {
        out.push(...risovatStrokuDrob(`${p.id}) ${p.otvetStr}`, x, y, KEGL, { c: OTV, zhirno: true }).list);
        razbitDrobi(p.temaNazv, 82, 4.6).forEach((t, n) => out.push(levo(t, x + 2, y + 7.5 + n * 5.6, 4.6, { c: MUTED })));
        y += 22.5;
      }
    };
    drawCol('Вариант 1', v1, 14);
    drawCol('Вариант 2', v2, 108);
    out.push(levo('Пересчитай задания, в которых ответы не совпали.', 14, 281, 4.6, { c: MUTED }));
    return out;
  };

  return listy(odinVar(1, v1), odinVar(2, v2), otv);
}

/** Смешанный лист: по одному заданию из каждой темы класса. */
function listSmesh(klass, seedBase) {
  const items = TEMY[klass].map((t, idx) => {
    const it = sgenerirovat({ klass, tema: t.id, trudnost: 'klass', skolko: 1, seed: seedBase + idx * 29 }).items[0];
    return { ...it, id: idx + 1 };
  });
  return listTema(`Смешанный лист, ${klass} класс`, 'По одному заданию из каждой темы', items);
}

/** Памятка с главными правилами класса (1 лист). */
function listPamyatka(klass) {
  const rows = klass === 5
    ? [
      ['Порядок действий', '48 + (36 − 12) : 6 = 52', 'Скобки, потом · и :, потом + и −'],
      ['Степень числа', '6² = 36, 3³ = 27', 'Число умножают на себя'],
      ['Сокращение дроби', '18/24 = 3/4', 'Дели верх и низ на одно число'],
      ['Целая часть', '17/5 = 3 2/5', 'Дели с остатком'],
      ['Равные знаменатели', '5/8 + 7/8 = 1 1/2', 'Считай только числители'],
      ['Смешанные числа', '5 1/4 − 2 3/4 = 2 1/2', 'Займи единицу у целой части'],
      ['Десятичные: + и −', '4,70 + 1,85 = 6,55', 'Запятая под запятой'],
      ['Десятичные: ·', '2,4 · 1,5 = 3,6', 'Считай знаки после запятой'],
      ['Десятичные: деление', '7,2 : 0,9 = 72 : 9 = 8', 'Сдвинь запятую в обоих числах'],
      ['Округление', '3,468 ≈ 3,5', 'При 5–9 прибавь 1 к разряду'],
    ]
    : [
      ['НОД и НОК', 'НОД(12, 18) = 6, НОК(12, 18) = 36', 'Разложи на простые множители'],
      ['Разные знаменатели', '2/3 + 1/4 = 11/12', 'Найди общий знаменатель'],
      ['Деление дробей', '5/6 : 5/12 = 2', 'Умножай на перевёрнутую дробь'],
      ['Смешанные: · и :', '1 1/2 · 2 2/3 = 4', 'Переведи в неправильные дроби'],
      ['Пропорция', 'x/6 = 10/15, x = 4', 'Перемножь по диагонали и раздели'],
      ['Число по проценту', '20% числа – это 16, число 80', 'Раздели на проценты, умножь на 100'],
      ['Числа разных знаков', '−7 + 12 = 5', 'Вычти модули, знак – от большего'],
      ['Умножение знаков', '(−6) · (−5) = 30', 'Одинаковые знаки дают плюс'],
      ['Раскрытие скобок', '14 − (8 − 5) = 11', 'Минус меняет знаки внутри'],
      ['Модуль числа', '|−7| + |−3| = 10', 'Модуль не бывает отрицательным'],
    ];

  return () => {
    const out = zagolovok(`Памятка по математике, ${klass} класс`, 'Главные правила и образцы на одном листе');
    const shir = [52, 66, 64];
    const xs = [14, 66, 132];
    const verh = 34;
    const shapka = 11;
    const vys = 22;
    out.push(pole(14, verh, 182, shapka, '#ffe27a'));
    ['Тема', 'Образец', 'На что смотреть'].forEach((t, i) => out.push(levo(t, xs[i] + 2.5, verh + 7.5, 4.8, { zhirno: true })));
    rows.forEach((row, r) => {
      const y = verh + shapka + r * vys;
      if (r % 2) out.push(pole(14, y, 182, vys, '#f6f3e8'));
      row.forEach((cell, i) => {
        const size = i === 1 ? KEGL : 4.6;
        const lines = razbitDrobi(cell, shir[i] - 5, size);
        const shag = i === 1 ? 10 : 7;
        const y0 = y + vys / 2 + 1.8 - ((lines.length - 1) * shag) / 2;
        lines.forEach((t, n) => out.push(...risovatStrokuDrob(t, xs[i] + 2.5, y0 + n * shag, size, { c: INK }).list));
      });
    });
    const niz = verh + shapka + rows.length * vys;
    for (let r = 0; r <= rows.length; r++) out.push(liniya(14, verh + shapka + r * vys, 196, verh + shapka + r * vys, 0.3));
    out.push(liniya(14, verh, 196, verh, 0.5));
    for (const x of [14, 66, 132, 196]) out.push(liniya(x, verh, x, niz, 0.3));
    out.push(levo('Держи памятку рядом, когда решаешь дома или на уроке.', 14, niz + 9, 4.8, { zhirno: true, c: OTV }));
    out.push(levo('Проверяй каждый ответ обратным действием.', 14, 281, 4.6, { c: MUTED }));
    return out;
  };
}

/** Собирает ровно 16 наборов для указанного класса. */
function makeKlassNabory(klass) {
  const pref = `k${klass}`;
  const L = TEMY[klass].map((t, i) => {
    const data = sgenerirovat({ klass, tema: t.id, trudnost: 'klass', skolko: 12, seed: klass * 1000 + (i + 1) * 41 });
    return {
      id: `${pref}-${t.id}`,
      n: `${t.nazv}, ${klass} класс`,
      alt: `${klass} класс: ${t.opis.toLowerCase()} – задания и ответы`,
      t: `${t.nazv}: 12 с ответами`,
      listy: listTema(`${klass} класс · ${t.nazv}`, t.podp, data.items),
    };
  });

  const nedelya = listNedelya(klass, klass * 2100 + 17);
  L.push(
    {
      id: `${pref}-nedelya`,
      n: `Задания на неделю, ${klass} класс`,
      alt: `${klass} класс: задания с понедельника по пятницу и ответы`,
      t: `${klass} класс: пн–пт с ответами`,
      listy: listy(nedelya(false), nedelya(true)),
    },
    {
      id: `${pref}-proverochnaya`,
      n: `Проверочная работа на 2 варианта, ${klass} класс`,
      alt: `${klass} класс: два варианта проверочной работы и ответы`,
      t: `${klass} класс: 2 варианта и ответы`,
      listy: listProverochnaya(klass, klass * 3100 + 31),
    },
    {
      id: `${pref}-smeshannyy`,
      n: `Смешанный лист по всем темам, ${klass} класс`,
      alt: `${klass} класс: по одному заданию из каждой темы и ответы`,
      t: `${klass} класс: все темы с ответами`,
      listy: listSmesh(klass, klass * 4100 + 53),
    },
    {
      id: `${pref}-pamyatka`,
      n: `Памятка по математике, ${klass} класс`,
      alt: `${klass} класс: главные правила и образцы на одном листе`,
      t: `${klass} класс: памятка с правилами`,
      listy: listy(listPamyatka(klass)),
    },
  );

  return L;
}

const znak = (klass, expr) =>
  `<rect x="18" y="18" width="84" height="58" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/>` +
  `<text x="60" y="42" font-size="13" font-weight="700" text-anchor="middle" fill="#222">${expr}</text>` +
  `<text x="60" y="64" font-size="11" font-weight="700" text-anchor="middle" fill="#b30062">${klass} класс</text>`;

const L5 = makeKlassNabory(5);
const L6 = makeKlassNabory(6);

const prim565 = nabor('primery-5-klass', L5, [0, 6, 15, '#2a5db0'], ['Примеры', '5 класс', znak(5, '5,2 + 1,8')]);
const prim566 = nabor('primery-6-klass', L6, [0, 5, 15, '#b30062'], ['Примеры', '6 класс', znak(6, '−7 + 12 = 5')]);

export const NABORY = { prim565, prim566 };
