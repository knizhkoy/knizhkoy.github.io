// Движок ВПР по физике 7 класс (2027 год): проверка ответов, оценка, сборка вариантов,
// план подготовки и точные SVG-чертежи (графики, шкалы приборов, рычаги).
import { META, TASKS, TYPE_ORDER, VARIANTS } from './vprfiz7-dannye.js';

export { fizHtml } from './fiz-tekst.js';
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
  .replace(/\u00a0/g, '')
  .replace(/,/g, '.')
  .replace(/[.!]+$/, '')
  .replace(/\s+/g, '');

export function proveritOtvet(task, raw) {
  if (!task || !task.auto) return { verno: false, bally: 0, pusto: true };
  const u = normOtvet(raw);
  if (!u) return { verno: false, bally: 0, pusto: true };
  const want = normOtvet(task.answer);
  let verno = u === want;
  if (!verno) {
    const un = Number(u);
    const wn = Number(want);
    if (Number.isFinite(un) && Number.isFinite(wn) && Math.abs(un - wn) < 1e-6) verno = true;
  }
  return { verno, bally: verno ? task.points : 0, pusto: false };
}

export function itogVariantBally(tasks, scores) {
  let sum = 0;
  tasks.forEach((_, i) => {
    sum += Number(scores[i]) || 0;
  });
  return sum;
}

export const summaBallov = (list) => list.reduce((s, t) => s + (t ? t.points : 0), 0);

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

// ---------- SVG-рисунки (чёрно-белые/контрастные, подходят и для экрана, и для vpr-potok.mjs) ----------
function svgGraph(d) {
  const W = 240;
  const H = 156;
  const ox = 36;
  const oy = 124;
  const pw = 182;
  const ph = 98;
  const maxX = Number(d.maxX) || 6;
  const maxY = Number(d.maxY) || 10;
  const niceMaxY = maxY <= 6 ? 6 : maxY <= 12 ? 12 : Math.ceil(maxY / 10) * 10;
  const X = (v) => +(ox + (v / maxX) * pw).toFixed(1);
  const Y = (v) => +(oy - (v / niceMaxY) * ph).toFixed(1);

  const gridLines = [];
  const labels = [];
  // Vertical grid (every integer or every 2)
  const stepX = maxX <= 6 ? 1 : 2;
  for (let gx = 0; gx <= maxX; gx += stepX) {
    const px = X(gx);
    gridLines.push(`<line x1="${px}" y1="${oy - ph}" x2="${px}" y2="${oy}" stroke="#bbb" stroke-width="0.6"/>`);
    if (gx > 0) labels.push(`<text x="${px}" y="${oy + 13}" font-size="11.5" text-anchor="middle" fill="#222">${gx}</text>`);
  }
  // Horizontal grid (4 or 5 ticks)
  const stepY = niceMaxY <= 6 ? 1 : niceMaxY <= 20 ? 2 : niceMaxY <= 40 ? 5 : 10;
  const podpis = niceMaxY <= 6 ? 1 : niceMaxY <= 12 ? 2 : niceMaxY <= 20 ? 4 : niceMaxY <= 40 ? 10 : 20;
  for (let gy = 0; gy <= niceMaxY; gy += stepY) {
    const py = Y(gy);
    gridLines.push(`<line x1="${ox}" y1="${py}" x2="${ox + pw}" y2="${py}" stroke="#bbb" stroke-width="0.6"/>`);
    if (gy % podpis === 0) labels.push(`<text x="${ox - 6}" y="${py + 3}" font-size="11.5" text-anchor="end" fill="#222">${gy}</text>`);
  }

  const pts = d.points.map(([px, py]) => `${X(px)},${Y(py)}`).join(' ');
  const dots = d.points.map(([px, py]) => `<circle cx="${X(px)}" cy="${Y(py)}" r="2.6" fill="#b30062"/>`).join('');

  return `<svg class="vfzsm-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="График ${esc(d.ylabel)}(${esc(d.xlabel)})">
    <rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>
    ${gridLines.join('')}
    <line x1="${ox}" y1="${oy}" x2="${ox + pw + 8}" y2="${oy}" stroke="#222" stroke-width="1.5"/>
    <line x1="${ox}" y1="${oy}" x2="${ox}" y2="${oy - ph - 10}" stroke="#222" stroke-width="1.5"/>
    <polyline points="${pts}" fill="none" stroke="#b30062" stroke-width="2.2"/>
    ${dots}
    ${labels.join('')}
    <text x="${ox + pw + 4}" y="${oy + 26}" font-size="11.5" text-anchor="end" fill="#222">${esc(d.xlabel)}, ${esc(d.xunit)}</text>
    <text x="${ox + 4}" y="${oy - ph - 12}" font-size="11.5" text-anchor="start" fill="#222">${esc(d.ylabel)}, ${esc(d.yunit)}</text>
  </svg>`;
}

