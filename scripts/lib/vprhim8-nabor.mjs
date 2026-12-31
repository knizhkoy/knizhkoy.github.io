// Листы А4 для страницы «ВПР по химии 8 класс 2027»: 6 наборов через listy, dva, nabor и vpr-potok.
import { AR_TABLE, META, STRUCTURE, VALENCE_TABLE, WEEKLY_PLAN } from '../../site/js/engine/vprhim8-dannye.js';
import { gotovyyVariant, strokiLista, svgZadaniya, zadaniyaPoTipu } from '../../site/js/engine/vprhim8.js';
import { abzac, levo, listy, OTV, pamyatka, pole, T, tablica, zadaniya, zagolovok } from './chasti-lista.mjs';
import { izYunikoda, znaki } from './indeksy.mjs';
import { nabor } from './shkola-listy.mjs';
import { abzacD, mestoOtveta, podval, prostorno, shapkaVarianta, stranicy, svgNaList } from './vpr-potok.mjs';
import { naTy } from './vpru-listy.mjs';

const SHIR = 172;
const SER = '#777';
// Индексы, стрелки и степени рисует indeksy.mjs, обращение на листах – на «ты»
const chistiyTekst = (s) => izYunikoda(naTy(String(s ?? ''))
  .replace(/->/g, '→')
  .replace(/≥/g, 'не меньше ')
  .replace(/≤/g, 'не больше '));
const sZnakami = (list) => list.flatMap(znaki);

// Текст задания построчно: { chasti, niz }
function tekstNaList(text, y, { nomer = '', hvost = '' } = {}) {
  const chasti = [];
  let q = y;
  strokiLista(chistiyTekst(text)).forEach((s, i, vse) => {
    const a = abzacD(`${i ? '' : nomer}${s}${i === vse.length - 1 ? hvost : ''}`, i ? 19 : 14, q, i ? SHIR - 2 : SHIR + 3, 4.3);
    chasti.push(...a.chasti);
    q = a.niz;
  });
  return { chasti, niz: q };
}

// Место под ответ на подпункт
function mestoPunkta(p, y, dop) {
  if (p.kind === 'self' || p.fields[0].cmp === 'equation') return mestoOtveta(18, y, 196, dop + 1);
  const chasti = [];
  let q = y;
  if (p.fields.length === 1) return mestoOtveta(18, q - 1, 196, 0);
  for (let i = 0; i < p.fields.length; i += 3) {
    const m = mestoOtveta(18, q - 1, 196, 0, p.fields.slice(i, i + 3).map((f) => chistiyTekst(f.label)));
    chasti.push(...m.chasti);
    q = m.niz;
  }
  return { chasti, niz: q };
}

// Листы варианта: каждый подпункт – отдельный блок, по страницам раскладывает vpr-potok
function listyVarianta(vi, dop) {
  const bloki = gotovyyVariant(vi).flatMap((t) => t.parts.map((p, pi) => (y0) => {
    const out = [];
    let y = y0 + 3.2;
    if (!pi) {
      const a = tekstNaList(t.prompt, y, { nomer: `${t.type}. ` });
      out.push(...a.chasti);
      y = a.niz;
      if (t.svgType) {
        const r = svgNaList(svgZadaniya(t), 18, y - 1, 84);
        out.push(...r.chasti);
        y = r.niz + 4;
      }
    }
    const b = tekstNaList(p.text, y, { nomer: t.parts.length > 1 ? `${p.key}) ` : '', hvost: ` (${p.pts}\u00a0б.)` });
    out.push(...b.chasti);
    const m = mestoPunkta(p, b.niz - 1, dop);
    out.push(...m.chasti);
    return { chasti: out, niz: m.niz };
  }));
  return stranicy(
    shapkaVarianta(
      `ВПР · Химия 8 класс · Вариант ${vi + 1}`,
      'Два урока не более 45 минут. Атомные массы бери из памятки.'
    ),
    bloki
  ).map((page, idx, arr) => [...page, podval(`Вариант ${vi + 1} · лист ${idx + 1} из ${arr.length}`)]);
}

const variantyPages = [0, 1, 2, 3].flatMap((vi) => prostorno((n) => listyVarianta(vi, n), 2, 0).map((l) => () => sZnakami(l)));

