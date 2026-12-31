// Движок ВПР по физике 8 класс: проверка ответов, оценка, сборка вариантов,
// план подготовки и точные SVG-чертежи (электрические цепи, шкалы приборов, графики).
import { META, TASKS, TYPE_ORDER, VARIANTS } from './vprfiz8-dannye.js';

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
  .replace(/[.!]+$/, '')
  .replace(/\s+/g, '');

export function proveritOtvet(task, raw) {
  if (!task || !task.auto) return { verno: false, bally: 0, pusto: true };
  const u = normOtvet(raw);
  if (!u) return { verno: false, bally: 0, pusto: true };
  const want = normOtvet(task.answer);
  let verno = u === want;
  // Допускаем эквивалентную запись числа (например 0.50 вместо 0.5)
  if (!verno) {
    const nu = Number(u);
    const nw = Number(want);
    if (Number.isFinite(nu) && Number.isFinite(nw) && Math.abs(nu - nw) < 1e-9) verno = true;
  }
  return { verno, bally: verno ? task.points : 0, pusto: false };
}

export function itogVariantBally(tasks, scores) {
  let sum = 0;
  tasks.forEach((t, i) => {
    if (!t) return;
    const sc = Number(scores[i]) || 0;
    sum += Math.max(0, Math.min(t.points, sc));
  });
  return sum;
}

export const summaBallov = (list) => list.reduce((s, t) => s + (t ? t.points : 0), 0);

const BY_ID = new Map(TASKS.map((t) => [t.id, t]));
export const zadaniePoId = (id) => BY_ID.get(id) ?? null;
export const zadaniyaPoTipu = (type) => TASKS.filter((t) => t.type === type);

export { fizHtml } from './fiz-tekst.js';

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

// Сортировка тем по отдаче для помощника «Мой план»
export function podgotovkaPoTemam(knownTypes = []) {
  const known = new Set(knownTypes);
  const byType = TYPE_ORDER.map((tp) => {
    const sample = TASKS.find((t) => t.type === tp);
    return {
      type: tp,
      title: sample ? sample.title : `Задание ${tp}`,
      points: sample ? sample.points : 1,
      done: known.has(tp),
    };
  });
  const gotPoints = byType.filter((x) => x.done).reduce((s, x) => s + x.points, 0);
  const todo = byType.filter((x) => !x.done).sort((a, b) => b.points - a.points || Number(a.type) - Number(b.type));
  return { gotPoints, maxPoints: META.maxPoints, todo };
}

// ---------- SVG-чертежи (точные, контрастные, подходят и для печати на А4) ----------
const ru = (x) => String(x).replace('.', ',');

