// Движок ВПР по математике 7 класс (2027, базовый уровень): проверка ответов, оценки по курсам, сборка вариантов, SVG-чертежи и план подготовки.
import { COURSES, META, TASKS, TYPE_ORDER, VARIANTS } from './vprma7-dannye.js';

export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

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

export const ocenkaPoKursu = (n, courseKey) => {
  const c = COURSES[courseKey];
  if (!c) throw new Error(`Неизвестный курс: ${courseKey}`);
  return ocenkaPoBallam(n, c.scale);
};

export function itogiPoKursam(tasks, scores) {
  const res = {
    alg: { name: COURSES.alg.name, sum: 0, max: COURSES.alg.max, mark: 2 },
    geom: { name: COURSES.geom.name, sum: 0, max: COURSES.geom.max, mark: 2 },
    stat: { name: COURSES.stat.name, sum: 0, max: COURSES.stat.max, mark: 2 },
  };
  tasks.forEach((t, idx) => {
    const k = t?.course;
    if (k && res[k]) res[k].sum += Number(scores[idx] || 0);
  });
  Object.keys(res).forEach((k) => {
    res[k].mark = ocenkaPoKursu(Math.min(res[k].max, Math.max(0, res[k].sum)), k);
  });
  return res;
}

export const normOtvet = (raw) => String(raw ?? '')
  .trim()
  .toLowerCase()
  .replace(/ё/g, 'е')
  .replace(/−/g, '-')
  .replace(/,/g, '.')
  .replace(/[.!°]+$/g, '')
  .replace(/\s*(руб|см|мм|дм|м|ч|км|кг|шт|га|т|град|градусов|градуса|градус|клеток|клетки|клетка|лет|год|года)\.?$/i, '')
  .replace(/\s*\/\s*/g, '/')
  .replace(/\s+/g, '');

const digitsSorted = (s) => String(s ?? '').replace(/[^\d]/g, '').split('').sort().join('');

export function proveritOtvet(task, raw) {
  if (!task || !task.auto) return { verno: false, bally: 0, pusto: true };
  const u = normOtvet(raw);
  if (!u) return { verno: false, bally: 0, pusto: true };
  const want = normOtvet(task.answer);
  let verno = u === want;
  // Задание 16: допускаем любой порядок цифр и разделители («2 и 3», «3,2», «2 3», «23»)
  if (!verno && task.type === '16') {
    const du = digitsSorted(raw);
    const dw = digitsSorted(task.answer);
    if (du && du === dw) verno = true;
  }
  // Эквивалентность обыкновенной и десятичной дроби (0,5 и 1/2)
  if (!verno && /^\-?\d+\/\d+$/.test(want) && /^\-?\d+(\.\d+)?$/.test(u)) {
    const [a, b] = want.split('/').map(Number);
    if (b !== 0 && Math.abs(a / b - Number(u)) < 1e-6) verno = true;
  }
  if (!verno && /^\-?\d+(\.\d+)?$/.test(want) && /^\-?\d+\/\d+$/.test(u)) {
    const [a, b] = u.split('/').map(Number);
    if (b !== 0 && Math.abs(a / b - Number(want)) < 1e-6) verno = true;
  }
  // Для заданий с выбором промежутка/утверждения (4, 13) допускаем "1)" или "1."
  if (!verno && (task.type === '4' || task.type === '13')) {
    const m = u.match(/^([1-4])[).\s]*$/);
    if (m && m[1] === want) verno = true;
  }
  return { verno, bally: verno ? task.points : 0, pusto: false };
}

export const summaBallov = (list) => list.reduce((s, t) => s + (t?.points ?? 0), 0);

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
  const picked = {};
  return TYPE_ORDER.map((tp) => {
    // Парные задания 5.2 и 15.2 берутся из того же сценария, что 5.1 и 15.1
    if (tp === '5.2' && picked['5.1']) {
      const idx = picked['5.1'].split('-')[1];
      return BY_ID.get(`5.2-${idx}`);
    }
    if (tp === '15.2' && picked['15.1']) {
      const idx = picked['15.1'].split('-')[1];
      return BY_ID.get(`15.2-${idx}`);
    }
    const pool = zadaniyaPoTipu(tp);
    const chosen = pool[Math.floor(rnd() * pool.length)];
    picked[tp] = chosen.id;
    return chosen;
  });
}

