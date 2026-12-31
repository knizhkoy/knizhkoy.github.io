// Листы А4 для страницы «Тонкая линза»: 6 наборов (памятка, плакат пяти случаев, построение по клеткам,
// задачи на формулу, оптическая сила и увеличение, определи изображение). Ответы считает движок linza.js.
import { chislo, chislom, ravno, tochno } from '../../site/js/engine/schet.js';
import { reshitLinzu } from '../../site/js/engine/linza.js';
import { text } from './listy.mjs';
import { abzac, levo, liniya, listy, OTV, pamyatka, pole, T, tablica, zadaniya, zagolovok } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';

const dva = (f) => listy(() => f(false), () => f(true));

const SER = '#888';
const put = (d, o = {}) => ({ d, m: [0, 0, 1], ...o });
const f2 = (n) => n.toFixed(2);

/** Простой пунктирный отрезок для листа А4 (без stroke-dasharray, чтобы list.js отобразил точно). */
function punktir(x1, y1, x2, y2, lw = 0.35, c = '#555', shag = 2.6) {
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const n = Math.max(2, Math.round(len / shag));
  const out = [];
  for (let i = 0; i < n; i++) {
    const t1 = i / n;
    const t2 = Math.min(1, (i + 0.55) / n);
    out.push(put(`M${f2(x1 + (x2 - x1) * t1)} ${f2(y1 + (y2 - y1) * t1)}L${f2(x1 + (x2 - x1) * t2)} ${f2(y1 + (y2 - y1) * t2)}`, { stroke: c, lw }));
  }
  return out;
}

