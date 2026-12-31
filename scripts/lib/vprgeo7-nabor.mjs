// Листы А4 для страницы «ВПР по географии 7 класс»: 5 наборов, строго через listy / nabor / vpr-potok.
import { META, STRUCTURE, WEEKLY_PLAN } from '../../site/js/engine/vprgeo7-dannye.js';
import { ballySlovo, gotovyyVariant, svgZadaniya } from '../../site/js/engine/vprgeo7.js';
import { abzac, levo, listy, OTV, pamyatka, pole, T, tablica, zagolovok } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';
import { abzacD, mestoOtveta, prostorno, shapkaVarianta, stranicy, svgNaList } from './vpr-potok.mjs';

const SHIR = 172;
const SER = '#777';

// Листы варианта: рисунки, таблицы и автоматическая раскладка по страницам
function listyVarianta(vi, strok) {
  const bloki = gotovyyVariant(vi).map((t) => (y0) => {
    const out = [];
    const tpNum = Number(t.type);
    const a = abzacD(`${t.type}. ${t.prompt.replace(/км²/g, 'кв. км')} (${ballySlovo(t.points)})`, 14, y0 + 3.2, SHIR, 4.0);
    out.push(...a.chasti);
    let y = a.niz - 1.2;

    if (t.svgType === 'table_pop' && t.data?.rows) {
      const tb = tablica(18, y + 1.5, [14, 82, 56], 6.4, [
        ['№', 'Страна', 'Население, млн чел.'],
        ...t.data.rows.map((r) => [String(r.num), r.name, String(r.pop)]),
      ], { size: 3.6, levyy: [1], shapka: 7 });
      out.push(...tb.chasti);
      y = tb.niz + 1;
    } else if (t.svgType === 'pie_age' && t.data?.rows) {
      const rSvg = svgNaList(svgZadaniya(t), 18, y + 1, 100);
      out.push(...rSvg.chasti);
      const tb = tablica(18, rSvg.niz + 2, [46, 36, 36, 36], 6.4, [
        ['Страна', 'до 15 лет', '15–64 года', '65+'],
        ...t.data.rows.map((r) => [r.name, `${r.young}%`, `${r.adult}%`, `${r.old}%`]),
      ], { size: 3.6, levyy: [0], shapka: 7 });
      out.push(...tb.chasti);
      y = tb.niz + 1;
    } else if (t.svgType) {
      const wMm = t.svgType === 'climatogram' ? 114 : 108;
      const rSvg = svgNaList(svgZadaniya(t), 18, y + 1, wMm);
      out.push(...rSvg.chasti);
      y = rSvg.niz + 0.5;
    }

    if (t.options) {
      for (let i = 0; i < 4; i += 2) {
        const pair = [0, 1].map((j) => abzac(`${i + j + 1}) ${t.options[i + j]}`, 18 + j * 86, y + 2.8, 82, 3.8));
        out.push(...pair[0].chasti, ...pair[1].chasti);
        y = Math.max(pair[0].niz, pair[1].niz) - 1.2;
      }
    }

    if (tpNum === 7) {
      const mLbl = t.data?.askMax ? 'Месяц макс. осадков' : 'Месяц мин. осадков';
      const tb = tablica(18, y + 1.5, [30, 30, 30, 34, 48], 8.2, [
        ['Янв., °C', 'Июль, °C', 'Ампл., °C', 'Осадки, мм', mLbl],
        ['', '', '', '', ''],
      ], { size: 3.5, levyy: [], shapka: 7.5 });
      out.push(...tb.chasti);
      y = tb.niz + 1.5;
    } else {
      const m = mestoOtveta(18, y, 192, t.auto ? 0 : Math.min(strok, 4));
      out.push(...m.chasti);
      y = m.niz;
    }
    return { chasti: out, niz: y };
  });

  return stranicy(
    shapkaVarianta(`ВПР · География, 7 класс · Вариант ${vi + 1}`, 'Часть 1 (№ 1–9): 45 мин · Часть 2 (№ 10–17): 45 мин · Можно атлас 7 класса и калькулятор.'),
    bloki,
    { niz: 280, mezh: 5.5, bolshe: 18 }
  ).map((l) => [...l, T(`Вариант ${vi + 1} · по описанию ВПР 2027 года`, 105, 286, 3.4, { c: SER })]);
}

const variantyPages = [0, 1, 2, 3].flatMap((vi) => prostorno((n) => listyVarianta(vi, n), 4, 2).map((l) => () => l));

