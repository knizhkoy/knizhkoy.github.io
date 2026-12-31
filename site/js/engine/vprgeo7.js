// Движок ВПР по географии 7 класс (по описанию ВПР 2027 года):
// проверка ответов (включая табличную проверку задания 7 с баллами 2/1/0),
// сборка вариантов, расчёт плотности населения, план подготовки и SVG-рисунки.
import { kartaMira } from './karta-mira.js';
import { META, TASKS, TYPE_ORDER, VARIANTS } from './vprgeo7-dannye.js';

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
  if (!Number.isInteger(x) || x < 0 || x > scale[3]) {
    throw new Error('Некорректное число баллов');
  }
  return 2 + scale.findIndex((limit) => x <= limit);
};

export const normOtvet = (raw) => String(raw ?? '')
  .trim()
  .toLowerCase()
  .replace(/ё/g, 'е')
  .replace(/−/g, '-')
  .replace(/–/g, '-')
  .replace(/\+/g, '')
  .replace(/,/g, '.')
  .replace(/[.!]+$/g, '')
  .replace(/\s+/g, '');

export function proveritOtvet(task, raw) {
  if (!task || !task.auto) return { verno: false, bally: 0, pusto: true };
  if (Number(task.type) === 7) {
    if (typeof raw === 'object' && raw !== null) {
      return proveritKlimatTablicu(task, raw);
    }
    try {
      const parsed = JSON.parse(String(raw ?? '{}'));
      return proveritKlimatTablicu(task, parsed);
    } catch {
      return { verno: false, bally: 0, pusto: true, errors: 5 };
    }
  }
  const u = normOtvet(raw);
  if (!u) return { verno: false, bally: 0, pusto: true };
  const want = normOtvet(task.answer);
  const verno = u === want;
  return { verno, bally: verno ? task.points : 0, pusto: false };
}

// Частичное оценивание задания 7: 0 ошибок = 2 б., 1 ошибка = 1 б., 2+ ошибок = 0 б.
export function proveritKlimatTablicu(task, fields) {
  const exp = task?.data?.expected;
  if (!exp) return { verno: false, bally: 0, pusto: true, errors: 5 };
  const normNum = (v) => {
    const s = normOtvet(v);
    if (!s) return NaN;
    return Number(s);
  };
  const keys = ['tJan', 'tJul', 'amp', 'prec', 'month'];
  const allEmpty = keys.every((k) => !String(fields?.[k] ?? '').trim());
  if (allEmpty) return { verno: false, bally: 0, pusto: true, errors: 5, details: {} };

  const details = {};
  let errors = 0;

  // Температуры января и июля: допуск ±0,5 °C (на случай мелкого шага шкалы)
  for (const k of ['tJan', 'tJul', 'amp']) {
    const u = normNum(fields?.[k]);
    const ok = Number.isFinite(u) && Math.abs(u - Number(exp[k])) <= 0.5;
    details[k] = ok;
    if (!ok) errors += 1;
  }

  // Годовая сумма осадков: точное совпадение (число подписано на климатограмме)
  const up = normNum(fields?.prec);
  const okP = Number.isFinite(up) && Math.abs(up - Number(exp.prec)) === 0;
  details.prec = okP;
  if (!okP) errors += 1;

  // Месяц наибольшего / наименьшего количества осадков
  const um = normOtvet(fields?.month);
  const wm = normOtvet(exp.month);
  const okM = um !== '' && (um === wm || (um.length >= 3 && wm.startsWith(um.slice(0, 3))));
  details.month = okM;
  if (!okM) errors += 1;

  const bally = errors === 0 ? 2 : errors === 1 ? 1 : 0;
  return { verno: errors === 0, bally, pusto: false, errors, details };
}

export function itogVariantBally(tasks, scores) {
  let sum = 0;
  tasks.forEach((_, i) => {
    sum += Number(scores[i]) || 0;
  });
  return sum;
}

export const summaBallov = (list) => list.reduce((acc, t) => acc + (t ? Number(t.points) || 0 : 0), 0);

const BY_ID = new Map(TASKS.map((t) => [t.id, t]));
export const zadaniePoId = (id) => BY_ID.get(id) ?? null;
export const zadaniyaPoTipu = (type) => TASKS.filter((t) => t.type === String(type));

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

