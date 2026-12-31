// Листы А4 для страницы «ОГЭ по биологии 2027»: 5 наборов, строго через listy / nabor / vpr-potok.
import { FOOD_TABLE, META, STRUCTURE, WEEKLY_PLAN } from '../../site/js/engine/ogebio-dannye.js';
import { ballySlovo, gotovyyVariant, svgBiologii, svgZadaniya } from '../../site/js/engine/ogebio.js';
import { abzac, levo, listy, OTV, pamyatka, pole, T, tablica, zagolovok } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';
import { abzacD, mestoOtveta, prostorno, shapkaVarianta, stranicy, svgNaList } from './vpr-potok.mjs';

const SHIR = 172;
const SER = '#777';

// Листы варианта: рисунки и задания потоком (ширина SHIR = 172 мм)
function listyVarianta(vi, strok) {
  const bloki = gotovyyVariant(vi).map((t) => (y0) => {
    const out = [];
    const lines = t.prompt.split('\n');
    const a = abzacD(`${t.type}. ${lines[0]} (${ballySlovo(t.points)})`, 14, y0 + 3.2, SHIR, 4.4);
    out.push(...a.chasti);
    let y = a.niz - 1.5;

    if (lines.length > 1) {
      for (const ln of lines.slice(1)) {
        const c = abzac(ln.trim(), 18, y + 2.9, SHIR - 6, 4.2);
        out.push(...c.chasti);
        y = c.niz - 1.5;
      }
      y += 0.8;
    }

    if (t.options) {
      for (let i = 0; i < 4; i += 2) {
        const r = [0, 1].map((j) => abzac(`${i + j + 1}) ${t.options[i + j]}`, 18 + j * 86, y + 3, 82, 4.2));
        out.push(...r[0].chasti, ...r[1].chasti);
        y = Math.max(r[0].niz, r[1].niz) - 1.4;
      }
    }

    if (t.svgType) {
      const r = svgNaList(svgZadaniya(t), 18, y + 1, 96);
      out.push(...r.chasti);
      y = r.niz - 0.5;
    }

    if (t.type === '26') {
      const menu = tablica(18, y + 2, [78, 24, 24, 24, 24], 6, [
        ['Блюдо', 'Белки, г', 'Жиры, г', 'Углеводы, г', 'ккал'],
        ...FOOD_TABLE.map((f) => [f.name, f.protein, f.fat, f.carb, f.kcal]),
      ], { size: 3.3, levyy: [0], shapka: 6.6, shs: 3.2 });
      out.push(...menu.chasti);
      y = menu.niz + 1;
    }

    const m = mestoOtveta(18, y, 192, t.auto ? 0 : Math.max(2, Math.min(strok, 3)));
    out.push(...m.chasti);
    return { chasti: out, niz: m.niz };
  });

  return stranicy(
    shapkaVarianta(`ОГЭ · Биология · Вариант ${vi + 1}`, 'На всю работу даётся 150 минут. Черновик можно вести на полях.'),
    bloki,
    { niz: 280, mezh: 5.5, bolshe: 18 }
  ).map((l) => [...l, T(`Вариант ${vi + 1}`, 105, 286, 3.4, { c: SER })]);
}

const variantyPages = [0, 1, 2, 3].flatMap((vi) => prostorno((n) => listyVarianta(vi, n), 3, 1).map((l) => () => l));

