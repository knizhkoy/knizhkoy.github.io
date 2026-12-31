// Движок ВПР по географии 6 класс (официальное описание 2027 года):
// проверка ответов (включая отметку на контурной карте и частичные баллы 0/1/2),
// шкала оценок 2027 года, сборка вариантов, расчёт амплитуды и средней температуры,
// собственные SVG-схемы (только rect, line, polyline, polygon, circle, path, text).
import { META, TASKS, TYPE_ORDER, VARIANTS, WORLD_MAP_DATA } from './vprgeo6-dannye.js';

export const esc = (s) => String(s ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

export const sklonenie = (n, one, two, five) => {
  const a = Math.abs(Math.trunc(n)) % 100;
  const b = a % 10;
  if (a >= 11 && a <= 19) return five;
  if (b === 1) return one;
  if (b >= 2 && b <= 4) return two;
  return five;
};

export const ballySlovo = (n) => `${n} ${sklonenie(n, 'балл', 'балла', 'баллов')}`;

export const ocenkaPoBallam = (n, scale = META.scale) => {
  const x = Number(n);
  if (!Number.isInteger(x) || x < 0 || x > scale[3]) throw new Error('Некорректное число баллов');
  return 2 + scale.findIndex((limit) => x <= limit);
};

export const normOtvet = (raw) => String(raw ?? '')
  .trim()
  .toLowerCase()
  .replace(/ё/g, 'е')
  .replace(/−/g, '-')
  .replace(/,/g, '.')
  .replace(/°c|°|мм рт\. ст\.|мм|км²|км|м|дней|дня|день|‰/gi, '')
  .replace(/[.!]+$/, '')
  .replace(/\s+/g, '');

export function proveritOtvet(task, raw) {
  if (!task || !task.auto) return { verno: false, bally: 0, pusto: true };
  if (task.kind === 'map') {
    const s = String(raw ?? '').trim();
    if (!s) return { verno: false, bally: 0, pusto: true };
    const m = /(-?\d+(?:[.,]\d+)?)\s*[,;\s]\s*(-?\d+(?:[.,]\d+)?)/.exec(s);
    if (!m) return { verno: false, bally: 0, pusto: false };
    const lat = Number(m[1].replace(',', '.'));
    const lon = Number(m[2].replace(',', '.'));
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return { verno: false, bally: 0, pusto: false };
    const { targetLat, targetLon, tolDeg = 16 } = task.data;
    let dLon = Math.abs(lon - targetLon);
    if (dLon > 180) dLon = 360 - dLon;
    const dLat = Math.abs(lat - targetLat);
    const dist = Math.hypot(dLon, dLat);
    const verno = dist <= tolDeg;
    return { verno, bally: verno ? task.points : 0, pusto: false, dist: Math.round(dist) };
  }
  const u = normOtvet(raw);
  if (!u) return { verno: false, bally: 0, pusto: true };
  const want = normOtvet(task.answer);
  const verno = u === want;
  return { verno, bally: verno ? task.points : 0, pusto: false };
}

export function ocenitChastichno(task, rawPoints) {
  if (!task) return 0;
  const n = Math.trunc(Number(rawPoints));
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(task.points, n);
}

export function itogVariantBally(tasks, scores) {
  let sum = 0;
  tasks.forEach((t, i) => {
    sum += ocenitChastichno(t, scores[i]);
  });
  return sum;
}

export const summaBallov = (list) => list.reduce((acc, t) => acc + (t ? t.points : 0), 0);

const BY_ID = new Map(TASKS.map((t) => [t.id, t]));
export const zadaniePoId = (id) => BY_ID.get(id) ?? null;
export const zadaniyaPoTipu = (type) => TASKS.filter((t) => t.type === type);

export function gotovyyVariant(idx) {
  const i = Math.max(0, Math.min(VARIANTS.length - 1, Number(idx) || 0));
  return VARIANTS[i].map((id) => BY_ID.get(id)).filter(Boolean);
}

function lcg(seed) {
  let s = (Number(seed) >>> 0) || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function sobratVariant(seed) {
  const rnd = seed === undefined ? Math.random : lcg(seed);
  return TYPE_ORDER.map((tp) => {
    const pool = zadaniyaPoTipu(tp);
    const pick = Math.floor(rnd() * pool.length);
    return pool[pick];
  });
}

// ---------- Проекция равнопромежуточной карты мира ----------
const MAP_X = 32;
const MAP_Y = 12;
const MAP_W = 360;
const MAP_H = 166;
const LON_MIN = -180;
const LON_MAX = 180;
const LAT_MIN = -84;
const LAT_MAX = 82;

export function projectLonLat(lon, lat) {
  const x = MAP_X + ((lon - LON_MIN) / (LON_MAX - LON_MIN)) * MAP_W;
  const y = MAP_Y + ((LAT_MAX - lat) / (LAT_MAX - LAT_MIN)) * MAP_H;
  return [x, y];
}

export function mapCoordFromSvg(svgX, svgY) {
  const lon = LON_MIN + ((svgX - MAP_X) / MAP_W) * (LON_MAX - LON_MIN);
  const lat = LAT_MAX - ((svgY - MAP_Y) / MAP_H) * (LAT_MAX - LAT_MIN);
  return {
    lon: Math.max(-180, Math.min(180, Math.round(lon))),
    lat: Math.max(-84, Math.min(82, Math.round(lat))),
  };
}

const polyPts = (pts) => pts.map(([lo, la]) => {
  const [x, y] = projectLonLat(lo, la);
  return `${x.toFixed(1)},${y.toFixed(1)}`;
}).join(' ');

export function svgWorldMap(d = {}, pin = null) {
  const W = 404;
  const H = 198;
  const parts = [];
  parts.push(`<rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="4"/>`);
  parts.push(`<rect x="${MAP_X}" y="${MAP_Y}" width="${MAP_W}" height="${MAP_H}" fill="#edf4fb" stroke="#333" stroke-width="0.9"/>`);

  // Градусная сеть (параллели и меридианы с подписями)
  for (const lat of [-60, -30, 0, 30, 60]) {
    const [, y] = projectLonLat(0, lat);
    const isEq = lat === 0;
    parts.push(`<line x1="${MAP_X}" y1="${y.toFixed(1)}" x2="${MAP_X + MAP_W}" y2="${y.toFixed(1)}" stroke="${isEq ? '#555' : '#cbd7e3'}" stroke-width="${isEq ? 0.9 : 0.6}"/>`);
    const lbl = lat === 0 ? '0°' : `${Math.abs(lat)}°${lat > 0 ? 'с' : 'ю'}`;
    parts.push(`<text x="${MAP_X - 4}" y="${(y + 3).toFixed(1)}" font-size="9.2" text-anchor="end" fill="#444">${lbl}</text>`);
  }
  for (const lon of [-120, -60, 0, 60, 120]) {
    const [x] = projectLonLat(lon, 0);
    const isPm = lon === 0;
    parts.push(`<line x1="${x.toFixed(1)}" y1="${MAP_Y}" x2="${x.toFixed(1)}" y2="${MAP_Y + MAP_H}" stroke="${isPm ? '#555' : '#cbd7e3'}" stroke-width="${isPm ? 0.9 : 0.6}"/>`);
    const lbl = lon === 0 ? '0°' : `${Math.abs(lon)}°${lon > 0 ? 'в' : 'з'}`;
    parts.push(`<text x="${x.toFixed(1)}" y="${MAP_Y + MAP_H + 11}" font-size="9.2" text-anchor="middle" fill="#444">${lbl}</text>`);
  }

  // Материки (≥ 40 точек на каждый крупный) и острова
  for (const c of WORLD_MAP_DATA.continents) {
    parts.push(`<polygon points="${polyPts(c.pts)}" fill="#f2efe4" stroke="#555" stroke-width="0.7"/>`);
  }
  for (const isl of WORLD_MAP_DATA.islands) {
    parts.push(`<polygon points="${polyPts(isl.pts)}" fill="#f2efe4" stroke="#666" stroke-width="0.6"/>`);
  }

  // Крупные реки (ломаными)
  for (const r of WORLD_MAP_DATA.rivers) {
    parts.push(`<polyline points="${polyPts(r.pts)}" fill="none" stroke="#4a7eb0" stroke-width="1.0" stroke-linejoin="round"/>`);
  }

  // Океанические течения (тёплые сплошной, холодные пунктиром)
  for (const cur of WORLD_MAP_DATA.currents) {
    const dash = cur.warm ? '' : ' stroke-dasharray="3 2"';
    const col = cur.warm ? '#b30062' : '#2b5f8c';
    parts.push(`<polyline points="${polyPts(cur.pts)}" fill="none" stroke="${col}" stroke-width="0.85"${dash}/>`);
  }

  // Маркеры для № 1 и № 5
  if (d.mode === 'markers' && Array.isArray(d.markers)) {
    for (const m of d.markers) {
      const [x, y] = projectLonLat(m.lon, m.lat);
      parts.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7.2" fill="#ffe27a" stroke="#222" stroke-width="1.1"/>`);
      parts.push(`<text x="${x.toFixed(1)}" y="${(y + 3).toFixed(1)}" font-size="9.5" font-weight="700" text-anchor="middle" fill="#222">${esc(m.label)}</text>`);
    }
  }

  // Отметка пользователя для № 2 (при клике на карту)
  if (pin && Number.isFinite(pin.lat) && Number.isFinite(pin.lon)) {
    const [px, py] = projectLonLat(pin.lon, pin.lat);
    parts.push(`<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="6" fill="none" stroke="#b30062" stroke-width="1.8"/>`);
    parts.push(`<line x1="${(px - 4).toFixed(1)}" y1="${(py - 4).toFixed(1)}" x2="${(px + 4).toFixed(1)}" y2="${(py + 4).toFixed(1)}" stroke="#b30062" stroke-width="1.6"/>`);
    parts.push(`<line x1="${(px + 4).toFixed(1)}" y1="${(py - 4).toFixed(1)}" x2="${(px - 4).toFixed(1)}" y2="${(py + 4).toFixed(1)}" stroke="#b30062" stroke-width="1.6"/>`);
  }

  parts.push(`<text x="${MAP_X + MAP_W / 2}" y="${MAP_Y - 3}" font-size="8.8" text-anchor="middle" fill="#555">Равнопромежуточная проекция · сплошная – тёплые течения, пунктир – холодные</text>`);
  return `<svg class="vgshe-svg vgshe-map" viewBox="0 0 ${W} ${H}" role="img" aria-label="Контурная карта мира с градусной сеткой">${parts.join('')}</svg>`;
}

// ---------- SVG: разрез подземных вод (№ 4) ----------
function svgUnderground(d) {
  const W = 260;
  const H = 152;
  const lbls = d.labels || ['1', '2', '3'];
  return `<svg class="vgshe-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Схема залегания подземных вод">
    <rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="4"/>
    <rect x="20" y="18" width="220" height="14" fill="#d9e8c8" stroke="#333" stroke-width="0.9"/>
    <rect x="20" y="32" width="220" height="24" fill="#e8f3fc" stroke="#333" stroke-width="0.9"/>
    <rect x="20" y="56" width="220" height="20" fill="#c7b9a5" stroke="#333" stroke-width="0.9"/>
    <rect x="20" y="76" width="220" height="24" fill="#dcebf7" stroke="#333" stroke-width="0.9"/>
    <rect x="20" y="100" width="220" height="20" fill="#b5a692" stroke="#333" stroke-width="0.9"/>
    <circle cx="130" cy="44" r="8" fill="#ffe27a" stroke="#222" stroke-width="1"/>
    <text x="130" y="47.5" font-size="10.5" font-weight="700" text-anchor="middle" fill="#222">${esc(lbls[0])}</text>
    <circle cx="130" cy="88" r="8" fill="#ffe27a" stroke="#222" stroke-width="1"/>
    <text x="130" y="91.5" font-size="10.5" font-weight="700" text-anchor="middle" fill="#222">${esc(lbls[1])}</text>
    <circle cx="130" cy="66" r="8" fill="#ffe27a" stroke="#222" stroke-width="1"/>
    <text x="130" y="69.5" font-size="10.5" font-weight="700" text-anchor="middle" fill="#222">${esc(lbls[2])}</text>
    <text x="26" y="28" font-size="8.5" text-anchor="start" fill="#333">Почва и песок (проницаемый слой)</text>
    <text x="26" y="113" font-size="8.5" text-anchor="start" fill="#222">Нижний водоупорный слой</text>
    <text x="130" y="138" font-size="9.5" text-anchor="middle" fill="#444">Геологический разрез (слои 1, 2, 3)</text>
  </svg>`;
}

// ---------- SVG: столбчатая диаграмма (водный баланс / длины рек / солёность, № 5) ----------
function svgWaterBalance(d) {
  const W = 260;
  const H = 156;
  const ox = 40;
  const oy = 24;
  const gw = 200;
  const gh = 96;
  const vals = d.values;
  const maxV = Math.max(...vals, 10);
  const stepMax = Math.ceil(maxV / 10) * 10;
  const bw = gw / vals.length;

  const parts = [];
  parts.push(`<rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="4"/>`);
  parts.push(`<text x="${W / 2}" y="14" font-size="9.8" font-weight="700" text-anchor="middle" fill="#222">${esc(d.title || 'Диаграмма')}</text>`);
  for (let i = 0; i <= 4; i++) {
    const v = Math.round((stepMax * i) / 4);
    const y = oy + gh - (gh * i) / 4;
    parts.push(`<line x1="${ox}" y1="${y.toFixed(1)}" x2="${ox + gw}" y2="${y.toFixed(1)}" stroke="${i === 0 ? '#222' : '#ddd'}" stroke-width="${i === 0 ? 1.1 : 0.7}"/>`);
    parts.push(`<text x="${ox - 5}" y="${(y + 3).toFixed(1)}" font-size="8.8" text-anchor="end" fill="#444">${v}</text>`);
  }
  parts.push(`<line x1="${ox}" y1="${oy}" x2="${ox}" y2="${oy + gh}" stroke="#222" stroke-width="1.1"/>`);

  vals.forEach((v, i) => {
    const bh = (v / stepMax) * gh;
    const x = ox + i * bw + bw * 0.18;
    const w = bw * 0.64;
    const y = oy + gh - bh;
    parts.push(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${bh.toFixed(1)}" fill="#d7e6f5" stroke="#4a7eb0" stroke-width="0.9"/>`);
    parts.push(`<text x="${(x + w / 2).toFixed(1)}" y="${(y - 4).toFixed(1)}" font-size="8.8" font-weight="700" text-anchor="middle" fill="#222">${v}</text>`);
    parts.push(`<text x="${(x + w / 2).toFixed(1)}" y="${oy + gh + 14}" font-size="9" text-anchor="middle" fill="#333">${esc(d.labels[i])}</text>`);
  });
  return `<svg class="vgshe-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Столбчатая диаграмма с подписями и числами">${parts.join('')}</svg>`;
}

// ---------- SVG: слои атмосферы (№ 6) ----------
function svgAtmoLayers() {
  const W = 250;
  const H = 160;
  return `<svg class="vgshe-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Схема вертикального строения атмосферы">
    <rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="4"/>
    <rect x="52" y="18" width="174" height="44" fill="#e6ecf7" stroke="#333" stroke-width="0.8"/>
    <rect x="52" y="62" width="174" height="44" fill="#d3e3f5" stroke="#333" stroke-width="0.8"/>
    <rect x="52" y="106" width="174" height="32" fill="#bdd6f2" stroke="#333" stroke-width="0.8"/>
    <line x1="52" y1="18" x2="52" y2="138" stroke="#222" stroke-width="1.2"/>
    <text x="46" y="140" font-size="8.8" text-anchor="end" fill="#333">0 км</text>
    <text x="46" y="109" font-size="8.8" text-anchor="end" fill="#333">15 км</text>
    <text x="46" y="65" font-size="8.8" text-anchor="end" fill="#333">50 км</text>
    <text x="46" y="23" font-size="8.8" text-anchor="end" fill="#333">100+ км</text>
    <circle cx="139" cy="122" r="9" fill="#ffe27a" stroke="#222" stroke-width="1"/>
    <text x="139" y="125.5" font-size="11" font-weight="700" text-anchor="middle" fill="#222">1</text>
    <circle cx="139" cy="84" r="9" fill="#ffe27a" stroke="#222" stroke-width="1"/>
    <text x="139" y="87.5" font-size="11" font-weight="700" text-anchor="middle" fill="#222">2</text>
    <circle cx="139" cy="40" r="9" fill="#ffe27a" stroke="#222" stroke-width="1"/>
    <text x="139" y="43.5" font-size="11" font-weight="700" text-anchor="middle" fill="#222">3</text>
    <text x="139" y="152" font-size="9" text-anchor="middle" fill="#444">Поверхность Земли (слои обозначены 1, 2, 3)</text>
  </svg>`;
}

// ---------- SVG: схема ветра на берегу моря (№ 6 и № 16) ----------
function svgBreeze(d) {
  const isDay = d.mode !== 'night';
  const W = 260;
  const H = 148;
  const arrowX1 = isDay ? 105 : 155;
  const arrowX2 = isDay ? 155 : 105;
  const head = isDay ? '160,92 150,87 150,97' : '100,92 110,87 110,97';
  const timeLbl = isDay ? 'День (Солнце греет)' : 'Ночь (остывание)';
  const seaLbl = isDay ? 'прохладнее · Р выше' : 'теплее · Р ниже';
  const landLbl = isDay ? 'теплее · Р ниже' : 'прохладнее · Р выше';
  return `<svg class="vgshe-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Схема движения воздуха между морем и сушей">
    <rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="4"/>
    <text x="130" y="16" font-size="10" font-weight="700" text-anchor="middle" fill="#222">${timeLbl}</text>
    <rect x="18" y="108" width="112" height="24" fill="#d7e6f5" stroke="#333" stroke-width="0.9"/>
    <rect x="130" y="104" width="112" height="28" fill="#e6dcc6" stroke="#333" stroke-width="0.9"/>
    <text x="74" y="123" font-size="9.5" font-weight="700" text-anchor="middle" fill="#222">Море</text>
    <text x="186" y="122" font-size="9.5" font-weight="700" text-anchor="middle" fill="#222">Суша</text>
    <text x="74" y="72" font-size="8.6" text-anchor="middle" fill="#444">${seaLbl}</text>
    <text x="186" y="72" font-size="8.6" text-anchor="middle" fill="#444">${landLbl}</text>
    <line x1="${arrowX1}" y1="92" x2="${arrowX2}" y2="92" stroke="#b30062" stroke-width="2.4"/>
    <polygon points="${head}" fill="#b30062"/>
    <text x="130" y="144" font-size="8.8" text-anchor="middle" fill="#555">Стрелка показывает направление ветра у поверхности</text>
  </svg>`;
}

// ---------- SVG: профиль рельефа (№ 7) ----------
function svgRelief(d) {
  const W = 250;
  const H = 148;
  const ox = 42;
  const oy = 18;
  const gw = 186;
  const gh = 92;
  const h = d.heights;
  const minH = 0;
  const maxH = Math.ceil((Math.max(...h) + 200) / 500) * 500;
  const X = (i) => ox + 22 + (i * (gw - 44)) / (h.length - 1);
  const Y = (v) => oy + gh - ((v - minH) * gh) / Math.max(500, maxH - minH);

  const parts = [];
  parts.push(`<rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="4"/>`);
  for (let i = 0; i <= 4; i++) {
    const val = Math.round((maxH * i) / 4);
    const yy = Y(val);
    parts.push(`<line x1="${ox}" y1="${yy.toFixed(1)}" x2="${ox + gw}" y2="${yy.toFixed(1)}" stroke="${i === 0 ? '#222' : '#ddd'}" stroke-width="${i === 0 ? 1.1 : 0.7}"/>`);
    parts.push(`<text x="${ox - 5}" y="${(yy + 3).toFixed(1)}" font-size="8.8" text-anchor="end" fill="#444">${val}</text>`);
  }
  parts.push(`<line x1="${ox}" y1="${oy}" x2="${ox}" y2="${oy + gh}" stroke="#222" stroke-width="1.1"/>`);

  const pts = h.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`);
  const fillPts = [`${X(0).toFixed(1)},${oy + gh}`, ...pts, `${X(h.length - 1).toFixed(1)},${oy + gh}`].join(' ');
  parts.push(`<polygon points="${fillPts}" fill="#f2efe4" stroke="none"/>`);
  parts.push(`<polyline points="${pts.join(' ')}" fill="none" stroke="#222" stroke-width="2" stroke-linejoin="round"/>`);
  h.forEach((v, i) => {
    const x = X(i);
    const y = Y(v);
    parts.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.6" fill="#b30062"/>`);
    parts.push(`<text x="${x.toFixed(1)}" y="${(y - 7).toFixed(1)}" font-size="9.2" font-weight="700" text-anchor="middle" fill="#222">${esc(d.labels[i])} (${v} м)</text>`);
  });
  parts.push(`<text x="${ox + gw / 2}" y="${oy + gh + 18}" font-size="9.2" text-anchor="middle" fill="#444">Абсолютная высота пунктов над уровнем моря, м</text>`);
  return `<svg class="vgshe-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Профиль местности с высотами пунктов">${parts.join('')}</svg>`;
}

