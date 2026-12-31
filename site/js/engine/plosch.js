// Движок «Калькулятора площади»: фигуры, комната, участок по координатам, четырёхугольник, перевод единиц.
// Без DOM, сети, localStorage и cookies. Совместим с Safari 15.

import { EDINICY, ED_MAP, FIGURY, FIG_MAP } from './plosch-slova.js';

export { EDINICY, ED_MAP, FIGURY, FIG_MAP };

const NBSP = '\u00a0';
const EPS = 1e-9;

export function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** Склонение: forma(5, 'упаковка', 'упаковки', 'упаковок') → 'упаковок'. */
export function forma(n, f1, f2, f5) {
  const x = Math.abs(Number(n));
  if (!Number.isInteger(x)) return f2;
  const m100 = x % 100;
  const m10 = x % 10;
  if (m100 >= 11 && m100 <= 14) return f5;
  if (m10 === 1) return f1;
  if (m10 >= 2 && m10 <= 4) return f2;
  return f5;
}

/** Разряды числа разделяем неразрывным пробелом, десятичную часть – запятой. */
export function fmt(x, z = 4) {
  if (!Number.isFinite(x)) return '–';
  const abs = Math.abs(x);
  if (abs === 0) return '0';
  if (abs < 1e-8) return x.toExponential(2).replace('.', ',').replace('e-', '·10⁻');
  let s;
  if (Math.abs(x - Math.round(x)) < 1e-10 && abs < 1e15) {
    s = String(Math.round(x));
  } else if (abs >= 1e9) {
    s = x.toFixed(0);
  } else {
    const p = Math.pow(10, z);
    s = String(Math.round(x * p) / p);
    if (s.includes('e')) {
      s = x.toFixed(Math.min(z, 10)).replace(/0+$/, '').replace(/\.$/, '');
    }
  }
  const neg = s.startsWith('-');
  if (neg) s = s.slice(1);
  const [cel, dr] = s.split('.');
  const celFmt = cel.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
  return `${neg ? '−' : ''}${celFmt}${dr ? `,${dr}` : ''}`;
}

export function isExact(x, z = 4) {
  if (!Number.isFinite(x)) return false;
  const p = Math.pow(10, z);
  return Math.abs(x * p - Math.round(x * p)) < 1e-6;
}

/** Знак равенства: «=» для точного, «≈» для округлённого (никогда не «= ≈»). */
export function znak(x, exactFlag) {
  if (exactFlag === true) return '=';
  if (exactFlag === false) return '≈';
  return isExact(x) ? '=' : '≈';
}

export function edShort(edKey, n = 2) {
  const e = ED_MAP[edKey] || ED_MAP.m2;
  if (edKey === 'sot') {
    const x = Math.abs(Number(n));
    if (!Number.isInteger(x)) return e.short2;
    return forma(x, e.short1, e.short2, e.short);
  }
  return e.short;
}

export function linShort(edKey) {
  const e = ED_MAP[edKey] || ED_MAP.m2;
  return e.lin;
}

/** Разбор числа: запятая, точка, обыкновенная дробь a/b, пробелы, минус. */
export function parseChislo(raw) {
  if (typeof raw === 'number') {
    return Number.isFinite(raw) ? { val: raw, ok: true } : { ok: false, err: 'Введите конечное число.' };
  }
  const s = String(raw ?? '').trim().replace(/\u00a0/g, '').replace(/\s+/g, '').replace(/−/g, '-');
  if (!s) return { ok: false, err: 'Поле пустое – введите число.' };
  if (s.includes('/')) {
    const parts = s.split('/');
    if (parts.length !== 2 || !parts[0] || !parts[1]) {
      return { ok: false, err: 'Дробь пишите в виде 3/4.' };
    }
    const a = Number(parts[0].replace(',', '.'));
    const b = Number(parts[1].replace(',', '.'));
    if (!Number.isFinite(a) || !Number.isFinite(b)) return { ok: false, err: 'Не удалось прочитать дробь.' };
    if (b === 0) return { ok: false, err: 'На ноль делить нельзя.' };
    const val = a / b;
    if (!Number.isFinite(val)) return { ok: false, err: 'Слишком большое число.' };
    return { val, ok: true };
  }
  const n = Number(s.replace(',', '.'));
  if (!Number.isFinite(n)) return { ok: false, err: 'Пишите только число, дробную часть – через запятую.' };
  if (Math.abs(n) > 1e12) return { ok: false, err: 'Слишком большое число (не больше 10¹²).' };
  return { val: n, ok: true };
}

/** Перевести площадь из единицы в м² и обратно. */
export function vM2(val, edKey) {
  const e = ED_MAP[edKey] || ED_MAP.m2;
  return val * e.k;
}

export function izM2(valM2, edKey) {
  const e = ED_MAP[edKey] || ED_MAP.m2;
  return valM2 / e.k;
}

/** Площадь треугольника по 3 координатам (для проверок и триангуляции). */
export function triPloshchad(p1, p2, p3) {
  return 0.5 * Math.abs((p2[0] - p1[0]) * (p3[1] - p1[1]) - (p3[0] - p1[0]) * (p2[1] - p1[1]));
}

/** Деление выпуклого/звёздного многоугольника на треугольники от первой вершины (знаковая сумма). */
export function triangulyaciya(pts) {
  if (!pts || pts.length < 3) return 0;
  let s = 0;
  const p0 = pts[0];
  for (let i = 1; i < pts.length - 1; i++) {
    const p1 = pts[i];
    const p2 = pts[i + 1];
    s += (p1[0] - p0[0]) * (p2[1] - p0[1]) - (p2[0] - p0[0]) * (p1[1] - p0[1]);
  }
  return 0.5 * Math.abs(s);
}

/** Вспомогательный каркас SVG-чертежа. */
function svgWrap(w, h, inner, alt) {
  return `<svg class="plosch-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(alt)}" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
}

function svgText(x, y, txt, o = {}) {
  const anchor = o.anchor || 'middle';
  const fill = o.fill || '#121212';
  const size = o.size || 13;
  const weight = o.weight || '700';
  return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}" fill="${fill}" font-family="PT Sans, Arial, sans-serif" font-size="${size}" font-weight="${weight}">${esc(txt)}</text>`;
}

