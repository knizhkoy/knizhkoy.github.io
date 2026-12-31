// Движок ВПР по русскому языку для 8 класса (по описанию 2027 года). Без DOM.
import { SPISYV_TEKSTY, CHTENIE_TEKSTY, PRAVILA_8KLASS, CHASTYE_OSHIBKI, PLAN_6_NEDEL } from './vpru8-slova.js';
import { Z2, Z3, Z4, Z5, Z6, Z7, Z8, Z9, Z10, Z11, Z12 } from './vpru8-bank.js';

export const MAX_BALL = 34;
export const SHKALA = [16, 21, 27, 34]; // 0–16 «2», 17–21 «3», 22–27 «4», 28–34 «5»

export const ZADANIYA_META = [
  { num: 1, chast: 1, ball: 9, tip: 'razv', tema: 'Списывание текста (120–140 слов): орфография и пунктуация', proverka: 'Соблюдение орфографических, пунктуационных норм и точность списывания' },
  { num: 2, chast: 1, ball: 1, tip: 'kratk-polya', tema: 'Словосочетание: виды связи и синонимия', proverka: 'Согласование, управление, примыкание и грамматическая синонимия' },
  { num: 3, chast: 1, ball: 2, tip: 'kratk-chast', tema: 'Грамматическая основа и виды сказуемого', proverka: 'Основа предложения, ПГС, СГС, СИС и способы выражения' },
  { num: 4, chast: 1, ball: 1, tip: 'kratk', tema: 'Виды односоставных предложений', proverka: 'Назывные, определённо-, неопределённо-, обобщённо-личные, безличные' },
  { num: 5, chast: 1, ball: 1, tip: 'kratk-shema', tema: 'Однородные члены по графической схеме', proverka: 'Сопоставление предложения и схемы с однородными / обобщающим словом' },
  { num: 6, chast: 1, ball: 2, tip: 'razv', tema: 'Обособленные члены и обоснование со схемой', proverka: 'Обособленное определение или обстоятельство, условие обособления' },
  { num: 7, chast: 1, ball: 5, tip: 'razv', tema: 'Синтаксический анализ предложения', proverka: 'Полный разбор простого предложения и его членов' },
  { num: 8, chast: 2, ball: 2, tip: 'kratk-set', tema: 'Смысловой анализ текста (280+ слов)', proverka: 'Выбор верных утверждений по содержанию текста (0/1/2 б.)' },
  { num: 9, chast: 2, ball: 2, tip: 'kratk-set', tema: 'Функционально-смысловые типы речи', proverka: 'Повествование, описание, рассуждение (0/1/2 б.)' },
  { num: 10, chast: 2, ball: 1, tip: 'kratk', tema: 'Способы и средства связи предложений', proverka: 'Местоимения, союзы, вводные слова и наречия как средства связи' },
  { num: 11, chast: 2, ball: 6, tip: 'razv', tema: 'Развёрнутое высказывание по тексту', proverka: 'Собственное мнение, пример из текста, объяснение смысла, грамотность' },
  { num: 12, chast: 2, ball: 2, tip: 'razv', tema: 'Грамматические нормы простого предложения', proverka: 'Поиск и исправление грамматических ошибок' }
];

export const BANKI = { 2: Z2, 3: Z3, 4: Z4, 5: Z5, 6: Z6, 7: Z7, 8: Z8, 9: Z9, 10: Z10, 11: Z11, 12: Z12 };
export { SPISYV_TEKSTY, CHTENIE_TEKSTY, PRAVILA_8KLASS, CHASTYE_OSHIBKI, PLAN_6_NEDEL };

export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const pointsLabel = (n) => {
  const k = Math.abs(Number(n)) % 10;
  const k100 = Math.abs(Number(n)) % 100;
  if (k100 >= 11 && k100 <= 14) return `${n} баллов`;
  if (k === 1) return `${n} балл`;
  if (k >= 2 && k <= 4) return `${n} балла`;
  return `${n} баллов`;
};

export const otmetka = (n) => {
  if (!Number.isInteger(n) || n < 0 || n > MAX_BALL) throw new Error('Проверьте число баллов (0–34).');
  return 2 + SHKALA.findIndex((x) => n <= x);
};

export const summaBallov = (scores) =>
  ZADANIYA_META.reduce((s, m, i) => s + Math.max(0, Math.min(m.ball, Number(scores[i]) || 0)), 0);