// ---------- SVG: график суточного хода температуры (№ 8) ----------
function svgTempGraph(d) {
  const W = 256;
  const H = 152;
  const ox = 36;
  const oy = 18;
  const gw = 200;
  const gh = 98;
  const vals = d.values;
  const minV = Math.floor((Math.min(...vals) - 2) / 5) * 5;
  const maxV = Math.ceil((Math.max(...vals) + 2) / 5) * 5;
  const span = Math.max(10, maxV - minV);
  const X = (i) => ox + (i * gw) / Math.max(1, vals.length - 1);
  const Y = (v) => oy + gh - ((v - minV) * gh) / span;

  const grid = [];
  const step = span <= 20 ? 5 : 10;
  for (let v = minV; v <= maxV; v += step) {
    const yy = Y(v).toFixed(1);
    grid.push(`<line x1="${ox}" y1="${yy}" x2="${ox + gw}" y2="${yy}" stroke="${v === 0 ? '#333' : '#ddd'}" stroke-width="${v === 0 ? 1.2 : 0.7}"/>`);
    grid.push(`<text x="${ox - 5}" y="${(Y(v) + 3.2).toFixed(1)}" font-size="9" text-anchor="end" fill="#333">${v > 0 ? `+${v}` : v}</text>`);
  }
  const pts = vals.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
  const dots = vals.map((v, i) => {
    const x = X(i);
    const y = Y(v);
    const ty = y > oy + 14 ? y - 6 : y + 12;
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.1" fill="#b30062"/><text x="${(i ? x : x + 4).toFixed(1)}" y="${ty.toFixed(1)}" font-size="8.2" font-weight="700" text-anchor="${i ? 'middle' : 'start'}" fill="#222">${v > 0 ? `+${v}` : v}</text>`;
  }).join('');
  const lbls = d.labels.map((l, i) => `<text x="${X(i).toFixed(1)}" y="${oy + gh + 14}" font-size="9" text-anchor="middle" fill="#333">${esc(l)} ч</text>`).join('');

  return `<svg class="vgshe-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="График температуры воздуха в течение суток">
    <rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="4"/>
    ${grid.join('')}
    <line x1="${ox}" y1="${oy}" x2="${ox}" y2="${oy + gh}" stroke="#222" stroke-width="1.1"/>
    <line x1="${ox}" y1="${oy + gh}" x2="${ox + gw}" y2="${oy + gh}" stroke="#222" stroke-width="1.1"/>
    <polyline points="${pts}" fill="none" stroke="#b30062" stroke-width="2" stroke-linejoin="round"/>
    ${dots}
    ${lbls}
    <text x="${ox - 2}" y="${oy - 5}" font-size="9" text-anchor="start" fill="#444">°C</text>
  </svg>`;
}

