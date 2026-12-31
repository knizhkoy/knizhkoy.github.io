// Листы А4 для страницы «ЕГЭ по химии 2027»: 5 наборов через listy / nabor / vpr-potok.
import {
  gotovyyVariant, META, QUAL_REACTIONS, SCALE_56,
  strokiLista, STRUCTURE, svgZadaniya, WEEKLY_PLAN,
} from '../../site/js/engine/egehim.js';
import { abzac, levo, listy, OTV, pamyatka, pole, T, tablica, zagolovok } from './chasti-lista.mjs';
import { izYunikoda, znaki } from './indeksy.mjs';
import { nabor } from './shkola-listy.mjs';
import { abzacD, mestoOtveta, podval, prostorno, shapkaVarianta, stranicy, svgNaList } from './vpr-potok.mjs';
import { naTy } from './vpru-listy.mjs';

const SHIR = 172;
const SER = '#777';

// Индексы, заряды и стрелки рисует indeksy.mjs; остальные знаки, которых нет в PT Sans, – словами
const chistList = (s) => izYunikoda(naTy(String(s ?? '').replace(/_/g, ' ')))
  .replace(/\u2014/g, '–')
  .replace(/->/g, '→')
  .replace(/≥/g, 'не менее ')
  .replace(/≤/g, 'не более ')
  .replace(/\s*↓/g, ' (осадок)')
  .replace(/\s*↑/g, ' (газ)')
  .replace(/≡/g, '=')
  .replace(/ⁿ/g, '^{n}')
  .replace(/ω/g, 'w')
  .replace(/Δ/g, 'd');
const sZnakami = (list) => list.flatMap(znaki);

// Листы варианта: раскладка через vpr-potok
function listyVarianta(vi, strok) {
  const bloki = gotovyyVariant(vi).map((t) => (y0) => {
    const out = [];
    let q = y0 + 2.8;
    const lines = strokiLista(t.prompt);
    lines.forEach((s, i, vse) => {
      const txt = chistList(`${i ? '' : `${t.type}. `}${s}${i === vse.length - 1 ? ` (${t.maxPoints}\u00a0б.)` : ''}`);
      const a = abzacD(txt, i ? 18 : 14, q, i ? SHIR - 4 : SHIR, 4.3, { shag: 5.8 });
      out.push(...a.chasti);
      q = a.niz;
    });
    let y = q - 1.0;
    if (t.svgType) {
      const r = svgNaList(svgZadaniya(t), 20, y, 102);
      out.push(...r.chasti);
      y = r.niz - 0.5;
    }
    const m = mestoOtveta(18, y, 194, t.part === 2 ? Math.max(strok, 2) : Math.max(0, strok - 1));
    out.push(...m.chasti);
    return { chasti: out, niz: m.niz };
  });
  return stranicy(
    shapkaVarianta(
      `ЕГЭ · Химия · Вариант ${vi + 1}`,
      'На всю работу – 210 минут. Возьми таблицу Менделеева, растворимость и калькулятор.'
    ),
    bloki
  ).map((page, idx, arr) => [...page, podval(`Вариант ${vi + 1} · лист ${idx + 1} из ${arr.length}`)]);
}

const variantyPages = [0, 1, 2, 3].flatMap((vi) => prostorno((n) => listyVarianta(vi, n), 3, 1).map((l) => () => sZnakami(l)));

// Ответы к варианту (1 вариант = 1 лист А4)
function stranicaOtvety(vi) {
  const all = gotovyyVariant(vi);
  const p1 = all.filter((t) => t.part === 1);
  const p2 = all.filter((t) => t.part === 2);
  const out = zagolovok(
    `Ответы и баллы · Вариант ${vi + 1}`,
    `Максимум ${META.maxPoints} первичных баллов · порог 36 тестовых (11 первичных)`
  );
  const half = Math.ceil(p1.length / 2);
  const rows = [
    ['№', 'Ответ', 'Балл', '№', 'Ответ', 'Балл'],
    ...Array.from({ length: half }, (_, i) => {
      const a = p1[i];
      const b = p1[i + half];
      return [
        a ? a.type : '', a ? chistList(a.displayAnswer) : '', a ? String(a.maxPoints) : '',
        b ? b.type : '', b ? chistList(b.displayAnswer) : '', b ? String(b.maxPoints) : '',
      ];
    }),
  ];
  const tb = tablica(12, 32, [14, 62, 17, 14, 62, 17], 8.2, rows, {
    size: 3.8,
    levyy: [1, 4],
    shapka: 9,
    cveta: (_, j) => (j === 1 || j === 4 ? OTV : null),
  });
  out.push(...tb.chasti);

  let y = tb.niz + 8;
  out.push(levo('Часть 2 (сверь решение по смыслу, ставь баллы по критериям):', 12, y, 4.2, { zhirno: true, c: OTV }));
  y += 6.5;
  for (const t of p2) {
    const txt = chistList(`№ ${t.type} (${t.maxPoints} б.): ${t.displayAnswer}`);
    const a = abzac(txt, 12, y, SHIR + 10, 3.7, { shag: 5.0 });
    out.push(...a.chasti);
    y = a.niz + 2.8;
  }

  const boxY = Math.max(y + 4, 256);
  out.push(pole(12, boxY, 186, 22, '#fffdf3', 0.35));
  out.push(levo('Итог: ____ из 56 первичных · тестовый балл: ____ · отметка: ____', 16, boxY + 9, 4.0, { c: OTV, zhirno: true }));
  out.push(levo('Шкала перевода указана по данным 2026 года.', 16, boxY + 17, 3.6, { c: '#444' }));
  out.push(T(`Ключ к варианту ${vi + 1}`, 105, 286, 3.4, { c: SER }));
  return sZnakami(out);
}

