// Листы А4 для страницы «ВПР по истории 6 класс»: 5 наборов, строго через listy / dva / nabor / vpr-potok.
import { DATES_TABLE, META, STRUCTURE, TERMS_TABLE, WEEKLY_PLAN } from '../../site/js/engine/vprist6-dannye.js';
import { ballySlovo, gotovyyVariant, svgZadaniya } from '../../site/js/engine/vprist6.js';
import { abzac, levo, listy, OTV, pamyatka, pole, T, tablica, zagolovok } from './chasti-lista.mjs';
import { dva, nabor } from './shkola-listy.mjs';
import { abzacD, mestoOtveta, prostorno, shapkaVarianta, stranicy, svgNaList } from './vpr-potok.mjs';

const SHIR = 172;
const SER = '#777';

// На печатных листах обращаемся к ученику на «ты».
const NA_TY = [['ссмотрите', 'ссмотри'], ['отнесите', 'отнеси'], ['апишите', 'апиши'], ['становите', 'станови'], ['пределите', 'предели'], ['омогите', 'омоги'], ['кажите', 'кажи'], ['зучите', 'зучи'], ['анесите', 'анеси'], ['тметьте', 'тметь'], ['рочитайте', 'рочитай'], ['айдите', 'айди'], ['ыпишите', 'ыпиши'], ['ыберите', 'ыбери'], ['бъясните', 'бъясни'], ['риведите', 'риведи'], ['азовите', 'азови'], ['тветьте', 'тветь'], ['в вашей семье', 'в твоей семье'], ['вы можете сделать сами', 'ты можешь сделать сам или сама']];
export const naTy = (s) => NA_TY.reduce((t, [a, b]) => t.split(a).join(b), String(s ?? ''));
const bezTochki = (s) => String(s ?? '').replace(/[.\s]*$/, '');

// Лист варианта: условия >= 4,2 мм, рисунки и карты напечатаны (для № 3 – пустая контурная карта).
function listyVarianta(vi, strok) {
  const bloki = gotovyyVariant(vi).map((t) => (y0) => {
    const out = [];
    const a = abzacD(`${t.type}. ${naTy(t.prompt)} (${ballySlovo(t.points)})`, 14, y0 + 3.2, SHIR, 4.2);
    out.push(...a.chasti);
    let y = a.niz - 1.2;

    if (t.svgType) {
      const wMm = t.svgType === 'map' || t.svgType === 'contour' ? 118 : 108;
      const r = svgNaList(svgZadaniya(t, t.mapQuiz ? { showAnswer: false } : {}), 18, y + 1, wMm);
      out.push(...r.chasti);
      y = r.niz + 3.5;
    }

    if (t.options && !/^Изображение \d/.test(t.options[0])) {
      for (let i = 0; i < t.options.length; i += 2) {
        const r = [0, 1].map((j) => {
          const item = t.options[i + j];
          return item ? abzac(`${i + j + 1}) ${item}`, 18 + j * 86, y + 2.8, 82, 4.0) : { chasti: [], niz: y };
        });
        out.push(...r[0].chasti, ...r[1].chasti);
        y = Math.max(r[0].niz, r[1].niz) - 1.2;
      }
    }

    const m = mestoOtveta(18, y, 192, t.auto ? 0 : Math.min(strok, 3));
    out.push(...m.chasti);
    return { chasti: out, niz: m.niz };
  });

  return stranicy(
    shapkaVarianta(`ВПР · История, 6 класс · Вариант ${vi + 1}`, 'На всю работу даётся 45 минут. Черновик можно вести на полях.'),
    bloki,
    { niz: 278, mezh: 5.5, bolshe: 20 }
  ).map((l) => [...l, T(`Вариант ${vi + 1}`, 105, 286, 3.4, { c: SER })]);
}

const variantyPages = [0, 1, 2, 3].flatMap((vi) => prostorno((n) => listyVarianta(vi, n), 3, 1).map((l) => () => l));