/** Схема тонкой линзы в миллиметрах для листа А4 (строгий масштаб). */
function linzaRis(x, y, w, h, { F, d, f = null, hObj = null, luchi = true, otvet = true, setka = false, podpisi = true }) {
  const out = [];
  const Fabs = Math.abs(F);
  const isConv = F > 0;
  const xs = [-2 * Fabs, 2 * Fabs, -d];
  const fValid = f !== null && Math.abs(f) <= Math.max(Fabs * 3.8, d * 3);
  if (fValid) xs.push(f);
  if (f === null) xs.push(2.2 * Fabs);

  const minX = Math.min(...xs) - Fabs * 0.4;
  const maxX = Math.max(...xs) + Fabs * 0.4;
  const spanX = Math.max(1e-6, maxX - minX);
  const hO = hObj ?? Fabs * 0.55;
  const hI = fValid ? -hO * (f / d) : 0;
  const maxY = Math.max(Math.abs(hO), Math.abs(hI), Fabs * 0.85) * 1.25;

  const pxPad = 4;
  const pyPad = 3.5;
  const sx = (w - 2 * pxPad) / spanX;
  const sy = Math.min((h / 2 - pyPad) / maxY, sx * 1.3);
  const ox = x + pxPad + (-minX) * sx;
  const oy = y + h / 2;
  const X = (v) => ox + v * sx;
  const Y = (v) => oy - v * sy;

  // Рамка области рисунка
  out.push(pole(x, y, w, h, '#fff', 0.25));

  // Сетка по клеткам
  if (setka) {
    const step = Fabs / 2;
    for (let gx = Math.ceil(minX / step) * step; gx < maxX; gx += step) {
      const xx = X(gx);
      if (xx > x + 1 && xx < x + w - 1) out.push(liniya(xx, y, xx, y + h, 0.14, '#b8cfe5'));
    }
    for (let gy = -Math.ceil(maxY / step) * step; gy <= maxY; gy += step) {
      const yy = Y(gy);
      if (yy > y + 1 && yy < y + h - 1) out.push(liniya(x, yy, x + w, yy, 0.14, '#b8cfe5'));
    }
  }

  // Главная оптическая ось
  out.push(...punktir(x + 1.5, oy, x + w - 1.5, oy, 0.22, '#666', 3.2));

  // Линза
  const lTop = y + 2;
  const lBot = y + h - 2;
  out.push(liniya(ox, lTop, ox, lBot, 0.55, '#222'));
  const aw = 1.6; const ah = 2.2;
  if (isConv) {
    out.push(put(`M${f2(ox - aw)} ${f2(lTop + ah)}L${f2(ox)} ${f2(lTop)}L${f2(ox + aw)} ${f2(lTop + ah)}`, { stroke: '#222', lw: 0.5 }));
    out.push(put(`M${f2(ox - aw)} ${f2(lBot - ah)}L${f2(ox)} ${f2(lBot)}L${f2(ox + aw)} ${f2(lBot - ah)}`, { stroke: '#222', lw: 0.5 }));
  } else {
    out.push(put(`M${f2(ox - aw)} ${f2(lTop)}L${f2(ox)} ${f2(lTop + ah)}L${f2(ox + aw)} ${f2(lTop)}`, { stroke: '#222', lw: 0.5 }));
    out.push(put(`M${f2(ox - aw)} ${f2(lBot)}L${f2(ox)} ${f2(lBot - ah)}L${f2(ox + aw)} ${f2(lBot)}`, { stroke: '#222', lw: 0.5 }));
  }

  // Точки F и 2F
  for (const [fx, lbl] of [[-2 * Fabs, '2F'], [-Fabs, 'F'], [Fabs, 'F'], [2 * Fabs, '2F']]) {
    const xx = X(fx);
    if (xx < x + 4 || xx > x + w - 4) continue;
    out.push(put(`M${f2(xx + 0.7)} ${f2(oy)}A0.7 0.7 0 1 0 ${f2(xx - 0.7)} ${f2(oy)}A0.7 0.7 0 1 0 ${f2(xx + 0.7)} ${f2(oy)}Z`, { fill: '#222' }));
    if (podpisi) out.push(T(lbl, xx, otvet && f > 0 && Math.abs(X(f) - xx) < 4 ? oy - 2 : oy + 4.8, 4, { c: '#222' }));
  }
  if (podpisi) out.push(levo('O', ox + 1.2, oy + 4.8, 4, { c: '#222' }));

  const objX = X(-d);
  const objY = Y(hO);

  // Луч до правого края, но не дальше рамки рисунка
  const doRamki = (x1, y1, x2, y2, lw, c) => {
    const kr = y2 < y1 ? y + 1 : y + h - 1;
    const t = y2 < y + 1 || y2 > y + h - 1 ? (kr - y1) / (y2 - y1) : 1;
    return liniya(x1, y1, x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, lw, c);
  };

  // Лучи
  if (luchi && otvet) {
    const c1 = '#2a5db0';
    const c2 = '#1d7a37';
    const edgeR = x + w - 2;
    const edgeRX = (edgeR - ox) / sx;

    // Луч 1: параллельно оси → через фокус
    out.push(liniya(objX, objY, ox, objY, 0.35, c1));
    if (isConv) {
      const yEnd = hO + (-hO / Fabs) * edgeRX;
      out.push(doRamki(ox, objY, edgeR, Y(yEnd), 0.35, c1));
      if (fValid && f < 0) out.push(...punktir(ox, objY, X(f), Y(hI), 0.3, c1, 2.2));
    } else {
      const yEnd = hO + (hO / Fabs) * edgeRX;
      out.push(doRamki(ox, objY, edgeR, Y(yEnd), 0.35, c1));
      out.push(...punktir(ox, objY, X(-Fabs), oy, 0.3, c1, 2.2));
    }

    // Луч 2: через оптический центр O
    const y2End = (-hO / d) * edgeRX;
    out.push(doRamki(objX, objY, edgeR, Y(y2End), 0.35, c2));
    if (fValid && f < 0) out.push(...punktir(objX, objY, X(f), Y(hI), 0.3, c2, 2.2));
  }

  // Предмет (чёрная стрелка на главной оптической оси)
  const arrow = (ax, y1, y2, c, lw = 0.6) => {
    const dir = y2 < y1 ? -1 : 1;
    const ah2 = Math.min(2, Math.abs(y2 - y1) * 0.45);
    return [
      liniya(ax, y1, ax, y2, lw, c),
      put(`M${f2(ax - 1.1)} ${f2(y2 - dir * ah2)}L${f2(ax)} ${f2(y2)}L${f2(ax + 1.1)} ${f2(y2 - dir * ah2)}`, { stroke: c, lw }),
    ];
  };
  out.push(...arrow(objX, oy, objY, '#222', 0.6));

  // Изображение (розовая стрелка OTV)
  if (otvet && fValid) {
    const ix = X(f);
    const iy = Y(hI);
    if (f < 0) {
      out.push(...punktir(ix, oy, ix, iy, 0.55, OTV, 2.0));
      const dir = iy < oy ? -1 : 1;
      const ah2 = Math.min(2, Math.abs(iy - oy) * 0.45);
      out.push(put(`M${f2(ix - 1.1)} ${f2(iy - dir * ah2)}L${f2(ix)} ${f2(iy)}L${f2(ix + 1.1)} ${f2(iy - dir * ah2)}`, { stroke: OTV, lw: 0.55 }));
    } else {
      out.push(...arrow(ix, oy, iy, OTV, 0.6));
    }
  } else if (otvet && f === null && podpisi) {
    out.push(levo('∥', x + w - 8, oy - 3, 4.2, { zhirno: true, c: OTV }));
  }

  return out;
}

