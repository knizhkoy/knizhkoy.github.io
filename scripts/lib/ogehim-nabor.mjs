// Листы А4 для страницы «ОГЭ по химии 2027»: 5 наборов, строго через listy / nabor / vpr-potok.
import { ATOMIC_MASSES, gotovyyVariant, META, QUAL_REACTIONS, STRUCTURE, strokiLista, svgZadaniya, WEEKLY_PLAN } from '../../site/js/engine/ogehim.js';
import { abzac, levo, listy, OTV, pamyatka, pole, T, tablica, zagolovok } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';
import { himiya, znaki } from './indeksy.mjs';
import { abzacD, mestoOtveta, podval, prostorno, shapkaVarianta, stranicy, svgNaList } from './vpr-potok.mjs';

const SHIR = 172;
const SER = '#777';

// Условия на сайте написаны на «вы», на листах обращение на «ты»
const NA_TY = { Выберите: 'Выбери', выберите: 'выбери', Запишите: 'Запиши', запишите: 'запиши', Установите: 'Установи', Определите: 'Определи', Вычислите: 'Вычисли', Составьте: 'Составь', Расставьте: 'Расставь', расставьте: 'расставь', Укажите: 'Укажи', Опишите: 'Опиши', опишите: 'опиши' };
const naTy = (s) => String(s).replace(/[А-Яа-яЁё]+/g, (w) => NA_TY[w] ?? w);

// Индексы и заряды: H₂O → H_{2}O, Cu²⁺ → Cu^{2+}; рисует их indeksy.mjs
const NIZ = '₀₁₂₃₄₅₆₇₈₉'; const VERH = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const chistitPunkt = (s) => String(s ?? '')
  .replace(/[₀-₉ᵣ]+/g, (m) => `_{${[...m].map((c) => (c === 'ᵣ' ? 'r' : NIZ.indexOf(c))).join('')}}`)
  .replace(/[⁰¹²³⁴-⁹⁺⁻]+/g, (m) => `^{${[...m].map((c) => (c === '⁺' ? '+' : c === '⁻' ? '−' : VERH.indexOf(c))).join('')}}`)
  .replace(/\s*→\s*/g, ' → ')
  .replace(/↓/g, ' (осадок)')
  .replace(/↑/g, ' (газ)')
  .replace(/\u2014/g, '–')
  .replace(/≥/g, 'не меньше ')
  .replace(/≤/g, 'не больше ');
const chistit = (s) => chistitPunkt(s).replace(/\s{2,}/g, ' ').trim();
const sIndeksami = (list) => list.flatMap(znaki);

// Листы варианта: задания раскладываются по страницам автоматически через vpr-potok
function listyVarianta(vi, strok) {
  const bloki = gotovyyVariant(vi).map((t) => (y0) => {
    const out = [];
    let q = y0 + 3.2;
    strokiLista(t.prompt).forEach((s, i, vse) => {
      const txt = chistitPunkt(naTy(s));
      const a = abzacD(
        `${i ? '' : `${t.type}. `}${txt}${i === vse.length - 1 ? ` (${t.maxPoints}\u00a0б.)` : ''}`,
        i ? 18 : 14,
        q,
        i ? SHIR - 2 : SHIR + 2,
        4.8
      );
      out.push(...a.chasti);
      q = a.niz;
    });
    let y = q - 0.8;
    if (t.svgType) {
      const r = svgNaList(chistitPunkt(svgZadaniya(t)), 18, y, 86);
      out.push(...r.chasti);
      y = r.niz - 0.5;
    }
    const m = mestoOtveta(18, y, 196, t.part === 2 ? Math.max(strok, 2) : Math.max(strok - 1, 1));
    out.push(...m.chasti);
    return { chasti: out, niz: m.niz };
  });
  return stranicy(
    shapkaVarianta(
      `ОГЭ · Химия · Вариант ${vi + 1}`,
      '180 минут. Можно таблицы Менделеева и растворимости, ряд металлов, калькулятор'
    ),
    bloki
  ).map((page, idx, arr) => [...page, podval(`Вариант ${vi + 1} · лист ${idx + 1} из ${arr.length}`)]);
}

const variantyPages = [0, 1, 2, 3].flatMap((vi) => prostorno((n) => listyVarianta(vi, n), 3, 1).map((l) => () => sIndeksami(l)));

