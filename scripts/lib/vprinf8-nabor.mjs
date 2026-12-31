// Листы А4 для страницы «ВПР по информатике 8 класс»: 5 наборов, строго через listy / nabor / vpr-potok.
import { META, STRUCTURE, WEEKLY_PLAN } from '../../site/js/engine/vprinf8-dannye.js';
import { ballySlovo, gotovyyVariant, svgZadaniya } from '../../site/js/engine/vprinf8.js';
import { abzac, levo, liniya, listy, OTV, pamyatka, pole, T, tablica, zagolovok } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';
import { abzacD, mestoOtveta, prostorno, shapkaVarianta, stranicy, svgNaList } from './vpr-potok.mjs';

const SHIR = 172;
const SER = '#777';

// Листы варианта: рисунки и код, автоматическая раскладка по страницам
function listyVarianta(vi, strok) {
  const bloki = gotovyyVariant(vi).map((t) => (y0) => {
    const out = [];
    const lines = t.prompt.split('\n');
    const a = abzacD(`${t.type}. ${lines[0]} (${ballySlovo(t.points)})`, 14, y0 + 3.2, SHIR, 4.1);
    out.push(...a.chasti);
    let y = a.niz - 1.5;

    if (lines.length > 1) {
      for (const ln of lines.slice(1)) {
        // отступы программы на бумаге: четыре пробела – 5 мм
        const otstup = (ln.match(/^ */)[0].length / 4) * 5;
        const c = abzac(ln.trim(), 20 + otstup, y + 2.8, SHIR - 8, 3.8);
        out.push(...c.chasti);
        y = c.niz - 1.6;
      }
      y += 1.2;
    }

    if (t.options) {
      for (let i = 0; i < 4; i += 2) {
        const r = [0, 1].map((j) => abzac(`${i + j + 1}) ${t.options[i + j]}`, 18 + j * 86, y + 3.0, 82, 3.9));
        out.push(...r[0].chasti, ...r[1].chasti);
        y = Math.max(r[0].niz, r[1].niz) - 1.5;
      }
    }

    if (t.svgType) {
      const r = svgNaList(svgZadaniya(t), 18, y + 1, 64);
      out.push(...r.chasti);
      y = r.niz - 0.5;
    }

    const m = mestoOtveta(18, y, 192, t.auto ? 0 : Math.min(strok, 5));
    out.push(...m.chasti);
    return { chasti: out, niz: m.niz };
  });

  return stranicy(
    shapkaVarianta(`ВПР · Информатика, 8 класс · Вариант ${vi + 1}`, 'На всю работу даётся 90 минут. Черновик можно вести на полях.'),
    bloki,
    { niz: 280, mezh: 6, bolshe: 24 }
  ).map((l) => [...l, T(`Вариант ${vi + 1}`, 105, 286, 3.4, { c: SER })]);
}

const variantyPages = [0, 1, 2, 3].flatMap((vi) => prostorno((n) => listyVarianta(vi, n), 5, 2).map((l) => () => l));

