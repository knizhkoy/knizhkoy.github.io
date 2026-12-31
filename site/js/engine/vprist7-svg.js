// Рисунки страницы «ВПР по истории 7 класс 2027». Замена блока SVG в vprist7.js.
// Экспорт: svgZadaniya(task) – та же сигнатура, что в движке.
// Только rect, circle, line, polyline, polygon, path, text (без ellipse, без defs).
// Лист для печати (svgNaList) не обрезает по viewBox и не знает пунктира у polyline,
// поэтому география обрезается здесь, а пунктир рисуется отдельными line.

const esc = (s) => String(s ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const r1 = (n) => Math.round(n * 10) / 10;
const INK = '#222';

const svgWrap = (w, h, inner, label) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" class="visem-svg" role="img" aria-label="${esc(label)}" font-family="Arial, sans-serif">${inner}</svg>`;

// ---------- примитивы ----------
const rect = (x, y, w, h, fill = '#fff', sw = 1.3, stroke = INK) =>
  `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const line = (x1, y1, x2, y2, sw = 1.3, stroke = INK) =>
  `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round"/>`;
const pts = (a) => a.map(([x, y]) => `${r1(x)},${r1(y)}`).join(' ');
const poly = (a, fill = '#fff', sw = 1.3, stroke = INK) =>
  `<polygon points="${pts(a)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
const pline = (a, sw = 1.3, stroke = INK, dash = '') =>
  `<polyline points="${pts(a)}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
const path = (d, fill = '#fff', sw = 1.3, stroke = INK) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`;
const circ = (x, y, r, fill = '#fff', sw = 1.3, stroke = INK) =>
  `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const text = (x, y, s, size = 13, { anchor = 'start', bold = false, fill = INK, halo = false, italic = false } = {}) => {
  const attrs = `x="${r1(x)}" y="${r1(y)}" font-size="${size}" text-anchor="${anchor}"${bold ? ' font-weight="700"' : ''}${italic ? ' font-style="italic"' : ''}`;
  const under = halo ? `<text ${attrs} fill="#fff" stroke="#fff" stroke-width="3.5" stroke-linejoin="round">${esc(s)}</text>` : '';
  return `${under}<text ${attrs} fill="${fill}">${esc(s)}</text>`;
};
const badge = (x, y, ch, r = 11) =>
  circ(x, y, r, '#fff3c9', 1.8) + text(x, y + 4.5, ch, 13, { anchor: 'middle', bold: true });

// =====================================================================
// КАРТЫ: все строятся из одних географических координат (долгота, широта)
// =====================================================================
const MAP_W = 440;

function projection([lon0, lon1, lat0, lat1]) {
  const cos = Math.cos(((lat0 + lat1) / 2) * Math.PI / 180);
  const k = MAP_W / ((lon1 - lon0) * cos);
  const h = Math.round((lat1 - lat0) * k);
  const P = (lon, lat) => [(lon - lon0) * cos * k, (lat1 - lat) * k];
  return { P, h };
}

const SEAS = [
  // Балтийское море с Финским и Рижским заливами
  [[14, 54], [19, 54.4], [21.1, 55.7], [21, 56.9], [21.6, 57.55], [22.6, 57.75], [23.2, 57.1], [24.1, 57], [24.4, 57.9], [23.5, 58.45], [23.5, 59.2], [24.7, 59.45], [26.5, 59.55], [28, 59.48], [28.5, 59.8], [29.3, 59.88], [30.3, 59.95], [29.5, 60.18], [28.7, 60.65], [26.9, 60.45], [25, 60.15], [23, 59.85], [21.5, 60.6], [21.3, 62], [21.5, 63.3], [19.5, 63.8], [17.3, 62], [18.6, 60], [16.5, 57], [16, 56.2], [14, 56]],
  // Баренцево, Белое и Карское моря
  [[14, 82], [14, 69], [20, 70], [28, 71], [31, 70.3], [33, 69.4], [36, 69.1], [41, 67.7], [41.3, 66.8], [40, 66.2], [37, 66.3], [34, 66.6], [32.4, 67.15], [33, 66.3], [34.8, 65.9], [34.8, 64.9], [35, 64.4], [36.5, 63.95], [37.8, 63.85], [38.1, 64.4], [37, 65.15], [38.4, 65.05], [39.7, 64.7], [40.5, 64.55], [40.1, 65.1], [42, 66.4], [44, 66.1], [44.2, 68.6], [46, 67.8], [46.5, 66.8], [48, 67.7], [54, 68.2], [59, 68.9], [60.5, 69.7], [66, 69], [68.3, 68.3], [69, 68.9], [66.8, 70.8], [69, 72.8], [73, 72.7], [72, 70], [73.6, 68.5], [72.5, 66.8], [74.5, 68], [74.8, 69.5], [73.8, 71], [75, 72.2], [80.5, 72.3], [80.5, 73.5], [87, 74], [95, 76], [105, 77.6], [113, 75.8], [110, 73.7], [120, 73], [128, 73.4], [131, 71], [140, 72.5], [150, 71.3], [160, 69.7], [175, 70], [175, 82]],
  // Чёрное море
  [[27.5, 42.3], [28.6, 43.4], [28.7, 44.3], [29.7, 45.2], [30.2, 46], [30.8, 46.55], [31.8, 46.6], [33.6, 46.15], [32.5, 45.4], [33.4, 45.2], [33.4, 44.6], [34.3, 44.4], [35.4, 45], [36.4, 45.1], [36.8, 45], [37.8, 44.7], [39.7, 43.6], [41.6, 42.2], [41.5, 41], [36, 41.3], [31, 41.2], [28, 41.5]],
  // Азовское море
  [[35, 45.65], [35.3, 46.3], [36.8, 46.7], [38.3, 47.1], [39.35, 47.2], [38.5, 46.7], [37.9, 46.1], [37.4, 45.35], [36.6, 45.4], [35.5, 45.3]],
  // Каспийское море
  [[47.4, 43.5], [46.7, 44.5], [47.5, 45.6], [48.5, 45.9], [49.2, 46.4], [51, 46.9], [53, 46.8], [53.2, 45.3], [51.2, 44.6], [51.3, 43.2], [52.8, 42], [53, 40], [54, 36.8], [49, 37.3], [49.6, 40.3], [48.6, 41.8], [47.5, 43]],
  // Японское и Охотское моря
  [[130, 38], [130, 42.5], [135, 43.5], [138.5, 46.5], [140.3, 50], [141.3, 52.2], [141.3, 53.2], [140.4, 54], [137, 53.8], [135, 54.8], [137, 56.2], [141, 58.7], [143, 59.4], [150, 59.6], [155, 59.8], [165, 60], [165, 38]],
];
const ISLANDS = [
  [[142, 46], [143.4, 46.8], [143, 49], [144.5, 49.2], [143.3, 51.8], [142.9, 54.3], [142.2, 54.2], [141.8, 51], [142.1, 48]],
];
const LAKES = [
  [[30.9, 60], [32.6, 60.1], [32.9, 60.6], [32.2, 61.1], [31, 61.7], [29.9, 61.2], [30.3, 60.6]], // Ладожское
  [[35.4, 61], [36.4, 61.6], [35.5, 62.3], [34.4, 62.8], [34.9, 62], [34.6, 61.7]], // Онежское
  [[26.9, 58.9], [27.8, 59], [27.9, 58.4], [27.7, 58.1], [28.25, 57.85], [27.6, 57.8], [27.4, 58.4]], // Чудское и Псковское
  [[31.2, 58.45], [31.9, 58.3], [31.6, 58], [31.1, 58.15]], // Ильмень
  [[104, 51.5], [106, 52.1], [108.2, 53.3], [110, 55.6], [109, 55.7], [107, 53.6], [104.5, 51.9]], // Байкал
];
const RIVERS = {
  volga: [[32.5, 57.2], [34.3, 56.3], [35.9, 56.86], [37.8, 57.25], [38.3, 57.53], [38.85, 58.05], [39.9, 57.62], [40.95, 57.76], [42.15, 57.45], [43.1, 57.3], [43.45, 56.65], [44, 56.33], [46, 56.13], [47.3, 56.15], [48.2, 55.85], [49.05, 55.75], [49.4, 55.3], [48.9, 54.95], [48.55, 54.32], [49.4, 53.5], [50.1, 53.3], [49.6, 53], [48.5, 53.15], [48.1, 52.45], [46.1, 51.55], [45.4, 50.1], [44.6, 48.75], [45.6, 48.15], [46.6, 47.4], [48.03, 46.35], [48.5, 45.9]],
  kama: [[53.7, 58.2], [52.2, 59.2], [52.7, 60.3], [54.5, 60.6], [56.3, 60.3], [56.7, 59.6], [56.25, 58], [55, 57.3], [54, 56.5], [52.4, 55.7], [50.6, 55.4], [49.4, 55.3]],
  oka: [[36.1, 52.9], [36.5, 54], [36.25, 54.52], [37.4, 54.9], [38.8, 55.1], [39.7, 54.65], [41, 54.6], [41.4, 54.95], [42.05, 55.57], [43.1, 55.98], [44, 56.33]],
  don: [[38.3, 54], [38.9, 53], [39.2, 51.7], [39.9, 50.7], [40.7, 49.9], [42, 49.6], [43.1, 49.6], [43.8, 48.8], [43.1, 48], [42.1, 47.5], [40.7, 47.6], [39.4, 47.2]],
  dnepr: [[33.3, 55.85], [32.05, 54.78], [30.4, 54.5], [30.35, 53.9], [30, 52.9], [30.6, 52], [30.52, 50.45], [31.45, 49.95], [32.1, 49.45], [33.4, 49.05], [35, 48.45], [35.15, 47.8], [34.4, 47.5], [33.4, 46.9], [32.6, 46.6], [31.8, 46.55]],
  desna: [[33.3, 54.6], [33.9, 53.3], [33.3, 52], [31.8, 51.6], [30.6, 50.6]],
  zdvina: [[32.3, 56.85], [31.5, 55.9], [30.2, 55.2], [28.78, 55.5], [27.2, 55.8], [25.9, 56.45], [24.1, 56.95]],
  sdvina: [[40, 59.2], [42, 59.8], [43.6, 60.45], [46.3, 60.75], [46.65, 61.25], [45, 62.2], [42.9, 62.9], [41.8, 63.6], [40.55, 64.5]],
  volhov: [[31.3, 58.45], [31.6, 59], [32.35, 60.1]],
  neva: [[30.95, 59.95], [30.3, 59.95]],
  narova: [[27.8, 59], [28.2, 59.35], [28.05, 59.47]],
  ural: [[59.3, 54.5], [59, 53], [58.5, 51.2], [55.1, 51.75], [51.4, 51.2], [51.6, 49], [51.9, 46.95]],
  tobol: [[61.5, 51.5], [63.6, 53.2], [65.3, 55.45], [66.2, 56.6], [67.2, 57.5], [68.25, 58.2]],
  tura: [[59.6, 58.7], [61.5, 58.6], [63.7, 58.05], [65.5, 57.15], [66.9, 57.3]],
  irtysh: [[85, 48], [80.2, 50.4], [76.9, 52.3], [73.4, 55], [74.4, 56.9], [71, 58], [68.25, 58.2], [69.3, 59.6], [69, 61]],
  ob: [[83.8, 53.35], [82.9, 55], [84.9, 56.5], [82, 58.2], [77, 60.9], [73.4, 61.25], [69, 61], [65.6, 62.7], [65.5, 64.6], [66.6, 66.5], [71, 66.7]],
  enisey: [[92.9, 56], [92.2, 58.45], [90, 61.5], [87.9, 65.8], [86.2, 69.4], [82, 71.6]],
  lena: [[107.5, 53.9], [105.8, 56.8], [108.1, 57.8], [114, 60], [120, 60.4], [125, 60.6], [129.7, 62], [126, 64], [123.5, 66.6], [126.5, 70], [127, 73]],
  amur: [[121.5, 53.3], [125, 53.1], [127.5, 50.25], [128.6, 49.5], [131, 47.7], [135.1, 48.5], [136.9, 50.5], [139.5, 51.7], [141.3, 53]],
};
const URAL = [[66, 68], [60.5, 65], [59.5, 62.5], [59.4, 60.3], [59.2, 58.5], [59.7, 56], [58.8, 53.5], [58.3, 51.4]];

// отсечение по рамке карты
function clipSeg([x1, y1], [x2, y2], h) {
  let t0 = 0;
  let t1 = 1;
  const dx = x2 - x1;
  const dy = y2 - y1;
  for (const [p, q] of [[-dx, x1], [dx, MAP_W - x1], [-dy, y1], [dy, h - y1]]) {
    if (p === 0) { if (q < 0) return null; continue; }
    const r = q / p;
    if (p < 0) t0 = Math.max(t0, r); else t1 = Math.min(t1, r);
    if (t0 > t1) return null;
  }
  return [[x1 + t0 * dx, y1 + t0 * dy], [x1 + t1 * dx, y1 + t1 * dy]];
}
function clipLine(a, h, sw, stroke) {
  const parts = [];
  let cur = [];
  for (let i = 0; i + 1 < a.length; i += 1) {
    const c = clipSeg(a[i], a[i + 1], h);
    if (!c) { if (cur.length) parts.push(cur); cur = []; continue; }
    const last = cur[cur.length - 1];
    if (!last || Math.hypot(last[0] - c[0][0], last[1] - c[0][1]) > 0.01) { if (cur.length) parts.push(cur); cur = [c[0]]; }
    cur.push(c[1]);
  }
  if (cur.length) parts.push(cur);
  return parts.map((p) => pline(p, sw, stroke)).join('');
}
function clipPoly(a, h) {
  let out = a;
  for (const [axis, lim, sign] of [[0, 0, 1], [0, MAP_W, -1], [1, 0, 1], [1, h, -1]]) {
    const src = out;
    out = [];
    src.forEach((p, i) => {
      const q = src[(i + 1) % src.length];
      const pin = (p[axis] - lim) * sign >= 0;
      const qin = (q[axis] - lim) * sign >= 0;
      if (pin) out.push(p);
      if (pin !== qin) {
        const t = (lim - p[axis]) / (q[axis] - p[axis]);
        out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
      }
    });
  }
  return out.length > 2 ? out : null;
}
const dashed = (a, sw, stroke) => a.slice(1).map(([x, y], i) => `<line x1="${r1(a[i][0])}" y1="${r1(a[i][1])}" x2="${r1(x)}" y2="${r1(y)}" stroke="${stroke}" stroke-width="${sw}" stroke-dasharray="7,5"/>`).join('');

function baseMap(box) {
  const { P, h } = projection(box);
  const geo = (a) => a.map(([x, y]) => P(x, y));
  const area = (a, fill, sw) => { const c = clipPoly(geo(a), h); return c ? poly(c, fill, sw, '#4a78a8') : ''; };
  let s = rect(0, 0, MAP_W, h, '#fdfaf0', 0, 'none');
  s += SEAS.map((a) => area(a, '#d6e6f5', 1.2)).join('');
  s += ISLANDS.map((a) => area(a, '#fdfaf0', 1.2)).join('');
  s += LAKES.map((a) => area(a, '#d6e6f5', 1)).join('');
  s += Object.entries(RIVERS)
    .map(([k, a]) => clipLine(geo(a), h, ['volga', 'dnepr', 'don', 'ob', 'lena', 'amur', 'enisey', 'irtysh'].includes(k) ? 2.2 : 1.5, '#4a78a8'))
    .join('');
  return { P, h, geo, s };
}

const mountains = (m) => {
  let s = '';
  const a = m.geo(URAL);
  for (let i = 0; i < a.length - 1; i += 1) {
    const [x1, y1] = a[i];
    const [x2, y2] = a[i + 1];
    const n = Math.max(1, Math.round(Math.hypot(x2 - x1, y2 - y1) / 15));
    for (let j = 0; j < n; j += 1) {
      const x = x1 + ((x2 - x1) * j) / n;
      const y = y1 + ((y2 - y1) * j) / n;
      if (x < 8 || x > MAP_W - 8 || y < 8 || y > m.h - 8) continue;
      s += path(`M${r1(x - 7)} ${r1(y + 5)}L${r1(x)} ${r1(y - 6)}L${r1(x + 7)} ${r1(y + 5)}`, '#e6d3b8', 1.4, '#555');
    }
  }
  return s;
};

const ARROW = '#b30062';
function arrow(m, route, { dash = '', sw = 3.2, trim = 8 } = {}) {
  const a = m.geo(route);
  const [x2, y2] = a[a.length - 1];
  const [x1, y1] = a[a.length - 2];
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const ux = (x2 - x1) / len;
  const uy = (y2 - y1) / len;
  const tip = [x2 - ux * trim, y2 - uy * trim];
  const base = [tip[0] - ux * 11, tip[1] - uy * 11];
  const body = [...a.slice(0, -1), base];
  return (dash ? dashed(body, sw, ARROW) : pline(body, sw, ARROW))
    + poly([tip, [base[0] - uy * 6, base[1] + ux * 6], [base[0] + uy * 6, base[1] - ux * 6]], ARROW, 1, ARROW);
}

// город: точка и подпись со сдвигом [dx, dy, anchor]
function city(m, lon, lat, name, [dx = 7, dy = 4, anchor = 'start'] = [], capital = false) {
  const [x, y] = m.P(lon, lat);
  return (capital ? rect(x - 5, y - 5, 10, 10, INK, 1) : circ(x, y, 4.5, '#fff', 2))
    + (name ? text(x + dx, y + dy, name, 14, { anchor, bold: capital, halo: true }) : '');
}
const ask = (m, lon, lat) => { const [x, y] = m.P(lon, lat); return badge(x, y, '?', 11); };
const label = (m, lon, lat, s, opts = {}) => {
  const [x, y] = m.P(lon, lat);
  return text(x, y, s, 13, { anchor: 'middle', italic: true, fill: '#1f4e80', halo: true, ...opts });
};

function mapSvgOf(m, inner, legend) {
  const lh = 24;
  const s = m.s + inner
    + rect(0, m.h, MAP_W, lh, '#fff', 0, 'none')
    + line(0, m.h, MAP_W, m.h, 1.2)
    + text(10, m.h + 16, legend, 12)
    + rect(0.7, 0.7, MAP_W - 1.4, m.h + lh - 1.4, 'none', 1.4);
  return svgWrap(MAP_W, m.h + lh, s, 'Схематическая карта');
}
const LEG = 'Стрелка – направление движения войск или отрядов';

const MOSCOW = [37.62, 55.75];

function kazanMap(askSviyazhsk) {
  const m = baseMap([35, 53, 52.6, 59]);
  let s = arrow(m, [MOSCOW, [39.7, 54.7], [42, 55.3], [45, 55.2], [48.9, 55.75]], { trim: 10 });
  s += city(m, ...MOSCOW, 'Москва', [-4, -11, 'middle'], true);
  s += city(m, 44, 56.33, 'Нижний Новгород', [0, -12, 'middle']);
  s += label(m, 41.6, 57.95, 'р. Волга') + label(m, 49.7, 53.95, 'р. Волга', { anchor: 'start' }) + label(m, 51.6, 56.15, 'р. Кама') + label(m, 40.6, 54.15, 'р. Ока');
  if (askSviyazhsk) {
    s += city(m, 49.12, 55.8, 'Казань', [9, -6]) + ask(m, 47.75, 55.82);
  } else {
    s += ask(m, 49.12, 55.8);
  }
  return mapSvgOf(m, s, askSviyazhsk ? LEG : `${LEG}; ? – цель похода`);
}

function livoniaMap(askSea) {
  const m = baseMap([19.5, 39.5, 53.2, 60.8]);
  let s = arrow(m, [MOSCOW, [34, 57.4], [30, 58.9], [28.2, 59.37]]);
  s += arrow(m, [[30, 58], [28.33, 57.82], [26.72, 58.38]]);
  s += arrow(m, [MOSCOW, [34.3, 55.6], [31, 55.2], [28.78, 55.48]]);
  s += city(m, ...MOSCOW, 'Москва', [0, -11, 'middle'], true);
  s += city(m, 28.19, 59.37, 'Нарва', [8, -5]);
  s += city(m, 26.72, 58.38, 'Юрьев', [-8, 5, 'end']);
  s += city(m, 28.33, 57.82, 'Псков', [7, 16]);
  s += city(m, 28.78, 55.48, 'Полоцк', [0, 19, 'middle']);
  s += city(m, 24.1, 56.95, 'Рига', [-6, 18, 'end']);
  if (askSea) s += ask(m, 21.2, 58.6);
  return mapSvgOf(m, s, LEG);
}

function ermakMap(askUral) {
  const m = baseMap([48.5, 72.5, 53.5, 61.3]);
  let s = mountains(m);
  s += arrow(m, [[55.6, 58.9], [57.6, 58.15], [60.3, 58.25], [61.6, 58.55], [63.7, 58], [65.5, 57.1], [67, 57.4], [68.45, 58.15]]);
  s += city(m, 49.12, 55.8, 'Казань', [8, 16]);
  s += city(m, 68.45, 58.15, 'Кашлык', [-2, -12, 'middle']);
  s += label(m, 52.6, 56.45, 'р. Кама') + label(m, 70.5, 56.4, 'р. Иртыш') + label(m, 64.3, 54.6, 'р. Тобол');
  if (askUral) s += ask(m, 59.3, 59.7);
  return mapSvgOf(m, s, `${LEG}; ∧ – горы`);
}

function opolchenieMap(askCity) {
  const m = baseMap([34.5, 46, 54.6, 58.7]);
  let s = arrow(m, [[44, 56.33], [43.4, 56.75], [43.1, 57.32], [40.95, 57.76], [39.87, 57.63]], { trim: 12 });
  s += arrow(m, [[39.87, 57.63], [39.42, 57.19], [38.85, 56.74], [38.13, 56.31], MOSCOW], { trim: 9 });
  s += city(m, ...MOSCOW, 'Москва', [-9, 6, 'end'], true);
  s += city(m, 44, 56.33, 'Нижний Новгород', [-6, 22, 'middle']);
  s += city(m, 40.95, 57.76, 'Кострома', [6, -9]);
  s += askCity ? ask(m, 39.87, 57.63) : city(m, 39.87, 57.63, 'Ярославль', [-8, -8, 'end']);
  s += label(m, 45.1, 55.85, 'р. Волга') + label(m, 40.6, 54.95, 'р. Ока');
  return mapSvgOf(m, s, LEG);
}

function razinMap() {
  const m = baseMap([35, 55, 44.8, 57]);
  let s = arrow(m, [[41.2, 47.55], [43.8, 48.55], [44.5, 48.7]], { trim: 6 });
  s += arrow(m, [[44.5, 48.7], [46.4, 47.6], [48.03, 46.35]], { trim: 7 });
  s += arrow(m, [[44.5, 48.7], [45.4, 50.1], [46.05, 51.53], [48.1, 52.5], [49.9, 53.2], [48.4, 54.32]], { trim: 7 });
  s += city(m, ...MOSCOW, 'Москва', [0, -11, 'middle'], true);
  s += city(m, 48.03, 46.35, 'Астрахань', [-9, 6, 'end']);
  s += city(m, 44.5, 48.7, 'Царицын', [-4, -10, 'end']);
  s += city(m, 46.05, 51.53, 'Саратов', [-9, 2, 'end']);
  s += city(m, 50.1, 53.2, 'Самара', [8, 5]);
  s += city(m, 48.4, 54.32, 'Симбирск', [-9, -4, 'end']);
  s += label(m, 40.2, 48.85, 'р. Дон') + label(m, 47.4, 49.3, 'р. Волга');
  return mapSvgOf(m, s, LEG);
}

function smolenskMap() {
  const m = baseMap([26.5, 40, 52.6, 57.4]);
  let s = dashed(m.geo([[29.3, 57.35], [30.9, 56], [31.2, 55.1], [31.5, 54.3], [31.9, 53.4], [31.5, 52.65]]), 1.8, '#555');
  s += city(m, ...MOSCOW, 'Москва', [0, -11, 'middle'], true);
  s += city(m, 30.2, 55.2, 'Витебск', [-4, -10, 'end']);
  s += city(m, 36.25, 54.52, 'Калуга', [8, 14]);
  s += ask(m, 32.05, 54.78);
  s += label(m, 28.6, 53.4, 'Речь Посполитая', { fill: '#333' }) + label(m, 36.4, 53.5, 'Россия', { fill: '#333' });
  s += label(m, 29.1, 54.2, 'р. Днепр');
  return mapSvgOf(m, s, 'Пунктир – граница; ? – город-крепость');
}

function bolotnikovMap() {
  const m = baseMap([30, 43, 50.6, 56.4]);
  let s = arrow(m, [[33.87, 51.33], [35.77, 52.7], [36.25, 54.52], [37.3, 55.0], MOSCOW]);
  s += arrow(m, [[37.45, 55.55], [36.6, 54.8], [37.6, 54.2]], { dash: '7,5', sw: 2.6 });
  s += city(m, ...MOSCOW, 'Москва', [0, -11, 'middle'], true);
  s += city(m, 37.6, 54.2, 'Тула', [10, 5]);
  s += city(m, 36.25, 54.52, 'Калуга', [-9, 4, 'end']);
  s += city(m, 35.77, 52.7, 'Кромы', [9, 6]);
  s += city(m, 33.87, 51.33, 'Путивль', [9, 14]);
  s += city(m, 32.05, 54.78, 'Смоленск', [-6, -10, 'middle']);
  s += label(m, 40.7, 55.2, 'р. Ока') + label(m, 31.6, 50.95, 'р. Днепр');
  return mapSvgOf(m, s, 'Стрелки: наступление (сплошная) и отход (пунктир)');
}

function hatch(points, step = 11) {
  let s = '';
  const sum = points.map(([x, y]) => x + y);
  for (let c = Math.min(...sum) + step; c < Math.max(...sum); c += step) {
    const xs = [];
    points.forEach(([x1, y1], i) => {
      const [x2, y2] = points[(i + 1) % points.length];
      const d1 = x1 + y1 - c;
      const d2 = x2 + y2 - c;
      if ((d1 < 0) !== (d2 < 0)) xs.push(x1 + ((x2 - x1) * d1) / (d1 - d2));
    });
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) s += line(xs[i], c - xs[i], xs[i + 1], c - xs[i + 1], 0.9, '#555');
  }
  return s;
}