/* ---------- 1. Памятка с формулами ---------- */
const pamyatkaList = () => [
  ...pamyatka('Тонкая линза: памятка', [
    ['Формула тонкой линзы', [
      ['1/F = 1/d + 1/f'],
      'F – фокусное расстояние; d – расстояние от предмета до линзы; f – расстояние от линзы до изображения.',
    ]],
    ['Правило знаков', [
      'Собирающая линза: F > 0 и D > 0. Рассеивающая линза: F < 0 и D < 0.',
      'Действительное изображение (по другую сторону): f > 0. Мнимое изображение (с той же стороны): f < 0.',
      'Для действительного предмета всегда d > 0.',
    ]],
    ['Оптическая сила линзы', [
      ['D = 1/F  (в метрах, [D] = дптр)'],
      '1 дптр = 1/м. Если F = 25 см = 0,25 м, то D = 1 : 0,25 = +4 дптр.',
    ]],
    ['Линейное увеличение', [
      ['Г = |f| : d = H : h'],
      'h – высота предмета; H – высота изображения. Если Г > 1 – увеличенное; Г = 1 – в натуральную величину; Г < 1 – уменьшенное.',
    ]],
    ['Три удобных луча для построения', [
      '1) Параллельно главной оптической оси → после собирающей линзы проходит через фокус F (у рассеивающей продолжение идёт от ближнего фокуса).',
      '2) Через оптический центр O → не преломляется.',
      '3) Через ближний фокус F → после линзы идёт параллельно оси.',
    ]],
  ], { size: 4.8 }),
  ...linzaRis(12, 238, 88, 38, { F: 10, d: 30, f: 15, luchi: true, otvet: true }),
  T('Собирающая: d > 2F', 56, 282, 4.2, { c: '#444' }),
  ...linzaRis(110, 238, 88, 38, { F: -10, d: 22, f: -6.875, luchi: true, otvet: true }),
  T('Рассеивающая линза', 154, 282, 4.2, { c: '#444' }),
];

/* ---------- 2. Плакат пяти случаев (+ рассеивающая) ---------- */
const SLUCHAI_LIST = [
  ['1. d > 2F', { F: 10, d: 30, f: 15 }, 'Действительное, перевёрнутое, уменьшенное (фотоаппарат)'],
  ['2. d = 2F', { F: 10, d: 20, f: 20 }, 'Действительное, перевёрнутое, в натуральную величину'],
  ['3. F < d < 2F', { F: 10, d: 15, f: 30 }, 'Действительное, перевёрнутое, увеличенное (проектор)'],
  ['4. d = F', { F: 10, d: 10, f: null }, 'Изображения нет: преломлённые лучи параллельны'],
  ['5. d < F', { F: 10, d: 6, f: -15 }, 'Мнимое, прямое, увеличенное (лупа)'],
  ['6. Рассеивающая', { F: -10, d: 20, f: -6.67 }, 'Всегда мнимое, прямое, уменьшенное'],
];

