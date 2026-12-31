// Листы А4 для страницы «ОГЭ по физике 2027»: 5 наборов, строго через listy / nabor / vpr-potok.
import { CONSTANTS, META, READING_TEXT, STRUCTURE, WEEKLY_PLAN } from '../../site/js/engine/ogefiz-dannye.js';
import { gotovyyVariant, strokiLista, svgZadaniya } from '../../site/js/engine/ogefiz.js';
import { abzac, levo, listy, OTV, pamyatka, pole, T, tablica, zagolovok } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';
import { abzacD, mestoOtveta, podval, prostorno, shapkaVarianta, stranicy, svgNaList } from './vpr-potok.mjs';

const SHIR = 172;
const SER = '#777';
const chislo = (n) => { const [a, b] = String(n).split('.'); return a.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (b ? ',' + b : ''); };
const bezIndeksa = (s) => s.replace(/_/g, '');
const tekst18 = (y0) => { let y = y0 + 3.2; const out = []; READING_TEXT.split('\n').forEach((s, i) => { const a = abzacD(i ? s : `Текст к заданию 18. ${s}`, 14, y, SHIR + 8, i ? 4.2 : 4.6, { zhirno: !i }); out.push(...a.chasti); y = a.niz + 0.8; }); return { chasti: out, niz: y - 4 }; };
const SHIR_RIS = { graph_vt: 100, graph_qt: 100, lever: 102, circuit: 102, lens: 102, scale: 108 };

// Листы варианта: задания раскладываются по страницам автоматически через vpr-potok
function listyVarianta(vi, strok) {
  const bloki = gotovyyVariant(vi).flatMap((t) => [...(t.type === '18' ? [tekst18] : []), (y0) => {
    const out = []; let q = y0 + 3.2;
    strokiLista(t.prompt).forEach((s, i, vse) => { const a = abzacD(`${i ? '' : `${t.type}. `}${s}${i === vse.length - 1 ? ` (${t.maxPoints}\u00a0б.)` : ''}`, i ? 19 : 14, q, i ? SHIR - 1 : SHIR + 4, 4.6); out.push(...a.chasti); q = a.niz; });
    let y = q - 1.2;
    if (t.svgType) {
      const r = svgNaList(svgZadaniya(t), 18, y, SHIR_RIS[t.svgType] ?? 96);
      out.push(...r.chasti);
      y = r.niz - 0.8;
    }
    const m = mestoOtveta(18, y, 196, t.part === 2 ? Math.max(strok, 2) : strok);
    out.push(...m.chasti);
    return { chasti: out, niz: m.niz };
  }]);
  return stranicy(
    shapkaVarianta(
      `ОГЭ · Физика · Вариант ${vi + 1}`,
      'На всю работу – 180 минут. Разрешён непрограммируемый калькулятор.'
    ),
    bloki
  ).map((page, idx, arr) => [...page, podval(`Вариант ${vi + 1} · лист ${idx + 1} из ${arr.length}`)]);
}

const variantyPages = [0, 1, 2, 3].flatMap((vi) => prostorno((n) => listyVarianta(vi, n), 4, 1).map((l) => () => l));

// Ответы ко всем 4 вариантам: 1 вариант на 1 листе А4
function stranicaOtvety(vi) {
  const all = gotovyyVariant(vi);
  const out = zagolovok(
    `Ответы и баллы · Вариант ${vi + 1}`,
    `Максимум ${META.maxPoints} баллов · 0–9: «2», 10–19: «3», 20–29: «4», 30–39: «5»`
  );
  const rows = [
    ['№', 'Ответ / критерий', 'Балл'],
    ...all.map((t) => [t.type, t.part === 2 ? bezIndeksa(t.displayAnswer) : bezIndeksa(t.displayAnswer), String(t.maxPoints)]),
  ];
  const tb = tablica(12, 32, [18, 144, 24], 8.6, rows, {
    size: 3.6,
    levyy: [1],
    shapka: 9,
    cveta: (_, j) => (j === 1 ? OTV : null),
  });
  out.push(...tb.chasti);
  const noteY = tb.niz + 5;
  out.push(pole(12, noteY, 186, 22, '#fffdf3', 0.3));
  const a = abzac('Задания 1–16: сверь ответ (максимум 23 балла). Задания 17–22: сравни решение с образцом (до 16 баллов), полные решения есть на странице. Шкала указана по 2026 году.', 16, noteY + 5.5, SHIR, 3.6);
  out.push(...a.chasti);
  out.push(levo('Итог: ____ из 39 баллов · отметка: ____', 16, noteY + 17, 4.0, { c: OTV, zhirno: true }));
  out.push(T(`Ключ к варианту ${vi + 1}`, 105, 286, 3.4, { c: SER }));
  return out;
}