/** Чертёж фигуры в масштабе (стоит на нижней стороне). */
export function risunokFigury(vid, vals, lin) {
  const W = 320;
  const H = 200;
  const padL = 38;
  const padR = 38;
  const padT = 26;
  const padB = 34;
  const base = H - padB;
  const maxW = W - padL - padR;
  const maxH = base - padT;
  const fill = '#fff3c9';
  const stroke = '#121212';
  const acc = '#b30062';

  const u = (x) => `${fmt(x, 2)} ${lin}`;

  if (vid === 'pryam' || vid === 'kvad') {
    const a = vals[0];
    const b = vid === 'kvad' ? vals[0] : vals[1];
    const sc = Math.min(maxW / a, maxH / b);
    const rw = a * sc;
    const rh = b * sc;
    const x0 = (W - rw) / 2;
    const y0 = base - rh;
    return svgWrap(W, H,
      `<rect x="${x0.toFixed(1)}" y="${y0.toFixed(1)}" width="${rw.toFixed(1)}" height="${rh.toFixed(1)}" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>` +
      svgText(W / 2, base + 20, `a = ${u(a)}`) +
      svgText(Math.max(20, x0 - 8), y0 + rh / 2 + 4, vid === 'kvad' ? `a = ${u(a)}` : `b = ${u(b)}`, { anchor: 'end', size: 12 }),
      vid === 'kvad' ? 'Квадрат со стороной a' : 'Прямоугольник со сторонами a и b'
    );
  }

  if (vid === 'triah') {
    const [a, h] = vals;
    const sc = Math.min(maxW / a, maxH / h);
    const tw = a * sc;
    const th = h * sc;
    const x0 = (W - tw) / 2;
    const x1 = x0 + tw;
    const tx = x0 + tw * 0.42;
    const ty = base - th;
    return svgWrap(W, H,
      `<polygon points="${x0.toFixed(1)},${base} ${x1.toFixed(1)},${base} ${tx.toFixed(1)},${ty.toFixed(1)}" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>` +
      `<line x1="${tx.toFixed(1)}" y1="${ty.toFixed(1)}" x2="${tx.toFixed(1)}" y2="${base}" stroke="${acc}" stroke-width="1.8" stroke-dasharray="5,4"/>` +
      `<rect x="${tx.toFixed(1)}" y="${base - 8}" width="8" height="8" fill="none" stroke="${acc}" stroke-width="1.3"/>` +
      svgText(W / 2, base + 20, `a = ${u(a)}`) +
      svgText(tx + 8, ty + th / 2 + 4, `h = ${u(h)}`, { anchor: 'start', fill: acc, size: 12 }),
      'Треугольник с основанием и высотой'
    );
  }

  if (vid === 'tri3') {
    const [a, b, c] = vals;
    const cosA = (a * a + c * c - b * b) / (2 * a * c);
    const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
    const cx = c * cosA;
    const cy = c * sinA;
    const minX = Math.min(0, a, cx);
    const maxX = Math.max(0, a, cx);
    const sc = Math.min(maxW / Math.max(EPS, maxX - minX), maxH / Math.max(EPS, cy));
    const ox = (W - (maxX - minX) * sc) / 2 - minX * sc;
    const p1 = [ox, base];
    const p2 = [ox + a * sc, base];
    const p3 = [ox + cx * sc, base - cy * sc];
    return svgWrap(W, H,
      `<polygon points="${p1[0].toFixed(1)},${p1[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)} ${p3[0].toFixed(1)},${p3[1].toFixed(1)}" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>` +
      svgText((p1[0] + p2[0]) / 2, base + 20, `a = ${u(a)}`) +
      svgText((p1[0] + p3[0]) / 2 - 12, (p1[1] + p3[1]) / 2 - 4, `c = ${u(c)}`, { anchor: 'end', size: 12 }) +
      svgText((p2[0] + p3[0]) / 2 + 12, (p2[1] + p3[1]) / 2 - 4, `b = ${u(b)}`, { anchor: 'start', size: 12 }),
      'Треугольник по трём сторонам'
    );
  }

  if (vid === 'triab') {
    const [a, b, deg] = vals;
    const rad = (deg * Math.PI) / 180;
    const cx = b * Math.cos(rad);
    const cy = b * Math.sin(rad);
    const minX = Math.min(0, a, cx);
    const maxX = Math.max(0, a, cx);
    const sc = Math.min(maxW / Math.max(EPS, maxX - minX), maxH / Math.max(EPS, cy));
    const ox = (W - (maxX - minX) * sc) / 2 - minX * sc;
    const p1 = [ox, base];
    const p2 = [ox + a * sc, base];
    const p3 = [ox + cx * sc, base - cy * sc];
    return svgWrap(W, H,
      `<polygon points="${p1[0].toFixed(1)},${p1[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)} ${p3[0].toFixed(1)},${p3[1].toFixed(1)}" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>` +
      svgText((p1[0] + p2[0]) / 2, base + 20, `a = ${u(a)}`) +
      svgText((p1[0] + p3[0]) / 2 - 10, (p1[1] + p3[1]) / 2 - 4, `b = ${u(b)}`, { anchor: 'end', size: 12 }) +
      svgText(p1[0] + 22, base - 8, `${fmt(deg, 1)}°`, { anchor: 'start', fill: acc, size: 12 }),
      'Треугольник по двум сторонам и углу'
    );
  }

  if (vid === 'krug') {
    const [r] = vals;
    const R = Math.min(maxW, maxH) / 2;
    const cx = W / 2;
    const cy = base - R;
    return svgWrap(W, H,
      `<circle cx="${cx}" cy="${cy.toFixed(1)}" r="${R.toFixed(1)}" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>` +
      `<line x1="${cx}" y1="${cy.toFixed(1)}" x2="${(cx + R).toFixed(1)}" y2="${cy.toFixed(1)}" stroke="${acc}" stroke-width="2"/>` +
      `<circle cx="${cx}" cy="${cy.toFixed(1)}" r="3" fill="${acc}"/>` +
      svgText(cx + R / 2, cy - 8, `r = ${u(r)}`, { fill: acc, size: 12 }),
      'Круг радиуса r'
    );
  }

  if (vid === 'polukrug') {
    const [r] = vals;
    const R = Math.min(maxW / 2, maxH);
    const cx = W / 2;
    return svgWrap(W, H,
      `<path d="M${(cx - R).toFixed(1)} ${base} A${R.toFixed(1)} ${R.toFixed(1)} 0 0 1 ${(cx + R).toFixed(1)} ${base} Z" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>` +
      `<line x1="${cx}" y1="${base}" x2="${(cx + R).toFixed(1)}" y2="${base}" stroke="${acc}" stroke-width="2.2"/>` +
      `<circle cx="${cx}" cy="${base}" r="3" fill="${acc}"/>` +
      svgText(cx + R / 2, base + 20, `r = ${u(r)}`, { fill: acc, size: 12 }),
      'Полукруг радиуса r'
    );
  }

  if (vid === 'sektor') {
    const [r, deg] = vals;
    const R = Math.min(maxW / 2, maxH / 2) * 0.95;
    const cx = W / 2;
    const cy = base - R;
    const rad = (Math.min(deg, 359.9) * Math.PI) / 180;
    const x2 = cx + R * Math.cos(-rad);
    const y2 = cy + R * Math.sin(-rad);
    const large = deg > 180 ? 1 : 0;
    return svgWrap(W, H,
      `<circle cx="${cx}" cy="${cy.toFixed(1)}" r="${R.toFixed(1)}" fill="#f6f3e8" stroke="#999" stroke-width="1.2" stroke-dasharray="4,4"/>` +
      `<path d="M${cx} ${cy.toFixed(1)} L${(cx + R).toFixed(1)} ${cy.toFixed(1)} A${R.toFixed(1)} ${R.toFixed(1)} 0 ${large} 0 ${x2.toFixed(1)} ${y2.toFixed(1)} Z" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>` +
      svgText(cx + R * 0.45, cy + 16, `r = ${u(r)}`, { size: 12 }) +
      svgText(cx - 8, cy - 10, `${fmt(deg, 1)}°`, { anchor: 'end', fill: acc, size: 12 }),
      'Сектор круга'
    );
  }

  if (vid === 'kolco') {
    const [Rval, rval] = vals;
    const R = Math.min(maxW, maxH) / 2;
    const r = R * (rval / Rval);
    const cx = W / 2;
    const cy = base - R;
    return svgWrap(W, H,
      `<circle cx="${cx}" cy="${cy.toFixed(1)}" r="${R.toFixed(1)}" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>` +
      `<circle cx="${cx}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="#ffffff" stroke="${stroke}" stroke-width="2"/>` +
      `<line x1="${cx}" y1="${cy.toFixed(1)}" x2="${(cx + R).toFixed(1)}" y2="${cy.toFixed(1)}" stroke="${acc}" stroke-width="1.8"/>` +
      `<line x1="${cx}" y1="${cy.toFixed(1)}" x2="${cx}" y2="${(cy - r).toFixed(1)}" stroke="#1565c0" stroke-width="1.8"/>` +
      svgText(cx + R + 6, cy + 4, `R=${fmt(Rval, 2)}`, { anchor: 'start', fill: acc, size: 11 }) +
      svgText(cx + 6, cy - r / 2, `r=${fmt(rval, 2)}`, { anchor: 'start', fill: '#1565c0', size: 11 }),
      'Кольцо с радиусами R и r'
    );
  }

  if (vid === 'trap') {
    const [a, b, h] = vals;
    const mw = Math.max(a, b);
    const sc = Math.min(maxW / mw, maxH / h);
    const aw = a * sc;
    const bw = b * sc;
    const th = h * sc;
    const x0 = (W - aw) / 2;
    const bx0 = (W - bw) / 2;
    const y0 = base - th;
    return svgWrap(W, H,
      `<polygon points="${x0.toFixed(1)},${base} ${(x0 + aw).toFixed(1)},${base} ${(bx0 + bw).toFixed(1)},${y0.toFixed(1)} ${bx0.toFixed(1)},${y0.toFixed(1)}" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>` +
      `<line x1="${bx0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${bx0.toFixed(1)}" y2="${base}" stroke="${acc}" stroke-width="1.8" stroke-dasharray="5,4"/>` +
      svgText(W / 2, base + 20, `a = ${u(a)}`) +
      svgText(W / 2, y0 - 8, `b = ${u(b)}`, { size: 12 }) +
      svgText(bx0 + 6, y0 + th / 2 + 4, `h = ${u(h)}`, { anchor: 'start', fill: acc, size: 12 }),
      'Трапеция с основаниями a, b и высотой h'
    );
  }

  if (vid === 'paral') {
    const [a, h, b] = vals;
    const dx = Math.sqrt(Math.max(0, b * b - h * h));
    const tot = a + dx;
    const sc = Math.min(maxW / Math.max(EPS, tot), maxH / h);
    const x0 = (W - tot * sc) / 2;
    const y0 = base - h * sc;
    const xDx = x0 + dx * sc;
    return svgWrap(W, H,
      `<polygon points="${x0.toFixed(1)},${base} ${(x0 + a * sc).toFixed(1)},${base} ${(xDx + a * sc).toFixed(1)},${y0.toFixed(1)} ${xDx.toFixed(1)},${y0.toFixed(1)}" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>` +
      `<line x1="${xDx.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${xDx.toFixed(1)}" y2="${base}" stroke="${acc}" stroke-width="1.8" stroke-dasharray="5,4"/>` +
      svgText(x0 + (a * sc) / 2, base + 20, `a = ${u(a)}`) +
      svgText(xDx + 6, y0 + (h * sc) / 2 + 4, `h = ${u(h)}`, { anchor: 'start', fill: acc, size: 12 }) +
      svgText((x0 + xDx) / 2 - 8, (base + y0) / 2 - 4, `b = ${u(b)}`, { anchor: 'end', size: 12 }),
      'Параллелограмм'
    );
  }

  if (vid === 'romb') {
    const [d1, d2] = vals;
    const sc = Math.min(maxW / d1, maxH / d2);
    const hw = (d1 * sc) / 2;
    const hh = (d2 * sc) / 2;
    const cx = W / 2;
    const cy = base - hh;
    return svgWrap(W, H,
      `<polygon points="${cx},${(cy - hh).toFixed(1)} ${(cx + hw).toFixed(1)},${cy.toFixed(1)} ${cx},${(cy + hh).toFixed(1)} ${(cx - hw).toFixed(1)},${cy.toFixed(1)}" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>` +
      `<line x1="${(cx - hw).toFixed(1)}" y1="${cy.toFixed(1)}" x2="${(cx + hw).toFixed(1)}" y2="${cy.toFixed(1)}" stroke="${acc}" stroke-width="1.6" stroke-dasharray="5,4"/>` +
      `<line x1="${cx}" y1="${(cy - hh).toFixed(1)}" x2="${cx}" y2="${(cy + hh).toFixed(1)}" stroke="#1565c0" stroke-width="1.6" stroke-dasharray="5,4"/>` +
      svgText(cx + hw / 2, cy - 6, `d₁ = ${fmt(d1, 2)}`, { fill: acc, size: 11 }) +
      svgText(cx + 8, cy + hh / 2, `d₂ = ${fmt(d2, 2)}`, { anchor: 'start', fill: '#1565c0', size: 11 }),
      'Ромб с диагоналями'
    );
  }

  if (vid === 'mnog') {
    const [nRaw, a] = vals;
    const n = Math.min(Math.round(nRaw), 24);
    const R = Math.min(maxW, maxH) / 2;
    const cx = W / 2;
    const cy = base - R;
    const pts = [];
    for (let i = 0; i < n; i++) {
      const ang = -Math.PI / 2 + (2 * Math.PI * i) / n;
      pts.push(`${(cx + R * Math.cos(ang)).toFixed(1)},${(cy + R * Math.sin(ang)).toFixed(1)}`);
    }
    return svgWrap(W, H,
      `<polygon points="${pts.join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>` +
      svgText(cx, base + 20, `${n} ${forma(n, 'сторона', 'стороны', 'сторон')}, a = ${u(a)}`),
      `Правильный ${n}-угольник`
    );
  }

  // oval
  const [a, b] = vals;
  const sc = Math.min(maxW / (2 * a), maxH / (2 * b));
  const rx = a * sc;
  const ry = b * sc;
  const cx = W / 2;
  const cy = base - ry;
  return svgWrap(W, H,
    `<ellipse cx="${cx}" cy="${cy.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>` +
    `<line x1="${cx}" y1="${cy.toFixed(1)}" x2="${(cx + rx).toFixed(1)}" y2="${cy.toFixed(1)}" stroke="${acc}" stroke-width="1.8"/>` +
    `<line x1="${cx}" y1="${cy.toFixed(1)}" x2="${cx}" y2="${(cy - ry).toFixed(1)}" stroke="#1565c0" stroke-width="1.8"/>` +
    svgText(cx + rx / 2, cy + 16, `a = ${fmt(a, 2)}`, { fill: acc, size: 11 }) +
    svgText(cx + 8, cy - ry / 2, `b = ${fmt(b, 2)}`, { anchor: 'start', fill: '#1565c0', size: 11 }),
    'Овал (эллипс)'
  );
}

