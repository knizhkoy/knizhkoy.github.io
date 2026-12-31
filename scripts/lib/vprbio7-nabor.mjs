// Листы А4 для страницы «ВПР по биологии 7 класс»: 5 наборов, строго через listy / nabor / vpr-potok.
import { CLASS_TABLE, DIVISION_TABLE, META, STRUCTURE, WEEKLY_PLAN } from '../../site/js/engine/vprbio7-dannye.js';
import { ballySlovo, gotovyyVariant, svgZadaniya } from '../../site/js/engine/vprbio7.js';
import { abzac, levo, listy, OTV, pamyatka, pole, T, tablica, zagolovok } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';
import { abzacD, listyOtvetov, mestoOtveta, prostorno, shapkaVarianta, stranicy, svgNaList } from './vpr-potok.mjs';

const SHIR = 172;
const SER = '#777';

// Печатная чистка редких знаков для PT Sans (без подстрочных/надстрочных формул в таблицах)
const chist = (s) => String(s ?? '')
  .replace(/\u2014/g, '–')
  .replace(/[≥]/g, 'не менее ')
  .replace(/[≤]/g, 'не более ')
  .replace(/[→←]/g, '–').replace(/[₀₁₂₃₄₅₆₇₈₉₊₍₎]/g, (c) => '0123456789+()'['₀₁₂₃₄₅₆₇₈₉₊₍₎'.indexOf(c)]);

// Листы варианта: рисунки, варианты ответов и автоматическая раскладка по страницам
function listyVarianta(vi, strok) {
  const bloki = gotovyyVariant(vi).map((t) => (y0) => {
    const out = [];
    const lines = chist(t.prompt).split('\n');
    const head = abzacD(`${t.type}. ${lines[0]} (${ballySlovo(t.points)})`, 14, y0 + 3.2, SHIR, 4.1);
    out.push(...head.chasti);
    let y = head.niz - 1.2;

    if (lines.length > 1) {
      for (const ln of lines.slice(1)) {
        const c = abzac(ln.trim(), 18, y + 2.4, SHIR - 6, 3.8);
        out.push(...c.chasti);
        y = c.niz - 1.2;
      }
      y += 0.8;
    }

    if (t.options) {
      for (let i = 0; i < t.options.length; i += 2) {
        const r1 = abzac(`${i + 1}) ${chist(t.options[i])}`, 18, y + 2.6, 82, 3.7);
        const r2 = i + 1 < t.options.length
          ? abzac(`${i + 2}) ${chist(t.options[i + 1])}`, 104, y + 2.6, 82, 3.7)
          : { chasti: [], niz: r1.niz };
        out.push(...r1.chasti, ...r2.chasti);
        y = Math.max(r1.niz, r2.niz) - 1.0;
      }
    }

    if (t.svgType) {
      const r = svgNaList(svgZadaniya(t), 18, y + 0.8, 74);
      out.push(...r.chasti);
      y = r.niz - 0.5;
    }

    const needLines = t.auto ? 0 : strok;
    const m = mestoOtveta(18, y, 192, needLines);
    out.push(...m.chasti);
    return { chasti: out, niz: m.niz };
  });

  return stranicy(
    shapkaVarianta(`ВПР · Биология, 7 класс · Вариант ${vi + 1}`, 'Часть 1 (1–10): 45 минут. Часть 2 (11–18): 45 минут. Описание 2027 года.'),
    bloki,
    { niz: 280, mezh: 4.5, bolshe: 14 }
  ).map((l, i, arr) => [...l, T(`Вариант ${vi + 1} · лист ${i + 1} из ${arr.length}`, 105, 286, 3.4, { c: SER })]);
}

const variantyPages = [0, 1, 2, 3].flatMap((vi) =>
  prostorno((n) => listyVarianta(vi, n), 4, 3).map((l) => () => l)
);

// Ответы к вариантам: полностью, без сокращений
const otvetyPages = [0, 1, 2, 3].flatMap((vi) => listyOtvetov(gotovyyVariant(vi), { nazv: `Ответы и баллы · Вариант ${vi + 1}`, pod: `Максимум ${META.maxPoints} балла · 0–10: «2», 11–22: «3», 23–33: «4», 34–42: «5»`, itog: 'Твой итог: ____ из 42 баллов · отметка: ____', klyuch: `Ключ к варианту ${vi + 1}`, chist }));

// Бланк «Мои баллы» (18 заданий, 42 балла)
function listBlank() {
  const out = zagolovok(
    'Бланк «Мои баллы» · ВПР 7 класс',
    'Отмечай баллы после каждого пробного варианта и следи за ростом'
  );
  const rows = [
    ['№', 'Тема задания (описание 2027 года)', 'Макс.', 'В1', 'В2', 'В3', 'В4'],
    ...STRUCTURE.map(([num, topic, , pts]) => {
      const shortTopic = topic.replace(' (задания', '').replace(' (1.1) и признаки (1.2)', '');
      return [num, shortTopic, pts, '', '', '', ''];
    }),
    ['Σ', 'Всего (часть 1: 22 б., часть 2: 20 б.)', '42', '', '', '', ''],
  ];
  const tb = tablica(12, 32, [13, 101, 16, 14, 14, 14, 14], 10.2, rows, {
    size: 3.4,
    levyy: [1],
    shapka: 9,
  });
  out.push(...tb.chasti);
  const scaleY = Math.max(tb.niz + 5, 240);
  out.push(pole(12, scaleY, 186, 278 - scaleY, '#fffdf3', 0.35));
  out.push(levo('Шкала перевода баллов в отметку (2027 год):', 18, scaleY + 9, 4.0, { zhirno: true, c: OTV }));
  out.push(levo('0–10: «2» · 11–22: «3» · 23–33: «4» · 34–42: «5»', 18, scaleY + 19, 4.1, { zhirno: true }));
  out.push(levo('Цель на следующий вариант: __________________________', 18, scaleY + 29, 3.8));
  out.push(T('Бланк самопроверки', 105, 286, 3.4, { c: SER }));
  return out;
}

