// Листы А4 для страницы «ВПР по истории 8 класс 2027»: 5 наборов через listy / nabor / vpr-potok.
import {
  DATES_TABLE, gotovyyVariant, META, monumentSvgs, SCALE, STRUCTURE,
  svgZadaniya, TERMS_TABLE, WEEKLY_PLAN,
} from '../../site/js/engine/vprist8.js';
import { abzac, levo, listy, OTV, pamyatka, pole, T, tablica, zagolovok } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';
import { bally, naTy } from './vpru-listy.mjs';
import { abzacD, mestoOtveta, podval, prostorno, shapkaVarianta, stranicy, svgNaList } from './vpr-potok.mjs';

const SHIR = 172;
const SER = '#777';
// Карта для печати: метки – белые кружки с тёмной цифрой, без цветных ореолов.
const dlyaPechati = (svg) => svg.replace(/<circle[^>]*fill-opacity[^>]*\/>/g, '').replace(/(<circle[^>]*fill=)"#b30062"( stroke=)"#fff"/g, '$1"#ffffff"$2"#222"').replace(/(<text[^>]*fill=)"#fff"/g, '$1"#222"').replace('Нажмите на карту, чтобы поставить метки 1 и 2', 'Поставь на карте точки 1 и 2');

function renderMonumentsRow(task, y0) {
  const list = monumentSvgs(task);
  const out = [];
  const w = 78;
  const h = (w * 140) / 220;
  let y = y0;
  for (let i = 0; i < 4; i++) {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 18 + col * (w + 14);
    const yy = y0 + row * (h + 9);
    const r = svgNaList(list[i].svg, x, yy, w);
    out.push(...r.chasti);
    out.push(T(String(list[i].num), x + w / 2, r.niz + 4.8, 4.2, { zhirno: true }));
    y = Math.max(y, r.niz + 7.5);
  }
  return { chasti: out, niz: y };
}

function listyVarianta(vi, strok) {
  const bloki = gotovyyVariant(vi).map((t) => (y0) => {
    const out = [];
    let q = y0 + 3.2;
    if (t.excerpt) {
      q += 2;
      const ex = abzacD(t.excerpt, 16, q, SHIR, 4.2, { c: '#333' });
      out.push(pole(13, q - 5.4, SHIR + 6, ex.niz - q + 3.4, '#faf7ef', 0.25));
      out.push(...ex.chasti);
      q = ex.niz + 4.6;
    }
    const lines = naTy(t.prompt).split('\n');
    lines.forEach((s, i, arr) => {
      const txt = `${i ? '' : `${t.type}. `}${s}${i === 0 ? ` (${bally(t.maxPoints)})` : ''}`;
      const a = abzacD(txt, i ? 19 : 14, q, i ? SHIR - 2 : SHIR + 4, 4.35);
      out.push(...a.chasti);
      q = a.niz;
    });
    let y = q;
    if (t.svgKind === 'monuments4') {
      const mr = renderMonumentsRow(t, y + 1);
      out.push(...mr.chasti);
      y = mr.niz;
    } else if (t.type === '4') {
      // Пустая контурная карта для задания № 4
      const r = svgNaList(dlyaPechati(svgZadaniya(t, { userPoints: [], showAnswers: false })), 16, y + 1, 162);
      out.push(...r.chasti);
      y = r.niz + 1;
    } else if (t.svgKind === 'map') {
      const r = svgNaList(dlyaPechati(svgZadaniya(t)), 16, y + 1, 162);
      out.push(...r.chasti);
      y = r.niz + 1;
    } else if (t.svgKind === 'source2') {
      const r = svgNaList(svgZadaniya(t), 48, y + 1, 110);
      out.push(...r.chasti);
      y = r.niz + 1;
    } else if (t.svgKind === 'task10') {
      const r = svgNaList(svgZadaniya(t), 52, y + 1, 102);
      out.push(...r.chasti);
      y = r.niz + 1;
    }
    const sCount = (t.type === '5' || t.type === '6' || t.type === '9' || t.type === '10')
      ? Math.max(strok, 3)
      : t.type === '4'
        ? 1
        : Math.max(1, Math.min(strok, 2));
    const m = mestoOtveta(18, y, 196, sCount, t.type === '4' ? 'Отметил(а) на карте:' : 'Ответ:');
    out.push(...m.chasti);
    return { chasti: out, niz: m.niz };
  });

  return stranicy(
    shapkaVarianta(
      `ВПР · История · 8 класс · Вариант ${vi + 1}`,
      'На всю работу – 45 минут (1 урок). Выполняй задания по порядку.'
    ),
    bloki
  ).map((page, idx, arr) => [...page, podval(`Вариант ${vi + 1} · лист ${idx + 1} из ${arr.length}`)]);
}