// Лист ответов к варианту: таблица ответов, развёрнутые образцы и карта с ответом для № 3.
function stranicaOtvety(vi) {
  const all = gotovyyVariant(vi);
  const out = zagolovok(
    `Ответы и баллы · Вариант ${vi + 1}`,
    `Максимум ${META.maxPoints} баллов · 0–4: «2», 5–8: «3», 9–13: «4», 14–17: «5»`
  );
  const rows = [
    ['№', 'Краткий ответ / ориентир', 'Баллы'],
    ...all.map((t) => [t.type, t.type === '3' ? 'см. карту ниже' : t.auto ? bezTochki(t.displayAnswer ?? t.answer) : 'см. образец ниже', String(t.points)]),
  ];
  const tb = tablica(12, 32, [16, 144, 26], 7.4, rows, {
    size: 3.6,
    levyy: [1],
    shapka: 8,
    cveta: (_, j) => (j === 1 ? OTV : null),
  });
  out.push(...tb.chasti);

  // Карта с ответом для задания № 3
  const t3 = all.find((x) => x.type === '3');
  let y = tb.niz + 7;
  if (t3) {
    out.push(levo('Карта с ответом (задание 3):', 12, y, 4.0, { zhirno: true, c: OTV }));
    const mRes = svgNaList(svgZadaniya(t3, { showAnswer: true }), 14, y + 4, 114);
    out.push(...mRes.chasti);
    const leg = abzac(t3.displayAnswer, 132, y + 12, 62, 3.6);
    out.push(...leg.chasti);
    y = Math.max(mRes.niz, leg.niz) + 4;
  }

  out.push(levo('Образцы развёрнутых ответов:', 12, y, 3.9, { zhirno: true }));
  y += 5;
  for (const t of all.filter((x) => !x.auto)) {
    const a = abzac(`${t.type}. ${t.displayAnswer}`, 12, y, SHIR, 3.5);
    out.push(...a.chasti);
    y = a.niz + 2.5;
  }

  const boxTop = Math.min(Math.max(y + 1, 262), 268);
  const boxH = 280 - boxTop;
  out.push(pole(12, boxTop, 186, boxH, 'none', 0.25));
  out.push(levo('Твой итог: ____ из 17 баллов · отметка: ____', 16, boxTop + boxH / 2 + 1.4, 4.0, { c: OTV, zhirno: true }));
  out.push(T(`Ключ к варианту ${vi + 1}`, 105, 286, 3.4, { c: SER }));
  return out;
}

// Двухстраничная карточка-проверка через dva(): пустой лист / лист с ответами (для № 1, № 3 и № 8).
function kartaProverka(otvety) {
  const t3 = gotovyyVariant(0).find((x) => x.type === '3');
  const t8 = gotovyyVariant(0).find((x) => x.type === '8');
  const out = zagolovok(
    otvety ? 'Карта и памятники: ответы' : 'Карта и памятники: проверь себя',
    otvety ? 'Сверь свои отметки с ключом' : 'Отметь два города на карте и выбери памятники культуры России'
  );
  let y = 34;
  const a3 = abzac(`1. ${naTy(t3.prompt)}`, 14, y, SHIR, 4.2);
  out.push(...a3.chasti);
  y = a3.niz + 2;
  const m3 = svgNaList(svgZadaniya(t3, { showAnswer: otvety }), 20, y, 160);
  out.push(...m3.chasti);
  y = m3.niz + 6;
  const a8 = abzac(`2. ${naTy(t8.prompt)}`, 14, y, SHIR, 4.2);
  out.push(...a8.chasti);
  y = a8.niz + 2;
  const m8 = svgNaList(svgZadaniya(t8), 20, y, 120);
  out.push(...m8.chasti);
  y = m8.niz + 6;
  if (otvety) {
    const ans = abzac(`Ответ к № 1: ${t3.displayAnswer} Ответ к № 2: ${t8.displayAnswer}.`, 14, y, SHIR, 4.2, { zhirno: true, c: OTV });
    out.push(...ans.chasti);
  } else {
    out.push(levo('Твой ответ к № 2 (две цифры): ____________', 14, Math.min(272, y + 4), 4.2, { zhirno: true }));
  }
  out.push(T(otvety ? 'Лист ответов' : 'Лист заданий', 105, 286, 3.4, { c: SER }));
  return out;
}