/** Расчёт выбранной фигуры. params – массив строк или чисел. */
export function schitatFiguru(vid, params, edKey = 'm2') {
  const f = FIG_MAP[vid];
  if (!f) return { oshibka: 'Выберите фигуру из списка.' };
  const parsed = params.slice(0, f.polya.length).map((v) => parseChislo(v));
  for (let i = 0; i < f.polya.length; i++) {
    if (!parsed[i] || !parsed[i].ok) {
      return { oshibka: `${f.polya[i][0]}: ${parsed[i]?.err || 'введите число.'}` };
    }
    if (parsed[i].val <= 0) {
      return { oshibka: `${f.polya[i][0]} должна быть больше нуля.` };
    }
  }
  const vals = parsed.map((p) => p.val);
  const lin = linShort(edKey);
  const ed = edShort(edKey);
  let S = 0;
  let P = null;
  let exactS = true;
  let exactP = true;
  let shagi = [];

  if (vid === 'pryam') {
    const [a, b] = vals;
    S = a * b;
    P = 2 * (a + b);
    shagi = [
      `Площадь: S = a · b = ${fmt(a)} · ${fmt(b)} ${znak(S, isExact(S))} ${fmt(S)} ${ed}.`,
      `Периметр: P = 2 · (a + b) = 2 · (${fmt(a)} + ${fmt(b)}) = ${fmt(P)} ${lin}.`,
    ];
  } else if (vid === 'kvad') {
    const [a] = vals;
    S = a * a;
    P = 4 * a;
    shagi = [
      `Площадь: S = a² = ${fmt(a)}² = ${fmt(S)} ${ed}.`,
      `Периметр: P = 4 · a = 4 · ${fmt(a)} = ${fmt(P)} ${lin}.`,
    ];
  } else if (vid === 'triah') {
    const [a, h] = vals;
    S = (a * h) / 2;
    shagi = [
      `Площадь: S = (a · h) : 2 = (${fmt(a)} · ${fmt(h)}) : 2 = ${fmt(S)} ${ed}.`,
      'Периметр по одному основанию и высоте не определить – нужны все стороны.',
    ];
  } else if (vid === 'tri3') {
    const [a, b, c] = vals;
    if (a + b <= c || a + c <= b || b + c <= a) {
      return { oshibka: `Такого треугольника не существует: сумма любых двух сторон должна быть строго больше третьей (${fmt(a)}, ${fmt(b)}, ${fmt(c)}).` };
    }
    P = a + b + c;
    const p = P / 2;
    const podK = p * (p - a) * (p - b) * (p - c);
    S = Math.sqrt(Math.max(0, podK));
    exactS = isExact(S, 6) && Math.abs(Math.round(S * 1000) / 1000 - S) < 1e-10;
    shagi = [
      `Периметр: P = ${fmt(a)} + ${fmt(b)} + ${fmt(c)} = ${fmt(P)} ${lin}.`,
      `Полупериметр: p = P : 2 = ${fmt(p)} ${lin}.`,
      `По формуле Герона: S = √(${fmt(p)} · (${fmt(p)} − ${fmt(a)}) · (${fmt(p)} − ${fmt(b)}) · (${fmt(p)} − ${fmt(c)})) = √${fmt(podK)} ${znak(S, exactS)} ${fmt(S)} ${ed}.`,
    ];
  } else if (vid === 'triab') {
    const [a, b, deg] = vals;
    if (deg >= 180) return { oshibka: 'Угол треугольника должен быть больше 0° и меньше 180°.' };
    const rad = (deg * Math.PI) / 180;
    const sinG = Math.sin(rad);
    const c = Math.sqrt(Math.max(0, a * a + b * b - 2 * a * b * Math.cos(rad)));
    S = (a * b * sinG) / 2;
    P = a + b + c;
    exactS = Math.abs(deg - 30) < 1e-9 || Math.abs(deg - 90) < 1e-9 || Math.abs(deg - 150) < 1e-9 ? isExact(S) : false;
    exactP = false;
    shagi = [
      `sin ${fmt(deg, 2)}° ${exactS ? '=' : '≈'} ${fmt(sinG, 4)}.`,
      `Площадь: S = (a · b · sin γ) : 2 = (${fmt(a)} · ${fmt(b)} · ${fmt(sinG, 4)}) : 2 ${znak(S, exactS)} ${fmt(S)} ${ed}.`,
      `Третья сторона по теореме косинусов: c ≈ ${fmt(c)} ${lin}; периметр P ≈ ${fmt(P)} ${lin}.`,
    ];
  } else if (vid === 'krug') {
    const [r] = vals;
    S = Math.PI * r * r;
    P = 2 * Math.PI * r;
    exactS = false;
    exactP = false;
    shagi = [
      `Площадь: S = π · r² ≈ 3,1416 · ${fmt(r)}² ≈ ${fmt(S)} ${ed}.`,
      `Длина окружности: P = 2 · π · r ≈ 2 · 3,1416 · ${fmt(r)} ≈ ${fmt(P)} ${lin}.`,
    ];
  } else if (vid === 'polukrug') {
    const [r] = vals;
    S = (Math.PI * r * r) / 2;
    P = Math.PI * r + 2 * r;
    exactS = false;
    exactP = false;
    shagi = [
      `Площадь: S = (π · r²) : 2 ≈ (3,1416 · ${fmt(r)}²) : 2 ≈ ${fmt(S)} ${ed}.`,
      `Периметр (дуга + диаметр): P = π · r + 2 · r ≈ ${fmt(P)} ${lin}.`,
    ];
  } else if (vid === 'sektor') {
    const [r, deg] = vals;
    if (deg > 360) return { oshibka: 'Угол сектора не может быть больше 360°.' };
    S = Math.PI * r * r * (deg / 360);
    P = 2 * Math.PI * r * (deg / 360) + (deg < 360 ? 2 * r : 0);
    exactS = false;
    exactP = false;
    shagi = [
      `Доля круга: ${fmt(deg, 2)}° : 360° ${znak(deg / 360)} ${fmt(deg / 360, 4)}.`,
      `Площадь сектора: S = π · r² · (${fmt(deg, 2)} : 360) ≈ ${fmt(S)} ${ed}.`,
      `Периметр сектора: P ≈ ${fmt(P)} ${lin}.`,
    ];
  } else if (vid === 'kolco') {
    const [R, r] = vals;
    if (r >= R) return { oshibka: 'Внутренний радиус r должен быть меньше внешнего R.' };
    S = Math.PI * (R * R - r * r);
    P = 2 * Math.PI * (R + r);
    exactS = false;
    exactP = false;
    shagi = [
      `Разность квадратов радиусов: R² − r² = ${fmt(R * R)} − ${fmt(r * r)} = ${fmt(R * R - r * r)}.`,
      `Площадь кольца: S = π · (R² − r²) ≈ ${fmt(S)} ${ed}.`,
      `Сумма длин двух границ: P = 2 · π · (R + r) ≈ ${fmt(P)} ${lin}.`,
    ];
  } else if (vid === 'trap') {
    const [a, b, h] = vals;
    S = ((a + b) / 2) * h;
    shagi = [
      `Средняя линия: (a + b) : 2 = (${fmt(a)} + ${fmt(b)}) : 2 = ${fmt((a + b) / 2)} ${lin}.`,
      `Площадь: S = ((a + b) : 2) · h = ${fmt((a + b) / 2)} · ${fmt(h)} = ${fmt(S)} ${ed}.`,
      'Для периметра равнобедренной или произвольной трапеции нужны боковые стороны.',
    ];
  } else if (vid === 'paral') {
    const [a, h, b] = vals;
    if (h > b + EPS) return { oshibka: `Высота h (${fmt(h)}) не может быть длиннее боковой стороны b (${fmt(b)}).` };
    S = a * h;
    P = 2 * (a + b);
    shagi = [
      `Площадь: S = a · h = ${fmt(a)} · ${fmt(h)} = ${fmt(S)} ${ed}.`,
      `Периметр: P = 2 · (a + b) = 2 · (${fmt(a)} + ${fmt(b)}) = ${fmt(P)} ${lin}.`,
    ];
  } else if (vid === 'romb') {
    const [d1, d2] = vals;
    const stor = Math.hypot(d1 / 2, d2 / 2);
    S = (d1 * d2) / 2;
    P = 4 * stor;
    exactP = isExact(stor, 6) && Math.abs(Math.round(stor * 1000) / 1000 - stor) < 1e-10;
    shagi = [
      `Площадь: S = (d₁ · d₂) : 2 = (${fmt(d1)} · ${fmt(d2)}) : 2 = ${fmt(S)} ${ed}.`,
      `Сторона ромба: √((${fmt(d1 / 2)})² + (${fmt(d2 / 2)})²) ${znak(stor, exactP)} ${fmt(stor)} ${lin}.`,
      `Периметр: P = 4 · ${fmt(stor)} ${znak(P, exactP)} ${fmt(P)} ${lin}.`,
    ];
  } else if (vid === 'mnog') {
    const [nRaw, a] = vals;
    const n = Math.round(nRaw);
    if (Math.abs(nRaw - n) > 1e-6 || n < 3 || n > 100) {
      return { oshibka: 'Число сторон n – целое число от 3 до 100.' };
    }
    const tg = Math.tan(Math.PI / n);
    S = (n * a * a) / (4 * tg);
    P = n * a;
    exactS = n === 4 ? isExact(S) : false;
    shagi = [
      `Периметр: P = n · a = ${n} · ${fmt(a)} = ${fmt(P)} ${lin}.`,
      `Площадь: S = (${n} · ${fmt(a)}²) : (4 · tg(${fmt(180 / n, 2)}°)) ${znak(S, exactS)} ${fmt(S)} ${ed}.`,
    ];
  } else if (vid === 'oval') {
    const [a, b] = vals;
    S = Math.PI * a * b;
    // Формула Рамануджана для периметра эллипса
    const hh = ((a - b) * (a - b)) / ((a + b) * (a + b));
    P = Math.PI * (a + b) * (1 + (3 * hh) / (10 + Math.sqrt(4 - 3 * hh)));
    exactS = false;
    exactP = false;
    shagi = [
      `Площадь: S = π · a · b ≈ 3,1416 · ${fmt(a)} · ${fmt(b)} ≈ ${fmt(S)} ${ed}.`,
      `Приблизительный периметр (формула Рамануджана): P ≈ ${fmt(P)} ${lin}.`,
    ];
  }

  return {
    vid,
    S,
    P,
    S_m2: vM2(S, edKey),
    exactS,
    exactP,
    ed,
    lin,
    shagi,
    svg: risunokFigury(vid, vals, lin),
  };
}