// Отображение обыкновенных дробей в тексте настоящей дробной чертой (для экрана)
export function formatDrobHtml(text) {
  return esc(text).replace(/(^|[^\d/a-zа-яё])(\d+)\/(\d+)(?![\d/a-zа-яё])/gi, (_, pre, a, b) => (
    `${pre}<span class="vprma7-drob"><span class="vprma7-ch">${a}</span><span class="vprma7-zn">${b}</span></span>`
  ));
}

export function tableZadaniya(task) {
  if (!task?.table) return '';
  const { headers, rows } = task.table;
  const th = headers.map((h) => `<th>${esc(h)}</th>`).join('');
  const body = rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('');
  return `<div class="vprma7-tbl-wrap"><table class="sheets vprma7-tbl"><thead><tr>${th}</tr></thead><tbody>${body}</tbody></table></div>`;
}

// ВНИМАНИЕ: только rect, line, polyline, polygon, circle, text (без path!), чтобы vpr-potok.mjs svgNaList печатал рисунки без ошибок.
export function svgZadaniya(task) {
  if (!task?.svgType || !task.data) return '';
  const d = task.data;

  if (task.svgType === 'numline') {
    const W = 380, H = 96, pad = 28, y0 = 52;
    const span = W - 2 * pad - 14;
    const min = d.min ?? -4, max = d.max ?? 1;
    const count = max - min;
    const xOf = (val) => pad + ((val - min) / count) * span;
    let body = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="6"/>`;
    body += `<line x1="${pad - 6}" y1="${y0}" x2="${W - 14}" y2="${y0}" stroke="#222" stroke-width="2"/>`;
    body += `<polyline points="${W - 22},${y0 - 5} ${W - 13},${y0} ${W - 22},${y0 + 5}" fill="none" stroke="#222" stroke-width="2"/>`;
    for (let k = min; k <= max; k++) {
      const x = xOf(k);
      body += `<line x1="${x.toFixed(1)}" y1="${y0 - 7}" x2="${x.toFixed(1)}" y2="${y0 + 7}" stroke="#222" stroke-width="1.6"/>`;
      const lbl = k < 0 ? `−${Math.abs(k)}` : String(k);
      body += `<text x="${x.toFixed(1)}" y="${y0 + 24}" font-size="13" font-weight="700" text-anchor="middle" fill="#222">${lbl}</text>`;
      if (k < max) {
        const xm = xOf(k + 0.5);
        body += `<line x1="${xm.toFixed(1)}" y1="${y0 - 4}" x2="${xm.toFixed(1)}" y2="${y0 + 4}" stroke="#888" stroke-width="1"/>`;
      }
    }
    return `<svg class="vprma7-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Координатная прямая от ${min} до ${max}">${body}</svg>`;
  }

  if (task.svgType === 'graph') {
    const W = 380, H = 220, padL = 44, padR = 20, padT = 20, padB = 34;
    const cw = W - padL - padR, ch = H - padT - padB;
    const tMax = Math.max(d.tMax, d.tBack + 1);
    const sMax = d.D;
    const xOf = (t) => padL + (t / tMax) * cw;
    const yOf = (s) => padT + ch - (s / sMax) * ch;
    let body = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="6"/>`;
    // Grid lines
    // шаг сетки такой, чтобы и точка встречи попала на линию
    const sStep = [60, 50, 45, 40, 30, 25, 20, 15, 10, 5].find((s) => sMax % s === 0 && d.sMeet % s === 0 && sMax / s >= 4) ?? 10;
    for (let s = 0; s <= sMax; s += sStep) {
      const y = yOf(s);
      body += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#d9dde2" stroke-width="1"/>`;
      body += `<text x="${padL - 6}" y="${(y + 4).toFixed(1)}" font-size="13" text-anchor="end" fill="#444">${s}</text>`;
    }
    const tStep = 1;
    for (let t = 0; t <= tMax; t += tStep) {
      const x = xOf(t);
      body += `<line x1="${x.toFixed(1)}" y1="${padT}" x2="${x.toFixed(1)}" y2="${padT + ch}" stroke="#d9dde2" stroke-width="1"/>`;
      body += `<text x="${x.toFixed(1)}" y="${padT + ch + 15}" font-size="13" text-anchor="middle" fill="#444">${t}</text>`;
    }
    // Axes
    body += `<line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + ch}" stroke="#222" stroke-width="1.6"/>`;
    body += `<line x1="${padL}" y1="${padT + ch}" x2="${W - padR}" y2="${padT + ch}" stroke="#222" stroke-width="1.6"/>`;
    body += `<text x="${padL + 6}" y="${padT - 6}" font-size="13" font-weight="700" fill="#222">s, км</text>`;
    body += `<text x="${W - padR}" y="${padT + ch + 28}" font-size="13" font-weight="700" text-anchor="end" fill="#222">t, ч</text>`;
    // Line 1 (slower)
    const t1End = Math.min(tMax, sMax / d.v1);
    const s1End = d.v1 * t1End;
    body += `<line x1="${xOf(0).toFixed(1)}" y1="${yOf(0).toFixed(1)}" x2="${xOf(t1End).toFixed(1)}" y2="${yOf(s1End).toFixed(1)}" stroke="#222" stroke-width="2"/>`;
    body += `<text x="${(xOf(t1End * 0.85) - 6).toFixed(1)}" y="${(yOf(s1End * 0.85) - 6).toFixed(1)}" font-size="14" font-weight="700" fill="#222">1</text>`;
    // Line 2 (faster, goes to B and stops, return dashed/omitted)
    const tArr = d.tDelay + d.tGo;
    body += `<polyline points="${xOf(d.tDelay).toFixed(1)},${yOf(0).toFixed(1)} ${xOf(tArr).toFixed(1)},${yOf(d.D).toFixed(1)} ${xOf(tArr + d.tStop).toFixed(1)},${yOf(d.D).toFixed(1)}" fill="none" stroke="#b30062" stroke-width="2.2"/>`;
    body += `<text x="${(xOf(d.tDelay + d.tGo * 0.72) - 16).toFixed(1)}" y="${yOf(d.D * 0.72).toFixed(1)}" font-size="14" font-weight="700" fill="#b30062">2</text>`;
    // Intersection point highlight
    body += `<circle cx="${xOf(d.tMeet).toFixed(1)}" cy="${yOf(d.sMeet).toFixed(1)}" r="3.5" fill="#222"/>`;
    return `<svg class="vprma7-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="График движения двух участников">${body}</svg>`;
  }

  if (task.svgType === 'grid') {
    const cell = 28;
    const W = (d.w + 1) * cell;
    const H = (d.h + 1) * cell;
    const ox = cell / 2, oy = cell / 2;
    const px = (x) => ox + x * cell;
    const py = (y) => oy + (d.h - y) * cell;
    let body = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="6"/>`;
    for (let x = 0; x <= d.w; x++) {
      body += `<line x1="${px(x)}" y1="${oy}" x2="${px(x)}" y2="${oy + d.h * cell}" stroke="#b8cbe0" stroke-width="1"/>`;
    }
    for (let y = 0; y <= d.h; y++) {
      body += `<line x1="${ox}" y1="${py(y)}" x2="${ox + d.w * cell}" y2="${py(y)}" stroke="#b8cbe0" stroke-width="1"/>`;
    }
    body += `<line x1="${px(d.B[0])}" y1="${py(d.B[1])}" x2="${px(d.C[0])}" y2="${py(d.C[1])}" stroke="#222" stroke-width="2.2"/>`;
    const pts = [['A', d.A], ['B', d.B], ['C', d.C]];
    pts.forEach(([lbl, [x, y]]) => {
      const cx = px(x), cy = py(y);
      body += `<circle cx="${cx}" cy="${cy}" r="4" fill="#b30062"/>`;
      const dy = y >= d.h - 1 ? -9 : 16;
      body += `<text x="${cx + 8}" y="${cy + dy}" font-size="13" font-weight="700" fill="#222">${lbl}</text>`;
    });
    return `<svg class="vprma7-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Точки A, B и C на клетчатой бумаге">${body}</svg>`;
  }

  if (task.svgType === 'parallel') {
    const W = 320, H = 180;
    const a = (d.fmd * Math.PI) / 180;
    const ctg = 1 / Math.tan(a);
    const kx = 160 - 35 * ctg, mx = 160 + 35 * ctg;
    const n = (v) => v.toFixed(1);
    const bukva = (v, y, s, c = '#222') => `<text x="${n(v)}" y="${y}" font-size="13" font-weight="700" fill="${c}">${s}</text>`;
    const r = Math.max(32, 15 / Math.sin(a / 2));
    let body = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="6"/>`;
    body += `<line x1="20" y1="58" x2="300" y2="58" stroke="#222" stroke-width="2"/><line x1="20" y1="128" x2="300" y2="128" stroke="#222" stroke-width="2"/>`;
    body += `<line x1="${n(kx - 32 * ctg)}" y1="26" x2="${n(mx + 32 * ctg)}" y2="160" stroke="#b30062" stroke-width="2"/>`;
    body += `<circle cx="${n(kx)}" cy="58" r="3.5" fill="#222"/><circle cx="${n(mx)}" cy="128" r="3.5" fill="#222"/>`;
    body += bukva(22, 76, 'A') + bukva(288, 49, 'B') + bukva(22, 146, 'C') + bukva(288, 119, 'D') + bukva(kx + 8, 49, 'K') + bukva(mx + 8, 119, 'M');
    body += bukva(kx - 32 * ctg - 14, 28, 'E', '#b30062') + bukva(mx + 32 * ctg + 6, 166, 'F', '#b30062');
    body += `<text x="${n(mx + r * Math.cos(a / 2))}" y="${n(133 + r * Math.sin(a / 2))}" font-size="13" font-weight="700" text-anchor="middle" fill="#b30062">${d.fmd}°</text>`;
    return `<svg class="vprma7-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Параллельные прямые AB и CD, пересечённые секущей EF">${body}</svg>`;
  }

  if (task.svgType === 'triangle') {
    const W = 280, H = 180;
    const ra = (d.bac * Math.PI) / 180, rb = (d.abc * Math.PI) / 180;
    const ac = Math.sin(rb) / Math.sin(ra + rb), bc = Math.sin(ra) / Math.sin(ra + rb);
    const m = Math.min(200 / Math.max(1, ac * Math.cos(ra)), 118 / (ac * Math.sin(ra)));
    const o = (v) => Math.round(v * 10) / 10;
    const x0 = o((280 - m * Math.max(1, ac * Math.cos(ra))) / 2);
    const A = [x0, 148], B = [o(x0 + m), 148], C = [o(x0 + m * ac * Math.cos(ra)), o(148 - m * ac * Math.sin(ra))];
    const E = [o(x0 + (m * ac) / (ac + bc)), 148];
    let body = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="6"/>`;
    body += `<polygon points="${A.join(',')} ${B.join(',')} ${C.join(',')}" fill="#fff3c9" stroke="#222" stroke-width="2.2"/>`;
    body += `<line x1="${C[0]}" y1="${C[1]}" x2="${E[0]}" y2="${E[1]}" stroke="#b30062" stroke-width="1.8" stroke-dasharray="5 3"/>`;
    body += `<text x="${A[0] - 14}" y="154" font-size="13" font-weight="700" fill="#222">A</text>`;
    body += `<text x="${B[0] + 6}" y="154" font-size="13" font-weight="700" fill="#222">B</text>`;
    body += `<text x="${C[0]}" y="${o(C[1] - 7)}" font-size="13" font-weight="700" text-anchor="middle" fill="#222">C</text>`;
    body += `<text x="${E[0]}" text-anchor="middle" y="166" font-size="13" font-weight="700" fill="#b30062">E</text>`;
    body += `<text x="${o(A[0] + (d.bac < 45 ? 27 : 15))}" y="143" font-size="13" font-weight="700" fill="#222">${d.bac}°</text>`;
    body += `<text x="${o(B[0] - (d.abc < 55 ? 18 : 10))}" text-anchor="end" y="143" font-size="13" font-weight="700" fill="#222">${d.abc}°</text>`;
    return `<svg class="vprma7-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Треугольник ABC с биссектрисой CE">${body}</svg>`;
  }

  return '';
}

export function podgotovkaPoTemam(weakTypes, targetDateStr, todayDate = new Date()) {
  const unique = [...new Set(weakTypes)].filter((tp) => TYPE_ORDER.includes(tp));
  const items = unique.length ? unique : ['1', '2', '3', '7', '8', '12', '14', '17'];
  const nameOf = (tp) => TASKS.find((t) => t.type === tp)?.title ?? `Задание ${tp}`;

  let daysLeft = 14;
  if (targetDateStr && /^\d{4}-\d{2}-\d{2}$/.test(targetDateStr)) {
    const [yy, mm, dd] = targetDateStr.split('-').map(Number);
    const target = new Date(yy, mm - 1, dd);
    const base = new Date(todayDate.getFullYear(), todayDate.getMonth(), todayDate.getDate());
    daysLeft = Math.max(1, Math.round((target - base) / 86400000));
  }

  const plan = [];
  const totalDays = Math.min(21, Math.max(items.length, Math.min(daysLeft, 14)));
  for (let i = 0; i < totalDays; i++) {
    const tp = items[i % items.length];
    plan.push({
      day: i + 1,
      type: tp,
      title: nameOf(tp),
      note: i >= items.length ? 'Повтор и 2–3 задачи на скорость' : 'Разбор правила и 3–4 задачи подряд',
    });
  }

  return { daysLeft, topics: items.map((tp) => ({ type: tp, title: nameOf(tp) })), plan };
}
