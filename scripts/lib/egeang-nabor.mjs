// Листы А4 для страницы «ЕГЭ по английскому языку 2027»: 5 наборов через listy / nabor / vpr-potok.
import {
  displayAnswerText, gotovyyVariant, META, STRUCTURE, svgDiagramma, WEEKLY_PLAN, WORD_FORMATION,
} from '../../site/js/engine/egeang.js';
import { abzac, levo, liniya, listy, OTV, pamyatka, pole, T, tablica, zagolovok } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';
import { abzacD, listyOtvetov, mestoOtveta, podval, shapkaVarianta, stranicy, svgNaList } from './vpr-potok.mjs';

const SHIR = 172;
const SER = '#777';
const chist = (s) => String(s ?? '').replace(/[\u2014]/g, '–').replace(/[→←]/g, '–').replace(/[≥≤⌫]/g, '-');

// Вариант А4 целиком. № 19–24, 25–29 и 30–36 – один текст и места для ответов под ним
const GRUPPY = { 3: 'Аудирование: интервью, № 3–9', 12: 'Чтение: рассказ, № 12–18', 19: 'Грамматика, № 19–24', 25: 'Словообразование, № 25–29', 30: 'Лексика, № 30–36' };
const TEKST = { 19: 24, 25: 29, 30: 36 };
const VSLUH = ['У1', 'У3', 'У4'];
function listyVarianta(vi) {
  const vse = gotovyyVariant(vi);
  const bloki = vse.filter((t) => !(Number(t.type) >= 19 && Number(t.type) <= 36 && !TEKST[t.type])).map((t) => (y0) => {
    const out = [];
    let q = y0 + 2.8;
    const dob = (s, x, o = {}) => { const a = abzacD(chist(s), x, q, 196 - x, 4.2, { shag: 5.5, ...o }); out.push(...a.chasti); q = a.niz; };
    const nom = Number(t.type);
    const seriya = (nom >= 3 && nom <= 9) || (nom >= 12 && nom <= 36);
    if (GRUPPY[t.type]) { dob(GRUPPY[t.type], 14, { zhirno: true }); q += 1; }
    if (!seriya) dob(`${t.type}. ${t.title.replace(/ \([\w .,'’:/–-]+\)$/, '')} (${t.maxPoints}\u00a0б.)`, 14, { zhirno: true });
    const stroki = chist(t.prompt).split('\n').filter((s) => s.trim());
    stroki.forEach((s, i) => { if (seriya && !TEKST[t.type] && i === stroki.length - 1) { if (i) q += 1.5; dob(s.startsWith(`${t.type}. `) ? s : `${t.type}. ${s}`, 14, { zhirno: true }); } else dob(s, 14); });
    if (TEKST[t.type]) {
      const ryad = vse.filter((z) => Number(z.type) >= nom && Number(z.type) <= TEKST[t.type]);
      if (nom === 30) { q += 1; ryad.forEach((z) => dob(`${z.type}:  ${z.options.map((o, i) => `${i + 1}) ${o}`).join(' \u00a0 ')}`, 18)); }
      q += 3.5;
      const vRyad = nom === 30 ? 7 : 2;
      ryad.forEach((z, i) => {
        const w = 182 / vRyad; const x = 14 + (i % vRyad) * w; const y = q + Math.floor(i / vRyad) * 9;
        out.push(levo(z.type, x, y, 4.2, { zhirno: true }), liniya(x + 8, y + 0.8, x + w - 6, y + 0.8, 0.25, '#555'));
      });
      return { chasti: out, niz: q + (Math.ceil(ryad.length / vRyad) - 1) * 9 + 3 };
    }
    if (t.options?.length) {
      const st = t.options.map((o, i) => `${i + 1}) ${chist(o)}`);
      if (st.join('     ').length <= 80) dob(st.join(' \u00a0 \u00a0 '), 18); else st.forEach((s) => dob(s, 18));
    }
    if (t.chart) { const r = svgNaList(svgDiagramma(t.chart), 18, q, 112); out.push(...r.chasti); q = r.niz + 1; }
    if (VSLUH.includes(t.type)) { out.push(levo('Отвечай вслух и запиши себя на диктофон.', 14, q + 1.5, 3.9, { c: '#444' })); return { chasti: out, niz: q + 4 }; }
    const m = mestoOtveta(14, q - 1, 196, { 37: 6, 38: 6, У2: 4 }[t.type] ?? 0, nom === 37 || nom === 38 ? 'Продолжи в тетради. Слов:' : 'Ответ:');
    if (t.type === 'У2') m.chasti.splice(-2);
    out.push(...m.chasti);
    return { chasti: out, niz: m.niz };
  });
  return stranicy(
    shapkaVarianta(
      `ЕГЭ · Английский · Вариант ${vi + 1}`,
      'Письменная часть – 190 минут, устная – 17 минут. Тексты к № 1–9 читает вслух помощник.'
    ),
    bloki,
    { niz: 278, mezh: 4, bolshe: 12 }
  ).map((page, idx, arr) => [...page, podval(`Вариант ${vi + 1} · лист ${idx + 1} из ${arr.length}`)]);
}
const VARIANTY = [0, 1, 2, 3];
const variantyVse = () => VARIANTY.flatMap((vi) => listyVarianta(vi).map((l) => () => l));

