// Векторные чертежи к заданиям 7–8 классов: только path, линии и text (без ellipse).
// Координаты в миллиметрах, совпадают на экране (vSvg) и на листе PDF (list-pdf.js).
import { shirina } from './shirina.js';

const INK = '#222222';
const MUTED = '#555555';
const ACC = '#b30062';
const KEGL = 4.6;
const n2 = (v) => Math.round(v * 1000) / 1000;
const lin = (x1, y1, x2, y2, lw = 0.4, c = INK, k = '') => ({
  d: `M${n2(x1)} ${n2(y1)}L${n2(x2)} ${n2(y2)}`, m: [0, 0, 1], stroke: c, lw, ...(k ? { k } : {}),
});
const poly = (pts, { fill = 'none', lw = 0.45, c = INK, k = '' } = {}) => ({
  d: `M${pts.map(([x, y]) => `${n2(x)} ${n2(y)}`).join('L')}Z`, m: [0, 0, 1], stroke: c, lw, fill, ...(k ? { k } : {}),
});
const slovo = (t, x, y, c = INK, s = KEGL, k = '') => ({
  t: String(t), x: n2(x), y: n2(y), size: s, c, sleva: true, ...(k ? { k } : {}),
});
const poCentru = (t, x, y, c = INK, s = KEGL, k = '') => slovo(t, x - shirina(String(t), s) / 2, y, c, s, k);
function okr(cx, cy, r, { fill = 'none', lw = 0.4, c = INK, k = '' } = {}) {
  const pts = Array.from({ length: 72 }, (_, i) => `${n2(cx + r * Math.cos((i * Math.PI) / 36))} ${n2(cy + r * Math.sin((i * Math.PI) / 36))}`);
  return { d: `M${pts.join('L')}Z`, m: [0, 0, 1], stroke: c, lw, fill, ...(k ? { k } : {}) };
}
const tochka = (x, y, k = '') => ({ ...okr(x, y, 0.75, { fill: INK, lw: 0.2 }), ...(k ? { k } : {}) });
function duga(cx, cy, r, a1, a2, c = INK, lw = 0.28) {
  const pts = Array.from({ length: 24 }, (_, i) => {
    const g = a1 + ((a2 - a1) * i) / 23;
    return `${n2(cx + r * Math.cos((g * Math.PI) / 180))} ${n2(cy - r * Math.sin((g * Math.PI) / 180))}`;
  });
  return { d: `M${pts.join('L')}`, m: [0, 0, 1], stroke: c, lw, fill: 'none' };
}

/** Смежные углы: известна величина a°, найти смежный. */
function smezhnye({ a }) {
  const cx = 32; const cy = 24; const R = 21;
  const g = Math.max(30, Math.min(150, a));
  const rad = (g * Math.PI) / 180;
  const px = cx + R * Math.cos(rad);
  const py = cy - R * Math.sin(rad);
  const m1 = (g / 2) * (Math.PI / 180);
  const m2 = ((g + 180) / 2) * (Math.PI / 180);
  const els = [
    lin(4, cy, 60, cy, 0.45, INK, 'pryamaya'),
    lin(cx, cy, px, py, 0.45, INK, 'luch'),
    tochka(cx, cy, 'vershina'),
    duga(cx, cy, 6.5, 0, g, ACC, 0.3),
    duga(cx, cy, 8.5, g, 180, MUTED, 0.3),
    poCentru(`${a}°`, cx + 13.5 * Math.cos(m1), cy - 13.5 * Math.sin(m1) + 1.5, INK, 4.2, 'izvestno'),
    poCentru('?', cx + 13.5 * Math.cos(m2), cy - 13.5 * Math.sin(m2) + 1.5, ACC, 4.4, 'iskomoe'),
  ];
  return { w: 64, h: 27, els };
}

const rad = (g) => (g * Math.PI) / 180;
/** Подпись угла на биссектрисе: вершина, направление биссектрисы (градусы против часовой), расстояние. */
const uAngle = (t, [x, y], g, d, c = INK) => poCentru(t, x + d * Math.cos(rad(g)), y - d * Math.sin(rad(g)) + 1.4, t === '?' ? ACC : c, 4.0);

