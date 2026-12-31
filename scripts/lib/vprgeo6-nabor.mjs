// Листы А4 для страницы «ВПР по географии 6 класс 2027»: через listy, dva, nabor и vpr-potok.
import { META, STRUCTURE, WEEKLY_PLAN } from '../../site/js/engine/vprgeo6-dannye.js';
import { ballySlovo, gotovyyVariant, svgZadaniya, zadaniyaPoTipu } from '../../site/js/engine/vprgeo6.js';
import { abzac, levo, listy, OTV, pamyatka, pole, T, tablica, zadaniya, zagolovok } from './chasti-lista.mjs';
import { dva, nabor } from './shkola-listy.mjs';
import { abzacD, mestoOtveta, prostorno, shapkaVarianta, stranicy, svgNaList } from './vpr-potok.mjs';

const SHIR = 172;
const SER = '#777';

// Текст условия для печати (меняем обращение на «ты» для печатных листов)
function pechatPrompt(t) {
  return String(t.prompt)
    .replace('Рассмотрите', 'Рассмотри')
    .replace('Запишите', 'Запиши')
    .replace('Отметьте', 'Отметь')
    .replace('Определите', 'Определи')
    .replace('Расположите', 'Расположи')
    .replace('Прочитайте', 'Прочитай')
    .replace('Выберите', 'Выбери')
    .replace('Объясните', 'Объясни')
    .replace('Установите', 'Установи')
    .replace('На сайте нажмите мышкой на нужное место карты, на печатном листе поставьте крестик.', 'Поставь крестик в нужном месте на карте.')
    .replace('на сайте', 'на листе');
}

// Листы варианта: условия не мельче 4,2 мм, рисунки и автоматическая раскладка
function listyVarianta(vi, strok) {
  const bloki = gotovyyVariant(vi).map((t) => (y0) => {
    const out = [];
    const a = abzacD(`${t.type}. ${pechatPrompt(t)} (${ballySlovo(t.points)})`, 14, y0 + 3.4, SHIR, 4.2);
    out.push(...a.chasti);
    let y = a.niz - 1.2;

    if (t.options) {
      for (let i = 0; i < 4; i += 2) {
        const r = [0, 1].map((j) => abzac(`${i + j + 1}) ${t.options[i + j]}`, 18 + j * 86, y + 3.0, 80, 3.8));
        out.push(...r[0].chasti, ...r[1].chasti);
        y = Math.max(r[0].niz, r[1].niz) - 1.4;
      }
    }

    if (t.svgType) {
      const wMm = t.svgType === 'worldMap' ? 158 : 108;
      const r = svgNaList(svgZadaniya(t), 18, y + 1, wMm);
      out.push(...r.chasti);
      y = r.niz - 0.5;
    }

    if (t.kind === 'map') {
      const hintLine = abzac('Отметь объект прямо на карте выше и запиши рядом его название.', 18, y + 3.2, SHIR - 4, 3.8);
      out.push(...hintLine.chasti);
      y = hintLine.niz + 0.5;
    } else {
      const m = mestoOtveta(18, y, 192, t.auto ? 0 : Math.min(strok, 4));
      out.push(...m.chasti);
      y = m.niz;
    }

    return { chasti: out, niz: y };
  });

  return stranicy(
    shapkaVarianta(`ВПР · География, 6 класс · Вариант ${vi + 1}`, 'На всю работу даётся 90 минут (два урока по 45 минут).'),
    bloki,
    { niz: 279, mezh: 6, bolshe: 20 }
  ).map((l) => [...l, T(`Вариант ${vi + 1} · по описанию ВПР 2027 года`, 105, 286, 3.4, { c: SER })]);
}

const variantyPages = [0, 1, 2, 3].flatMap((vi) => prostorno((n) => listyVarianta(vi, n), 4, 2).map((l) => () => l));

