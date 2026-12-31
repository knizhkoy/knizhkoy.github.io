// Листы А4 для страницы «ОГЭ по информатике 2027»: 5 наборов, строго через listy / nabor и vpr-potok.mjs.
import { META, STRUCTURE, WEEKLY_PLAN } from '../../site/js/engine/ogeinf-slova.js';
import { ballySlovo, gotovyyVariant, svgZadaniya } from '../../site/js/engine/ogeinf.js';
import { abzac, levo, listy, OTV, pamyatka, pole, T, tablica, zagolovok } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';
import { abzacD, mestoOtveta, prostorno, shapkaVarianta, stranicy, svgNaList } from './vpr-potok.mjs';

const SHIR = 172;
const SER = '#777';

const SHIR_RIS = { table: 62, euler: 96, graph: 88 };

// Листы вариантов (1–4)
function listyVarianta(vi, strok) {
  const bloki = gotovyyVariant(vi).map((t) => (y0) => {
    const a = abzacD(`${t.type}. ${t.prompt.replace('кнопкой ниже', 'на странице «ОГЭ по информатике» сайта книжкой.рф')} (${ballySlovo(t.points)})`, 14, y0 + 3.2, SHIR, 4.2);
    const out = [...a.chasti];
    let y = a.niz - 1.5;
    if (t.svgType) {
      const r = svgNaList(svgZadaniya(t), 18, y, SHIR_RIS[t.svgType] ?? 70);
      out.push(...r.chasti);
      y = r.niz - 0.5;
    }
    const m = mestoOtveta(18, y, 196, t.auto ? 0 : strok);
    out.push(...m.chasti);
    return { chasti: out, niz: m.niz };
  });
  return stranicy(
    shapkaVarianta(
      `ОГЭ · Информатика · Вариант ${vi + 1}`,
      'Часть 1 (1–10) без компьютера, часть 2 (11–16) на компьютере. Время – 150 минут.'
    ),
    bloki,
    { niz: 278, mezh: 5.0, bolshe: 14 }
  );
}

const variantyPages = [0, 1, 2, 3].flatMap((vi) => prostorno((n) => listyVarianta(vi, n), 3, 1).map((l) => () => l));

// Ответы и баллы к 4 вариантам (1 вариант на 1 лист А4)
function stranicaOtvety(vi) {
  const all = gotovyyVariant(vi);
  const out = zagolovok(
    `Ответы и баллы · Вариант ${vi + 1}`,
    `Максимум ${META.maxPoints} балл · 0–4: «2», 5–10: «3», 11–16: «4», 17–21: «5»`
  );
  const rows = [
    ['№', 'Ответ', 'Баллы'],
    ...all.map((t) => [t.type, t.displayAnswer, String(t.points)]),
  ];
  const tb = tablica(12, 34, [20, 140, 26], 11.4, rows, {
    size: 3.9,
    levyy: [1],
    shapka: 9,
    cveta: (_, j) => (j === 1 ? OTV : null),
  });
  out.push(...tb.chasti);
  const noteY = Math.min(258, tb.niz + 6);
  const a = abzac(
    'Задания 11–12 проверяются по краткому ответу (по 1 баллу). Задания 13–16 оцениваются по критериям: № 13, 15, 16 – до 2 баллов, № 14 – до 3 баллов.',
    12, noteY, SHIR, 3.8
  );
  out.push(...a.chasti);
  const boxY = Math.max(a.niz + 3, 256);
  out.push(pole(12, boxY, 186, 278 - boxY, 'none', 0.25));
  out.push(levo('Итог ученика: ____ из 21 балла · отметка: ____', 16, 272, 4.0, { c: OTV, zhirno: true }));
  out.push(T(`Ключ к варианту ${vi + 1}`, 105, 286, 3.4, { c: SER }));
  return out;
}

// Бланк «Мои баллы по номерам»
function listBlank() {
  const out = zagolovok(
    'Бланк «Мои баллы» · ОГЭ информатика',
    'Записывай баллы после каждого варианта и следи за ростом'
  );
  const rows = [
    ['№', 'Что проверяется', 'Макс.', 'В1', 'В2', 'В3', 'В4'],
    ...STRUCTURE.map(([num, topic, , pts]) => [num, topic, pts, '', '', '', '']),
    ['Итого', 'Сумма баллов за работу', '21', '', '', '', ''],
  ];
  const tb = tablica(12, 34, [18, 92, 16, 15, 15, 15, 15], 10.6, rows, {
    size: 3.7,
    levyy: [1],
    shapka: 9,
  });
  out.push(...tb.chasti);
  const scaleY = Math.max(tb.niz + 6, 232);
  out.push(pole(12, scaleY, 186, 278 - scaleY, '#fffdf3', 0.35));
  out.push(levo('Шкала перевода баллов (ориентир по 2026 году):', 18, scaleY + 7, 4.0, { zhirno: true, c: OTV }));
  out.push(levo('0–4: «2» · 5–10: «3» · 11–16: «4» · 17–21: «5»', 18, scaleY + 15, 4.2, { zhirno: true }));
  out.push(levo('Цель на следующий вариант: _______________________________', 18, scaleY + 25, 3.9));
  out.push(T('Бланк самопроверки', 105, 286, 3.4, { c: SER }));
  return out;
}

