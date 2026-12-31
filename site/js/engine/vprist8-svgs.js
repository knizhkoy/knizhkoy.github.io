// Координатная карта России/Европы XVIII в. и узнаваемые SVG-рисунки для ВПР по истории 8 класс.
// Все SVG собраны строго из rect, line, polyline, polygon, circle, path, text (без aria-label и подсказок ответа).

// Равнопромежуточная проекция (долгота 2°E..66°E, широта 36°N..68°N) в viewBox="0 0 420 260"
import { obrezat, SUSHA, VODA } from './karta-mira.js';
export const MAP_BOUNDS = { lonMin: 2, lonMax: 66, latMin: 36, latMax: 68, x0: 28, y0: 14, w: 380, h: 224 };

export function projectLonLat(lon, lat) {
  const { lonMin, lonMax, latMin, latMax, x0, y0, w, h } = MAP_BOUNDS;
  const x = x0 + ((lon - lonMin) / (lonMax - lonMin)) * w;
  const y = y0 + ((latMax - lat) / (latMax - latMin)) * h;
  return [Number(x.toFixed(1)), Number(y.toFixed(1))];
}

// Упрощённый, но географически верный контур суши (Европа, Балтика, Скандинавия, Причерноморье, Каспий и Россия до Урала).
// Больше 50 точек на основной материковый контур.
export const LAND_MAIN = [
  [2.0, 51.0], [3.5, 51.4], [4.8, 52.4], [5.8, 53.3], [7.2, 53.6], [8.6, 53.9], [8.8, 55.2], [8.4, 56.8],
  [9.8, 57.6], [10.6, 57.0], [10.4, 55.6], [11.0, 54.4], [12.8, 54.4], [14.4, 53.9], [16.4, 54.4], [18.6, 54.8],
  [20.2, 54.9], [21.1, 55.7], [21.0, 56.5], [22.6, 57.7], [24.1, 57.0], [24.4, 58.3], [23.6, 59.3], [24.8, 59.5],
  [27.8, 59.5], [30.0, 59.9], [29.4, 60.2], [27.2, 60.5], [24.9, 60.2], [22.2, 60.5], [21.4, 61.5], [21.6, 62.9],
  [24.2, 64.9], [24.2, 65.8], [21.5, 65.3], [20.2, 63.7], [18.5, 62.4], [17.3, 60.8], [18.8, 59.3], [16.8, 57.6],
  [16.0, 56.1], [13.0, 55.4], [12.4, 57.0], [11.2, 58.9], [9.5, 58.4], [6.5, 58.2], [5.2, 60.4], [6.5, 62.8],
  [9.8, 63.7], [12.4, 66.2], [16.0, 68.0], [66.0, 68.0], [66.0, 36.0], [54.0, 36.0], [52.0, 37.5], [49.8, 39.2],
  [48.5, 41.2], [47.2, 43.4], [47.6, 45.2], [49.5, 46.2], [51.2, 45.0], [53.2, 43.2], [53.0, 41.2], [51.0, 40.0],
  [50.4, 38.0], [49.0, 36.0], [44.0, 36.0], [41.5, 41.5], [39.5, 43.5], [37.5, 44.8], [36.5, 45.3], [38.2, 46.8],
  [38.8, 47.2], [35.0, 46.2], [33.5, 46.0], [32.6, 45.4], [33.8, 44.5], [35.4, 45.0], [36.4, 45.2], [33.4, 46.1],
  [31.8, 46.6], [30.7, 46.4], [29.7, 45.2], [28.6, 43.6], [27.9, 42.1], [29.0, 41.1], [26.8, 40.2], [25.0, 38.8],
  [23.5, 37.2], [21.5, 37.0], [19.8, 39.5], [18.5, 42.0], [15.5, 44.0], [13.5, 45.5], [12.4, 44.5], [14.0, 42.5],
  [16.8, 40.6], [15.5, 38.2], [13.2, 40.8], [10.4, 43.6], [8.9, 44.4], [5.4, 43.3], [2.0, 42.4], [2.0, 51.0],
];

// Отдельно полуостров Крым (понятное очертание) и остров Великобритания (фрагмент)
export const LAND_BRITAIN = [
  [2.0, 51.2], [1.8, 52.6], [2.0, 53.2],
];

// Каспийское море (водный контур внутри суши)
export const SEA_CASPIAN = [
  [47.8, 46.8], [49.4, 46.6], [51.2, 45.6], [52.6, 44.5], [52.8, 42.6], [53.2, 41.0],
  [53.8, 39.0], [53.2, 37.0], [50.8, 36.8], [49.2, 38.2], [48.6, 40.0], [49.2, 41.5],
  [47.8, 43.4], [47.2, 45.0], [47.8, 46.8],
];

// Азовское море (небольшое ответвление)
export const SEA_AZOV = [
  [35.2, 46.1], [36.8, 46.9], [38.9, 47.2], [38.2, 46.4], [37.0, 45.5], [36.2, 45.3], [35.2, 46.1],
];

// Крупные реки ломаными
export const RIVERS = [
  { name: 'Волга', pts: [[32.4, 57.2], [34.5, 56.9], [37.5, 57.6], [40.0, 57.8], [44.0, 56.3], [46.5, 56.1], [49.0, 55.8], [48.4, 54.0], [50.0, 53.2], [47.2, 51.8], [44.6, 48.7], [46.2, 47.5], [48.0, 46.3]] },
  { name: 'Днепр', pts: [[33.4, 55.5], [32.0, 54.8], [30.4, 53.6], [30.5, 51.5], [30.5, 50.4], [32.2, 49.4], [34.2, 48.7], [35.1, 47.8], [33.4, 46.8], [32.6, 46.6]] },
  { name: 'Дон', pts: [[38.2, 54.0], [38.9, 52.6], [39.6, 51.2], [41.2, 49.8], [43.2, 48.9], [42.0, 47.8], [39.8, 47.2]] },
  { name: 'Урал', pts: [[59.2, 54.0], [58.5, 51.3], [55.1, 51.8], [51.4, 51.2], [51.8, 49.0], [51.9, 47.1]] },
  { name: 'Висла', pts: [[19.0, 50.0], [21.0, 52.2], [18.7, 53.1], [18.6, 54.3]] },
  { name: 'Дунай', pts: [[12.0, 48.8], [16.4, 48.2], [19.0, 47.5], [20.5, 44.8], [24.0, 43.8], [28.0, 45.2], [29.6, 45.3]] },
  { name: 'Нева', pts: [[31.0, 59.9], [30.3, 59.95]] },
];

// Ладожское озеро (небольшой полигон)
export const LAKE_LADOGA = [
  [30.2, 60.0], [31.2, 60.0], [32.2, 60.5], [31.8, 61.5], [30.4, 61.5], [29.8, 60.7], [30.2, 60.0],
];

// Опорные ориентиры, которые можно подписывать (без выдачи ответа в заданиях)
export const REF_CITIES = {
  spb: { label: 'С.-Петербург', lon: 30.3, lat: 59.9 },
  mos: { label: 'Москва', lon: 37.6, lat: 55.8 },
  kiev: { label: 'Киев', lon: 30.5, lat: 50.5 },
  warsaw: { label: 'Варшава', lon: 21.0, lat: 52.2 },
  berlin: { label: 'Берлин', lon: 13.4, lat: 52.5 },
  vienna: { label: 'Вена', lon: 16.4, lat: 48.2 },
  istanbul: { label: 'Стамбул', lon: 29.0, lat: 41.0 },
  astrakhan: { label: 'Астрахань', lon: 48.0, lat: 46.3 },
  kazan: { label: 'Казань', lon: 49.1, lat: 55.8 },
  orenburg: { label: 'Оренбург', lon: 55.1, lat: 51.8 },
};