/** Расчёт комнаты: части-прямоугольники (+ добавить / - вычесть), проёмы, высота стен, запас и упаковки. */
export function schitatKomnatu(chasti, proemy, hRaw, zapasRaw, upakRaw) {
  if (!chasti || !chasti.length) return { oshibka: 'Добавьте хотя бы одну часть комнаты.' };
  const hP = parseChislo(hRaw);
  if (!hP.ok || hP.val <= 0) return { oshibka: `Высота потолков: ${hP.err || 'должна быть больше нуля.'}` };
  const zapasP = parseChislo(zapasRaw);
  if (!zapasP.ok || zapasP.val < 0 || zapasP.val > 100) {
    return { oshibka: 'Запас материала указывайте от 0 до 100 %.' };
  }
  const upakP = parseChislo(upakRaw);
  if (!upakP.ok || upakP.val <= 0) {
    return { oshibka: 'Площадь в одной упаковке должна быть больше нуля.' };
  }

  let pol = 0;
  let perimVnesh = 0;
  const parsedCh = [];
  const shagi = [];
  for (let i = 0; i < chasti.length; i++) {
    const c = chasti[i];
    const w = parseChislo(c.w);
    const l = parseChislo(c.l);
    if (!w.ok || w.val <= 0 || !l.ok || l.val <= 0) {
      return { oshibka: `Часть «${c.name || i + 1}»: длина и ширина должны быть больше нуля.` };
    }
    const s = w.val * l.val;
    const znakCh = c.tip === '-' ? -1 : 1;
    pol += znakCh * s;
    // Для основной прямоугольной части и выступов считаем приближённый периметр по внешнему контуру
    if (i === 0) {
      perimVnesh = 2 * (w.val + l.val);
    } else if (znakCh > 0) {
      perimVnesh += 2 * Math.min(w.val, l.val);
    } else {
      perimVnesh += 2 * Math.min(w.val, l.val);
    }
    parsedCh.push({ name: c.name || `Часть ${i + 1}`, tip: c.tip === '-' ? '-' : '+', w: w.val, l: l.val, s });
    shagi.push(`${znakCh > 0 ? '+' : '−'} ${c.name || `Часть ${i + 1}`}: ${fmt(w.val)} · ${fmt(l.val)} = ${fmt(s)} м².`);
  }

  if (pol <= 0) return { oshibka: 'Итоговая площадь пола получилась нулевой или отрицательной. Проверьте вычитаемые части.' };

  let ploshProemov = 0;
  let shirDverey = 0;
  const parsedPr = [];
  for (let i = 0; i < (proemy || []).length; i++) {
    const pr = proemy[i];
    const w = parseChislo(pr.w);
    const h = parseChislo(pr.h);
    const q = parseChislo(pr.qty ?? 1);
    if (!w.ok || w.val <= 0 || !h.ok || h.val <= 0 || !q.ok || q.val < 0) {
      return { oshibka: `Проём «${pr.name || i + 1}»: проверьте ширину, высоту и количество.` };
    }
    const qty = Math.round(q.val);
    const s = w.val * h.val * qty;
    ploshProemov += s;
    if (pr.dver) shirDverey += w.val * qty;
    parsedPr.push({ name: pr.name || `Проём ${i + 1}`, w: w.val, h: h.val, qty, dver: !!pr.dver, s });
  }

  const stenyBezProemov = perimVnesh * hP.val;
  const steny = Math.max(0, stenyBezProemov - ploshProemov);
  const plintus = Math.max(0, perimVnesh - shirDverey);
  const kZapas = 1 + zapasP.val / 100;
  const polSZapasom = pol * kZapas;
  const upakovok = Math.ceil(polSZapasom / upakP.val - 1e-12);
  const stenySZapasom = steny * kZapas;
  const upakovokSten = Math.ceil(stenySZapasom / upakP.val - 1e-12);

  shagi.push(`Пол (и потолок): S = ${fmt(pol)} м².`);
  shagi.push(`Периметр стен (оценка по частям): P ≈ ${fmt(perimVnesh)} м; плинтус (минус двери ${fmt(shirDverey)} м): ${fmt(plintus)} м.`);
  shagi.push(`Стены без проёмов: ${fmt(perimVnesh)} · ${fmt(hP.val)} = ${fmt(stenyBezProemov)} м².`);
  if (ploshProemov > 0) shagi.push(`Вычет окон и дверей: −${fmt(ploshProemov)} м², чистая площадь стен ${fmt(steny)} м².`);
  shagi.push(`На пол с запасом ${fmt(zapasP.val, 1)} %: ${fmt(polSZapasom)} м², это ${upakovok} ${forma(upakovok, 'упаковка', 'упаковки', 'упаковок')} по ${fmt(upakP.val)} м².`);

  const svg = risunokKomnaty(parsedCh);
  return {
    pol,
    potolok: pol,
    perimVnesh,
    stenyBezProemov,
    ploshProemov,
    steny,
    plintus,
    polSZapasom,
    upakovok,
    stenySZapasom,
    upakovokSten,
    chasti: parsedCh,
    proemy: parsedPr,
    shagi,
    svg,
  };
}

