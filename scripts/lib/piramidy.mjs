// Рисунки на гранях пирамиды. У каждой грани начало в вершине, ось y идёт вниз к основанию, размеры в миллиметрах.
// Тот же рисунок ложится и на лист, и на готовую пирамиду.
import { listy, sobrat, svgLista } from '../../site/js/engine/razvertki.js';
import { duga, el, gl, kr, lin, mn, post, simm, zerk, zvezda } from './konusy.mjs';
import { sheet } from './listy.mjs';
import { telo } from './razvertki-listy.mjs';

const { PI, sin, cos, hypot, min, abs, atan2 } = Math;
const [CH, SP] = ['#222222', '#fffefe'];
const pari = (n) => Array.from({ length: n }, (_, i) => i);

/* ---------- Куда лечь рисунку ---------- */
/** Боковые грани: вершина v, шаг вбок e, шаг вниз d; dl — апофема. */
function mesta(net) {
  const { a, n } = net.r;
  return net.G.slice(0, n).map(({ p }) => {
    const dliny = p.map((q, i) => { const s = p[(i + 1) % 3]; return hypot(q[0] - s[0], q[1] - s[1]); });
    const j = dliny.findIndex((l) => abs(l - a) < 0.01);
    const [A, B, v] = [p[j], p[(j + 1) % 3], p[(j + 2) % 3]];
    const m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
    const dl = hypot(m[0] - v[0], m[1] - v[1]);
    const d = [(m[0] - v[0]) / dl, (m[1] - v[1]) / dl];
    return { v, d, e: [d[1], -d[0]], dl, p };
  });
}
/** Стороны многоугольника как расстояния внутрь от каждой. */
const poluploskosti = (p) => {
  const c = [0, 1].map((k) => p.reduce((s, q) => s + q[k], 0) / p.length);
  return p.map((a, i) => {
    const b = p[(i + 1) % p.length];
    const l = hypot(b[0] - a[0], b[1] - a[1]);
    const n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
    const z = Math.sign((c[0] - a[0]) * n[0] + (c[1] - a[1]) * n[1]);
    return (q) => ((q[0] - a[0]) * n[0] + (q[1] - a[1]) * n[1]) * z;
  });
};
const mezhdu = (a, b, u, v) => a.map((q, k) => q + ((b[k] - q) * u) / (u - v));
const srez = (p, s) => p.flatMap((a, i) => { const b = p[(i + 1) % p.length]; const [u, v] = [s(a), s(b)]; return [...(u >= 0 ? [a] : []), ...(u * v < 0 ? [mezhdu(a, b, u, v)] : [])]; });
/** Линия внутри грани. По самому краю не ведём: там лежит сгиб, его пунктир должен быть виден. */
const srezLin = (l, s, otstup) => {
  const out = [];
  let tek = [];
  l.forEach((a, i) => {
    const u = s(a) - otstup;
    if (i) { const b = l[i - 1]; const v = s(b) - otstup; if (u * v < 0) tek.push(mezhdu(b, a, v, u)); if (u < 0 && tek.length) { out.push(tek); tek = []; } }
    if (u >= 0) tek.push(a);
  });
  out.push(tek);
  return out.filter((q) => q.length > 1);
};
/** Фигуры рисунка → заливки и линии внутри грани g; m переводит рисунок на лист. */
export function polozhit(fig, m, kontur, chb, otstup = 0.25) {
  const storony = poluploskosti(kontur);
  return fig.flatMap((q) => {
    if (chb && q.stroke === '#fffefe') return [];
    const P = (q.p ?? q.l).map(m);
    const zalivka = q.p ? storony.reduce((s, f) => (s.length ? srez(s, f) : s), P) : [];
    const linii = q.lw ? storony.reduce((s, f) => s.flatMap((l) => srezLin(l, f, otstup)), [q.p ? [...P, P[0]] : P]) : [];
    return [...(zalivka.length > 2 ? [{ p: zalivka, fill: chb && q.fill !== CH ? '#ffffff' : q.fill }] : []), ...linii.map((l) => ({ l, stroke: chb ? CH : q.stroke, lw: chb ? min(q.lw, 0.8) : q.lw }))];
  });
}
/** Пирамида с рисунком: развёртка, рисунки по граням и надписи. */
function sobrana(k, chb) {
  const net = sobrat('piramida', { n: k.n, a: k.a, h: k.h });
  const risunki = {};
  const nadpisi = {};
  const l = mesta(net);
  l.forEach(({ v, d, e, dl, p }, i) => {
    const m = ([x, y]) => [v[0] + e[0] * x + d[0] * y, v[1] + e[1] * x + d[1] * y];
    const vse = k.risunok({ i, A: dl, a: k.a, k: k.a / 2 / dl });
    risunki[i] = polozhit(vse.filter((q) => !q.t), m, p, chb);
    const slova = vse.filter((q) => q.t);
    if (slova.length) nadpisi[i] = slova.map((q) => ({ t: q.t, p: m([q.x, q.y]), ug: (atan2(e[1], e[0]) * 180) / PI, size: q.size, cvet: chb ? CH : q.cvet, zhir: true }));
  });
  if (k.dno) { const p = net.G[k.n].p; const c = [0, 1].map((j) => p.reduce((s, q) => s + q[j], 0) / p.length); risunki[k.n] = polozhit(k.dno(k), ([x, y]) => [c[0] + x, c[1] + y], p, chb); }
  return { net, risunki, nadpisi };
}
let nomer = 3000;
export function listPiramidy(k, chb) {
  const { net, risunki, nadpisi } = sobrana(k, chb);
  return listy(net.chert, { cvet: chb ? '' : k.cvet, risunki: Object.values(risunki).flat(), slova: Object.values(nadpisi).flat(), sRazmerami: false, podpis: `${k.imya}: сторона ${cm(k.a)} см, высота ${cm(k.h)} см` }).map((l) => sheet({ w: l.W, h: l.H }, svgLista(l, nomer++), false));
}
export const naStole = (k, x, y, w, h, { chb, ...o } = {}) => { const s = sobrana(k, chb); return telo(s.net, x, y, w, h, { pitch: 14, cvet: chb ? '#ffffff' : k.cvet, risunki: s.risunki, nadpisi: s.nadpisi, vniz: true, ...(k.yaw !== undefined && { yaw: k.yaw }), ...o }); };
export const kartPiramidy = (k, chb) => `<rect width="100" height="100" fill="${chb ? '#f6f5f1' : k.fon}"/><ellipse cx="53" cy="88" rx="38" ry="6" fill="#0000001c"/>${naStole(k, 5, 4, 90, 90, { chb })}`;
const cm = (v) => String(v / 10).replace('.', ',');

