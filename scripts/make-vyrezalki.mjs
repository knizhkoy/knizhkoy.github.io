// Шаблоны для вырезания — site/shablony/vyrezalki/. Запуск: node scripts/make-vyrezalki.mjs [имя] (нужен Edge).
import { existsSync, readFileSync } from 'node:fs';
import { P, L, pic, text, sheet, publish, fillCards } from './lib/listy.mjs';

const left = ' style="text-anchor:start"';
const CUT = 'fill="#cfcfcf" stroke="#222" stroke-width=".4" stroke-linejoin="round"';

// ——— Снежинки: клин 30° (квадрат сложен в 12 слоёв). Прорези заданы в клине: [доля радиуса, доля ширины клина 0–1].
const R = 100;
const A = Math.PI / 6;
/** Точка клина: r — доля радиуса, t — 0 у левого сгиба, 1 у правого. Клин стоит вершиной вниз. */
const at = (r, t) => {
  const a = -Math.PI / 2 + (t - 0.5) * A;
  return [r * R * Math.cos(a), r * R * Math.sin(a)];
};
const path = (pts) => `M${pts.map(([r, t]) => at(r, t).map((v) => v.toFixed(2)).join(' ')).join('L')}Z`;
// У каждой снежинки: rim — верхний край (что остаётся), cuts — прорези. Между прорезями остаётся не меньше 6% радиуса.
const FLAKES = [
  { rim: [[0.8, 0], [0.98, 0.5], [0.8, 1]], cuts: [[[0.2, 0], [0.27, 0.45], [0.34, 0]], [[0.44, 0], [0.53, 0.55], [0.62, 0]], [[0.32, 1], [0.42, 0.5], [0.5, 1]], [[0.62, 1], [0.7, 0.45], [0.76, 1]]] },
  { rim: [[0.7, 0], [0.82, 0.3], [0.98, 1]], cuts: [[[0.18, 1], [0.26, 0.4], [0.3, 1]], [[0.28, 0], [0.4, 0.5], [0.44, 0]], [[0.42, 1], [0.54, 0.42], [0.58, 1]], [[0.54, 0], [0.62, 0.45], [0.64, 0]], [[0.7, 1], [0.8, 0.6], [0.84, 1]]] },
  { rim: [[0.98, 0], [0.8, 0.5], [0.9, 1]], cuts: [[[0.2, 0], [0.32, 0.6], [0.4, 0]], [[0.5, 0], [0.56, 0.5], [0.66, 0.5], [0.6, 0]], [[0.74, 0], [0.8, 0.28], [0.88, 0]], [[0.4, 1], [0.48, 0.62], [0.56, 1]], [[0.66, 1], [0.72, 0.7], [0.8, 1]]] },
  { rim: [[0.86, 0], [0.96, 0.25], [0.86, 0.5], [0.96, 0.75], [0.86, 1]], cuts: [[[0.22, 1], [0.34, 0.35], [0.42, 1]], [[0.3, 0], [0.46, 0.36], [0.56, 0]], [[0.52, 1], [0.58, 0.45], [0.68, 0.45], [0.74, 1]], [[0.66, 0], [0.74, 0.28], [0.78, 0]]] },
  { rim: [[0.98, 0], [0.92, 0.18], [0.76, 0.3], [0.7, 0.6], [0.62, 1]], cuts: [[[0.18, 0], [0.24, 0.5], [0.3, 0]], [[0.38, 0], [0.44, 0.5], [0.5, 0]], [[0.58, 0], [0.62, 0.34], [0.68, 0]], [[0.3, 1], [0.38, 0.62], [0.44, 1]]] },
  { rim: [[0.9, 0], [0.9, 0.35], [0.98, 0.5], [0.9, 0.65], [0.9, 1]], cuts: [[[0.2, 0], [0.3, 0.5], [0.24, 0]], [[0.34, 0], [0.4, 0.4], [0.5, 0.4], [0.56, 0]], [[0.3, 1], [0.36, 0.7], [0.46, 1]], [[0.56, 1], [0.6, 0.5], [0.7, 0.5], [0.74, 1]], [[0.66, 0], [0.74, 0.32], [0.82, 0]]] },
  { rim: [[0.74, 0], [0.98, 0.15], [0.84, 0.5], [0.94, 0.8], [0.78, 1]], cuts: [[[0.2, 1], [0.3, 0.45], [0.4, 1]], [[0.24, 0], [0.34, 0.3], [0.44, 0]], [[0.5, 1], [0.58, 0.5], [0.68, 1]], [[0.52, 0], [0.6, 0.35], [0.66, 0]]] },
  { rim: [[0.92, 0], [0.82, 0.25], [0.98, 0.5], [0.82, 0.75], [0.92, 1]], cuts: [[[0.16, 0], [0.22, 0.4], [0.26, 0]], [[0.34, 0], [0.44, 0.6], [0.48, 0]], [[0.56, 0], [0.66, 0.5], [0.72, 0]], [[0.28, 1], [0.34, 0.6], [0.4, 1]], [[0.52, 1], [0.58, 0.7], [0.64, 1]], [[0.74, 1], [0.78, 0.82], [0.84, 1]]] },
];
/** Развёрнутая снежинка: 12 клиньев, соседние — зеркально. Половинки прорезей у общего сгиба сходятся в одну дырочку. */
const open = ({ rim, cuts }, x, y, size, look = 'fill="#5aa7d6"') => {
  const p = (k, [r, t]) => {
    const a = k * A + (k % 2 ? 1 - t : t) * A - Math.PI / 2;
    return `${(Math.cos(a) * r * 100).toFixed(2)} ${(Math.sin(a) * r * 100).toFixed(2)}`;
  };
  const edge = [];
  for (let k = 0; k < 12; k++) edge.push(...(k % 2 ? [...rim].reverse() : rim).slice(0, -1).map((q) => p(k, q)));
  let d = `M${edge.join('L')}Z`;
  for (const c of cuts) {
    // Сгиб t = 0 — между клиньями 11|0, 1|2, 3|4…; сгиб t = 1 — между 0|1, 2|3…
    for (let k = c[0][1] ? 0 : 1; k < 12; k += 2) d += `M${[...c.map((q) => p(k, q)), ...c.slice(1, -1).reverse().map((q) => p((k + 1) % 12, q))].join('L')}Z`;
  }
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="-100 -100 200 200"><path d="${d}" fill-rule="evenodd" ${look}/></svg>`;
};
/** Клин-трафарет: белое остаётся, серое вырезаем. */
const wedge = (f, x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0 L${at(1, 0).map((v) => v.toFixed(2)).join(' ')} A${R} ${R} 0 0 1 ${at(1, 1).map((v) => v.toFixed(2)).join(' ')} Z" ${CUT}/><path d="M0 0 L${f.rim.map(([r, t]) => at(r, t).map((v) => v.toFixed(2)).join(' ')).join('L')}Z" fill="#fff" stroke="#222" stroke-width=".4" stroke-linejoin="round"/>${f.cuts.map((c) => `<path d="${path(c)}" ${CUT}/>`).join('')}</g>`;
const foldStep = (x, n, shape, t) => `<g transform="translate(${x} 46)">${shape}<text x="0" y="31" class="b" font-size="4.4">${n}</text>${t.map((l, i) => text(l, 0, 37 + i * 4.6, 3.8, 'r')).join('')}</g>`;
const sq = (d, extra = '') => `<path d="${d}" fill="#eaf4fb" stroke="#222" stroke-width=".6" stroke-linejoin="round"/>${extra}`;
const dash = (d) => `<path d="${d}" fill="none" stroke="#1b5d8c" stroke-width=".5" stroke-dasharray="1.6 1.2"/>`;
const howto = sheet(P, text('Как вырезать снежинку', 105, 24, 11) +
  foldStep(30, 1, sq('M-16 -16 H16 V16 H-16 Z', dash('M-16 16 L16 -16')), ['Квадрат 20 × 20 см', 'сложите по линии']) +
  foldStep(80, 2, sq('M-18 10 H18 L0 -8 Z', dash('M0 -8 V10')), ['Ещё раз пополам', 'по линии']) +
  foldStep(130, 3, sq('M-10 12 L-10 -10 L12 12 Z', dash('M-10 12 L-2.5 -2.5 M-10 12 L4.8 4')), ['Прямой угол сложите', 'втрое, как веер']) +
  foldStep(180, 4, sq('M0 14 L-5 -16 L5 -12 Z'), ['Узкий клин, 12 слоёв.', 'Кончик не срезайте']) +
  ['Бумагу берите тонкую. Трафарет вырежьте, приложите к клину углом к углу и обведите.', 'Вырежьте всё серое: верхний край и прорези по бокам.', 'Осторожно разверните и расправьте под тяжёлой книгой.'].map((t, i) => text(`${i + 5}. ${t}`, 16, 100 + i * 8, 4.4, 'r', left)).join('') +
  text('Что получится', 105, 138, 8) + FLAKES.map((f, i) => open(f, 12 + (i % 4) * 48, 146 + Math.floor(i / 4) * 62, 44) + text(`№ ${i + 1}`, 34 + (i % 4) * 48, 196 + Math.floor(i / 4) * 62, 4.6)).join(''));
const flakes = [howto, ...[0, 1].map((p) => sheet(P, text('Трафареты снежинок: серое вырезать', 105, 17, 7) + FLAKES.slice(p * 4, p * 4 + 4).map((f, i) => {
  const [x, y] = [55 + (i % 2) * 100, 142 + Math.floor(i / 2) * 128];
  return wedge(f, x, y, 1) + text(`№ ${p * 4 + i + 1}`, x - 32, y - 8, 7) + open(f, x + 12, y - 32, 32);
}).join('')))];
// Простые снежинки: вырезать по контуру, складывать не надо
const ready = [0, 4].map((s) => sheet(P, FLAKES.slice(s, s + 4).map((f, i) => open(f, 8 + (i % 2) * 98, 42 + Math.floor(i / 2) * 112, 96, 'fill="#fff" stroke="#222" stroke-width="1" stroke-linejoin="round"')).join('') + text('Вырезать по контуру', 105, 24, 8)));

// ——— Кубик и коробочки
const fold = (d) => `<path class="cut" d="${d}" style="stroke:#555;stroke-width:.4"/>`;
const solid = (d, fill = '#fff') => `<path d="${d}" fill="${fill}" stroke="#222" stroke-width=".6" stroke-linejoin="round"/>`;
const hint = (t, y = 286) => text(t, 14, y, 4, 's', left);
const DOTS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
function cube(face) {
  // Крест: ряд из четырёх граней столбиком, по бокам второй — ещё две. Противоположные грани в сумме дают семь.
  const a = 56;
  const [x, y] = [77, 16];
  const tab = 9;
  const F = [[x, y, 1], [x, y + a, 2], [x - a, y + a, 3], [x + a, y + a, 4], [x, y + 2 * a, 6], [x, y + 3 * a, 5]];
  const h = (px, py, up) => solid(`M${px} ${py} l5 ${up * tab} h${a - 10} l5 ${-up * tab} Z`, '#f1f1f1');
  const v = (px, py, side) => solid(`M${px} ${py} l${side * tab} 5 v${a - 10} l${-side * tab} 5 Z`, '#f1f1f1');
  return sheet(P, h(x, y, -1) + [0, 2, 3].map((r) => v(x, y + a * r, -1) + v(x + a, y + a * r, 1)).join('') +
    F.map(([fx, fy, n]) => solid(`M${fx} ${fy} h${a} v${a} h${-a} Z`) + face(fx, fy, a, n)).join('') + fold(`M${x} ${y + a} h${a} M${x} ${y + 2 * a} h${a} M${x} ${y + 3 * a} h${a} M${x} ${y + a} v${a} M${x + a} ${y + a} v${a}`) +
    hint('Вырезать по краю, согнуть по линиям, намазать клеем серые клапаны.', 270) + hint('Бумага плотная, 120–160 г/м², или обычный лист, наклеенный на картон.', 277), true);
}
const dice = cube((x, y, a, n) => DOTS[n].map(([i, j]) => `<circle cx="${x + a / 2 + i * 15}" cy="${y + a / 2 + j * 15}" r="5.2" fill="#222"/>`).join(''));
const FACES = ['', 'koshka', 'sobaka', 'krolik', 'korova', 'kurica', 'svinya'];
const toys = cube((x, y, a, n) => pic(FACES[n], x + 7, y + 7, a - 14));
/** Коробочка с крышкой: квадратный лоток, стенки загибаются, уголки клеятся. */
function tray(s, h, tone, art, cx, cy) {
  const [x, y] = [cx - s / 2, cy - s / 2];
  const out = s + 2 * h;
  const corners = [[x - h, y - h, 1, 1], [x + s + h, y - h, -1, 1], [x - h, y + s + h, 1, -1], [x + s + h, y + s + h, -1, -1]];
  return solid(`M${x - h} ${y - h} h${out} v${out} h${-out} Z`, tone) + corners.map(([px, py, i, j]) => `<path d="M${px} ${py} h${i * h} v${j * h} h${-i * h} Z" fill="#f1f1f1" stroke="none"/>` + solid(`M${px + i * h} ${py} v${j * h}`)).join('') +
    fold(`M${x} ${y - h} V${y + s + h} M${x + s} ${y - h} V${y + s + h} M${x - h} ${y} H${x + s + h} M${x - h} ${y + s} H${x + s + h}`) + corners.map(([px, py, i, j]) => solid(`M${px + i * h} ${py} v${j * h}`)).join('') + (art ? pic(art, x + s * 0.16, y + s * 0.16, s * 0.68) : '');
}
const box = [
  sheet(P, text('Крышка', 105, 22, 8) + tray(104, 30, '#ffe3ea', 'podarok', 105, 128) + hint('Вырезать по краю. Надрезать у серых уголков по сплошным линиям, согнуть по пунктиру,', 236) + hint('серые уголки приклеить изнутри к соседним стенкам.', 243)),
  sheet(P, text('Коробочка', 105, 22, 8) + tray(101, 40, '#fff', '', 105, 130) + hint('Собирается так же. Крышка на три миллиметра шире, поэтому надевается сверху.', 242) + hint('Лучше всего печатать на плотной бумаге, 120–160 г/м².', 249)),
];
// ——— Закладки
const marks = (list, mode) => sheet(L, list.map((a, i) => {
  const x = 10 + i * 56;
  return `<rect x="${x}" y="14" width="50" height="178" rx="5" fill="${mode === 'color' ? ['#cfe6f7', '#dff3d8', '#fff1b8', '#fde3ec', '#e4ddd3'][i] : '#fff'}" stroke="#222" stroke-width=".6"/><circle cx="${x + 25}" cy="23" r="2.4" fill="#fff" stroke="#222" stroke-width=".5"/>` + pic(a, x + 5, 34, 40, mode) + [0, 1, 2, 3, 4].map((k) => `<path class="rule" d="M${x + 8} ${102 + k * 14} H${x + 42}"/>`).join('') + text('Эту книгу читает', x + 25, 90, 4.6, 'r') + text('книжкой.рф', x + 25, 187, 2.8, 's');
}).join(''), false);
// ——— Бумажные сквиши: перёд и спинка, между ними вата или обрезки салфеток
const face = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="-9" cy="0" r="3.4" fill="#222"/><circle cx="9" cy="0" r="3.4" fill="#222"/><circle cx="-8" cy="-1.2" r="1.1" fill="#fff"/><circle cx="10" cy="-1.2" r="1.1" fill="#fff"/><path d="M-4 4 Q0 9 4 4" fill="none" stroke="#222" stroke-width="1.6" stroke-linecap="round"/><ellipse cx="-15" cy="5" rx="3.4" ry="2" fill="#ff9db0"/><ellipse cx="15" cy="5" rx="3.4" ry="2" fill="#ff9db0"/></g>`;
const SQUISH = [
  ['Арбуз', 'M-38 -14 H38 Q36 34 0 36 Q-36 34 -38 -14 Z', '#ff6b7d', '<path d="M-38 -14 H38 Q36 34 0 36 Q-36 34 -38 -14 Z" fill="#4da85a"/><path d="M-33 -14 H33 Q31 28 0 30 Q-31 28 -33 -14 Z" fill="#ff6b7d"/><path d="M-22 -6 v4 M22 -6 v4 M-12 20 v4 M12 20 v4 M0 -8 v4" stroke="#222" stroke-width="2.4" stroke-linecap="round"/>', 6],
  ['Мороженое', 'M0 44 L-20 -2 Q-34 -6 -26 -20 Q-24 -42 0 -42 Q24 -42 26 -20 Q34 -6 20 -2 Z', '#ffd9a0', '<path d="M0 44 L-20 -2 H20 Z" fill="#f0b35c"/><path d="M-12 14 L10 -2 M-7 28 L16 8 M12 14 L-10 -2 M7 28 L-16 8" stroke="#b9772c" stroke-width="1"/><path d="M-20 -2 Q-34 -6 -26 -20 Q-24 -42 0 -42 Q24 -42 26 -20 Q34 -6 20 -2 Q12 4 6 -2 Q0 6 -6 -2 Q-12 4 -20 -2 Z" fill="#ffb3c7"/>', -22],
  ['Пончик', 'M0 -38 A38 38 0 1 1 -0.1 -38 Z', '#e0a35c', '<circle r="38" fill="#e0a35c"/><path d="M0 -33 Q32 -32 33 0 Q34 14 24 18 Q16 34 2 30 Q-12 38 -22 24 Q-36 18 -33 0 Q-32 -32 0 -33 Z" fill="#c98be0"/><path d="M-20 -18 l5 3 M18 -20 l-4 4 M-24 4 l5 -2 M24 4 l-5 -3 M0 -26 v5" stroke="#ffd23c" stroke-width="3" stroke-linecap="round"/>', 2],
  ['Авокадо', 'M0 -42 Q16 -42 20 -20 Q36 0 32 20 Q26 42 0 42 Q-26 42 -32 20 Q-36 0 -20 -20 Q-16 -42 0 -42 Z', '#5c8f3a', '<path d="M0 -42 Q16 -42 20 -20 Q36 0 32 20 Q26 42 0 42 Q-26 42 -32 20 Q-36 0 -20 -20 Q-16 -42 0 -42 Z" fill="#5c8f3a"/><path d="M0 -36 Q12 -35 15 -17 Q30 2 26 19 Q21 36 0 36 Q-21 36 -26 19 Q-30 2 -15 -17 Q-12 -35 0 -36 Z" fill="#d9ee9e"/><circle cy="18" r="13" fill="#9b6a3c"/>', -10],
];
const shape = ([, d, , art, fy], x, y, k, side) => `<g transform="translate(${x} ${y}) scale(${side < 0 ? -k : k} ${k})"><path d="${d}" fill="#fff" stroke="#fff" stroke-width="7" stroke-linejoin="round"/>${art}<path d="${d}" fill="none" stroke="#222" stroke-width="1.4" stroke-linejoin="round"/></g>${side > 0 ? face(x, y + fy * k, k * 0.95) : ''}`;
const squishy = sheet(P, text('Бумажные сквиши', 105, 20, 10) + SQUISH.map((s, i) => {
  const y = 62 + i * 56;
  return shape(s, 70, y, 0.6, 1) + shape(s, 140, y, 0.6, -1) + text(s[0], 24, y + 1, 4.6, 'b') + (i ? '' : text('перёд', 70, 32, 4, 's') + text('спинка', 140, 32, 4, 's'));
}).join('') + ['1. Заклейте обе половинки прозрачным скотчем и вырежьте.', '2. Склейте их скотчем по краю, оставьте щёлку.', '3. Набейте ватой или кусочками салфетки и заклейте щёлку.', '4. Взрослый прокалывает сбоку дырочку иголкой: игрушка будет «дышать».'].map((l, n) => hint(l, 262 + n * 6)).join(''));

// ——— Маски: рисунки в scripts/risunki/maski/
const MASKS = [['lisa', 'Лиса'], ['zayac', 'Заяц'], ['medved', 'Медведь'], ['volk', 'Волк'], ['kot', 'Кот'], ['sova', 'Сова']].filter(([k]) => existsSync(`scripts/risunki/maski/${k}.svg`));
// Ширина до 160 мм (20.12 владелец: «можно чуть-чуть больше», была 150). По две маски на листе.
// Два вида на выбор. С ушками: ушки подложены под маску, поэтому голову сначала закрашиваем белым по внешнему контуру.
// Без ушек: кружки для дырочек прямо на щеках, у самого края.
const EAR = { lisa: 0.55, zayac: 0.66, medved: 0.52, volk: 0.52, kot: 0.46, sova: 0.5 }; // высота ушка, доля высоты рисунка
/** Внешний контур рисунка и его левый и правый край на уровне y (в единицах рисунка). */
function outline(d) {
  let best = { size: -1 };
  for (const part of d.split(/(?=M)/)) {
    const nums = (part.match(/-?\d+(\.\d+)?/g) || []).map(Number);
    const pts = [];
    for (let n = 0; n < nums.length; n += 2) pts.push([nums[n], nums[n + 1]]);
    const xs = pts.map((p) => p[0]);
    const size = Math.max(...xs) - Math.min(...xs);
    if (size > best.size) best = { size, part };
  }
  // Точки вдоль контура: у кривых берём промежуточные
  const pts = [];
  let cur = [0, 0];
  for (const [, c, args] of best.part.matchAll(/([MLC])([^MLCZ]*)/g)) {
    const n = args.trim().split(/[ ,]+/).map(Number);
    if (c === 'C') {
      for (let q = 0; q < n.length; q += 6) {
        const p = [cur, [n[q], n[q + 1]], [n[q + 2], n[q + 3]], [n[q + 4], n[q + 5]]];
        for (let s = 1; s <= 12; s++) {
          const u = s / 12;
          const w = [(1 - u) ** 3, 3 * u * (1 - u) ** 2, 3 * u * u * (1 - u), u ** 3];
          pts.push([0, 1].map((a) => p.reduce((sum, v, m) => sum + v[a] * w[m], 0)));
        }
        cur = p[3];
      }
    } else {
      for (let q = 0; q < n.length; q += 2) {
        const to = [n[q], n[q + 1]];
        for (let s = 1; s <= 12; s++) pts.push([0, 1].map((a) => cur[a] + ((to[a] - cur[a]) * s) / 12));
        cur = to;
      }
    }
  }
  return { d: best.part, edge: (y, band) => { const xs = pts.filter((p) => Math.abs(p[1] - y) < band).map((p) => p[0]); return [Math.min(...xs), Math.max(...xs)]; }, inner: (y, band, mid) => { const xs = pts.filter((p) => Math.abs(p[1] - y) < band).map((p) => p[0]); return [Math.max(...xs.filter((v) => v < mid)), Math.min(...xs.filter((v) => v > mid))]; } };
}
const mask = (ears) => ([name], i) => {
  const src = readFileSync(`scripts/risunki/maski/${name}.svg`, 'utf8');
  const [vw, vh] = src.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).slice(1).map(Number);
  const d = src.match(/ d="([^"]+)"/)[1];
  const s = Math.min(160 / vw, 134 / vh);
  const [x, y] = [105 - (vw * s) / 2, 7 + i * 137 + (134 - vh * s) / 2];
  const head = outline(d);
  const at = vh * EAR[name];
  const [l, r] = head.edge(at, 5 / s).map((v) => x + v * s);
  const cy = y + at * s;
  const ear = (edge, side) => {
    const out = edge + side * 17;
    const inn = edge - side * 14;
    return `<path d="M${inn} ${cy - 9} H${out - side * 7} Q${out} ${cy - 9} ${out} ${cy} Q${out} ${cy + 9} ${out - side * 7} ${cy + 9} H${inn} Z" fill="#fff" stroke="#111" stroke-width="1"/><circle cx="${out - side * 7}" cy="${cy}" r="2.2" fill="#fff" stroke="#111" stroke-width=".6"/>`;
  };
  const [hl, hr] = head.inner(at, 6 / s, vw / 2).map((v) => x + v * s); // край без торчащей шерсти
  const hole = (px) => `<circle cx="${px}" cy="${cy}" r="2" fill="#fff" stroke="#777" stroke-width=".5" stroke-dasharray="1 .8"/>`;
  return (ears ? ear(l, -1) + ear(r, 1) : '') + `<g transform="translate(${x} ${y}) scale(${s})"><path d="${head.d}" fill="#fff"/><path d="${d}" fill="#111" fill-rule="evenodd"/></g>` + (ears ? '' : hole(hl + 6) + hole(hr - 6));
};
const maskSheet = (two, ears) => sheet(P, two.map(mask(ears)).join('') + text('Печатать на плотной бумаге, 120–160 г/м², или наклеить лист на картон.', 14, 285.5, 3.8, 'r', left) + text(ears ? 'Вырезать вместе с ушками, прорезать глаза. В дырочки вдеть резинку или тесёмку.' : 'Прорезать глаза. Проколоть кружки по бокам и вдеть резинку или прикрепить маску к ободку.', 14, 290.5, 3.8, 's', left));
// Ободок: две полоски склеиваются в одну, 54 см; складываются вдоль, чтобы не мялись
const band = sheet(L, text('Ободок для маски', 148.5, 15, 8) + [0, 1, 2, 3].map((r) => {
  const y = 20 + r * 41;
  const second = r % 2;
  return `<rect x="8" y="${y}" width="281" height="38" fill="#fff" stroke="#222" stroke-width=".6"/><path class="cut" d="M8 ${y + 19} H289" style="stroke:#555;stroke-width:.4"/>` +
    (second ? text(`${Math.floor(r / 2) + 1}-й ободок, полоска 2`, 148.5, y + 11.5, 4.4, 's') : `<rect x="267" y="${y}" width="22" height="38" fill="#ececec" stroke="#222" stroke-width=".4"/>` + text('клей', 278, y + 11.5, 4.4, 's') + `<rect x="118" y="${y + 2.5}" width="61" height="14" rx="2" fill="none" stroke="#888" stroke-width=".4"/>` + text('сюда прикрепить маску', 148.5, y + 11, 4.4, 's') + text(`${Math.floor(r / 2) + 1}-й ободок, полоска 1`, 48, y + 11.5, 4.4, 's'));
}).join('') + ['1. Вырезать полоски, согнуть вдоль по пунктиру и склеить: так ободок крепче. Полоску 2 приклеить к серому краю полоски 1.', '2. Примерить на голову и закрепить концы. 3. Маску прикрепить нижним краем: она встанет надо лбом, лицо открыто.', 'Степлером скрепляет взрослый: концы скоб наружу, от головы, и сверху заклеить скотчем.'].map((l, n) => text(l, 10, 189 + n * 5.6, 4, 'r', left)).join(''));

// ——— Вырежи и собери: простые фигуры без внутренних прорезей, слева образец
const part = (d, fill) => `<path d="${d}" fill="${fill}" stroke="#222" stroke-width=".7" stroke-linejoin="round"/>`;
const easy = sheet(P, text('Вырежи и собери', 105, 22, 12) + text('Слева образец. Вырежи части справа и приклей на лист, как на образце.', 105, 31, 4.6, 's') +
  [['Домик', part('M18 70 h30 v26 h-30 Z', '#fff1b8') + part('M14 70 L33 50 L52 70 Z', '#ff8fa3') + part('M28 80 h10 v16 h-10 Z', '#b98a5b'), part('M74 52 h52 v45 h-52 Z', '#fff1b8') + part('M134 74 L167 40 L200 74 Z', '#ff8fa3') + part('M158 80 h17 v28 h-17 Z', '#b98a5b')],
    ['Ёлочка', part('M15 174 L33 152 L51 174 Z', '#5cb85c') + part('M18 160 L33 141 L48 160 Z', '#5cb85c') + part('M21 148 L33 131 L45 148 Z', '#5cb85c') + part('M29 174 h8 v10 h-8 Z', '#b98a5b'), part('M70 186 L101 148 L132 186 Z', '#5cb85c') + part('M112 152 L138 122 L164 152 Z', '#5cb85c') + part('M150 186 L171 158 L192 186 Z', '#5cb85c') + part('M74 124 h14 v17 h-14 Z', '#b98a5b')],
    ['Машинка', part('M14 238 h38 v14 h-38 Z', '#7cc7f0') + part('M22 238 V226 h22 V238 Z', '#cfe9f7') + '<circle cx="23" cy="253" r="5.4" fill="#4a5560" stroke="#222" stroke-width=".7"/><circle cx="43" cy="253" r="5.4" fill="#4a5560" stroke="#222" stroke-width=".7"/>', part('M74 238 h66 v24 h-66 Z', '#7cc7f0') + part('M86 210 h38 v21 h-38 Z', '#cfe9f7') + '<circle cx="162" cy="222" r="9.4" fill="#4a5560" stroke="#222" stroke-width=".7"/><circle cx="162" cy="250" r="9.4" fill="#4a5560" stroke="#222" stroke-width=".7"/>'],
  ].map(([t, a, b], i) => `<rect x="8" y="${36 + i * 84}" width="50" height="78" rx="3" fill="none" stroke="#bbb" stroke-width=".4"/>` + text(t, 33, 43 + i * 84, 5) + a + b).join(''));

const sets = {
  'vyrezhi-i-soberi': [easy],
  'snezhinki-trafarety': flakes,
  'snezhinki-po-konturu': ready,
  'korobochka-s-kryshkoy': box,
  'kubik-igralnyy': [dice],
  'kubik-so-zveryami': [toys],
  'bumazhnye-skvishi': [squishy],
  'zakladki-dlya-knig': [marks(['filin', 'krolik', 'koshka', 'babochka', 'raketa'], 'color')],
  'zakladki-raskraska': [marks(['sobaka', 'korablik', 'matreshka', 'n6', 'planeta'], 'line')],
};
if (MASKS.length) {
  sets['maski-zverey'] = [0, 2, 4].map((i) => maskSheet(MASKS.slice(i, i + 2), false));
  sets['maski-zverey-s-ushkami'] = [0, 2, 4].map((i) => maskSheet(MASKS.slice(i, i + 2), true));
  sets['obodok-dlya-maski'] = [band];
}
await publish('site/shablony/vyrezalki/', sets, process.argv[2]);
const page = 'site/shablony/vyrezalki/index.html';
if (existsSync(page)) {
  fillCards(page, {
    snezhinki: [
      ['snezhinki-trafarety', 'Снежинки: 8 трафаретов', '3 листа А4', 'Как сложить бумагу, что вырезать и что получится.'],
      ['snezhinki-po-konturu', 'Готовые снежинки', '2 листа А4', 'Складывать не надо: вырезать по линии. Для ровных снежинок на окно.'],
    ],
    ...(MASKS.length && { maski: [
      ['maski-zverey', 'Маски зверей', 'без ушек, 3 листа А4', `${MASKS.map(([, n]) => n).join(', ')}. Резинку вдеть прямо в маску по бокам или прикрепить маску к ободку.`],
      ['maski-zverey-s-ushkami', 'Маски зверей с ушками', '3 листа А4', 'Те же шесть масок, а по бокам ушки с дырочками. Завязки не рвут край, и он не мнётся.'],
      ['obodok-dlya-maski', 'Ободок для маски', '2 ободка на листе А4', 'Надеть на голову, маску прикрепить спереди. Лицо открыто, удобно выступать.'],
    ] }),
    podelki: [
      ['vyrezhi-i-soberi', 'Вырежи и собери', 'лист А4, с 3–4 лет', 'Домик, ёлочка и машинка из простых фигур. Без внутренних прорезей.'],
      ['korobochka-s-kryshkoy', 'Коробочка с крышкой', '2 листа А4', 'Для маленького подарка: 10 × 10 см, высота 4 см. Нужна плотная бумага.'],
      ['bumazhnye-skvishi', 'Бумажные сквиши', 'лист А4', 'Арбуз, мороженое, пончик и авокадо. Нужны скотч и вата.'],
      ['kubik-igralnyy', 'Игральный кубик', 'лист А4', 'Крупный, 5,6 см. Для настольных игр и счёта. Нужна плотная бумага.'],
      ['kubik-so-zveryami', 'Кубик со зверями', 'лист А4', 'Бросаем и показываем, кто как говорит.'],
      ['zakladki-dlya-knig', 'Закладки для книг', '5 штук на листе А4', 'Цветные, со строчками для имени и названия.'],
      ['zakladki-raskraska', 'Закладки-раскраски', '5 штук на листе А4', 'Чёрно-белые, раскрасить самому.'],
    ],
  }, 'шаблон для вырезания распечатать');
  console.log('  карточки обновлены');
}