// Ответы ко всем 4 вариантам: 1 вариант на 1 листе А4
function stranicaOtvety(vi) {
  const all = gotovyyVariant(vi);
  const out = zagolovok(
    `Ответы и баллы · Вариант ${vi + 1}`,
    `Максимум ${META.maxPoints} баллов · 0–9: «2», 10–20: «3», 21–30: «4», 31–38: «5»`
  );
  const rows = [
    ['№', 'Ответ', 'Балл'],
    ...all.filter((t) => t.part === 1).map((t) => [t.type, chistit(t.displayAnswer), String(t.maxPoints)]),
  ];
  const tb = tablica(12, 31, [12, 156, 18], 7.4, rows, {
    size: 3.5,
    levyy: [1],
    shapka: 9,
    cveta: (_, j) => (j === 1 ? OTV : null),
  });
  out.push(...tb.chasti);
  // Часть 2 – полные ответы под таблицей, без сокращений
  let y2 = tb.niz + 7;
  for (const t of all.filter((z) => z.part === 2)) {
    const b = abzac(`${t.type} (${t.maxPoints}\u00a0б.). ${chistit(t.displayAnswer)}`, 14, y2, 182, 3.3);
    out.push(...b.chasti);
    y2 = b.niz + 2;
  }
  const noteY = Math.max(y2 + 2, 244);
  out.push(pole(12, noteY, 186, 32, '#fffdf3', 0.3));
  const a = abzac(
    'Задания 1–19: сверь ответ (до 24 баллов). Задания 20–23: сравни решение с образцом (до 14 баллов), критерии приведены на странице. Шкала 2026 года, на 2027 год рекомендации выйдут позже.',
    16, noteY + 6, SHIR, 3.8
  );
  out.push(...a.chasti);
  out.push(levo('Итог: ____ из 38 баллов · отметка: ____', 16, noteY + 25, 4.1, { c: OTV, zhirno: true }));
  out.push(T(`Ключ к варианту ${vi + 1}`, 105, 286, 3.4, { c: SER }));
  return sIndeksami(out);
}

// Бланк «Мои баллы по номерам»
function listBlank() {
  const out = zagolovok(
    'Бланк «Мои баллы по номерам»',
    'Отмечай баллы после каждого пробного варианта ОГЭ по химии'
  );
  const rows = [
    ['№', 'Тема задания', 'Макс.', 'В1', 'В2', 'В3', 'В4'],
    ...STRUCTURE.map(([num, topic, pts]) => [num, topic, String(pts), '', '', '', '']),
    ['Σ', 'Всего баллов', '38', '', '', '', ''],
  ];
  const tb = tablica(12, 31, [12, 102, 14, 14.5, 14.5, 14.5, 14.5], 7.8, rows, {
    size: 3.3,
    levyy: [1],
    shapka: 9,
  });
  out.push(...tb.chasti);
  const scaleY = Math.max(tb.niz + 5, 232);
  out.push(pole(12, scaleY, 186, 278 - scaleY, '#fffdf3', 0.35));
  out.push(levo('Шкала перевода баллов 2026 года (на 2027 год выйдет позже):', 16, scaleY + 8, 4.0, { zhirno: true, c: OTV }));
  out.push(levo('0–9: «2»;  10–20: «3»;  21–30: «4»;  31–38: «5»;  профиль: от 27', 16, scaleY + 17, 3.8, { zhirno: true }));
  out.push(levo('Цель на следующий вариант: _________________________________', 16, scaleY + 29, 3.8));
  out.push(T('Бланк самопроверки', 105, 286, 3.4, { c: SER }));
  return out;
}

