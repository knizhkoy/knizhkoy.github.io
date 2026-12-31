// Построение точных SVG-чертежей для задач по геометрии 7–9 классов.
// Допустимые теги: rect, line, polyline, polygon, circle, path, text.
// Без длинного тире, без подсказок ответа в подписях.

export const SVG_W = 320;
export const SVG_H = 220;
export const INK = '#222222';
export const ACCENT = '#b30062';
export const FILL_FIG = '#fff8dc';
export const FILL_HINT = '#ffe27a';
export const MUTED = '#666666';
export const GRID = '#d8e0e8';

// Наименьший кегль: на листе А4 (рисунок 92 мм) это не меньше 4 мм
export const FS = 15;
const r1 = (n) => Math.round(n * 10) / 10;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function wrapSvg(body, w = SVG_W, h = SVG_H, aria = 'Чертёж к задаче') {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(aria)}"><rect x="0" y="0" width="${w}" height="${h}" fill="#ffffff"/>${body}</svg>`;
}

export const ln = (x1, y1, x2, y2, stroke = INK, sw = 1.8, dash = '') =>
  `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" stroke="${stroke}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ''} stroke-linecap="round"/>`;

export const poly = (pts, fill = FILL_FIG, stroke = INK, sw = 1.8) =>
  `<polygon points="${pts.map(([x, y]) => `${r1(x)},${r1(y)}`).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;

export const pline = (pts, stroke = INK, sw = 1.8, dash = '') =>
  `<polyline points="${pts.map(([x, y]) => `${r1(x)},${r1(y)}`).join(' ')}" fill="none" stroke="${stroke}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ''} stroke-linejoin="round" stroke-linecap="round"/>`;

export const circ = (cx, cy, r, fill = 'none', stroke = INK, sw = 1.8) =>
  `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;

export const dot = (cx, cy, r = 2.8, fill = INK) =>
  `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}" fill="${fill}"/>`;

export const txt = (s, x, y, size = 13, fill = INK, anchor = 'middle', bold = false) =>
  `<text x="${r1(x)}" y="${r1(y)}" font-size="${Math.max(size, FS)}" font-family="PT Sans, Arial, sans-serif" font-weight="${bold ? 700 : 400}" text-anchor="${anchor}" fill="${fill}">${esc(s)}</text>`;

