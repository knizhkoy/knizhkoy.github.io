// Листы А4 для страницы «ВПР по математике 8 класс 2027».
// 5 наборов: 4 варианта, ответы ко всем вариантам, бланк «Мои баллы», памятка, план на 6 недель.
import {
  VPRMA8_KURSY,
  VPRMA8_PLAN_6,
  VPRMA8_STRUKTURA,
  VARIANTY,
  risunokSvg,
  slovaBally,
} from '../../site/js/engine/vprma8.js';
import {
  OTV,
  T,
  abzac,
  levo,
  liniya,
  listy,
  pamyatka,
  pole,
  tablica,
  zagolovok,
} from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';
import { abzacD, mestoOtveta, prostorno, shapkaVarianta, stranicy, svgNaList } from './vpr-potok.mjs';

const SHIR = 172;
const X0 = 12;

// Убираем редкие знаки, которых может не быть в печатном шрифте.
const chist = (s) =>
  String(s ?? '')
    .replace(/\u2014/g, '–')
    .replace(/>=/g, '≥')
    .replace(/<=/g, '≤')
    .replace(/→/g, 'к')
    .replace(/←/g, 'от')
    .replace(/△/g, 'треуг.')
    .replace(/⊥/g, 'перп.');

const SHIR_RIS = { pryamaya: 66, grafik: 58, par: 48, trapeciya: 48, trapeciya_h: 52, pryam_tr: 46, graf: 56, tablica: 62 };
// Листы одной части варианта: рисунки те же, что на экране; задания сами раскладываются по страницам.
function listyChasti(v, chast, strok) {
  const alg = chast === 1; const spisok = VARIANTY[v].filter((t) => (t.num <= 9) === alg);
  const bloki = spisok.map((t) => (y0) => {
    const a = abzacD(`${t.num}. ${chist(t.usl)} (${slovaBally(t.bally)})`, 14, y0 + 3.2, 184, 4.3); const out = [...a.chasti]; let y = a.niz - 2;
    if (t.tip === 'vybor' && t.varianty) for (let i = 0; i < t.varianty.length; i += 2) { const r = [0, 1].filter((j) => t.varianty[i + j] !== undefined).map((j) => abzacD(`${'АБВГ'[i + j]}) ${chist(t.varianty[i + j])}`, 18 + j * 90, y + 3.2, 86, 4)); r.forEach((q) => out.push(...q.chasti)); y = Math.max(...r.map((q) => q.niz)) - 1.6; }
    if (t.ris) { const r = svgNaList(risunokSvg(t.ris, true), 18, y, SHIR_RIS[t.ris.tip] ?? 56); out.push(...r.chasti); y = r.niz - 1; }
    const m = mestoOtveta(18, y, 196, t.tip === 'razv' ? strok : 0); out.push(...m.chasti);
    return { chasti: out, niz: m.niz };
  });
  return stranicy(shapkaVarianta(`ВПР · Математика, 8 класс · Вариант ${v + 1} · Часть ${chast}`, alg ? 'Алгебра, задания 1–9. На всю работу – два урока.' : 'Геометрия, вероятность и статистика, задания 10–17.'), bloki);
}

function listOtvetov(vIdx) {
  const v = VARIANTY[vIdx];
  const out = [...zagolovok(`Ответы к варианту ${vIdx + 1}`, 'Баллы и критерии')];
  const rows = [['№', 'Ответ', 'Балл', 'Тема']];
  v.forEach((t) => {
    const tema = VPRMA8_STRUKTURA[t.num - 1].tema;
    rows.push([String(t.num), chist(t.otvet), String(t.bally), tema]);
  });
  const tab = tablica(X0, 32, [12, 62, 16, 82], 9.2, rows, {
    size: 3.7,
    levyy: [1, 3],
    shapka: 9,
    shs: 3.8,
  });
  out.push(...tab.chasti);
  let y = tab.niz + 8;
  out.push(levo('Критерии для заданий 8, 9, 13, 17 (по 2 балла):', X0, y, 4.2, { zhirno: true, c: OTV }));
  y += 6;
  const k1 = abzac(
    '2 балла: верный ход решения и правильный ответ. 1 балл: верная идея, но есть одна вычислительная ошибка или не записаны единицы измерения. 0 баллов: решение не начато или неверно.',
    X0,
    y,
    SHIR,
    4.0,
    { shag: 5.8 }
  );
  out.push(...k1.chasti);
  y = k1.niz + 4;
  out.push(
    pole(X0, y, 172, 27, '#f6f3e8', 0.3),
    levo('Перевод баллов в отметку (по каждому курсу):', X0 + 4, y + 7, 4.0, { zhirno: true }),
    levo('Алгебра (макс. 11): «2» 0–2, «3» 3–5, «4» 6–8, «5» 9–11', X0 + 4, y + 13, 3.8),
    levo('Геометрия (макс. 5): «2» 0, «3» 1, «4» 2–3, «5» 4–5', X0 + 4, y + 18, 3.8),
    levo('Вероятность (макс. 6): «2» 0–1, «3» 2–3, «4» 4, «5» 5–6', X0 + 4, y + 23, 3.8)
  );
  return out;
}