export function rasschitatPlotnost(popMln, areaThs) {
  const p = Number(String(popMln).replace(/,/g, '.'));
  const a = Number(String(areaThs).replace(/,/g, '.'));
  if (!Number.isFinite(p) || !Number.isFinite(a) || p <= 0 || a <= 0) {
    return { error: 'Введите положительные числа для населения и площади.' };
  }
  const res = (p * 1000) / a;
  return { popMln: p, areaThs: a, value: res, rounded: Math.round(res) };
}

// ---------- SVG-рисунки (точны по данным задачи, подходят для экрана и печати) ----------
function svgProfile(data) {
  const heights = data.heights || [0, 500, 1000, 500, 0];
  const maxY = data.maxY || 3000;
  const W = 320;
  const H = 148;
  const padL = 44;
  const padR = 14;
  const padT = 16;
  const padB = 26;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const n = heights.length - 1;
  const X = (i) => padL + (i / n) * plotW;
  const Y = (h) => padT + plotH - (Math.max(0, Math.min(maxY, h)) / maxY) * plotH;

  let grid = '';
  const step = maxY >= 5000 ? 1000 : maxY >= 3000 ? 1000 : 500;
  for (let v = 0; v <= maxY; v += step) {
    const y = Y(v).toFixed(1);
    grid += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#ccc" stroke-width="0.7" stroke-dasharray="3,2"/>`;
    grid += `<text x="${padL - 5}" y="${(Y(v) + 3).toFixed(1)}" font-size="10.5" text-anchor="end" fill="#333">${v}</text>`;
  }

  let highlightSvg = '';
  if (Array.isArray(data.highlight) && data.highlight.length === 2) {
    const x1 = (padL + data.highlight[0] * plotW).toFixed(1);
    const x2 = (padL + data.highlight[1] * plotW).toFixed(1);
    const hw = Math.max(6, Number(x2) - Number(x1)).toFixed(1);
    highlightSvg = `<rect x="${x1}" y="${padT}" width="${hw}" height="${plotH}" fill="#ffe27a" fill-opacity="0.45" stroke="#b30062" stroke-width="0.9" stroke-dasharray="3,2"/>`;
    const cx = ((Number(x1) + Number(x2)) / 2).toFixed(1);
    const lbl = esc(data.highlightLabel || 'A');
    highlightSvg += `<text x="${cx}" y="${padT - 4}" font-size="10.5" text-anchor="middle" fill="#b30062">${lbl}</text>`;
  }

  const linePts = heights.map((h, i) => `${X(i).toFixed(1)},${Y(h).toFixed(1)}`).join(' ');
  const polyPts = `${padL},${(padT + plotH).toFixed(1)} ${linePts} ${(padL + plotW).toFixed(1)},${(padT + plotH).toFixed(1)}`;
  const xLbls = data.xLabels || ['Запад', 'Восток'];

  return `<svg class="vgsem-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Профиль рельефа">
    <rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>
    ${highlightSvg}
    ${grid}
    <polygon points="${polyPts}" fill="#ddd" fill-opacity="0.55" stroke="none"/>
    <polyline points="${linePts}" fill="none" stroke="#222" stroke-width="1.8"/>
    <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="#222" stroke-width="1.2"/>
    <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="#222" stroke-width="1.2"/>
    <text x="${padL}" y="${padT - 4}" font-size="10" text-anchor="start" fill="#444">м</text>
    <text x="${padL}" y="${H - 8}" font-size="10.5" text-anchor="start" fill="#333">${esc(xLbls[0])}</text>
    <text x="${W - padR}" y="${H - 8}" font-size="10.5" text-anchor="end" fill="#333">${esc(xLbls[1])}</text>
  </svg>`;
}