const SHORT_TOPICS = [
  'Строение атома', 'Периодический закон', 'Степени окисления', 'Химическая связь',
  'Классы неорганики', 'Реакции: X и Y', 'Вещество и реагенты', 'Реагенты и продукты',
  'Связь неорганики', 'Классы органики', 'Строение и изомерия', 'Углеводороды (выбор)',
  'Кислород- и азотсод.', 'Углеводороды (соотв.)', 'Кислородсод. (соотв.)', 'Связь органики',
  'Типы реакций', 'Скорость реакции', 'ОВР: свойства', 'Электролиз',
  'Гидролиз и pH', 'Равновесие', 'Расчёт равновесия', 'Качественные реакции',
  'Полимеры и произв.', 'Массовая доля (%)', 'Тепловой эффект', 'Выход и примеси',
  'ОВР и баланс', 'Ионное уравнение', 'Неорг. цепочка (4)', 'Орг. цепочка (5)',
  'Формула орг. вещ-ва', 'Расчётная задача',
];

// Бланк «Мои баллы по номерам» (34 задания: 2 столбца по 17 строк, чтобы уместиться крупно)
function listBlank() {
  const out = zagolovok(
    'Бланк «Мои баллы по номерам»',
    'Отмечай первичные баллы после каждого пробного варианта ЕГЭ по химии'
  );
  const left = STRUCTURE.slice(0, 17);
  const right = STRUCTURE.slice(17, 34);
  const rows = [
    ['№', 'Тема', 'Макс.', 'Балл', '№', 'Тема', 'Макс.', 'Балл'],
    ...left.map((r, i) => {
      const q = right[i];
      return [r[0], SHORT_TOPICS[i], String(r[2]), '', q[0], SHORT_TOPICS[i + 17], String(q[2]), ''];
    }),
  ];
  const tb = tablica(12, 34, [10, 56, 13, 14, 10, 56, 13, 14], 10.6, rows, {
    size: 3.4,
    levyy: [1, 5],
    shapka: 9.5,
  });
  out.push(...tb.chasti);

  const scaleY = Math.max(tb.niz + 6, 232);
  out.push(pole(12, scaleY, 186, 276 - scaleY, '#fffdf3', 0.35));
  out.push(levo('Пороги и шкала перевода (по 2026 году):', 16, scaleY + 8, 4.2, { zhirno: true, c: OTV }));
  out.push(levo('Аттестат: 11 первичных = 36 тестовых · Вузы Минобрнауки: 14 первичных = 40 тестовых', 16, scaleY + 17, 3.7));
  out.push(levo('36 первичных (часть 1) = 69 тестовых · 50 первичных = 90 тестовых · 56 = 100 тестовых', 16, scaleY + 25, 3.7));
  out.push(levo('Мой результат: ______ из 56 первичных  ·  Цель: ______ тестовых', 16, scaleY + 35, 4.0, { zhirno: true }));
  out.push(T('Бланк самопроверки', 105, 286, 3.4, { c: SER }));
  return out;
}

// Памятка с правилами, качественными реакциями и шкалой
const listPamyatka = () => sZnakami(pamyatka('Памятка · ЕГЭ по химии', [
  ['Структура работы (210 минут, 56 первичных баллов)', [
    ['Часть 1: 28 заданий (36 б.)  ·  Часть 2: 6 заданий (20 б.)'],
    'По 2 балла в части 1: номера 6, 7, 8, 14, 15, 22, 23, 24.',
    'Развёрнутые ответы: 29 (2 б.), 30 (2 б.), 31 (4 б.), 32 (5 б.), 33 (3 б.), 34 (4 б.).',
  ]],
  ['Электролиз водных растворов', [
    'Катод: до Al выделяется H_{2}; от Al до H – металл и H_{2}; после H – только металл.',
    'Анод: бескислородные (кроме F) – неметалл; F и кислородсодержащие – O_{2}.',
  ]],
  ['Гидролиз солей и среда раствора', [
    'Сильная к-та + сильное основание: нейтральная (pH = 7).',
    'Сильная к-та + слабое основание: кислая (pH < 7). Слабая к-та + сильное: щелочная (pH > 7).',
  ]],
  ['Основные формулы для расчётных задач', [
    ['n = m : M   ·   V = n · 22,4 л/моль (н. у.)   ·   w = m_{в-ва} : m_{р-ра} · 100 %'],
    ['выход = m_{практ} : m_{теор} · 100 %   ·   c = n : V_{р-ра} (моль/л)'],
  ]],
  ['Качественные реакции', [
    ...QUAL_REACTIONS.slice(0, 10).map(([ion, r, res]) => chistList(`${ion} + ${r}: ${res}.`)),
  ]],
  ['Ключевые точки шкалы (по 2026 году)', [
    [`11 перв. = ${SCALE_56[11]} тест. (порог) · 14 = ${SCALE_56[14]} (вузы) · 36 = ${SCALE_56[36]} · 45 = ${SCALE_56[45]} · 56 = ${SCALE_56[56]}`],
  ]],
], { size: 4.4, verh: 33, niz: 282 }));