function ukraineMap() {
  const m = baseMap([24, 41, 46, 56.4]);
  const land = m.geo([[27.6, 49.3], [28.5, 50.4], [30.2, 51.3], [31, 52], [33.3, 52.2], [34.2, 51.3], [35.2, 50.3], [35.4, 49.3], [35, 48.6], [33.5, 48.8], [31.5, 48.6], [29.5, 48.4]]);
  let s = poly(land, 'none', 1.8, '#555') + hatch(land);
  s += clipLine(m.geo(RIVERS.dnepr), m.h, 3, '#4a78a8');
  s += city(m, ...MOSCOW, 'Москва', [0, -11, 'middle'], true);
  s += city(m, 30.52, 50.45, 'Киев', [-9, -5, 'end']);
  s += ask(m, 31.6, 50.05);
  s += city(m, 32.05, 54.78, 'Смоленск', [9, -5]);
  s += label(m, 33.9, 47.95, 'р. Днепр');
  return mapSvgOf(m, s, 'Штриховка – земли под властью гетмана (середина XVII в.)');
}

const MAPS = {
  map_kazan: () => kazanMap(false),
  map_kazan_sviyazhsk: () => kazanMap(true),
  map_livonia: () => livoniaMap(false),
  map_livonia_sea: () => livoniaMap(true),
  map_ermak: () => ermakMap(false),
  map_ermak_ural: () => ermakMap(true),
  map_opolchenie: () => opolchenieMap(false),
  map_opolchenie_city: () => opolchenieMap(true),
  map_razin: razinMap,
  map_smolensk: smolenskMap,
  map_bolotnikov: bolotnikovMap,
  map_ukraine: ukraineMap,
};