// Ответы к вариантам: полные ответы потоком, сколько листов понадобится
function listyOtvetov(vi) {
  const listy_ = [];
  let out = [];
  let y = 0;
  const noviy = () => {
    out = zagolovok(
      `Ответы · Вариант ${vi + 1}${listy_.length ? ` · лист ${listy_.length + 1}` : ''}`,
      `Максимум ${META.maxPoints} балла · 0–15: «2», 16–27: «3», 28–37: «4», 38–44: «5»`
    );
    y = 31.5;
    listy_.push(out);
  };
  noviy();
  for (const t of gotovyyVariant(vi)) {
    if (y > 262) noviy();
    out.push(levo(`№ ${t.type} (${t.maxPoints} б.)`, 12, y, 4.1, { c: OTV, zhirno: true }));
    y += 5.1;
    // каждый подпункт – своей строкой, иначе ответ не найти глазами
    for (const s of chistiyTekst(t.displayAnswer).split(/ (?=\d+\.\d\) )/)) {
      let a = abzac(s, 16, y, 180, 3.9, { shag: 4.8 });
      if (a.niz > 274) {
        noviy();
        a = abzac(s, 16, y, 180, 3.9, { shag: 4.8 });
      }
      out.push(...a.chasti);
      y = a.niz + 0.6;
    }
    y += 1.2;
  }
  out.push(levo('Твой итог: ____ из 44 баллов · отметка: ____', 16, 277, 4.2, { c: OTV, zhirno: true }));
  return listy_.map((l) => [...l, T(`Ключ к варианту ${vi + 1}`, 105, 286, 3.4, { c: SER })]);
}

const otvetyPages = [0, 1, 2, 3].flatMap((vi) => listyOtvetov(vi).map((l) => () => sZnakami(l)));
// Бланк «Мои баллы по номерам»
function listBlank() {
  const out = zagolovok(
    'Бланк «Мои баллы по номерам»',
    'Отмечай баллы после каждого пробного варианта ВПР по химии'
  );
  const rows = [
    ['№', 'Тема задания', 'Макс.', 'В1', 'В2', 'В3', 'В4'],
    ...STRUCTURE.map(([num, topic, pts]) => [num, topic, String(pts), '', '', '', '']),
    ['Σ', 'Всего баллов', '44', '', '', '', ''],
  ];
  const tb = tablica(12, 34, [12, 102, 14, 14.5, 14.5, 14.5, 14.5], 13.5, rows, {
    size: 3.9,
    levyy: [1],
    shapka: 10,
  });
  out.push(...tb.chasti);
  const scaleY = Math.max(tb.niz + 8, 204);
  out.push(pole(12, scaleY, 186, 276 - scaleY, '#fffdf3', 0.35));
  out.push(levo('Шкала перевода баллов в отметку:', 16, scaleY + 9, 4.3, { zhirno: true, c: OTV }));
  out.push(levo('0–15: «2»    16–27: «3»    28–37: «4»    38–44: «5»', 16, scaleY + 19, 4.3, { zhirno: true }));
  out.push(levo('Какие номера повторить в первую очередь:', 16, scaleY + 32, 4.0));
  out.push(levo('________________________________________________________', 16, scaleY + 42, 4.0));
  out.push(levo('Цель на следующий вариант: ____ баллов', 16, scaleY + 55, 4.2, { zhirno: true }));
  out.push(T('Бланк самопроверки', 105, 286, 3.4, { c: SER }));
  return out;
}

// Памятка с правилами и единой таблицей относительных атомных масс
function listPamyatka() {
  const arList = Object.entries(AR_TABLE).map(([el, m]) => `${el} = ${String(m).replace('.', ',')}`);
  const row1 = arList.slice(0, 7).join(', ');
  const row2 = arList.slice(7, 14).join(', ');
  const row3 = arList.slice(14, 21).join(', ');
  const row4 = arList.slice(21).join(', ');
  return [
    ...pamyatka('Памятка · ВПР по химии 8 класс', [
      ['Главные формулы расчётов', [
        ['n = m : M       m = n · M       M численно равна Mr'],
        ['ω(Э) = (n · Ar(Э)) : Mr · 100 %'],
        ['ω = m(в-ва) : m(р-ра) · 100 %,   m(р-ра) = m(в-ва) + m(воды)'],
        ['V = n · 22,4 л/моль (н. у.),   N = n · 6,02·10²³'],
      ]],
      ['Относительные атомные массы (единая таблица)', [
        row1,
        row2,
        row3,
        row4,
      ]],
      ['Классы неорганических веществ', [
        'Оксиды: два элемента, один из них кислород (CO₂, CaO, Fe₂O₃).',
        'Основания: металл и группа OH (NaOH, Ca(OH)₂, Cu(OH)₂).',
        'Кислоты: водород и кислотный остаток (HCl, H₂SO₄, HNO₃).',
        'Соли: металл и кислотный остаток (NaCl, CaCO₃, CuSO₄).',
      ]],
      ['Валентность элементов', [
        ...VALENCE_TABLE.map(([v, els]) => `${v}: ${els}.`),
      ]],
      ['Шкала перевода баллов', [
        ['0–15: «2»    16–27: «3»    28–37: «4»    38–44: «5»'],
      ]],
    ], { size: 4.5, verh: 32, niz: 280 }),
    T('Справочный лист', 105, 286, 3.4, { c: SER }),
  ];
}