function svgClimatogram(data) {
  const temps = data.temps || [];
  const prec = data.prec || [];
  const totalP = data.totalPrec ?? prec.reduce((a, b) => a + b, 0);
  const W = 320;
  const H = 186;
  const padL = 38;
  const padR = 38;
  const padT = 18;
  const padB = 26;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const minT = Math.min(-10, Math.floor((Math.min(...temps) - 2) / 10) * 10);
  const maxT = Math.max(30, Math.ceil((Math.max(...temps) + 2) / 10) * 10);
  const maxP = Math.max(100, Math.ceil(Math.max(...prec, 60) / 50) * 50);

  const yt = (t) => padT + plotH - ((t - minT) / (maxT - minT)) * plotH;
  const yp = (p) => padT + plotH - (p / maxP) * plotH;
  const colW = plotW / 12;

  let grid = '';
  const tStep = (maxT - minT) > 50 ? 20 : 10;
  for (let t = minT; t <= maxT; t += tStep) {
    const y = yt(t).toFixed(1);
    grid += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="${t === 0 ? '#666' : '#ddd'}" stroke-width="${t === 0 ? 1 : 0.6}"/>`;
    const lbl = t > 0 ? `+${t}` : t < 0 ? `−${Math.abs(t)}` : '0';
    grid += `<text x="${padL - 4}" y="${(yt(t) + 3).toFixed(1)}" font-size="9.5" text-anchor="end" fill="#222">${lbl}</text>`;
  }

  const pStep = maxP >= 250 ? 100 : 50;
  for (let p = 0; p <= maxP; p += pStep) {
    grid += `<text x="${W - padR + 4}" y="${(yp(p) + 3).toFixed(1)}" font-size="9.5" text-anchor="start" fill="#444">${p}</text>`;
  }

  const mNames = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  let bars = '';
  let xLbls = '';
  const tPts = [];

  for (let i = 0; i < 12; i++) {
    const bx = padL + i * colW + 2;
    const bw = Math.max(4, colW - 4);
    const by = yp(prec[i]);
    const bh = Math.max(0, padT + plotH - by);
    bars += `<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" fill="#9ec5f0" stroke="#444" stroke-width="0.6"/>`;
    const cx = padL + (i + 0.5) * colW;
    xLbls += `<text x="${cx.toFixed(1)}" y="${H - 9}" font-size="8.6" text-anchor="middle" fill="#222">${mNames[i]}</text>`;
    tPts.push(`${cx.toFixed(1)},${yt(temps[i]).toFixed(1)}`);
  }

  let dots = '';
  for (let i = 0; i < 12; i++) {
    const cx = padL + (i + 0.5) * colW;
    dots += `<circle cx="${cx.toFixed(1)}" cy="${yt(temps[i]).toFixed(1)}" r="2" fill="#b30062"/>`;
  }

  return `<svg class="vgsem-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Климатограмма">
    <rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>
    ${grid}
    ${bars}
    <polyline points="${tPts.join(' ')}" fill="none" stroke="#b30062" stroke-width="1.8"/>
    ${dots}
    <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="#222" stroke-width="1.1"/>
    <line x1="${W - padR}" y1="${padT}" x2="${W - padR}" y2="${padT + plotH}" stroke="#222" stroke-width="1.1"/>
    <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="#222" stroke-width="1.1"/>
    <text x="${padL - 4}" y="${padT - 5}" font-size="9.5" text-anchor="end" fill="#b30062">°C</text>
    <text x="${W - padR + 4}" y="${padT - 5}" font-size="9.5" text-anchor="start" fill="#4a7fb5">мм</text>
    <text x="${(padL + plotW / 2).toFixed(1)}" y="${padT - 5}" font-size="9.8" text-anchor="middle" fill="#222">Осадки: ${totalP} мм/год</text>
    ${xLbls}
  </svg>`;
}

const svgMapPoints = (data) => kartaMira({ oblast: data.oblast, tochki: data.points, setka: data.oblast === 'mir' || data.oblast === 'evraziya' ? 30 : 10, klass: 'vgsem-svg', opis: 'Карта с отмеченными точками 1–4' });