// Ответы ко всем 4 вариантам: 1 вариант на 1 лист А4
function stranicaOtvety(vi) {
  const all = gotovyyVariant(vi);
  const out = zagolovok(
    `Ответы и баллы · Вариант ${vi + 1}`,
    `Максимум ${META.maxPoints} баллов · 0–4: «2», 5–9: «3», 10–13: «4», 14–16: «5»`
  );
  const rows = [
    ['№', 'Ответ', 'Баллы'],
    ...all.map((t) => {
      const ans = t.type.startsWith('12') ? 'образец алгоритма – под таблицей' : t.displayAnswer.replace(/\s+/g, ' ').trim();
      return [t.type, ans, String(t.points)];
    }),
  ];
  const tb = tablica(12, 32, [18, 140, 28], 10.6, rows, {
    size: 3.6,
    levyy: [1],
    shapka: 9,
    cveta: (_, j) => (j === 1 ? OTV : null),
  });
  out.push(...tb.chasti);
  // алгоритмы 12.1 и 12.2 целиком, в две колонки
  ['12.1', '12.2'].forEach((tp, k) => {
    const x = 12 + k * 94;
    out.push(levo(`${tp}. Образец`, x, tb.niz + 7, 3.9, { zhirno: true }));
    let y = tb.niz + 12;
    for (const ln of all.find((t) => t.type === tp).displayAnswer.split('\n').filter((s) => !/^(использовать Робот|алг|нач|кон)\b/u.test(s.trim()) || /закрасить|нц|вправо|влево|вверх|вниз/.test(s))) {
      if (/^(использовать|алг|нач|кон)/.test(ln.trim())) continue;
      out.push(levo(ln.trim(), x + Math.max(0, (ln.match(/^ */)[0].length / 2 - 1)) * 4, y, 3.5));
      y += 4.3;
    }
  });
  const a = abzac('В задании 12 засчитывается больший балл из 12.1 и 12.2.', 12, 260, SHIR, 3.6);
  out.push(...a.chasti);
  const boxTop = 264;
  out.push(pole(12, boxTop, 186, 278 - boxTop, 'none', 0.25));
  out.push(levo('Твой итог: ____ из 16 баллов · отметка: ____', 16, 272, 4.0, { c: OTV, zhirno: true }));
  out.push(T(`Ключ к варианту ${vi + 1}`, 105, 286, 3.4, { c: SER }));
  return out;
}

// Бланк «Мои баллы»
function listBlank() {
  const out = zagolovok(
    'Бланк «Мои баллы» · ВПР 8 класс',
    'Записывай баллы после каждого пробного варианта и смотри на свой рост'
  );
  const rows = [
    ['№', 'Что проверяется', 'Макс.', 'В1', 'В2', 'В3', 'В4'],
    ...STRUCTURE.map(([num, topic, pts]) => [num, topic, pts, '', '', '', '']),
    ['Σ', 'Всего (из 12.1 и 12.2 макс.)', '16', '', '', '', ''],
  ];
  const tb = tablica(12, 34, [15, 95, 16, 15, 15, 15, 15], 11.4, rows, {
    size: 3.6,
    levyy: [1],
    shapka: 9,
  });
  out.push(...tb.chasti);
  const scaleY = Math.max(tb.niz + 8, 224);
  out.push(pole(12, scaleY, 186, 278 - scaleY, '#fffdf3', 0.35));
  out.push(levo('Шкала перевода баллов в отметку:', 18, scaleY + 8, 4.2, { zhirno: true, c: OTV }));
  out.push(levo('0–4: «2» · 5–9: «3» · 10–13: «4» · 14–16: «5»', 18, scaleY + 18, 4.2, { zhirno: true }));
  out.push(levo('Цель на следующий вариант: ______________________________', 18, scaleY + 30, 3.9));
  out.push(T('Бланк самопроверки', 105, 286, 3.4, { c: SER }));
  return out;
}

// Памятка с правилами 8 класса
const listPamyatka = () => pamyatka('Памятка · Информатика 8 класс', [
  ['Системы счисления', [
    'Из десятичной в систему с основанием p: дели число с остатком на p и выпиши остатки снизу вверх.',
    ['45 = 101101 (двоичная) · 59 = 3B (шестнадцатеричная)'],
  ]],
  ['Таблица степеней двойки', [
    'Степени двойки от первой до восьмой:',
    ['2 · 4 · 8 · 16 · 32 · 64 · 128 · 256'],
  ]],
  ['Порядок логических операций', [
    '1) Скобки   2) НЕ (инверсия)   3) И (конъюнкция)   4) ИЛИ (дизъюнкция).',
    ['И истинно только при 1 и 1.  ИЛИ ложно только при 0 и 0.'],
  ]],
  ['Исполнители и циклы', [
    'У Чертёжника складывай смещения за один шаг цикла и умножай на число повторений.',
    'У Черепахи фигура замкнута, если (число повторов) · (угол) = 360°.',
  ]],
  ['Программы на Python', [
    'range(a, b) перебирает целые числа от a до b − 1. Знак % означает остаток от деления.',
  ]],
  ['Единицы измерения информации', [
    '1 байт = 8 бит;   1 Кбайт = 1024 байт;   1 Мбайт = 1024 Кбайт.',
    ['i бит кодируют 2 · 2 · … · 2 (i раз) вариантов'],
  ]],
  ['Таблица истинности И, ИЛИ, НЕ', [
    '0 И 0 = 0,  0 И 1 = 0,  1 И 0 = 0,  1 И 1 = 1.',
    '0 ИЛИ 0 = 0,  0 ИЛИ 1 = 1,  1 ИЛИ 0 = 1,  1 ИЛИ 1 = 1.',
    'НЕ 0 = 1,  НЕ 1 = 0.',
  ]],
  ['Шкала перевода баллов (всего 16 баллов)', [
    ['0–4: «2» · 5–9: «3» · 10–13: «4» · 14–16: «5»'],
  ]],
], { size: 4.7, verh: 33, niz: 280 });