// Ответы ко всем 4 вариантам: 1 вариант на 1 лист А4
function stranicaOtvety(vi) {
  const all = gotovyyVariant(vi);
  const out = zagolovok(
    `Ответы и баллы · Вариант ${vi + 1}`,
    `Максимум ${META.maxPoints} баллов · 0–12: «2», 13–25: «3», 26–37: «4», 38–47: «5»`
  );
  const p1 = all.filter((t) => t.auto);
  const otv = (t) => (t ? [t.type, (t.options && t.displayAnswer.length > 34 ? t.answer : t.displayAnswer).replace(/\s+/g, ' ').trim(), String(t.points)] : ['', '', '']);
  const rows = [
    ['№', 'Ответ', 'Балл', '№', 'Ответ', 'Балл'],
    ...Array.from({ length: 11 }, (_, k) => [...otv(p1[k]), ...otv(p1[k + 11])]),
  ];
  const tb = tablica(12, 32, [10, 69, 14, 10, 69, 14], 8.2, rows, {
    size: 3.7,
    levyy: [1, 4],
    shapka: 8,
    shs: 3.6,
    cveta: (_, k) => (k % 3 === 1 ? OTV : null),
  });
  out.push(...tb.chasti);
  let y = tb.niz + 7;
  for (const t of all.filter((x) => !x.auto)) {
    const a = abzacD(`№ ${t.type} (${ballySlovo(t.points)}). ${t.displayAnswer.replace(/\s+/g, ' ')}`, 12, y, 184, 3.7, { c: OTV });
    out.push(...a.chasti);
    y = a.niz + 2.6;
  }
  const boxTop = 266;
  out.push(pole(12, boxTop, 186, 278 - boxTop, 'none', 0.25));
  out.push(levo('Твой итог: ____ из 47 баллов · отметка: ____', 16, 273.5, 4.0, { c: OTV, zhirno: true }));
  out.push(T(`Ключ к варианту ${vi + 1}`, 105, 286, 3.4, { c: SER }));
  return out;
}

// Бланк «Мои баллы»
function listBlank() {
  const out = zagolovok(
    'Бланк «Мои баллы» · ОГЭ биология',
    'Записывай баллы после каждого варианта и следи за ростом'
  );
  const rows = [
    ['№', 'Тема задания', 'Макс.', 'В1', 'В2', 'В3', 'В4'],
    ...STRUCTURE.map(([num, topic, pts]) => [num, topic, pts, '', '', '', '']),
    ['Σ', 'Всего за работу', '47', '', '', '', ''],
  ];
  const tb = tablica(12, 32, [13, 99, 14, 15, 15, 15, 15], 8.0, rows, {
    size: 3.3,
    levyy: [1],
    shapka: 8,
    shs: 3.4,
  });
  out.push(...tb.chasti);
  const boxTop = 260;
  out.push(pole(12, boxTop, 186, 278 - boxTop, '#fffdf3', 0.35));
  out.push(levo('Шкала (2026 г.): 0–12: «2» · 13–25: «3» · 26–37: «4» · 38–47: «5»', 16, 268, 3.8, { zhirno: true, c: OTV }));
  out.push(levo('Рекомендуемый порог в профильный класс: 33 балла.', 16, 274.5, 3.6));
  out.push(T('Бланк учёта баллов', 105, 286, 3.4, { c: SER }));
  return out;
}

// Памятка с правилами и схемами
function listPamyatka() {
  const out = pamyatka('Памятка: ОГЭ по биологии', [
    ['Структура работы', [
      'Всего 26 заданий, время 150 минут (2,5 часа), максимум 47 первичных баллов.',
      'Часть 1: 21 задание с кратким ответом (до 34 баллов). Часть 2: 5 заданий с развёрнутым ответом (до 13 баллов).',
    ]],
    ['Систематика (порядок)', [
      'Растения: вид → род → семейство → порядок → класс → отдел → царство.',
      'Животные: вид → род → семейство → отряд → класс → тип → царство.',
    ]],
    ['Клетка и фотосинтез', [
      'У растений есть целлюлозная стенка, хлоропласты и крупная вакуоль; у животных – нет стенки, запас гликогена.',
      'Фотосинтез идёт на свету: углекислый газ + вода → глюкоза + кислород. Дыхание идёт круглосуточно.',
    ]],
    ['Кровообращение и экология', [
      'Малый круг: правый желудочек → лёгкие → левое предсердие. Большой: левый желудочек → аорта → тело → правое предсердие.',
      'В пищевой цепи на следующий уровень переходит около 10% энергии.',
    ]],
  ], { size: 4.8, verh: 32, niz: 208 });
  const cell = svgNaList(svgBiologii('cell'), 14, 212, 92);
  const flower = svgNaList(svgBiologii('flower'), 110, 212, 92);
  out.push(...cell.chasti, ...flower.chasti);
  out.push(T('Памятка по биологии', 105, 286, 3.4, { c: SER }));
  return out;
}