/** Равнобедренный треугольник ABC (AB = BC) на основании AC; beta – угол при основании. */
function ravnobed({ beta = 55, podA = '', podB = '', bok = '', osn = '' }) {
  const tg = Math.tan(rad(beta));
  const w = Math.min(19, Math.max(6.5, 17 / tg));
  const h = w * tg;
  const cx = 32; const y0 = 8.5 + h;
  const A = [cx - w, y0]; const C = [cx + w, y0]; const B = [cx, 8.5];
  const mid = (P, Q) => [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2];
  const shtrih = (P, Q) => {
    const [mx, my] = mid(P, Q);
    const dl = Math.hypot(Q[0] - P[0], Q[1] - P[1]);
    const nx = (-(Q[1] - P[1]) / dl) * 1.6; const ny = ((Q[0] - P[0]) / dl) * 1.6;
    return lin(mx - nx, my - ny, mx + nx, my + ny, 0.35, ACC);
  };
  const els = [
    poly([A, B, C], { lw: 0.45, k: 'treug' }),
    shtrih(A, B), shtrih(B, C),
    slovo('A', A[0] - 4.2, y0 + 1, INK, 4.2),
    slovo('B', B[0] - 6, B[1] + 0.5, INK, 4.2),
    slovo('C', C[0] + 1.4, y0 + 1, INK, 4.2),
  ];
  const d = Math.min(12, Math.max(8, 3 / Math.sin(rad(beta / 2))));
  if (podA) els.push(uAngle(podA, A, beta / 2, d));
  if (podB) {
    els.push(duga(B[0], B[1], 3.6, 180 + beta, 360 - beta, ACC, 0.3));
    els.push(poCentru(podB, cx + 2, 5, podB === '?' ? ACC : INK, 4.0));
  }
  if (bok) { const [mx, my] = mid(A, B); els.push(slovo(bok, mx - 3 - shirina(bok, 4), my - 0.5, INK, 4.0)); }
  if (osn) els.push(poCentru(osn, cx, y0 + 5, INK, 4.0));
  return { w: 56, h: Math.ceil(y0 + 6), els };
}

/** Прямоугольный треугольник ABC (∠C = 90°): катет CA внизу, CB слева; alpha – угол A. */
function pryamoug({ alpha = 35, a = '', b = '', c = '', ugolA = '', ugolB = '' }) {
  const tg = Math.tan(rad(alpha));
  const dl = Math.min(36, 20 / tg);
  const vys = dl * tg;
  const x0 = 11; const y0 = 6 + vys;
  const C = [x0, y0]; const A = [x0 + dl, y0]; const B = [x0, 6];
  const k = Math.min(3, dl / 4, vys / 4);
  const els = [
    poly([C, A, B], { lw: 0.45, k: 'treug' }),
    lin(x0, y0 - k, x0 + k, y0 - k, 0.3, INK),
    lin(x0 + k, y0 - k, x0 + k, y0, 0.3, INK),
    duga(A[0], A[1], 4.5, 180 - alpha, 180, ACC, 0.3),
    slovo('C', x0 - 4, y0 + 2, INK, 4.2),
    slovo('A', A[0] + 1.4, y0 + 1, INK, 4.2),
    slovo('B', x0 - 4, 6, INK, 4.2),
  ];
  const cvet = (t) => (t === '?' ? ACC : INK);
  if (a) els.push(slovo(a, x0 - 2 - shirina(a, 4), (6 + y0) / 2 + 1.4, cvet(a), 4.0));
  if (b) els.push(poCentru(b, x0 + dl / 2, y0 + 5, cvet(b), 4.0));
  if (c) els.push(slovo(c, x0 + dl / 2 + 1.5, (6 + y0) / 2 - 1, cvet(c), 4.0));
  // у крутых треугольников внутри тесно – подписи выносим наружу
  if (ugolA && alpha > 45) els.push(slovo(ugolA, A[0] + 0.8, y0 - 4.5, cvet(ugolA), 4.0));
  else if (ugolA) els.push(uAngle(ugolA, A, 180 - alpha / 2, Math.min(13, Math.max(9, 3 / Math.sin(rad(alpha / 2))))));
  if (ugolB) {
    els.push(duga(B[0], B[1], 4, 270, 360 - alpha, ACC, 0.3));
    els.push(slovo(ugolB, x0 + 4.5, 8.5, cvet(ugolB), 4.2));
  }
  return { w: Math.ceil(Math.max(x0 + dl + (ugolA && alpha > 45 ? 10 : 6), x0 + dl / 2 + 14)), h: Math.ceil(y0 + 6.5), els };
}

