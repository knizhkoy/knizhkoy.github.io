// Фото → рисунок по клеточкам: сводим картинку к нескольким цветам карандашей. Без браузера, чтобы проверять тестом.

/** Цвета карандашей: по ним называем получившиеся цвета. */
export const PENCILS = [
  ['белый', '#ffffff'], ['чёрный', '#1c1c1c'], ['серый', '#8c8c8c'], ['светло-серый', '#c9c9c9'], ['тёмно-серый', '#4f5357'],
  ['красный', '#d3262b'], ['бордовый', '#7a1f2b'], ['розовый', '#f29bb7'], ['малиновый', '#c72a6a'], ['оранжевый', '#f07f1f'], ['персиковый', '#f6c9a4'], ['телесный', '#e3ae8b'],
  ['жёлтый', '#f7d438'], ['песочный', '#d9bf8b'], ['охра', '#bb8431'], ['рыжий', '#b4562a'], ['коричневый', '#7a4a2b'], ['тёмно-коричневый', '#42281c'],
  ['салатовый', '#a9cf4b'], ['зелёный', '#3c9a45'], ['тёмно-зелёный', '#1f5234'], ['болотный', '#7d8148'],
  ['голубой', '#8ccbea'], ['синий', '#2b62b5'], ['тёмно-синий', '#1d2f5c'], ['серо-голубой', '#8a9fb2'], ['бирюзовый', '#2fa9a6'], ['сиреневый', '#b9a0d3'], ['фиолетовый', '#6d3f94'],
];

const lin = (v) => (v <= 10.31475 ? v / 3294.6 : ((v / 255 + 0.055) / 1.055) ** 2.4);
const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
/** Lab: расстояние в нём близко к тому, как цвета различает глаз. */
export function lab([r, g, b]) {
  const [R, G, B] = [lin(r), lin(g), lin(b)];
  const x = f((0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047);
  const y = f(0.2126 * R + 0.7152 * G + 0.0722 * B);
  const z = f((0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
const dist = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
const rgbOf = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const hexOf = (c) => `#${c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
const nearest = (p, list) => list.reduce((best, c, i) => (dist(p, c) < dist(p, list[best]) ? i : best), 0);

/**
 * @param data RGBA по клетке на пиксель  @param max сколько цветов оставить
 * @returns { cells: [[номер цвета]], colors: [{ hex, name, count }] } — цвета от самого частого к редкому
 */
export function quantize(data, cols, rows, max) {
  const px = Array.from({ length: cols * rows }, (_, i) => {
    const a = data[i * 4 + 3] / 255; // прозрачное — белое
    return [0, 1, 2].map((k) => data[i * 4 + k] * a + 255 * (1 - a));
  });
  const pts = px.map(lab);
  // Первые центры — самые непохожие друг на друга точки: результат всегда один и тот же
  const mean = [0, 1, 2].map((k) => pts.reduce((s, p) => s + p[k], 0) / pts.length);
  let centers = [pts[nearest(mean, pts)]];
  while (centers.length < max * 2) {
    let far = 0;
    let top = -1;
    pts.forEach((p, i) => { const d = Math.min(...centers.map((c) => dist(p, c))); if (d > top) [top, far] = [d, i]; });
    if (top < 60) break; // оставшиеся точки глаз уже не отличит
    centers.push(pts[far]);
  }
  let own = [];
  for (let step = 0; step < 24; step++) {
    const next = pts.map((p) => nearest(p, centers));
    if (own.length && next.every((v, i) => v === own[i])) break;
    own = next;
    centers = centers.map((c, k) => { const mine = pts.filter((_, i) => own[i] === k); return mine.length ? [0, 1, 2].map((q) => mine.reduce((s, p) => s + p[q], 0) / mine.length) : c; });
  }
  // Каждому оттенку — ближайший карандаш; одинаковые сливаются, редкие отходят к похожим
  const pencils = PENCILS.map(([, h]) => lab(rgbOf(h)));
  own = own.map((k) => nearest(centers[k], pencils));
  const often = [...own.reduce((m, k) => m.set(k, (m.get(k) ?? 0) + 1), new Map())].sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, max).map(([k]) => k);
  own = own.map((k) => (often.includes(k) ? k : often[nearest(pencils[k], often.map((q) => pencils[q]))]));
  let cells = Array.from({ length: rows }, (_, y) => own.slice(y * cols, (y + 1) * cols));
  // Одинокая клетка среди чужих — шум: отдаём её соседям, если пять из восьми одного цвета
  cells = cells.map((row, y) => row.map((v, x) => {
    const near = {};
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx || dy) { const c = cells[y + dy]?.[x + dx]; if (c !== undefined) near[c] = (near[c] ?? 0) + 1; }
    const [k, n] = Object.entries(near).sort((a, b) => b[1] - a[1])[0] ?? [v, 0];
    return !near[v] && n >= 5 ? Number(k) : v;
  }));
  const count = new Map();
  cells.flat().forEach((c) => count.set(c, (count.get(c) ?? 0) + 1));
  const order = [...count.keys()].sort((a, b) => count.get(b) - count.get(a));
  const colors = order.map((c) => {
    const mine = px.filter((_, i) => own[i] === c);
    const name = PENCILS[c][0];
    return { hex: name === 'белый' ? '#ffffff' : hexOf([0, 1, 2].map((k) => mine.reduce((s, p) => s + p[k], 0) / mine.length)), name, count: count.get(c) };
  });
  return { cells: cells.map((row) => row.map((c) => order.indexOf(c))), colors };
}

/** Сколько клеток: long — по длинной стороне. */
export const gridOf = (w, h, long) => (w >= h ? { cols: long, rows: Math.max(6, Math.round((long * h) / w)) } : { cols: Math.max(6, Math.round((long * w) / h)), rows: long });
/** Место на листе А4, мм: широкий рисунок — на альбомном листе. Номера рядов сверху и слева, внизу подписи к цветам, по per в строке. */
export function placeGrid(cols, rows, colors) {
  const [W, H, per] = cols > rows * 1.15 ? [297, 210, 4] : [210, 297, 3];
  const s = Math.min((W - 24) / cols, (H - 40 - Math.ceil(colors / per) * 9) / rows, 12);
  return { W, H, per, s, x: (W - cols * s) / 2 + 2, y: 20 };
}