function blankBallov(otvety = false) {
  const out = [
    ...zagolovok(
      otvety ? 'Бланк «Мои баллы»: образец' : 'Бланк «Мои баллы»',
      'Запиши свои баллы за каждый номер и посчитай отметку по трём курсам'
    ),
  ];
  const rows = [['№', 'Курс', 'Макс.', 'Мой балл', 'Что повторить']];
  VPRMA8_STRUKTURA.forEach((s) => {
    const kursShort = s.kurs === 'alg' ? 'Алгебра' : s.kurs === 'geom' ? 'Геом.' : 'Вероятн.';
    rows.push([
      String(s.num),
      kursShort,
      String(s.bally),
      otvety ? String(s.bally) : '',
      otvety ? 'выполнено' : '',
    ]);
  });
  const tab = tablica(X0, 32, [12, 32, 16, 26, 86], 9.2, rows, {
    size: 3.8,
    levyy: [1, 4],
    shapka: 9,
    shs: 3.7,
  });
  out.push(...tab.chasti);
  let y = tab.niz + 8;
  const itogRows = [
    ['Курс', 'Макс.', 'Мой балл', '«2»', '«3»', '«4»', '«5»'],
    ['Алгебра', '11', otvety ? '11' : '', '0–2', '3–5', '6–8', '9–11'],
    ['Геометрия', '5', otvety ? '5' : '', '0', '1', '2–3', '4–5'],
    ['Вероятность и статистика', '6', otvety ? '6' : '', '0–1', '2–3', '4', '5–6'],
  ];
  const t2 = tablica(X0, y, [58, 16, 26, 18, 18, 18, 18], 9.5, itogRows, {
    size: 3.7,
    levyy: [0],
    shapka: 9,
    shs: 3.6,
  });
  out.push(...t2.chasti);
  y = t2.niz + 8;
  out.push(levo('Твои выводы и план на неделю:', X0, y, 4.1, { zhirno: true }));
  for (let i = 0; i < 4; i++) {
    const ly = y + 8 + i * 9;
    if (ly < 276) out.push(liniya(X0, ly, 184, ly, 0.25, '#888'));
  }
  return out;
}