// Бланк «Мои баллы по номерам»
function listBlank() {
  const out = zagolovok(
    'Бланк «Мои баллы по номерам»',
    'Отмечай баллы после каждого пробного варианта ОГЭ по физике'
  );
  const rows = [
    ['№', 'Тема задания', 'Макс.', 'В1', 'В2', 'В3', 'В4'],
    ...STRUCTURE.map(([num, topic, pts]) => [num, topic, String(pts), '', '', '', '']),
    ['Σ', 'Всего баллов', '39', '', '', '', ''],
  ];
  const tb = tablica(12, 32, [12, 102, 14, 14.5, 14.5, 14.5, 14.5], 8.2, rows, {
    size: 3.4,
    levyy: [1],
    shapka: 9,
  });
  out.push(...tb.chasti);
  const scaleY = Math.max(tb.niz + 5, 234);
  out.push(pole(12, scaleY, 186, 278 - scaleY, '#fffdf3', 0.35));
  out.push(levo('Шкала перевода баллов (по 2026 году):', 16, scaleY + 7, 4.0, { zhirno: true, c: OTV }));
  out.push(levo('0–9: «2»;  10–19: «3»;  20–29: «4»;  30–39: «5»;  профиль: от 26', 16, scaleY + 15, 3.8, { zhirno: true }));
  out.push(levo('Цель на следующий вариант: _________________________________', 16, scaleY + 25, 3.7));
  out.push(T('Бланк самопроверки', 105, 286, 3.4, { c: SER }));
  return out;
}

// Памятка с формулами и справочными константами
const listPamyatka = () => pamyatka('Памятка · ОГЭ по физике', [
  ['Механика', [
    ['v = s : t;  a = (v − v₀) : t;  F = m · a;  Fт = m · g'],
    ['Fупр = k · x;  Fарх = ρ · g · V;  p = F : S;  p = ρ · g · h'],
    ['Eк = m · v² : 2;  Eп = m · g · h;  A = F · s;  P = A : t'],
  ]],
  ['Тепловые явления', [
    ['Q = c · m · Δt;  Q = λ · m;  Q = L · m;  Q = q · m'],
    ['η = Aпол : Qзатр · 100 %'],
  ]],
  ['Электричество и оптика', [
    ['I = U : R;  R = ρ · l : S;  P = U · I;  Q = I² · R · t'],
    ['ν = 1 : T;  λ = v · T;  D = 1 : F'],
  ]],
  ['Основные константы (КИМ ОГЭ)', [
    `g = ${CONSTANTS.g} Н/кг, вода: ρ = ${chislo(CONSTANTS.densities.water.val)} кг/м³, c = ${chislo(CONSTANTS.specificHeat.water.val)} Дж/(кг·°C).`,
    `Лёд: ρ = ${chislo(CONSTANTS.densities.ice.val)} кг/м³, λ = ${chislo(CONSTANTS.latentFusion.ice.val)} Дж/кг; пар: L = ${chislo(CONSTANTS.latentVapor.water.val)} Дж/кг.`,
    `Плотности (кг/м³): алюминий ${chislo(CONSTANTS.densities.aluminum.val)}, сталь ${chislo(CONSTANTS.densities.steel.val)}, медь ${chislo(CONSTANTS.densities.copper.val)}.`,
    `Удельное сопротивление (Ом·мм²/м): медь ${chislo(CONSTANTS.resistivity.copper.val)}, алюминий ${chislo(CONSTANTS.resistivity.aluminum.val)}, нихром ${chislo(CONSTANTS.resistivity.nichrome.val)}.`,
  ]],
  ['Перевод единиц в СИ', [
    '1 км = 1 000 м, 1 см = 0,01 м, 1 мм = 0,001 м, 1 г = 0,001 кг.',
    '1 кДж = 1 000 Дж, 1 МДж = 1 000 000 Дж, 1 кПа = 1 000 Па.',
    '1 м/с = 3,6 км/ч, 1 мл = 1 см³ = 0,000001 м³.',
  ]],
  ['Погрешность и шкала (по 2026 году)', [
    'Цена деления = (разность соседних чисел) : (число промежутков).',
    ['0–9: «2»;  10–19: «3»;  20–29: «4»;  30–39: «5»;  профиль: от 26'],
  ]],
], { size: 5.0, verh: 32, niz: 282 });