// ---------- SVG: график температуры и относительной влажности (№ 9) ----------
function svgHumidityGraph(d) {
  const W = 264;
  const H = 158;
  const ox = 34;
  const oy = 24;
  const gw = 192;
  const gh = 96;
  const n = d.temps.length;
  const X = (i) => ox + (i * gw) / Math.max(1, n - 1);
  const Yt = (v) => oy + gh - (v / 30) * gh;
  const Yh = (v) => oy + gh - (v / 100) * gh;

  const tPts = d.temps.map((v, i) => `${X(i).toFixed(1)},${Yt(v).toFixed(1)}`).join(' ');
  const hPts = d.hums.map((v, i) => `${X(i).toFixed(1)},${Yh(v).toFixed(1)}`).join(' ');
  // подпись ставится с той стороны от точки, где нет второй линии; у осей – сдвиг внутрь
  const sx = (i) => X(i) + (i === 0 ? 11 : i === n - 1 ? -11 : 0);
  const vyshe = (i) => Yt(d.temps[i]) < Yh(d.hums[i]);
  const dotsT = d.temps.map((v, i) => `<circle cx="${X(i).toFixed(1)}" cy="${Yt(v).toFixed(1)}" r="3" fill="#b30062"/><text x="${sx(i).toFixed(1)}" y="${(Yt(v) + (vyshe(i) ? -7 : 13)).toFixed(1)}" font-size="8.2" text-anchor="middle" fill="#b30062">${v}°</text>`).join('');
  const dotsH = d.hums.map((v, i) => `<circle cx="${X(i).toFixed(1)}" cy="${Yh(v).toFixed(1)}" r="3" fill="#2b5f8c"/><text x="${sx(i).toFixed(1)}" y="${(Yh(v) + (vyshe(i) ? 13 : -7)).toFixed(1)}" font-size="8.2" text-anchor="middle" fill="#2b5f8c">${v}%</text>`).join('');
  const xl = d.temps.map((_, i) => `<text x="${X(i).toFixed(1)}" y="${oy + gh + 14}" font-size="8.8" text-anchor="middle" fill="#333">Замер ${i + 1}</text>`).join('');

  return `<svg class="vgshe-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="График температуры и относительной влажности">
    <rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="4"/>
    <text x="${W / 2}" y="13" font-size="8.8" text-anchor="middle" fill="#333">Сплошная – °C · Пунктир – влажность, %</text>
    <line x1="${ox}" y1="${oy}" x2="${ox}" y2="${oy + gh}" stroke="#222" stroke-width="1"/>
    <line x1="${ox + gw}" y1="${oy}" x2="${ox + gw}" y2="${oy + gh}" stroke="#222" stroke-width="1"/>
    <line x1="${ox}" y1="${oy + gh}" x2="${ox + gw}" y2="${oy + gh}" stroke="#222" stroke-width="1"/>
    <polyline points="${tPts}" fill="none" stroke="#b30062" stroke-width="2"/>
    <polyline points="${hPts}" fill="none" stroke="#2b5f8c" stroke-width="2" stroke-dasharray="4 2"/>
    ${dotsT}${dotsH}${xl}
    <text x="${ox - 4}" y="${oy + 4}" font-size="8.5" text-anchor="end" fill="#b30062">30°</text>
    <text x="${ox - 4}" y="${oy + gh}" font-size="8.5" text-anchor="end" fill="#b30062">0°</text>
    <text x="${ox + gw + 4}" y="${oy + 4}" font-size="8.5" text-anchor="start" fill="#2b5f8c">100%</text>
    <text x="${ox + gw + 4}" y="${oy + gh}" font-size="8.5" text-anchor="start" fill="#2b5f8c">0%</text>
  </svg>`;
}