/** Параллельные прямые и секущая: a – угол под верхней прямой справа от секущей, искомый – односторонний с ним. */
function parallel({ a }) {
  const y1 = 8; const y2 = 26;
  const dx = (y2 - y1) / Math.tan(rad(a));
  const P = [31 - dx / 2, y1]; const Q = [31 + dx / 2, y2];
  const k = 0.45;
  const els = [
    lin(4, y1, 58, y1, 0.45, INK, 'a'),
    lin(4, y2, 58, y2, 0.45, INK, 'b'),
    lin(P[0] - dx * k, y1 - (y2 - y1) * k, Q[0] + dx * k, y2 + (y2 - y1) * k, 0.42, INK, 'sek'),
    duga(P[0], P[1], 3.6, -a, 0, ACC, 0.3),
    duga(Q[0], Q[1], 3.6, 0, 180 - a, ACC, 0.3),
    uAngle(`${a}°`, P, -a / 2, Math.min(11, Math.max(7.5, 3 / Math.sin(rad(a / 2))))),
    uAngle('?', Q, (180 - a) / 2, 8),
  ];
  return { w: 62, h: 34, els };
}

/** Параллелограмм ABCD на нижней стороне AD; alpha – угол A, la и lb – стороны, lh – высота (в единицах задачи). */
function parall({ a = '', b = '', h = '', ugol = '', ugolB = '', alpha = 65, la = 9, lb = 5.5, lh = 0 }) {
  const cs = Math.cos(rad(alpha)); const sn = Math.sin(rad(alpha));
  const bokov = lh ? lh / sn : lb;
  const k = Math.min(40 / (la + bokov * Math.abs(cs)), 18 / (bokov * sn));
  const L = la * k; const sx = bokov * k * cs; const H = bokov * k * sn;
  const x0 = 10 + Math.max(0, -sx); const y0 = 8 + H;
  const A = [x0, y0]; const D = [x0 + L, y0]; const B = [x0 + sx, 8]; const C = [x0 + L + sx, 8];
  const els = [
    poly([A, B, C, D], { lw: 0.45, k: 'parall' }),
    slovo('A', A[0] - 4, y0 + 2, INK, 4.1),
    slovo('B', B[0] - 3.5, 6.6, INK, 4.1),
    slovo('C', C[0] + 1, 6.6, INK, 4.1),
    slovo('D', D[0] + 1, y0 + 2, INK, 4.1),
  ];
  if (h) {
    els.push(lin(B[0], 8, B[0], y0, 0.3, ACC, 'vysota'));
    els.push(lin(B[0], y0 - 2.2, B[0] + 2.2, y0 - 2.2, 0.25, ACC));
    els.push(lin(B[0] + 2.2, y0 - 2.2, B[0] + 2.2, y0, 0.25, ACC));
    els.push(slovo(h, B[0] + 1.4, 8 + H / 2 + 1, INK, 4.0));
  }
  if (a) els.push(poCentru(a, x0 + L / 2, y0 + 5, INK, 4.0));
  if (b) els.push(slovo(b, (A[0] + B[0]) / 2 - 2.2 - shirina(b, 4), (y0 + 8) / 2 + 1, INK, 4.0));
  if (ugol) {
    els.push(duga(A[0], A[1], 3.4, 0, alpha, ACC, 0.3));
    els.push(uAngle(ugol, A, alpha / 2, Math.min(12, Math.max(7.5, 3 / Math.sin(rad(alpha / 2))))));
  }
  if (ugolB) {
    els.push(duga(B[0], B[1], 3.4, 180 + alpha, 360, ACC, 0.3));
    els.push(uAngle(ugolB, B, 270 + alpha / 2, 6.5));
  }
  return { w: Math.ceil(Math.max(C[0], D[0]) + 6), h: Math.ceil(y0 + 6.5), els };
}

