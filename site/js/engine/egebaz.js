// Движок ЕГЭ по математике (базовый уровень, 2027 год): проверка ответов, отметка по шкале, сборка вариантов, SVG-чертежи и план подготовки.
import { META, TASKS, TYPE_ORDER, VARIANTS } from './egebaz-dannye.js';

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

export const normOtvet = (raw) => String(raw ?? '')
  .trim()
  .toLowerCase()
  .replace(/ё/g, 'е')
  .replace(/−/g, '-')
  .replace(/,/g, '.')
  .replace(/[.!]+$/, '')
  .replace(/\s*(руб|см|м|ч|км|кг|шт|г|л|мин|с|Вт|А|В|Ом|дм)\.?$/i, '')
  .replace(/\s*\/\s*/g, '/')
  .replace(/\s+/g, '');

export function proveritOtvet(task, raw) {
  if (!task) return { verno: false, bally: 0, pusto: true };
  const u = normOtvet(raw);
  if (!u) return { verno: false, bally: 0, pusto: true };
  const want = normOtvet(task.answer);
  let verno = u === want;
  // Допускаем эквивалентную запись десятичной дроби и обыкновенной (0,5 и 1/2)
  if (!verno && /^-?\d+(\.\d+)?$/.test(want) && /^-?\d+(\.\d+)?$/.test(u)) {
    if (Math.abs(Number(u) - Number(want)) < 1e-9) verno = true;
  }
  if (!verno && /^-?\d+\/\d+$/.test(want) && /^-?\d+(\.\d+)?$/.test(u)) {
    const [a, b] = want.split('/').map(Number);
    if (b !== 0 && Math.abs(a / b - Number(u)) < 1e-9) verno = true;
  }
  if (!verno && /^-?\d+(\.\d+)?$/.test(want) && /^-?\d+\/\d+$/.test(u)) {
    const [a, b] = u.split('/').map(Number);
    if (b !== 0 && Math.abs(a / b - Number(want)) < 1e-9) verno = true;
  }
  return { verno, bally: verno ? 1 : 0, pusto: false };
}

export const summaBallov = (list) => list.length;

const BY_ID = new Map(TASKS.map((t) => [t.id, t]));
export const zadaniePoId = (id) => BY_ID.get(id) ?? null;
export const zadaniyaPoTipu = (type) => TASKS.filter((t) => t.type === String(type));

export function gotovyyVariant(idx) {
  const i = Math.max(0, Math.min(VARIANTS.length - 1, Number(idx) || 0));
  return VARIANTS[i].map((id) => BY_ID.get(id)).filter(Boolean);
}

// Простой детерминированный ГСЧ для тестов и воспроизводимой сборки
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

// Отображение обыкновенных дробей в тексте настоящей дробной чертой (для экрана)
export function formatDrobHtml(text) {
  return esc(text).replace(/(^|[^\d/,])(\d{1,4})\/(\d{1,4})(?![\d/])/g, (_, pre, a, b) => (
    `${pre}<span class="egebz-drob"><span class="egebz-ch">${a}</span><span class="egebz-zn">${b}</span></span>`
  ));
}