// Ответы ко всем 4 вариантам: настоящие ответы и критерии для № 10 и № 16
function stranicaOtvety(vi) {
  const all = gotovyyVariant(vi);
  const out = zagolovok(
    `Ответы и баллы · Вариант ${vi + 1}`,
    `Максимум ${META.maxPoints} баллов · ${META.scaleText}`
  );
  const rows = [
    ['№', 'Ответ', 'Баллы'],
    ...all.map((t) => {
      const rawAns = t.auto ? t.displayAnswer : 'развёрнутый образец – ниже';
      const short = rawAns.length > 62 && /^\d \(/.test(rawAns) ? rawAns[0] : rawAns; // длинный вариант – только номер
      return [t.type, short, String(t.points)];
    }),
  ];
  const tb = tablica(12, 31, [14, 148, 24], 8.6, rows, {
    size: 3.5,
    levyy: [1],
    shapka: 8.5,
    cveta: (_, j) => (j === 1 ? OTV : null),
  });
  out.push(...tb.chasti);

  let y = tb.niz + 5;
  for (const tp of ['10', '16']) {
    const task = all.find((x) => x.type === tp);
    if (!task) continue;
    const head = abzac(`№ ${tp} (${ballySlovo(task.points)}). Образец ответа:`, 12, y, SHIR, 3.8, { zhirno: true });
    out.push(...head.chasti);
    const body = abzac(task.displayAnswer, 12, head.niz - 0.5, SHIR, 3.5);
    out.push(...body.chasti);
    const crit = abzac(task.criteria, 12, body.niz + 0.5, SHIR, 3.3, { c: '#444' });
    out.push(...crit.chasti);
    y = crit.niz + 3;
  }

  const boxTop = Math.max(y + 1, 258);
  out.push(pole(12, boxTop, 186, Math.max(12, 276 - boxTop), 'none', 0.25));
  out.push(levo('Твой итог: ____ из 18 баллов · отметка: ____', 16, Math.min(270, boxTop + 9), 4.0, { c: OTV, zhirno: true }));
  out.push(T(`Ответы к варианту ${vi + 1} · по описанию ВПР 2027 года`, 105, 286, 3.4, { c: SER }));
  return out;
}

// Тренировка с расчётами и картой (через dva: задания и ответы)
const TREN_ITEMS = [
  ...zadaniyaPoTipu('8').slice(0, 2).map((t) => [`Температура за сутки (каждые 4 часа, с 0 до 24 ч): ${t.data.values.map((v) => (v > 0 ? `+${v}` : String(v).replace('-', '−'))).join('; ')} °C. Найди суточную амплитуду.`, `${t.displayAnswer} (${t.steps[2]})`]),
  ...zadaniyaPoTipu('7').slice(0, 2).map((t) => [pechatPrompt(t), `${t.displayAnswer} (${t.steps[0]})`]),
  ...zadaniyaPoTipu('12').slice(0, 2).map((t) => [pechatPrompt(t), `${t.displayAnswer} (${t.steps[0]})`]),
];
const listTrenirovka = (o) => [
  ...zadaniya(
    'Тренировка расчётов и порядка',
    o ? 'проверь себя и выпиши трудные номера' : 'задания № 7, № 8 и № 12 без рисунков для устного и письменного счёта',
    TREN_ITEMS,
    { otvety: o, strok: 1, size: 4.2, shir: SHIR }
  ),
  T(o ? 'Ответы к тренировке' : 'Тренировочный лист', 105, 286, 3.4, { c: SER }),
];

// Бланк «Мои баллы»
function listBlank() {
  const out = zagolovok(
    'Бланк «Мои баллы» · ВПР 6 класс',
    'Записывай баллы после каждого варианта и отмечай рост'
  );
  const rows = [
    ['№', 'Тема задания', 'Макс.', 'В1', 'В2', 'В3', 'В4'],
    ...STRUCTURE.map(([num, topic, pts]) => [num, topic, pts, '', '', '', '']),
    ['Σ', 'Всего за работу', '18', '', '', '', ''],
  ];
  const tb = tablica(12, 33, [14, 96, 16, 15, 15, 15, 15], 10.2, rows, {
    size: 3.5,
    levyy: [1],
    shapka: 9,
  });
  out.push(...tb.chasti);
  const scaleY = Math.max(tb.niz + 8, 224);
  out.push(pole(12, scaleY, 186, 276 - scaleY, '#fffdf3', 0.35));
  out.push(levo('Шкала перевода баллов (описание ВПР 2027 года):', 18, scaleY + 9, 4.2, { zhirno: true, c: OTV }));
  out.push(levo('0–4: «2» · 5–9: «3» · 10–15: «4» · 16–18: «5»', 18, scaleY + 19, 4.3, { zhirno: true }));
  out.push(levo('Цель на следующий вариант: __________________________', 18, scaleY + 32, 3.9));
  out.push(T('Бланк самопроверки', 105, 286, 3.4, { c: SER }));
  return out;
}

// Памятка с правилами 6 класса
const listPamyatka = () => pamyatka('Памятка · География 6 класс', [
  ['Температура и влажность', [
    'Амплитуда – разность между самой высокой и самой низкой температурой.',
    'При нагревании воздуха его относительная влажность понижается, при охлаждении повышается.',
    ['С высотой температура падает на 0,6 °C каждые 100 м'],
  ]],
  ['Давление и ветер', [
    'С высотой давление падает примерно на 10 мм рт. ст. на каждые 100 м.',
    'Бриз меняет направление два раза в сутки, муссон – два раза в год.',
    ['Ветер дует из области высокого давления в низкое'],
  ]],
  ['Гидросфера и подземные воды', [
    'Внутреннее море глубоко вдаётся в сушу, окраинное – у края материка.',
    'Грунтовые воды лежат на первом водоупорном слое, межпластовые – между двумя.',
    ['Половодье – каждый год, паводок – кратковременный'],
  ]],
  ['Угол падения солнечных лучей', [
    '21 марта и 23 сентября Солнце в зените над экватором (0°).',
    '22 июня – над Северным тропиком (23,5° с.ш.), 22 декабря – над Южным (23,5° ю.ш.).',
  ]],
  ['Биосфера и почвы', [
    'Тёмный цвет и плодородие почве придаёт гумус (перегной).',
    'Самые плодородные почвы – чернозёмы (степная зона).',
  ]],
  ['Шкала ВПР 2027 года (всего 18 баллов)', [
    ['0–4: «2» · 5–9: «3» · 10–15: «4» · 16–18: «5»'],
  ]],
], { size: 4.8, verh: 33, niz: 280 });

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
    size: 4.0,
    levyy: [1],
    shapka: 10,
  });
  out.push(...tb.chasti);
  WEEKLY_PLAN.forEach((_, i) => out.push(pole(183, 36 + 10 + i * 24 + 8.5, 7, 7, 'none', 0.35)));
  const boxY = Math.max(tb.niz + 8, 200);
  out.push(pole(12, boxY, 186, 276 - boxY, '#fffdf3', 0.35));
  out.push(levo('Как готовиться дома:', 18, boxY + 9, 4.4, { zhirno: true, c: OTV }));
  const tips = [
    '1. Тренируйся 2–3 раза в неделю по 30–35 минут.',
    '2. После каждого варианта выписывай сложные номера в бланк «Мои баллы».',
    '3. На графиках температур всегда отмечай максимум и минимум.',
    '4. На 6-й неделе реши один полный вариант за 90 минут.',
  ];
  let ty = boxY + 18;
  for (const s of tips) {
    const a = abzac(s, 18, ty, SHIR, 4.0);
    out.push(...a.chasti);
    ty = a.niz + 3;
  }
  out.push(levo('Дата твоей работы: ____________________', 18, 268, 4.2, { zhirno: true }));
  out.push(T('План подготовки на 6 недель', 105, 286, 3.4, { c: SER }));
  return out;
}