function svgCircuit(data) {
  const [r1, r2] = data.r;
  const W = 260;
  const H = 120;
  if (data.mode === 'series') {
    return `<svg class="vfzvo-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Последовательное соединение ${r1} Ом и ${r2} Ом">
      <rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="4"/>
      <line x1="20" y1="62" x2="44" y2="62" stroke="#222" stroke-width="2.2"/>
      <rect x="44" y="48" width="74" height="28" fill="#fff3c9" stroke="#222" stroke-width="2.2"/>
      <text x="81" y="67" font-size="12" font-weight="700" text-anchor="middle" fill="#222">R₁ = ${r1} Ом</text>
      <line x1="118" y1="62" x2="142" y2="62" stroke="#222" stroke-width="2.2"/>
      <rect x="142" y="48" width="74" height="28" fill="#fff3c9" stroke="#222" stroke-width="2.2"/>
      <text x="179" y="67" font-size="12" font-weight="700" text-anchor="middle" fill="#222">R₂ = ${r2} Ом</text>
      <line x1="216" y1="62" x2="240" y2="62" stroke="#222" stroke-width="2.2"/>
      <circle cx="20" cy="62" r="3.5" fill="#fff" stroke="#222" stroke-width="2"/>
      <circle cx="240" cy="62" r="3.5" fill="#fff" stroke="#222" stroke-width="2"/>
      <text x="130" y="24" font-size="12" font-weight="700" text-anchor="middle" fill="#222">I = ${ru(data.val)} А</text>
      <line x1="95" y1="30" x2="165" y2="30" stroke="#222" stroke-width="1.6"/>
      <polyline points="159,26 166,30 159,34" fill="none" stroke="#222" stroke-width="1.6"/>
      <text x="130" y="102" font-size="12" text-anchor="middle" fill="#444">последовательное соединение</text>
    </svg>`;
  }
  return `<svg class="vfzvo-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Параллельное соединение ${r1} Ом и ${r2} Ом">
    <rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="4"/>
    <line x1="20" y1="60" x2="62" y2="60" stroke="#222" stroke-width="2.2"/>
    <line x1="62" y1="30" x2="62" y2="90" stroke="#222" stroke-width="2.2"/>
    <line x1="62" y1="30" x2="96" y2="30" stroke="#222" stroke-width="2.2"/>
    <rect x="96" y="17" width="68" height="26" fill="#fff3c9" stroke="#222" stroke-width="2.2"/>
    <text x="130" y="34" font-size="12" font-weight="700" text-anchor="middle" fill="#222">R₁ = ${r1} Ом</text>
    <line x1="164" y1="30" x2="198" y2="30" stroke="#222" stroke-width="2.2"/>
    <line x1="62" y1="90" x2="96" y2="90" stroke="#222" stroke-width="2.2"/>
    <rect x="96" y="77" width="68" height="26" fill="#fff3c9" stroke="#222" stroke-width="2.2"/>
    <text x="130" y="94" font-size="12" font-weight="700" text-anchor="middle" fill="#222">R₂ = ${r2} Ом</text>
    <line x1="164" y1="90" x2="198" y2="90" stroke="#222" stroke-width="2.2"/>
    <line x1="198" y1="30" x2="198" y2="90" stroke="#222" stroke-width="2.2"/>
    <line x1="198" y1="60" x2="240" y2="60" stroke="#222" stroke-width="2.2"/>
    <circle cx="20" cy="60" r="3.5" fill="#fff" stroke="#222" stroke-width="2"/>
    <circle cx="240" cy="60" r="3.5" fill="#fff" stroke="#222" stroke-width="2"/>
    <text x="130" y="64" font-size="12" font-weight="700" text-anchor="middle" fill="#222">U = ${ru(data.val)} В</text>
  </svg>`;
}

function svgScale(data) {
  const { min, max, step, div, unit } = data;
  const W = 280;
  const H = 96;
  const x0 = 26;
  const x1 = 254;
  const yLine = 52;
  const majorCount = Math.round((max - min) / step);
  const totalDivs = majorCount * div;
  const dx = (x1 - x0) / totalDivs;

  const parts = [
    `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="4"/>`,
    `<line x1="${x0}" y1="${yLine}" x2="${x1}" y2="${yLine}" stroke="#222" stroke-width="2.2"/>`,
  ];

  for (let i = 0; i <= totalDivs; i++) {
    const x = x0 + i * dx;
    const isMajor = i % div === 0;
    const tickH = isMajor ? 22 : 11;
    parts.push(`<line x1="${x.toFixed(1)}" y1="${yLine - tickH}" x2="${x.toFixed(1)}" y2="${yLine}" stroke="#222" stroke-width="${isMajor ? 2.2 : 1.2}"/>`);
    if (isMajor) {
      const val = +(min + (i / div) * step).toFixed(2);
      parts.push(`<text x="${x.toFixed(1)}" y="${yLine - 28}" font-size="12.5" font-weight="700" text-anchor="middle" fill="#222">${ru(val)}</text>`);
    }
  }
  if (data.value !== undefined) {
    const vx = x0 + ((data.value - min) / (max - min)) * (x1 - x0);
    parts.push(`<polygon points="${vx.toFixed(1)},${yLine + 2} ${(vx - 5).toFixed(1)},${yLine + 15} ${(vx + 5).toFixed(1)},${yLine + 15}" fill="#b30062"/>`);
  }
  parts.push(`<text x="${W / 2}" y="84" font-size="12" font-weight="700" text-anchor="middle" fill="#444">шкала, ${esc(unit)}</text>`);
  return `<svg class="vfzvo-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Шкала прибора от ${min} до ${max} ${esc(unit)}">${parts.join('')}</svg>`;
}