// Чертежи и диаграммы SVG без <path>, чтобы корректно переносились на листы А4 через svgNaList
export function svgZadaniya(task) {
  if (!task?.svgType || !task.data) return '';
  const d = task.data;

  if (task.svgType === 'bar') {
    const W = 360;
    const H = 200;
    const padL = 40;
    const padR = 14;
    const padT = 18;
    const padB = 34;
    const cw = W - padL - padR;
    const ch = H - padT - padB;
    const maxV = Math.max(...d.values);
    const step = maxV <= 6 ? 1 : maxV <= 15 ? 5 : maxV <= 30 ? 5 : 10;
    const top = Math.ceil(maxV / step) * step;
    const n = d.values.length;
    const slot = cw / n;
    const barW = Math.min(44, slot * 0.62);
    let body = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="6"/>`;
    for (let v = 0; v <= top; v += step) {
      const y = padT + ch - (v / top) * ch;
      body += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#d9dde2" stroke-width="1"/>`;
      body += `<text x="${padL - 7}" y="${(y + 4).toFixed(1)}" font-size="14" text-anchor="end" fill="#444">${v}</text>`;
    }
    body += `<line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + ch}" stroke="#222" stroke-width="1.5"/>`;
    body += `<line x1="${padL}" y1="${padT + ch}" x2="${W - padR}" y2="${padT + ch}" stroke="#222" stroke-width="1.5"/>`;
    d.values.forEach((v, i) => {
      const x = padL + i * slot + (slot - barW) / 2;
      const h = (v / top) * ch;
      const y = padT + ch - h;
      body += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" fill="#ffe27a" stroke="#222" stroke-width="1.3"/>`;
      body += `<text x="${(x + barW / 2).toFixed(1)}" y="${(y - 5).toFixed(1)}" font-size="14" font-weight="700" text-anchor="middle" fill="#222">${v}</text>`;
      body += `<text x="${(x + barW / 2).toFixed(1)}" y="${padT + ch + 18}" font-size="14" text-anchor="middle" fill="#222">${esc(d.labels[i])}</text>`;
    });
    return `<svg class="egebz-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Столбчатая диаграмма к заданию">${body}</svg>`;
  }

  if (task.svgType === 'line') {
    const W = 360;
    const H = 200;
    const padL = 36;
    const padR = 18;
    const padT = 18;
    const padB = 34;
    const cw = W - padL - padR;
    const ch = H - padT - padB;
    const minX = Math.min(...d.xs);
    const maxX = Math.max(...d.xs);
    const maxY = Math.max(...d.ys, 6);
    const X = (v) => padL + ((v - minX) / (maxX - minX)) * cw;
    const Y = (v) => padT + ch - (v / maxY) * ch;
    let body = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="6"/>`;
    for (let x = minX; x <= maxX; x++) {
      const px = X(x);
      body += `<line x1="${px.toFixed(1)}" y1="${padT}" x2="${px.toFixed(1)}" y2="${padT + ch}" stroke="#d9dde2" stroke-width="1"/>`;
      body += `<text x="${px.toFixed(1)}" y="${padT + ch + 18}" font-size="14" text-anchor="middle" fill="#222">${x}</text>`;
    }
    for (let y = 0; y <= maxY; y++) {
      const py = Y(y);
      body += `<line x1="${padL}" y1="${py.toFixed(1)}" x2="${W - padR}" y2="${py.toFixed(1)}" stroke="#d9dde2" stroke-width="1"/>`;
      body += `<text x="${padL - 7}" y="${(py + 4).toFixed(1)}" font-size="14" text-anchor="end" fill="#444">${y}</text>`;
    }
    body += `<line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + ch}" stroke="#222" stroke-width="1.5"/>`;
    body += `<line x1="${padL}" y1="${padT + ch}" x2="${W - padR}" y2="${padT + ch}" stroke="#222" stroke-width="1.5"/>`;
    const pts = d.xs.map((x, i) => `${X(x).toFixed(1)},${Y(d.ys[i]).toFixed(1)}`).join(' ');
    body += `<polyline points="${pts}" fill="none" stroke="#b30062" stroke-width="2.4"/>`;
    d.xs.forEach((x, i) => {
      body += `<circle cx="${X(x).toFixed(1)}" cy="${Y(d.ys[i]).toFixed(1)}" r="3.6" fill="#b30062"/>`;
    });
    return `<svg class="egebz-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="График функции на отрезке">${body}</svg>`;
  }

  if (task.svgType === 'grid') {
    const cell = 28;
    const W = (d.w + 1) * cell;
    const H = (d.h + 1) * cell + 14;
    let body = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="6"/>`;
    const ox = cell / 2;
    const oy = cell / 2;
    for (let x = 0; x <= d.w; x++) {
      body += `<line x1="${ox + x * cell}" y1="${oy}" x2="${ox + x * cell}" y2="${oy + d.h * cell}" stroke="#b8cbe0" stroke-width="1"/>`;
    }
    for (let y = 0; y <= d.h; y++) {
      body += `<line x1="${ox}" y1="${oy + y * cell}" x2="${ox + d.w * cell}" y2="${oy + y * cell}" stroke="#b8cbe0" stroke-width="1"/>`;
    }
    const pts = d.vertices.map(([x, y]) => `${ox + x * cell},${oy + (d.h - y) * cell}`).join(' ');
    body += `<polygon points="${pts}" fill="#cfe3ff" fill-opacity="0.7" stroke="#222" stroke-width="2.2" stroke-linejoin="round"/>`;
    body += `<text x="${W - 8}" y="${H - 4}" font-size="13" text-anchor="end" fill="#555">сторона клетки 1 см</text>`;
    return `<svg class="egebz-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Фигура на клетчатой бумаге">${body}</svg>`;
  }

  if (task.svgType === 'numline') {
    const W = 380;
    const H = 92;
    const pad = 28;
    const y0 = 54;
    const span = W - 2 * pad - 14;
    const xOf = (val) => pad + (val / 4) * span;
    let body = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="6"/>`;
    body += `<line x1="${pad - 6}" y1="${y0}" x2="${W - 14}" y2="${y0}" stroke="#222" stroke-width="2"/>`;
    body += `<polyline points="${W - 22},${y0 - 5} ${W - 13},${y0} ${W - 22},${y0 + 5}" fill="none" stroke="#222" stroke-width="2"/>`;
    for (let k = 0; k <= 4; k++) {
      const x = xOf(k);
      body += `<line x1="${x.toFixed(1)}" y1="${y0 - 7}" x2="${x.toFixed(1)}" y2="${y0 + 7}" stroke="#222" stroke-width="1.6"/>`;
      if (k < 4) body += `<line x1="${xOf(k + 0.5).toFixed(1)}" y1="${y0 - 4}" x2="${xOf(k + 0.5).toFixed(1)}" y2="${y0 + 4}" stroke="#444" stroke-width="1"/>`;
      body += `<text x="${x.toFixed(1)}" y="${y0 + 24}" font-size="13" font-weight="700" text-anchor="middle" fill="#222">${k}</text>`;
    }
    d.points.forEach((val, idx) => {
      const x = xOf(val);
      body += `<circle cx="${x.toFixed(1)}" cy="${y0}" r="5" fill="#b30062"/>`;
      body += `<text x="${x.toFixed(1)}" y="${y0 - 14}" font-size="14" font-weight="700" text-anchor="middle" fill="#b30062">${esc(d.labels[idx])}</text>`;
    });
    return `<svg class="egebz-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Числовая прямая с отмеченными точками">${body}</svg>`;
  }

  return '';
}