// Ответы ко всем 4 вариантам: 1 вариант на 1 лист А4
function stranicaOtvety(vi) {
  const all = gotovyyVariant(vi);
  const out = zagolovok(
    `Ответы и баллы · Вариант ${vi + 1}`,
    `Максимум ${META.maxPoints} баллов · 0–4: «2», 5–9: «3», 10–15: «4», 16–18: «5»`
  );
  const rows = [
    ['№', 'Ответ', 'Баллы'],
    ...all.map((t) => {
      const tpNum = Number(t.type);
      const ans = tpNum === 7
        ? 'данные таблицы – ниже (2 / 1 / 0 б.)'
        : tpNum === 17
          ? 'развёрнутый ответ – ниже'
          : t.displayAnswer.replace(/\s+/g, ' ').trim();
      return [t.type, ans, String(t.points)];
    }),
  ];
  const tb = tablica(12, 32, [16, 146, 24], 9.2, rows, {
    size: 3.5,
    levyy: [1],
    shapka: 8.5,
    cveta: (_, j) => (j === 1 ? OTV : null),
  });
  out.push(...tb.chasti);

  const t7 = all.find((t) => Number(t.type) === 7);
  const t17 = all.find((t) => Number(t.type) === 17);
  let y = tb.niz + 6;
  out.push(levo('7. Ответ для таблицы климатограммы (2 балла):', 12, y, 3.8, { zhirno: true }));
  y += 5;
  const a7 = abzac(t7.displayAnswer, 12, y, SHIR, 3.5, { c: OTV });
  out.push(...a7.chasti);
  y = a7.niz + 4;
  out.push(levo('17. Образец развёрнутого ответа (1 балл):', 12, y, 3.8, { zhirno: true }));
  y += 5;
  const a17 = abzac(t17.displayAnswer, 12, y, SHIR, 3.5, { c: OTV });
  out.push(...a17.chasti);
  y = Math.max(a17.niz + 4, 254);

  out.push(pole(12, y, 186, 276 - y, '#fffdf3', 0.3));
  out.push(levo('Твой итог: ____ из 18 баллов · отметка: ____', 16, y + 10, 4.1, { c: OTV, zhirno: true }));
  out.push(T(`Ключ к варианту ${vi + 1} · по описанию ВПР 2027 года`, 105, 286, 3.4, { c: SER }));
  return out;
}

// Бланк «Мои баллы»
function listBlank() {
  const out = zagolovok(
    'Бланк «Мои баллы» · ВПР 7 класс',
    'Записывай баллы после каждого варианта и отмечай, какие номера нужно подтянуть'
  );
  const rows = [
    ['№', 'Что проверяется', 'Макс.', 'В1', 'В2', 'В3', 'В4'],
    ...STRUCTURE.map(([num, topic, pts]) => [num, topic, pts, '', '', '', '']),
    ['Σ', 'Всего за работу (часть 1 + часть 2)', '18', '', '', '', ''],
  ];
  const tb = tablica(12, 34, [14, 96, 16, 15, 15, 15, 15], 9.8, rows, {
    size: 3.5,
    levyy: [1],
    shapka: 9,
  });
  out.push(...tb.chasti);
  const scaleY = Math.max(tb.niz + 7, 224);
  out.push(pole(12, scaleY, 186, 278 - scaleY, '#fffdf3', 0.35));
  out.push(levo('Шкала перевода баллов в отметку (2027 год):', 18, scaleY + 8, 4.2, { zhirno: true, c: OTV }));
  out.push(levo('0–4: «2» · 5–9: «3» · 10–15: «4» · 16–18: «5»', 18, scaleY + 18, 4.2, { zhirno: true }));
  out.push(levo('Номера для повторения: _______________________________', 18, scaleY + 30, 3.9));
  out.push(levo('Цель на следующий вариант: ___________________________', 18, scaleY + 41, 3.9));
  out.push(T('Бланк самопроверки · география 7 класс', 105, 286, 3.4, { c: SER }));
  return out;
}