// Памятка с формулами, качественными реакциями и правилами
const listPamyatka = () => sIndeksami(pamyatka('Памятка · ОГЭ по химии', [
  ['Расчётные формулы', [
    'n = m : M (моль);   n = V : Vm, где Vm = 22,4 л/моль (н.у.)',
    'w(элемента) = (k · Ar : Mr) · 100 %',
    'w(вещества в растворе) = (m в-ва : m р-ра) · 100 %',
  ]],
  ['Относительные атомные массы (округлённые)', [
    `H=${ATOMIC_MASSES.H}, C=${ATOMIC_MASSES.C}, N=${ATOMIC_MASSES.N}, O=${ATOMIC_MASSES.O}, Na=${ATOMIC_MASSES.Na}, Mg=${ATOMIC_MASSES.Mg}, Al=${ATOMIC_MASSES.Al}, Si=${ATOMIC_MASSES.Si}, P=${ATOMIC_MASSES.P}`,
    `S=${ATOMIC_MASSES.S}, Cl=${ATOMIC_MASSES.Cl}, K=${ATOMIC_MASSES.K}, Ca=${ATOMIC_MASSES.Ca}, Fe=${ATOMIC_MASSES.Fe}, Cu=${ATOMIC_MASSES.Cu}, Zn=${ATOMIC_MASSES.Zn}, Ag=${ATOMIC_MASSES.Ag}, Ba=${ATOMIC_MASSES.Ba}`,
  ]],
  ['Классы неорганических веществ', [
    himiya('Оксиды: основные (CaO, Na2O), кислотные (CO2, SO3), амфотерные (ZnO, Al2O3).'),
    himiya('Основания: растворимые щёлочи (NaOH, KOH, Ba(OH)2) и нерастворимые (Cu(OH)2).'),
    himiya('Кислоты: бескислородные (HCl, H2S) и кислородсодержащие (H2SO4, HNO3).'),
  ]],
  ['Качественные реакции', QUAL_REACTIONS.map(([ion, r, res]) => chistit(`${ion} + ${r} → ${res}`))],
  ['Окисление и восстановление', [
    'Окисление: отдача электронов, степень окисления повышается.',
    'Восстановление: принятие электронов, степень окисления понижается.',
    'Окислитель сам восстанавливается; восстановитель сам окисляется.',
  ]],
  ['Шкала 2026 года (на 2027 год – позже)', [
    '0–9: «2»;  10–20: «3»;  21–30: «4»;  31–38: «5»;  профиль: от 27',
    'Время работы: 180 минут. Часть 1: 24 балла. Часть 2: 14 баллов.',
  ]],
], { size: 4.5, verh: 32, niz: 280 }));

// План подготовки на 8 недель
function listPlan() {
  const out = zagolovok(
    'План подготовки на 8 недель',
    'Отмечай галочкой каждую выполненную неделю перед ОГЭ 2027'
  );
  const rows = [
    ['Неделя', 'Темы и номера заданий', 'Готово'],
    ...WEEKLY_PLAN.map(([w, txt]) => [w, chistit(txt), '']),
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
    '1. Занимайся 3–4 раза в неделю по 40–50 минут, держи под рукой таблицы.',
    '2. Для задания 20 тренируйся составлять электронный баланс до конца.',
    '3. После каждого варианта отмечай баллы в бланке «Мои баллы».',
    '4. На 8-й неделе реши полный вариант за 180 минут по таймеру.',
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

const iconSvg = `<rect x="24" y="18" width="72" height="58" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/><text x="60" y="44" font-size="14" font-weight="700" text-anchor="middle" fill="#222">ОГЭ</text><text x="60" y="64" font-size="11" font-weight="700" text-anchor="middle" fill="#b30062">Химия</text>`;

export const NABORY = {
  ogehim: nabor(
    'oge-po-himii',
    [
      {
        id: 'varianty',
        n: 'ОГЭ по химии: 4 варианта А4',
        alt: 'четыре чёрно-белых варианта с местом для ответов',
        t: '4 варианта с местом для решения',
        listy: listy(...variantyPages),
      },
      {
        id: 'otvety',
        n: 'ОГЭ по химии: ответы ко всем вариантам',
        alt: 'ответы и баллы к четырём вариантам',
        t: 'Ответы и баллы (4 листа)',
        listy: listy(() => stranicaOtvety(0), () => stranicaOtvety(1), () => stranicaOtvety(2), () => stranicaOtvety(3)),
      },
      {
        id: 'blank',
        n: 'ОГЭ по химии: бланк «Мои баллы»',
        alt: 'таблица баллов и шкала перевода в отметку',
        t: 'Бланк «Мои баллы» (1 лист)',
        listy: listy(listBlank),
      },
      {
        id: 'pamyatka',
        n: 'ОГЭ по химии: памятка с формулами и признаками',
        alt: 'расчётные формулы, атомные массы и качественные реакции',
        t: 'Памятка с формулами (1 лист)',
        listy: listy(listPamyatka),
      },
      {
        id: 'plan',
        n: 'ОГЭ по химии: план подготовки на 8 недель',
        alt: 'понедельный план подготовки с отметками',
        t: 'План на 8 недель (1 лист)',
        listy: listy(listPlan),
      },
    ],
    [0, 1, 3, '#b30062'],
    ['ОГЭ 2027', 'химия', iconSvg]
  ),
};
