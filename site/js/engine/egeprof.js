// Движок ЕГЭ по математике (профильный уровень, 2027 год): проверка ответов части 1, перевод баллов, сборка вариантов, SVG-чертежи и план подготовки.
import { META, TASKS, TYPE_ORDER, VARIANTS } from './egeprof-dannye.js';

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

export const testovyyBall = (primary) => {
  const x = Number(primary);
  if (!Number.isInteger(x) || x < 0 || x > META.maxPoints) {
    throw new Error('Некорректное число первичных баллов');
  }
  return META.scale[x];
};

export const urovenPoBallam = (primary) => {
  const t = testovyyBall(primary);
  if (t < META.minAttestatTest) return 'ниже порога аттестата';
  if (t < META.minMinobrTest) return 'аттестат есть, для вузов Минобрнауки мало';
  if (t < 60) return 'базовый уровень для поступления';
  if (t < 75) return 'уверенный результат';
  if (t < 90) return 'высокий балл';
  return 'отличный результат';
};

export const normOtvet = (raw) => String(raw ?? '')
  .trim()
  .toLowerCase()
  .replace(/ё/g, 'е')
  .replace(/−/g, '-')
  .replace(/,/g, '.')
  .replace(/[.!]+$/, '')
  .replace(/\s*(руб|тыс\.?\s*руб|см|м|ч|км|кг|шт|г|л|мин|с|Вт|А|В|Ом|дм|дБ|Н|Па|Дж|мм|°C)\.?\s*$/i, '')
  .replace(/\s*\/\s*/g, '/')
  .replace(/\s+/g, '');

export function proveritOtvet(task, raw) {
  if (!task || task.part !== 1) return { verno: false, bally: 0, pusto: true };
  const u = normOtvet(raw);
  if (!u) return { verno: false, bally: 0, pusto: true };
  const want = normOtvet(task.answer);
  let verno = u === want;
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
  return { verno, bally: verno ? task.maxPoints : 0, pusto: false };
}

export const summaBallov = (list) => list.reduce((s, t) => s + (t?.maxPoints ?? 0), 0);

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

// Дробь настоящей чертой (только для экрана)
export function formatDrobHtml(text) {
  return esc(text).replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0').replace(/(^|[^\d/,√a-zа-яё])(\d{1,4})\/(\d{1,4})(?![\d/a-zа-яё]|,\d)/gi, (m, pre, a, b, i, str) => (/\d\u00a0$/.test(str.slice(0, i)) || /[√\d,]/.test(str[i - 1] ?? '') || /\d\u00a0$/.test(str.slice(0, i + pre.length)) ? m :
    `${pre}<span class="egepf-drob"><span class="egepf-ch">${a}</span><span class="egepf-zn">${b}</span></span>`
  ));
}