const variantyPages = [0, 1, 2, 3].flatMap((vi) =>
  prostorno((n) => listyVarianta(vi, n), 3, 1).map((l) => () => l)
);

// Ответы к варианту: 2 листа на вариант (таблица + карта ответа для № 4 и образцы)
function stranicaOtvetyTab(vi) {
  const all = gotovyyVariant(vi);
  const out = zagolovok(
    `Ответы и баллы · Вариант ${vi + 1}`,
    `Максимум ${META.maxPoints} баллов · 0–4: «2», 5–9: «3», 10–14: «4», 15–18: «5»`
  );
  let ry = 35;
  out.push(pole(12, ry, 186, 9, '#ffe27a', 0.35));
  out.push(T('№', 20, ry + 6.1, 4.0, { zhirno: true }));
  out.push(levo('Правильный ответ / ориентир', 31, ry + 6.1, 4.0, { zhirno: true }));
  out.push(T('Балл', 187, ry + 6.1, 4.0, { zhirno: true }));
  ry += 9;
  for (let i = 0; i < all.length; i++) {
    const t = all[i];
    const vys = abzac(t.displayAnswer, 31, 0, 141, 4.0, { shag: 5.4 }).niz; const rh = Math.max(12.5, vys + 5);
    const ab = abzac(t.displayAnswer, 31, ry + (rh - vys + 5.4) / 2 + 1.5, 141, 4.0, { c: OTV, shag: 5.4 });
    if (i % 2 === 1) out.push(pole(12, ry, 186, rh, '#f6f3e8', 0));
    out.push(pole(12, ry, 186, rh, 'none', 0.25));
    out.push(T(t.type, 20, ry + rh / 2 + 1.5, 4.0, { zhirno: true }));
    out.push(...ab.chasti);
    out.push(T(String(t.maxPoints), 187, ry + rh / 2 + 1.5, 4.0, { zhirno: true }));
    ry += rh;
  }
  const noteY = ry + 8;
  const ramka = out.length;
  out.push(levo('Как проверять (по описанию ВПР 2027 года):', 16, noteY + 8, 4.2, { zhirno: true, c: OTV }));
  const notes = [
    '• Задания № 1, 2, 3 и 8: по 1 баллу за точный ответ.',
    '• Задание № 4 (карта): 2 балла за 2 верных объекта, 1 балл за 1 объект (карта с ответом на следующем листе).',
    '• Задание № 7: 2 балла без ошибок, 1 балл за одну ошибку, 0 баллов за две ошибки (порядок цифр не важен).',
    '• Задания № 5, 6 (до 2 б.) и № 9, 10 (до 3 б.): сравни свой текст с образцом на следующем листе.',
  ];
  let ny = noteY + 16;
  for (const s of notes) {
    const a = abzac(s, 16, ny, SHIR, 3.9);
    out.push(...a.chasti);
    ny = a.niz + 2;
  }
  ny += 4;
  out.push(levo(`Итог: ____ из ${META.maxPoints} баллов · отметка: ____`, 16, ny, 4.4, { c: OTV, zhirno: true }));
  out.splice(ramka, 0, pole(12, noteY, 186, ny - noteY + 5, '#fffdf3', 0.35));
  out.push(T(`Ключ к варианту ${vi + 1} · лист 1 из 2`, 105, 286, 3.4, { c: SER }));
  return out;
}