// ---------- SVG: 3 термометра (№ 10) ----------
function svgThermometers(d) {
  const W = 240;
  const H = 160;
  const minT = -15;
  const maxT = 25;
  const yTop = 26;
  const yBot = 122;
  const Y = (v) => yBot - ((v - minT) / (maxT - minT)) * (yBot - yTop);
  const parts = [`<rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="4"/>`];

  d.values.forEach((val, idx) => {
    const cx = 48 + idx * 72;
    parts.push(`<text x="${cx}" y="16" font-size="10.5" font-weight="700" text-anchor="middle" fill="#222">Прибор ${esc(d.labels[idx])}</text>`);
    parts.push(`<rect x="${cx - 12}" y="${yTop - 6}" width="24" height="${yBot - yTop + 18}" rx="8" fill="#f7f5ee" stroke="#333" stroke-width="0.9"/>`);
    parts.push(`<rect x="${cx - 3.5}" y="${yTop}" width="7" height="${yBot - yTop + 6}" fill="#fff" stroke="#555" stroke-width="0.7"/>`);
    const yVal = Y(val);
    parts.push(`<rect x="${cx - 2.5}" y="${yVal.toFixed(1)}" width="5" height="${(yBot - yVal + 8).toFixed(1)}" fill="#b30062"/>`);
    parts.push(`<circle cx="${cx}" cy="${yBot + 10}" r="5.5" fill="#b30062" stroke="#333" stroke-width="0.6"/>`);
    for (let t = minT; t <= maxT; t += 5) {
      const yy = Y(t);
      const isMajor = t % 10 === 0;
      parts.push(`<line x1="${cx + 4}" y1="${yy.toFixed(1)}" x2="${cx + (isMajor ? 10 : 7.5)}" y2="${yy.toFixed(1)}" stroke="${t === 0 ? '#b30062' : '#333'}" stroke-width="${t === 0 ? 1.2 : 0.7}"/>`);
      if (isMajor || t === 0) {
        parts.push(`<text x="${cx + 13}" y="${(yy + 3).toFixed(1)}" font-size="8" text-anchor="start" fill="${t === 0 ? '#b30062' : '#333'}">${t > 0 ? `+${t}` : t}</text>`);
      }
    }
  });
  parts.push(`<text x="${W / 2}" y="152" font-size="9" text-anchor="middle" fill="#444">Шкала в °C (деления через 5 °C)</text>`);
  return `<svg class="vgshe-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Три уличных термометра со шкалами">${parts.join('')}</svg>`;
}

