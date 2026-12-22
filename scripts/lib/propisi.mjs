// Прописи: строчные печатные буквы, порядок линий с номерами и стрелками, строчки, «найди букву».
// Заглавные буквы и цифры одной линией — site/js/propisi-bukvy.js.
import { GLYPHS } from '../../site/js/propisi-bukvy.js';
import { text } from './listy.mjs';

export const LEFT = 15;
export const WIDTH = 180;
const GAP = 24;
const n2 = (v) => Math.round(v * 100) / 100;

/* ---------- строчные буквы: высота заглавной 100, строчной — 68, сидят на той же линии ---------- */
const shrink = (d) => d.replace(/([MLHVC])([^MLHVC]*)/g, (_, c, s) => `${c}${s.trim().split(/\s+/).map((v, i) => n2(c === 'H' || (c !== 'V' && i % 2 === 0) ? v * 0.68 : v * 0.68 + 32)).join(' ')} `).trim();
const E = 'M2 64 H52 C52 44 42 32 27 32 C11 32 0 46 0 66 C0 87 12 100 29 100 C39 100 46 96 51 89';
const OWN = {
  а: [48, 'M48 46 C44 37 36 32 26 32 C10 32 0 46 0 66 C0 86 10 100 26 100 C36 100 44 95 48 86 M48 32 V100'],
  б: [54, 'M50 2 C42 10 30 8 18 14 C4 21 0 40 0 64 C0 88 10 100 27 100 C44 100 54 86 54 68 C54 50 44 38 28 38 C14 38 4 46 1 58'],
  е: [52, E],
  ё: [52, `${E} M16 10 V16 M38 10 V16`],
  р: [52, 'M0 32 V132 M0 46 C5 37 14 32 26 32 C42 32 52 46 52 66 C52 86 42 100 26 100 C14 100 5 95 0 86'],
  у: [52, 'M0 32 L27 94 M52 32 L24 106 C19 122 12 131 0 131'],
  ф: [84, 'M42 2 V132 M42 42 C36 35 30 32 23 32 C9 32 0 46 0 66 C0 86 9 100 23 100 C30 100 36 97 42 90 M42 42 C48 35 54 32 61 32 C75 32 84 46 84 66 C84 86 75 100 61 100 C54 100 48 97 42 90'],
};
export const LETTERS = { ...GLYPHS, ...Object.fromEntries([...'абвгдеёжзийклмнопрстуфхцчшщъыьэюя'].map((c) => [c, OWN[c] ?? [n2(GLYPHS[c.toUpperCase()][0] * 0.68), shrink(GLYPHS[c.toUpperCase()][1])]])) };

/** На большой дорожке точки и птичка выше, иначе толстая полоса склеивает их с буквой. */
const BIG = { Ё: [50, 'M0 0 V100 M0 0 H50 M0 48 H42 M0 100 H50 M13 -27 V-24 M37 -27 V-24'], Й: [62, 'M0 0 V100 L62 0 V100 M9 -32 C18 -19 44 -19 53 -32'] };

/* ---------- линии буквы по точкам ---------- */
/** Путь → линии: у каждой точки по порядку письма. */
export function strokes(d) {
  const out = [];
  let [x, y] = [0, 0];
  let cur;
  const line = (nx, ny) => {
    const n = Math.max(2, Math.ceil(Math.hypot(nx - x, ny - y) / 2));
    for (let i = 1; i <= n; i++) cur.push([x + ((nx - x) * i) / n, y + ((ny - y) * i) / n]);
    [x, y] = [nx, ny];
  };
  for (const [, c, s] of d.matchAll(/([MLHVC])([^MLHVC]*)/g)) {
    const a = s.trim().split(/\s+/).map(Number);
    if (c === 'M') { [x, y] = a; cur = [[x, y]]; out.push(cur); }
    else if (c === 'L') line(a[0], a[1]);
    else if (c === 'H') line(a[0], y);
    else if (c === 'V') line(x, a[0]);
    else {
      const [x0, y0] = [x, y];
      for (let i = 1; i <= 24; i++) {
        const t = i / 24;
        const u = 1 - t;
        cur.push([0, 1].map((k) => u ** 3 * [x0, y0][k] + 3 * u * u * t * a[k] + 3 * u * t * t * a[2 + k] + t ** 3 * a[4 + k]));
      }
      [x, y] = [a[4], a[5]];
    }
  }
  return out;
}
export const lengthOf = (p) => p.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
/** Точка на линии через s от начала и направление в ней. */
export function pointAt(p, s) {
  for (let i = 1; ; i++) {
    const [dx, dy] = [p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]];
    const l = Math.hypot(dx, dy);
    if (s <= l || i === p.length - 1) {
      const k = l ? Math.min(1, s / l) : 0;
      return { x: p[i - 1][0] + dx * k, y: p[i - 1][1] + dy * k, a: (Math.atan2(dy, dx) * 180) / Math.PI };
    }
    s -= l;
  }
}