// Все географические объекты для задач № 3 и № 4 (с точными координатами lon, lat)
export const GEO_POINTS = {
  spb: { label: 'Санкт-Петербург', lon: 30.3, lat: 59.9 },
  mos: { label: 'Москва', lon: 37.6, lat: 55.8 },
  poltava: { label: 'Полтава', lon: 34.5, lat: 49.6 },
  narva: { label: 'Нарва', lon: 28.2, lat: 59.4 },
  gangut: { label: 'мыс Гангут', lon: 23.0, lat: 59.8 },
  azov: { label: 'Азов', lon: 39.4, lat: 47.1 },
  kazan: { label: 'Казань', lon: 49.1, lat: 55.8 },
  orenburg: { label: 'Оренбург', lon: 55.1, lat: 51.8 },
  tsaritsyn: { label: 'Царицын', lon: 44.5, lat: 48.7 },
  izmail: { label: 'Измаил', lon: 28.8, lat: 45.4 },
  sevastopol: { label: 'Севастополь', lon: 33.5, lat: 44.6 },
  chesma: { label: 'Чесма', lon: 26.3, lat: 38.3 },
  kuchuk: { label: 'Кючук-Кайнарджа', lon: 27.3, lat: 44.0 },
  kunersdorf: { label: 'Кунерсдорф', lon: 14.6, lat: 52.4 },
  warsaw: { label: 'Варшава', lon: 21.0, lat: 52.2 },
  berlin: { label: 'Берлин', lon: 13.4, lat: 52.5 },
  paris: { label: 'Париж', lon: 2.35, lat: 48.9 },
  konigsberg: { label: 'Кёнигсберг', lon: 20.5, lat: 54.7 },
  riga: { label: 'Рига', lon: 24.1, lat: 57.0 },
  arkhangelsk: { label: 'Архангельск', lon: 40.5, lat: 64.5 },
  voronezh: { label: 'Воронеж', lon: 39.2, lat: 51.7 },
  astrakhan: { label: 'Астрахань', lon: 48.0, lat: 46.3 },
  ochakov: { label: 'Очаков', lon: 31.5, lat: 46.6 },
  rymnik: { label: 'Рымник', lon: 27.0, lat: 45.4 },
};

function ptsStr(coords) {
  return coords.map(([lon, lat]) => projectLonLat(lon, lat).join(',')).join(' ');
}

/**
 * Базовая SVG-карта Европы и России XVIII в.
 * options:
 *  - refs: массив ключей из REF_CITIES (подписанные ориентиры)
 *  - markers: [{ id, lon, lat, label, color, r }]
 *  - arrows: [{ from: [lon, lat], to: [lon, lat], color, dashed }]
 *  - areas: [{ pts: [[lon,lat],...], fill, stroke }]
 *  - userPoints: [{ lon, lat, num }] (метки, поставленные учеником в № 4)
 *  - targetPoints: [{ lon, lat, num, label }] (правильные ответы для карты ответов в № 4)
 *  - showLegend: строка легенды внизу
 */
export function buildMapSvg(opts = {}) {
  const { refs = [], markers = [], arrows = [], areas = [], userPoints = [], targetPoints = [], showLegend = '' } = opts;
  const { x0, y0, w, h } = MAP_BOUNDS;
  const parts = [];
  parts.push(`<svg viewBox="0 0 420 268" width="420" height="268" xmlns="http://www.w3.org/2000/svg">`);
  // Рамка моря
  parts.push(`<rect x="0" y="0" width="420" height="268" fill="#eef4fa"/>`);
  parts.push(`<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="#dceaf7" stroke="#5a6e82" stroke-width="1"/>`);

  // Суша
  const ramka = [MAP_BOUNDS.lonMin, MAP_BOUNDS.latMin, MAP_BOUNDS.lonMax, MAP_BOUNDS.latMax];
  const kuski = (spisok, fill, sh) => { for (const m of spisok) { const o = obrezat(m, ramka); if (o.length > 2) parts.push(`<polygon points="${ptsStr(o)}" fill="${fill}" stroke="#7d7463" stroke-width="${sh}"/>`); } };
  kuski(SUSHA, '#f7f3e6', 0.9);
  kuski(VODA, '#dceaf7', 0.7);
  // Внутренние моря и озёра
  parts.push(`<polygon points="${ptsStr(SEA_AZOV)}" fill="#dceaf7" stroke="#7d7463" stroke-width="0.6"/>`);
  parts.push(`<polygon points="${ptsStr(LAKE_LADOGA)}" fill="#dceaf7" stroke="#7d7463" stroke-width="0.6"/>`);

  // Выделенные области (без подписей ответа)
  for (const ar of areas) {
    parts.push(`<polygon points="${ptsStr(ar.pts)}" fill="${ar.fill ?? '#ffe27a'}" fill-opacity="0.45" stroke="${ar.stroke ?? '#b30062'}" stroke-width="1.2" stroke-dasharray="4 3"/>`);
  }

  // Градусная сеть
  const lons = [10, 20, 30, 40, 50, 60];
  const lats = [40, 48, 56, 64];
  for (const lon of lons) {
    const [x1, y1] = projectLonLat(lon, MAP_BOUNDS.latMin);
    const [x2, y2] = projectLonLat(lon, MAP_BOUNDS.latMax);
    parts.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#8fa1b3" stroke-width="0.4" stroke-dasharray="2 3"/>`);
    parts.push(`<text x="${x1}" y="${y1 + 10}" font-size="9.2" text-anchor="middle" fill="#4f5f70">${lon}°</text>`);
  }
  for (const lat of lats) {
    const [x1, y1] = projectLonLat(MAP_BOUNDS.lonMin, lat);
    const [x2, y2] = projectLonLat(MAP_BOUNDS.lonMax, lat);
    parts.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#8fa1b3" stroke-width="0.4" stroke-dasharray="2 3"/>`);
    parts.push(`<text x="${x1 - 5}" y="${y1 + 3}" font-size="9.2" text-anchor="end" fill="#4f5f70">${lat}°</text>`);
  }

  // Реки
  for (const r of RIVERS) {
    parts.push(`<polyline points="${ptsStr(r.pts)}" fill="none" stroke="#4f86b8" stroke-width="1.0"/>`);
  }

  // Подписи морей (нейтральные, не выдают ответ)
  const [bsX, bsY] = projectLonLat(34.0, 43.2);
  parts.push(`<text x="${bsX}" y="${bsY}" font-size="9.2" text-anchor="middle" fill="#3a638a">Чёрное море</text>`);
  const [baltX, baltY] = projectLonLat(19.2, 57.6);
  parts.push(`<text x="${baltX}" y="${baltY}" font-size="9" text-anchor="middle" fill="#3a638a">Балтика</text>`);
  const [caspX, caspY] = projectLonLat(50.6, 42.5);
  parts.push(`<text x="${caspX}" y="${caspY}" font-size="9" text-anchor="middle" fill="#3a638a">Касп.</text>`);

  // Стрелки походов
  for (const arr of arrows) {
    const [x1, y1] = projectLonLat(arr.from[0], arr.from[1]);
    const [x2, y2] = projectLonLat(arr.to[0], arr.to[1]);
    const col = arr.color ?? '#b30062';
    parts.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="1.8"${arr.dashed ? ' stroke-dasharray="5 3"' : ''}/>`);
    const ang = Math.atan2(y2 - y1, x2 - x1);
    const L = 7;
    const ax1 = (x2 - L * Math.cos(ang - 0.45)).toFixed(1);
    const ay1 = (y2 - L * Math.sin(ang - 0.45)).toFixed(1);
    const ax2 = (x2 - L * Math.cos(ang + 0.45)).toFixed(1);
    const ay2 = (y2 - L * Math.sin(ang + 0.45)).toFixed(1);
    parts.push(`<polygon points="${x2},${y2} ${ax1},${ay1} ${ax2},${ay2}" fill="${col}"/>`);
  }

  // Опорные ориентиры
  for (const k of refs) {
    const c = REF_CITIES[k];
    if (!c) continue;
    const [x, y] = projectLonLat(c.lon, c.lat);
    parts.push(`<circle cx="${x}" cy="${y}" r="2.3" fill="#333"/>`);
    const dy = k === 'spb' ? -5 : k === 'astrakhan' ? 11 : -5;
    const dx = k === 'warsaw' || k === 'berlin' ? 0 : 4;
    const anchor = k === 'berlin' ? 'end' : 'start';
    parts.push(`<text x="${x + (anchor === 'end' ? -4 : dx)}" y="${y + dy}" font-size="9.2" text-anchor="${anchor}" fill="#222">${c.label}</text>`);
  }

  // Маркеры задания № 3 (цифры 1, 2, 3 или выделенная точка без названия)
  for (const m of markers) {
    const [x, y] = projectLonLat(m.lon, m.lat);
    const r = m.r ?? 6.5;
    parts.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="${m.color ?? '#b30062'}" stroke="#fff" stroke-width="1.2"/>`);
    if (m.label) {
      parts.push(`<text x="${x}" y="${y + 3}" font-size="9.5" font-weight="700" text-anchor="middle" fill="#fff">${m.label}</text>`);
    }
  }

  // Правильные точки для карты ответов № 4
  for (const tp of targetPoints) {
    const [x, y] = projectLonLat(tp.lon, tp.lat);
    parts.push(`<circle cx="${x}" cy="${y}" r="14" fill="#b30062" fill-opacity="0.14" stroke="#b30062" stroke-width="0.9" stroke-dasharray="3 2"/>`);
    parts.push(`<circle cx="${x}" cy="${y}" r="6" fill="#b30062" stroke="#fff" stroke-width="1"/>`);
    parts.push(`<text x="${x}" y="${y + 3}" font-size="9.5" font-weight="700" text-anchor="middle" fill="#fff">${tp.num}</text>`);
    if (tp.label) {
      // рядом вторая точка или опорный город справа – подпись уводим влево
      const sosed = targetPoints.some((q) => { if (q === tp) return false; const [qx, qy] = projectLonLat(q.lon, q.lat); return qx > x && qx - x < 90 && Math.abs(qy - y) < 16; }) || refs.some((k) => { const c = REF_CITIES[k]; if (!c) return false; const [qx, qy] = projectLonLat(c.lon, c.lat); return qx > x && qx - x < 60 && Math.abs(qy - y) < 14; });
      const vlevo = x > 320 || (sosed && x > 110);
      const lx = vlevo ? x - 10 : x + 10;
      const anc = vlevo ? 'end' : 'start';
      parts.push(`<text x="${lx}" y="${y - 6}" font-size="9.5" font-weight="700" text-anchor="${anc}" fill="#b30062">${tp.label}</text>`);
    }
  }

  // Метки пользователя на интерактивной контурной карте № 4
  for (const up of userPoints) {
    const [x, y] = projectLonLat(up.lon, up.lat);
    parts.push(`<circle cx="${x}" cy="${y}" r="6.5" fill="#1b5e20" stroke="#fff" stroke-width="1.2"/>`);
    parts.push(`<text x="${x}" y="${y + 3}" font-size="9.5" font-weight="700" text-anchor="middle" fill="#fff">${up.num}</text>`);
  }

  // Рамка легенды / заголовок внизу
  if (showLegend) {
    parts.push(`<text x="${x0}" y="263" font-size="9.2" fill="#333">${showLegend}</text>`);
  }
  parts.push(`</svg>`);
  return parts.join('');
}