// ---------- SVG: параллели и угол солнечных лучей (№ 12) ----------
function svgSunAngles(d) {
  const W = 220;
  const H = 148;
  const cx = 122;
  const cy = 74;
  const r = 52;
  const parts = [
    `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="4"/>`,
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#f2efe4" stroke="#333" stroke-width="1.2"/>`,
    `<line x1="${cx - r}" y1="${cy}" x2="${cx + r}" y2="${cy}" stroke="#666" stroke-width="0.9" stroke-dasharray="3 2"/>`,
    `<text x="${cx + r + 5}" y="${cy + 3}" font-size="8.2" text-anchor="start" fill="#444">0°</text>`,
  ];
  // Параллель зенита
  const zy = cy - r * Math.sin((d.zenith * Math.PI) / 180);
  parts.push(`<line x1="20" y1="${zy.toFixed(1)}" x2="${cx - r * Math.cos((d.zenith * Math.PI) / 180) - 2}" y2="${zy.toFixed(1)}" stroke="#b30062" stroke-width="1.8"/>`);
  parts.push(`<text x="16" y="${(zy + 3).toFixed(1)}" font-size="8.5" font-weight="700" text-anchor="end" fill="#b30062">☀</text>`);
  d.lats.forEach((lat, idx) => {
    const py = cy - r * Math.sin((lat * Math.PI) / 180);
    const dx = r * Math.cos((lat * Math.PI) / 180);
    parts.push(`<line x1="${(cx - dx).toFixed(1)}" y1="${py.toFixed(1)}" x2="${(cx + dx).toFixed(1)}" y2="${py.toFixed(1)}" stroke="#4a7eb0" stroke-width="1.1"/>`);
    parts.push(`<circle cx="${(cx - dx).toFixed(1)}" cy="${py.toFixed(1)}" r="6" fill="#ffe27a" stroke="#222" stroke-width="0.9"/>`);
    parts.push(`<text x="${(cx - dx).toFixed(1)}" y="${(py + 3).toFixed(1)}" font-size="8.5" font-weight="700" text-anchor="middle" fill="#222">${idx + 1}</text>`);
  });
  parts.push(`<text x="${W / 2}" y="140" font-size="8.8" text-anchor="middle" fill="#444">Широты 1, 2, 3 и положение зенита Солнца</text>`);
  return `<svg class="vgshe-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Схема освещения параллелей Земли солнечными лучами">${parts.join('')}</svg>`;
}