// Точные SVG-чертежи без <path>, совместимые с svgNaList на листах А4
export function svgZadaniya(task) {
  if (!task?.svgType || !task.data) return '';
  const d = task.data;

  if (task.svgType === 'rtri') {
    const W = 280;
    const H = 175;
    const x1 = 44;
    const y1 = 145;
    const x2 = 224;
    const y2 = 145;
    const x3 = 44;
    const y3 = 30;
    const mx = (x2 + x3) / 2;
    const my = (y2 + y3) / 2;
    let body = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="6"/>`;
    body += `<polygon points="${x1},${y1} ${x2},${y2} ${x3},${y3}" fill="#f5f8fc" fill-opacity="0.7" stroke="#222" stroke-width="2"/>`;
    body += `<polyline points="${x1},${y1 - 14} ${x1 + 14},${y1 - 14} ${x1 + 14},${y1}" fill="none" stroke="#222" stroke-width="1.4"/>`;
    body += `<line x1="${x1}" y1="${y1}" x2="${mx.toFixed(1)}" y2="${my.toFixed(1)}" stroke="#b30062" stroke-width="2" stroke-dasharray="5 3"/>`;
    body += `<circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="3.2" fill="#b30062"/>`;
    body += `<text x="${(x1 - 18)}" y="${((y1 + y3) / 2 + 4).toFixed(1)}" font-size="14" font-weight="700" text-anchor="end" fill="#222">${d.a}</text>`;
    body += `<text x="${((x1 + x2) / 2).toFixed(1)}" y="${y1 + 20}" font-size="14" font-weight="700" text-anchor="middle" fill="#222">${d.b}</text>`;
    body += `<text x="${(mx + 14).toFixed(1)}" y="${(my - 8).toFixed(1)}" font-size="13" fill="#444">${esc(d.label || 'c')}</text>`;
    return `<svg class="egepf-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Прямоугольный треугольник с медианой к гипотенузе">${body}</svg>`;
  }

  if (task.svgType === 'vec') {
    const W = 280;
    const H = 200;
    const ox = 95;
    const oy = 95;
    const sc = 18;
    const gridMinX = -4;
    const gridMaxX = 8;
    const gridMinY = -5;
    const gridMaxY = 4;
    let body = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="6"/>`;
    for (let x = gridMinX; x <= gridMaxX; x++) {
      const px = ox + x * sc;
      body += `<line x1="${px}" y1="${oy - gridMaxY * sc}" x2="${px}" y2="${oy - gridMinY * sc}" stroke="#dde3ea" stroke-width="1"/>`;
    }
    for (let y = gridMinY; y <= gridMaxY; y++) {
      const py = oy - y * sc;
      body += `<line x1="${ox + gridMinX * sc}" y1="${py}" x2="${ox + gridMaxX * sc}" y2="${py}" stroke="#dde3ea" stroke-width="1"/>`;
    }
    body += `<line x1="${ox + gridMinX * sc}" y1="${oy}" x2="${ox + gridMaxX * sc + 8}" y2="${oy}" stroke="#222" stroke-width="1.5"/>`;
    body += `<line x1="${ox}" y1="${oy - gridMinY * sc}" x2="${ox}" y2="${oy - gridMaxY * sc - 8}" stroke="#222" stroke-width="1.5"/>`;
    body += `<text x="${ox + gridMaxX * sc + 12}" y="${oy + 4}" font-size="12" fill="#222">x</text>`;
    body += `<text x="${ox + 7}" y="${oy - gridMaxY * sc - 6}" font-size="12" fill="#222">y</text>`;
    const drawVec = (vx, vy, lbl, color) => {
      const ex = ox + vx * sc;
      const ey = oy - vy * sc;
      const ang = Math.atan2(ey - oy, ex - ox);
      const ax1 = ex - 8 * Math.cos(ang - 0.45);
      const ay1 = ey - 8 * Math.sin(ang - 0.45);
      const ax2 = ex - 8 * Math.cos(ang + 0.45);
      const ay2 = ey - 8 * Math.sin(ang + 0.45);
      body += `<line x1="${ox}" y1="${oy}" x2="${ex}" y2="${ey}" stroke="${color}" stroke-width="2.4"/>`;
      body += `<polyline points="${ax1.toFixed(1)},${ay1.toFixed(1)} ${ex},${ey} ${ax2.toFixed(1)},${ay2.toFixed(1)}" fill="none" stroke="${color}" stroke-width="2"/>`;
      body += `<text x="${ex + 8}" y="${ey + (vy < 0 ? 12 : -6)}" font-size="14" font-weight="700" fill="${color}">${esc(lbl)}</text>`;
    };
    drawVec(d.v1[0], d.v1[1], d.l1, '#b30062');
    drawVec(d.v2[0], d.v2[1], d.l2, '#222');
    return `<svg class="egepf-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Векторы на координатной плоскости">${body}</svg>`;
  }

  if (task.svgType === 'deriv' || task.svgType === 'graph') {
    const W = 340;
    const H = 200;
    const padL = 34;
    const padR = 18;
    const padT = 18;
    const padB = 26;
    const cw = W - padL - padR;
    const ch = H - padT - padB;
    const xs = d.pts.map((p) => p[0]);
    const ys = d.pts.map((p) => p[1]);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys, -1);
    const maxY = Math.max(...ys, 1);
    const X = (v) => padL + ((v - minX) / (maxX - minX)) * cw;
    const Y = (v) => padT + ch - ((v - minY) / (maxY - minY)) * ch;
    let body = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="6"/>`;
    for (let x = Math.ceil(minX); x <= Math.floor(maxX); x++) {
      const px = X(x);
      body += `<line x1="${px.toFixed(1)}" y1="${padT}" x2="${px.toFixed(1)}" y2="${padT + ch}" stroke="#dde3ea" stroke-width="1"/>`;
      body += `<text x="${(px - (x === 0 ? 8 : 0)).toFixed(1)}" y="${(Y(0) + 15).toFixed(1)}" font-size="11" text-anchor="middle" fill="#444">${String(x).replace('-', '−')}</text>`;
    }
    for (let y = Math.ceil(minY); y <= Math.floor(maxY); y++) {
      const py = Y(y);
      body += `<line x1="${padL}" y1="${py.toFixed(1)}" x2="${W - padR}" y2="${py.toFixed(1)}" stroke="#dde3ea" stroke-width="1"/>`;
      if (y !== 0 && Math.abs(py - Y(0) - 11) > 10) body += `<text x="${(X(0) - 6).toFixed(1)}" y="${(py + 4).toFixed(1)}" font-size="11" text-anchor="end" fill="#444">${String(y).replace('-', '−')}</text>`;
    }
    const y0 = Y(0);
    const x0 = X(0);
    body += `<line x1="${padL}" y1="${y0.toFixed(1)}" x2="${W - padR}" y2="${y0.toFixed(1)}" stroke="#222" stroke-width="1.6"/>`;
    body += `<line x1="${x0.toFixed(1)}" y1="${padT}" x2="${x0.toFixed(1)}" y2="${padT + ch}" stroke="#222" stroke-width="1.6"/>`;
    const poly = d.pts.map(([px, py]) => `${X(px).toFixed(1)},${Y(py).toFixed(1)}`).join(' ');
    body += `<polyline points="${poly}" fill="none" stroke="#b30062" stroke-width="2.4"/>`;
    if (d.dots) {
      d.dots.forEach(([dx, dy]) => {
        body += `<circle cx="${X(dx).toFixed(1)}" cy="${Y(dy).toFixed(1)}" r="4" fill="#b30062"/>`;
      });
    }
    body += `<text x="${W - padR}" y="${(y0 - 6).toFixed(1)}" font-size="12" text-anchor="end" fill="#222">x</text>`;
    body += `<text x="${(x0 + 7).toFixed(1)}" y="${padT + 10}" font-size="12" fill="#222">y</text>`;
    const aria = task.svgType === 'deriv' ? 'График производной функции' : 'График функции на координатной плоскости';
    return `<svg class="egepf-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${aria}">${body}</svg>`;
  }

  return '';
}

export function podgotovkaPoTemam(weakTypes, targetTest = 70, targetDateStr = '', todayDate = new Date()) {
  const unique = [...new Set(weakTypes.map(String))].filter((tp) => TYPE_ORDER.includes(tp));
  const goal = Number(targetTest) || 70;
  const defaultByGoal = {
    60: ['1', '2', '3', '4', '6', '7', '8', '9', '10', '11'],
    70: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'],
    80: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '15', '16'],
    90: TYPE_ORDER.slice(),
  };
  const items = unique.length ? unique : (defaultByGoal[goal] ?? defaultByGoal[70]);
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
      calendar.push({ week: w + 1, types: [], text: 'Полный пробный вариант на время (235 минут) и разбор ошибок.' });
    } else {
      calendar.push({
        week: w + 1,
        types: slice,
        text: slice.map((tp) => `№ ${tp} (${nameOf(tp)})`).join(', '),
      });
    }
  }

  const targetPrimary = META.scale.findIndex((s) => s >= goal);
  return {
    daysLeft,
    weeks,
    targetTest: goal,
    targetPrimary: targetPrimary < 0 ? META.maxPoints : targetPrimary,
    topics: items.map((tp) => ({ type: tp, title: nameOf(tp) })),
    calendar,
  };
}