export const slovaCount = (txt) =>
  String(txt ?? '').replace(/[–\u2014«».,:;!?()\[\]"']/g, ' ').trim().split(/\s+/).filter(Boolean).length;

export const norm = (s) =>
  String(s ?? '')
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[«»"']/g, '')
    .replace(/[,.;:!?]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export function normDigits(s) {
  const m = String(s ?? '').match(/\d/g) || [];
  return [...new Set(m)].sort().join('');
}

/**
 * Проверка ответа с учётом частичных баллов.
 * Для № 2: 2 поля, 1 б. только если верны оба.
 * Для № 3: 2 поля, по 1 б. за каждое верное (всего 0/1/2).
 * Для № 8, 9: множество из 2 цифр, 1 ошибка (лишняя или пропущена) = 1 б., 2+ = 0 б.
 */
export function proveritOtvet(zad, val) {
  const num = zad.num;
  if (num === 2) {
    const arr = Array.isArray(val) ? val : String(val ?? '').split('\n');
    if (arr.length < 2) return 0;
    const ok0 = zad.alt[0].some((x) => norm(arr[0]) === norm(x));
    const ok1 = zad.alt[1].some((x) => norm(arr[1]) === norm(x));
    return ok0 && ok1 ? 1 : 0;
  }
  if (num === 3) {
    const arr = Array.isArray(val) ? val : String(val ?? '').split('\n');
    let p = 0;
    if (zad.alt[0].some((x) => norm(arr[0] ?? '') === norm(x))) p += 1;
    if (zad.alt[1].some((x) => norm(arr[1] ?? '') === norm(x))) p += 1;
    return p;
  }
  if (num === 8 || num === 9) {
    const s = String(val ?? '').trim();
    if (!s || /[^\d,;\s.]/.test(s)) return 0;
    const chosen = new Set(s.match(/\d/g) || []);
    const wanted = new Set(zad.answer.match(/\d/g) || []);
    let errors = 0;
    for (const x of chosen) if (!wanted.has(x)) errors++;
    for (const x of wanted) if (!chosen.has(x)) errors++;
    return Math.max(0, 2 - errors);
  }
  if (num === 5 || num === 10) {
    const d = String(val ?? '').replace(/[^\d]/g, '');
    return d === zad.answer ? 1 : 0;
  }
  if (num === 4) {
    const v = norm(val);
    const vars = [zad.answer, ...(zad.alt || [])].map(norm);
    return vars.includes(v) ? 1 : 0;
  }
  // Развёрнутые задания (1, 6, 7, 11, 12) оцениваются учеником по критериям.
  return null;
}

/** SVG-схема для задания № 5 (только разрешённые теги: rect, line, polyline, polygon, circle, path, text). */
export function shemaSvg5(scheme) {
  const c = (x, y, gen = false) =>
    `<circle cx="${x}" cy="${y}" r="14" fill="#fff" stroke="#222" stroke-width="2"/>` +
    (gen ? `<circle cx="${x}" cy="${y}" r="3.5" fill="#222"/>` : '');
  const t = (x, y, s, size = 18) =>
    `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" fill="#222" font-family="PT Sans, Arial, sans-serif">${s}</text>`;
  let body = '<rect x="1" y="1" width="358" height="62" rx="6" fill="#fffdf3" stroke="#ccc" stroke-width="1"/>';
  if (scheme === 'gen-colon') {
    body += c(60, 32, true) + t(88, 38, ':', 22) + c(120, 32) + t(145, 42, ',') + c(175, 32) + t(200, 42, ',') + c(230, 32) + t(256, 38, '.');
  } else if (scheme === 'dash-gen') {
    body += c(55, 32) + t(80, 42, ',') + c(110, 32) + t(135, 42, ',') + c(165, 32) + '<line x1="190" y1="32" x2="212" y2="32" stroke="#222" stroke-width="2"/>' + c(238, 32, true) + t(264, 38, '.');
  } else if (scheme === 'rep-and') {
    body += t(44, 38, 'и', 16) + c(75, 32) + t(100, 42, ',') + t(122, 38, 'и', 16) + c(153, 32) + t(178, 42, ',') + t(200, 38, 'и', 16) + c(231, 32) + t(258, 38, '.');
  } else if (scheme === 'rep-no') {
    body += t(70, 38, 'ни', 16) + c(108, 32) + t(135, 42, ',') + t(164, 38, 'ни', 16) + c(202, 32) + t(230, 38, '.');
  } else if (scheme === 'double-but') {
    body += c(95, 32) + t(122, 42, ',') + t(155, 38, 'но', 16) + c(195, 32) + t(222, 38, '.');
  } else {
    body += c(110, 32) + t(145, 42, ',') + c(180, 32) + t(208, 38, '.');
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 64" width="360" height="64" role="img" aria-label="Схема однородных членов">${body}</svg>`;
}

/** SVG-схема для задания № 6 (обособление: определение | обстоятельство). Без подсказки номера ответа. */
export function shemaSvg6(kind, pered = false) {
  let body = '<rect x="1" y="1" width="358" height="66" rx="6" fill="#fffdf3" stroke="#ccc" stroke-width="1"/>';
  if (kind === 'opred' && pered) { // определение стоит перед главным словом
    body += '<rect x="28" y="18" width="182" height="28" fill="#fff" stroke="#222" stroke-width="1.8"/>';
    body += '<path d="M34 52 Q44 46 54 52 T74 52 T94 52 T114 52 T134 52 T154 52 T174 52 T194 52" fill="none" stroke="#222" stroke-width="1.5"/>';
    body += '<line x1="210" y1="32" x2="238" y2="32" stroke="#222" stroke-width="1.5"/>';
    body += '<polyline points="216,27 210,32 216,37" fill="none" stroke="#222" stroke-width="1.5"/>';
    body += '<rect x="242" y="18" width="90" height="28" fill="#fff" stroke="#222" stroke-width="1.8"/>';
    body += '<text x="119" y="36" font-size="12" text-anchor="middle" fill="#222">обособл. определение</text>';
    body += '<text x="287" y="36" font-size="12" text-anchor="middle" fill="#222">главн. слово</text>';
  } else if (kind === 'opred') {
    body += '<rect x="28" y="18" width="90" height="28" fill="#fff" stroke="#222" stroke-width="1.8"/>';
    body += '<line x1="118" y1="32" x2="146" y2="32" stroke="#222" stroke-width="1.5"/>';
    body += '<polyline points="140,27 146,32 140,37" fill="none" stroke="#222" stroke-width="1.5"/>';
    body += '<rect x="150" y="18" width="182" height="28" fill="#fff" stroke="#222" stroke-width="1.8"/>';
    body += '<path d="M156 52 Q166 46 176 52 T196 52 T216 52 T236 52 T256 52 T276 52 T296 52 T316 52" fill="none" stroke="#222" stroke-width="1.5"/>';
    body += '<text x="73" y="36" font-size="12" text-anchor="middle" fill="#222">главн. слово</text>';
    body += '<text x="241" y="36" font-size="12" text-anchor="middle" fill="#222">обособл. определение</text>';
  } else {
    body += '<rect x="24" y="18" width="166" height="28" fill="#fff" stroke="#222" stroke-width="1.8"/>';
    body += '<line x1="28" y1="52" x2="186" y2="52" stroke="#222" stroke-width="1.5" stroke-dasharray="6 3"/>';
    body += '<line x1="190" y1="32" x2="218" y2="32" stroke="#222" stroke-width="1.5"/>';
    body += '<polyline points="212,27 218,32 212,37" fill="none" stroke="#222" stroke-width="1.5"/>';
    body += '<rect x="222" y="18" width="114" height="28" fill="#fff" stroke="#222" stroke-width="1.8"/>';
    body += '<text x="107" y="36" font-size="12" text-anchor="middle" fill="#222">деепр. оборот</text>';
    body += '<text x="279" y="36" font-size="12" text-anchor="middle" fill="#222">сказуемое</text>';
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 68" width="360" height="68" role="img" aria-label="Схема обособленного члена предложения">${body}</svg>`;
}

function makeTask1(sp) {
  return {
    num: 1,
    id: `1-${sp.id}`,
    chast: 1,
    ball: 9,
    tip: 'razv',
    tema: sp.tema,
    prompt: `Перепишите текст, раскрывая скобки, вставляя, где это необходимо, пропущенные буквы и знаки препинания.\n\n${sp.gapped}`,
    sample: sp.full,
    podskazka: 'Сначала проверьте слитное/раздельное написание НЕ, затем Н и НН в причастиях и прилагательных, потом -тся/-ться. После этого отметьте границы причастных и деепричастных оборотов.',
    hod: `Орфограммы: ${sp.orfo}\nПунктуация: ${sp.punkt}`,
    criteria: [
      'К1 (0–4 б.): орфография (0 ошибок – 4 б., 1 – 3 б., 2 – 2 б., 3 – 1 б., 4+ – 0 б.).',
      'К2 (0–3 б.): пунктуация (0 ошибок – 3 б., 1 – 2 б., 2 – 1 б., 3+ – 0 б.).',
      'К3 (0–2 б.): правильность списывания (без искажений – 2 б., 1–2 – 1 б., 3+ – 0 б.).'
    ]
  };
}

function wrapTask(num, item, extra = {}) {
  const meta = ZADANIYA_META[num - 1];
  return {
    ...item,
    num,
    chast: meta.chast,
    ball: meta.ball,
    tip: meta.tip,
    ...extra
  };
}

function pickByIdx(arr, i) {
  return arr[((i % arr.length) + arr.length) % arr.length];
}

function seededRand(seed) {
  let s = (Number(seed) || 1) >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** 8 готовых вариантов (индекс 0..7). */
export function gotovyyVariant(idx) {
  const i = ((Number(idx) || 0) % 8 + 8) % 8;
  const sp = SPISYV_TEKSTY[i];
  const ch = CHTENIE_TEKSTY[i];
  const tasks = [
    makeTask1(sp),
    wrapTask(2, pickByIdx(Z2, i)),
    wrapTask(3, pickByIdx(Z3, i)),
    wrapTask(4, pickByIdx(Z4, i)),
    wrapTask(5, pickByIdx(Z5, i)),
    wrapTask(6, pickByIdx(Z6, i)),
    wrapTask(7, pickByIdx(Z7, i)),
    wrapTask(8, pickByIdx(Z8, i)),
    wrapTask(9, pickByIdx(Z9, i)),
    wrapTask(10, pickByIdx(Z10, i)),
    wrapTask(11, pickByIdx(Z11, i)),
    wrapTask(12, pickByIdx(Z12, i))
  ];
  return {
    nomer: i + 1,
    spisyv: sp,
    chtenie: ch,
    tasks,
    maxBall: MAX_BALL,
    scale: SHKALA
  };
}

/** Сборка нового варианта по числовому ключу (без повторов внутри варианта). */
export function sobratVariant(seed = Date.now()) {
  const rnd = seededRand(seed);
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
  const sp = pick(SPISYV_TEKSTY);
  const ch = pick(CHTENIE_TEKSTY);
  const byText = (arr) => {
    const match = arr.filter((x) => x.textId === ch.id);
    return pick(match.length ? match : arr);
  };
  const tasks = [
    makeTask1(sp),
    wrapTask(2, pick(Z2)),
    wrapTask(3, pick(Z3)),
    wrapTask(4, pick(Z4)),
    wrapTask(5, pick(Z5)),
    wrapTask(6, pick(Z6)),
    wrapTask(7, pick(Z7)),
    wrapTask(8, byText(Z8)),
    wrapTask(9, byText(Z9)),
    wrapTask(10, byText(Z10)),
    wrapTask(11, byText(Z11)),
    wrapTask(12, pick(Z12))
  ];
  return {
    nomer: 'Свой вариант',
    spisyv: sp,
    chtenie: ch,
    tasks,
    maxBall: MAX_BALL,
    scale: SHKALA
  };
}

/** План по дням для помощника «Что подтянуть». */
export function planPodgotovki(oshibkiNums, dney) {
  const cleanDays = Math.max(1, Math.min(90, Math.floor(Number(dney) || 7)));
  const nums = [...new Set((oshibkiNums || []).filter((n) => n >= 1 && n <= 12))].sort((a, b) => a - b);
  const list = nums.length ? nums : [1, 3, 6, 7, 11, 12];
  const steps = [];
  for (let d = 1; d <= cleanDays; d++) {
    const n = list[(d - 1) % list.length];
    const meta = ZADANIYA_META[n - 1];
    steps.push({ den: d, num: n, tema: meta.tema, sovet: meta.proverka });
  }
  return { temy: list.map((n) => ZADANIYA_META[n - 1]), steps };
}