// Памятка с правилами
const listPamyatka = () => pamyatka('Памятка · География 7 класс', [
  ['Как читать климатограмму (№ 6 и № 7)', [
    'Температуру (°C) смотри по линии и левой шкале; осадки (мм) – по столбикам и правой шкале.',
    ['Амплитуда = макс. температура − мин. температура'],
    'Июль теплее января – Северное полушарие; январь теплее июля – Южное.',
  ]],
  ['Профиль рельефа (№ 3–5)', [
    'Ориентируйся по высоте гор и их положению (запад, центр, восток). Высоту в № 5 округляй до сотен метров.',
  ]],
  ['Постоянные ветры (№ 9)', [
    'Пассаты дуют от 30° широт к экватору. Западные ветры – в умеренных широтах (40°–60°).',
    'Муссоны меняют направление 2 раза в год: летом с океана на сушу, зимой – обратно.',
  ]],
  ['Свойства географической оболочки (№ 10)', [
    'Целостность: изменение одного компонента меняет остальные. Ритмичность: сутки, сезоны, приливы.',
    'Зональность: смена зон от экватора к полюсам. В горах – высотная поясность.',
  ]],
  ['Литосферные плиты (№ 11)', [
    'Столкновение материковых плит: высокие горы (Гималаи). Расхождение в океане: срединные хребты.',
    'Океаническая + материковая: глубоководный жёлоб и горы на краю материка (Анды).',
  ]],
  ['Плотность населения (№ 14)', [
    ['Плотность = численность населения : площадь (чел./км²)'],
    'Перед делением переведи миллионы и тысячи в одинаковые единицы.',
  ]],
  ['Шкала ВПР 2027 (всего 18 баллов)', [
    ['0–4: «2» · 5–9: «3» · 10–15: «4» · 16–18: «5»'],
    'На экзамене можно пользоваться атласом 7 класса и непрограммируемым калькулятором.',
  ]],
], { size: 4.5, verh: 33, niz: 280 });

// План подготовки на 6 недель
function listPlan() {
  const out = zagolovok(
    'План подготовки на 6 недель',
    'Отмечай галочкой каждую неделю перед ВПР 2027 по географии'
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
    '1. Тренируйся 3 раза в неделю по 35–40 минут с атласом 7 класса.',
    '2. Особое внимание удели заданию 7 (климатограмма): за него дают 2 балла.',
    '3. После каждого варианта выписывай ошибки в бланк «Мои баллы».',
    '4. На 6-й неделе реши один полный вариант: 45 мин часть 1, перерыв 10 мин, 45 мин часть 2.',
  ];
  let ty = boxY + 18;
  for (const s of tips) {
    const a = abzac(s, 18, ty, 172, 4.0);
    out.push(...a.chasti);
    ty = a.niz + 3;
  }
  out.push(levo('Дата моей работы: ____________________', 18, 268, 4.2, { zhirno: true }));
  out.push(T('План подготовки на 6 недель · география 7 класс', 105, 286, 3.4, { c: SER }));
  return out;
}

const iconSvg = `<rect x="24" y="18" width="72" height="58" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/><text x="60" y="44" font-size="14" font-weight="700" text-anchor="middle" fill="#222">ВПР</text><text x="60" y="64" font-size="11" font-weight="700" text-anchor="middle" fill="#b30062">7 класс</text>`;

export const NABORY = {
  vprgeo7: nabor(
    'vpr-po-geografii-7-klass',
    [
      {
        id: 'varianty',
        n: 'ВПР по географии 7 класс: 4 варианта А4',
        alt: 'четыре чёрно-белых варианта с профилями, климатограммами и местом для ответов',
        t: '4 варианта с местом для решения',
        listy: listy(...variantyPages),
      },
      {
        id: 'otvety',
        n: 'ВПР по географии 7 класс: ответы ко всем вариантам',
        alt: 'ответы и баллы к четырём вариантам',
        t: 'Ответы и баллы (4 листа)',
        listy: listy(() => stranicaOtvety(0), () => stranicaOtvety(1), () => stranicaOtvety(2), () => stranicaOtvety(3)),
      },
      {
        id: 'blank',
        n: 'ВПР по географии 7 класс: бланк «Мои баллы»',
        alt: 'таблица баллов и шкала перевода в отметку 2027 года',
        t: 'Бланк «Мои баллы» (1 лист)',
        listy: listy(listBlank),
      },
      {
        id: 'pamyatka',
        n: 'ВПР по географии 7 класс: памятка с правилами',
        alt: 'правила по географии 7 класса на одном листе',
        t: 'Памятка с правилами (1 лист)',
        listy: listy(listPamyatka),
      },
      {
        id: 'plan',
        n: 'ВПР по географии 7 класс: план на 6 недель',
        alt: 'понедельный план подготовки с отметками',
        t: 'План на 6 недель (1 лист)',
        listy: listy(listPlan),
      },
    ],
    [0, 1, 3, '#b30062'],
    ['ВПР 7 класс', 'география: варианты', iconSvg]
  ),
};