// План подготовки на 6 недель
function listPlan() {
  const out = zagolovok(
    'План подготовки на 6 недель',
    'Отмечай галочкой каждую неделю перед ВПР 2027'
  );
  const rows = [
    ['Неделя', 'Темы и номера заданий', 'Готово'],
    ...WEEKLY_PLAN.map(([w, txt]) => [w, txt.replace('сложение, вычитание и умножение в двоичной, восьмеричной и шестнадцатеричной системах', 'арифметика в системах 2, 8 и 16').replace('чтение программ (ветвление, цикл) и таблицы истинности для 3 переменных', 'программы и логика (3 переменные)'), '']),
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
    '1. Тренируйся 3 раза в неделю по 35–40 минут.',
    '2. После каждого варианта выписывай номера с ошибками в бланк «Мои баллы».',
    '3. На 6-й неделе реши один полный вариант с перерывом 10 минут.',
    '4. В заданиях 6 и 10 обязательно записывай все строки таблицы истинности.',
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

const iconSvg = `<rect x="24" y="18" width="72" height="58" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/><text x="60" y="44" font-size="14" font-weight="700" text-anchor="middle" fill="#222">ВПР</text><text x="60" y="64" font-size="11" font-weight="700" text-anchor="middle" fill="#b30062">8 класс</text>`;

export const NABORY = {
  vprinf8: nabor(
    'vpr-po-informatike-8-klass',
    [
      {
        id: 'varianty',
        n: 'ВПР по информатике 8 класс: 4 варианта А4',
        alt: 'четыре чёрно-белых варианта с местом для ответов',
        t: '4 варианта с местом для решения',
        listy: listy(...variantyPages),
      },
      {
        id: 'otvety',
        n: 'ВПР по информатике 8 класс: ответы ко всем вариантам',
        alt: 'ответы и баллы к четырём вариантам',
        t: 'Ответы и баллы (4 листа)',
        listy: listy(() => stranicaOtvety(0), () => stranicaOtvety(1), () => stranicaOtvety(2), () => stranicaOtvety(3)),
      },
      {
        id: 'blank',
        n: 'ВПР по информатике 8 класс: бланк «Мои баллы»',
        alt: 'таблица баллов и шкала перевода в отметку',
        t: 'Бланк «Мои баллы» (1 лист)',
        listy: listy(listBlank),
      },
      {
        id: 'pamyatka',
        n: 'ВПР по информатике 8 класс: памятка с правилами',
        alt: 'основные правила по информатике 8 класса на одном листе',
        t: 'Памятка с правилами (1 лист)',
        listy: listy(listPamyatka),
      },
      {
        id: 'plan',
        n: 'ВПР по информатике 8 класс: план на 6 недель',
        alt: 'понедельный план подготовки с отметками',
        t: 'План на 6 недель (1 лист)',
        listy: listy(listPlan),
      },
    ],
    [0, 1, 3, '#b30062'],
    ['ВПР 8 класс', 'информатика: варианты', iconSvg]
  ),
};