// Обратная проекция для клика по интерактивной карте (из SVG-координат в lon/lat)
export function unprojectXY(x, y) {
  const { lonMin, lonMax, latMin, latMax, x0, y0, w, h } = MAP_BOUNDS;
  const lon = lonMin + ((x - x0) / w) * (lonMax - lonMin);
  const lat = latMax - ((y - y0) / h) * (latMax - latMin);
  return [lon, lat];
}

// Расстояние в SVG-пикселях между двумя парами [lon, lat]
export function mapDistancePx(a, b) {
  const [x1, y1] = projectLonLat(a[0], a[1]);
  const [x2, y2] = projectLonLat(b[0], b[1]);
  return Math.hypot(x2 - x1, y2 - y1);
}

// Универсальная обёртка для компактных иллюстраций (памятники культуры, визуальные источники, памятные знаки)
const cardWrap = (inner, w = 220, h = 140) =>
  `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg"><rect x="0" y="0" width="${w}" height="${h}" fill="#f8f6f0" stroke="#8a8272" stroke-width="1"/>${inner}</svg>`;

// --- Памятники архитектуры и культуры XVIII в. (узнаваемые силуэты, без названий и подсказок ответа) ---
const MONUMENT_SVGS = {
  // Петропавловский собор (высокий тонкий шпиль, барокко)
  petropavlovsky: () => cardWrap(`
    <rect x="20" y="114" width="180" height="14" fill="#d9e2ec"/>
    <rect x="46" y="88" width="96" height="26" fill="#f3dfb0" stroke="#333" stroke-width="1.2"/>
    <rect x="64" y="68" width="24" height="20" fill="#f3dfb0" stroke="#333" stroke-width="1.2"/>
    <rect x="68" y="50" width="16" height="18" fill="#f3dfb0" stroke="#333" stroke-width="1.1"/>
    <polygon points="68,50 76,12 84,50" fill="#e6b800" stroke="#333" stroke-width="1"/>
    <line x1="76" y1="6" x2="76" y2="12" stroke="#333" stroke-width="1.2"/>
    <circle cx="122" cy="80" r="8" fill="#e6b800" stroke="#333" stroke-width="1"/>
    <rect x="114" y="80" width="16" height="8" fill="#f3dfb0" stroke="#333" stroke-width="1"/>
    <rect x="54" y="96" width="8" height="14" fill="#4f5f70"/>
    <rect x="70" y="96" width="12" height="18" fill="#4f5f70"/>
    <rect x="92" y="96" width="8" height="14" fill="#4f5f70"/>
    <rect x="110" y="96" width="8" height="14" fill="#4f5f70"/>
    <rect x="126" y="96" width="8" height="14" fill="#4f5f70"/>
  `),

  // Кунсткамера (симметричные крылья + многоярусная башня со сферой)
  kunstkamera: () => cardWrap(`
    <rect x="16" y="114" width="188" height="12" fill="#d9e2ec"/>
    <rect x="28" y="72" width="164" height="42" fill="#d8ece8" stroke="#333" stroke-width="1.2"/>
    <rect x="90" y="52" width="40" height="20" fill="#d8ece8" stroke="#333" stroke-width="1.2"/>
    <rect x="96" y="34" width="28" height="18" fill="#d8ece8" stroke="#333" stroke-width="1.1"/>
    <polygon points="94,34 110,20 126,34" fill="#7a8c89" stroke="#333" stroke-width="1"/>
    <circle cx="110" cy="14" r="5" fill="#e6b800" stroke="#333" stroke-width="0.9"/>
    <rect x="40" y="82" width="10" height="12" fill="#fff" stroke="#333" stroke-width="0.8"/>
    <rect x="56" y="82" width="10" height="12" fill="#fff" stroke="#333" stroke-width="0.8"/>
    <rect x="72" y="82" width="10" height="12" fill="#fff" stroke="#333" stroke-width="0.8"/>
    <rect x="138" y="82" width="10" height="12" fill="#fff" stroke="#333" stroke-width="0.8"/>
    <rect x="154" y="82" width="10" height="12" fill="#fff" stroke="#333" stroke-width="0.8"/>
    <rect x="170" y="82" width="10" height="12" fill="#fff" stroke="#333" stroke-width="0.8"/>
    <rect x="40" y="99" width="10" height="10" fill="#fff" stroke="#333" stroke-width="0.8"/>
    <rect x="56" y="99" width="10" height="10" fill="#fff" stroke="#333" stroke-width="0.8"/>
    <rect x="154" y="99" width="10" height="10" fill="#fff" stroke="#333" stroke-width="0.8"/>
    <rect x="170" y="99" width="10" height="10" fill="#fff" stroke="#333" stroke-width="0.8"/>
  `),

  // Зимний дворец (длинный фасад с рядами колонн и окон, барокко)
  winter_palace: () => cardWrap(`
    <rect x="14" y="114" width="192" height="12" fill="#e6e0d4"/>
    <rect x="20" y="64" width="180" height="50" fill="#c9e4db" stroke="#333" stroke-width="1.2"/>
    <line x1="20" y1="78" x2="200" y2="78" stroke="#333" stroke-width="1"/>
    <line x1="20" y1="96" x2="200" y2="96" stroke="#333" stroke-width="1"/>
    <rect x="86" y="54" width="48" height="10" fill="#f7f7f7" stroke="#333" stroke-width="1"/>
    <polygon points="88,54 110,44 132,54" fill="#c9e4db" stroke="#333" stroke-width="1"/>
    <rect x="30" y="68" width="8" height="8" fill="#fff" stroke="#333" stroke-width="0.7"/>
    <rect x="46" y="68" width="8" height="8" fill="#fff" stroke="#333" stroke-width="0.7"/>
    <rect x="62" y="68" width="8" height="8" fill="#fff" stroke="#333" stroke-width="0.7"/>
    <rect x="150" y="68" width="8" height="8" fill="#fff" stroke="#333" stroke-width="0.7"/>
    <rect x="166" y="68" width="8" height="8" fill="#fff" stroke="#333" stroke-width="0.7"/>
    <rect x="182" y="68" width="8" height="8" fill="#fff" stroke="#333" stroke-width="0.7"/>
    <rect x="98" y="99" width="10" height="15" fill="#4f5f70"/>
    <rect x="112" y="99" width="10" height="15" fill="#4f5f70"/>
    <line x1="28" y1="64" x2="28" y2="114" stroke="#fff" stroke-width="2"/>
    <line x1="76" y1="64" x2="76" y2="114" stroke="#fff" stroke-width="2"/>
    <line x1="144" y1="64" x2="144" y2="114" stroke="#fff" stroke-width="2"/>
    <line x1="192" y1="64" x2="192" y2="114" stroke="#fff" stroke-width="2"/>
  `),

  // Большой Петергофский дворец и каскад (ступенчатые террасы с фонтаном)
  peterhof: () => cardWrap(`
    <rect x="16" y="110" width="188" height="18" fill="#b7d7f0"/>
    <rect x="28" y="42" width="164" height="32" fill="#f7e2a8" stroke="#333" stroke-width="1.2"/>
    <polygon points="84,42 110,28 136,42" fill="#e6b800" stroke="#333" stroke-width="1"/>
    <rect x="44" y="74" width="132" height="12" fill="#d9cbb0" stroke="#333" stroke-width="1"/>
    <rect x="64" y="86" width="92" height="12" fill="#c7b79a" stroke="#333" stroke-width="1"/>
    <rect x="84" y="98" width="52" height="12" fill="#b7d7f0" stroke="#333" stroke-width="1"/>
    <path d="M110 110 L110 78 M110 78 Q100 84 96 98 M110 78 Q120 84 124 98" fill="none" stroke="#fff" stroke-width="2"/>
    <line x1="56" y1="54" x2="56" y2="66" stroke="#333" stroke-width="1.4"/>
    <line x1="72" y1="54" x2="72" y2="66" stroke="#333" stroke-width="1.4"/>
    <line x1="148" y1="54" x2="148" y2="66" stroke="#333" stroke-width="1.4"/>
    <line x1="164" y1="54" x2="164" y2="66" stroke="#333" stroke-width="1.4"/>
  `),

  // Дом Пашкова (классицизм: холм, центральный корпус с портиком и бельведером, боковые флигели)
  pashkov_house: () => cardWrap(`
    <polygon points="10,126 60,96 160,96 210,126" fill="#c9dec1" stroke="#5b7a52" stroke-width="1"/>
    <rect x="22" y="82" width="38" height="24" fill="#fff" stroke="#333" stroke-width="1.1"/>
    <rect x="160" y="82" width="38" height="24" fill="#fff" stroke="#333" stroke-width="1.1"/>
    <line x1="60" y1="90" x2="78" y2="90" stroke="#333" stroke-width="2"/>
    <line x1="142" y1="90" x2="160" y2="90" stroke="#333" stroke-width="2"/>
    <rect x="78" y="64" width="64" height="42" fill="#fff" stroke="#333" stroke-width="1.2"/>
    <polygon points="74,64 110,50 146,64" fill="#e8e2d5" stroke="#333" stroke-width="1.1"/>
    <rect x="98" y="40" width="24" height="12" fill="#fff" stroke="#333" stroke-width="1"/>
    <circle cx="110" cy="40" r="8" fill="#d9cbb0" stroke="#333" stroke-width="1"/>
    <line x1="88" y1="64" x2="88" y2="92" stroke="#333" stroke-width="1.6"/>
    <line x1="99" y1="64" x2="99" y2="92" stroke="#333" stroke-width="1.6"/>
    <line x1="110" y1="64" x2="110" y2="92" stroke="#333" stroke-width="1.6"/>
    <line x1="121" y1="64" x2="121" y2="92" stroke="#333" stroke-width="1.6"/>
    <line x1="132" y1="64" x2="132" y2="92" stroke="#333" stroke-width="1.6"/>
  `),

  // Таврический дворец (строгий классицизм: портик с фронтоном и низкий купол)
  tauride_palace: () => cardWrap(`
    <rect x="14" y="112" width="192" height="14" fill="#d5e2ce"/>
    <rect x="24" y="84" width="172" height="28" fill="#f7e8c1" stroke="#333" stroke-width="1.2"/>
    <rect x="82" y="70" width="56" height="42" fill="#f7e8c1" stroke="#333" stroke-width="1.2"/>
    <polygon points="78,70 110,54 142,70" fill="#e6d6a8" stroke="#333" stroke-width="1.1"/>
    <path d="M90 54 Q110 34 130 54 Z" fill="#c7d1d6" stroke="#333" stroke-width="1.1"/>
    <line x1="90" y1="70" x2="90" y2="112" stroke="#333" stroke-width="1.8"/>
    <line x1="100" y1="70" x2="100" y2="112" stroke="#333" stroke-width="1.8"/>
    <line x1="110" y1="70" x2="110" y2="112" stroke="#333" stroke-width="1.8"/>
    <line x1="120" y1="70" x2="120" y2="112" stroke="#333" stroke-width="1.8"/>
    <line x1="130" y1="70" x2="130" y2="112" stroke="#333" stroke-width="1.8"/>
  `),

  // Здание Сената в Кремле (классицизм: ротонда с зелёным куполом и флагштоком)
  senate_kremlin: () => cardWrap(`
    <rect x="14" y="114" width="192" height="12" fill="#d6d6d6"/>
    <rect x="30" y="82" width="160" height="32" fill="#f5e39e" stroke="#333" stroke-width="1.2"/>
    <rect x="82" y="56" width="56" height="26" fill="#f5e39e" stroke="#333" stroke-width="1.2"/>
    <path d="M78 56 Q110 24 142 56 Z" fill="#7ea383" stroke="#333" stroke-width="1.2"/>
    <line x1="110" y1="12" x2="110" y2="30" stroke="#333" stroke-width="1.5"/>
    <rect x="92" y="64" width="8" height="14" fill="#fff" stroke="#333" stroke-width="0.9"/>
    <rect x="106" y="64" width="8" height="14" fill="#fff" stroke="#333" stroke-width="0.9"/>
    <rect x="120" y="64" width="8" height="14" fill="#fff" stroke="#333" stroke-width="0.9"/>
    <rect x="44" y="92" width="10" height="12" fill="#fff" stroke="#333" stroke-width="0.8"/>
    <rect x="62" y="92" width="10" height="12" fill="#fff" stroke="#333" stroke-width="0.8"/>
    <rect x="148" y="92" width="10" height="12" fill="#fff" stroke="#333" stroke-width="0.8"/>
    <rect x="166" y="92" width="10" height="12" fill="#fff" stroke="#333" stroke-width="0.8"/>
  `),

  // Медный всадник (силуэт всадника на вздыбленном коне на камне-волнообразном постаменте, без портрета)
  bronze_horseman: () => cardWrap(`
    <rect x="16" y="116" width="188" height="10" fill="#d9e2ec"/>
    <path d="M52 116 L76 80 L156 88 L174 116 Z" fill="#8b9299" stroke="#333" stroke-width="1.2"/>
    <path d="M90 83 L102 58 L128 54 L138 66 L124 72 L106 72 L96 86 Z" fill="#3a4046" stroke="#222" stroke-width="1"/>
    <line x1="128" y1="54" x2="144" y2="40" stroke="#222" stroke-width="2.6"/>
    <line x1="136" y1="64" x2="148" y2="56" stroke="#222" stroke-width="2.2"/>
    <line x1="108" y1="56" x2="108" y2="38" stroke="#222" stroke-width="3.2"/>
    <circle cx="108" cy="34" r="4.5" fill="#222"/>
    <line x1="108" y1="44" x2="124" y2="38" stroke="#222" stroke-width="2"/>
  `),

  // Церковь Покрова в Филях (нарышкинское барокко, ярусная с куполами на концах креста)
  fili_church: () => cardWrap(`
    <rect x="20" y="116" width="180" height="10" fill="#d9e2ec"/>
    <rect x="64" y="88" width="92" height="28" fill="#d45d4a" stroke="#333" stroke-width="1.2"/>
    <rect x="78" y="66" width="64" height="22" fill="#d45d4a" stroke="#333" stroke-width="1.1"/>
    <rect x="92" y="48" width="36" height="18" fill="#fff" stroke="#333" stroke-width="1.1"/>
    <rect x="102" y="34" width="16" height="14" fill="#fff" stroke="#333" stroke-width="1"/>
    <circle cx="110" cy="28" r="6" fill="#e6b800" stroke="#333" stroke-width="0.9"/>
    <circle cx="78" cy="60" r="4.5" fill="#e6b800" stroke="#333" stroke-width="0.8"/>
    <circle cx="142" cy="60" r="4.5" fill="#e6b800" stroke="#333" stroke-width="0.8"/>
    <line x1="110" y1="16" x2="110" y2="22" stroke="#333" stroke-width="1.1"/>
  `),

  // Смольный собор (высокий голубовато-белый барочный ансамбль с пятью главами)
  smolny_cathedral: () => cardWrap(`
    <rect x="16" y="116" width="188" height="10" fill="#dce5dc"/>
    <rect x="82" y="54" width="12" height="14" fill="#c7e2f2" stroke="#333" stroke-width="0.9"/>
    <circle cx="88" cy="48" r="6" fill="#4f7ea6" stroke="#333" stroke-width="0.9"/>
    <rect x="126" y="54" width="12" height="14" fill="#c7e2f2" stroke="#333" stroke-width="0.9"/>
    <circle cx="132" cy="48" r="6" fill="#4f7ea6" stroke="#333" stroke-width="0.9"/>
    <rect x="96" y="44" width="28" height="32" fill="#c7e2f2" stroke="#333" stroke-width="1.1"/>
    <circle cx="110" cy="34" r="11" fill="#4f7ea6" stroke="#333" stroke-width="1"/>
    <rect x="52" y="76" width="116" height="40" fill="#c7e2f2" stroke="#333" stroke-width="1.2"/>
    <rect x="58" y="56" width="16" height="20" fill="#c7e2f2" stroke="#333" stroke-width="1"/>
    <circle cx="66" cy="49" r="7" fill="#4f7ea6" stroke="#333" stroke-width="0.9"/>
    <rect x="146" y="56" width="16" height="20" fill="#c7e2f2" stroke="#333" stroke-width="1"/>
    <circle cx="154" cy="49" r="7" fill="#4f7ea6" stroke="#333" stroke-width="0.9"/>
    <line x1="110" y1="14" x2="110" y2="23" stroke="#333" stroke-width="1.2"/>
    <line x1="106" y1="17" x2="114" y2="17" stroke="#333" stroke-width="1.2"/>
    <path d="M102 116 L102 96 Q110 86 118 96 L118 116" fill="#fff" stroke="#333" stroke-width="1"/>
    <rect x="66" y="88" width="10" height="14" fill="#fff" stroke="#333" stroke-width="0.8"/>
    <rect x="144" y="88" width="10" height="14" fill="#fff" stroke="#333" stroke-width="0.8"/>
  `),

  // Меншикова башня (церковь Архангела Гавриила: ступенчатая башня с тонким верхом)
  menshikov_tower: () => cardWrap(`
    <rect x="20" y="116" width="180" height="10" fill="#e6e0d4"/>
    <rect x="78" y="84" width="64" height="32" fill="#e8c8b5" stroke="#333" stroke-width="1.2"/>
    <rect x="86" y="62" width="48" height="22" fill="#f5e9dc" stroke="#333" stroke-width="1.1"/>
    <rect x="96" y="42" width="28" height="20" fill="#f5e9dc" stroke="#333" stroke-width="1"/>
    <polygon points="98,42 110,16 122,42" fill="#d9b44a" stroke="#333" stroke-width="1"/>
    <line x1="110" y1="10" x2="110" y2="16" stroke="#333" stroke-width="1.1"/>
    <rect x="102" y="96" width="16" height="20" fill="#4f5f70"/>
  `),

  // Адмиралтейство (узнаваемый силуэт с центральной башней? нет, чтобы не путать XIX в., возьмём Сухареву башню или Казанский? Нет, строго XVIII в. – Большой Екатерининский дворец в Царском Селе)
  catherine_palace: () => cardWrap(`
    <rect x="12" y="112" width="196" height="14" fill="#d4e3cc"/>
    <rect x="18" y="66" width="184" height="46" fill="#7fc1e8" stroke="#333" stroke-width="1.2"/>
    <line x1="18" y1="84" x2="202" y2="84" stroke="#fff" stroke-width="1.8"/>
    <rect x="160" y="50" width="34" height="16" fill="#7fc1e8" stroke="#333" stroke-width="1"/>
    <circle cx="177" cy="44" r="6" fill="#e6b800" stroke="#333" stroke-width="0.9"/>
    <line x1="36" y1="66" x2="36" y2="112" stroke="#fff" stroke-width="2.2"/>
    <line x1="68" y1="66" x2="68" y2="112" stroke="#fff" stroke-width="2.2"/>
    <line x1="100" y1="66" x2="100" y2="112" stroke="#fff" stroke-width="2.2"/>
    <line x1="132" y1="66" x2="132" y2="112" stroke="#fff" stroke-width="2.2"/>
    <line x1="164" y1="66" x2="164" y2="112" stroke="#fff" stroke-width="2.2"/>
    <rect x="46" y="92" width="10" height="12" fill="#fff"/>
    <rect x="78" y="92" width="10" height="12" fill="#fff"/>
    <rect x="110" y="92" width="10" height="12" fill="#fff"/>
    <rect x="142" y="92" width="10" height="12" fill="#fff"/>
  `),
};