/** Трапеция ABCD: b – верхнее основание BC, a – нижнее AD, h – высота. */
function trapeciya({ b = '', a = '', h = '' }) {
  const niz = 44;
  const verh = Math.max(12, (niz * Number(b)) / Number(a));
  const x0 = 6; const y0 = 26; const sx = (niz - verh) * 0.55;
  const A = [x0, y0]; const D = [x0 + niz, y0]; const B = [x0 + sx, 8]; const C = [x0 + sx + verh, 8];
  const els = [
    poly([A, B, C, D], { lw: 0.45, k: 'trap' }),
    slovo('A', A[0] - 4, y0 + 2, INK, 4.0),
    slovo('B', B[0] - 3.8, 7, INK, 4.0),
    slovo('C', C[0] + 1, 7, INK, 4.0),
    slovo('D', D[0] + 1, y0 + 2, INK, 4.0),
  ];
  if (h) {
    els.push(lin(B[0], 8, B[0], y0, 0.3, ACC, 'vysota'));
    els.push(lin(B[0], y0 - 2.2, B[0] + 2.2, y0 - 2.2, 0.25, ACC));
    els.push(lin(B[0] + 2.2, y0 - 2.2, B[0] + 2.2, y0, 0.25, ACC));
    els.push(slovo(h, B[0] + 1.4, 18.5, INK, 4.0));
  }
  if (b) els.push(poCentru(b, B[0] + verh / 2, 6, INK, 4.0));
  if (a) els.push(poCentru(a, x0 + niz / 2, y0 + 5, INK, 4.0));
  return { w: 56, h: 33, els };
}

/** Вписанный и центральный угол в окружности; дуга AB снизу, равна central. */
function vpisannyy({ central }) {
  const cx = 20; const cy = 18; const R = 13.5;
  const pt = (g) => [cx + R * Math.cos(rad(g)), cy - R * Math.sin(rad(g))];
  const A = pt(270 - central / 2); const B = pt(270 + central / 2); const C = pt(90);
  const els = [
    okr(cx, cy, R, { lw: 0.42, k: 'okr' }),
    tochka(cx, cy, 'centr'),
    lin(cx, cy, A[0], A[1], 0.3, MUTED),
    lin(cx, cy, B[0], B[1], 0.3, MUTED),
    lin(C[0], C[1], A[0], A[1], 0.42, ACC),
    lin(C[0], C[1], B[0], B[1], 0.42, ACC),
    duga(cx, cy, 2.8, 270 - central / 2, 270 + central / 2, INK, 0.3),
    slovo('O', cx + 1.6, cy - 0.6, INK, 3.8),
    slovo('A', A[0] - 3.8, A[1] + 3, INK, 3.8),
    slovo('B', B[0] + 1.2, B[1] + 3, INK, 3.8),
    slovo('C', C[0] - 1.3, C[1] - 1.2, INK, 3.8),
    poCentru(`${central}°`, cx, cy + 8, INK, 3.6),
  ];
  return { w: 40, h: 36, els };
}

const VIDY = { smezhnye, ravnobed, pryamoug, parallel, parall, trapeciya, vpisannyy };
export const risunok = (ris) => VIDY[ris.vid](ris);
export const sdvinut = (els, dx, dy) => els.map((e) => (e.d ? { ...e, m: [dx, dy, 1] } : { ...e, x: n2(e.x + dx), y: n2(e.y + dy) }));