// ---------- SVG: роза ветров (№ 16 и памятка) ----------
function svgWindRose(d) {
  const W = 216;
  const H = 184;
  const cx = 108;
  const cy = 92;
  const maxR = 54;
  const maxVal = Math.max(...d.counts, 10);
  const dirs = d.dirs;

  const axes = [];
  const poly = [];
  const labels = [];
  const dots = [];
  for (let i = 0; i < 8; i++) {
    const ang = -Math.PI / 2 + (i * Math.PI) / 4;
    const x2 = cx + maxR * Math.cos(ang);
    const y2 = cy + maxR * Math.sin(ang);
    axes.push(`<line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#bbb" stroke-width="0.9"/>`);
    const r = (d.counts[i] / maxVal) * maxR;
    const px = cx + r * Math.cos(ang);
    const py = cy + r * Math.sin(ang);
    poly.push(`${px.toFixed(1)},${py.toFixed(1)}`);
    dots.push(`<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="2.6" fill="#222"/>`);
    const lx = cx + (maxR + 18) * Math.cos(ang);
    const ly = cy + (maxR + 18) * Math.sin(ang) + 3.2;
    labels.push(`<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" font-size="9.5" font-weight="700" text-anchor="middle" fill="#222">${dirs[i]} (${d.counts[i]})</text>`);
  }
  const half = Math.round(maxVal / 2);
  const rings = [0.5, 1].map((k, i) => `<circle cx="${cx}" cy="${cy}" r="${(maxR * k).toFixed(1)}" fill="none" stroke="#ddd" stroke-width="0.8"/><text x="${cx + 2}" y="${(cy - maxR * k + 8).toFixed(1)}" font-size="7.5" text-anchor="start" fill="#666">${i === 0 ? half : maxVal}</text>`).join('');

  return `<svg class="vgshe-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Роза ветров за месяц">
    <rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="4"/>
    ${rings}
    ${axes.join('')}
    <polygon points="${poly.join(' ')}" fill="#ffe27a" fill-opacity="0.55" stroke="#b30062" stroke-width="1.8"/>
    ${dots.join('')}
    ${labels.join('')}
  </svg>`;
}