const plakatList = () => [
  ...zagolovok('Изображения в тонкой линзе', 'все пять случаев для собирающей и рассеивающая линза'),
  ...SLUCHAI_LIST.flatMap(([zag, p, opis], i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 12 + col * 96;
    const y = 34 + row * 80;
    const a = abzac(opis, x, y + 61, 90, 4.2);
    return [
      levo(zag, x, y + 5, 4.8, { zhirno: true, c: OTV }),
      ...linzaRis(x, y + 8, 90, 48, { ...p, luchi: true, otvet: true }),
      ...a.chasti,
    ];
  }),
  T('Чёрная стрелка – предмет, розовая – изображение, пунктир – мнимые лучи.', 105, 281, 4.2, { c: '#444' }),
];

/* ---------- 3. Построй изображение (пустые чертежи по клеткам) ---------- */
const POSTROY_ZAD = [
  ['1. Собирающая: d > 2F', { F: 10, d: 30, f: 15 }, 'действ., перев., уменьш.'],
  ['2. Собирающая: d = 2F', { F: 10, d: 20, f: 20 }, 'действ., перев., равное'],
  ['3. Собирающая: F < d < 2F', { F: 10, d: 15, f: 30 }, 'действ., перев., увелич.'],
  ['4. Собирающая: d < F', { F: 10, d: 6, f: -15 }, 'мнимое, прямое, увелич.'],
  ['5. Рассеивающая линза', { F: -10, d: 22, f: -6.875 }, 'мнимое, прямое, уменьш.'],
  ['6. Собирающая: d = F', { F: 10, d: 10, f: null }, 'изображения нет (лучи ∥)'],
];

const postroyList = (o) => [
  ...zagolovok(o ? 'Построй изображение: ответы' : 'Построй изображение в линзе', o ? 'проверь ход лучей и положение стрелки' : 'проведи два луча, найди пересечение и запиши, какое оно'),
  ...POSTROY_ZAD.flatMap(([zag, p, otv], i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 12 + col * 96;
    const y = 34 + row * 80;
    return [
      levo(zag, x, y + 5, 4.6, { zhirno: true }),
      ...linzaRis(x, y + 8, 90, 48, { ...p, luchi: o, otvet: o, setka: true }),
      ...(o
        ? [levo(`Ответ: ${otv}`, x, y + 63, 4.2, { zhirno: true, c: OTV })]
        : [levo('Вид:', x, y + 63, 4.2), liniya(x + 11, y + 64, x + 90, y + 64, 0.25, SER)]),
    ];
  }),
  T('Не забудь: мнимые продолжения лучей рисуй пунктиром.', 105, 281, 4.2, { c: '#444' }),
];

/* ---------- 4. Задачи на формулу тонкой линзы ---------- */
const solveStr = (chto, a, b, ed = 'cm') => {
  const r = reshitLinzu(chto, chislo(String(a)), chislo(String(b)), ed);
  return `${chto} ${ravno(r.glavnyy)} ${r.edN}; ${r.opis.kratko}`;
};

const ZAD_FORMULA = [
  ['Собирающая линза имеет F = 10 см. Коля поставил свечу в 30 см от линзы. Найди f и опиши изображение.', solveStr('f', 10, 30)],
  ['F = 12 см, предмет стоит на расстоянии d = 24 см. Где получится изображение?', solveStr('f', 12, 24)],
  ['Фокусное расстояние собирающей линзы 10 см, предмет стоит на d = 15 см. Найди f.', solveStr('f', 10, 15)],
  ['Оля держит лупу (F = 10 см) в 5 см от буквы. Найди f (со знаком) и опиши изображение.', solveStr('f', 10, 5)],
  ['Рассеивающая линза имеет F = −15 см. Предмет стоит в 30 см. Найди f.', solveStr('f', -15, 30)],
  ['Предмет стоит в 20 см от линзы и даёт действительное изображение в 20 см с другой стороны. Найди F.', solveStr('F', 20, 20)],
  ['Света получила действительное изображение на f = 60 см, когда предмет стоял на d = 30 см. Найди F.', solveStr('F', 30, 60)],
  ['Собирающая линза (F = 20 см) даёт действительное изображение на f = 30 см. Найди расстояние d.', solveStr('d', 20, 30)],
];

