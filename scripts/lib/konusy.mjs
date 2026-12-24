// Рисунки на конусе. Рисуем прямо на развёртке: вершина в точке (0, 0), середина сектора смотрит вниз, размеры в миллиметрах.
// Тот же рисунок ложится и на лист, и на готовый конус.
import { listy, sobrat, svgLista } from '../../site/js/engine/razvertki.js';
import { sheet } from './listy.mjs';
import { telo } from './razvertki-listy.mjs';

const { PI, sin, cos, atan2, hypot, min, max, floor, sqrt } = Math;
const [CH, SP] = ['#222222', '#ffffff'];

/* ---------- Чем рисуем. p и l — многоугольник и линия в миллиметрах, pp и pl — то же в паре «угол от середины, расстояние от вершины» ---------- */
const st = (p, fill, lw = 0.5, stroke = CH) => ({ p, fill, lw, stroke });
const na = (x, y, r, a) => [x + r * cos(a), y + r * sin(a)];
export const el = (x, y, rx, ry, fill, lw, ug = 0) => st(Array.from({ length: 40 }, (_, i) => { const a = (PI * i) / 20; const [u, v] = [rx * cos(a), ry * sin(a)]; return [x + u * cos(ug) - v * sin(ug), y + u * sin(ug) + v * cos(ug)]; }), fill, lw);
export const kr = (x, y, r, fill, lw) => el(x, y, r, r, fill, lw);
export const mn = (p, fill, lw) => st(p, fill, lw);
/** Плавный замкнутый контур через точки. */
export const gl = (t, fill, lw) => st(t.flatMap((p1, i) => {
  const [p0, p2, p3] = [-1, 1, 2].map((k) => t[(i + k + t.length) % t.length]);
  return Array.from({ length: 8 }, (_, j) => { const s = j / 8; return [0, 1].map((k) => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * s + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * s * s + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * s ** 3)); });
}), fill, lw);
/** То же, но дана только правая половина сверху вниз: левая отражается сама. */
export const simm = (t, fill, lw) => gl([...t, ...t.filter(([x]) => x > 0.01).reverse().map(([x, y]) => [-x, y])], fill, lw);
export const lin = (l, lw = 0.7, stroke = CH) => ({ l, lw, stroke });
export const duga = (x, y, r, a, b, lw, stroke) => lin(Array.from({ length: 17 }, (_, i) => na(x, y, r, a + ((b - a) * i) / 16)), lw, stroke);
const KRUGOM = Array.from({ length: 401 }, (_, i) => -PI + (PI * i) / 200);
/** Пояс вокруг всего конуса между расстояниями r1 и r2; verh и niz(угол) отодвигают края. */
export const poyas = (r1, r2, fill, { verh = () => 0, niz = () => 0, lw = 0.5 } = {}) => ({ pp: [...KRUGOM.map((a) => [a, r1 + verh(a)]), ...KRUGOM.map((a) => [a, r2 + niz(a)]).reverse()], fill, lw, stroke: CH });
export const vokrug = (r, lw = 0.7, stroke = CH) => ({ pl: KRUGOM.map((a) => [a, r]), lw, stroke });
export const zvezda = (x, y, r, fill, a0 = -PI / 2, k = 0.45, n = 5) => st(Array.from({ length: 2 * n }, (_, i) => na(x, y, i % 2 ? r * k : r, a0 + (PI * i) / n)), fill, 0.4);
const kazhduyu = (l, m) => l.map((q) => (q.p ? { ...q, p: q.p.map(m) } : { ...q, l: q.l.map(m) }));
/** Рисунок с началом в (0, 0) поставить на расстояние r от вершины под углом a от середины: его низ смотрит к краю. */
export const post = (r, a, l) => kazhduyu(l, ([x, y]) => [x * cos(a) - (y + r) * sin(a), x * sin(a) + (y + r) * cos(a)]);
export const zerk = (l) => [...l, ...kazhduyu(l, ([x, y]) => [-x, y])];

