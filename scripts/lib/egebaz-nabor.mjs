// Листы А4 для страницы «ЕГЭ по математике (базовый уровень, 2027 год)»: 5 наборов, строго через listy / nabor / vpr-potok.
import { META, STRUCTURE, WEEKLY_PLAN } from '../../site/js/engine/egebaz-dannye.js';
import { gotovyyVariant, svgZadaniya } from '../../site/js/engine/egebaz.js';
import { abzac, levo, listy, OTV, pamyatka, pole, T, tablica, zagolovok } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';
import { abzacD, mestoOtveta, prostorno, shapkaVarianta, stranicy, svgNaList } from './vpr-potok.mjs';

const SHIR = 172;
const SER = '#777';
const SHIR_RIS = { bar: 100, line: 100, grid: 68, numline: 118 };

// Листы варианта: рисунки те же, что на экране; задания раскладываются по страницам автоматически.
function listyVarianta(vi, strok) {
  const bloki = gotovyyVariant(vi).map((t) => (y0) => {
    const a = abzacD(`${t.type}. ${t.prompt} (1 балл)`, 14, y0 + 3.2, SHIR, 4.1);
    const out = [...a.chasti];
    let y = a.niz - 1.5;
    if (t.svgType) {
      const r = svgNaList(svgZadaniya(t), 18, y, SHIR_RIS[t.svgType] ?? 64);
      out.push(...r.chasti);
      y = r.niz - 1;
    }
    const m = mestoOtveta(18, y, 196, strok);
    out.push(...m.chasti);
    return { chasti: out, niz: m.niz };
  });
  return stranicy(
    shapkaVarianta(
      `ЕГЭ · Математика (база) · Вариант ${vi + 1}`,
      'Калькулятором не пользуйся. На всю работу – 180 минут.'
    ),
    bloki
  );
}

const variantyPages = [0, 1, 2, 3].flatMap((vi) => prostorno((n) => listyVarianta(vi, n), 3, 1).map((l) => () => l));

// Ответы ко всем 4 вариантам: 1 вариант на 1 листе А4
function stranicaOtvety(vi) {
  const all = gotovyyVariant(vi);
  const out = zagolovok(
    `Ответы и баллы · Вариант ${vi + 1}`,
    `Максимум ${META.maxPoints} балл · 0–6: «2», 7–11: «3», 12–16: «4», 17–21: «5»`
  );
  const rows = [
    ['№', 'Ответ', 'Балл'],
    ...all.map((t) => [t.type, t.displayAnswer, '1']),
  ];
  const tb = tablica(12, 33, [20, 138, 28], 9.2, rows, {
    size: 3.9,
    levyy: [1],
    shapka: 9,
    cveta: (_, j) => (j === 1 ? OTV : null),
  });
  out.push(...tb.chasti);
  const noteY = tb.niz + 6;
  out.push(pole(12, noteY, 186, 22, '#fffdf3', 0.3));
  const a = abzac('За каждое верное задание начисляй 1 балл. Шкала указана по данным 2026 года.', 16, noteY + 6, 174, 3.8);
  out.push(...a.chasti);
  out.push(levo('Итог: ____ из 21 балла · отметка: ____', 16, noteY + 16, 4.1, { c: OTV, zhirno: true }));
  out.push(T(`Ключ к варианту ${vi + 1}`, 105, 286, 3.4, { c: SER }));
  return out;
}

// Бланк «Мои баллы по номерам»
function listBlank() {
  const out = zagolovok(
    'Бланк «Мои баллы по номерам»',
    'Отмечай 1 или 0 баллов после каждого пробного варианта ЕГЭ (база)'
  );
  const rows = [
    ['№', 'Тема задания', 'Макс.', 'В1', 'В2', 'В3', 'В4'],
    ...STRUCTURE.map(([num, topic, pts]) => [num, topic, pts, '', '', '', '']),
    ['Σ', 'Всего баллов', '21', '', '', '', ''],
  ];
  const tb = tablica(12, 32, [12, 102, 14, 14.5, 14.5, 14.5, 14.5], 8.6, rows, {
    size: 3.5,
    levyy: [1],
    shapka: 9,
  });
  out.push(...tb.chasti);
  const scaleY = Math.max(tb.niz + 5, 236);
  out.push(pole(12, scaleY, 186, 278 - scaleY, '#fffdf3', 0.35));
  out.push(levo('Шкала перевода баллов (по 2026 году):', 16, scaleY + 7, 4.1, { zhirno: true, c: OTV }));
  out.push(levo('0–6: «2»     7–11: «3» (аттестат)     12–16: «4»     17–21: «5»', 16, scaleY + 15, 4.0, { zhirno: true }));
  out.push(levo('Цель на следующий вариант: _______________________________________', 16, scaleY + 24, 3.8));
  out.push(T('Бланк самопроверки', 105, 286, 3.4, { c: SER }));
  return out;
}