/* ---------- 5. Оптическая сила и увеличение (таблица) ---------- */
const SILA_ROWS = [
  ['cm', '25', '0,25 м', '+4 дптр', 'собирающая'],
  ['cm', '20', '0,2 м', '+5 дптр', 'собирающая'],
  ['cm', '50', '0,5 м', '+2 дптр', 'собирающая'],
  ['cm', '−50', '−0,5 м', '−2 дптр', 'рассеивающая'],
  ['cm', '−25', '−0,25 м', '−4 дптр', 'рассеивающая'],
  ['mm', '50', '0,05 м', '+20 дптр', 'собирающая'],
  ['m', '0,4', '0,4 м', '+2,5 дптр', 'собирающая'],
  ['cm', '−10', '−0,1 м', '−10 дптр', 'рассеивающая'],
  ['cm', '12,5', '0,125 м', '+8 дптр', 'собирающая'],
  ['m', '−0,2', '−0,2 м', '−5 дптр', 'рассеивающая'],
];

const silaTab = (o) => {
  const edN = { cm: 'см', m: 'м', mm: 'мм' };
  const t = tablica(12, 42, [14, 34, 38, 42, 58], 19, [
    ['№', 'F', 'F в метрах', 'Сила D', 'Тип линзы'],
    ...SILA_ROWS.map(([ed, F, Fm, D, vid], i) => [
      i + 1,
      `${F.replace('-', '−')} ${edN[ed]}`,
      o ? Fm.replace('-', '−') : '',
      o ? D.replace('-', '−') : '',
      o ? vid : '',
    ]),
  ], { shapka: 11, levyy: [4], size: 4.8, cveta: (_, j) => (o && j >= 2 ? OTV : null) });
  return [
    ...zagolovok(o ? 'Оптическая сила: ответы' : 'Оптическая сила линзы: заполни таблицу', 'D = 1/F (в метрах); 1 дптр = 1/м'),
    ...t.chasti,
    levo('Помни: перед расчётом переведи фокусное расстояние F в метры.', 12, t.niz + 10, 4.4),
    levo(`Дополнительно: d = 20 см, f = 60 см. Увеличение Г = ${o ? '60 : 20 = 3' : '____________'}`, 12, t.niz + 19, 4.4, { c: o ? OTV : '#444' }),
    levo(`Предмет высотой h = 3 см, Г = 3. Высота изображения H = ${o ? '3 · 3 = 9 см' : '____________'}`, 12, t.niz + 28, 4.4, { c: o ? OTV : '#444' }),
  ];
};

/* ---------- 6. Определи изображение ---------- */
const OPR_ROWS = [
  ['Собирающая, d > 2F', 'действительное', 'перевёрнутое', 'уменьшенное'],
  ['Собирающая, d = 2F', 'действительное', 'перевёрнутое', 'равное'],
  ['Собирающая, F < d < 2F', 'действительное', 'перевёрнутое', 'увеличенное'],
  ['Собирающая, d = F', 'нет', 'лучи ∥', 'нет'],
  ['Собирающая, d < F', 'мнимое', 'прямое', 'увеличенное'],
  ['Рассеивающая', 'мнимое', 'прямое', 'уменьшенное'],
  ['Фотоаппарат', 'действительное', 'перевёрнутое', 'уменьшенное'],
  ['Лупа (d < F)', 'мнимое', 'прямое', 'увеличенное'],
  ['Проектор', 'действительное', 'перевёрнутое', 'увеличенное'],
  ['Глаз (сетчатка)', 'действительное', 'перевёрнутое', 'уменьшенное'],
];

