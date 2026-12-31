// Координатная карта Руси и Европы IX–XV веков (равнопромежуточная проекция: x от долготы, y от широты).
// Все элементы SVG строго из набора: rect, line, polyline, polygon, circle, path, text.

const escAttr = (s) => String(s ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

// Контур Европы и соседних берегов (долгота, широта) – более 60 точек на основной материк.
export const EUROPE_COAST = [
  [-9.3, 38.7], [-9.2, 41.8], [-8.8, 43.3], [-4.5, 43.5], [-1.8, 43.4],
  [-1.5, 45.8], [-4.5, 48.2], [-1.8, 49.6], [1.6, 50.9], [4.1, 51.9],
  [5.2, 53.0], [8.6, 53.9], [9.0, 56.8], [10.6, 57.7], [10.9, 55.2],
  [12.5, 54.4], [14.5, 54.0], [18.6, 54.5], [21.1, 55.7], [22.8, 57.8],
  [24.1, 57.0], [23.8, 58.6], [24.8, 59.4], [28.2, 59.4], [30.2, 59.9],
  [28.5, 60.5], [24.9, 60.2], [21.5, 60.5], [21.5, 63.1], [24.5, 65.8],
  [20.2, 63.8], [18.0, 59.3], [16.5, 56.6], [13.0, 55.6], [11.9, 57.7],
  [10.7, 59.9], [5.3, 60.4], [6.5, 62.5], [10.4, 63.4], [15.5, 68.2],
  [20.0, 69.5], [26.0, 70.8], [32.0, 69.5], [40.0, 67.5], [35.0, 65.0],
  [40.5, 64.5], [44.0, 67.0], [52.0, 68.0], [60.0, 68.5], [60.0, 36.0],
  [53.0, 36.0], [49.0, 37.5], [41.5, 41.6], [36.0, 41.3], [31.5, 41.3],
  [29.0, 41.0], [26.2, 39.8], [26.8, 37.5], [23.7, 38.0], [22.5, 36.8],
  [20.0, 39.6], [19.4, 42.0], [16.5, 43.5], [13.8, 45.6], [12.3, 45.4],
  [14.2, 42.4], [18.5, 40.2], [16.0, 38.0], [14.2, 40.8], [12.2, 41.9],
  [9.0, 44.4], [5.4, 43.3], [3.1, 42.4], [2.2, 41.4], [-0.4, 39.5],
  [-1.0, 37.6], [-5.4, 36.1], [-9.3, 38.7],
];

// Британские острова
export const BRITAIN_COAST = [
  [-5.5, 50.1], [-3.0, 50.7], [1.4, 51.3], [1.7, 52.6], [-0.4, 54.0],
  [-1.8, 55.6], [-2.1, 57.5], [-4.8, 58.5], [-5.5, 56.5], [-4.5, 54.5],
  [-3.0, 53.4], [-4.8, 52.0], [-5.5, 50.1],
];

// Чёрное и Азовское моря (вырез поверх суши)
export const BLACK_SEA = [
  [27.5, 42.2], [28.6, 43.2], [29.7, 45.2], [30.7, 46.5], [32.6, 46.2],
  [33.5, 44.6], [34.2, 44.4], [36.5, 45.3], [37.5, 45.2], [39.5, 47.2],
  [38.2, 46.9], [36.6, 46.5], [35.0, 46.0], [36.5, 45.4], [38.0, 44.6],
  [39.7, 43.6], [41.6, 41.6], [38.4, 41.0], [35.2, 41.9], [31.5, 41.3],
  [29.0, 41.2], [27.5, 42.2],
];

// Каспийское море
export const CASPIAN_SEA = [
  [47.6, 46.2], [49.2, 46.9], [52.0, 46.6], [53.2, 44.5], [52.6, 42.0],
  [53.8, 39.5], [52.5, 37.0], [49.2, 37.4], [49.9, 40.4], [48.6, 42.1],
  [47.5, 43.0], [47.6, 46.2],
];

// Балтийское море (упрощённо, чтобы не сливалось с заливами)
export const LADOGA_LAKE = [
  [30.2, 60.1], [31.0, 61.2], [32.6, 61.1], [32.8, 60.1], [31.1, 59.9], [30.2, 60.1],
];

export const CHUDSKOE_LAKE = [
  [27.2, 59.0], [27.8, 58.9], [28.0, 58.0], [27.5, 57.8], [27.1, 58.4], [27.2, 59.0],
];

export const ILMEN_LAKE = [
  [31.0, 58.4], [31.5, 58.4], [31.6, 58.1], [31.1, 58.1], [31.0, 58.4],
];

// Реки (набор ломаных lon/lat)
export const RIVERS = {
  volga: [
    [32.5, 57.2], [34.3, 56.3], [35.9, 56.9], [37.1, 56.7], [38.9, 58.0],
    [39.9, 57.6], [42.2, 57.4], [44.0, 56.3], [46.5, 56.1], [49.1, 55.8],
    [48.4, 54.3], [50.1, 53.2], [47.8, 52.0], [46.0, 51.5], [44.5, 48.7],
    [46.8, 47.4], [48.0, 46.3],
  ],
  dnieper: [
    [33.7, 55.8], [32.0, 54.8], [30.3, 54.5], [30.6, 52.9], [30.5, 50.4],
    [32.1, 49.4], [33.4, 49.1], [35.0, 48.5], [35.1, 47.8], [33.9, 46.8],
    [32.6, 46.6],
  ],
  don: [
    [38.3, 54.0], [38.9, 53.6], [39.2, 51.7], [40.2, 50.2], [42.0, 49.5],
    [43.6, 48.6], [42.1, 47.7], [39.7, 47.2],
  ],
  oka: [
    [36.1, 53.0], [36.3, 54.5], [37.4, 54.9], [39.7, 54.6], [41.5, 54.9],
    [42.1, 55.6], [44.0, 56.3],
  ],
  klyazma: [
    [37.5, 56.0], [39.0, 55.9], [40.4, 56.1], [42.0, 56.2], [42.8, 56.1],
  ],
  neva: [
    [31.0, 60.0], [30.3, 59.9],
  ],
  volkhov: [
    [31.3, 58.5], [31.9, 59.1], [32.3, 60.1],
  ],
  dvina: [
    [32.2, 56.8], [30.2, 55.2], [28.8, 55.5], [26.5, 55.9], [24.1, 57.0],
  ],
  kama: [
    [53.8, 58.2], [56.2, 58.0], [54.0, 56.5], [52.4, 55.7], [49.4, 55.4],
  ],
  ugra: [
    [34.2, 54.7], [35.4, 54.8], [36.2, 54.5],
  ],
  nepryadva: [
    [38.1, 53.7], [38.7, 53.6],
  ],
  rhine: [
    [8.2, 46.8], [7.6, 47.6], [8.3, 49.0], [7.6, 50.3], [6.9, 50.9], [4.5, 51.9],
  ],
  danube: [
    [8.5, 48.0], [11.6, 48.8], [13.5, 48.6], [16.4, 48.2], [19.0, 47.5],
    [20.5, 44.8], [23.8, 43.9], [27.0, 44.1], [29.6, 45.2],
  ],
  seine: [
    [4.4, 47.5], [2.4, 48.9], [1.1, 49.4], [0.1, 49.5],
  ],
  vistula: [
    [19.9, 50.0], [21.0, 52.2], [19.7, 52.5], [18.6, 53.0], [18.6, 54.4],
  ],
};

// Координаты исторических городов и объектов (lon, lat)
export const PLACES = {
  kiev: { name: 'Киев', lon: 30.52, lat: 50.45 },
  novgorod: { name: 'Новгород', lon: 31.27, lat: 58.52 },
  vladimir: { name: 'Владимир', lon: 40.41, lat: 56.13 },
  moscow: { name: 'Москва', lon: 37.62, lat: 55.75 },
  smolensk: { name: 'Смоленск', lon: 32.04, lat: 54.78 },
  chernigov: { name: 'Чернигов', lon: 31.29, lat: 51.50 },
  pskov: { name: 'Псков', lon: 28.35, lat: 57.82 },
  polotsk: { name: 'Полоцк', lon: 28.77, lat: 55.49 },
  ryazan: { name: 'Рязань', lon: 39.74, lat: 54.63 },
  tver: { name: 'Тверь', lon: 35.91, lat: 56.86 },
  rostov: { name: 'Ростов', lon: 39.42, lat: 57.19 },
  suzdal: { name: 'Суздаль', lon: 40.45, lat: 56.42 },
  galich: { name: 'Галич', lon: 24.73, lat: 49.13 },
  bulgar: { name: 'Булгар', lon: 49.05, lat: 54.97 },
  kazan: { name: 'Казань', lon: 49.12, lat: 55.83 },
  saray: { name: 'Сарай', lon: 47.25, lat: 47.18 },
  constantinople: { name: 'Константинополь', lon: 28.98, lat: 41.01 },
  chersonesos: { name: 'Херсонес', lon: 33.49, lat: 44.61 },
  chudskoe: { name: 'Чудское озеро', lon: 27.55, lat: 58.65 },
  kulikovo: { name: 'Куликово поле', lon: 38.67, lat: 53.62 },
  kalka: { name: 'р. Калка', lon: 37.35, lat: 47.35 },
  ugra: { name: 'р. Угра', lon: 35.40, lat: 54.82 },
  neva: { name: 'р. Нева', lon: 30.65, lat: 59.82 },
  ladoga: { name: 'Ладога', lon: 32.30, lat: 60.00 },
  izborsk: { name: 'Изборск', lon: 27.86, lat: 57.71 },
  lyubech: { name: 'Любеч', lon: 30.66, lat: 51.70 },
  paris: { name: 'Париж', lon: 2.35, lat: 48.86 },
  aachen: { name: 'Ахен', lon: 6.08, lat: 50.78 },
  rome: { name: 'Рим', lon: 12.50, lat: 41.90 },
  london: { name: 'Лондон', lon: -0.12, lat: 51.51 },
  prague: { name: 'Прага', lon: 14.44, lat: 50.08 },
  venice: { name: 'Венеция', lon: 12.32, lat: 45.44 },
  jerusalem: { name: 'Иерусалим', lon: 35.21, lat: 31.77 },
};

// Проекции (вьюбокс карты)
export const VIEWS = {
  rus: { lonMin: 22, lonMax: 54, latMin: 40, latMax: 62, W: 360, H: 230, padL: 34, padR: 12, padT: 14, padB: 24 },
  rus_core: { lonMin: 24, lonMax: 52, latMin: 44, latMax: 62, W: 360, H: 230, padL: 34, padR: 12, padT: 14, padB: 24 },
  nw_rus: { lonMin: 24, lonMax: 38, latMin: 53, latMax: 62, W: 360, H: 230, padL: 34, padR: 12, padT: 14, padB: 24 },
  europe: { lonMin: -10, lonMax: 44, latMin: 36, latMax: 62, W: 360, H: 230, padL: 34, padR: 12, padT: 14, padB: 24 },
};

export function proekciya(viewKey = 'rus') {
  const v = VIEWS[viewKey] ?? VIEWS.rus;
  const plotW = v.W - v.padL - v.padR;
  const plotH = v.H - v.padT - v.padB;
  const project = (lon, lat) => {
    const x = v.padL + ((lon - v.lonMin) / (v.lonMax - v.lonMin)) * plotW;
    const y = v.padT + ((v.latMax - lat) / (v.latMax - v.latMin)) * plotH;
    return [Number(x.toFixed(1)), Number(y.toFixed(1))];
  };
  const unproject = (x, y) => {
    const lon = v.lonMin + ((x - v.padL) / plotW) * (v.lonMax - v.lonMin);
    const lat = v.latMax - ((y - v.padT) / plotH) * (v.latMax - v.latMin);
    return [lon, lat];
  };
  return { v, plotW, plotH, project, unproject };
}

function clipPts(pts, project) {
  return pts.map(([lon, lat]) => project(lon, lat).join(',')).join(' ');
}

function makePathFromLonLat(pts, project, close = false) {
  if (!pts.length) return '';
  const seg = pts.map(([lon, lat], i) => {
    const [x, y] = project(lon, lat);
    return `${i === 0 ? 'M' : 'L'}${x} ${y}`;
  }).join(' ');
  return close ? `${seg} Z` : seg;
}

// Простая защита от наезда подписей: сдвиг точки от границ карты.
function safeLabelPos(x, y, v, dx = 7, dy = -4) {
  let lx = x + dx;
  let ly = y + dy;
  let anchor = dx >= 0 ? 'start' : 'end';
  if (lx > v.W - v.padR - 42 && dx > 0) {
    lx = x - 7;
    anchor = 'end';
  }
  if (lx < v.padL + 32 && dx < 0) {
    lx = x + 7;
    anchor = 'start';
  }
  if (ly < v.padT + 12) ly = y + 12;
  if (ly > v.H - v.padB - 6) ly = y - 6;
  return { lx, ly, anchor };
}

/**
 * Рисует карту Руси/Европы строго из элементов: rect, line, polyline, polygon, circle, path, text.
 * Важно: без <g>, без <clipPath>, чтобы отлично печаталось на листах А4 через svgNaList!
 */
export function kartaSvg({
  view = 'rus',
  ariaLabel = 'Историческая карта с градусной сеткой и реками',
  rivers = ['volga', 'dnieper', 'don', 'oka', 'dvina', 'volkhov', 'neva'],
  routes = [],
  markers = [], // { id, lon, lat, label, kind: 'circle'|'dot'|'answer', dx, dy }
  userPoints = [], // { x, y, n }
  interactive = false,
  contour = false,
  taskId = '',
} = {}) {
  const { v, project } = proekciya(view);
  const xMin = v.padL;
  const xMax = v.W - v.padR;
  const yMin = v.padT;
  const yMax = v.H - v.padB;

  const clampPt = (x, y) => [
    Math.max(xMin, Math.min(xMax, x)),
    Math.max(yMin, Math.min(yMax, y)),
  ];
  const clampPoly = (pts) => pts.map(([lon, lat]) => clampPt(...project(lon, lat)).join(',')).join(' ');
  const clampLine = (pts) => {
    // Разбиваем линию на куски, попадающие внутрь рамки
    const segs = [];
    let cur = [];
    for (const [lon, lat] of pts) {
      const [x, y] = project(lon, lat);
      const inside = x >= xMin && x <= xMax && y >= yMin && y <= yMax;
      if (inside) {
        cur.push(`${x},${y}`);
      } else {
        if (cur.length > 1) segs.push(cur.join(' '));
        cur = [];
      }
    }
    if (cur.length > 1) segs.push(cur.join(' '));
    return segs;
  };

  const parts = [];
  // Фон моря
  parts.push(`<rect x="0" y="0" width="${v.W}" height="${v.H}" fill="#fff"/>`);
  parts.push(`<rect x="${xMin}" y="${yMin}" width="${xMax - xMin}" height="${yMax - yMin}" fill="${contour ? '#fff' : '#e6eef5'}" stroke="#222" stroke-width="1.2"/>`);

  // Суша (основной материк Европы + Британия)
  parts.push(`<polygon points="${clampPoly(EUROPE_COAST)}" fill="${contour ? '#fff' : '#f7f4ec'}" stroke="#555" stroke-width="1"/>`);
  if (view === 'europe') {
    parts.push(`<polygon points="${clampPoly(BRITAIN_COAST)}" fill="${contour ? '#fff' : '#f7f4ec'}" stroke="#555" stroke-width="1"/>`);
  }

  // Моря и озёра
  parts.push(`<polygon points="${clampPoly(BLACK_SEA)}" fill="${contour ? '#eee' : '#dce8f2'}" stroke="#666" stroke-width="0.9"/>`);
  parts.push(`<polygon points="${clampPoly(CASPIAN_SEA)}" fill="${contour ? '#eee' : '#dce8f2'}" stroke="#666" stroke-width="0.9"/>`);
  parts.push(`<polygon points="${clampPoly(LADOGA_LAKE)}" fill="${contour ? '#eee' : '#dce8f2'}" stroke="#666" stroke-width="0.8"/>`);
  parts.push(`<polygon points="${clampPoly(CHUDSKOE_LAKE)}" fill="${contour ? '#eee' : '#dce8f2'}" stroke="#666" stroke-width="0.8"/>`);
  parts.push(`<polygon points="${clampPoly(ILMEN_LAKE)}" fill="${contour ? '#eee' : '#dce8f2'}" stroke="#666" stroke-width="0.8"/>`);

  // Градусная сетка (подписана)
  const lonStep = view === 'nw_rus' ? 4 : 10;
  const latStep = view === 'nw_rus' ? 4 : 5;
  const lonStart = Math.ceil(v.lonMin / lonStep) * lonStep;
  const latStart = Math.ceil(v.latMin / latStep) * latStep;

  for (let lon = lonStart; lon <= v.lonMax; lon += lonStep) {
    const [x] = project(lon, v.latMin);
    parts.push(`<line x1="${x}" y1="${yMin}" x2="${x}" y2="${yMax}" stroke="#b8c0c8" stroke-width="0.6" stroke-dasharray="3,3"/>`);
    const label = lon === 0 ? '0°' : lon > 0 ? `${lon}° в.д.` : `${-lon}° з.д.`;
    parts.push(`<text x="${x}" y="${v.H - 6}" font-size="10.8" text-anchor="middle" fill="#444">${label}</text>`);
  }
  for (let lat = latStart; lat <= v.latMax; lat += latStep) {
    const [, y] = project(v.lonMin, lat);
    parts.push(`<line x1="${xMin}" y1="${y}" x2="${xMax}" y2="${y}" stroke="#b8c0c8" stroke-width="0.6" stroke-dasharray="3,3"/>`);
    parts.push(`<text x="${xMin - 4}" y="${(y + 3).toFixed(1)}" font-size="10.8" text-anchor="end" fill="#444">${lat}°</text>`);
  }

  // Реки
  for (const rKey of rivers) {
    const r = RIVERS[rKey];
    if (!r) continue;
    for (const seg of clampLine(r)) {
      parts.push(`<polyline points="${seg}" fill="none" stroke="${contour ? '#666' : '#4a7fa8'}" stroke-width="1.35"/>`);
    }
  }

  // Походы / торговые пути / границы
  for (const rt of routes) {
    const pts = rt.pts.map((p) => (Array.isArray(p) ? p : [PLACES[p].lon, PLACES[p].lat]));
    const color = rt.color ?? '#b30062';
    const dash = rt.dash ? ` stroke-dasharray="${rt.dash}"` : '';
    for (const seg of clampLine(pts)) {
      parts.push(`<polyline points="${seg}" fill="none" stroke="${color}" stroke-width="${rt.w ?? 2}"${dash}/>`);
    }
  }

  // Маркеры городов/объектов
  for (const m of markers) {
    const [x, y] = project(m.lon, m.lat);
    if (x < xMin || x > xMax || y < yMin || y > yMax) continue;
    if (m.kind === 'circle') {
      parts.push(`<circle cx="${x}" cy="${y}" r="8.5" fill="#fff3c9" stroke="#222" stroke-width="1.6"/>`);
      parts.push(`<text x="${x}" y="${(y + 3.2).toFixed(1)}" font-size="11.5" font-weight="700" text-anchor="middle" fill="#222">${escAttr(m.id)}</text>`);
    } else if (m.kind === 'answer') {
      parts.push(`<circle cx="${x}" cy="${y}" r="8" fill="#b30062" stroke="#222" stroke-width="1.4"/>`);
      parts.push(`<text x="${x}" y="${(y + 3.1).toFixed(1)}" font-size="11.0" font-weight="700" text-anchor="middle" fill="#fff">${escAttr(m.id)}</text>`);
      if (m.label) {
        const { lx, ly, anchor } = safeLabelPos(x, y, v, m.dx ?? 10, m.dy ?? -6);
        parts.push(`<text x="${lx}" y="${ly}" font-size="11.0" font-weight="700" text-anchor="${anchor}" fill="#b30062">${escAttr(m.label)}</text>`);
      }
    } else {
      parts.push(`<circle cx="${x}" cy="${y}" r="3.4" fill="#222"/>`);
      if (m.label) {
        const { lx, ly, anchor } = safeLabelPos(x, y, v, m.dx ?? 6, m.dy ?? -4);
        parts.push(`<text x="${lx}" y="${ly}" font-size="11.0" text-anchor="${anchor}" fill="#222">${escAttr(m.label)}</text>`);
      }
    }
  }

  // Пользовательские точки (для интерактивного № 3 на экране)
  for (const pt of userPoints) {
    parts.push(`<circle cx="${Number(pt.x).toFixed(1)}" cy="${Number(pt.y).toFixed(1)}" r="7" fill="none" stroke="#b30062" stroke-width="2"/>`);
    parts.push(`<circle cx="${Number(pt.x).toFixed(1)}" cy="${Number(pt.y).toFixed(1)}" r="2.2" fill="#b30062"/>`);
    parts.push(`<text x="${Number(pt.x).toFixed(1)}" y="${(Number(pt.y) - 9).toFixed(1)}" font-size="11.0" font-weight="700" text-anchor="middle" fill="#b30062">${escAttr(pt.n)}</text>`);
  }

  // Рамка поверх линий
  parts.push(`<rect x="${xMin}" y="${yMin}" width="${xMax - xMin}" height="${yMax - yMin}" fill="none" stroke="#222" stroke-width="1.2"/>`);

  const cls = interactive ? 'vishe-svg vishe-map is-interactive' : 'vishe-svg vishe-map';
  const dataAttr = interactive && taskId ? ` data-map-task="${escAttr(taskId)}" data-map-view="${escAttr(view)}"` : '';
  return `<svg class="${cls}" viewBox="0 0 ${v.W} ${v.H}" role="img" aria-label="${escAttr(ariaLabel)}"${dataAttr}>${parts.join('')}</svg>`;
}