// ---------- контурные карты (№ 5): буквы на настоящих местах, названий нет ----------
export const CONTOURS = {
  // Астрахань – Б, Казань – Г
  cmap_volga: { box: [29, 58, 44.5, 60], marks: [['А', 44, 56.33], ['Б', 48.03, 46.35], ['В', 44.5, 48.7], ['Г', 49.12, 55.8], ['Д', 39.87, 57.63]] },
  // Смоленск – Б, Нижний Новгород – Д
  cmap_center: { box: [28, 48, 52, 59.2], marks: [['А', 39.87, 57.63], ['Б', 32.05, 54.78], ['В', 35.9, 56.86], ['Г', 39.7, 54.63], ['Д', 44, 56.33]] },
  // Псков – В, Новгород – А
  cmap_nw: { box: [22, 40, 54.5, 61.2], marks: [['А', 31.27, 58.52], ['Б', 28.19, 59.37], ['В', 28.33, 57.82], ['Г', 28.78, 55.48], ['Д', 35.9, 56.86]] },
  // река Дон – Г, Азов – А
  cmap_south: { box: [29, 52, 43.2, 53.5], marks: [['А', 39.42, 47.1], ['Б', 44.5, 48.7], ['В', 34.8, 47.65], ['Г', 41.3, 49.65], ['Д', 48.03, 46.35]] },
  // Киев – Д, Полоцк – Б
  cmap_west: { box: [23, 40, 48.3, 57.4], marks: [['А', 32.05, 54.78], ['Б', 28.78, 55.48], ['В', 33.87, 51.33], ['Г', 36.25, 54.52], ['Д', 30.52, 50.45]] },
  // Белое море – А, река Кама – Г
  cmap_north: { box: [27, 60, 53.6, 68.6], marks: [['А', 37.3, 65.6], ['Б', 31.5, 60.9], ['В', 43.6, 62.7], ['Г', 56.3, 58.6], ['Д', 49.3, 54.6]] },
  // Уральские горы – В, Иртыш – А
  cmap_siberia: { box: [46, 90, 50, 68.5], marks: [['А', 74, 56.2], ['Б', 67, 62], ['В', 59.4, 60.3], ['Г', 56.3, 58.3], ['Д', 91.6, 59.5]] },
  // река Амур – Б, река Лена – Г
  cmap_east: { box: [84, 146, 43, 74], marks: [['А', 89.5, 62.5], ['Б', 131, 47.9], ['В', 107.5, 53.5], ['Г', 117, 60.2], ['Д', 147 - 4, 56]] },
};

