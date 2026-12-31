// Листы А4 для страницы «ВПР по физике 7 класс»: 5 наборов, строго через listy / dva / nabor / vpr-potok.
import { META, REF_CONSTANTS, STRUCTURE, WEEKLY_PLAN } from '../../site/js/engine/vprfiz7-dannye.js';
import { ballySlovo, gotovyyVariant, svgZadaniya } from '../../site/js/engine/vprfiz7.js';
import { abzac, levo, listy, OTV, pamyatka, pole, T, tablica, zagolovok } from './chasti-lista.mjs';
import { dva, nabor } from './shkola-listy.mjs';
import { abzacD, mestoOtveta, prostorno, shapkaVarianta, stranicy, svgNaList } from './vpr-potok.mjs';

const SHIR = 172;
const SER = '#777';

// Листы варианта: рисунки SVG, автоматическая раскладка по страницам
function listyVarianta(vi, strok) {
  const bloki = gotovyyVariant(vi).map((t) => (y0) => {
    const out = [];
    const lines = t.prompt.split('\n');
    const a = abzacD(`${t.type}. ${lines[0]} (${ballySlovo(t.points).replace(' ', '\u00a0')})`, 14, y0 + 3.2, SHIR + 8, 4.5);
    out.push(...a.chasti);
    let y = a.niz - 1.5;

    if (lines.length > 1) {
      for (const ln of lines.slice(1)) {
        const c = abzacD(ln.trim(), 18, y + 2.4, SHIR + 4, 4.4);
        out.push(...c.chasti);
        y = c.niz - 1.5;
      }
      y += 0.8;
    }

    if (t.svgType) {
      const wMm = t.svgType === 'scale' ? 94 : 88;
      const r = svgNaList(svgZadaniya(t), 18, y + 1, wMm);
      out.push(...r.chasti);
      y = r.niz - 0.5;
    }

    const m = mestoOtveta(18, y, 192, t.auto ? 0 : Math.min(strok, 4));
    out.push(...m.chasti);
    return { chasti: out, niz: m.niz };
  });

  return stranicy(
    shapkaVarianta(`ВПР · Физика, 7 класс · Вариант ${vi + 1}`, 'На всю работу даётся 90 минут. Бери g = 10 Н/кг. Черновик можно вести на полях.'),
    bloki,
    { niz: 280, mezh: 5.5, bolshe: 20 }
  ).map((l) => [...l, T(`Вариант ${vi + 1}`, 105, 286, 3.4, { c: SER })]);
}

const variantyPages = [0, 1, 2, 3].flatMap((vi) => prostorno((n) => listyVarianta(vi, n), 4, 2).map((l) => () => l));

// Ответы ко всем 4 вариантам: 1 вариант на 1 лист А4
function stranicaOtvety(vi) {
  const all = gotovyyVariant(vi);
  const out = zagolovok(
    `Ответы и баллы · Вариант ${vi + 1}`,
    `Максимум ${META.maxPoints} баллов · 0–4: «2», 5–9: «3», 10–14: «4», 15–18: «5»`
  );
  const rows = [
    ['№', 'Ответ', 'Баллы'],
    ...all.map((t) => [t.type, t.displayAnswer.replace(/\s+/g, ' ').trim(), String(t.points)]),
  ];
  const tb = tablica(12, 34, [16, 146, 24], 15.5, rows, {
    size: 3.7,
    levyy: [1],
    shapka: 10,
    cveta: (_, j) => (j === 1 ? OTV : null),
  });
  out.push(...tb.chasti);
  const noteY = Math.max(tb.niz + 8, 210);
  const a = abzac('В заданиях 1, 2, 4, 6, 8, 9 даётся 1 балл за верный ответ. В заданиях 3 и 7 – до 2 баллов, в заданиях 5 и 10 – до 4 баллов за верные шаги, формулы и единицы измерения.', 12, noteY, SHIR, 4.0);
  out.push(...a.chasti);
  const boxTop = 256;
  out.push(pole(12, boxTop, 186, 278 - boxTop, '#fffdf3', 0.3));
  out.push(levo('Твой итог: ____ из 18 баллов · отметка: ____', 18, 269, 4.2, { c: OTV, zhirno: true }));
  out.push(T(`Ключ к варианту ${vi + 1}`, 105, 286, 3.4, { c: SER }));
  return out;
}