/** Где линия резко поворачивает: расстояния от начала. */
function corners(p) {
  const out = [];
  let s = 0;
  for (let i = 1; i < p.length - 1; i++) {
    const [ax, ay] = [p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]];
    const [bx, by] = [p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]];
    s += Math.hypot(ax, ay);
    if (ax * bx + ay * by < Math.hypot(ax, ay) * Math.hypot(bx, by) * 0.75) out.push(s);
  }
  return out;
}

/** Где на дорожке стоят номера и стрелки: номер в начале линии; начала совпали — следующий сдвигается вдоль своей линии. */
export function plan(word, x, y, h) {
  const k = h / 100;
  let dx = 0;
  const all = [...word].flatMap((ch) => {
    const [w, d] = BIG[ch] ?? LETTERS[ch];
    const own = strokes(d).map((p) => p.map(([a, b]) => [x + dx + a * k, y + b * k]));
    dx += (w + GAP) * k;
    return own;
  });
  const long = all.filter((p) => lengthOf(p) > 9);
  const near = (list, a, r) => list.some((b) => Math.hypot(a.x - b.x, a.y - b.y) < r);
  const marks = [];
  const starts = new Map();
  for (const p of all) {
    let s = long.includes(p) ? 0 : lengthOf(p) / 2; // у точки над Ё номер посередине
    let m = pointAt(p, s);
    while (near(marks, m, 7.6) && s < lengthOf(p) * 0.7) m = pointAt(p, (s += 0.5));
    marks.push({ ...m, s });
    starts.set(p, s);
  }
  const arrows = [];
  for (const p of long) {
    const own = [];
    for (let s = starts.get(p) + 7; s < lengthOf(p) - 2.5; s += 0.5) {
      const a = pointAt(p, s);
      if (near(marks, a, 6.4) || near(own, a, 16) || near(arrows, a, 6)) continue;
      own.push({ ...a, s });
    }
    // После каждого поворота нужна своя стрелка: ножка у Д, хвостик у Ц и Щ
    const bends = [0, ...corners(p), lengthOf(p)];
    bends.slice(1).forEach((to, i) => {
      const from = bends[i];
      if (to - from < 5 || to < starts.get(p) || own.some((a) => a.s > from && a.s < to)) return;
      const a = pointAt(p, from + (to - from) * 0.62);
      if (!near(marks, a, 5) && !near(arrows, a, 4.5) && !near(own, a, 4.5)) own.push(a);
    });
    arrows.push(...own);
  }
  return { long, short: all.filter((p) => lengthOf(p) <= 9), marks, arrows };
}

const path = (p) => `M${p.map(([a, b]) => `${n2(a)} ${n2(b)}`).join('L')}`;
const pen = (list, w, color, extra = '') => (list.length ? `<path d="${list.map(path).join('')}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${extra}/>` : '');
/** Стрелка «веди сюда», a — поворот в градусах. */
export const arrow = ({ x, y, a }) => `<path transform="translate(${n2(x)} ${n2(y)}) rotate(${n2(a)})" d="M-1.5 -2.2L1 0L-1.5 2.2" fill="none" stroke="#222" stroke-width=".9" stroke-linecap="round" stroke-linejoin="round"/>`;
/** Буква-дорожка: по ней ведут пальцем, потом карандашом. Номер — с какой линии начать, стрелки — куда вести. */
export function track(word, x, y, h, band = 11) {
  const { long, short, marks, arrows } = plan(word, x, y, h);
  const over = (p) => p.every((q) => q[1] < y - 1); // птичка над Й — тонкой полосой
  const [thick, thin] = [long.filter((p) => !over(p)), [...short, ...long.filter(over)]];
  return pen(thick, band + 1, '#555') + pen(thin, 7.5, '#555') + pen(thick, band, '#f0f0f0') + pen(thin, 6.5, '#f0f0f0') +
    pen(long, 0.8, '#777', ' stroke-dasharray="2.2 2.6"') +
    arrows.map(arrow).join('') +
    marks.map((m, i) => `<circle cx="${n2(m.x)}" cy="${n2(m.y)}" r="${marks.length > 1 ? 3.2 : 2.6}" fill="#222"/>${marks.length > 1 ? text(i + 1, n2(m.x), n2(m.y + 1.6), 4.6, 'b', ' style="fill:#fff"') : ''}`).join('');
}