/* ---------- Подрезать по сектору и разложить по полоскам готового конуса ---------- */
const pol = ([x, y]) => { const a = atan2(y, x) - PI / 2; return [a < -PI ? a + 2 * PI : a, hypot(x, y)]; };
const dek = ([a, r]) => [r * cos(a + PI / 2), r * sin(a + PI / 2)];
const gusto = (p, zam) => p.flatMap((a, i) => { const b = p[(i + 1) % p.length]; if (!zam && i === p.length - 1) return [a]; const n = max(1, Math.ceil(hypot(b[0] - a[0], b[1] - a[1]) / 2)); return Array.from({ length: n }, (_, j) => [a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n]); });
/** Оставить часть многоугольника, где znak·(точка[os] − gran) ≥ 0. */
const srez = (p, os, gran, znak) => p.flatMap((a, i) => {
  const b = p[(i + 1) % p.length];
  const [u, v] = [a, b].map((q) => znak * (q[os] - gran));
  return [...(u >= 0 ? [a] : []), ...(u * v < 0 ? [a.map((q, k) => q + ((b[k] - q) * u) / (u - v))] : [])];
});
const srezLin = (l, os, gran, znak) => {
  const out = [];
  let tek = [];
  l.forEach((a, i) => {
    const vn = znak * (a[os] - gran) >= 0;
    if (i) {
      const b = l[i - 1];
      const [u, v] = [b, a].map((q) => znak * (q[os] - gran));
      if (u * v < 0) tek.push(b.map((q, k) => q + ((a[k] - q) * u) / (u - v)));
      if (!vn && tek.length) { out.push(tek); tek = []; }
    }
    if (vn) tek.push(a);
  });
  out.push(tek);
  return out.filter((q) => q.length > 1);
};
/** Кусок рисунка между углами a0 и a1: заливка и линии, всё в паре «угол, расстояние». */
const kusok = ({ P, zam, q }, a0, a1, R) => {
  const grani = [[0, a0, 1], [0, a1, -1], [1, R, -1]];
  return { q, zalivka: zam ? grani.reduce((s, g) => (s.length ? srez(s, ...g) : s), P) : [], linii: q.lw ? grani.reduce((s, g) => s.flatMap((l) => srezLin(l, ...g)), [zam ? [...P, P[0]] : P]) : [] };
};

/** Развёртка без дна и рисунок в паре «угол, расстояние», повторённый через шов. */
function raskladka({ d, h, k = 1, risunok }, chb) {
  const net = sobrat('konus', { d, h }, { dno: false });
  const { l: R, ugol } = net.krug;
  const fi = (ugol * PI) / 180;
  // Рисунок задан для фигуры поменьше, k — во сколько раз печатаем крупнее
  const krupno = ([a, r]) => [a, r * k];
  const kopii = risunok({ R: R / k, fi }).filter((q) => !(chb && q.stroke === SP)).flatMap((q) => {
    if (q.pp || q.pl) return [{ P: (q.pp ?? q.pl).map(krupno), zam: Boolean(q.pp), q }];
    const P = gusto(q.p ?? q.l, Boolean(q.p)).map(pol).map(krupno);
    return [-fi, 0, fi].map((s) => ({ P: P.map(([a, r]) => [a + s, r]), zam: Boolean(q.p), q }));
  });
  return { net, R, fi, kopii };
}
// В раскраске остаются чёрные линии и чёрные точки глаз, белые блики внутри цвета не нужны
const krasit = (chb, q) => (chb && q.fill !== CH ? '#ffffff' : q.fill);
const liniya = (chb, q, lw) => (chb ? { stroke: CH, lw: Math.min(lw, 0.8) } : { stroke: q.stroke, lw });
/** Рисунок для листа: сектор от a0 до a1, повёрнутый серединой вниз. */
function naListe({ R, kopii }, a0, a1, chb) {
  const m = ([a, r]) => dek([a - (a0 + a1) / 2, r]);
  // После обрезки по краю сектора остаются длинные прямые: ведём их по дуге
  const poDuge = (l) => l.flatMap((p, i) => { const b = l[(i + 1) % l.length]; const n = max(1, Math.ceil(Math.abs(b[0] - p[0]) / 0.03)); return Array.from({ length: n }, (_, j) => [0, 1].map((c) => p[c] + ((b[c] - p[c]) * j) / n)); });
  return kopii.flatMap((k) => { const { q, zalivka, linii } = kusok(k, a0, a1, R); return [...(zalivka.length > 2 ? [{ p: poDuge(zalivka).map(m), fill: krasit(chb, q) }] : []), ...linii.map((l) => ({ l: l.map(m), ...liniya(chb, q, q.lw) }))]; });
}
/** Рисунок для готового конуса: номер полоски → что на ней. */
function naFigure({ net, R, fi, kopii }, chb) {
  const polosy = net.G.slice(0, net.gladko).map(({ p }, i) => {
    const dl = p.map((a, j) => hypot(a[0] - p[(j + 1) % 3][0], a[1] - p[(j + 1) % 3][1]));
    const j = dl.indexOf(min(...dl)); // короткая сторона лежит на краю конуса
    return { i, a: p[j], b: p[(j + 1) % 3], v: p[(j + 2) % 3] };
  });
  const { v } = polosy[0];
  const ug = (q) => atan2(q[1] - v[1], q[0] - v[0]);
  const sr = polosy[(polosy.length - 1) / 2];
  // Средняя полоска стоит ровно посередине рисунка
  const nachalo = ug([(sr.a[0] + sr.b[0]) / 2, (sr.a[1] + sr.b[1]) / 2]);
  const ot = (q) => { let u = ug(q) - nachalo; while (u > PI) u -= 2 * PI; while (u < -PI) u += 2 * PI; return u; };
  const shag = fi / polosy.length;
  const out = {};
  for (const s of polosy) {
    const [A, B] = [s.a, s.b].sort((x, y) => ot(x) - ot(y));
    const a0 = (floor((ot(A) + ot(B)) / 2 / shag + 0.5) - 0.5) * shag;
    const m = ([u, r]) => [0, 1].map((n) => s.v[n] + (r / R) * (A[n] + ((B[n] - A[n]) * (u - a0)) / shag - s.v[n]));
    out[s.i] = kopii.flatMap((k) => { const { q, zalivka, linii } = kusok(k, a0, a0 + shag, R); return [...(zalivka.length > 2 ? [{ p: zalivka.map(m), fill: krasit(chb, q) }] : []), ...linii.map((l) => ({ l: l.map(m), ...liniya(chb, q, q.lw * 1.25) }))]; });
  }
  return out;
}