export function podgotovkaPoTemam(weakTypes, targetMark = 4, targetDateStr = '', todayDate = new Date()) {
  const unique = [...new Set(weakTypes.map(String))].filter((tp) => TYPE_ORDER.includes(tp));
  const defaultByMark = {
    3: ['1', '2', '3', '4', '5', '6', '8', '9'],
    4: ['1', '2', '3', '4', '5', '6', '8', '9', '10', '14', '15', '17', '18'],
    5: TYPE_ORDER.slice(),
  };
  const items = unique.length ? unique : (defaultByMark[Number(targetMark)] ?? defaultByMark[4]);
  const nameOf = (tp) => TASKS.find((t) => t.type === tp)?.title ?? `Задание ${tp}`;

  let daysLeft = 56;
  if (targetDateStr && /^\d{4}-\d{2}-\d{2}$/.test(targetDateStr)) {
    const [yy, mm, dd] = targetDateStr.split('-').map(Number);
    const target = new Date(yy, mm - 1, dd);
    const today = new Date(todayDate.getFullYear(), todayDate.getMonth(), todayDate.getDate());
    const diff = Math.round((target - today) / 86400000);
    if (diff >= 1 && diff <= 365) daysLeft = diff;
  }

  const weeks = Math.max(1, Math.min(12, Math.ceil(daysLeft / 7)));
  const perWeek = Math.max(1, Math.ceil(items.length / weeks));
  const calendar = [];
  for (let w = 0; w < weeks; w++) {
    const slice = items.slice(w * perWeek, (w + 1) * perWeek);
    if (!slice.length) {
      calendar.push({ week: w + 1, types: [], text: 'Полный пробный вариант на время (180 минут) и разбор ошибок.' });
    } else {
      calendar.push({
        week: w + 1,
        types: slice,
        text: slice.map((tp) => `№ ${tp} (${nameOf(tp)})`).join(', '),
      });
    }
  }

  return {
    daysLeft,
    weeks,
    targetPoints: Number(targetMark) === 3 ? 7 : Number(targetMark) === 5 ? 17 : 12,
    topics: items.map((tp) => ({ type: tp, title: nameOf(tp) })),
    calendar,
  };
}