// План подготовки на 8 недель
function listPlan() {
  const out = zagolovok(
    'План подготовки на 8 недель',
    'Отмечай галочкой каждую выполненную неделю перед ЕГЭ по химии 2027'
  );
  const rows = [
    ['Неделя', 'Темы и номера заданий', 'Готово'],
    ...WEEKLY_PLAN.map(([w, txt]) => [w, chistList(txt), '']),
  ];
  const tb = tablica(12, 34, [28, 134, 24], 20, rows, {
    size: 4.0,
    levyy: [1],
    shapka: 10,
  });
  out.push(...tb.chasti);
  WEEKLY_PLAN.forEach((_, i) => out.push(pole(183, 34 + 10 + i * 20 + 6.5, 7, 7, 'none', 0.35)));
  const boxY = Math.max(tb.niz + 8, 212);
  out.push(pole(12, boxY, 186, 278 - boxY, '#fffdf3', 0.35));
  out.push(levo('Как готовиться к экзамену:', 16, boxY + 9, 4.3, { zhirno: true, c: OTV }));
  const tips = [
    '1. Тренируйся 4 раза в неделю по 45–60 минут, веди тетрадь с ошибками.',
    '2. Всегда проверяй коэффициенты и заряды в ОВР и ионных уравнениях.',
    '3. Для задач № 26–28, 33 и 34 расписывай формулу и единицы измерения.',
    '4. На 8-й неделе реши два полных варианта за 210 минут по таймеру.',
  ];
  let ty = boxY + 19;
  for (const s of tips) {
    const a = abzac(s, 16, ty, SHIR, 4.0, { shag: 5.5 });
    out.push(...a.chasti);
    ty = a.niz + 2.5;
  }
  out.push(levo('Дата экзамена: ______________________   Цель: _______ баллов', 16, 270, 4.1, { zhirno: true }));
  out.push(T('План подготовки на 8 недель', 105, 286, 3.4, { c: SER }));
  return out;
}

const iconSvg = `<rect x="24" y="18" width="72" height="58" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/><text x="60" y="44" font-size="14" font-weight="700" text-anchor="middle" fill="#222">ЕГЭ</text><text x="60" y="64" font-size="11" font-weight="700" text-anchor="middle" fill="#b30062">Химия</text>`;

export const NABORY = {
  egehim: nabor(
    'ege-po-himii',
    [
      {
        id: 'varianty',
        n: 'ЕГЭ по химии: 4 варианта А4',
        alt: 'четыре чёрно-белых варианта с местом для ответов',
        t: '4 варианта с местом для решения',
        listy: listy(...variantyPages),
      },
      {
        id: 'otvety',
        n: 'ЕГЭ по химии: ответы ко всем вариантам',
        alt: 'ответы и баллы к четырём вариантам',
        t: 'Ответы и баллы (4 листа)',
        listy: listy(() => stranicaOtvety(0), () => stranicaOtvety(1), () => stranicaOtvety(2), () => stranicaOtvety(3)),
      },
      {
        id: 'blank',
        n: 'ЕГЭ по химии: бланк «Мои баллы»',
        alt: 'таблица баллов и шкала перевода в тестовые баллы',
        t: 'Бланк «Мои баллы» (1 лист)',
        listy: listy(listBlank),
      },
      {
        id: 'pamyatka',
        n: 'ЕГЭ по химии: памятка с правилами',
        alt: 'структура ЕГЭ, электролиз, гидролиз, качественные реакции и шкала',
        t: 'Памятка с правилами (1 лист)',
        listy: listy(listPamyatka),
      },
      {
        id: 'plan',
        n: 'ЕГЭ по химии: план подготовки на 8 недель',
        alt: 'понедельный план подготовки с отметками',
        t: 'План на 8 недель (1 лист)',
        listy: listy(listPlan),
      },
    ],
    [0, 1, 3, '#b30062'],
    ['ЕГЭ 2027', 'химия', iconSvg]
  ),
};