const opredeliTab = (o) => {
  const t = tablica(12, 42, [58, 42, 44, 42], 19, [
    ['Случай', 'Действ. / мнимое', 'Прямое / перев.', 'Размер'],
    ...OPR_ROWS.map(([s, a, b, c]) => [s, o ? a : '', o ? b : '', o ? c : '']),
  ], { shapka: 11, levyy: [0], size: 4.5, cveta: (_, j) => (o && j > 0 ? OTV : null) });
  return [
    ...zagolovok(o ? 'Определи изображение: ответы' : 'Определи, каким будет изображение', 'впиши в пустые клетки характеристики изображения'),
    ...t.chasti,
    levo('Подсказка: на экране можно получить только действительное изображение.', 12, t.niz + 10, 4.3),
    levo('В одной строке изображения нет совсем. Найди её и поставь прочерки.', 12, t.niz + 19, 4.4),
  ];
};

const linza = nabor('tonkaya-linza', [
  { id: 'pamyatka', n: 'Памятка: формула тонкой линзы и знаки', alt: 'формула тонкой линзы, оптическая сила, увеличение, три луча', t: 'Памятка с формулами', listy: listy(pamyatkaList) },
  { id: 'plakat', n: 'Плакат: пять случаев собирающей и рассеивающая линза', alt: 'шесть чертежей хода лучей в тонкой линзе с подписями', t: 'Плакат шести случаев', listy: listy(plakatList) },
  { id: 'postroy', n: 'Построй изображение в линзе по клеткам', alt: 'пустые сетки с линзой и предметом для построения лучей и ответы', t: 'Построение по клеткам, с ответами', listy: dva(postroyList) },
  { id: 'zadachi', n: 'Задачи на формулу тонкой линзы', alt: 'восемь задач на нахождение F, d и f с подробными ответами', t: 'Задачи на формулу, с ответами', listy: dva((o) => [...zadaniya('Задачи на формулу тонкой линзы', 'запиши условие, переведи в одни единицы и не забудь про знаки', ZAD_FORMULA, { otvety: o, strok: 2 }), ...(o ? [pole(12, 214, 186, 56, '#fff3c9', 0.35), levo('Проверь себя по знакам:', 18, 226, 5, { zhirno: true, c: OTV }), levo('1) Собирающая линза: F > 0, D > 0; рассеивающая: F < 0, D < 0.', 18, 237, 4.4), levo('2) Действительное изображение: f > 0; мнимое изображение: f < 0.', 18, 246, 4.4), levo('3) Увеличение всегда по модулю: Г = |f| : d = H : h.', 18, 255, 4.4), levo('4) Оптическая сила D = 1/F считается строго в метрах (1 дптр = 1/м).', 18, 264, 4.4)] : [])]) },
  { id: 'sila-uv', n: 'Оптическая сила линзы и увеличение: таблица', alt: 'десять строк с фокусным расстоянием в см, мм и м, найти D и тип линзы', t: 'Сила D и увеличение Г, с ответами', listy: dva(silaTab) },
  { id: 'opredeli', n: 'Определи изображение в линзе', alt: 'таблица десяти случаев: действительное или мнимое, прямое или перевёрнутое, размер', t: 'Таблица случаев с ответами', listy: dva(opredeliTab) },
], [1, 2, 0, '#2a5db0'], ['Тонкая линза', 'формула, лучи и увеличение',
  `<line x1="16" y1="50" x2="104" y2="50" stroke="#777" stroke-width="1" stroke-dasharray="3 2"/>` +
  `<line x1="60" y1="16" x2="60" y2="74" stroke="#222" stroke-width="2"/>` +
  `<path d="M55 21L60 16L65 21M55 69L60 74L65 69" fill="none" stroke="#222" stroke-width="1.8"/>` +
  `<line x1="26" y1="50" x2="26" y2="33" stroke="#222" stroke-width="2"/>` +
  `<line x1="26" y1="33" x2="60" y2="33" stroke="#2a5db0" stroke-width="1.4"/>` +
  `<line x1="60" y1="33" x2="94" y2="67" stroke="#2a5db0" stroke-width="1.4"/>` +
  `<line x1="26" y1="33" x2="94" y2="67" stroke="#1d7a37" stroke-width="1.4"/>` +
  `<line x1="94" y1="50" x2="94" y2="67" stroke="#b30062" stroke-width="2"/>` +
  `${text('1/F = 1/d + 1/f', 60, 81, 8.2, 'b')}`]);

export const NABORY = { linza };