// Ответы: краткие таблицей и полные образцы развёрнутых
const otvetyVse = () => VARIANTY.flatMap((vi) => listyOtvetov(
  gotovyyVariant(vi).map((t) => ({ type: t.type, auto: t.part === 1, points: t.maxPoints, displayAnswer: t.part === 1 ? displayAnswerText(t) : t.sample.replace(/ \[[^\]]*\]/g, '') })),
  { nazv: `Ответы и баллы · Вариант ${vi + 1}`, pod: `Максимум ${META.maxPoints} первичных баллов · минимум 22 тестовых (вузы: 40)`, itog: 'Итог: ____ из 82 первичных · тестовый балл: ____', klyuch: `Ответы · вариант ${vi + 1}`, chist }
).map((l) => () => l));

// Тексты для аудирования: помощник читает вслух по этому листу
function listAudio(vi) {
  const sobrat = (k) => {
    const out = zagolovok(`Тексты для аудирования · Вариант ${vi + 1}`, 'Для помощника: читай вслух не спеша, каждый текст два раза. Ученику лист не показывай.');
    let y = 36;
    for (const t of gotovyyVariant(vi).filter((q) => q.audioScript)) {
      out.push(levo(`№ ${t.type}`, 12, y, k, { zhirno: true, c: OTV }));
      for (const s of chist(t.audioScript).replace(/ (?=(?:Guest|Interviewer):)/g, '\n').split('\n').filter((q) => q.trim())) { const a = abzac(s, 26, y, 172, k, { shag: k * 1.36 }); out.push(...a.chasti); y = a.niz; }
      y += 2.4;
    }
    return { out, y };
  };
  let k = 4.6; let r = sobrat(k);
  while (r.y > 280 && k > 3.5) { k -= 0.1; r = sobrat(k); }
  if (r.y > 280) throw new Error(`аудирование не помещается: ${r.y}`);
  return [...r.out, podval(`Аудирование · вариант ${vi + 1}`)];
}