/* ---------- Чем рисуем ---------- */
/** Пояс поперёк грани; край niz(x) одинаков слева и справа, поэтому на соседних гранях линии сходятся. */
export const poyas = (y1, y2, fill, { verh = () => 0, niz = () => 0, lw = 0.5 } = {}) => { const X = pari(61).map((i) => -60 + i * 2); return mn([...X.map((x) => [x, y1 + verh(x)]), ...X.map((x) => [x, y2 + niz(x)]).reverse()], fill, lw); };
export const volny = (shag, h, f = 0) => (x) => h * abs(cos((PI * x) / shag + f));
export const zub = (shag, h) => (x) => { const u = (((x / shag) % 1) + 1) % 1; return h * abs(2 * u - 1); };
const nadp = (t, y, size, cvet = CH) => ({ t, x: 0, y, size, cvet });
export const glaz = (x, y, r = 2.6) => [kr(x, y, r, CH, 0.3), kr(x - r * 0.3, y - r * 0.35, r * 0.34, SP, 0)];
export const pryam = (x, y, w, h, fill, lw) => mn([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, lw);
const fonG = (cvet) => mn([[-200, -5], [200, -5], [200, 400], [-200, 400]], cvet, 0);

const LICA = [
  ['радость', '#ffe07a', () => [...zerk([duga(7, -4, 3, PI * 1.05, PI * 1.95, 1.1)]), mn([[-9.5, 3], ...pari(17).map((i) => [9.5 * cos((PI * i) / 16), 3 + 10 * sin((PI * i) / 16)])], '#e5484d'), ...zerk([kr(13.5, 3.5, 2.4, '#ffb0a0', 0)])]],
  ['грусть', '#a9d4f5', () => [...zerk([...glaz(7, -3), lin([[4, -9.5], [10.5, -7]], 1)]), duga(0, 14, 7, PI * 1.18, PI * 1.82, 1.2), gl([[9, 2], [11.4, 7], [9, 9.4], [6.6, 7]], '#4aa3df', 0.4)]],
  ['злость', '#ff9a8c', () => [...zerk([...glaz(7, -2), lin([[2.5, -5], [11.5, -10]], 1.5)]), pryam(-8, 6, 16, 6, SP, 0.6), ...[-4, 0, 4].map((x) => lin([[x, 6], [x, 12]], 0.5)), lin([[-8, 9], [8, 9]], 0.5)]],
  ['удивление', '#c9b8f4', () => [...zerk([kr(7, -3, 4.2, SP, 0.6), kr(7, -3, 1.9, CH, 0), duga(7, -9, 4, PI * 1.2, PI * 1.8, 1)]), el(0, 9, 4, 5.4, '#7a2230', 0.6)]],
];
const krona = (fill, chto = []) => [mn([[-3.5, 80], [-2.6, 50], [2.6, 50], [3.5, 80]], '#a8744a'), gl([[0, 32], [9, 34], [13, 42], [19, 50], [15, 60], [6, 62], [0, 64], [-6, 62], [-15, 60], [-19, 50], [-13, 42], [-9, 34]], fill), ...chto];
const zemlya = (fill) => poyas(79, 110, fill, { verh: (x) => 0.004 * x * x, lw: 0.5 });
const cvetok = (x, y) => [...pari(5).map((i) => kr(x + 1.8 * cos((2 * PI * i) / 5), y + 1.8 * sin((2 * PI * i) / 5), 1.5, '#ffc2d9', 0.25)), kr(x, y, 1, '#ffd200', 0.2)];
const snezh = (x, y, r) => pari(3).map((i) => lin([[x - r * cos((PI * i) / 3), y - r * sin((PI * i) / 3)], [x + r * cos((PI * i) / 3), y + r * sin((PI * i) / 3)]], 0.7, SP));
const listok = (x, y, a, c) => post(0, 0, [gl([[0, -3], [2, 0], [0, 3], [-2, 0]].map(([u, v]) => [x + u * cos(a) - v * sin(a), y + u * sin(a) + v * cos(a)]), c, 0.3)]);
const GODA = [
  ['зима', '#8ec5ec', () => [zemlya(SP), ...krona('#eaf5fd'), ...[[0, 24, 2.4], [-7, 72, 2], [22, 66, 2.4], [-25, 70, 2.4], [28, 77, 2], [-17, 38, 1.4]].flatMap(([x, y, r]) => snezh(x, y, r))]],
  ['весна', '#c9ecff', () => [zemlya('#9fd67e'), ...krona('#b9e59a', [[-8, 42], [7, 40], [0, 50], [12, 52], [-12, 54], [3, 58]].flatMap(([x, y]) => cvetok(x, y))), ...[[-26, 88], [-15, 91], [18, 90], [29, 87]].flatMap(([x, y]) => cvetok(x, y))]],
  ['лето', '#ffe9a0', () => [zemlya('#6fbf5b'), kr(0, 22, 4.6, '#ff9f2e'), ...krona('#4fa84a', [[-8, 43], [7, 41], [0, 51], [12, 53], [-12, 55]].map(([x, y]) => kr(x, y, 2.4, '#e5484d', 0.35)))]],
  ['осень', '#f6dcc0', () => [zemlya('#d9a45b'), ...krona('#ff9a3d', [listok(-7, 44, 0.5, '#e5484d'), listok(8, 42, -0.6, '#ffd200'), listok(1, 53, 0.2, '#e5484d'), listok(12, 55, 1, '#ffd200')].flat()), ...[[-21, 70, 0.8, '#e5484d'], [20, 73, -0.7, '#ff9a3d'], [-27, 87, 1.2, '#ff9a3d'], [27, 89, 0.4, '#e5484d'], [15, 91, 1.4, '#ffd200']].flatMap((q) => listok(...q))]],
];
const ZNAK = [
  () => [kr(0, 0, 5, '#ffb52e'), ...pari(8).map((i) => lin([[6.8 * cos((PI * i) / 4), 6.8 * sin((PI * i) / 4)], [9.4 * cos((PI * i) / 4), 9.4 * sin((PI * i) / 4)]], 1))],
  () => [mn([[0, -8], [6, 0], [0, 8], [-6, 0]], '#4aa3a0'), mn([[0, -4], [3, 0], [0, 4], [-3, 0]], SP)],
  () => [gl([[0, -10], [3.6, -3], [2.6, 5], [0, 8], [-2.6, 5], [-3.6, -3]], SP), lin([[0, -9], [0, 12]], 0.8), ...[-4, -1, 2].flatMap((y) => [lin([[0, y + 2], [2.6, y]], 0.5), lin([[0, y + 2], [-2.6, y]], 0.5)])],
];

/** Имя, число углов, сторона, высота, цвет основы и рисунок грани i. */
export const PIRAMIDKI = {
  yolochka: { imya: 'Ёлочка-пирамидка', n: 4, a: 60, h: 100, cvet: '#3f9656', fon: '#fbe9e3', risunok: ({ i }) => [
    ...[88, 70, 52, 34].map((y, j) => poyas(0, y, j % 2 ? '#58b06c' : '#47a35d', { niz: volny(12, 5, j % 2 ? 0 : PI / 2) })),
    ...[[98, [-18, 0, 18]], [80, [-10, 10]], [62, [0]], [45, [-5, 5]]].flatMap(([y, l], j) => l.flatMap((x, m) => [kr(x, y, 3.8 - j * 0.25, ['#e5484d', '#ffd200', '#6cc8ff', '#ff8fc0'][(m + j + i) % 4]), duga(x, y, 2.2, PI * 1.05, PI * 1.45, 0.6, SP), lin([[x, y - 3.8 + j * 0.25], [x, y - 5.6]], 0.6)])),
    zvezda(0, 27, 5.6, '#ffd200'),
  ] },
  vigvam: { imya: 'Вигвам', n: 6, a: 40, h: 110, yaw: 42, cvet: '#f3dfbd', fon: '#e2f2d9', risunok: ({ i, A }) => [
    poyas(0, 30, '#b5533c', { niz: zub(20 / 3, 4) }), poyas(A - 9, A + 2, '#b5533c', { verh: (x) => -zub(40 / 3, 4)(x) }),
    ...(i === 1 ? [mn([[0, 58], [10.5, A - 1], [-10.5, A - 1]], '#5b3a22'), mn([[0, 58], [-10.5, A - 1], [-15, A - 1], [-1.4, 57]], '#dcb988'), mn([[0, 58], [10.5, A - 1], [15, A - 1], [1.4, 57]], '#dcb988'), ...ZNAK[0]().map((q) => ({ ...q, ...(q.p ? { p: q.p.map(([x, y]) => [x * 0.55, y * 0.55 + 46]) } : { l: q.l.map(([x, y]) => [x * 0.55, y * 0.55 + 46]) }) }))]
      : [poyas(58, 66, '#4aa3a0', { verh: zub(40 / 3, 4), niz: zub(40 / 3, 4) }), ...post(84, 0, ZNAK[i % 3]()), kr(0, 46, 2.4, '#b5533c')]),
  ] },
  heops: { imya: 'Пирамида Хеопса', n: 4, a: 92, h: 58.6, cvet: '#f0cd84', fon: '#d3ecf8', risunok: ({ i, A }) => {
    const v = 5.32;
    return [...pari(14).flatMap((r) => { const y = A - (r + 1) * v; return [...pari(15).map((q) => (q - 7) * 9.2 + (r % 2 ? 4.6 : 0)).flatMap((x, q) => ((q * 5 + r * 3 + i) % 7 ? [] : [pryam(x, y, 9.2, v, ['#e3b863', '#f8e0a8'][(q + r) % 2], 0)]))]; }),
      ...pari(14).flatMap((r) => { const y = A - (r + 1) * v; return [lin([[-60, y], [60, y]], 0.5, '#9a6f2c'), ...pari(15).map((q) => (q - 7) * 9.2 + (r % 2 ? 4.6 : 0)).map((x) => lin([[x, y], [x, y + v]], 0.45, '#9a6f2c'))]; }),
      ...(i === 1 ? [mn([[-4.6, A - v * 3], [-4.6, A - v * 5], [0, A - v * 6], [4.6, A - v * 5], [4.6, A - v * 3]], '#7a5320', 0.6)] : [])];
  } },
  emocii: { imya: 'Пирамидка эмоций', n: 4, a: 76, h: 88, yaw: 60, cvet: '#ffe07a', fon: '#eef4f8', risunok: ({ i, A }) => { const [t, c, chto] = LICA[i]; return [fonG(c), kr(0, 60, 17.5, SP, 0.7), ...post(60, 0, chto()), nadp(t, A - 7.5, 8)]; } },
  'vremena-goda': { imya: 'Времена года', n: 4, a: 84, h: 82, cvet: '#ffffff', fon: '#f2efe6', risunok: ({ i, A }) => { const [t, c, chto] = GODA[i]; return [fonG(c), ...chto(), ...(A ? [nadp(t, A - 4.5, 6.5)] : [])]; } },
  arbuz: { imya: 'Арбузная долька', n: 3, a: 92, h: 82, yaw: 14, cvet: '#ff6b6b', fon: '#e6f4d9', risunok: ({ i, A }) => [
    ...[[0, 30], [-7, 42], [8, 45], [-1, 52], [-15, 58], [14, 60], [3, 65], [-9, 68], [24, 70], [-25, 71]].map(([x, y], j) => el(x + (i - 1) * 1.5, y, 1.5, 2.6, CH, 0.2, 0.3 * sin(j * 2))),
    poyas(A - 9.5, A + 2, '#f3f8dc'), poyas(A - 6, A + 2, '#4fa84a'),
  ], dno: () => [mn([[-90, -90], [90, -90], [90, 90], [-90, 90]], '#4fa84a', 0), ...pari(9).map((j) => { const x = -52 + j * 13; const t = pari(30).map((i) => [x + 2.4 * sin(i * 0.9), -70 + i * 5]); return mn([...t, ...t.map(([u, v]) => [u + 5, v]).reverse()], '#2f7a34', 0.4); })] },
  lisyonok: { imya: 'Лисёнок', n: 4, a: 70, h: 92, yaw: 26, cvet: '#f28c38', fon: '#e4f0dc', risunok: ({ i, A }) => (i === 1 ? [
    ...zerk([mn([[2.2, 33], [10.4, 38], [6.6, 24]], '#5b3420'), mn([[4, 32.5], [8.8, 35.5], [6.6, 27.5]], '#ffd1b0', 0.3)]),
    simm([[0, 60], [5, 56], [12, 50], [19, 56], [17, 66], [8, 75], [0, 78]], SP), ...zerk(glaz(7.6, 50.5, 2.4)), gl([[-3.4, 68], [0, 67], [3.4, 68], [0, 72.5]], CH, 0.3),
    simm([[0, 78], [9, 80], [12, 92], [0, A - 3]], '#fff1dd'), ...zerk([el(15, A - 1, 10, 6, '#5b3420')]),
  ] : i === 3 ? [gl([[2, A], [-8, 86], [-12, 70], [-4, 52], [6, 48], [12, 60], [13, 78], [9, 92]], '#e07420'), gl([[-9, 62], [-4, 52], [6, 48], [10, 56], [4, 58], [2, 64], [-3, 60]], SP)] : [el(-12, A - 1, 11, 6, '#5b3420'), ...[[0, 52], [-6, 64], [7, 70]].map(([x, y]) => duga(x, y, 3, 0.2, PI - 0.2, 0.7, '#b85a14'))]) },
};