function stranicaOtvetyKarta(vi) {
  const all = gotovyyVariant(vi);
  const t4 = all.find((t) => t.type === '4');
  const openTasks = all.filter((t) => t.type === '5' || t.type === '6' || t.type === '9' || t.type === '10');
  const out = zagolovok(
    `Карта ответа и образцы · Вариант ${vi + 1}`,
    'Правильные объекты к заданию № 4 и образцы для № 5, 6, 9, 10'
  );
  let y = 34;
  out.push(levo(`Задание 4. ${t4.displayAnswer}`, 14, y, 4.3, { zhirno: true, c: OTV }));
  y += 4;
  const r = svgNaList(dlyaPechati(svgZadaniya(t4, { showAnswers: true })), 18, y, 168);
  out.push(...r.chasti);
  y = r.niz + 8;

  for (const t of openTasks) {
    out.push(levo(`Задание ${t.type} (до ${t.maxPoints} б.)`, 14, y, 4.2, { zhirno: true, c: OTV }));
    y += 5.5;
    const a = abzac(t.sample, 14, y, SHIR + 8, 4.0);
    out.push(...a.chasti);
    y = a.niz + 5;
  }
  out.push(T(`Ключ к варианту ${vi + 1} · лист 2 из 2`, 105, 286, 3.4, { c: SER }));
  return out;
}

// Бланк «Мои баллы по номерам»
function listBlank() {
  const out = zagolovok(
    'Бланк «Мои баллы по номерам»',
    'Отмечай баллы после каждого пробного варианта ВПР по истории (8 класс)'
  );
  const rows = [
    ['№', 'Проверяемое умение', 'Ур.', 'Макс.', 'В1', 'В2', 'В3', 'В4'],
    ...STRUCTURE.map(([num, topic, pts, lvl]) => [num, topic, lvl, String(pts), '', '', '', '']),
    ['Σ', 'Всего баллов', '', String(META.maxPoints), '', '', '', ''],
  ];
  const tb = tablica(12, 34, [12, 92, 12, 14, 14, 14, 14, 14], 15, rows, {
    size: 3.9,
    levyy: [1],
    shapka: 10,
  });
  out.push(...tb.chasti);
  const scaleY = Math.max(tb.niz + 8, 224);
  out.push(pole(12, scaleY, 186, 276 - scaleY, '#fffdf3', 0.35));
  out.push(levo('Шкала перевода баллов (по описанию ВПР 2027 года):', 16, scaleY + 9, 4.2, { zhirno: true, c: OTV }));
  out.push(levo(SCALE.map((s) => `${s.min}–${s.max}: «${s.mark}»`).join(' · '), 16, scaleY + 19, 4.3, { zhirno: true }));
  out.push(levo('Время работы: 1 урок (45 минут). Повышенный уровень: № 9 (3 б.).', 16, scaleY + 29, 3.9));
  out.push(levo('Цель на следующий вариант: _______________________________', 16, scaleY + 41, 4.0));
  out.push(T('Бланк самопроверки', 105, 286, 3.4, { c: SER }));
  return out;
}

// Памятка: даты, правители, понятия XVIII века и шкала
const listPamyatka = () => {
  const out = zagolovok('Памятка · История 8 класс (XVIII век)', 'Главные даты, правители и понятия для ВПР 2027');
  const dRows = [
    ['Дата', 'Событие / правитель'],
    ...DATES_TABLE.slice(0, 14),
  ];
  const tb1 = tablica(12, 33, [34, 152], 8.6, dRows, { size: 3.8, levyy: [1], shapka: 8.6 });
  out.push(...tb1.chasti);

  const tRows = [
    ['Понятие', 'Краткое значение'],
    ...TERMS_TABLE.slice(0, 8),
  ];
  const tb2 = tablica(12, tb1.niz + 5, [48, 138], 8.8, tRows, { size: 3.8, levyy: [1], shapka: 8.6 });
  out.push(...tb2.chasti);

  const sy = Math.min(Math.max(tb2.niz + 5, 252), 262);
  out.push(pole(12, sy, 186, 18, '#fff3c9', 0.35));
  out.push(levo(`Шкала ВПР 2027 (18 б.): ${SCALE.map((s) => `${s.min}–${s.max} «${s.mark}»`).join(' · ')}`, 16, sy + 11, 4.0, { zhirno: true }));
  out.push(T('Памятка для подготовки', 105, 286, 3.4, { c: SER }));
  return out;
};