// Памятка с правилами / справочные материалы
const listPamyatka = () => pamyatka('Памятка · ЕГЭ по математике (база)', [
  ['Степени и формулы сокращённого умножения', [
    ['aᵐ · aⁿ = aᵐ⁺ⁿ    aᵐ : aⁿ = aᵐ⁻ⁿ    (aᵐ)ⁿ = aᵐⁿ'],
    ['(a ± b)² = a² ± 2ab + b²    a² − b² = (a − b)(a + b)'],
  ]],
  ['Логарифмы и прогрессии', [
    ['logₐ(xy) = logₐx + logₐy    logₐ(x/y) = logₐx − logₐy'],
    ['aₙ = a₁ + d(n − 1)    bₙ = b₁ · qⁿ⁻¹'],
  ]],
  ['Тригонометрия', [
    ['sin²α + cos²α = 1    tg α = sin α / cos α'],
  ]],
  ['Площади и теорема Пифагора', [
    ['S треугольника = a·h/2    S трапеции = (a+b)·h/2    S ромба = d₁·d₂/2'],
    ['c² = a² + b²    S круга = πR²    C = 2πR'],
  ]],
  ['Объёмы тел', [
    ['V призмы = Sосн · h    V цилиндра = πR²h    V пирамиды = Sосн·h/3'],
    ['V конуса = πR²h/3    V куба = a³    S куба = 6a²'],
  ]],
  ['Вероятность и проценты', [
    'Вероятность: P = m : n (благоприятные к общему числу исходов).',
    'Скидка p %: умножай цену на (1 − p/100).',
  ]],
  ['Шкала перевода баллов (21 задание, 180 минут)', [
    ['0–6: «2»     7–11: «3»     12–16: «4»     17–21: «5»'],
  ]],
], { size: 4.5, verh: 32, niz: 280 });

// План подготовки на 8 недель
function listPlan() {
  const out = zagolovok(
    'План подготовки на 8 недель',
    'Отмечай галочкой каждую выполненную неделю перед ЕГЭ 2027'
  );
  const rows = [
    ['Неделя', 'Темы и номера заданий', 'Готово'],
    ...WEEKLY_PLAN.map(([w, txt]) => [w, txt, '']),
  ];
  const tb = tablica(12, 34, [28, 134, 24], 19, rows, {
    size: 4.0,
    levyy: [1],
    shapka: 10,
  });
  out.push(...tb.chasti);
  WEEKLY_PLAN.forEach((_, i) => out.push(pole(183, 34 + 10 + i * 19 + 6, 7, 7, 'none', 0.35)));
  const boxY = Math.max(tb.niz + 8, 206);
  out.push(pole(12, boxY, 186, 278 - boxY, '#fffdf3', 0.35));
  out.push(levo('Как заниматься дома:', 16, boxY + 9, 4.3, { zhirno: true, c: OTV }));
  const tips = [
    '1. Решай 3–4 раза в неделю по 35–45 минут без калькулятора.',
    '2. После каждого варианта записывай результаты в бланк «Мои баллы».',
    '3. На 8-й неделе прорешай полный вариант за 180 минут по таймеру.',
    '4. Сначала делай самые лёгкие номера (1–6, 8–10, 14–15), потом переходи к остальным.',
  ];
  let ty = boxY + 18;
  for (const s of tips) {
    const a = abzac(s, 16, ty, SHIR, 3.9);
    out.push(...a.chasti);
    ty = a.niz + 3;
  }
  out.push(levo('Дата моего экзамена: ____________________', 16, 270, 4.1, { zhirno: true }));
  out.push(T('План подготовки на 8 недель', 105, 286, 3.4, { c: SER }));
  return out;
}

const iconSvg = `<rect x="24" y="18" width="72" height="58" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/><text x="60" y="44" font-size="14" font-weight="700" text-anchor="middle" fill="#222">ЕГЭ</text><text x="60" y="64" font-size="11" font-weight="700" text-anchor="middle" fill="#b30062">База</text>`;

export const NABORY = {
  egebaz: nabor(
    'ege-po-matematike-baza',
    [
      {
        id: 'varianty',
        n: 'ЕГЭ по математике (база): 4 варианта А4',
        alt: 'четыре чёрно-белых варианта с местом для ответов',
        t: '4 варианта с местом для решения',
        listy: listy(...variantyPages),
      },
      {
        id: 'otvety',
        n: 'ЕГЭ по математике (база): ответы ко всем вариантам',
        alt: 'ответы и баллы к четырём вариантам',
        t: 'Ответы и баллы (4 листа)',
        listy: listy(() => stranicaOtvety(0), () => stranicaOtvety(1), () => stranicaOtvety(2), () => stranicaOtvety(3)),
      },
      {
        id: 'blank',
        n: 'ЕГЭ по математике (база): бланк «Мои баллы»',
        alt: 'таблица баллов и шкала перевода в отметку',
        t: 'Бланк «Мои баллы» (1 лист)',
        listy: listy(listBlank),
      },
      {
        id: 'pamyatka',
        n: 'ЕГЭ по математике (база): памятка со справочными формулами',
        alt: 'основные формулы алгебры и геометрии на одном листе',
        t: 'Памятка с формулами (1 лист)',
        listy: listy(listPamyatka),
      },
      {
        id: 'plan',
        n: 'ЕГЭ по математике (база): план подготовки на 8 недель',
        alt: 'понедельный план подготовки с отметками',
        t: 'План на 8 недель (1 лист)',
        listy: listy(listPlan),
      },
    ],
    [0, 1, 3, '#b30062'],
    ['ЕГЭ 2027', 'базовая математика', iconSvg]
  ),
};