// Бланк «Мои баллы по номерам» (2 листа по 21 строке, чтобы шрифт был крупным и до 278 мм)
function listBlank(part) {
  const start = part === 0 ? 0 : 21;
  const slice = STRUCTURE.slice(start, start + 21);
  const out = zagolovok(
    `Бланк «Мои баллы» (${part + 1} из 2)`,
    part === 0 ? 'Отмечай баллы после каждого пробника (задания 1–21)' : 'Продолжение бланка (задания 22–У4) и шкала'
  );
  const rows = [
    ['№', 'Тема задания', 'Макс.', 'В1', 'В2', 'В3', 'В4'],
    ...slice.map(([num, topic, pts]) => [num, chist(topic), String(pts), '', '', '', '']),
  ];
  const tb = tablica(12, 32, [12, 102, 14, 14.5, 14.5, 14.5, 14.5], 9.2, rows, {
    size: 3.5,
    levyy: [1],
    shapka: 9,
  });
  out.push(...tb.chasti);
  const boxY = Math.max(tb.niz + 5, 240);
  out.push(pole(12, boxY, 186, 277 - boxY, '#fffdf3', 0.3));
  if (part === 0) {
    out.push(levo('Записывай краткие ответы подряд без пробелов (№ 1, 2, 10, 11).', 16, boxY + 9, 4.0));
    out.push(levo('Дата пробника: ____________   Цель: _____ баллов', 16, boxY + 20, 4.0, { zhirno: true }));
  } else {
    out.push(levo('Шкала по 2026 году (для 2027 не утверждена): 82 ПБ = 100 ТБ.', 16, boxY + 9, 4.0, { zhirno: true, c: OTV }));
    out.push(levo('Минимум: 18 ПБ = 22 ТБ. Порог вузов Минобрнауки: 34 ПБ = 40 ТБ.', 16, boxY + 18, 3.8));
    out.push(levo('Итог за вариант: В1 ____   В2 ____   В3 ____   В4 ____', 16, boxY + 28, 3.9, { zhirno: true }));
  }
  out.push(T(`Бланк самопроверки · лист ${part + 1} из 2`, 105, 286, 3.4, { c: SER }));
  return out;
}

// Памятка с правилами, словообразованием и структурой письма / № 38
const listPamyatka = () => pamyatka('Памятка · ЕГЭ по английскому 2027', [
  ['Состав экзамена (82 первичных балла)', [
    'Письменная часть: 38 заданий, 62 балла, 190 минут.',
    'Устная часть: 4 задания, 20 баллов, 17 минут с подготовкой.',
    ['Аудирование 12 б. · Чтение 12 б. · Грамм./лекс. 18 б.'],
    ['Письмо 20 б. (№ 37: 6, № 38: 14) · Говорение 20 б.'],
  ]],
  ['Электронное письмо (№ 37, 100–140 слов)', [
    '1. Dear имя, (с запятой). 2. Благодарность за письмо.',
    '3. Ответы на 3 вопроса. 4. 3 прямых вопроса другу.',
    '5. Ссылка на контакты, Best wishes, и имя без точки.',
  ]],
  ['Проект по таблице/диаграмме (№ 38, 200–250 слов)', [
    '5 абзацев: введение (Zetland) – 2–3 факта с числами –',
    '1–2 сравнения с комментарием – проблема и решение – мнение.',
    'Без разговорных сокращений (don’t, it’s). Допуск: 180–275 слов.',
  ]],
  ['Словообразование (№ 25–29)', [
    ...WORD_FORMATION.map(([cat, suf]) => `${cat}: ${chist(suf)}`),
  ]],
  ['Устная часть (У1–У4)', [
    'У1: читай ровно и без длинных пауз (1 б.).',
    'У2: только прямые вопросы, без Could you tell me (4 б.).',
    'У3: по 2–3 полные фразы на каждый из 5 вопросов (5 б.).',
    'У4: 12–15 фраз, отличия двух фото, плюсы/минусы, мнение (10 б.).',
  ]],
  ['Минимальные баллы (по 2026 году)', [
    ['Сдача: 18 ПБ = 22 ТБ · Вузы: 34 ПБ = 40 ТБ'],
  ]],
], { size: 4.5, verh: 32, niz: 280 });