const iconSvg = `<rect x="24" y="18" width="72" height="58" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/><text x="60" y="44" font-size="14" font-weight="700" text-anchor="middle" fill="#222">ВПР</text><text x="60" y="64" font-size="11" font-weight="700" text-anchor="middle" fill="#b30062">6 класс</text>`;

export const NABORY = {
  vprgeo6: nabor(
    'vpr-po-geografii-6-klass',
    [
      {
        id: 'varianty',
        n: 'ВПР по географии 6 класс: 4 варианта А4',
        alt: 'четыре чёрно-белых варианта с картой мира, графиками и местом для ответов',
        t: '4 варианта с местом для решения',
        listy: listy(...variantyPages),
      },
      {
        id: 'otvety',
        n: 'ВПР по географии 6 класс: ответы ко всем вариантам',
        alt: 'ответы, образцы и критерии 0/1/2 к четырём вариантам',
        t: 'Ответы и критерии (4 листа)',
        listy: listy(() => stranicaOtvety(0), () => stranicaOtvety(1), () => stranicaOtvety(2), () => stranicaOtvety(3)),
      },
      {
        id: 'trenirovka',
        n: 'Тренировка расчётов и порядка: ВПР 6 класс',
        alt: 'задания на амплитуду, высоту и угол падения лучей с ответами',
        t: 'Тренировка № 7, № 8 и № 12 (2 листа)',
        listy: dva(listTrenirovka),
      },
      {
        id: 'blank',
        n: 'ВПР по географии 6 класс: бланк «Мои баллы»',
        alt: 'таблица баллов по номерам и шкала перевода ВПР 2027 года',
        t: 'Бланк «Мои баллы» (1 лист)',
        listy: listy(listBlank),
      },
      {
        id: 'pamyatka',
        n: 'ВПР по географии 6 класс: памятка с правилами',
        alt: 'основные правила по географии 6 класса на одном листе',
        t: 'Памятка с правилами (1 лист)',
        listy: listy(listPamyatka),
      },
      {
        id: 'plan',
        n: 'ВПР по географии 6 класс: план на 6 недель',
        alt: 'понедельный план подготовки с отметками',
        t: 'План на 6 недель (1 лист)',
        listy: listy(listPlan),
      },
    ],
    [0, 1, 4, '#b30062'],
    ['ВПР 6 класс', 'география 2027', iconSvg]
  ),
};