function contourSvg(type) {
  const c = CONTOURS[type];
  if (!c) return '';
  const m = baseMap(c.box);
  let s = type === 'cmap_siberia' || type === 'cmap_north' ? mountains(m) : '';
  s += c.marks.map(([ch, lon, lat]) => { const [x, y] = m.P(lon, lat); return badge(x, y, ch, 11); }).join('');
  return mapSvgOf(m, s, 'Контурная карта: буквами отмечены объекты');
}

// =====================================================================
// ПАМЯТНИКИ КУЛЬТУРЫ: карточка 216×170, рисунок стоит на линии y = 0
// =====================================================================
const cross = (x, y, s = 7) => line(x, y, x, y - s, 1.2) + line(x - s * 0.35, y - s * 0.68, x + s * 0.35, y - s * 0.68, 1.2);
// луковичная глава: x – центр, y – низ, r – полуширина
const onion = (x, y, r, fill = '#e8e8e8') => path(
  `M${r1(x - r * 0.65)} ${r1(y)}C${r1(x - r * 1.5)} ${r1(y - r * 1.1)} ${r1(x - r * 0.1)} ${r1(y - r * 1.5)} ${r1(x)} ${r1(y - r * 2.3)}C${r1(x + r * 0.1)} ${r1(y - r * 1.5)} ${r1(x + r * 1.5)} ${r1(y - r * 1.1)} ${r1(x + r * 0.65)} ${r1(y)}Z`, fill) + cross(x, y - r * 2.3);