/* ---------- строчки ---------- */
export const widthOf = (word) => [...word].reduce((s, ch) => s + LETTERS[ch][0] + GAP, -GAP);
/** Слово одной линией: по пунктиру или сплошное. */
export function write(word, x, y, h, dash = true, weight = dash ? 0.7 : 1.6) {
  let dx = 0;
  const [on, off] = h < 7 ? [55, 95] : h < 12 ? [80, 125] : [160, 200]; // мелкой цифре — мелкий пунктир, иначе она рассыпается
  return [...word].map((ch) => {
    const [w, d] = LETTERS[ch];
    const at = n2(x + (dx * h) / 100);
    dx += w + GAP;
    return d ? `<path transform="translate(${at} ${n2(y)}) scale(${h / 100})" d="${d}" fill="none" stroke="${dash ? '#777' : '#222'}" stroke-width="${n2((weight * 100) / h)}" stroke-linecap="round" stroke-linejoin="round"${dash ? ` stroke-dasharray="${n2(on / h)} ${n2(off / h)}"` : ''}/>` : '';
  }).join('');
}
export const line = (y, x = LEFT, w = WIDTH, extra = '') => `<path d="M${x} ${n2(y)}h${w}" stroke="#8fb8d6" stroke-width=".35" fill="none"${extra}/>`;
export const guides = (y, h, x = LEFT, w = WIDTH) => line(y, x, w) + line(y + h, x, w);
/** Строчка: сколько букв обвести, дальше точки «начни отсюда» и место писать самому. small — строчная буква. */
export function row(word, y, h, dashed = 99, { x = LEFT, w = WIDTH, small = false } = {}) {
  const own = (widthOf(word) * h) / 100;
  const n = Math.max(1, Math.floor((w - 4 - own) / Math.max(own + 7, h * 0.85)) + 1);
  const step = n > 1 ? (w - 4 - own) / (n - 1) : 0;
  const [first] = strokes(LETTERS[word[0]][1]);
  return (small ? line(y, x, w, ' stroke-dasharray="1 1.4"') + guides(y + h * 0.32, h * 0.68, x, w) : guides(y, h, x, w)) +
    Array.from({ length: n }, (_, i) => {
      const at = x + 2 + i * step;
      return i < dashed ? write(word, at, y, h) : `<circle cx="${n2(at + (first[0][0] * h) / 100)}" cy="${n2(y + (first[0][1] * h) / 100)}" r=".9" fill="#777"/>`;
    }).join('');
}

/* ---------- найди и обведи ---------- */
/** Похожие буквы: среди них и ищем, иначе слишком просто. */
export const POHOZHI = { А: 'ЛДЯ', Б: 'ВЬЪ', В: 'БЗР', Г: 'ТПЕ', Д: 'ЛАЦ', Е: 'ЁЗГ', Ё: 'ЕЭГ', Ж: 'ХКМ', З: 'ВЭЕ', И: 'НЙП', Й: 'ИНЦ', К: 'ЖХН', Л: 'ПДМ', М: 'ЛНИ', Н: 'ИПК', О: 'СЮЭ', П: 'НЛТ', Р: 'ВЬЯ', С: 'ОЭЕ', Т: 'ГПЧ', У: 'ХЧИ', Ф: 'ОРЮ', Х: 'ЖКУ', Ц: 'ЩШИ', Ч: 'УНЦ', Ш: 'ЩЦМ', Щ: 'ШЦМ', Ъ: 'ЬЫБ', Ы: 'ЬЪИ', Ь: 'ЪЫБ', Э: 'ЗСЕ', Ю: 'ОНФ', Я: 'РАВ', 0: '689', 1: '479', 2: '357', 3: '582', 4: '179', 5: '236', 6: '985', 7: '142', 8: '360', 9: '680' };
/** Сетка знаков вразброс: каждый третий — нужный, в ряду их от двух до четырёх. */
export function poisk(targets, others, rnd, { y, rows, cols, step, size }) {
  const cell = WIDTH / cols;
  return Array.from({ length: rows }, (_, r) => {
    const count = 2 + Math.floor(rnd() * (cols > 7 ? 3 : 2));
    const places = Array.from({ length: cols }, (_, i) => i).sort((a, b) => ((a * 7 + 3) % cols) - ((b * 7 + 3) % cols)); // стартовый порядок постоянный
    for (let i = places.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [places[i], places[j]] = [places[j], places[i]]; }
    const own = new Set(places.slice(0, count));
    return Array.from({ length: cols }, (_, i) => {
      const list = own.has(i) ? targets : others;
      const t = list[Math.floor(rnd() * list.length)];
      return text(t, n2(LEFT + (i + 0.5) * cell + (rnd() - 0.5) * 3), n2(y + r * step + (rnd() - 0.5) * 4), n2(size * (0.85 + rnd() * 0.3)), 'b');
    }).join('');
  }).join('');
}