// План подготовки на 8 недель
function listPlan() {
  const out = zagolovok(
    'План подготовки на 8 недель',
    'Отмечай галочкой каждую выполненную неделю перед ВПР по химии'
  );
  const rows = [
    ['Неделя', 'Темы и номера заданий', 'Готово'],
    ...WEEKLY_PLAN.map(([w, txt]) => [w, txt, '']),
  ];
  const tb = tablica(12, 34, [28, 134, 24], 19.5, rows, {
    size: 4.0,
    levyy: [1],
    shapka: 10,
  });
  out.push(...tb.chasti);
  WEEKLY_PLAN.forEach((_, i) => out.push(pole(183, 34 + 10 + i * 19.5 + 6, 7, 7, 'none', 0.35)));
  const boxY = Math.max(tb.niz + 8, 206);
  out.push(pole(12, boxY, 186, 276 - boxY, '#fffdf3', 0.35));
  out.push(levo('Как готовиться к работе:', 16, boxY + 9, 4.3, { zhirno: true, c: OTV }));
  const tips = [
    '1. Занимайся 2–3 раза в неделю по 35–45 минут, сверяйся с таблицей атомных масс.',
    '2. Помни: масса раствора равна сумме масс вещества и воды.',
    '3. После каждого варианта отмечай баллы в бланке «Мои баллы».',
    '4. На 8-й неделе выполни полный вариант: две части по 45 минут.',
  ];
  let ty = boxY + 18;
  for (const s of tips) {
    const a = abzac(s, 16, ty, SHIR, 4.0);
    out.push(...a.chasti);
    ty = a.niz + 2.5;
  }
  out.push(levo('Дата проверочной работы: ____________________', 16, 267, 4.1, { zhirno: true }));
  out.push(T('План подготовки на 8 недель', 105, 286, 3.4, { c: SER }));
  return out;
}

// Тренажёр расчётов через dva(otvety)
const punkt = (t, key) => {
  const p = t.parts.find((x) => x.key === key);
  return [chistiyTekst(`${t.type === '7' ? '' : t.prompt.split(' Объёмы')[0]} ${p.text.replace(' Запишите решение.', '').replace(' Запишите расчёт.', '')}`.trim()), chistiyTekst(p.fields[0].accept[0]).replace('.', ',')];
};
const TREN_ZAD = [
  punkt(zadaniyaPoTipu('4')[0], '4.3'),
  punkt(zadaniyaPoTipu('4')[1], '4.4'),
  punkt(zadaniyaPoTipu('6')[0], '6.1'),
  punkt(zadaniyaPoTipu('6')[1], '6.2'),
  punkt(zadaniyaPoTipu('7')[0], '7.4'),
  punkt(zadaniyaPoTipu('7')[1], '7.4'),
];
const trenazherList = (otvety) => [
  ...zadaniya(
    'Тренажёр расчётов по химии',
    'Запиши формулу, подстановку и ответ с единицей измерения',
    TREN_ZAD,
    { otvety, strok: 2, size: 4.4, verh: 38, shag: 10, shir: 172 }
  ),
  T(otvety ? 'Ответы к тренажёру расчётов' : 'Лист расчётных задач', 105, 286, 3.4, { c: SER }),
];

const iconSvg = `<rect x="24" y="18" width="72" height="58" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/><text x="60" y="44" font-size="14" font-weight="700" text-anchor="middle" fill="#222">ВПР</text><text x="60" y="64" font-size="11" font-weight="700" text-anchor="middle" fill="#b30062">Химия 8</text>`;

export const NABORY = {
  vprhim8: nabor(
    'vpr-po-himii-8-klass',
    [
      {
        id: 'varianty',
        n: 'ВПР по химии 8 класс: 4 варианта А4',
        alt: 'четыре чёрно-белых варианта с местом для ответов и рисунками',
        t: '4 варианта с местом для решения',
        listy: listy(...variantyPages),
      },
      {
        id: 'otvety',
        n: 'ВПР по химии 8 класс: ответы ко всем вариантам',
        alt: 'полные ответы и баллы к четырём вариантам',
        t: 'Ответы и баллы',
        listy: listy(...otvetyPages),
      },
      {
        id: 'blank',
        n: 'ВПР по химии 8 класс: бланк «Мои баллы»',
        alt: 'таблица баллов и шкала перевода в отметку на 44 балла',
        t: 'Бланк «Мои баллы» (1 лист)',
        listy: listy(listBlank),
      },
      {
        id: 'pamyatka',
        n: 'ВПР по химии 8 класс: памятка и атомные массы',
        alt: 'формулы, валентность, классы веществ и таблица атомных масс',
        t: 'Памятка с правилами (1 лист)',
        listy: listy(listPamyatka),
      },
      {
        id: 'plan',
        n: 'ВПР по химии 8 класс: план подготовки на 8 недель',
        alt: 'понедельный план подготовки с отметками',
        t: 'План на 8 недель (1 лист)',
        listy: listy(listPlan),
      },
      {
        id: 'trenazher',
        n: 'ВПР по химии 8 класс: тренажёр расчётов',
        alt: 'расчётные задачи на моль, массовую долю и растворы с ответами',
        t: 'Тренажёр расчётов (2 листа)',
        listy: listy(() => sZnakami(trenazherList(false)), () => sZnakami(trenazherList(true))),
      },
    ],
    [0, 1, 3, '#b30062'],
    ['ВПР 2027', 'химия 8', iconSvg]
  ),
};
