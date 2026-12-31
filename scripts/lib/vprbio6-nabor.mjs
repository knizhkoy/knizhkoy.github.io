// Листы А4 для страницы «ВПР по биологии 6 класс»: 5 наборов, строго через listy / nabor / vpr-potok.
import { META, STRUCTURE, WEEKLY_PLAN } from '../../site/js/engine/vprbio6-dannye.js';
import { ballySlovo, gotovyyVariant, svgZadaniya } from '../../site/js/engine/vprbio6.js';
import { abzac, levo, listy, OTV, pamyatka, pole, T, tablica, zagolovok } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';
import { abzacD, listyOtvetov, mestoOtveta, prostorno, shapkaVarianta, stranicy, svgNaList } from './vpr-potok.mjs';

const SHIR = 172;
const SER = '#777';

function listyVarianta(vi, strok) {
  const bloki = gotovyyVariant(vi).map((t) => (y0) => {
    const out = [];
    const lines = t.prompt.split('\n');
    const a = abzacD(`${t.type}. ${lines[0]} (${ballySlovo(t.points)})`, 14, y0 + 3.2, SHIR, 4.75);
    out.push(...a.chasti);
    let y = a.niz - 1.2;

    if (lines.length > 1) {
      for (const ln of lines.slice(1)) {
        const c = abzac(ln.trim(), 18, y + 2.5, SHIR - 6, 3.8);
        out.push(...c.chasti);
        y = c.niz - 1.2;
      }
      y += 1.0;
    }

    if (t.table) {
      const cols = t.table.head.length;
      const colW = Math.floor(156 / cols);
      const widths = t.table.head.map(() => colW);
      const rows = [t.table.head, ...t.table.rows];
      const tb = tablica(18, y + 1.5, widths, 7.2, rows, { size: 3.5, levyy: [0], shapka: 7.5 });
      out.push(...tb.chasti);
      y = tb.niz + 1.5;
    }

    if (t.svgType) {
      const r = svgNaList(svgZadaniya(t), 18, y + 1.0, 82);
      out.push(...r.chasti);
      y = r.niz - 0.5;
    }

    const m = mestoOtveta(18, y, 186, t.auto ? 0 : Math.min(strok, 3));
    out.push(...m.chasti);
    return { chasti: out, niz: m.niz };
  });

  return stranicy(
    shapkaVarianta(`ВПР · Биология, 6 класс · Вариант ${vi + 1}`, 'По описанию ВПР 2027 года · Часть 1 (1–8): 45 мин, часть 2 (9–16): 45 мин'),
    bloki,
    { niz: 280, mezh: 5.5, bolshe: 20 }
  ).map((l) => [...l, T(`Вариант ${vi + 1}`, 105, 286, 3.4, { c: SER })]);
}

const variantyPages = [0, 1, 2, 3].flatMap((vi) => prostorno((n) => listyVarianta(vi, n), 3, 1).map((l) => () => l));

// Ответы к вариантам: полностью, без сокращений
const otvetyPages = [0, 1, 2, 3].flatMap((vi) => listyOtvetov(gotovyyVariant(vi), { nazv: `Ответы и баллы · Вариант ${vi + 1}`, pod: `Максимум ${META.maxPoints} балл · 0–10: «2», 11–22: «3», 23–33: «4», 34–41: «5»`, itog: 'Твой итог: ____ из 41 балла · отметка: ____', klyuch: `Ключ к варианту ${vi + 1}` }));

// Бланк «Мои баллы»
function listBlank() {
  const out = zagolovok(
    'Бланк «Мои баллы» · ВПР 6 класс',
    'Записывай баллы после каждого пробного варианта (описание ВПР 2027 года)'
  );
  const rows = [
    ['№', 'Что проверяется', 'Макс.', 'В1', 'В2', 'В3', 'В4'],
    ...STRUCTURE.map(([num, topic, pts]) => [num, topic, pts, '', '', '', '']),
    ['Σ', 'Всего за работу (часть 1 + часть 2)', '41', '', '', '', ''],
  ];
  const tb = tablica(12, 34, [12, 104, 14, 14, 14, 14, 14], 10.6, rows, {
    size: 3.45,
    levyy: [1],
    shapka: 9,
  });
  out.push(...tb.chasti);
  const scaleY = Math.max(tb.niz + 8, 224);
  out.push(pole(12, scaleY, 186, 278 - scaleY, '#fffdf3', 0.35));
  out.push(levo('Шкала перевода первичных баллов в отметку (всего 41 балл):', 18, scaleY + 9, 4.1, { zhirno: true, c: OTV }));
  out.push(levo('0–10: «2» · 11–22: «3» · 23–33: «4» · 34–41: «5»', 18, scaleY + 19, 4.2, { zhirno: true }));
  out.push(levo('Цель на следующий вариант: ______________________________', 18, scaleY + 31, 3.9));
  out.push(T('Бланк самопроверки', 105, 286, 3.4, { c: SER }));
  return out;
}