function svgGraph(data) {
  const pts = data.pts;
  const W = 280;
  const H = 165;
  const x0 = 44;
  const x1 = 258;
  const y0 = 132;
  const y1 = 20;

  const maxT = Math.max(...pts.map((p) => p[0]));
  const maxY = Math.max(...pts.map((p) => p[1]));
  const minY = Math.min(...pts.map((p) => p[1]));
  const yFloor = Math.max(0, Math.floor((minY - 5) / 10) * 10);
  const yCeil = Math.ceil((maxY + 5) / 10) * 10;

  const mapX = (t) => x0 + (t / maxT) * (x1 - x0);
  const mapY = (v) => y0 - ((v - yFloor) / (yCeil - yFloor)) * (y0 - y1);

  const poly = pts.map(([t, v]) => `${mapX(t).toFixed(1)},${mapY(v).toFixed(1)}`).join(' ');
  const out = [
    `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="4"/>`,
    `<line x1="${x0}" y1="${y0}" x2="${x1 + 8}" y2="${y0}" stroke="#222" stroke-width="2"/>`,
    `<line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y1 - 8}" stroke="#222" stroke-width="2"/>`,
    `<text x="${x1 + 6}" y="${y0 + 24}" font-size="12.5" font-weight="700" text-anchor="end" fill="#222">t, мин</text>`,
    `<text x="${x0 - 8}" y="${y1 - 4}" font-size="12.5" font-weight="700" text-anchor="end" fill="#222">T, °С</text>`,
  ];

  // Пунктирные проекции и подписи узловых точек (без наложений)
  const seenX = new Set();
  const seenY = new Set();
  for (const [t, v] of pts) {
    const px = mapX(t);
    const py = mapY(v);
    if (t > 0 && !seenX.has(t)) {
      seenX.add(t);
      out.push(`<line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${px.toFixed(1)}" y2="${y0}" stroke="#999" stroke-width="1" stroke-dasharray="3,3"/>`);
      out.push(`<text x="${px.toFixed(1)}" y="${y0 + 13}" font-size="12" text-anchor="middle" fill="#222">${t}</text>`);
    }
    if (!seenY.has(v)) {
      seenY.add(v);
      out.push(`<line x1="${x0}" y1="${py.toFixed(1)}" x2="${px.toFixed(1)}" y2="${py.toFixed(1)}" stroke="#999" stroke-width="1" stroke-dasharray="3,3"/>`);
      out.push(`<text x="${x0 - 6}" y="${(py + 3.5).toFixed(1)}" font-size="12" text-anchor="end" fill="#222">${v}</text>`);
    }
  }
  out.push(`<text x="${x0}" y="${y0 + 13}" font-size="12" text-anchor="middle" fill="#222">0</text>`);
  out.push(`<polyline points="${poly}" fill="none" stroke="#b30062" stroke-width="2.6" stroke-linejoin="round"/>`);
  for (const [t, v] of pts) {
    out.push(`<circle cx="${mapX(t).toFixed(1)}" cy="${mapY(v).toFixed(1)}" r="3" fill="#222"/>`);
  }
  return `<svg class="vfzvo-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="График зависимости температуры от времени">${out.join('')}</svg>`;
}

export function svgZadaniya(task) {
  if (!task?.svgType || !task.data) return '';
  if (task.svgType === 'circuit') return svgCircuit(task.data);
  if (task.svgType === 'scale') return svgScale(task.data);
  if (task.svgType === 'graph') return svgGraph(task.data);
  return '';
}