const helmet = (x, y, r, fill = '#f2d67a') => path(
  `M${r1(x - r)} ${r1(y)}C${r1(x - r)} ${r1(y - r * 1.1)} ${r1(x - r * 0.2)} ${r1(y - r)} ${r1(x)} ${r1(y - r * 1.6)}C${r1(x + r * 0.2)} ${r1(y - r)} ${r1(x + r)} ${r1(y - r * 1.1)} ${r1(x + r)} ${r1(y)}Z`, fill) + cross(x, y - r * 1.6);
const arch = (x, y, w, h, fill = '#fff') => path(`M${r1(x)} ${r1(y)}V${r1(y - h + w / 2)}A${r1(w / 2)} ${r1(w / 2)} 0 0 1 ${r1(x + w)} ${r1(y - h + w / 2)}V${r1(y)}Z`, fill, 1.1);
const kokoshniks = (x, y, w, n, fill = '#fff') => {
  const d = w / n;
  return Array.from({ length: n }, (_, i) => path(`M${r1(x + i * d)} ${r1(y)}A${r1(d / 2)} ${r1(d / 2)} 0 0 1 ${r1(x + (i + 1) * d)} ${r1(y)}Z`, fill, 1.1)).join('');
};
const merlons = (x, y, w, n) => {
  const d = w / n;
  return Array.from({ length: n }, (_, i) => poly([[x + i * d + 1, y], [x + i * d + 1, y - 7], [x + i * d + d * 0.45, y - 4], [x + i * d + d * 0.9, y - 7], [x + i * d + d * 0.9, y]], '#fff', 1)).join('');
};

