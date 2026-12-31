// Движок ВПР по математике 6 класс (2027 год): проверка ответов, оценка, сборка вариантов, SVG-чертежи и план подготовки.
import { META, TASKS, TYPE_ORDER, VARIANTS } from './vprma6-dannye.js';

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
  .replace(/\s*(руб|см|м|ч|км|кг|шт)\.?$/i, '')
  .replace(/\s*\/\s*/g, '/')
  .replace(/\s+/g, '');

export function proveritOtvet(task, raw) {
  if (!task || !task.auto) return { verno: false, bally: 0, pusto: true };
  const u = normOtvet(raw);
  if (!u) return { verno: false, bally: 0, pusto: true };
  const want = normOtvet(task.answer);
  let verno = u === want;
  // Допускаем эквивалентную десятичную запись для обыкновенной дроби и наоборот (например 0,5 и 1/2)
  if (!verno && /^\-?\d+\/\d+$/.test(want) && /^\-?\d+(\.\d+)?$/.test(u)) {
    const [a, b] = want.split('/').map(Number);
    if (b !== 0 && Math.abs(a / b - Number(u)) < 1e-6) verno = true;
  }
  if (!verno && /^\-?\d+(\.\d+)?$/.test(want) && /^\-?\d+\/\d+$/.test(u)) {
    const [a, b] = u.split('/').map(Number);
    if (b !== 0 && Math.abs(a / b - Number(want)) < 1e-6) verno = true;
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
  return esc(text).replace(/(^|[^\d/])(\d+)\/(\d+)(?![\d/])/g, (_, pre, a, b) => (
    `${pre}<span class="vprma6-drob"><span class="vprma6-ch">${a}</span><span class="vprma6-zn">${b}</span></span>`
  ));
}

export function svgZadaniya(task) {
  if (!task?.svgType || !task.data) return '';
  const d = task.data;

  if (task.svgType === 'bar') {
    const W = 360, H = 210, padL = 42, padR = 16, padT = 18, padB = 38;
    const cw = W - padL - padR, ch = H - padT - padB;
    const maxV = Math.max(...d.values);
    const step = maxV <= 10 ? 2 : maxV <= 20 ? 5 : 5;
    const top = Math.ceil(maxV / step) * step;
    const n = d.values.length;
    const slot = cw / n;
    const barW = Math.min(46, slot * 0.62);
    let body = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="6"/>`;
    for (let v = 0; v <= top; v += step) {
      const y = padT + ch - (v / top) * ch;
      body += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#d9dde2" stroke-width="1"/>`;
      body += `<text x="${padL - 7}" y="${(y + 4).toFixed(1)}" font-size="11" text-anchor="end" fill="#444">${v}</text>`;
    }
    body += `<line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + ch}" stroke="#222" stroke-width="1.5"/>`;
    body += `<line x1="${padL}" y1="${padT + ch}" x2="${W - padR}" y2="${padT + ch}" stroke="#222" stroke-width="1.5"/>`;
    d.values.forEach((v, i) => {
      const x = padL + i * slot + (slot - barW) / 2;
      const h = (v / top) * ch;
      const y = padT + ch - h;
      body += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" fill="#ffe27a" stroke="#222" stroke-width="1.4"/>`;
      body += `<text x="${(x + barW / 2).toFixed(1)}" y="${(y - 5).toFixed(1)}" font-size="11" font-weight="700" text-anchor="middle" fill="#222">${v}</text>`;
      body += `<text x="${(x + barW / 2).toFixed(1)}" y="${padT + ch + 18}" font-size="11" text-anchor="middle" fill="#222">${esc(d.labels[i])}</text>`;
    });
    return `<svg class="vprma6-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Столбчатая диаграмма к заданию">${body}</svg>`;
  }

  if (task.svgType === 'grid') {
    const cell = 28;
    const W = (d.w + 1) * cell;
    const H = (d.h + 1) * cell;
    let body = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="6"/>`;
    const ox = cell / 2, oy = cell / 2;
    for (let x = 0; x <= d.w; x++) {
      body += `<line x1="${ox + x * cell}" y1="${oy}" x2="${ox + x * cell}" y2="${oy + d.h * cell}" stroke="#b8cbe0" stroke-width="1"/>`;
    }
    for (let y = 0; y <= d.h; y++) {
      body += `<line x1="${ox}" y1="${oy + y * cell}" x2="${ox + d.w * cell}" y2="${oy + y * cell}" stroke="#b8cbe0" stroke-width="1"/>`;
    }
    const pts = d.vertices.map(([x, y]) => `${ox + x * cell},${oy + (d.h - y) * cell}`).join(' ');
    body += `<polygon points="${pts}" fill="#cfe3ff" fill-opacity="0.7" stroke="#222" stroke-width="2.2" stroke-linejoin="round"/>`;
    body += `<text x="${W - 10}" y="${H - 8}" font-size="10" text-anchor="end" fill="#555">1 клетка = 1 см</text>`;
    return `<svg class="vprma6-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Фигура на клетчатой бумаге">${body}</svg>`;
  }

  if (task.svgType === 'numline') {
    const W = 380, H = 96, pad = 28, y0 = 56;
    const span = W - 2 * pad - 14;
    const xOf = (val) => pad + (val / 4) * span;
    let body = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="6"/>`;
    body += `<line x1="${pad - 6}" y1="${y0}" x2="${W - 14}" y2="${y0}" stroke="#222" stroke-width="2"/>`;
    body += `<polyline points="${W - 22},${y0 - 5} ${W - 13},${y0} ${W - 22},${y0 + 5}" fill="none" stroke="#222" stroke-width="2"/>`;
    for (let k = 0; k <= 4; k++) {
      const x = xOf(k);
      body += `<line x1="${x.toFixed(1)}" y1="${y0 - 7}" x2="${x.toFixed(1)}" y2="${y0 + 7}" stroke="#222" stroke-width="1.6"/>`;
      body += `<text x="${x.toFixed(1)}" y="${y0 + 24}" font-size="13" font-weight="700" text-anchor="middle" fill="#222">${k}</text>`;
    }
    d.points.forEach((val, idx) => {
      const x = xOf(val);
      body += `<circle cx="${x.toFixed(1)}" cy="${y0}" r="5" fill="#b30062"/>`;
      body += `<text x="${x.toFixed(1)}" y="${y0 - 14}" font-size="14" font-weight="700" text-anchor="middle" fill="#b30062">${d.labels[idx]}</text>`;
    });
    return `<svg class="vprma6-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Координатная прямая с точками A, B и C">${body}</svg>`;
  }

  if (task.svgType === 'sym') {
    const W = 280, H = 200;
    const cx = W / 2, cy = H / 2;
    let shapeSvg = '';
    let lines = [];
    if (d.shape === 'isosceles') {
      shapeSvg = `<polygon points="${cx},32 ${cx - 44},156 ${cx + 44},156" fill="#fff3c9" stroke="#222" stroke-width="2.2"/>`;
      // True axis is vertical through apex
      const trueL = [cx, 18, cx, 182];
      const fakes = [
        [cx - 88, 108, cx + 88, 108],
        [cx - 82, 48, cx + 82, 168],
        [cx - 82, 168, cx + 82, 48],
      ];
      lines = [null, null, null, null];
      lines[d.correct - 1] = trueL;
      let fi = 0;
      for (let i = 0; i < 4; i++) if (!lines[i]) lines[i] = fakes[fi++];
    } else if (d.shape === 'rect') {
      shapeSvg = `<rect x="${cx - 72}" y="${cy - 44}" width="144" height="88" fill="#cfe3ff" fill-opacity="0.65" stroke="#222" stroke-width="2.2"/>`;
      const trueL = [cx, 24, cx, 176];
      const fakes = [
        [cx - 90, cy - 55, cx + 90, cy + 55],
        [cx - 90, cy + 55, cx + 90, cy - 55],
        [cx - 40, 24, cx - 40, 176],
      ];
      lines = [null, null, null, null];
      lines[d.correct - 1] = trueL;
      let fi = 0;
      for (let i = 0; i < 4; i++) if (!lines[i]) lines[i] = fakes[fi++];
    } else {
      // square: true axis is vertical through center; fakes are off-center/skewed lines
      shapeSvg = `<rect x="${cx - 56}" y="${cy - 56}" width="112" height="112" fill="#dff3e4" stroke="#222" stroke-width="2.2"/>`;
      const trueL = [cx, 18, cx, 182];
      const fakes = [
        [cx - 32, 18, cx - 32, 182],
        [cx - 84, cy - 26, cx + 84, cy + 26],
        [cx - 84, cy + 36, cx + 84, cy - 16],
      ];
      lines = [null, null, null, null];
      lines[d.correct - 1] = trueL;
      let fi = 0;
      for (let i = 0; i < 4; i++) if (!lines[i]) lines[i] = fakes[fi++];
    }
    let body = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="6"/>${shapeSvg}`;
    lines.forEach(([x1, y1, x2, y2], idx) => {
      body += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#b30062" stroke-width="1.6" stroke-dasharray="5 3"/>`;
      const lx = x2 + (x2 > cx ? 10 : x2 < cx ? -10 : 0);
      const ly = y2 <= 30 ? y2 - 2 : y2 >= 170 ? y2 + 12 : y2 + 4;
      const mx = x1;
      const my = y1;
      const tagX = idx % 2 === 0 ? lx : mx + (mx > cx ? 10 : mx < cx ? -10 : 0);
      const tagY = idx % 2 === 0 ? ly : (my <= 30 ? my - 2 : my + 10);
      body += `<text x="${Math.max(12, Math.min(W - 12, tagX))}" y="${Math.max(14, Math.min(H - 6, tagY))}" font-size="13" font-weight="700" text-anchor="middle" fill="#b30062">${idx + 1}</text>`;
    });
    return `<svg class="vprma6-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Фигура с четырьмя пронумерованными прямыми">${body}</svg>`;
  }

  if (task.svgType === 'circle') {
    const W = 220, H = 180;
    return `<svg class="vprma6-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Круглая клумба">
      <rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="6"/>
      <circle cx="110" cy="88" r="62" fill="#dff3e4" stroke="#222" stroke-width="2.2"/>
      <circle cx="110" cy="88" r="3" fill="#222"/>
      <line x1="110" y1="88" x2="172" y2="88" stroke="#b30062" stroke-width="2" stroke-dasharray="4 3"/>
      <text x="141" y="81" font-size="13" font-weight="700" text-anchor="middle" fill="#b30062">R</text>
      <text x="110" y="170" font-size="12" text-anchor="middle" fill="#444">C = ${String(d.c).replace('.', ',')} м</text>
    </svg>`;
  }

  if (task.svgType === 'cutcircle') {
    const W = 220, H = 180;
    return `<svg class="vprma6-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Квадрат с вырезанным кругом">
      <rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="6"/>
      <rect x="52" y="24" width="116" height="116" fill="#ffe27a" stroke="#222" stroke-width="2.2"/>
      <circle cx="110" cy="82" r="58" fill="#fff" stroke="#222" stroke-width="2" stroke-dasharray="5 3"/>
      <text x="110" y="160" font-size="12" font-weight="700" text-anchor="middle" fill="#222">${d.a} см</text>
      <text x="36" y="86" font-size="12" font-weight="700" text-anchor="end" fill="#222">${d.a} см</text>
    </svg>`;
  }

  return '';
}

export function podgotovkaPoTemam(weakTypes, targetDateStr, todayDate = new Date()) {
  const unique = [...new Set(weakTypes)].filter((tp) => TYPE_ORDER.includes(tp));
  const items = unique.length ? unique : ['1', '2.1', '2.2', '3', '5', '12'];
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
      note: i < items.length ? 'Разбор правила и 3–4 задачи этого типа.' : 'Повторение и решение без подсказок.',
    });
  }
  return { daysLeft, topics: items.map((tp) => ({ type: tp, title: nameOf(tp) })), plan };
}