// Бланк «Мои баллы»
function listBlank(showHint) {
  const out = zagolovok(
    showHint ? 'Бланк «Мои баллы» · как считать' : 'Бланк «Мои баллы» · ВПР 7 класс',
    showHint ? 'Пример заполнения и шкала перевода баллов в отметку' : 'Записывай баллы после каждого пробного варианта и смотри на свой рост'
  );
  const rows = [
    ['№', 'Что проверяется', 'Макс.', 'В1', 'В2', 'В3', 'В4'],
    ...STRUCTURE.map(([num, topic, pts], i) => [num, topic.replace(' (расчёт в 1 шаг)', ''), pts, showHint ? (i === 0 ? '1' : i === 4 ? '3' : '') : '', '', '', '']),
    ['Итого', 'Сумма за работу', '18', showHint ? '4' : '', '', '', ''],
  ];
  const tb = tablica(12, 34, [15, 107, 14, 12.5, 12.5, 12.5, 12.5], 13.5, rows, {
    size: 3.6,
    levyy: [1],
    shapka: 10,
    cveta: (i, j) => (showHint && j === 3 && (i === 1 || i === 5 || i === 11) ? OTV : null),
  });
  out.push(...tb.chasti);
  const scaleY = Math.max(tb.niz + 8, 224);
  out.push(pole(12, scaleY, 186, 278 - scaleY, '#fffdf3', 0.35));
  out.push(levo('Шкала перевода баллов в отметку:', 18, scaleY + 9, 4.2, { zhirno: true, c: OTV }));
  out.push(levo('0–4: «2» · 5–9: «3» · 10–14: «4» · 15–18: «5»', 18, scaleY + 19, 4.2, { zhirno: true }));
  out.push(levo('Цель на следующий вариант: __________________________', 18, scaleY + 31, 3.9));
  out.push(T('Бланк самопроверки', 105, 286, 3.4, { c: SER }));
  return out;
}

// Памятка с формулами и таблицей плотностей (2 листа)
const listPamyatka = () => pamyatka('Памятка · Физика 7 класс', [
  ['Движение и плотность', [
    ['v = s : t;  s = v · t;  t = s : v;  ρ = m : V'],
    'Чтобы перевести км/ч в м/с, раздели скорость на 3,6. При средней скорости дели весь путь на всё время.',
  ]],
  ['Силы и давление', [
    ['Fтяж = m · g;  Fупр = k · Δx;  p = F : S;  p = ρ · g · h'],
    'Ускорение свободного падения принимай g = 10 Н/кг. Выталкивающая сила: Fарх = ρ · g · V, где ρ – плотность жидкости, V – объём погружённой части.',
  ]],
  ['Работа, мощность, рычаг и КПД', [
    ['A = F · s;  N = A : t;  F₁ · l₁ = F₂ · l₂'],
    ['КПД = Aполезная : Aзатраченная · 100 %'],
    'Подвижный блок даёт выигрыш в силе в 2 раза, неподвижный – только меняет направление силы.',
  ]],
  ['Цена деления и погрешность', [
    'Найди два соседних подписанных штриха, вычти из большего меньшее и раздели на число промежутков между ними.',
    ['c = (A − B) : n;  Δx = c : 2'],
  ]],
  ['Перевод единиц в СИ', [
    '1 км = 1 000 м · 1 см = 0,01 м · 1 мин = 60 с · 1 г = 0,001 кг',
    '1 л = 1 дм³ = 0,001 м³ · 1 см³ = 1 мл · 1 кПа = 1 000 Па · 1 кДж = 1 000 Дж',
  ]],
  ['Шкала перевода баллов (всего 18 баллов)', [
    ['0–4: «2» · 5–9: «3» · 10–14: «4» · 15–18: «5»'],
  ]],
], { size: 5.0, verh: 34, niz: 280 });