export const rct = (x, y, w, h, fill = 'none', stroke = INK, sw = 1.4) =>
  `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;

// Нормализация и вписывание набора точек в область [padX..w-padX, padY..h-padY]
// с сохранением пропорций и опорой на нижнюю границу (если bottomAlign = true).
export function fitPoints(pts, { w = SVG_W, h = SVG_H, padX = 44, padY = 34, bottomAlign = true } = {}) {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const spanX = Math.max(1e-6, maxX - minX);
  const spanY = Math.max(1e-6, maxY - minY);
  const availW = w - 2 * padX;
  const availH = h - 2 * padY;
  const scale = Math.min(availW / spanX, availH / spanY);
  const ox = (w - spanX * scale) / 2;
  const oy = bottomAlign ? h - padY - spanY * scale : (h - spanY * scale) / 2;
  // Входная y может быть математической (вверх) – переворачиваем в SVG (вниз)
  const map = ([x, y]) => [ox + (x - minX) * scale, oy + (maxY - y) * scale];
  return { map, scale, ox, oy };
}

// Центроид полигона/точек
export function centroid(pts) {
  let sx = 0;
  let sy = 0;
  for (const [x, y] of pts) { sx += x; sy += y; }
  return [sx / pts.length, sy / pts.length];
}

// Отступ подписи вершины наружу от центра фигуры
export function vertexLabelPos(p, center, dist = 16) {
  const dx = p[0] - center[0];
  const dy = p[1] - center[1];
  const len = Math.hypot(dx, dy) || 1;
  return [p[0] + (dx / len) * dist, p[1] + (dy / len) * dist + 4.5];
}

// Отступ подписи стороны наружу от центра фигуры
export function edgeLabelPos(p1, p2, center, dist = 15) {
  const mx = (p1[0] + p2[0]) / 2;
  const my = (p1[1] + p2[1]) / 2;
  const dx = p2[0] - p1[0];
  const dy = p2[1] - p1[1];
  const len = Math.hypot(dx, dy) || 1;
  let nx = -dy / len;
  let ny = dx / len;
  // Выбираем нормаль, направленную ОТ центра фигуры
  if (nx * (mx - center[0]) + ny * (my - center[1]) < 0) {
    nx = -nx;
    ny = -ny;
  }
  return [mx + nx * dist, my + ny * dist + 4];
}

// Дуга угла при вершине v от направления p1 к направлению p2 (выбирает меньший угол)
export function angleArc(v, p1, p2, radius = 22, stroke = INK, sw = 1.4, label = '', labelColor = INK) {
  let a1 = Math.atan2(p1[1] - v[1], p1[0] - v[0]);
  let a2 = Math.atan2(p2[1] - v[1], p2[0] - v[0]);
  let diff = a2 - a1;
  while (diff > Math.PI) diff -= 2 * Math.PI;
  while (diff < -Math.PI) diff += 2 * Math.PI;
  const sweep = diff >= 0 ? 1 : 0;
  const sx = v[0] + radius * Math.cos(a1);
  const sy = v[1] + radius * Math.sin(a1);
  const ex = v[0] + radius * Math.cos(a2);
  const ey = v[1] + radius * Math.sin(a2);
  const d = `M${r1(sx)} ${r1(sy)}A${r1(radius)} ${r1(radius)} 0 0 ${sweep} ${r1(ex)} ${r1(ey)}`;
  let out = `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${sw}"/>`;
  if (label) {
    const mid = a1 + diff / 2;
    // Подпись отодвигается от вершины так, чтобы поместиться между сторонами угла
    const lr = Math.max(radius + 15, 15 / Math.sin(Math.max(0.12, Math.abs(diff) / 2)));
    out += txt(label, v[0] + lr * Math.cos(mid), v[1] + lr * Math.sin(mid) + 5, FS, labelColor, 'middle', true);
  }
  return out;
}

// Прямой угол (маленький квадрат) при вершине v между лучами p1 и p2
export function rightAngle(v, p1, p2, size = 10, stroke = INK, sw = 1.3) {
  const u = (p) => {
    const l = Math.hypot(p[0] - v[0], p[1] - v[1]) || 1;
    return [(p[0] - v[0]) / l, (p[1] - v[1]) / l];
  };
  const [ux, uy] = u(p1);
  const [vx, vy] = u(p2);
  const a = [v[0] + ux * size, v[1] + uy * size];
  const b = [v[0] + (ux + vx) * size, v[1] + (uy + vy) * size];
  const c = [v[0] + vx * size, v[1] + vy * size];
  return pline([a, b, c], stroke, sw);
}

// Засечки равенства отрезка p1-p2 (n = 1 или 2)
export function tickMark(p1, p2, n = 1, stroke = INK, len = 5) {
  const mx = (p1[0] + p2[0]) / 2;
  const my = (p1[1] + p2[1]) / 2;
  const dx = p2[0] - p1[0];
  const dy = p2[1] - p1[1];
  const L = Math.hypot(dx, dy) || 1;
  const nx = (-dy / L) * len;
  const ny = (dx / L) * len;
  const tx = (dx / L) * 3;
  const ty = (dy / L) * 3;
  let out = '';
  for (let i = 0; i < n; i++) {
    const k = n === 1 ? 0 : i === 0 ? -1 : 1;
    out += ln(mx + tx * k - nx, my + ty * k - ny, mx + tx * k + nx, my + ty * k + ny, stroke, 1.5);
  }
  return out;
}

// Стрелки на линии p1-p2 (для векторов)
export function arrowLine(p1, p2, stroke = INK, sw = 2) {
  const dx = p2[0] - p1[0];
  const dy = p2[1] - p1[1];
  const L = Math.hypot(dx, dy) || 1;
  const ux = dx / L;
  const uy = dy / L;
  const head = 9;
  const side = 4.5;
  const bx = p2[0] - ux * head;
  const by = p2[1] - uy * head;
  const lpt = [bx - uy * side, by + ux * side];
  const rpt = [bx + uy * side, by - ux * side];
  return ln(p1[0], p1[1], p2[0], p2[1], stroke, sw)
    + `<polygon points="${r1(p2[0])},${r1(p2[1])} ${r1(lpt[0])},${r1(lpt[1])} ${r1(rpt[0])},${r1(rpt[1])}" fill="${stroke}"/>`;
}