let nomer = 500;
const list = (net, risunki, cvet, podpis) => listy(net.chert, { cvet, risunki, sRazmerami: false, podpis }).map((l) => sheet({ w: l.W, h: l.H }, svgLista(l, nomer++), false));
/** Половинка конуса: та же длина до вершины, угол вдвое меньше. */
export const polovinka = (d, h) => sobrat('konus', { d: d / 2, h: sqrt((d / 2) ** 2 + h * h - (d / 4) ** 2) }, { dno: false });
/** Листы конуса с рисунком. polovinki — перед и зад на разных листах, для больших колпаков. */
export function listKonusa(k, chb) {
  const r = raskladka(k, chb);
  const cvet = chb ? '' : k.cvet;
  const { fi, R } = r;
  // Кружочки для резинки, по бокам передней половины
  const dyrki = [-1, 1].flatMap((z) => { const a = z * (fi / 4 - 8 / R); return [{ p: Array.from({ length: 24 }, (_, i) => { const u = (PI * i) / 12; const [x, y] = dek([a, R - 13]); return [x + 2 * cos(u), y + 2 * sin(u)]; }), fill: '#ffffff' }].flatMap((q) => [q, { l: [...q.p, q.p[0]], stroke: CH, lw: 0.4 }]); });
  if (!k.polovinki) return list(r.net, naListe(r, -fi / 2, fi / 2, chb), cvet, k.podpis);
  return [['перед', 0], ['зад', fi / 2]].flatMap(([imya, c]) => list(polovinka(k.d, k.h), [...naListe(r, c - fi / 4, c + fi / 4, chb), ...(c ? [] : dyrki)], cvet, `${k.podpis}, ${imya}`));
}
/** Готовый конус в прямоугольнике x, y, w, h. */
export const naStole = (k, x, y, w, h, { chb, ...o } = {}) => {
  const r = raskladka(k, chb);
  return telo(r.net, x, y, w, h, { yaw: 0, pitch: 10, cvet: chb ? '#ffffff' : k.cvet, risunki: naFigure(r, chb), ...o });
};
export const kartKonusa = (k, chb) => `<rect width="100" height="100" fill="${chb ? '#f6f5f1' : (k.fon ?? '#eef4f8')}"/>${k.vniz ? '' : '<ellipse cx="54" cy="92" rx="34" ry="5" fill="#0000001c"/>'}<g${k.vniz ? ' transform="rotate(180 50 50)"' : ''}>${naStole(k, 5, 3, 90, 93, { chb })}</g>`;