function listTablicaPlotnostey() {
  const out = zagolovok(
    'Справочная таблица величин',
    'Плотности веществ и постоянные для задач 7 класса'
  );
  const rows = [
    ['Величина', 'Значение'],
    ...REF_CONSTANTS,
  ];
  const tb = tablica(12, 34, [118, 68], 11.4, rows, {
    size: 3.9,
    levyy: [0],
    shapka: 10,
  });
  out.push(...tb.chasti);
  out.push(levo('1 л = 1 дм³ = 0,001 м³ · 1 см³ = 1 мл · 1 кПа = 1\u00a0000 Па', 12, 272, 3.9, { zhirno: true }));
  out.push(T('Справочные данные', 105, 286, 3.4, { c: SER }));
  return out;
}

// План подготовки на 6 недель
function listPlan() {
  const out = zagolovok(
    'План подготовки на 6 недель',
    'Отмечай галочкой каждую неделю перед ВПР 2027'
  );
  const rows = [
    ['Неделя', 'Темы и номера заданий', 'Готово'],
    ...WEEKLY_PLAN.map(([w, txt]) => [w, txt, '']),
  ];
  const tb = tablica(12, 36, [28, 134, 24], 24, rows, {
    size: 3.9,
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
    '2. Каждую задачу начинай с перевода единиц в СИ (м, кг, с, Па, Н).',
    '3. В бланке «Мои баллы» отмечай номера с ошибками.',
    '4. На 6-й неделе реши один полный вариант за 90 минут.',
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

const iconSvg = `<rect x="24" y="18" width="72" height="58" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/><text x="60" y="44" font-size="14" font-weight="700" text-anchor="middle" fill="#222">ВПР</text><text x="60" y="64" font-size="11" font-weight="700" text-anchor="middle" fill="#b30062">7 класс</text>`;

export const NABORY = {
  vprfiz7: nabor(
    'vpr-po-fizike-7-klass',
    [
      {
        id: 'varianty',
        n: 'ВПР по физике 7 класс: 4 варианта А4',
        alt: 'четыре чёрно-белых варианта с графиками, шкалами и местом для ответов',
        t: '4 варианта с местом для решения',
        listy: listy(...variantyPages),
      },
      {
        id: 'otvety',
        n: 'ВПР по физике 7 класс: ответы ко всем вариантам',
        alt: 'ответы и баллы к четырём вариантам',
        t: 'Ответы и баллы (4 листа)',
        listy: listy(() => stranicaOtvety(0), () => stranicaOtvety(1), () => stranicaOtvety(2), () => stranicaOtvety(3)),
      },
      {
        id: 'blank',
        n: 'ВПР по физике 7 класс: бланк «Мои баллы»',
        alt: 'таблица баллов и шкала перевода в отметку',
        t: 'Бланк «Мои баллы» (2 листа)',
        listy: dva(listBlank),
      },
      {
        id: 'pamyatka',
        n: 'ВПР по физике 7 класс: памятка и таблица плотностей',
        alt: 'формулы по физике 7 класса и справочная таблица плотностей',
        t: 'Памятка и таблица (2 листа)',
        listy: listy(listPamyatka, listTablicaPlotnostey),
      },
      {
        id: 'plan',
        n: 'ВПР по физике 7 класс: план на 6 недель',
        alt: 'понедельный план подготовки с отметками',
        t: 'План на 6 недель (1 лист)',
        listy: listy(listPlan),
      },
    ],
    [0, 1, 3, '#b30062'],
    ['ВПР 7 класс', 'физика: варианты', iconSvg]
  ),
};