// --- Визуальные источники для задания № 2 (схематические изображения монет, гравюр, указов, знаков эпохи XVIII в., без выдачи ответа) ---
const SOURCE2_SVGS = {
  // Серебряная монета (образца XVIII в., силуэт двуглавого орла схематически)
  coin_1721: () => cardWrap(`
    <circle cx="110" cy="70" r="52" fill="#e8e8e8" stroke="#444" stroke-width="2.2"/>
    <circle cx="110" cy="70" r="44" fill="none" stroke="#666" stroke-width="0.9" stroke-dasharray="3 2"/>
    <text x="110" y="48" font-size="11" font-weight="700" text-anchor="middle" fill="#333">МОНЕТА</text>
    <text x="110" y="68" font-size="13" font-weight="700" text-anchor="middle" fill="#222">1 РУБЛЬ</text>
    <path d="M90 88 L110 78 L130 88 L118 98 L102 98 Z" fill="#999" stroke="#333" stroke-width="0.9"/>
    <text x="110" y="109" font-size="9" text-anchor="middle" fill="#555">1704 г.</text>
  `),
  // Гравюра / плакат о строительстве флота
  fleet_ship: () => cardWrap(`
    <rect x="12" y="98" width="196" height="28" fill="#b7d7f0"/>
    <polygon points="48,96 172,96 158,112 62,112" fill="#7c5638" stroke="#222" stroke-width="1.2"/>
    <line x1="88" y1="96" x2="88" y2="30" stroke="#333" stroke-width="2.2"/>
    <line x1="128" y1="96" x2="128" y2="24" stroke="#333" stroke-width="2.2"/>
    <polygon points="88,36 116,44 116,74 88,78" fill="#fff" stroke="#333" stroke-width="1"/>
    <polygon points="128,30 158,40 158,72 128,76" fill="#fff" stroke="#333" stroke-width="1"/>
    <polygon points="128,24 148,20 128,30" fill="#4f7ea6"/>
  `),
  // Схема таблицы с 14 строками (ранги / классы без названия документа)
  table_14: () => cardWrap(`
    <rect x="44" y="16" width="132" height="108" fill="#fff" stroke="#333" stroke-width="1.4"/>
    <text x="110" y="30" font-size="9.5" font-weight="700" text-anchor="middle" fill="#222">3 колонки · 14 классов</text>
    <line x1="44" y1="36" x2="176" y2="36" stroke="#333" stroke-width="1"/>
    <line x1="88" y1="36" x2="88" y2="124" stroke="#555" stroke-width="0.9"/>
    <line x1="132" y1="36" x2="132" y2="124" stroke="#555" stroke-width="0.9"/>
    <text x="66" y="48" font-size="9.2" text-anchor="middle" fill="#333">Военная</text>
    <text x="110" y="48" font-size="9.2" text-anchor="middle" fill="#333">Статская</text>
    <text x="154" y="48" font-size="8.6" text-anchor="middle" fill="#333">Придв.</text>
    <line x1="44" y1="53" x2="176" y2="53" stroke="#888" stroke-width="0.7"/>
    <text x="66" y="65" font-size="9.2" text-anchor="middle" fill="#555">класс I</text>
    <text x="110" y="65" font-size="9.2" text-anchor="middle" fill="#555">класс I</text>
    <text x="154" y="65" font-size="9.2" text-anchor="middle" fill="#555">класс I</text>
    <text x="110" y="84" font-size="10" text-anchor="middle" fill="#777">...</text>
    <text x="66" y="106" font-size="8.2" text-anchor="middle" fill="#555">класс XIV</text>
    <text x="110" y="106" font-size="8.2" text-anchor="middle" fill="#555">класс XIV</text>
    <text x="154" y="106" font-size="8.2" text-anchor="middle" fill="#555">класс XIV</text>
  `),
  // Схема печатного издания (газета / книга нач. XVIII в.)
  newspaper: () => cardWrap(`
    <rect x="46" y="14" width="128" height="112" fill="#f7f1dd" stroke="#444" stroke-width="1.3"/>
    <line x1="58" y1="30" x2="162" y2="30" stroke="#333" stroke-width="2"/>
    <text x="110" y="46" font-size="9" font-weight="700" text-anchor="middle" fill="#333">О военных и иных делах</text>
    <line x1="58" y1="54" x2="162" y2="54" stroke="#777" stroke-width="0.8"/>
    <line x1="58" y1="64" x2="156" y2="64" stroke="#777" stroke-width="0.8"/>
    <line x1="58" y1="74" x2="160" y2="74" stroke="#777" stroke-width="0.8"/>
    <line x1="58" y1="84" x2="148" y2="84" stroke="#777" stroke-width="0.8"/>
    <line x1="58" y1="98" x2="162" y2="98" stroke="#777" stroke-width="0.8"/>
    <text x="110" y="114" font-size="9.2" text-anchor="middle" fill="#555">Напечатано в Москве</text>
  `),
  // Бумажный денежный знак (ассигнация)
  assignation: () => cardWrap(`
    <rect x="26" y="26" width="168" height="88" fill="#f0ead6" stroke="#4a4236" stroke-width="1.5"/>
    <rect x="34" y="34" width="152" height="72" fill="none" stroke="#6b604e" stroke-width="0.9" stroke-dasharray="4 2"/>
    <text x="110" y="54" font-size="10.5" font-weight="700" text-anchor="middle" fill="#333">ГОСУДАРСТВЕННЫЙ</text>
    <text x="110" y="70" font-size="12" font-weight="700" text-anchor="middle" fill="#222">25 РУБЛЕЙ</text>
    <text x="110" y="88" font-size="9.5" text-anchor="middle" fill="#555">бумажный денежный знак</text>
  `),
  // Жалованная грамота (свиток / лист с сургучной печатью)
  charter: () => cardWrap(`
    <rect x="44" y="18" width="132" height="104" fill="#fffaf0" stroke="#554d3e" stroke-width="1.4"/>
    <line x1="58" y1="36" x2="162" y2="36" stroke="#333" stroke-width="1.4"/>
    <line x1="58" y1="48" x2="162" y2="48" stroke="#777" stroke-width="0.9"/>
    <line x1="58" y1="60" x2="150" y2="60" stroke="#777" stroke-width="0.9"/>
    <line x1="58" y1="72" x2="158" y2="72" stroke="#777" stroke-width="0.9"/>
    <circle cx="144" cy="96" r="14" fill="#b32424" stroke="#6e1313" stroke-width="1.2"/>
    <circle cx="144" cy="96" r="8" fill="none" stroke="#fff" stroke-width="1"/>
    <text x="86" y="99" font-size="9.2" text-anchor="middle" fill="#444">Подпись монарха</text>
  `),
  // Медаль за морскую победу (овальный контур с якорем и датой-подсказкой? Нет, без даты!)
  medal_sea: () => cardWrap(`
    <circle cx="110" cy="70" r="44" fill="#d9cbb0" stroke="#5a4f3a" stroke-width="2"/>
    <circle cx="110" cy="70" r="37" fill="none" stroke="#7a6d52" stroke-width="0.8"/>
    <text x="110" y="54" font-size="9" font-weight="700" text-anchor="middle" fill="#333">МОРСКАЯ</text>
    <text x="110" y="68" font-size="9" font-weight="700" text-anchor="middle" fill="#333">ПОБЕДА</text>
    <line x1="110" y1="76" x2="110" y2="98" stroke="#333" stroke-width="2"/>
    <line x1="98" y1="84" x2="122" y2="84" stroke="#333" stroke-width="1.8"/>
    <path d="M98 92 Q110 104 122 92" fill="none" stroke="#333" stroke-width="1.8"/>
  `),
  // Знак бородачей (схематичный жетон с усами/бородой)
  beard_token: () => cardWrap(`
    <circle cx="110" cy="70" r="44" fill="#d2b48c" stroke="#5a4630" stroke-width="2"/>
    <circle cx="110" cy="70" r="38" fill="none" stroke="#7a6248" stroke-width="0.9"/>
    <path d="M88 64 Q110 56 132 64 Q124 76 110 74 Q96 76 88 64 Z" fill="#4a3728"/>
    <path d="M94 74 Q110 100 126 74 Z" fill="#4a3728"/>
    <text x="110" y="46" font-size="7" font-weight="700" text-anchor="middle" fill="#222">ДЕНГИ ВЗЯТЫ</text>
  `),
  // Здание университета / академии (колоннада и книга)
  academy_facade: () => cardWrap(`
    <rect x="20" y="106" width="180" height="16" fill="#d9e2ec"/>
    <rect x="34" y="54" width="152" height="52" fill="#f3ebd3" stroke="#333" stroke-width="1.2"/>
    <polygon points="30,54 110,24 190,54" fill="#e0d5b5" stroke="#333" stroke-width="1.2"/>
    <line x1="58" y1="54" x2="58" y2="106" stroke="#333" stroke-width="2.2"/>
    <line x1="84" y1="54" x2="84" y2="106" stroke="#333" stroke-width="2.2"/>
    <line x1="110" y1="54" x2="110" y2="106" stroke="#333" stroke-width="2.2"/>
    <line x1="136" y1="54" x2="136" y2="106" stroke="#333" stroke-width="2.2"/>
    <line x1="162" y1="54" x2="162" y2="106" stroke="#333" stroke-width="2.2"/>
  `),
  // Кондиции / акт ограничения власти (разорванный лист)
  torn_sheet: () => cardWrap(`
    <polygon points="48,18 106,18 100,48 112,72 102,100 108,122 48,122" fill="#fffaf0" stroke="#333" stroke-width="1.2"/>
    <polygon points="116,18 172,18 172,122 118,122 112,100 122,72 110,48" fill="#fffaf0" stroke="#333" stroke-width="1.2"/>
    <line x1="58" y1="42" x2="94" y2="42" stroke="#777" stroke-width="1"/>
    <line x1="58" y1="58" x2="98" y2="58" stroke="#777" stroke-width="1"/>
    <line x1="126" y1="42" x2="160" y2="42" stroke="#777" stroke-width="1"/>
    <line x1="126" y1="58" x2="160" y2="58" stroke="#777" stroke-width="1"/>
  `),
  // Паровой двигатель / механический станок (символ пром. переворота / мануфактуры)
  manufactory: () => cardWrap(`
    <rect x="24" y="106" width="172" height="16" fill="#d9d4c7"/>
    <rect x="34" y="58" width="106" height="48" fill="#c79e82" stroke="#333" stroke-width="1.2"/>
    <rect x="148" y="28" width="22" height="78" fill="#8c6d56" stroke="#333" stroke-width="1.2"/>
    <circle cx="159" cy="18" r="8" fill="#ddd"/>
    <circle cx="170" cy="14" r="6" fill="#eee"/>
    <rect x="46" y="72" width="16" height="16" fill="#fff" stroke="#333" stroke-width="0.9"/>
    <rect x="74" y="72" width="16" height="16" fill="#fff" stroke="#333" stroke-width="0.9"/>
    <rect x="102" y="72" width="16" height="16" fill="#fff" stroke="#333" stroke-width="0.9"/>
  `),
  // Схема трёх ветвей / палат (уложенная комиссия / просвещённый абсолютизм)
  assembly_hall: () => cardWrap(`
    <rect x="22" y="24" width="176" height="92" fill="#f5f0e6" stroke="#333" stroke-width="1.2"/>
    <rect x="86" y="34" width="48" height="16" fill="#e6b800" stroke="#333" stroke-width="1"/>
    <text x="110" y="45" font-size="7.6" text-anchor="middle" fill="#222">СОБРАНИЕ</text>
    <circle cx="54" cy="72" r="5" fill="#4f5f70"/>
    <circle cx="76" cy="72" r="5" fill="#4f5f70"/>
    <circle cx="98" cy="72" r="5" fill="#4f5f70"/>
    <circle cx="122" cy="72" r="5" fill="#4f5f70"/>
    <circle cx="144" cy="72" r="5" fill="#4f5f70"/>
    <circle cx="166" cy="72" r="5" fill="#4f5f70"/>
    <circle cx="65" cy="92" r="5" fill="#7c5638"/>
    <circle cx="95" cy="92" r="5" fill="#7c5638"/>
    <circle cx="125" cy="92" r="5" fill="#7c5638"/>
    <circle cx="155" cy="92" r="5" fill="#7c5638"/>
  `),
};