// Памятка с правилами
const listPamyatka = () => pamyatka('Памятка · ОГЭ по информатике', [
  ['Объём текста и кодирование (№ 1)', [
    '1 байт = 8 бит; 1 Кбайт = 1024 байта. Пробелы и знаки препинания считаются символами.',
    ['I = K · i     (объём = количество символов · вес одного)'],
  ]],
  ['Декодирование сообщений (№ 2)', [
    'Разбивай двоичную строку слева направо на кодовые слова, не совпадающие в начале друг с другом.',
  ]],
  ['Логика и поиск (№ 3 и № 8)', [
    'НЕ (x < a) равносильно x ≥ a. НЕ (x > a) равносильно x ≤ a.',
    ['N(A | B) = N(A) + N(B) − N(A & B)'],
  ]],
  ['Пути на таблице и схеме (№ 4 и № 9)', [
    'В № 4 проверяй обходные дороги. В № 9 подписывай около каждой вершины сумму входящих путей.',
  ]],
  ['Адрес файла в сети (№ 7)', [
    ['протокол://сервер/файл'],
  ]],
  ['Системы счисления (№ 10)', [
    'A = 10, B = 11, C = 12, D = 13, E = 14, F = 15. Переводи все числа в десятичную систему.',
  ]],
  ['Практическая часть на компьютере (№ 11–16)', [
    '№ 11–12: поиск и маска *.pdf. № 13: слайды или текст. № 14: СРЗНАЧЕСЛИ, СЧЁТЕСЛИ и диаграмма. № 15: Робот (КуМир). № 16: Python.',
  ]],
  ['Шкала перевода баллов (21 балл)', [
    ['0–4: «2» · 5–10: «3» · 11–16: «4» · 17–21: «5»'],
  ]],
], { size: 4.7, verh: 33, niz: 280 });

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
  const tb = tablica(12, 34, [26, 136, 24], 20, rows, {
    size: 4.0,
    levyy: [1],
    shapka: 9,
  });
  out.push(...tb.chasti);
  WEEKLY_PLAN.forEach((_, i) => out.push(pole(183, 34 + 9 + i * 20 + 6.5, 7, 7, 'none', 0.35)));
  const boxY = Math.max(tb.niz + 6, 212);
  out.push(pole(12, boxY, 186, 278 - boxY, '#fffdf3', 0.35));
  out.push(levo('Как готовиться к экзамену:', 18, boxY + 8, 4.3, { zhirno: true, c: OTV }));
  const tips = [
    '1. Занимайся 3–4 раза в неделю по 35–45 минут: часть 1 решай на бумаге.',
    '2. После каждого варианта записывай номера с ошибками в бланк «Мои баллы».',
    '3. Отработай на компьютере формулы таблицы и простой цикл для Робота.',
    '4. За две недели до экзамена реши один полный вариант за 150 минут.',
  ];
  let ty = boxY + 17;
  for (const s of tips) {
    const a = abzac(s, 18, ty, 172, 3.9);
    out.push(...a.chasti);
    ty = a.niz + 2.5;
  }
  out.push(levo('Дата моего экзамена: _____________________', 18, 270, 4.1, { zhirno: true }));
  out.push(T('План подготовки на 8 недель', 105, 286, 3.4, { c: SER }));
  return out;
}

const iconSvg = `<rect x="24" y="18" width="72" height="58" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/><text x="60" y="44" font-size="14" font-weight="700" text-anchor="middle" fill="#222">ОГЭ</text><text x="60" y="64" font-size="9.5" font-weight="700" text-anchor="middle" fill="#b30062">информ.</text>`;

export const NABORY = {
  ogeinf: nabor(
    'oge-po-informatike',
    [
      {
        id: 'varianty',
        n: 'ОГЭ по информатике: 4 варианта А4',
        alt: 'четыре чёрно-белых варианта с местом для ответов',
        t: '4 варианта с местом для решения',
        listy: listy(...variantyPages),
      },
      {
        id: 'otvety',
        n: 'ОГЭ по информатике: ответы ко всем вариантам',
        alt: 'ответы и баллы к четырём вариантам',
        t: 'Ответы и баллы (4 листа)',
        listy: listy(() => stranicaOtvety(0), () => stranicaOtvety(1), () => stranicaOtvety(2), () => stranicaOtvety(3)),
      },
      {
        id: 'blank',
        n: 'ОГЭ по информатике: бланк «Мои баллы»',
        alt: 'таблица баллов по номерам и шкала перевода',
        t: 'Бланк «Мои баллы» (1 лист)',
        listy: listy(listBlank),
      },
      {
        id: 'pamyatka',
        n: 'ОГЭ по информатике: памятка с правилами',
        alt: 'главные формулы и правила для всех заданий ОГЭ',
        t: 'Памятка с правилами (1 лист)',
        listy: listy(listPamyatka),
      },
      {
        id: 'plan',
        n: 'ОГЭ по информатике: план на 8 недель',
        alt: 'понедельный план подготовки с отметками',
        t: 'План на 8 недель (1 лист)',
        listy: listy(listPlan),
      },
    ],
    [0, 1, 3, '#b30062'],
    ['ОГЭ информ.', 'варианты и ответы', iconSvg]
  ),
};