// ---------- SVG: климатограмма (№ 15 и № 16) ----------
function svgClimato(d) {
  const W = 262;
  const H = 156;
  const ox = 32;
  const oy = 20;
  const gw = 192;
  const gh = 100;
  const months = ['Я', 'Ф', 'М', 'А', 'М', 'И', 'И', 'А', 'С', 'О', 'Н', 'Д'];
  const maxP = Math.max(100, Math.ceil(Math.max(...d.prec) / 50) * 50);
  const minT = Math.min(-10, Math.floor(Math.min(...d.temps) / 10) * 10);
  const maxT = Math.max(30, Math.ceil(Math.max(...d.temps) / 10) * 10);
  const bw = gw / 12;

  const bars = d.prec.map((p, i) => {
    const bh = (p / maxP) * gh;
    const x = ox + i * bw + 2;
    const y = oy + gh - bh;
    return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(bw - 4).toFixed(1)}" height="${bh.toFixed(1)}" fill="#d7e6f5" stroke="#7a9fc2" stroke-width="0.6"/>`;
  }).join('');

  const pts = d.temps.map((t, i) => {
    const x = ox + i * bw + bw / 2;
    const y = oy + gh - ((t - minT) / (maxT - minT)) * gh;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');
  const dots = d.temps.map((t, i) => {
    const x = ox + i * bw + bw / 2;
    const y = oy + gh - ((t - minT) / (maxT - minT)) * gh;
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2" fill="#b30062"/>`;
  }).join('');

  const mlbls = months.map((m, i) => `<text x="${(ox + i * bw + bw / 2).toFixed(1)}" y="${oy + gh + 14}" font-size="9.2" text-anchor="middle" fill="#333">${m}</text>`).join('');
  return `<svg class="vgshe-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Климатограмма с осадками и температурой">
    <rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="4"/>
    <line x1="${ox}" y1="${oy}" x2="${ox}" y2="${oy + gh}" stroke="#222" stroke-width="1"/>
    <line x1="${ox + gw}" y1="${oy}" x2="${ox + gw}" y2="${oy + gh}" stroke="#222" stroke-width="1"/>
    <line x1="${ox}" y1="${oy + gh}" x2="${ox + gw}" y2="${oy + gh}" stroke="#222" stroke-width="1"/>
    ${bars}
    <polyline points="${pts}" fill="none" stroke="#b30062" stroke-width="2" stroke-linejoin="round"/>
    ${dots}
    ${mlbls}
    <text x="${ox - 4}" y="${oy + 4}" font-size="9" text-anchor="end" fill="#b30062">+${maxT}</text>
    <text x="${ox - 4}" y="${oy + gh}" font-size="9" text-anchor="end" fill="#b30062">${minT}</text>
    <text x="${ox + gw + 4}" y="${oy + 4}" font-size="9" text-anchor="start" fill="#444">${maxP}</text>
    <text x="${ox + gw + 4}" y="${oy + gh}" font-size="9" text-anchor="start" fill="#444">0 мм</text>
    <text x="${ox + gw / 2}" y="${oy - 6}" font-size="9" text-anchor="middle" fill="#333">Линия – °C · Столбцы – осадки, мм</text>
  </svg>`;
}

export function svgZadaniya(task, pin = null) {
  if (!task?.svgType) return '';
  if (task.svgType === 'worldMap') return svgWorldMap(task.data || {}, pin);
  if (task.svgType === 'underground') return svgUnderground(task.data || {});
  if (task.svgType === 'waterBalance') return svgWaterBalance(task.data || {});
  if (task.svgType === 'atmoLayers') return svgAtmoLayers();
  if (task.svgType === 'breeze') return svgBreeze(task.data || {});
  if (task.svgType === 'relief') return svgRelief(task.data || {});
  if (task.svgType === 'tempGraph') return svgTempGraph(task.data || {});
  if (task.svgType === 'humidityGraph') return svgHumidityGraph(task.data || {});
  if (task.svgType === 'thermometers') return svgThermometers(task.data || {});
  if (task.svgType === 'sunAngles') return svgSunAngles(task.data || {});
  if (task.svgType === 'windRose') return svgWindRose(task.data || {});
  if (task.svgType === 'climato') return svgClimato(task.data || {});
  return '';
}

// ---------- Расчёт амплитуды и средней температуры ----------
export function raschetTemperatury(raw) {
  const s = String(raw ?? '').trim();
  if (!s) return { error: 'Введите хотя бы два числа через пробел или запятую, например: -6 -2 0 4 8' };
  const parts = s.replace(/−/g, '-').split(/[\s;,]+/).filter(Boolean);
  const nums = [];
  for (const p of parts) {
    const v = Number(p.replace(',', '.'));
    if (!Number.isFinite(v)) {
      return { error: `Не удалось распознать число «${p}». Используйте цифры, знак минус и запятую.` };
    }
    nums.push(v);
  }
  if (nums.length < 2) return { error: 'Введите не меньше двух значений температуры.' };
  const sum = nums.reduce((a, b) => a + b, 0);
  const mean = sum / nums.length;
  const min = Math.min(...nums);
  const max = Math.max(...nums);
  const amp = max - min;
  const fmt = (n) => (Number.isInteger(n) ? String(n) : String(+(n.toFixed(2))).replace('.', ','));
  return {
    nums,
    count: nums.length,
    sum: fmt(sum),
    mean: fmt(mean),
    min: fmt(min),
    max: fmt(max),
    amp: fmt(amp),
    exactMean: Number.isInteger(mean) || Math.abs(mean * 100 - Math.round(mean * 100)) < 1e-9,
  };
}

// ---------- План подготовки по слабым темам ----------
export function podgotovkaPoTemam(weakTypes, targetDateStr, todayDate = new Date()) {
  const unique = [...new Set(weakTypes)].filter((tp) => TYPE_ORDER.includes(tp));
  const items = unique.length ? unique : ['1', '2', '4', '6', '10', '16'];
  const nameOf = (tp) => TASKS.find((t) => t.type === tp)?.title ?? `Задание ${tp}`;

  let daysLeft = 14;
  if (targetDateStr && /^\d{4}-\d{2}-\d{2}$/.test(targetDateStr)) {
    const [yy, mm, dd] = targetDateStr.split('-').map(Number);
    const target = new Date(yy, mm - 1, dd);
    const today = new Date(todayDate.getFullYear(), todayDate.getMonth(), todayDate.getDate());
    const diff = Math.round((target - today) / 86400000);
    if (diff >= 1 && diff <= 365) daysLeft = diff;
  }

  const plan = [];
  const totalDays = Math.min(daysLeft, Math.max(items.length, Math.min(21, daysLeft)));
  for (let i = 0; i < totalDays; i++) {
    const tp = items[i % items.length];
    plan.push({
      day: i + 1,
      type: tp,
      title: nameOf(tp),
      note: i < items.length ? 'Разбор правила и 2–3 задачи этого типа.' : 'Повторение и решение без подсказок.',
    });
  }
  return { daysLeft, topics: items.map((tp) => ({ type: tp, title: nameOf(tp) })), plan };
}