// --- Визуальные символы для задания № 10 (память о ВОВ и XXI в., без выдачи ответа) ---
const TASK10_SVGS = {
  eternal_flame: () => cardWrap(`
    <rect x="20" y="108" width="180" height="14" fill="#d0d0d0"/>
    <polygon points="110,82 126,108 94,108" fill="#555"/>
    <polygon points="82,98 138,98 110,112" fill="#666" stroke="#333" stroke-width="0.8"/>
    <path d="M110 86 Q96 66 110 38 Q124 66 110 86 Z" fill="#e67e22" stroke="#b35400" stroke-width="1"/>
    <path d="M110 84 Q103 70 110 54 Q117 70 110 84 Z" fill="#ffd200"/>
  `),
  star_ribbon: () => cardWrap(`
    <rect x="16" y="112" width="188" height="14" fill="#d9d4c7"/>
    <rect x="28" y="92" width="26" height="20" fill="#efe6d5" stroke="#333" stroke-width="1"/>
    <rect x="58" y="82" width="22" height="30" fill="#efe6d5" stroke="#333" stroke-width="1"/>
    <rect x="142" y="86" width="22" height="26" fill="#efe6d5" stroke="#333" stroke-width="1"/>
    <rect x="168" y="96" width="24" height="16" fill="#efe6d5" stroke="#333" stroke-width="1"/>
    <line x1="60.4" y1="40.0" x2="76.0" y2="40.0" stroke="#c0392b" stroke-width="2"/>
    <line x1="59.3" y1="44.2" x2="72.8" y2="52.0" stroke="#c0392b" stroke-width="2"/>
    <line x1="56.2" y1="47.3" x2="64.0" y2="60.8" stroke="#c0392b" stroke-width="2"/>
    <line x1="52.0" y1="48.4" x2="52.0" y2="64.0" stroke="#c0392b" stroke-width="2"/>
    <line x1="47.8" y1="47.3" x2="40.0" y2="60.8" stroke="#c0392b" stroke-width="2"/>
    <line x1="44.7" y1="44.2" x2="31.2" y2="52.0" stroke="#c0392b" stroke-width="2"/>
    <line x1="43.6" y1="40.0" x2="28.0" y2="40.0" stroke="#c0392b" stroke-width="2"/>
    <line x1="44.7" y1="35.8" x2="31.2" y2="28.0" stroke="#c0392b" stroke-width="2"/>
    <line x1="47.8" y1="32.7" x2="40.0" y2="19.2" stroke="#c0392b" stroke-width="2"/>
    <line x1="52.0" y1="31.6" x2="52.0" y2="16.0" stroke="#c0392b" stroke-width="2"/>
    <line x1="56.2" y1="32.7" x2="64.0" y2="19.2" stroke="#c0392b" stroke-width="2"/>
    <line x1="59.3" y1="35.8" x2="72.8" y2="28.0" stroke="#c0392b" stroke-width="2"/>
    <line x1="176.4" y1="42.0" x2="192.0" y2="42.0" stroke="#2a5db0" stroke-width="2"/>
    <line x1="175.3" y1="46.2" x2="188.8" y2="54.0" stroke="#2a5db0" stroke-width="2"/>
    <line x1="172.2" y1="49.3" x2="180.0" y2="62.8" stroke="#2a5db0" stroke-width="2"/>
    <line x1="168.0" y1="50.4" x2="168.0" y2="66.0" stroke="#2a5db0" stroke-width="2"/>
    <line x1="163.8" y1="49.3" x2="156.0" y2="62.8" stroke="#2a5db0" stroke-width="2"/>
    <line x1="160.7" y1="46.2" x2="147.2" y2="54.0" stroke="#2a5db0" stroke-width="2"/>
    <line x1="159.6" y1="42.0" x2="144.0" y2="42.0" stroke="#2a5db0" stroke-width="2"/>
    <line x1="160.7" y1="37.8" x2="147.2" y2="30.0" stroke="#2a5db0" stroke-width="2"/>
    <line x1="163.8" y1="34.7" x2="156.0" y2="21.2" stroke="#2a5db0" stroke-width="2"/>
    <line x1="168.0" y1="33.6" x2="168.0" y2="18.0" stroke="#2a5db0" stroke-width="2"/>
    <line x1="172.2" y1="34.7" x2="180.0" y2="21.2" stroke="#2a5db0" stroke-width="2"/>
    <line x1="175.3" y1="37.8" x2="188.8" y2="30.0" stroke="#2a5db0" stroke-width="2"/>
    <polygon points="110,40 118,62 141,62 123,76 130,98 110,85 90,98 97,76 79,62 102,62" fill="#c0392b" stroke="#7d2219" stroke-width="1"/>
  `),
  obelisk: () => cardWrap(`
    <rect x="18" y="114" width="184" height="12" fill="#d9e2ec"/>
    <polygon points="88,114 96,92 124,92 132,114" fill="#9aa5b1" stroke="#333" stroke-width="1.2"/>
    <polygon points="100,92 106,24 114,24 120,92" fill="#cbd2d9" stroke="#333" stroke-width="1.2"/>
    <polygon points="106,24 110,12 114,24" fill="#cbd2d9" stroke="#333" stroke-width="1"/>
    <polygon points="110,6 113,13 107,13" fill="#c0392b"/>
  `),
  space_rocket: () => cardWrap(`
    <rect x="18" y="110" width="184" height="16" fill="#2c3e50"/>
    <rect x="18" y="14" width="184" height="96" fill="#1f3144"/>
    <circle cx="52" cy="36" r="1.5" fill="#fff"/>
    <circle cx="80" cy="28" r="1.2" fill="#fff"/>
    <circle cx="152" cy="34" r="1.8" fill="#fff"/>
    <circle cx="170" cy="60" r="1.2" fill="#fff"/>
    <polygon points="100,98 100,48 110,24 120,48 120,98" fill="#ecf0f1" stroke="#333" stroke-width="1"/>
    <polygon points="100,76 86,98 100,98" fill="#e74c3c"/>
    <polygon points="120,76 134,98 120,98" fill="#e74c3c"/>
    <circle cx="110" cy="58" r="5" fill="#3498db"/>
  `),
  bridge_sea: () => cardWrap(`
    <rect x="16" y="112" width="188" height="14" fill="#d9d4c7"/>
    <rect x="70" y="102" width="80" height="10" fill="#c9c2b2" stroke="#333" stroke-width="1"/>
    <rect x="84" y="90" width="52" height="12" fill="#ddd6c6" stroke="#333" stroke-width="1"/>
    <rect x="101" y="30" width="18" height="60" fill="#efe6d5" stroke="#333" stroke-width="1.2"/>
    <rect x="96" y="24" width="28" height="6" fill="#ddd6c6" stroke="#333" stroke-width="1"/>
    <polygon points="110,6 113,14 121,14 115,18 117,25 110,21 103,25 105,18 99,14 107,14" fill="#c0392b"/>
    <rect x="30" y="84" width="22" height="28" fill="#efe6d5" stroke="#333" stroke-width="1"/>
    <rect x="168" y="84" width="22" height="28" fill="#efe6d5" stroke="#333" stroke-width="1"/>
  `),
  museum_arch: () => cardWrap(`
    <rect x="16" y="112" width="188" height="14" fill="#d9d4c7"/>
    <rect x="34" y="54" width="152" height="58" fill="#efe6d5" stroke="#333" stroke-width="1.2"/>
    <path d="M78 112 L78 78 Q110 50 142 78 L142 112" fill="#4f5f70" stroke="#333" stroke-width="1.2"/>
    <rect x="48" y="70" width="16" height="22" fill="#fff" stroke="#333" stroke-width="0.9"/>
    <rect x="156" y="70" width="16" height="22" fill="#fff" stroke="#333" stroke-width="0.9"/>
  `),
  stadium_rings: () => cardWrap(`
    <rect x="16" y="106" width="188" height="18" fill="#cfe2f3"/>
    <path d="M36 106 Q110 42 184 106 Z" fill="#fff" stroke="#333" stroke-width="1.4"/>
    <line x1="45.0" y1="38.0" x2="67.0" y2="38.0" stroke="#2a5db0" stroke-width="2"/>
    <line x1="50.5" y1="28.5" x2="61.5" y2="47.5" stroke="#2a5db0" stroke-width="2"/>
    <line x1="61.5" y1="28.5" x2="50.5" y2="47.5" stroke="#2a5db0" stroke-width="2"/>
    <line x1="97.0" y1="30.0" x2="123.0" y2="30.0" stroke="#2a5db0" stroke-width="2"/>
    <line x1="103.5" y1="18.7" x2="116.5" y2="41.3" stroke="#2a5db0" stroke-width="2"/>
    <line x1="116.5" y1="18.7" x2="103.5" y2="41.3" stroke="#2a5db0" stroke-width="2"/>
    <line x1="153.0" y1="38.0" x2="175.0" y2="38.0" stroke="#2a5db0" stroke-width="2"/>
    <line x1="158.5" y1="28.5" x2="169.5" y2="47.5" stroke="#2a5db0" stroke-width="2"/>
    <line x1="169.5" y1="28.5" x2="158.5" y2="47.5" stroke="#2a5db0" stroke-width="2"/>
  `),
  portrait_frame: () => cardWrap(`
    <rect x="52" y="16" width="116" height="108" fill="#f7f1e3" stroke="#5a4f3a" stroke-width="2.2"/>
    <rect x="60" y="24" width="100" height="92" fill="none" stroke="#8a7a5c" stroke-width="0.9"/>
    <circle cx="110" cy="60" r="16" fill="#d9cbb0" stroke="#5a4f3a" stroke-width="1"/>
    <path d="M78 110 Q110 82 142 110 Z" fill="#5a6e82" stroke="#333" stroke-width="1"/>
  `),
};