/* ---------- Кто бывает из конуса ---------- */
const glaz = (x, y, r = 2.8) => [kr(x, y, r, CH, 0.3), kr(x - r * 0.3, y - r * 0.35, r * 0.34, SP, 0)];
const shchyoki = (x, y) => zerk([el(x, y, 3.6, 2.3, '#ffb0c4', 0)]);
const volny = (n, h, f = 0) => (a) => h * Math.abs(sin((a * n) / 2 + f));
const zub = (n, h) => (a) => { const u = (((a * n) / (2 * PI)) % 1 + 1) % 1; return h * (1 - 2 * Math.abs(u - 0.5)); };
/** Ряды одинаковых рисунков вокруг конуса: [[расстояние, сколько], …], через ряд со сдвигом на полшага. */
const ryady = (l, fi, chto) => l.flatMap(([r, n], j) => Array.from({ length: n }, (_, i) => post(r, (fi * (i + (j % 2 ? 0.5 : 0) - floor(n / 2))) / n, chto(i, j))).flat());
/** Мелочь россыпью: места не повторяются рядами. */
const rossyp = (n, r0, r1, fi, chto) => Array.from({ length: n }, (_, i) => post(r0 + (r1 - r0) * sqrt((i * 0.7549 + 0.3) % 1), fi * (((i * 0.5698) % 1) - 0.5), chto(i))).flat();
const D = { d: 100, h: 160, k: 4 / 3 };
/** Имя, размеры, цвет основы, рисунок. Высоты считаются от вершины: край у этих фигур в 126 мм. */
export const FIGURKI = {
  pingvin: { ...D, imya: 'Пингвин', cvet: '#48607f', fon: '#e3f1fa', risunok: ({ R }) => [
    simm([[0, 47], [9, 41], [18, 48], [17, 62], [24, 84], [28, 106], [22, 128], [0, 134]], SP),
    ...zerk(glaz(8.5, 54)), ...shchyoki(14, 62), simm([[0, 59], [5.5, 61], [0, 69]], '#ff9f2e'),
    ...zerk([el(41, 98, 7, 24, '#3a4e69', 0.5, -0.36), el(13, R - 1, 11, 6.5, '#ff9f2e')]),
    mn([[9, 82], [20, 80], [24, 104], [13, 106]], '#e5484d'), ...[0, 1, 2].map((i) => lin([[14.5 + i * 3.1, 105.6 - i * 0.6], [15.1 + i * 3.1, 109.6 - i * 0.6]], 0.6)),
    poyas(74, 84, '#e5484d'), poyas(0, 28, '#e5484d'), poyas(28, 36, SP, { niz: volny(38, 1.6) }),
  ] },
  snegovik: { ...D, imya: 'Снеговик', cvet: '#f6fbff', fon: '#cfe6f5', risunok: () => [
    ...zerk([...glaz(7.5, 55), lin([[26, 98], [37, 88], [48, 82]], 1.5, '#7a4e2b'), lin([[39, 86.5], [42, 78]], 1.2, '#7a4e2b'), lin([[41.5, 85.5], [49, 88]], 1.2, '#7a4e2b')]),
    ...shchyoki(14, 63), gl([[-3, 60], [6, 61], [19, 65], [6, 66.5], [-3, 66]], '#ff8b2e'), lin([[4, 61.5], [4.6, 64]], 0.5), lin([[9, 63], [9.4, 65.6]], 0.5),
    ...[-9, -5, 0, 5, 9].map((x) => kr(x, 73.6 - (x * x) / 26, 1.15, CH, 0)),
    mn([[-20, 88], [-9, 90], [-11, 112], [-22, 109]], '#2f9e6e'), ...[0, 1, 2].map((i) => lin([[-20.4 + i * 3.4, 110 + i * 0.9], [-20.8 + i * 3.4, 114 + i * 0.9]], 0.6)),
    poyas(80, 91, '#2f9e6e'), vokrug(85.5, 1.6, '#ffd95a'), kr(0, 100, 2.7, CH, 0), kr(0, 112, 2.7, CH, 0),
    poyas(0, 36, '#3f7fc4'), poyas(36, 44, SP, { niz: volny(34, 1.6) }), ...[-0.9, -0.45, 0, 0.45, 0.9].flatMap((a) => post(24, a, [zvezda(0, 0, 3.6, SP, -PI / 2, 0.4, 6)])),
  ] },
  cyplyonok: { ...D, imya: 'Цыплёнок', cvet: '#ffd84d', fon: '#e4f4dc', risunok: ({ R }) => [
    ...zerk([...glaz(9.5, 57, 3.2), el(39, 88, 7.5, 17, '#ffc21f', 0.5, -0.5)]), ...shchyoki(16, 65), simm([[0, 60], [6.5, 63.5], [0, 70]], '#ff8b2e'), lin([[-5.6, 64], [0, 65.6], [5.6, 64]], 0.5),
    ...[-1, 0, 1].map((i) => gl([[i * 3, 41], [i * 8 - 2, 30], [i * 9, 25], [i * 8 + 2, 31]], '#ffb52e')),
    ...[[-11, 84], [0, 80], [11, 84], [-5.5, 91], [5.5, 91]].map(([x, y]) => duga(x, y, 3, 0.3, PI - 0.3, 0.6)),
    poyas(R - 26, R + 2, '#fdfaf2', { verh: zub(22, 11) }), ...[-0.62, -0.2, 0.28, 0.66].flatMap((a, i) => post(R - 7 - (i % 2) * 4, a, [el(0, 0, 1.6, 2.2, '#d9cdb4', 0)])),
  ] },
  sova: { ...D, imya: 'Сова', cvet: '#b98a5e', fon: '#e9e4f5', risunok: ({ R }) => [
    simm([[0, 72], [17, 76], [27, 98], [23, 122], [0, 132]], '#f3dfbd'),
    ...[[86, 3], [95, 4], [104, 5], [113, 4]].flatMap(([y, n]) => Array.from({ length: n }, (_, i) => duga((i - (n - 1) / 2) * 9.5, y, 3.4, 0.15, PI - 0.15, 0.7, '#8f6642'))),
    ...zerk([el(42, 95, 8.5, 26, '#8f6642', 0.5, -0.38), ...[84, 94, 104].map((y, i) => duga(37.5 + i * 2.4, y, 4, 0.6, PI - 0.1, 0.6)), kr(11.4, 54, 12, '#fff6e0'), kr(10.2, 55, 7.2, '#ffb52e'), kr(9.4, 55, 4, CH, 0), kr(8, 53.4, 1.4, SP, 0), mn([[1.5, 46], [27, 31], [16, 43]], '#8f6642')]),
    simm([[0, 57], [4, 62], [0, 71]], '#ff9f2e'), ...zerk([5, 10.5, 16].map((x) => el(x, R - 2, 3, 5, '#ff9f2e'))),
    ...[-0.6, -0.2, 0.2, 0.6].flatMap((a) => post(24, a, [duga(0, 0, 3, 0.2, PI - 0.2, 0.6)])),
  ] },
  gnom: { ...D, imya: 'Гном', cvet: '#4a90c4', fon: '#e2f2d9', risunok: ({ R }) => [
    poyas(106, 114, '#6b4226'), mn([[-7, 104.5], [7, 104.5], [7, 115.5], [-7, 115.5]], '#ffd200'),
    el(0, 72, 20, 14, '#ffd9b8'), ...zerk(glaz(7.5, 72.5, 2.3)), ...shchyoki(13.5, 78),
    simm([[0, 79], [11, 78], [20, 75], [21, 88], [12, 103], [0, 112]], SP), lin([[-5, 88], [-3.5, 97]], 0.6), lin([[5, 88], [3.5, 97]], 0.6), lin([[0, 90], [0, 101]], 0.6),
    ...zerk([gl([[0, 80], [6, 77.5], [13, 80.5], [8, 84.5], [2, 83.5]], SP), el(33, 101, 5.5, 6, '#e5484d'), el(13, R - 0.5, 12, 7, '#6b4226')]),
    kr(0, 77, 4.6, '#ffb48f'), duga(0, 85, 3.4, 0.3, PI - 0.3, 0.7),
    poyas(0, 57, '#e5484d'), poyas(57, 66, '#fff4d6', { niz: volny(30, 1.4) }), ...[[22, 0.35], [22, -0.5], [38, 0], [38, 0.62], [38, -0.62], [50, 0.32], [50, -0.32]].flatMap(([r, a]) => post(r, a, [kr(0, 0, 2.6, SP, 0.4)])),
  ] },
  yolka: { ...D, imya: 'Ёлочка', cvet: '#3f9656', fon: '#fbe9e3', risunok: ({ R, fi }) => [
    ...[118, 97, 76, 55, 34].map((r, i) => poyas(0, r - 6, i % 2 ? '#58b06c' : '#47a35d', { niz: volny(26, 7, i % 2 ? PI / 2 : 0) })),
    ...ryady([[104, 5], [83, 4], [62, 3], [42, 2]], fi, (i, j) => [kr(0, 0, 4.8 - j * 0.3, ['#e5484d', '#ffd200', '#6cc8ff', '#ff8fc0'][(i + j) % 4]), duga(0, 0, 2.8, PI * 1.05, PI * 1.45, 0.7, SP), lin([[0, -5 + j * 0.3], [0, -7]], 0.7)]),
    zvezda(0, 21, 8.5, '#ffd200'), poyas(R - 5, R + 2, SP, { verh: volny(24, 3) }),
  ] },
  raketa: { ...D, imya: 'Ракета', cvet: '#e6edf4', fon: '#cdd8ee', risunok: ({ R, fi }) => [
    poyas(0, 36, '#e5484d'), kr(0, 60, 13, '#ffd200'), kr(0, 60, 9.5, '#9ad8f7'), duga(0, 60, 6.6, PI * 1.05, PI * 1.5, 1, SP),
    poyas(82, 88, '#3f7fc4'), ...[-0.32, 0, 0.32].flatMap((a) => post(99, a, [zvezda(0, 0, 5, '#ffd200')])),
    ...[-0.5, -0.25, 0, 0.25].flatMap((a) => post(0, a * fi, [gl([[-15, R + 3], [-12, R - 7], [-6, R - 4], [0, R - 15], [6, R - 4], [12, R - 7], [15, R + 3]], '#ff9f2e'), gl([[-7, R + 3], [-4, R - 2], [0, R - 7], [4, R - 2], [7, R + 3]], '#ffe07a')])),
  ] },
  morkovka: { d: 96, h: 168, k: 4 / 3, imya: 'Кулёк-морковка', cvet: '#ff9233', fon: '#e6f4d9', vniz: true, risunok: ({ R, fi }) => [
    ...[[30, -0.2, 0.22], [44, 0.3, 0.2], [55, -0.42, 0.18], [66, 0.02, 0.2], [80, 0.42, 0.14], [88, -0.25, 0.2], [100, 0.2, 0.16]].flatMap(([r, a, k]) => [0, fi / 2].map((s) => ({ pl: Array.from({ length: 13 }, (_, i) => [a * 0.5 + s + (k * (i - 6)) / 6, r + 1.4 * sin((PI * i) / 12)]), lw: 0.9, stroke: '#c65a10' }))),
    poyas(R - 13, R + 2, '#5cb85c', { verh: zub(20, 10) }),
  ] },
  rozhok: { d: 96, h: 168, k: 4 / 3, imya: 'Вафельный рожок', cvet: '#f2c883', fon: '#fde8ef', vniz: true, risunok: ({ R, fi }) => [
    ...[1, -1].flatMap((z) => Array.from({ length: 36 }, (_, i) => ({ pl: Array.from({ length: 40 }, (_, j) => { const r = 10 + ((R - 6) * j) / 39; return [z * ((i - 18) * (fi / 9) + Math.log(r / 10)), r]; }), lw: 0.8, stroke: '#b97f35' }))),
    poyas(R - 12, R + 2, '#e6ad5c'), vokrug(R - 6, 0.7, '#b97f35'),
  ] },
};
const RAD = ['#e5484d', '#ff9f2e', '#ffd200', '#5cb85c', '#3f9fdc', '#a878d8'];
const KP = { d: 125, h: 170, polovinki: true, fon: '#eaf3fb' };
/** Месяц рожками вправо. */
const luna = (r) => {
  const [c, ug] = [r * 0.5, 0.95];
  const [x, y] = [r * cos(ug), r * sin(ug)];
  const [r2, u2] = [hypot(x - c, y), atan2(y, x - c)];
  const dug = (cx, rr, u) => Array.from({ length: 25 }, (_, i) => na(cx, 0, rr, u + (i * 2 * (PI - u)) / 24));
  return st([...dug(0, r, ug), ...dug(c, r2, u2).reverse()], '#ffd95a');
};
/** Праздничные колпаки: перед и зад на двух листах. */
export const KOLPAKI = {
  zvyozdy: { ...KP, imya: 'Колпак со звёздами', cvet: '#bfe6fb', risunok: ({ R, fi }) => [...ryady([[156, 6], [124, 5], [94, 4], [66, 3]], fi, (i, j) => [zvezda(0, 0, 14 - j * 1.7, RAD[(i * 2 + j * 3) % 6])]), poyas(0, 36, '#e5484d', { niz: volny(24, 4) }), poyas(R - 9, R + 2, '#e5484d')] },
  goroshek: { ...KP, imya: 'Колпак в горошек', cvet: '#7cc9f2', risunok: ({ R, fi }) => [...ryady([[158, 9], [134, 8], [111, 7], [89, 6], [68, 5], [49, 4]], fi, (i, j) => [kr(0, 0, 8.6 - j * 0.75, SP)]), poyas(0, 28, '#ff7fae', { niz: volny(24, 3) }), poyas(R - 9, R + 2, '#ff7fae')] },
  poloski: { ...KP, imya: 'Колпак в полоску', cvet: SP, risunok: ({ R }) => [...[5, 4, 3, 2, 1, 0].map((i) => poyas(0, 28 + (i + 1) * 24.4, RAD[i], { niz: volny(24, 5) })), poyas(0, 28, SP, { niz: volny(24, 5) }), ...[-1, 0, 1].flatMap((a) => post(18, a * 0.9, [zvezda(0, 0, 5, '#ffd200')]))] },
  tort: { ...KP, imya: 'Колпак-торт', cvet: '#fff4d6', risunok: ({ R, fi }) => [
    ...rossyp(64, 100, 168, fi, (i) => [st([[-3, -1], [3, -1], [3, 1], [-3, 1]].map(([x, y]) => [x * cos(i) - y * sin(i), x * sin(i) + y * cos(i)]), RAD[i % 6], 0.35)]),
    poyas(0, 88, '#ff8fc0', { niz: (a) => 9 * sin((a * 16 * PI) / fi) + 4 * sin((a * 6 * PI) / fi) }), poyas(0, 34, '#ffd95a', { niz: volny(24, 3) }), poyas(R - 10, R + 2, '#a878d8', { verh: volny(30, 4) }),
    ...[-0.5, 0].flatMap((a) => post(62, a * fi, [st([[-3.4, -9], [3.4, -9], [3.4, 12], [-3.4, 12]], '#6cc8ff'), lin([[-3.4, -1], [3.4, -5]], 0.6), lin([[-3.4, 6], [3.4, 2]], 0.6), lin([[0, -9], [0, -12]], 0.8), gl([[0, -23], [3.6, -15.5], [0, -11.5], [-3.6, -15.5]], '#ffb52e')])),
  ] },
  zvezdochyot: { d: 120, h: 250, polovinki: true, fon: '#e9e4f5', imya: 'Колпак звездочёта', cvet: '#3f4fa6', risunok: ({ R, fi }) => [
    ...rossyp(60, 60, 238, fi, () => [kr(0, 0, 1.3, SP, 0.3)]),
    ...ryady([[226, 6], [195, 5], [164, 5], [134, 4], [105, 3], [77, 2]], fi, (i, j) => ((i + j) % 3 === 1 ? [luna(11.5 - j * 0.7)] : [zvezda(0, 0, 11 - j * 0.9, '#ffd95a')])),
    poyas(0, 40, '#ffd95a', { niz: volny(24, 5) }), poyas(R - 12, R + 2, '#ffd95a'),
  ] },
};
const cm = (v) => String(v / 10).replace('.', ',');
for (const k of Object.values({ ...FIGURKI, ...KOLPAKI })) k.podpis = `${k.imya}: ширина ${cm(k.d)} см, высота ${cm(k.h)} см`;