// Памятка по биологии 7 класса
const listPamyatka = () => pamyatka('Памятка · Биология 7 класс', [
  ['Порядок таксонов (от большего к меньшему)', [
    'Царство – Отдел – Класс – Порядок – Семейство – Род – Вид.',
  ]],
  ['Отделы растений', DIVISION_TABLE.slice(0, 6).map(([n, grp]) => `${n}: ${grp}.`)],
  ['Двудольные и Однодольные', CLASS_TABLE.map(([p, d, o]) => `${p}: ${d} / ${o}.`)],
  ['Плоды основных семейств', [
    'Крестоцветные: стручок (капуста, редис). Бобовые: боб (горох, клевер).',
    'Сложноцветные: семянка, корзинка. Злаки: зерновка, соломина.',
    'Паслёновые: ягода или коробочка. Лилейные: простой околоцветник 3+3.',
  ]],
  ['Грибы, лишайники, бактерии', [
    'Бактерии: доядерные (прокариоты), деление надвое, споры для защиты.',
    'Грибы: ядро есть, хитин в стенке, нет хлоропластов, тело из гифов.',
    'Лишайник: симбиоз гриба и водоросли, чувствителен к чистоте воздуха.',
  ]],
  ['Шкала ВПР 2027 (42 балла)', [
    ['0–10: «2» · 11–22: «3» · 23–33: «4» · 34–42: «5»'],
  ]],
], { size: 4.8, verh: 33, niz: 280 });

// План подготовки на 6 недель
function listPlan() {
  const out = zagolovok(
    'План подготовки на 6 недель',
    'Отмечай галочкой каждую неделю перед ВПР 2027 по биологии'
  );
  const rows = [
    ['Неделя', 'Темы и номера заданий', 'Готово'],
    ...WEEKLY_PLAN.map(([w, txt]) => [w, chist(txt), '']),
  ];
  const tb = tablica(12, 36, [28, 134, 24], 24, rows, {
    size: 4.0,
    levyy: [1],
    shapka: 10,
  });
  out.push(...tb.chasti);
  WEEKLY_PLAN.forEach((_, i) => out.push(pole(183, 36 + 10 + i * 24 + 8.5, 7, 7, 'none', 0.35)));
  const boxY = Math.max(tb.niz + 8, 198);
  out.push(pole(12, boxY, 186, 278 - boxY, '#fffdf3', 0.35));
  out.push(levo('Как готовиться дома:', 18, boxY + 9, 4.4, { zhirno: true, c: OTV }));
  const tips = [
    '1. Тренируйся 3 раза в неделю по 35–40 минут.',
    '2. После каждого варианта записывай баллы в бланк «Мои баллы».',
    '3. Особо проверь семейства, циклы мхов и папоротников, бактерии и грибы.',
    '4. На 6-й неделе реши один полный вариант: 45 мин, перерыв, 45 мин.',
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

const iconSvg = `<rect x="24" y="18" width="72" height="58" rx="4" fill="#e8f5e9" stroke="#222" stroke-width="2"/><text x="60" y="44" font-size="14" font-weight="700" text-anchor="middle" fill="#222">ВПР</text><text x="60" y="64" font-size="11" font-weight="700" text-anchor="middle" fill="#2e7d32">7 класс</text>`;

export const NABORY = {
  vprbio7: nabor(
    'vpr-po-biologii-7-klass',
    [
      {
        id: 'varianty',
        n: 'ВПР по биологии 7 класс: 4 варианта А4',
        alt: 'четыре чёрно-белых варианта с местом для ответов',
        t: '4 варианта с местом для решения',
        listy: listy(...variantyPages),
      },
      {
        id: 'otvety',
        n: 'ВПР по биологии 7 класс: ответы ко всем вариантам',
        alt: 'ответы и баллы к четырём вариантам',
        t: 'Ответы и баллы целиком',
        listy: listy(...otvetyPages.map((l) => () => l)),
      },
      {
        id: 'blank',
        n: 'ВПР по биологии 7 класс: бланк «Мои баллы»',
        alt: 'таблица баллов и шкала перевода в отметку 2027',
        t: 'Бланк «Мои баллы» (1 лист)',
        listy: listy(listBlank),
      },
      {
        id: 'pamyatka',
        n: 'ВПР по биологии 7 класс: памятка по темам',
        alt: 'таксоны, отделы, семейства и царства на одном листе',
        t: 'Памятка по темам (1 лист)',
        listy: listy(listPamyatka),
      },
      {
        id: 'plan',
        n: 'ВПР по биологии 7 класс: план на 6 недель',
        alt: 'понедельный план подготовки с отметками',
        t: 'План на 6 недель (1 лист)',
        listy: listy(listPlan),
      },
    ],
    [0, 1, 3, '#2e7d32'],
    ['ВПР 7 класс', 'биология: варианты', iconSvg]
  ),
};