export function renderMonumentSvg(key) {
  const fn = MONUMENT_SVGS[key];
  return fn ? fn() : cardWrap('<text x="110" y="72" font-size="11" text-anchor="middle">Изображение</text>');
}

export function renderSource2Svg(key) {
  const fn = SOURCE2_SVGS[key];
  return fn ? fn() : cardWrap('<text x="110" y="72" font-size="11" text-anchor="middle">Источник</text>');
}

export function renderTask10Svg(key) {
  const fn = TASK10_SVGS[key];
  return fn ? fn() : cardWrap('<text x="110" y="72" font-size="11" text-anchor="middle">Изображение</text>');
}

export const MONUMENT_NAMES = {
  petropavlovsky: 'Петропавловский собор (Санкт-Петербург, 1712–1733)',
  kunstkamera: 'Кунсткамера (Санкт-Петербург, 1718–1734)',
  winter_palace: 'Зимний дворец (Санкт-Петербург, 1754–1762)',
  peterhof: 'Большой Петергофский дворец и каскад (XVIII в.)',
  pashkov_house: 'Дом Пашкова (Москва, 1784–1786)',
  tauride_palace: 'Таврический дворец (Санкт-Петербург, 1783–1789)',
  senate_kremlin: 'Здание Сената в Кремле (Москва, 1776–1787)',
  bronze_horseman: 'Медный всадник (Санкт-Петербург, 1782)',
  fili_church: 'Церковь Покрова в Филях (Москва, 1690–1694)',
  smolny_cathedral: 'Смольный собор (Санкт-Петербург, 1748–1769)',
  menshikov_tower: 'Меншикова башня (Москва, 1704–1707)',
  catherine_palace: 'Екатерининский дворец в Царском Селе (1752–1756)',
};