const GLYPH = {
  // Покровский собор: девять глав – центральный шатёр и восемь глав вокруг
  pokrov: (x, y) => {
    let s = rect(x - 72, y - 18, 144, 18, '#eee');
    for (let i = -3; i <= 3; i += 1) s += arch(x + i * 19 - 6, y, 12, 13);
    s += rect(x - 9, y - 66, 18, 48) + kokoshniks(x - 13, y - 66, 26, 3) + poly([[x - 11, y - 73], [x, y - 108], [x + 11, y - 73]], '#ddd') + onion(x, y - 107, 4.5);
    // задний ряд: четыре малые главы
    [[-24, 66], [24, 66], [-43, 52], [43, 52]].forEach(([dx, h], i) => {
      s += rect(x + dx - 7, y - h, 14, h - 18) + kokoshniks(x + dx - 9, y - h, 18, 2) + onion(x + dx, y - h - 6, i < 2 ? 7 : 8, i % 2 ? '#bbb' : '#eee');
    });
    // передний ряд: четыре крупные главы
    [[-62, 46], [62, 46], [-18, 38], [18, 38]].forEach(([dx, h], i) => {
      s += rect(x + dx - 9, y - h, 18, h - 18) + kokoshniks(x + dx - 11, y - h, 22, 2) + onion(x + dx, y - h - 8, 10, i % 2 ? '#eee' : '#ccc');
    });
    return s;
  },
  // Вознесение в Коломенском: высокое основание, галерея, восьмерик, один шатёр
  kolomenskoe: (x, y) => {
    let s = rect(x - 58, y - 16, 116, 16, '#eee');
    for (let i = -2; i <= 2; i += 1) s += arch(x + i * 22 - 8, y, 16, 13);
    s += pline([[x - 58, y - 16], [x - 58, y - 25], [x - 34, y - 25]]) + pline([[x + 58, y - 16], [x + 58, y - 25], [x + 34, y - 25]]);
    s += rect(x - 30, y - 50, 60, 34) + rect(x - 20, y - 64, 40, 14) + kokoshniks(x - 30, y - 50, 60, 4) + kokoshniks(x - 22, y - 64, 44, 3);
    s += arch(x - 5, y - 16, 10, 22);
    s += poly([[x - 19, y - 71], [x - 4, y - 122], [x + 4, y - 122], [x + 19, y - 71]], '#f4f4f4') + line(x - 7, y - 71, x - 1.5, y - 122, 1) + line(x + 7, y - 71, x + 1.5, y - 122, 1);
    s += rect(x - 4, y - 129, 8, 7) + helmet(x, y - 129, 5, '#ddd');
    return s;
  },
  // Покрова в Филях: ярусы, сужающиеся кверху, одна глава наверху
  pokrova_fili: (x, y) => {
    let s = rect(x - 60, y - 20, 120, 20, '#eee');
    for (let i = -2; i <= 2; i += 1) s += arch(x + i * 23 - 8, y, 16, 15);
    s += poly([[x - 78, y], [x - 60, y - 20], [x - 60, y]], '#ddd');
    s += rect(x - 34, y - 50, 68, 30) + onion(x - 43, y - 34, 6, '#f2d67a') + onion(x + 43, y - 34, 6, '#f2d67a') + rect(x - 49, y - 34, 12, 14) + rect(x + 37, y - 34, 12, 14);
    s += rect(x - 23, y - 74, 46, 24) + rect(x - 16, y - 94, 32, 20) + rect(x - 9, y - 108, 18, 14);
    s += kokoshniks(x - 34, y - 50, 68, 5) + kokoshniks(x - 23, y - 74, 46, 4) + kokoshniks(x - 16, y - 94, 32, 3);
    s += [[-22, -26], [-5, -26], [12, -26], [-5, -55], [-4, -77]].map(([dx, dy], i) => arch(x + dx, y + dy, i < 3 ? 10 : 9, i < 3 ? 16 : 14)).join('');
    s += onion(x, y - 108, 7, '#f2d67a');
    return s;
  },
  // Теремной дворец: уступчатые этажи, высокие крыши, наличники
  terem: (x, y) => {
    let s = rect(x - 80, y - 28, 160, 28, '#eee') + rect(x - 66, y - 52, 132, 24) + rect(x - 52, y - 76, 104, 24);
    s += rect(x - 30, y - 94, 60, 18);
    s += poly([[x - 56, y - 76], [x - 42, y - 86], [x + 42, y - 86], [x + 56, y - 76]], '#ccc');
    s += rect(x - 30, y - 94, 60, 8) + poly([[x - 35, y - 94], [x - 18, y - 114], [x + 18, y - 114], [x + 35, y - 94]], '#bbb');
    s += line(x - 18, y - 114, x + 18, y - 114, 2.5) + line(x, y - 114, x, y - 124) + poly([[x, y - 124], [x + 9, y - 121], [x, y - 118]], '#fff', 1);
    for (let i = -4; i <= 4; i += 1) s += arch(x + i * 17 - 5, y - 6, 10, 17);
    for (let i = -3; i <= 3; i += 1) s += rect(x + i * 18 - 4, y - 46, 8, 13) + poly([[x + i * 18 - 6, y - 46], [x + i * 18, y - 51], [x + i * 18 + 6, y - 46]], '#fff', 1);
    for (let i = -2; i <= 2; i += 1) s += rect(x + i * 19 - 4, y - 70, 8, 12) + kokoshniks(x + i * 19 - 6, y - 70, 12, 1);
    return s;
  },
  // Смоленская крепостная стена: прясла с зубцами и мощные башни
  smolensk_kreml: (x, y) => {
    let s = poly([[x - 88, y - 8], [x - 46, y - 20], [x, y - 12], [x + 46, y - 24], [x + 88, y - 14], [x + 88, y], [x - 88, y]], '#ddd');
    s += poly([[x - 72, y - 10], [x - 72, y - 46], [x + 72, y - 56], [x + 72, y - 16]], '#f4f4f4') + merlons(x - 70, y - 46, 46, 5);
    s += merlons(x + 6, y - 52, 46, 5);
    for (let i = -3; i <= 3; i += 1) s += rect(x + i * 17 - 2, y - 36 - i, 4, 8, '#555', 0.8);
    [[-70, 66], [0, 78], [70, 72]].forEach(([dx, h]) => {
      s += rect(x + dx - 16, y - h, 32, h - 8) + rect(x + dx - 19, y - h - 8, 38, 8) + merlons(x + dx - 19, y - h - 8, 38, 4);
      s += poly([[x + dx - 17, y - h - 15], [x + dx, y - h - 38], [x + dx + 17, y - h - 15]], '#bbb');
      s += rect(x + dx - 3, y - h + 12, 6, 9, '#555', 0.8) + rect(x + dx - 3, y - h + 34, 6, 9, '#555', 0.8);
    });
    return s;
  },
  // Ростовский кремль: стены с круглыми башнями, за ними пятиглавый собор и церковь
  rostov_kreml: (x, y) => {
    let s = '';
    s += rect(x - 30, y - 78, 60, 48) + kokoshniks(x - 30, y - 78, 60, 3);
    [[-22, 84, 7], [22, 84, 7], [0, 90, 10]].forEach(([dx, h, r]) => { s += rect(x + dx - r * 0.7, y - h - 6, r * 1.4, h - 72) + onion(x + dx, y - h - 6, r, '#ddd'); });
    s += rect(x - 58, y - 68, 20, 40) + onion(x - 48, y - 68, 8, '#ddd') + rect(x + 40, y - 62, 20, 34) + onion(x + 50, y - 62, 8, '#ddd');
    s += rect(x - 66, y - 36, 132, 36, '#f4f4f4');
    for (let i = -5; i <= 5; i += 1) s += rect(x + i * 11 - 2, y - 30, 4, 7, '#555', 0.8);
    s += arch(x - 9, y, 18, 22, '#ddd');
    [-70, 70].forEach((dx) => { s += rect(x + dx - 14, y - 52, 28, 52) + line(x + dx - 5, y - 52, x + dx - 5, y, 0.8) + line(x + dx + 5, y - 52, x + dx + 5, y, 0.8) + helmet(x + dx, y - 52, 15, '#bbb'); });
    return s;
  },
  // Успенский собор: пять крупных глав в ряд-квадрат, гладкие стены, пояс арок
  uspensky: (x, y) => {
    let s = '';
    [[-42, 76, 10], [42, 76, 10], [-18, 84, 11], [18, 84, 11]].forEach(([dx, h, r]) => { s += rect(x + dx - r * 0.8, y - h, r * 1.6, h - 60) + helmet(x + dx, y - h, r); });
    s += rect(x - 14, y - 96, 28, 36) + helmet(x, y - 96, 15);
    s += rect(x - 60, y - 62, 120, 62) + kokoshniks(x - 60, y - 62, 120, 4);
    for (let i = 0; i < 12; i += 1) s += arch(x - 60 + i * 10, y - 26, 10, 14);
    s += line(x - 30, y - 62, x - 30, y) + line(x + 30, y - 62, x + 30, y) + line(x, y - 62, x, y - 40);
    s += arch(x - 11, y, 22, 24, '#ddd') + [-47, -20, 14, 41].map((dx) => arch(x + dx, y - 42, 6, 15, '#555')).join('');
    return s;
  },
  // Архангельский собор: пять глав и большие «раковины» в закомарах
  arkhangelsky: (x, y) => {
    let s = '';
    [[-38, 84, 10], [34, 84, 10], [-16, 92, 10], [14, 92, 10]].forEach(([dx, h, r]) => { s += rect(x + dx - r * 0.8, y - h, r * 1.6, h - 62) + helmet(x + dx, y - h, r, '#ddd'); });
    s += rect(x - 14, y - 100, 28, 36) + helmet(x, y - 100, 14, '#f2d67a');
    s += rect(x - 58, y - 56, 116, 56) + rect(x - 62, y - 62, 124, 7, '#eee');
    for (let i = 0; i < 4; i += 1) {
      const cx = x - 58 + i * 29 + 14.5;
      s += path(`M${r1(cx - 14.5)} ${r1(y - 62)}A14.5 14.5 0 0 1 ${r1(cx + 14.5)} ${r1(y - 62)}Z`);
      for (let a = 30; a < 180; a += 30) s += line(cx, y - 62, cx - 12 * Math.cos(a * Math.PI / 180), y - 62 - 12 * Math.sin(a * Math.PI / 180), 0.9);
      if (i) s += line(cx - 14.5, y - 56, cx - 14.5, y);
    }
    s += arch(x - 10, y, 20, 26, '#ddd') + [-47, -19, 40].map((dx) => arch(x + dx, y - 30, 7, 16, '#555')).join('') + arch(x + 11, y - 30, 7, 16, '#555');
    return s;
  },
  // Книга с гравюрой и заставкой
  apostol: (x, y) => book(x, y, (s) => s
    + rect(x - 58, y - 92, 46, 70, '#fff') + rect(x - 52, y - 86, 34, 8, '#ddd', 1) + arch(x - 48, y - 30, 26, 46) + circ(x - 35, y - 63, 6) + path(`M${x - 46} ${y - 32}L${x - 41} ${y - 54}H${x - 29}L${x - 24} ${y - 32}Z`, '#ddd', 1)
    + rect(x + 10, y - 92, 46, 14, '#ddd') + [0, 1, 2, 3, 4, 5].map((i) => line(x + 14, y - 70 + i * 9, x + 52, y - 70 + i * 9, 1)).join('')),
  // Рукописный свод: строки и буквица
  domostroy: (x, y) => book(x, y, (s) => s
    + rect(x - 58, y - 90, 16, 18, '#ddd') + [0, 1, 2].map((i) => line(x - 38, y - 86 + i * 7, x - 12, y - 86 + i * 7, 1)).join('')
    + [0, 1, 2, 3, 4, 5].map((i) => line(x - 58, y - 63 + i * 8, x - 12, y - 63 + i * 8, 1)).join('')
    + [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => line(x + 12, y - 88 + i * 8, x + 56, y - 88 + i * 8, 1)).join('')),
  // Печатная книга по истории: титульный лист с рамкой
  sinopsis: (x, y) => book(x, y, (s) => s
    + [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => line(x - 56, y - 88 + i * 8, x - 12, y - 88 + i * 8, 1)).join('')
    + rect(x + 10, y - 94, 48, 76, '#fff') + rect(x + 16, y - 88, 36, 64, '#fff', 0.9) + arch(x + 24, y - 66, 20, 20, '#ddd') + [0, 1, 2, 3].map((i) => line(x + 21 + i * 2, y - 56 + i * 8, x + 47 - i * 2, y - 56 + i * 8, 1.2)).join('')),
  // Парадный портрет человека в раме
  parsuna: (x, y) => rect(x - 45, y - 122, 90, 122, '#ddd', 2) + rect(x - 37, y - 114, 74, 106)
    + path(`M${x - 33} ${y - 8}C${x - 32} ${y - 44} ${x - 18} ${y - 56} ${x} ${y - 56}C${x + 18} ${y - 56} ${x + 32} ${y - 44} ${x + 33} ${y - 8}Z`, '#eee')
    + pline([[x - 8, y - 55], [x, y - 40], [x + 8, y - 55]]) + line(x, y - 40, x, y - 8) + [-30, -22, -14].map((d) => circ(x, y + d, 2, '#555', 0.8)).join('')
    + circ(x, y - 74, 15) + circ(x - 5, y - 76, 1.3, INK, 0.5) + circ(x + 5, y - 76, 1.3, INK, 0.5) + line(x, y - 74, x, y - 69, 1) + pline([[x - 5, y - 65], [x, y - 64], [x + 5, y - 65]], 1)
    + path(`M${x - 16} ${y - 85}Q${x} ${y - 108} ${x + 16} ${y - 85}Z`, '#bbb') + rect(x - 18, y - 88, 36, 6, '#888') + line(x, y - 108, x, y - 101),
  // Икона: лик на плате (убрусе)
  spas: (x, y) => icon(x, y, circ(x, y - 68, 27, '#f2d67a') + line(x, y - 95, x, y - 89) + line(x - 27, y - 68, x - 20, y - 68) + line(x + 20, y - 68, x + 27, y - 68)
    + path(`M${x - 13} ${y - 76}C${x - 14} ${y - 92} ${x + 14} ${y - 92} ${x + 13} ${y - 76}C${x + 17} ${y - 58} ${x + 12} ${y - 42} ${x} ${y - 36}C${x - 12} ${y - 42} ${x - 17} ${y - 58} ${x - 13} ${y - 76}Z`, '#fff')
    + circ(x - 5, y - 70, 1.5, INK, 0.5) + circ(x + 5, y - 70, 1.5, INK, 0.5) + pline([[x - 9, y - 74], [x - 2, y - 74]], 1) + pline([[x + 2, y - 74], [x + 9, y - 74]], 1) + line(x, y - 69, x, y - 60, 1) + pline([[x - 6, y - 54], [x, y - 56], [x + 6, y - 54]], 1.2)
    + pline([[x - 40, y - 110], [x - 30, y - 96], [x - 34, y - 60], [x - 38, y - 14]], 1) + pline([[x + 40, y - 110], [x + 30, y - 96], [x + 34, y - 60], [x + 38, y - 14]], 1) + pline([[x - 22, y - 14], [x - 16, y - 28], [x, y - 20], [x + 16, y - 28], [x + 22, y - 14]], 1)),
  // Икона: три ангела вокруг стола с чашей
  troitca: (x, y) => icon(x, y, [[-25, -70], [0, -88], [25, -70]].map(([dx, dy]) => circ(x + dx, y + dy - 0, 13, '#f2d67a') + circ(x + dx, y + dy + 1, 7)
    + path(`M${x + dx - 6} ${y + dy + 10}L${x + dx - 14} ${y + dy + 46}H${x + dx + 14}L${x + dx + 6} ${y + dy + 10}Z`, '#eee', 1)).join('')
    + rect(x - 22, y - 40, 44, 28, '#fff') + path(`M${x - 9} ${y - 40}Q${x} ${y - 28} ${x + 9} ${y - 40}Z`, '#bbb', 1.1)),
};
function book(x, y, pages) {
  const base = path(`M${x - 72} ${y - 4}V${y - 102}Q${x - 36} ${y - 112} ${x} ${y - 98}Q${x + 36} ${y - 112} ${x + 72} ${y - 102}V${y - 4}Q${x + 36} ${y - 14} ${x} ${y}Q${x - 36} ${y - 14} ${x - 72} ${y - 4}Z`, '#f7f1de', 1.6)
    + line(x, y - 98, x, y);
  return pages(base);
}
function icon(x, y, inner) {
  return rect(x - 52, y - 122, 104, 122, '#ddd', 2) + rect(x - 43, y - 113, 86, 104, '#fff') + inner;
}