// План подготовки на 8 недель
function listPlan() {
  const out = zagolovok(
    'План подготовки на 8 недель',
    'Отмечай галочкой каждую выполненную неделю перед ВПР по истории'
  );
  const rows = [
    ['Неделя', 'Что разобрать', 'Готово'],
    ...WEEKLY_PLAN.map(([w, txt]) => [w, txt, '']),
  ];
  const tb = tablica(12, 34, [28, 134, 24], 18.5, rows, {
    size: 4.0,
    levyy: [1],
    shapka: 10,
  });
  out.push(...tb.chasti);
  WEEKLY_PLAN.forEach((_, i) => out.push(pole(183, 34 + 10 + i * 18.5 + 5.5, 7, 7, 'none', 0.35)));
  const boxY = Math.max(tb.niz + 8, 206);
  out.push(pole(12, boxY, 186, 276 - boxY, '#fffdf3', 0.35));
  out.push(levo('Как готовиться к работе дома:', 16, boxY + 9, 4.3, { zhirno: true, c: OTV }));
  const tips = [
    '1. Раз в неделю разбирай 10–15 дат и 3–4 памятника культуры XVIII в.',
    '2. Тренируй контурную карту: ищи города по рекам и берегам морей.',
    '3. Для заданий № 5, 6, 9 и 10 всегда записывай ответ полными фразами.',
    '4. На 8-й неделе реши целый вариант ровно за 45 минут без подсказок.',
  ];
  let ty = boxY + 18;
  for (const s of tips) {
    const a = abzac(s, 16, ty, SHIR, 4.0);
    out.push(...a.chasti);
    ty = a.niz + 2.5;
  }
  out.push(levo('Дата моей работы: ____________________', 16, 268, 4.2, { zhirno: true }));
  out.push(T('План подготовки на 8 недель', 105, 286, 3.4, { c: SER }));
  return out;
}

const iconSvg = `<rect x="24" y="18" width="72" height="58" fill="#ffe27a" stroke="#222" stroke-width="2"/><text x="60" y="44" font-size="14" font-weight="700" text-anchor="middle" fill="#222">ВПР</text><text x="60" y="64" font-size="11" font-weight="700" text-anchor="middle" fill="#b30062">История 8</text>`;

export const NABORY = {
  vprist8: nabor(
    'vpr-po-istorii-8-klass',
    [
      {
        id: 'varianty',
        n: 'ВПР по истории 8 класс: 4 варианта А4',
        alt: 'четыре чёрно-белых варианта с пустыми контурными картами и местом для ответов',
        t: '4 варианта с местом для ответа',
        listy: listy(...variantyPages),
      },
      {
        id: 'otvety',
        n: 'ВПР по истории 8 класс: ответы и карты с отметками',
        alt: 'ответы, критерии и карты с ответами к четырём вариантам',
        t: 'Ответы и карты (8 листов)',
        listy: listy(
          () => stranicaOtvetyTab(0), () => stranicaOtvetyKarta(0),
          () => stranicaOtvetyTab(1), () => stranicaOtvetyKarta(1),
          () => stranicaOtvetyTab(2), () => stranicaOtvetyKarta(2),
          () => stranicaOtvetyTab(3), () => stranicaOtvetyKarta(3)
        ),
      },
      {
        id: 'blank',
        n: 'ВПР по истории 8 класс: бланк «Мои баллы»',
        alt: 'таблица баллов по десяти заданиям и шкала перевода в отметку',
        t: 'Бланк «Мои баллы» (1 лист)',
        listy: listy(listBlank),
      },
      {
        id: 'pamyatka',
        n: 'ВПР по истории 8 класс: памятка XVIII века',
        alt: 'главные даты, правители и понятия XVIII века на одном листе',
        t: 'Памятка XVIII века (1 лист)',
        listy: listy(listPamyatka),
      },
      {
        id: 'plan',
        n: 'ВПР по истории 8 класс: план подготовки на 8 недель',
        alt: 'понедельный план подготовки с отметками',
        t: 'План на 8 недель (1 лист)',
        listy: listy(listPlan),
      },
    ],
    [0, 1, 3, '#b30062'],
    ['ВПР 2027', 'история 8 кл.', iconSvg]
  ),
};