// Сетка по клеткам с осями (для векторов и движений в 9 классе)
export function coordGrid(minX, maxX, minY, maxY, opts = {}) {
  const { w = SVG_W, h = SVG_H, padX = 28, padY = 26 } = opts;
  const spanX = maxX - minX;
  const spanY = maxY - minY;
  const step = Math.min((w - 2 * padX) / spanX, (h - 2 * padY) / spanY);
  const ox = (w - spanX * step) / 2;
  const oy = (h - spanY * step) / 2;
  const map = ([x, y]) => [ox + (x - minX) * step, oy + (maxY - y) * step];
  let out = '';
  for (let x = minX; x <= maxX; x++) {
    const [px, py1] = map([x, minY]);
    const [, py2] = map([x, maxY]);
    out += ln(px, py1, px, py2, x === 0 ? INK : GRID, x === 0 ? 1.5 : 0.9);
  }
  for (let y = minY; y <= maxY; y++) {
    const [px1, py] = map([minX, y]);
    const [px2] = map([maxX, y]);
    out += ln(px1, py, px2, py, y === 0 ? INK : GRID, y === 0 ? 1.5 : 0.9);
  }
  const [x0, y0] = map([0, 0]);
  const [xEnd] = map([maxX, 0]);
  const [, yEnd] = map([0, maxY]);
  // Стрелки осей
  out += arrowLine([x0, y0], [xEnd + 8, y0], INK, 1.4);
  out += arrowLine([x0, y0], [x0, yEnd - 8], INK, 1.4);
  out += txt('x', xEnd + 13, y0 + 4, 11.5, INK, 'start', true);
  out += txt('y', x0 + 8, yEnd - 6, 11.5, INK, 'start', true);
  return { out, map, step };
}

// Простая раздельная проверка: подписи для теста
export function extractTextBoxes(svg) {
  const boxes = [];
  for (const m of svg.matchAll(/<text\s+([^>]*)>([^<]*)<\/text>/g)) {
    const attrs = Object.fromEntries([...m[1].matchAll(/([\w-]+)="([^"]*)"/g)].map((q) => [q[1], q[2]]));
    const x = Number(attrs.x);
    const y = Number(attrs.y);
    const fs = Number(attrs['font-size']) || 12;
    const text = m[2].replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
    const w = Math.max(6, text.length * fs * 0.52);
    const anchor = attrs['text-anchor'] || 'start';
    const x1 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
    const x2 = x1 + w;
    const y1 = y - fs * 0.85;
    const y2 = y + fs * 0.2;
    boxes.push({ text, x1, y1, x2, y2, fs });
  }
  return boxes;
}

// Подпись рядом с точкой в направлении (nx; ny): отступ учитывает ширину текста, чтобы не налезать на линию
export function place(s, [px, py], [nx, ny], fill = INK, gap = 5) {
  const l = Math.hypot(nx, ny) || 1;
  const ux = nx / l;
  const uy = ny / l;
  const d = gap + Math.abs(ux) * (String(s).length * FS * 0.27) + Math.abs(uy) * 6;
  return txt(s, px + ux * d, py + uy * d + 5, FS, fill, 'middle', true);
}

// Название вершины снаружи фигуры
export const vertTxt = (s, p, center, fill = INK) => place(s, p, [p[0] - center[0], p[1] - center[1]], fill);

// Подпись стороны снаружи фигуры (t – доля длины от p1)
export function edgeTxt(s, p1, p2, center, fill = INK, t = 0.5) {
  const dx = p2[0] - p1[0];
  const dy = p2[1] - p1[1];
  const p = [p1[0] + dx * t, p1[1] + dy * t];
  let n = [-dy, dx];
  if (n[0] * (p[0] - center[0]) + n[1] * (p[1] - center[1]) < 0) n = [dy, -dx];
  return place(s, p, n, fill);
}