const CULTURE_META = {
  pokrov: ['Собор Покрова на Рву', '', 'pokrov'],
  kolomenskoe: ['Церковь Вознесения', 'в Коломенском', 'kolomenskoe'],
  pokrova_fili: ['Церковь Покрова', 'в Филях', 'pokrova_fili'],
  terem: ['Теремной дворец', '', 'terem'],
  smolensk_kreml: ['Смоленская крепость', '', 'smolensk_kreml'],
  rostov_kreml: ['Ростовский кремль', '', 'rostov_kreml'],
  uspensky: ['Успенский собор', 'Московского Кремля', 'uspensky'],
  arkhangelsky: ['Архангельский собор', 'Московского Кремля', 'arkhangelsky'],
  apostol: ['«Апостол»', 'Ивана Фёдорова', 'apostol'],
  domostroy: ['«Домострой»', '', 'domostroy'],
  sinopsis: ['«Синопсис»', '', 'sinopsis'],
  parsuna: ['Портрет царя', 'Фёдора Алексеевича', 'parsuna'],
  spas: ['Икона «Спас Нерукотворный»', 'Симона Ушакова', 'spas'],
  spas_bez: ['Икона', '«Спас Нерукотворный»', 'spas'],
  troitca: ['Икона «Троица»', 'Андрея Рублёва', 'troitca'],
};

function cultureSetSvg(items) {
  const W = 216;
  const H = 178;
  const cards = (items ?? []).slice(0, 4).map((key, i) => {
    const [l1, l2, glyph] = CULTURE_META[key] ?? ['Памятник', '', 'domostroy'];
    const x = 2 + (i % 2) * (W + 4);
    const y = 2 + Math.floor(i / 2) * (H + 4);
    const cx = x + W / 2;
    return rect(x, y, W, H, '#fff', 1.4)
      + GLYPH[glyph](cx + (i % 2 ? 0 : 6), y + 138)
      + text(cx, y + (l2 ? 156 : 163), l1, 13, { anchor: 'middle', bold: true })
      + (l2 ? text(cx, y + 171, l2, 12, { anchor: 'middle' }) : '')
      + badge(x + 15, y + 15, String(i + 1), 11);
  }).join('');
  return svgWrap(440, 2 * H + 8, cards, 'Четыре изображения памятников культуры, пронумерованы');
}

// =====================================================================
// МЕМОРИАЛЫ: без подписей, чтобы не выдавать ответ
// =====================================================================
const DARK = '#555';
const star = (x, y, r, fill = '#ddd') => poly(Array.from({ length: 10 }, (_, i) => {
  const a = -Math.PI / 2 + (i * Math.PI) / 5;
  const rr = i % 2 ? r * 0.42 : r;
  return [x + rr * Math.cos(a), y + rr * Math.sin(a)];
}), fill, 1.2);
const flame = (x, y) => path(`M${x - 16} ${y}C${x - 26} ${y - 22} ${x - 6} ${y - 28} ${x - 10} ${y - 48}C${x + 2} ${y - 36} ${x + 2} ${y - 56} ${x + 8} ${y - 70}C${x + 8} ${y - 46} ${x + 30} ${y - 30} ${x + 16} ${y}Z`, '#f2b04a', 1.6)
  + path(`M${x - 6} ${y}C${x - 10} ${y - 14} ${x + 2} ${y - 18} ${x + 2} ${y - 30}C${x + 12} ${y - 18} ${x + 12} ${y - 8} ${x + 7} ${y}Z`, '#ffe27a', 1);