/** План комнаты: основная часть + примыкающие ниши/выступы и вычитаемые колонны. */
export function risunokKomnaty(chasti) {
  const W = 320;
  const H = 200;
  if (!chasti.length) return svgWrap(W, H, '', 'План комнаты');
  const main = chasti[0];
  const extrasPlus = chasti.slice(1).filter((c) => c.tip === '+');
  const extrasMinus = chasti.slice(1).filter((c) => c.tip === '-');

  const extraW = extrasPlus.reduce((acc, c) => acc + c.w, 0);
  const totalW = main.w + extraW;
  const maxH = Math.max(main.l, ...extrasPlus.map((c) => c.l), 0.1);
  const padX = 28;
  const padY = 28;
  const sc = Math.min((W - 2 * padX) / totalW, (H - 2 * padY - 12) / maxH);
  const ox = (W - totalW * sc) / 2;
  const oy = (H - maxH * sc) / 2 - 4;

  let inner = '';
  // Основная комната
  const mw = main.w * sc;
  const ml = main.l * sc;
  inner += `<rect x="${ox.toFixed(1)}" y="${oy.toFixed(1)}" width="${mw.toFixed(1)}" height="${ml.toFixed(1)}" fill="#fff3c9" stroke="#121212" stroke-width="2.2"/>`;
  inner += svgText(ox + mw / 2, oy + ml / 2 + 4, `${fmt(main.w, 2)} × ${fmt(main.l, 2)} м`, { size: 12 });
  inner += svgText(ox + mw / 2, oy + ml + 16, main.name, { size: 11, fill: '#444' });

  // Прибавляемые части справа
  let curX = ox + mw;
  extrasPlus.forEach((c) => {
    const cw = c.w * sc;
    const cl = c.l * sc;
    inner += `<rect x="${curX.toFixed(1)}" y="${oy.toFixed(1)}" width="${cw.toFixed(1)}" height="${cl.toFixed(1)}" fill="#dff3e4" stroke="#1d7a37" stroke-width="2"/>`;
    if (cw > 34) inner += svgText(curX + cw / 2, oy + cl / 2 + 4, `+${fmt(c.s, 2)}`, { size: 11, fill: '#165c29' });
    curX += cw;
  });

  // Вычитаемые части внутри основной комнаты (в углу, условно)
  let mx = ox + 6;
  extrasMinus.forEach((c) => {
    const cw = Math.max(18, Math.min(mw * 0.35, c.w * sc));
    const cl = Math.max(14, Math.min(ml * 0.35, c.l * sc));
    inner += `<rect x="${mx.toFixed(1)}" y="${(oy + 6).toFixed(1)}" width="${cw.toFixed(1)}" height="${cl.toFixed(1)}" fill="#fde4e9" stroke="#c4183c" stroke-width="1.8" stroke-dasharray="3,2"/>`;
    inner += svgText(mx + cw / 2, oy + 6 + cl / 2 + 3, '−', { size: 12, fill: '#b30062' });
    mx += cw + 4;
  });

  return svgWrap(W, H, inner, 'Схема плана комнаты');
}