// Бланк «Мои баллы по номерам»
function listBlank() {
  const out = zagolovok(
    'Бланк «Мои баллы» · ВПР 6 класс',
    'Отмечай баллы после каждого варианта и следи за своим ростом'
  );
  const rows = [
    ['№', 'Что проверяется', 'Макс.', 'В1', 'В2', 'В3', 'В4'],
    ...STRUCTURE.map(([num, topic, pts]) => [num, topic, pts, '', '', '', '']),
    ['Σ', 'Всего за работу', '17', '', '', '', ''],
  ];
  const tb = tablica(12, 34, [15, 95, 16, 15, 15, 15, 15], 16, rows, {
    size: 4.0,
    levyy: [1],
    shapka: 11,
  });
  out.push(...tb.chasti);
  const scaleY = Math.max(tb.niz + 8, 224);
  out.push(pole(12, scaleY, 186, 278 - scaleY, '#fffdf3', 0.35));
  out.push(levo('Шкала перевода баллов в отметку:', 18, scaleY + 9, 4.2, { zhirno: true, c: OTV }));
  out.push(levo('0–4: «2» · 5–8: «3» · 9–13: «4» · 14–17: «5»', 18, scaleY + 20, 4.2, { zhirno: true }));
  out.push(levo('Темы, которые повторю первыми: _________________________', 18, scaleY + 34, 3.9));
  out.push(T('Бланк самопроверки', 105, 286, 3.4, { c: SER }));
  return out;
}

// Памятка с главными датами и понятиями
const listPamyatka = () => pamyatka('Памятка · История 6 класс', [
  ['Главные даты истории Руси', DATES_TABLE.slice(0, 6).map(([d, e]) => `${d} – ${e}.`)],
  ['Борьба с захватчиками и Москва', DATES_TABLE.slice(6, 12).map(([d, e]) => `${d} – ${e}.`)],
  ['Средние века в зарубежной истории', DATES_TABLE.slice(12).map(([d, e]) => `${d} – ${e}.`)],
  ['Важные понятия (по одному предложению)', TERMS_TABLE.slice(0, 6).map(([w, d]) => `${w} – ${d[0].toLowerCase() + d.slice(1)}.`)],
  ['Шкала перевода баллов (всего 17 баллов)', [
    ['0–4: «2» · 5–8: «3» · 9–13: «4» · 14–17: «5»'],
  ]],
], { size: 4.5, verh: 32, niz: 280 });

// План подготовки на 6 недель
function listPlan() {
  const out = zagolovok(
    'План подготовки на 6 недель',
    'Ставь галочку после каждой пройденной недели перед ВПР 2027'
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
    '1. Тренируйся 2–3 раза в неделю по 30 минут.',
    '2. После каждого варианта записывай баллы в бланк «Мои баллы».',
    '3. Для задания 6 укажи событие и объясни смысл термина.',
    '4. В задании 9 отвечай полными предложениями и называй дату.',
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
  vprist6: nabor(
    'vpr-po-istorii-6-klass',
    [
      {
        id: 'varianty',
        n: 'ВПР по истории 6 класс: 4 варианта А4',
        alt: 'четыре чёрно-белых варианта с картами, рисунками и местом для ответов',
        t: '4 варианта с местом для ответа',
        listy: listy(...variantyPages),
      },
      {
        id: 'otvety',
        n: 'ВПР по истории 6 класс: ответы ко всем вариантам',
        alt: 'ответы, карты с отметками и образцы к четырём вариантам',
        t: 'Ответы и карты (4 листа)',
        listy: listy(() => stranicaOtvety(0), () => stranicaOtvety(1), () => stranicaOtvety(2), () => stranicaOtvety(3)),
      },
      {
        id: 'karta',
        n: 'ВПР по истории 6 класс: контурная карта и памятники',
        alt: 'пустая карта и памятники с листом ответов',
        t: 'Карта и памятники (2 листа)',
        listy: dva(kartaProverka),
      },
      {
        id: 'blank',
        n: 'ВПР по истории 6 класс: бланк «Мои баллы»',
        alt: 'таблица баллов по номерам и шкала перевода в отметку',
        t: 'Бланк «Мои баллы» (1 лист)',
        listy: listy(listBlank),
      },
      {
        id: 'pamyatka',
        n: 'ВПР по истории 6 класс: памятка с датами',
        alt: 'основные даты и понятия истории Руси и Средних веков',
        t: 'Памятка с датами (1 лист)',
        listy: listy(listPamyatka),
      },
      {
        id: 'plan',
        n: 'ВПР по истории 6 класс: план на 6 недель',
        alt: 'понедельный план подготовки с галочками',
        t: 'План на 6 недель (1 лист)',
        listy: listy(listPlan),
      },
    ],
    [0, 1, 2, '#b30062'],
    ['ВПР 6 класс', 'история: варианты', iconSvg]
  ),
};