// Памятка с правилами 6 класса
const listPamyatka = () => pamyatka('Памятка · Биология 6 класс', [
  ['Растительная клетка и пластиды', [
    'Только у растений есть твёрдая целлюлозная стенка, крупная вакуоль с клеточным соком и пластиды.',
    ['Хлоропласты – фотосинтез · Хромопласты – окраска', 'Лейкопласты – запас крахмала'],
  ]],
  ['Ткани растений', [
    'Покровная (кожица, пробка) – защита; образовательная (камбий, конус нарастания) – рост;',
    'механическая – прочность; проводящая (сосуды древесины и луб) – транспорт; основная – фотосинтез и запас.',
  ]],
  ['Два главных процесса листа', [
    'Фотосинтез (на свету): поглощает CO₂ и воду, выделяет O₂ и создаёт крахмал.',
    'Дыхание (днём и ночью): поглощает O₂, выделяет CO₂ и освобождает энергию.',
  ]],
  ['Транспорт веществ и испарение', [
    ['Древесина (сосуды): вода и соли вверх', 'Луб (ситовидные трубки): органика вниз'],
    'Испарение воды (транспирация) идёт через устьица листа и защищает его от перегрева.',
  ]],
  ['Однодольные и двудольные растения', [
    'Однодольные (пшеница, лук): 1 семядоля, мочковатая корневая система, параллельное или дуговое жилкование.',
    'Двудольные (фасоль, берёза): 2 семядоли, стержневая корневая система, сетчатое жилкование.',
  ]],
  ['Цветок, плод, семя', [
    'Главные части цветка – тычинки (пыльца) и пестик (завязь с семязачатками).',
    'Из завязи развивается плод, из семязачатка – семя. Для прорастания нужны вода, кислород и тепло.',
  ]],
  ['Шкала перевода баллов ВПР 2027 (всего 41 балл)', [
    ['0–10: «2» · 11–22: «3» · 23–33: «4» · 34–41: «5»'],
  ]],
], { size: 4.6, verh: 33, niz: 280 });

// План подготовки на 6 недель
function listPlan() {
  const out = zagolovok(
    'План подготовки на 6 недель',
    'Отмечай галочкой каждую неделю перед ВПР по биологии 6 класс (2027)'
  );
  const rows = [
    ['Неделя', 'Темы и номера заданий', 'Готово'],
    ...WEEKLY_PLAN.map(([w, txt]) => [w, txt, '']),
  ];
  const tb = tablica(12, 36, [28, 134, 24], 24, rows, {
    size: 4.0,
    levyy: [1],
    shapka: 10,
  });
  out.push(...tb.chasti);
  WEEKLY_PLAN.forEach((_, i) => out.push(pole(183, 36 + 10 + i * 24 + 8.5, 7, 7, 'none', 0.35)));
  const boxY = Math.max(tb.niz + 8, 200);
  out.push(pole(12, boxY, 186, 278 - boxY, '#fffdf3', 0.35));
  out.push(levo('Как готовиться дома:', 18, boxY + 9, 4.4, { zhirno: true, c: OTV }));
  const tips = [
    '1. Занимайся 3 раза в неделю по 35–40 минут.',
    '2. После каждого варианта записывай слабые номера в бланк «Мои баллы».',
    '3. В заданиях на опыт всегда называй контроль и формулируй чёткий вывод.',
    '4. На 6-й неделе реши один полный вариант: 45 минут часть 1 и 45 минут часть 2.',
  ];
  let ty = boxY + 18;
  for (const s of tips) {
    const a = abzac(s, 18, ty, 172, 4.0);
    out.push(...a.chasti);
    ty = a.niz + 3;
  }
  out.push(levo('Дата моей работы: ____________________', 18, 268, 4.2, { zhirno: true }));
  out.push(T('План подготовки на 6 недель', 105, 286, 3.4, { c: SER }));
  return out;
}

const iconSvg = `<rect x="24" y="18" width="72" height="58" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/><text x="60" y="44" font-size="14" font-weight="700" text-anchor="middle" fill="#222">ВПР</text><text x="60" y="64" font-size="11" font-weight="700" text-anchor="middle" fill="#b30062">6 класс</text>`;

export const NABORY = {
  vprbio6: nabor(
    'vpr-po-biologii-6-klass',
    [
      {
        id: 'varianty',
        n: 'ВПР по биологии 6 класс: 4 варианта А4',
        alt: 'четыре чёрно-белых варианта со схемами и местом для ответов',
        t: '4 варианта с местом для решения',
        listy: listy(...variantyPages),
      },
      {
        id: 'otvety',
        n: 'ВПР по биологии 6 класс: ответы ко всем вариантам',
        alt: 'ответы и критерии оценки к четырём вариантам',
        t: 'Ответы и баллы целиком',
        listy: listy(...otvetyPages.map((l) => () => l)),
      },
      {
        id: 'blank',
        n: 'ВПР по биологии 6 класс: бланк «Мои баллы»',
        alt: 'таблица баллов и шкала перевода в отметку до 41 балла',
        t: 'Бланк «Мои баллы» (1 лист)',
        listy: listy(listBlank),
      },
      {
        id: 'pamyatka',
        n: 'ВПР по биологии 6 класс: памятка с правилами',
        alt: 'основные правила по биологии 6 класса на одном листе',
        t: 'Памятка с правилами (1 лист)',
        listy: listy(listPamyatka),
      },
      {
        id: 'plan',
        n: 'ВПР по биологии 6 класс: план на 6 недель',
        alt: 'понедельный план подготовки с отметками',
        t: 'План на 6 недель (1 лист)',
        listy: listy(listPlan),
      },
    ],
    [0, 1, 3, '#b30062'],
    ['ВПР 6 класс', 'биология: варианты', iconSvg]
  ),
};