/** Проверка пересечения двух отрезков AB и CD (кроме общих концов). */
function orient(a, b, c) {
  return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
}
function onSeg(a, b, p) {
  return (
    Math.min(a[0], b[0]) - EPS <= p[0] && p[0] <= Math.max(a[0], b[0]) + EPS &&
    Math.min(a[1], b[1]) - EPS <= p[1] && p[1] <= Math.max(a[1], b[1]) + EPS
  );
}
export function segsIntersect(a, b, c, d) {
  const o1 = orient(a, b, c);
  const o2 = orient(a, b, d);
  const o3 = orient(c, d, a);
  const o4 = orient(c, d, b);
  if (((o1 > EPS && o2 < -EPS) || (o1 < -EPS && o2 > EPS)) && ((o3 > EPS && o4 < -EPS) || (o3 < -EPS && o4 > EPS))) {
    return true;
  }
  if (Math.abs(o1) <= EPS && onSeg(a, b, c)) return true;
  if (Math.abs(o2) <= EPS && onSeg(a, b, d)) return true;
  if (Math.abs(o3) <= EPS && onSeg(c, d, a)) return true;
  if (Math.abs(o4) <= EPS && onSeg(c, d, b)) return true;
  return false;
}

export function estSamoperesechenie(pts) {
  const n = pts.length;
  if (n < 4) return false;
  for (let i = 0; i < n; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % n];
    for (let j = i + 2; j < n; j++) {
      if (i === 0 && j === n - 1) continue;
      const c = pts[j];
      const d = pts[(j + 1) % n];
      if (segsIntersect(a, b, c, d)) return true;
    }
  }
  return false;
}