// План подготовки на 8 недель
function listPlan() {
  const out = zagolovok(
    'План подготовки к ОГЭ по биологии',
    'Отмечай пройденные недели и повторяй трудные номера'
  );
  const rows = [
    ['Нед.', 'Номера', 'Что повторить', 'Баллы', 'Готово'],
    ...WEEKLY_PLAN.map(([w, nums, topics, pts]) => [w, nums, topics, pts, '']),
  ];
  const tb = tablica(12, 34, [13, 30, 103, 22, 18], 18.0, rows, {
    size: 3.6,
    levyy: [2],
    shapka: 9,
    shs: 3.6,
  });
  out.push(...tb.chasti);
  const tipTop = 198;
  out.push(pole(12, tipTop, 186, 278 - tipTop, '#fffdf3', 0.35));
  const txt = abzac('Совет на экзамен: сначала реши все знакомые задания части 1, затем спокойно переходи к рисункам и задачам части 2. На расчёт рациона (№ 26) оставь не менее 12 минут и перепроверь сумму белков, жиров, углеводов и калорий.', 18, tipTop + 10, 174, 4.1);
  out.push(...txt.chasti);
  const sign = abzac('Моя цель по баллам: _______   Дата пробника: ____________', 18, 258, 174, 4.1, { zhirno: true, c: OTV });
  out.push(...sign.chasti);
  out.push(T('План подготовки (8 недель)', 105, 286, 3.4, { c: SER }));
  return out;
}

const LISTY = [
  {
    id: 'varianty',
    n: '4 варианта ОГЭ по биологии',
    t: '4 варианта',
    alt: 'Четыре варианта ОГЭ по биологии 2027 с местом для ответов и схемами',
    listy: listy(...variantyPages),
  },
  {
    id: 'otvety',
    n: 'Ответы с баллами к 4 вариантам',
    t: 'Ответы и баллы',
    alt: 'Ключи ответов с баллами к четырём вариантам ОГЭ по биологии',
    listy: listy(() => stranicaOtvety(0), () => stranicaOtvety(1), () => stranicaOtvety(2), () => stranicaOtvety(3)),
  },
  {
    id: 'blank',
    n: 'Бланк Мои баллы по номерам',
    t: 'Мои баллы',
    alt: 'Бланк учёта баллов по всем 26 номерам ОГЭ по биологии',
    listy: listy(listBlank),
  },
  {
    id: 'pamyatka',
    n: 'Памятка с правилами и схемами',
    t: 'Памятка',
    alt: 'Краткая памятка по биологии для ОГЭ со схемами клетки и цветка',
    listy: listy(listPamyatka),
  },
  {
    id: 'plan',
    n: 'План подготовки на 8 недель',
    t: 'План подготовки',
    alt: 'Пошаговый план подготовки к ОГЭ по биологии по неделям',
    listy: listy(listPlan),
  },
];

export const NABORY = {
  ogebio: nabor(
    'oge-po-biologii',
    LISTY,
    [0, 3, 2, '#1f4f2f'],
    ['ОГЭ биология', '4 варианта и ответы', '<circle cx="60" cy="46" r="22" fill="#e8f5e9" stroke="#1f4f2f" stroke-width="2"/><text x="60" y="51" font-size="14" text-anchor="middle" fill="#1f4f2f" font-weight="700">2027</text>']
  ),
};