function listPamyatka() {
  const out = pamyatka(
    'Памятка: математика 8 класс',
    [
      [
        'Алгебра: корни и уравнения',
        [
          ['√(a · b) = √a · √b   |   a² − b² = (a − b)(a + b)'],
          ['ax² + bx + c = 0:  D = b² − 4ac;  x = (−b ± √D) : (2a)'],
          'Если D > 0 – два корня; D = 0 – один корень; D < 0 – корней нет.',
          'Графики: y = kx + b (прямая), y = k/x (гипербола), y = x² (парабола), y = |x| (угол).',
        ],
      ],
      [
        'Геометрия: площади и Пифагор',
        [
          ['c² = a² + b²   |   S прям. тр. = a · b : 2'],
          ['S трап. = (a + b) : 2 · h   |   m = (a + b) : 2'],
          'В параллелограмме, ромбе и трапеции сумма соседних углов при боковой стороне равна 180°.',
          'Частые тройки Пифагора: 3–4–5, 6–8–10, 5–12–13, 8–15–17, 9–12–15.',
        ],
      ],
      [
        'Вероятность и статистика',
        [
          ['P = m : n   |   P(не A) = 1 − P(A)'],
          'Среднее: сумма всех чисел : их количество. Размах: наибольшее − наименьшее.',
          'Медиана: центральное число в ряду, записанном по возрастанию.',
        ],
      ],
    ],
    { size: 4.5, verh: 32, niz: 215 }
  );
  // Добавим компактную таблицу квадратов 11–20 внизу листа.
  let y = 216;
  out.push(levo('Таблица квадратов от 11 до 20:', X0, y, 4.4, { zhirno: true, c: OTV }));
  const sqRows = [
    ['n', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20'],
    ['n²', '121', '144', '169', '196', '225', '256', '289', '324', '361', '400'],
  ];
  const st = tablica(X0, y + 4, [16, 15.6, 15.6, 15.6, 15.6, 15.6, 15.6, 15.6, 15.6, 15.6, 15.6], 10, sqRows, {
    size: 3.9,
    levyy: [],
    shapka: 9,
    shs: 3.8,
  });
  out.push(...st.chasti);
  out.push(levo('Удачи на работе! Сначала решай лёгкие номера, потом возвращайся к трудным.', X0, 255, 4.1));
  return out;
}

function listPlan() {
  const out = [
    ...zagolovok(
      'План подготовки к ВПР на 6 недель',
      'Повторяй понемногу, но регулярно. Отмечай галочкой выполненную неделю'
    ),
  ];
  const rows = [['Неделя', 'Что повторить', 'Номера', 'Готово']];
  VPRMA8_PLAN_6.forEach(([ned, tema, nom]) => {
    rows.push([ned, tema, nom, '']);
  });
  const tab = tablica(X0, 34, [24, 96, 32, 20], 19, rows, {
    size: 3.9,
    levyy: [1],
    shapka: 10,
    shs: 3.9,
  });
  out.push(...tab.chasti);
  VPRMA8_PLAN_6.forEach((_, i) => out.push(pole(X0 + 158.5, 44 + i * 19 + 6, 7, 7, 'none', 0.35)));
  let y = tab.niz + 10;
  out.push(levo('Советы, как всё успеть без перегрузки:', X0, y, 4.4, { zhirno: true, c: OTV }));
  y += 7;
  [
    '1. Начинай с номеров, которые получаются уверенно (№ 1, 2, 3, 6, 10, 14).',
    '2. Для заданий 8, 9, 13, 17 всегда записывай ход решения, даже если ответ очевиден.',
    '3. Раз в неделю пиши один полный вариант с таймером на 90 минут.',
    '4. После проверки выписывай ошибки в тетрадь и через 3 дня решай похожую задачу.',
    '5. За день до ВПР не перегружайся: перечитай памятку и выспись.',
  ].forEach((s) => {
    const a = abzac(s, X0, y, SHIR, 4.1, { shag: 5.8 });
    out.push(...a.chasti);
    y = a.niz + 2.5;
  });
  out.push(pole(X0, y + 4, 172, 28, '#f6f3e8', 0.3));
  out.push(levo('Мои цели и дата ВПР:', X0 + 4, y + 11, 4.0, { zhirno: true }));
  out.push(liniya(X0 + 4, y + 19, 178, y + 19, 0.25, '#888'));
  out.push(liniya(X0 + 4, y + 27, 178, y + 27, 0.25, '#888'));
  out.push(T('Период проведения ВПР в 2027 году – с 19 апреля по 21 мая.', 105, 281, 3.5, { c: '#555' }));
  return out;
}

const kartaSvg = `<rect x="20" y="18" width="80" height="58" rx="4" fill="#fff3c9" stroke="#222" stroke-width="1.5"/>` +
  `<text x="60" y="42" font-size="14" font-weight="700" text-anchor="middle" fill="#222">ВПР 8</text>` +
  `<text x="60" y="60" font-size="10" text-anchor="middle" fill="#b30062">17 заданий</text>`;

const L = [
  {
    id: 'varianty',
    n: 'ВПР математика 8 класс: 4 варианта с местом для ответов',
    t: '4 варианта (ч/б А4)',
    alt: 'Четыре варианта ВПР по математике 8 класс в чёрно-белом виде с линиями для ответов',
    listy: listy(...[0, 1, 2, 3].flatMap((v) => [1, 2].flatMap((c) => prostorno((n) => listyChasti(v, c, n)))).map((l) => () => l)),
  },
  {
    id: 'otvety',
    n: 'ВПР математика 8 класс: ответы ко всем вариантам',
    t: 'Ответы и баллы (4 варианта)',
    alt: 'Ответы, баллы и критерии оценивания ко всем четырём вариантам ВПР 8 класс',
    listy: listy(
      () => listOtvetov(0),
      () => listOtvetov(1),
      () => listOtvetov(2),
      () => listOtvetov(3)
    ),
  },
  {
    id: 'blank-ballov',
    n: 'Бланк «Мои баллы» для ВПР по математике 8 класс',
    t: 'Бланк «Мои баллы»',
    alt: 'Таблица для записи баллов за 17 заданий и шкала перевода в отметку',
    listy: listy(() => blankBallov()),
  },
  {
    id: 'pamyatka',
    n: 'Памятка по математике 8 класс к ВПР',
    t: 'Памятка и таблица квадратов',
    alt: 'Основные формулы 8 класса по алгебре, геометрии, вероятности и таблица квадратов',
    listy: listy(listPamyatka),
  },
  {
    id: 'plan-6-nedel',
    n: 'План подготовки к ВПР 8 класс на 6 недель',
    t: 'План на 6 недель',
    alt: 'Пошаговый план подготовки к ВПР по математике 8 класс на шесть недель с чек-листом',
    listy: listy(listPlan),
  },
];

export const NABORY = {
  vprma8: nabor(
    'vpr-po-matematike-8-klass',
    L,
    [0, 1, 3, '#1f5fae'],
    ['ВПР математика 8', 'Варианты и ответы', kartaSvg]
  ),
};