/** Расчёт участка по координатам вершин (формула Гаусса / шнурования). */
export function schitatUchastok(tochki, edKey = 'm2') {
  if (!Array.isArray(tochki) || tochki.length < 3) {
    return { oshibka: 'Укажите минимум 3 вершины участка.' };
  }
  if (tochki.length > 12) {
    return { oshibka: 'Можно указать не больше 12 вершин.' };
  }
  const pts = [];
  for (let i = 0; i < tochki.length; i++) {
    const px = parseChislo(tochki[i][0]);
    const py = parseChislo(tochki[i][1]);
    if (!px.ok || !py.ok) return { oshibka: `Вершина ${i + 1}: введите координаты x и y числами.` };
    pts.push([px.val, py.val]);
  }
  let sum = 0;
  let P = 0;
  const storony = [];
  for (let i = 0; i < pts.length; i++) {
    const p1 = pts[i];
    const p2 = pts[(i + 1) % pts.length];
    sum += p1[0] * p2[1] - p2[0] * p1[1];
    const len = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    storony.push(len);
    P += len;
  }
  const S = Math.abs(sum) / 2;
  const selfIntersect = estSamoperesechenie(pts);
  const lin = linShort(edKey);
  const ed = edShort(edKey);
  const shagi = [
    `Сумма произведений xᵢ·yᵢ₊₁ − xᵢ₊₁·yᵢ = ${fmt(sum, 4)}.`,
    `Площадь по формуле координат (Гаусса): S = |${fmt(sum, 4)}| : 2 ${znak(S)} ${fmt(S)} ${ed}.`,
    `Периметр участка: P ${znak(P)} ${fmt(P)} ${lin}.`,
  ];
  if (selfIntersect) {
    shagi.push('Внимание: границы участка пересекают сами себя. Формула координат вычитает петлю – расставьте вершины по порядку вдоль забора.');
  }

  return { S, P, storony, selfIntersect, pts, ed, lin, shagi, svg: risunokUchastka(pts, selfIntersect) };
}