// План подготовки на 8 недель
function listPlan() {
  const out = zagolovok(
    'План подготовки на 8 недель',
    'Отмечай галочкой каждую выполненную неделю перед ОГЭ 2027'
  );
  const rows = [
    ['Неделя', 'Темы и номера заданий', 'Готово'],
    ...WEEKLY_PLAN.map(([w, txt]) => [w, txt, '']),
  ];
  const tb = tablica(12, 34, [28, 134, 24], 19, rows, {
    size: 3.9,
    levyy: [1],
    shapka: 10,
  });
  out.push(...tb.chasti);
  WEEKLY_PLAN.forEach((_, i) => out.push(pole(183, 34 + 10 + i * 19 + 6, 7, 7, 'none', 0.35)));
  const boxY = Math.max(tb.niz + 8, 206);
  out.push(pole(12, boxY, 186, 278 - boxY, '#fffdf3', 0.35));
  out.push(levo('Как заниматься дома:', 16, boxY + 9, 4.2, { zhirno: true, c: OTV }));
  const tips = [
    '1. Решай 3–4 раза в неделю по 40–50 минут, переводи всё в СИ.',
    '2. Для задания 17 тренируйся рисовать схему и записывать погрешность.',
    '3. После каждого варианта отмечай баллы в бланке «Мои баллы».',
    '4. На 8-й неделе выполни полный вариант за 180 минут по таймеру.',
  ];
  let ty = boxY + 18;
  for (const s of tips) {
    const a = abzac(s, 16, ty, SHIR, 3.8);
    out.push(...a.chasti);
    ty = a.niz + 3;
  }
  out.push(levo('Дата моего экзамена: ____________________', 16, 270, 4.0, { zhirno: true }));
  out.push(T('План подготовки на 8 недель', 105, 286, 3.4, { c: SER }));
  return out;
}

const iconSvg = `<rect x="24" y="18" width="72" height="58" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/><text x="60" y="44" font-size="14" font-weight="700" text-anchor="middle" fill="#222">ОГЭ</text><text x="60" y="64" font-size="11" font-weight="700" text-anchor="middle" fill="#b30062">Физика</text>`;

export const NABORY = {
  ogefiz: nabor(
    'oge-po-fizike',
    [
      {
        id: 'varianty',
        n: 'ОГЭ по физике: 4 варианта А4',
        alt: 'четыре чёрно-белых варианта с местом для ответов',
        t: '4 варианта с местом для решения',
        listy: listy(...variantyPages),
      },
      {
        id: 'otvety',
        n: 'ОГЭ по физике: ответы ко всем вариантам',
        alt: 'ответы и баллы к четырём вариантам',
        t: 'Ответы и баллы (4 листа)',
        listy: listy(() => stranicaOtvety(0), () => stranicaOtvety(1), () => stranicaOtvety(2), () => stranicaOtvety(3)),
      },
      {
        id: 'blank',
        n: 'ОГЭ по физике: бланк «Мои баллы»',
        alt: 'таблица баллов и шкала перевода в отметку',
        t: 'Бланк «Мои баллы» (1 лист)',
        listy: listy(listBlank),
      },
      {
        id: 'pamyatka',
        n: 'ОГЭ по физике: памятка со справочными формулами',
        alt: 'основные формулы и константы КИМ ОГЭ на одном листе',
        t: 'Памятка с формулами (1 лист)',
        listy: listy(listPamyatka),
      },
      {
        id: 'plan',
        n: 'ОГЭ по физике: план подготовки на 8 недель',
        alt: 'понедельный план подготовки с отметками',
        t: 'План на 8 недель (1 лист)',
        listy: listy(listPlan),
      },
    ],
    [0, 1, 3, '#b30062'],
    ['ОГЭ 2027', 'физика', iconSvg]
  ),
};