const MEMORIAL = {
  // Женщина с поднятым мечом на кургане, полуоборот и развевающийся шарф
  memorial_mamaev: () => path('M20 232Q140 196 190 182Q220 172 250 182Q310 200 420 232Z', '#e4e9dc')
    + line(218, 232, 218, 190, 1) + line(232, 232, 224, 190, 1)
    + path('M196 182L206 136L200 110L212 92L236 92L246 112L238 134L262 182L240 178L224 150L214 182Z', '#ccc', 1.6)
    + circ(222, 78, 11, '#ccc', 1.6)
    + path('M210 74Q190 66 168 76Q188 80 196 90Q180 92 170 102Q196 98 214 88Z', '#bbb', 1.3)
    + path('M232 96L258 80L268 56L276 60L266 88L240 110Z', '#ccc', 1.6)
    + path('M212 96L182 112L162 104L164 96L184 100L208 86Z', '#ccc', 1.6)
    + path('M267 58L276 10L281 8L283 14L275 60Z', '#eee', 1.6) + line(262, 56, 282, 61, 4),
  // Плита с каской, веткой и знаменем; звезда с огнём
  memorial_eternal: () => rect(40, 190, 360, 24, '#bbb') + rect(60, 168, 320, 22, '#ddd')
    + poly([[150, 168], [180, 138], [320, 138], [300, 168]], '#888')
    + path('M300 138Q330 120 372 140L352 168Q330 150 302 160Z', '#999', 1.4)
    + path('M236 138C236 102 300 102 300 138L308 142H230Z', '#666', 1.6) + star(268, 122, 8, '#eee')
    + pline([[176, 136], [200, 122], [232, 118]], 1.6) + [[184, 128], [198, 119], [214, 116]].map(([x, y]) => path(`M${x} ${y}q4 -14 16 -12q-2 12 -16 12Z`, '#ccc', 1)).join('')
    + star(100, 148, 34, '#ddd') + flame(100, 148),
  // Женская фигура с гирляндой из дубовых листьев, позади стела-стена
  memorial_piskarev: () => rect(30, 120, 380, 74, '#eee') + [0, 1, 2, 3].map((i) => rect(44 + i * 34, 134, 26, 46, '#ddd', 1) + rect(268 + i * 34, 134, 26, 46, '#ddd', 1)).join('')
    + rect(10, 212, 420, 14, '#ccc') + rect(186, 168, 68, 44, '#ddd')
    + path('M196 168L208 96L204 72L214 62H228L238 72L234 96L246 168Z', '#bbb', 1.6) + circ(221, 48, 12, '#bbb', 1.6)
    + pline([[208, 74], [184, 100], [166, 92]], 7, '#777') + pline([[234, 74], [258, 100], [276, 92]], 7, '#777')
    + pline([[166, 92], [184, 112], [204, 122], [221, 124], [238, 122], [258, 112], [276, 92]], 3, DARK)
    + [[170, 98], [181, 109], [195, 118], [210, 123], [224, 125], [238, 122], [251, 116], [263, 107], [272, 97]].map(([x, y]) => circ(x, y, 5.5, '#ddd', 1.1)).join(''),
  // Звонница: белая четырёхгранная башня с проёмами, колоколом и куполом
  memorial_kursk: () => path('M20 224Q220 208 420 224', '#fff', 1.6)
    + poly([[178, 218], [192, 70], [248, 70], [262, 218]], '#f6f6f6', 1.6)
    + arch(203, 218, 34, 66, '#ccc') + arch(206, 134, 28, 50, '#fff')
    + path('M212 122Q212 101 220 100Q228 101 228 122L232 126H208Z', '#999', 1.3) + circ(220, 129, 3, DARK, 1)
    + rect(188, 60, 64, 10) + helmet(220, 60, 22, '#f2d67a') + [58, 104, 336, 384].map((x) => line(x, 218, x, 200, 2) + star(x, 196, 7)).join(''),
  // Брестская крепость: огромная голова воина на каменной глыбе и обелиск-штык
  memorial_brest: () => line(20, 222, 420, 222, 2)
    + poly([[40, 222], [52, 92], [96, 56], [214, 44], [268, 96], [262, 222]], '#ddd', 1.6)
    + path('M112 96Q158 62 208 92L214 128L200 140L202 178Q186 204 158 206Q128 200 116 172L118 140L106 128Z', '#f4f4f4', 1.8)
    + pline([[118, 116], [146, 110], [156, 116]], 3) + pline([[168, 116], [182, 108], [204, 114]], 3) + circ(138, 124, 3, INK, 1) + circ(186, 122, 3, INK, 1)
    + pline([[162, 122], [156, 154], [170, 156]], 1.6) + pline([[140, 176], [162, 170], [184, 176]], 2.6) + pline([[112, 96], [150, 100], [208, 92]], 1.6)
    + poly([[330, 222], [344, 60], [350, 8], [356, 60], [370, 222]], '#eee', 1.6) + line(350, 14, 350, 218, 1.2),
  // Аллея городов-героев: ряд каменных блоков со звёздами
  memorial_city: () => line(16, 190, 424, 190, 2)
    + [0, 1, 2, 3, 4].map((i) => {
      const x = 30 + i * 80;
      return rect(x - 4, 176, 68, 14, '#bbb') + poly([[x, 176], [x + 6, 112], [x + 54, 112], [x + 60, 176]], '#ddd', 1.6) + star(x + 30, 138, 15, '#f2d67a')
        + line(x + 14, 164, x + 46, 164, 3, DARK)
        + path(`M${x + 20} 108q10 -22 20 0Z`, '#999', 1.1);
    }).join(''),
  // «Тыл – фронту»: рабочий передаёт воину большой меч
  memorial_tyl: () => path('M30 232L96 190H344L410 232Z', '#ddd', 1.6)
    // рабочий в фартуке (слева)
    + path('M112 190L128 134L122 92L136 78H158L168 92L162 134L176 190H156L145 146L134 190Z', '#ccc', 1.6) + circ(147, 62, 14, '#ccc', 1.6) + path('M132 100H162L168 160H128Z', '#999', 1.2)
    // воин в каске и плащ-палатке (справа)
    + path('M266 190L282 134L276 92L288 78H310L322 92L314 134L330 190H310L298 146L288 190Z', '#bbb', 1.6) + path('M316 84Q350 100 356 164L318 138Z', '#999', 1.4)
    + circ(298, 62, 13, '#bbb', 1.6) + path('M281 60Q283 40 298 40Q313 40 317 60Z', '#777', 1.4)
    // руки и меч, поднятый вверх
    + pline([[160, 94], [188, 106], [214, 96]], 8, '#777') + pline([[280, 94], [252, 104], [224, 92]], 8, '#777')
    + path('M213 90L213 22L220 8L227 22L227 90Z', '#eee', 1.6) + line(220, 24, 220, 86, 1) + line(204, 93, 236, 93, 5) + line(220, 96, 220, 114, 6),
  // Знамя над куполом здания в Берлине
  memorial_reichstag: () => line(16, 222, 424, 222, 2)
    + rect(60, 150, 320, 72, '#eee') + rect(52, 140, 336, 12) + rect(60, 118, 52, 22, '#ddd') + rect(328, 118, 52, 22, '#ddd')
    + [0, 1, 2, 3, 4, 5].map((i) => rect(168 + i * 19, 158, 9, 64)).join('') + poly([[160, 152], [220, 118], [286, 152]], '#ddd', 1.6)
    + [78, 108, 138, 318, 348].map((x) => arch(x - 6, 212, 16, 40, '#999')).join('')
    + path('M176 120Q176 66 220 64Q264 66 264 120Z', '#fff', 1.8)
    + [192, 206, 220, 234, 248].map((x) => path(`M${x} 120Q${x} 80 220 65`, 'none', 1)).join('') + line(180, 100, 260, 100, 1)
    + rect(211, 52, 18, 12) + line(220, 52, 220, 8, 3) + path('M222 10Q246 2 262 12Q280 22 298 12V38Q280 48 262 38Q246 28 222 36Z', '#c4183c', 1.6) + star(233, 22, 6, '#ffe27a'),
};

function memorialSvg(type) {
  const draw = MEMORIAL[type];
  if (!draw) return '';
  return svgWrap(440, 240, rect(1, 1, 438, 238, '#fff', 1.4) + draw(), 'Рисунок памятника');
}

export function svgZadaniya(task) {
  if (!task || !task.svgType) return '';
  if (MAPS[task.svgType]) return MAPS[task.svgType]();
  if (task.svgType.startsWith('cmap_')) return contourSvg(task.svgType);
  if (task.svgType === 'culture_set') return cultureSetSvg(task.svgItems);
  if (task.svgType.startsWith('memorial_')) return memorialSvg(task.svgType);
  return '';
}