export function risunokUchastka(pts, selfIntersect = false) {
  const W = 320;
  const H = 220;
  const pad = 28;
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const dx = Math.max(EPS, maxX - minX);
  const dy = Math.max(EPS, maxY - minY);
  const sc = Math.min((W - 2 * pad) / dx, (H - 2 * pad) / dy);
  const ox = (W - dx * sc) / 2 - minX * sc;
  const oy = (H + dy * sc) / 2 + minY * sc;
  const map = (p) => [ox + p[0] * sc, oy - p[1] * sc];

  const poly = pts.map((p) => map(p).map((v) => v.toFixed(1)).join(',')).join(' ');
  const stroke = selfIntersect ? '#c4183c' : '#121212';
  const fill = selfIntersect ? '#fde4e9' : '#dff3e4';
  let inner = `<polygon points="${poly}" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>`;
  pts.forEach((p, i) => {
    const [x, y] = map(p);
    inner += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="#b30062"/>`;
    inner += svgText(x, y - 8, String(i + 1), { size: 11, fill: '#b30062' });
  });
  return svgWrap(W, H, inner, 'План участка по координатам вершин');
}

/** Четырёхугольник по четырём сторонам a, b, c, d и диагонали e (между AB и CD, соединяющей вершины A и C). */
export function schitatChetyreh(aRaw, bRaw, cRaw, dRaw, diagRaw, edKey = 'm2') {
  const arr = [aRaw, bRaw, cRaw, dRaw, diagRaw].map((x) => parseChislo(x));
  const names = ['Сторона a', 'Сторона b', 'Сторона c', 'Сторона d', 'Диагональ e'];
  for (let i = 0; i < 5; i++) {
    if (!arr[i].ok || arr[i].val <= 0) return { oshibka: `${names[i]}: ${arr[i].err || 'должна быть больше нуля.'}` };
  }
  const [a, b, c, d, e] = arr.map((x) => x.val);
  if (a + b <= e || a + e <= b || b + e <= a) {
    return { oshibka: 'Первый треугольник (a, b, диагональ e) невозможен: сумма двух сторон не больше третьей.' };
  }
  if (c + d <= e || c + e <= d || d + e <= c) {
    return { oshibka: 'Второй треугольник (c, d, диагональ e) невозможен: сумма двух сторон не больше третьей.' };
  }
  const p1 = (a + b + e) / 2;
  const p2 = (c + d + e) / 2;
  const S1 = Math.sqrt(Math.max(0, p1 * (p1 - a) * (p1 - b) * (p1 - e)));
  const S2 = Math.sqrt(Math.max(0, p2 * (p2 - c) * (p2 - d) * (p2 - e)));
  const S = S1 + S2;
  const P = a + b + c + d;
  const ed = edShort(edKey);
  const lin = linShort(edKey);
  const shagi = [
    `Треугольник 1 (a = ${fmt(a)}, b = ${fmt(b)}, e = ${fmt(e)}): p₁ = ${fmt(p1)}, S₁ ${znak(S1)} ${fmt(S1)} ${ed}.`,
    `Треугольник 2 (c = ${fmt(c)}, d = ${fmt(d)}, e = ${fmt(e)}): p₂ = ${fmt(p2)}, S₂ ${znak(S2)} ${fmt(S2)} ${ed}.`,
    `Общая площадь: S = S₁ + S₂ ${znak(S)} ${fmt(S)} ${ed}; периметр P = ${fmt(P)} ${lin}.`,
    'Одни только четыре стороны не задают площадь: без диагонали фигуру можно перекосить, как шарнирную рамку.',
  ];
  return { S, S1, S2, P, ed, lin, shagi };
}

/** Перевод единиц площади. */
export function perevestiPloshchad(raw, izKey, vKey) {
  const p = parseChislo(raw);
  if (!p.ok) return { oshibka: p.err };
  if (p.val < 0) return { oshibka: 'Площадь не бывает отрицательной.' };
  const iz = ED_MAP[izKey];
  const v = ED_MAP[vKey];
  if (!iz || !v) return { oshibka: 'Выберите единицы измерения.' };
  const m2 = p.val * iz.k;
  const res = m2 / v.k;
  const vse = EDINICY.map((e) => ({ id: e.id, name: e.name, short: edShort(e.id, m2 / e.k), val: m2 / e.k }));
  const shagi = [
    `${fmt(p.val)} ${edShort(izKey, p.val)} = ${fmt(m2, 6)} м².`,
    `${fmt(m2, 6)} м² = ${fmt(res, 6)} ${edShort(vKey, res)}.`,
  ];
  return { val: res, m2, iz, v, vse, shagi };
}