function svgPieAge(data) {
  const yVal = Number(data.young) || 0;
  const aVal = Number(data.adult) || 0;
  const oVal = Number(data.old) || 0;
  const total = Math.max(1, yVal + aVal + oVal);
  const W = 280;
  const H = 132;
  const cx = 74;
  const cy = 66;
  const r = 50;

  const slicePath = (startFrac, endFrac) => {
    const a1 = -Math.PI / 2 + startFrac * 2 * Math.PI;
    const a2 = -Math.PI / 2 + endFrac * 2 * Math.PI;
    const x1 = cx + r * Math.cos(a1);
    const y1 = cy + r * Math.sin(a1);
    const x2 = cx + r * Math.cos(a2);
    const y2 = cy + r * Math.sin(a2);
    const large = endFrac - startFrac > 0.5 ? 1 : 0;
    return `M${cx.toFixed(1)} ${cy.toFixed(1)}L${x1.toFixed(1)} ${y1.toFixed(1)}A${r} ${r} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}Z`;
  };

  const f1 = yVal / total;
  const f2 = (yVal + aVal) / total;

  return `<svg class="vgsem-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Возрастной состав населения">
    <rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>
    <path d="${slicePath(0, f1)}" fill="#ffe27a" stroke="#222" stroke-width="0.9"/>
    <path d="${slicePath(f1, f2)}" fill="#fff" stroke="#222" stroke-width="0.9"/>
    <path d="${slicePath(f2, 1)}" fill="#bbb" stroke="#222" stroke-width="0.9"/>
    <rect x="148" y="34" width="12" height="12" fill="#ffe27a" stroke="#222" stroke-width="0.8"/>
    <text x="166" y="44" font-size="10.5" text-anchor="start" fill="#222">до 15 лет</text>
    <rect x="148" y="58" width="12" height="12" fill="#fff" stroke="#222" stroke-width="0.8"/>
    <text x="166" y="68" font-size="10.5" text-anchor="start" fill="#222">15–64 года</text>
    <rect x="148" y="82" width="12" height="12" fill="#bbb" stroke="#222" stroke-width="0.8"/>
    <text x="166" y="92" font-size="10.5" text-anchor="start" fill="#222">65 лет и старше</text>
  </svg>`;
}

export function svgZadaniya(task) {
  if (!task?.svgType || !task.data) return '';
  if (task.svgType === 'profile') return svgProfile(task.data);
  if (task.svgType === 'climatogram') return svgClimatogram(task.data);
  if (task.svgType === 'map_points') return svgMapPoints(task.data);
  if (task.svgType === 'pie_age') return svgPieAge(task.data);
  return '';
}

// ---------- План подготовки по слабым темам ----------
export function podgotovkaPoTemam(weakTypes, targetDateStr, todayDate = new Date()) {
  const unique = [...new Set(weakTypes.map(String))].filter((tp) => TYPE_ORDER.includes(tp));
  const items = unique.length ? unique : ['5', '6', '7', '11', '12', '14'];
  const nameOf = (tp) => TASKS.find((t) => t.type === tp)?.title ?? `Задание ${tp}`;
  const ptsOf = (tp) => TASKS.find((t) => t.type === tp)?.points ?? 1;

  let daysLeft = 28;
  if (targetDateStr && /^\d{4}-\d{2}-\d{2}$/.test(targetDateStr)) {
    const [yy, mm, dd] = targetDateStr.split('-').map(Number);
    const target = new Date(yy, mm - 1, dd);
    const today = new Date(todayDate.getFullYear(), todayDate.getMonth(), todayDate.getDate());
    const diff = Math.round((target - today) / 86400000);
    if (diff >= 1 && diff <= 365) daysLeft = diff;
  }

  // Сортируем приоритеты: сначала задания с 2 баллами (№ 7), потом остальные
  const sorted = [...items].sort((a, b) => ptsOf(b) - ptsOf(a) || Number(a) - Number(b));
  const potentialPts = sorted.reduce((acc, tp) => acc + ptsOf(tp), 0);

  const plan = [];
  const totalDays = Math.min(daysLeft, Math.max(sorted.length, Math.min(21, daysLeft)));
  for (let i = 0; i < totalDays; i++) {
    const tp = sorted[i % sorted.length];
    plan.push({
      day: i + 1,
      type: tp,
      title: nameOf(tp),
      points: ptsOf(tp),
      note: i < sorted.length ? 'Разбор правила и 3–4 задания этого типа.' : 'Повторение и решение без подсказки.',
    });
  }

  return {
    daysLeft,
    potentialPts,
    topics: sorted.map((tp) => ({ type: tp, title: nameOf(tp), points: ptsOf(tp) })),
    plan,
  };
}