// План подготовки на 8 недель
function listPlan() {
  const out = zagolovok(
    'План подготовки на 8 недель',
    'Отмечай галочкой каждую выполненную неделю перед ЕГЭ 2027'
  );
  const rows = [
    ['Неделя', 'Темы и номера заданий', 'Готово'],
    ...WEEKLY_PLAN.map(([w, txt]) => [w, chist(txt), '']),
  ];
  const tb = tablica(12, 34, [26, 136, 24], 19, rows, {
    size: 3.9,
    levyy: [1],
    shapka: 10,
  });
  out.push(...tb.chasti);
  WEEKLY_PLAN.forEach((_, i) => out.push(pole(183, 34 + 10 + i * 19 + 6, 7, 7, 'none', 0.35)));
  const boxY = Math.max(tb.niz + 8, 206);
  out.push(pole(12, boxY, 186, 277 - boxY, '#fffdf3', 0.35));
  out.push(levo('Как заниматься дома:', 16, boxY + 9, 4.2, { zhirno: true, c: OTV }));
  const tips = [
    '1. Тренируй грамматику (№ 19–24) и словообразование (№ 25–29) по 15 минут в день.',
    '2. Пиши одно письмо (№ 37) и один проект (№ 38) каждую неделю, считай слова.',
    '3. Для устной части включай диктофон и проверяй объём ответов.',
    '4. На 8-й неделе выполни полный вариант за 190 + 17 минут по таймеру.',
  ];
  let ty = boxY + 18;
  for (const s of tips) {
    const a = abzac(s, 16, ty, SHIR, 3.8);
    out.push(...a.chasti);
    ty = a.niz + 3;
  }
  out.push(levo('Дата моего экзамена: ____________________', 16, 269, 4.0, { zhirno: true }));
  out.push(T('План подготовки на 8 недель', 105, 286, 3.4, { c: SER }));
  return out;
}

const iconSvg = `<rect x="24" y="18" width="72" height="58" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/><text x="60" y="44" font-size="14" font-weight="700" text-anchor="middle" fill="#222">ЕГЭ</text><text x="60" y="64" font-size="9.5" font-weight="700" text-anchor="middle" fill="#b30062">English</text>`;

export const NABORY = {
  egeang: nabor(
    'ege-po-angliyskomu',
    [
      {
        id: 'varianty',
        n: 'ЕГЭ по английскому: 4 варианта А4',
        alt: 'четыре чёрно-белых варианта с местом для ответов',
        t: '4 варианта с местом для ответа',
        listy: listy(...variantyVse()),
      },
      {
        id: 'otvety',
        n: 'ЕГЭ по английскому: ответы ко всем вариантам',
        alt: 'ответы и баллы к четырём вариантам',
        t: 'Ответы, баллы и образцы',
        listy: listy(...otvetyVse()),
      },
      {
        id: 'audirovanie',
        n: 'ЕГЭ по английскому: тексты для аудирования',
        alt: 'тексты к заданиям 1–9 для чтения вслух помощником',
        t: 'Тексты для аудирования (4 листа)',
        listy: listy(() => listAudio(0), () => listAudio(1), () => listAudio(2), () => listAudio(3)),
      },
      {
        id: 'blank',
        n: 'ЕГЭ по английскому: бланк «Мои баллы»',
        alt: 'таблица баллов по 42 заданиям и шкала перевода',
        t: 'Бланк «Мои баллы» (2 листа)',
        listy: listy(() => listBlank(0), () => listBlank(1)),
      },
      {
        id: 'pamyatka',
        n: 'ЕГЭ по английскому: памятка с правилами',
        alt: 'структура письма, проекта, словообразования и устной части',
        t: 'Памятка с правилами (1 лист)',
        listy: listy(listPamyatka),
      },
      {
        id: 'plan',
        n: 'ЕГЭ по английскому: план подготовки на 8 недель',
        alt: 'понедельный план подготовки с отметками',
        t: 'План на 8 недель (1 лист)',
        listy: listy(listPlan),
      },
    ],
    [0, 1, 3, '#b30062'],
    ['ЕГЭ 2027', 'английский', iconSvg]
  ),
};