function svgScale(d) {
  const W = 250;
  const H = 82;
  const x0 = 20;
  const x1 = 226;
  const baseY = 48;
  const min = Number(d.min);
  const max = Number(d.max);
  const step = Number(d.step);
  const divs = Number(d.divs);
  const val = Number(d.value);
  const totalDivs = Math.round(((max - min) / step) * divs);
  const posX = (v) => +(x0 + ((v - min) / (max - min)) * (x1 - x0)).toFixed(1);

  const ticks = [];
  const nums = [];
  for (let i = 0; i <= totalDivs; i++) {
    const v = min + (i * step) / divs;
    const tx = posX(v);
    const major = i % divs === 0;
    const h = major ? 16 : 9;
    ticks.push(`<line x1="${tx}" y1="${baseY - h}" x2="${tx}" y2="${baseY}" stroke="#222" stroke-width="${major ? 1.4 : 0.9}"/>`);
    if (major) {
      nums.push(`<text x="${tx}" y="${baseY + 14}" font-size="12" text-anchor="middle" fill="#222">${String(Number(v.toFixed(2))).replace('.', ',')}</text>`);
    }
  }

  const pv = posX(val);
  return `<svg class="vfzsm-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Шкала прибора">
    <rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>
    <rect x="${x0}" y="22" width="${(pv - x0).toFixed(1)}" height="8" fill="#ffe27a" stroke="#222" stroke-width="0.6"/>
    <line x1="${x0}" y1="${baseY}" x2="${x1}" y2="${baseY}" stroke="#222" stroke-width="1.4"/>
    ${ticks.join('')}
    ${nums.join('')}
    <polygon points="${pv},29 ${pv - 4},19 ${pv + 4},19" fill="#b30062"/>
    <text x="${(x0 + x1) / 2}" y="${baseY + 29}" font-size="12" text-anchor="middle" fill="#222">${esc(d.unit)}</text>
  </svg>`;
}

function svgLever(d) {
  const W = 240;
  const H = 104;
  const cx = 120;
  const cy = 44;
  const unit = 20;
  const l1 = Number(d.l1);
  const l2 = Number(d.l2);
  const lx1 = cx - l1 * unit;
  const lx2 = cx + l2 * unit;

  const marks = [];
  for (let i = -4; i <= 4; i++) {
    const mx = cx + i * unit;
    marks.push(`<line x1="${mx}" y1="${cy - 4}" x2="${mx}" y2="${cy + 4}" stroke="#222" stroke-width="1.2"/>`);
  }

  return `<svg class="vfzsm-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Рычаг в равновесии">
    <rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>
    <polygon points="${cx},${cy} ${cx - 8},${cy + 16} ${cx + 8},${cy + 16}" fill="#ffe27a" stroke="#222" stroke-width="1.3"/>
    <line x1="${cx - 88}" y1="${cy}" x2="${cx + 88}" y2="${cy}" stroke="#222" stroke-width="2.4"/>
    ${marks.join('')}
    <line x1="${lx1}" y1="${cy}" x2="${lx1}" y2="${cy + 22}" stroke="#222" stroke-width="1.2"/>
    <rect x="${lx1 - 15}" y="${cy + 22}" width="30" height="22" fill="#eee" stroke="#222" stroke-width="1.3"/>
    <text x="${lx1}" y="${cy + 36}" font-size="12" text-anchor="middle" fill="#222">${esc(d.f1)}</text>
    <line x1="${lx2}" y1="${cy}" x2="${lx2}" y2="${cy + 22}" stroke="#222" stroke-width="1.2"/>
    <rect x="${lx2 - 15}" y="${cy + 22}" width="30" height="22" fill="#fff3c9" stroke="#222" stroke-width="1.3"/>
    <text x="${lx2}" y="${cy + 36}" font-size="12" text-anchor="middle" fill="#222">${esc(d.f2)}</text>
    <text x="${(cx + lx1) / 2}" y="${cy - 10}" font-size="11.5" text-anchor="middle" fill="#222">${l1} дел.</text>
    <text x="${(cx + lx2) / 2}" y="${cy - 10}" font-size="11.5" text-anchor="middle" fill="#222">${d.hideL2 ? '? дел.' : `${l2} дел.`}</text>
  </svg>`;
}

export function svgZadaniya(task) {
  if (!task?.svgType || !task.data) return '';
  if (task.svgType === 'graph') return svgGraph(task.data);
  if (task.svgType === 'scale') return svgScale(task.data);
  if (task.svgType === 'lever') return svgLever(task.data);
  return '';
}

export function podgotovkaPoTemam(weakTypes, targetDateStr, todayDate = new Date()) {
  const unique = [...new Set(weakTypes)].filter((tp) => TYPE_ORDER.includes(tp));
  const items = unique.length ? unique : ['1', '2', '4', '6', '8', '9'];
  const nameOf = (tp) => TASKS.find((t) => t.type === tp)?.title ?? `Задание ${tp}`;
  const ptsOf = (tp) => TASKS.find((t) => t.type === tp)?.points ?? 1;

  let daysLeft = 14;
  if (targetDateStr && /^\d{4}-\d{2}-\d{2}$/.test(targetDateStr)) {
    const [yy, mm, dd] = targetDateStr.split('-').map(Number);
    const target = new Date(yy, mm - 1, dd);
    const today = new Date(todayDate.getFullYear(), todayDate.getMonth(), todayDate.getDate());
    const diff = Math.round((target - today) / 86400000);
    if (diff >= 1 && diff <= 365) daysLeft = diff;
  }

  const plan = [];
  const totalDays = Math.min(daysLeft, Math.max(items.length, Math.min(18, daysLeft)));
  for (let i = 0; i < totalDays; i++) {
    const tp = items[i % items.length];
    plan.push({
      day: i + 1,
      type: tp,
      title: nameOf(tp),
      points: ptsOf(tp),
      note: i < items.length ? 'Разбор формул и 3 задачи этого номера.' : 'Закрепление и проверка без подсказок.',
    });
  }
  const potential = items.reduce((s, tp) => s + ptsOf(tp), 0);
  return { daysLeft, potential, topics: items.map((tp) => ({ type: tp, title: nameOf(tp), points: ptsOf(tp) })), plan };
}
