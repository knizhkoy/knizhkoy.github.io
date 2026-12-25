// Рисунки на призмах и коробках. У боковой грани начало в середине верхнего ребра, y вниз, x вправо, размеры в миллиметрах.
// У верхней и нижней грани начало в середине, низ рисунка смотрит на переднюю грань. Рисунок ложится и на лист, и на готовую фигуру.
import { listy, slozhit, sobrat, svgLista } from '../../site/js/engine/razvertki.js';
import { duga, el, gl, kr, lin, mn, simm, zerk, zvezda } from './konusy.mjs';
import { sheet } from './listy.mjs';
import { glaz, polozhit, pryam } from './piramidy.mjs';
import { telo } from './razvertki-listy.mjs';

const { PI, sin, cos, hypot, atan2 } = Math;
const [CH, SP] = ['#222222', '#fffefe'];
const pari = (n) => Array.from({ length: n }, (_, i) => i);
const sred = (l) => l[0].map((_, j) => l.reduce((s, q) => s + q[j], 0) / l.length);
const blizko = (a, b) => hypot(...a.map((v, i) => v - b[i])) < 0.05;

/* ---------- Куда лечь рисунку ---------- */
/** Середина и длина общего ребра граней g и sosed на развёртке грани g. */
function rebro(net, T, g, sosed) {
  const l = net.G[g].p.filter((_, i) => T[sosed].some((q) => blizko(q, T[g][i])));
  return { m: sred(l), dl: hypot(l[0][0] - l[1][0], l[0][1] - l[1][1]) };
}
/** Рисунки и надписи всех граней: { номер грани: [...] }. */
function sobrana(k, chb) {
  const net = k.n ? sobrat('prizma', { n: k.n, a: k.a, h: k.h }) : sobrat('paral', { a: k.a, b: k.b, h: k.h });
  const T = slozhit(net.G, 1);
  const [bokov, pered, verh, niz] = k.n ? [k.n, (k.n - 1) >> 1, k.n + 1, k.n] : [4, 0, 4, 5];
  const risunki = {};
  const nadpisi = {};
  const polozhi = (g, vse, o, d) => {
    const e = [d[1], -d[0]];
    const m = ([x, y]) => [o[0] + e[0] * x + d[0] * y, o[1] + e[1] * x + d[1] * y];
    risunki[g] = polozhit(vse.filter((q) => !q.t), m, net.G[g].p, chb);
    const slova = vse.filter((q) => q.t);
    if (slova.length) nadpisi[g] = slova.map((q) => ({ t: q.t, p: m([q.x, q.y]), ug: (atan2(e[1], e[0]) * 180) / PI, size: q.size, cvet: chb ? CH : q.cvet, zhir: true }));
  };
  const vniz = (a, b) => { const l = hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  // i — которая грань вправо от передней; у коробки грань 1 на готовой фигуре выходит слева
  for (let g = 0; g < bokov; g++) {
    const { m, dl } = rebro(net, T, g, verh);
    polozhi(g, k.risunok({ i: k.n ? (g - pered + bokov) % bokov : (4 - g) % 4, W: dl, H: k.h }), m, vniz(m, sred(net.G[g].p)));
  }
  for (const [g, chto] of [[verh, k.verh], [niz, k.dno]]) if (chto) { const c = sred(net.G[g].p); polozhi(g, chto(k), c, vniz(c, rebro(net, T, g, pered).m)); }
  return { net, risunki, nadpisi };
}
let nomer = 9000;
const cm = (v) => String(v / 10).replace('.', ',');
export const razmerSlovami = (k) => (k.n ? `сторона ${cm(k.a)} см, высота ${cm(k.h)} см` : `${cm(k.a)} × ${cm(k.b)} × ${cm(k.h)} см`);
export function listKorpusa(k, chb) {
  const { net, risunki, nadpisi } = sobrana(k, chb);
  return listy(net.chert, { cvet: chb ? '' : k.cvet, risunki: Object.values(risunki).flat(), slova: Object.values(nadpisi).flat(), sRazmerami: false, podpis: `${k.imya}: ${razmerSlovami(k)}` }).map((l) => sheet({ w: l.W, h: l.H }, svgLista(l, nomer++), false));
}
export const naStole = (k, x, y, w, h, { chb, ...o } = {}) => { const s = sobrana(k, chb); return telo(s.net, x, y, w, h, { pitch: 22, yaw: k.yaw ?? -28, cvet: chb ? '#ffffff' : k.cvet, risunki: s.risunki, nadpisi: s.nadpisi, vniz: true, ...o }); };
export const kartKorpusa = (k, chb) => `<rect width="100" height="100" fill="${chb ? '#f6f5f1' : k.fon}"/><ellipse cx="52" cy="89" rx="${k.uzkaya ? 28 : 41}" ry="${k.uzkaya ? 5 : 6}" fill="#0000001c"/>${naStole(k, 5, 5, 90, 88, { chb })}`;

/* ---------- Чем рисуем ---------- */
const fon = (W, H, cvet) => pryam(-W, -5, W * 2, H + 10, cvet, 0);
const okno = (x, y, w, h, cvet = '#9ad4f5', lw = 0.5) => pryam(x, y, w, h, cvet, lw);
const arka = (x, y, w, h, cvet, lw = 0.5) => mn([[x - w / 2, y + h], [x - w / 2, y + w / 2], ...pari(13).map((i) => [x - (w / 2) * cos((PI * i) / 12), y + w / 2 - (w / 2) * sin((PI * i) / 12)]), [x + w / 2, y + h]], cvet, lw);
const tochki = (l, m) => l.map((q) => (q.p ? { ...q, p: q.p.map(m) } : { ...q, l: q.l.map(m) }));
const dvig = (l, dx, dy) => tochki(l, ([x, y]) => [x + dx, y + dy]);
const otraz = (l) => tochki(l, ([x, y]) => [-x, y]);
const slovo = (t, x, y, size, cvet = CH) => ({ t, x, y, size, cvet });
/** Полоса во всю грань, нижний край можно сделать волной. */
const lenta = (W, y1, y2, cvet, { niz = () => 0, lw = 0.5 } = {}) => { const X = pari(41).map((i) => -W / 2 - 1 + ((W + 2) * i) / 40); return mn([[X[0], y1], [X.at(-1), y1], ...X.map((x) => [x, y2 + niz(x)]).reverse()], cvet, lw); };
const serdce = (x, y, r, cvet, lw = 0.4) => dvig([simm([[0, -0.35 * r], [0.5 * r, -0.95 * r], [r, -0.35 * r], [0.55 * r, 0.45 * r], [0, r]], cvet, lw)], x, y)[0];
const pchela = (x, y, k = 1) => dvig([el(-1.8 * k, -4 * k, 2.4 * k, 3.6 * k, '#dff1fb', 0.4, -0.5), el(2 * k, -4 * k, 2.4 * k, 3.6 * k, '#dff1fb', 0.4, 0.5), el(0, 0, 5.4 * k, 3.6 * k, '#ffd200', 0.5), pryam(-1.6 * k, -3.4 * k, 1.5 * k, 6.8 * k, CH, 0), pryam(1.5 * k, -3.2 * k, 1.4 * k, 6.4 * k, CH, 0), kr(-4 * k, -0.6 * k, 0.6 * k, CH, 0)], x, y);
const sot = (x, y, r, cvet) => mn(pari(6).map((i) => [x + r * cos((PI * i) / 3), y + r * sin((PI * i) / 3)]), cvet, 0.5);
const kirpich = (x, y, w = 7, h = 4) => lin([[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]], 0.5, '#6d7682');
const yagoda = (x, y, r = 4) => [...dvig([simm([[0, -0.7 * r], [0.8 * r, -0.6 * r], [0.95 * r, 0], [0.4 * r, 0.9 * r], [0, 1.15 * r]], '#e5484d', 0.5), gl([[-0.8 * r, -0.95 * r], [0, -0.55 * r], [0.8 * r, -0.95 * r], [0.35 * r, -0.3 * r], [-0.35 * r, -0.3 * r]], '#5cb85c', 0.4)], x, y), ...[[-0.35, 0.1], [0.35, 0.1], [0, 0.55]].map(([u, v]) => kr(x + u * r, y + v * r, 0.1 * r, '#ffe9a0', 0))];
const plamya = (x, y) => dvig([simm([[0, -7], [2.8, -1.5], [2.2, 2], [0, 3]], '#ff9f2e', 0.5), simm([[0, -3], [1.4, 0.4], [0, 2.2]], '#ffe07a', 0.3)], x, y);
const snezhinka = (x, y, r, cvet = SP) => pari(3).map((i) => { const [c, s] = [cos((PI * i) / 3 + PI / 6), sin((PI * i) / 3 + PI / 6)]; return lin([[x - r * c, y - r * s], [x + r * c, y + r * s]], 0.8, cvet); });
const rybka = (x, y, k, cvet, v = 1) => { const l = [mn([[-5 * k, 0], [-10 * k, -4 * k], [-8.6 * k, 0], [-10 * k, 4 * k]], cvet), gl([[-6 * k, 0], [-1 * k, -4.4 * k], [5 * k, -2 * k], [6.4 * k, 0], [5 * k, 2 * k], [-1 * k, 4.4 * k]], cvet), lin([[-1 * k, -3.6 * k], [-2 * k, 0], [-1 * k, 3.6 * k]], 0.5, SP), kr(3.6 * k, -0.9 * k, 0.8 * k, CH, 0)]; return dvig(v > 0 ? l : otraz(l), x, y); };
const vodorosl = (x, niz, h, cvet) => gl([[x - 1.6, niz], [x - 3.4, niz - h * 0.4], [x - 0.6, niz - h * 0.7], [x - 1.4, niz - h], [x + 2, niz - h * 0.68], [x + 0.2, niz - h * 0.38], [x + 2, niz]], cvet, 0.4);
const koleso = (x, y, r) => [kr(x, y, r, '#3a3f47', 0.6), kr(x, y, r * 0.5, '#c9d0d8', 0.5)];

/* ---------- Призмы ---------- */
const dyra = ([x, y, r]) => [kr(x, y, r, '#efb52c'), duga(x, y, r * 0.72, PI * 1.05, PI * 1.6, 0.7, '#c98d12')];
const DYRY = [[[-24, 9, 5], [-4, 20, 6.5], [18, 8, 4], [28, 22, 5], [-34, 24, 3], [6, 5, 2.4]], [[-28, 20, 5.6], [-10, 8, 4.6], [12, 18, 6], [30, 9, 4], [-36, 6, 2.6], [24, 27, 2.4]]];
const GLAZUR = (x) => 3.4 + 2.6 * cos((x * 2 * PI) / 13) + 1.6 * cos((x * 2 * PI) / 6.5);
export const PRIZMY = {
  syr: { imya: 'Кусочек сыра', n: 3, a: 80, h: 32, yaw: -24, cvet: '#ffd95a', fon: '#e3f1fa', risunok: ({ i, W, H }) => (i === 2 ? [fon(W, H, '#f39a3d'), lin([[-W, 4], [W, 4]], 0.6, '#c8741c'), lin([[-W, H - 4], [W, H - 4]], 0.6, '#c8741c')] : DYRY[i].flatMap(dyra)),
    verh: () => [[-20, 14, 6], [4, 6, 7], [20, 16, 4.6], [-3, 18, 3.4], [0, -14, 5], [2, -28, 2.8]].flatMap(dyra) },
  uley: { imya: 'Улей', n: 6, a: 32, h: 55, cvet: '#ffcf5c', fon: '#e2f3d8', risunok: ({ i, W }) => [
    ...pari(5).map((j) => lenta(W, 5.5 + j * 11, 11 + j * 11, '#f2ae35')),
    ...(i === 0 ? [arka(0, 31, 13, 25, '#5b3a22', 0.6), ...pchela(-9, 14, 0.9)] : i % 2 ? [...pchela(2, 24), ...pchela(-7, 43, 0.75)] : [...pari(3).map((j) => sot(-6 + j * 6.3, 26 + (j % 2) * 3.6, 4.2, ['#ffe9a0', '#ff9f2e', '#ffe9a0'][j])), ...pchela(5, 44, 0.8)])],
    verh: () => [[0, 0], ...pari(6).map((i) => [15.6 * cos((PI * i) / 3 + PI / 6), 15.6 * sin((PI * i) / 3 + PI / 6)])].map(([x, y], i) => sot(x, y, 8.4, ['#ff9f2e', '#ffe9a0', '#ffc23d'][i ? 1 + (i % 2) : 0])).concat(pchela(0, 1, 0.9)) },
  bashnya: { imya: 'Башня замка', n: 8, a: 22, h: 130, uzkaya: true, yaw: -20, cvet: '#c3ccd6', fon: '#fdeed2', risunok: ({ i, W, H }) => [
    ...[[-8, 36], [2, 47], [-10, 62], [1, 84], [-7, 98], [3, 112]].map(([x, y]) => kirpich(x + (i % 3) - 1, y + (i % 2) * 5)),
    lenta(W, 0, 24, '#98a4b2'), ...[-1, 1].map((z) => pryam(z * (W / 2) - 4, -1, 8, 10, '#5a6472')), lin([[-W, 24], [W, 24]], 0.7),
    ...(i === 0 ? [arka(0, 96, 16, 40, '#7a4a2a', 0.7), lin([[0, 96], [0, H]], 0.5), kr(3, 116, 1.2, '#ffd200', 0.3), arka(0, 52, 9, 18, '#4a86c8'), lin([[0, 52], [0, 70]], 0.5), lin([[-4.5, 61], [4.5, 61]], 0.5)]
      : i % 2 ? [arka(0, 50, 6, 17, '#3a4a66')] : [mn([[-6, 14], [6, 14], [6, 44], [0, 38], [-6, 44]], i % 4 ? '#e5484d' : '#3f7fd0'), zvezda(0, 25, 4.4, '#ffd200')])],
    verh: ({ a }) => [mn(pari(8).map((i) => [(a * 0.98) * cos((PI * i) / 4 + PI / 8), (a * 0.98) * sin((PI * i) / 4 + PI / 8)]), '#e3e8ee'), lin([[-15, 0], [15, 0]], 0.5, '#6d7682'), lin([[0, -15], [0, 15]], 0.5, '#6d7682')] },
  fonar: { imya: 'Фонарик', n: 6, a: 30, h: 90, yaw: -16, uzkaya: true, cvet: '#c0392f', fon: '#dfe9f8', risunok: ({ i, W, H }) => [
    arka(0, 12, W - 7, H - 24, '#ffe07a', 0.8), ...(i % 2 ? snezhinka(0, 46, 8, '#ff9f2e') : [pryam(-3.5, 48, 7, 30, SP, 0.6), lin([[0, 48], [0, 44]], 0.8), ...plamya(0, 40)]),
    lin([[-W / 2, 6], [W / 2, 6]], 1, '#ffd95a'), lin([[-W / 2, H - 6], [W / 2, H - 6]], 1, '#ffd95a')],
    verh: () => [zvezda(0, 0, 18, '#ffd200'), kr(0, 0, 3.4, '#c0392f')] },
  tort: { imya: 'Торт', n: 8, a: 26, h: 40, yaw: -22, cvet: '#ffd9e6', fon: '#e8f3dc', risunok: ({ i, W, H }) => [
    fon(W, H, '#f7dcb4'), lenta(W, 23, 28, '#e5677a'), lenta(W, 0, 12, '#ffa9c6', { niz: GLAZUR, lw: 0.6 }), ...[-6.5, 6.5].map((x, j) => kr(x, 34.4, 1.7, ['#e5484d', '#8ed16f', '#ffd200', '#6cc8ff'][(i * 2 + j) % 4], 0.35)), lenta(W, H - 3, H + 1, SP)],
    verh: () => [mn(pari(8).map((i) => [29 * cos((PI * i) / 4 + PI / 8), 29 * sin((PI * i) / 4 + PI / 8)]), '#ffc4d8', 0.5), ...pari(8).flatMap((i) => [kr(23 * cos((PI * i) / 4), 23 * sin((PI * i) / 4), 5.4, SP), ...yagoda(23 * cos((PI * i) / 4), 23 * sin((PI * i) / 4), 3.7)]), serdce(0, 0, 9, '#e5484d')] },
  podarok: { imya: 'Подарок', n: 6, a: 34, h: 45, yaw: -22, cvet: '#7bcbc4', fon: '#fff0c9', risunok: ({ i, H }) => [
    ...[[-11, 8], [-4, 20], [-12, 33], [11, 13], [5, 34], [13, 27]].map(([x, y]) => kr(x, y, 2.2, SP, 0.35)), ...(i % 3 === 0 ? [pryam(-5, -2, 10, H + 4, '#e5484d', 0.6)] : [])],
    verh: () => [pryam(-5, -40, 10, 80, '#e5484d', 0.6), ...zerk([gl([[0, 0], [7, -9], [18, -10], [20, 0], [18, 9], [7, 8]], '#ff6b70', 0.6), gl([[5, 0], [11, -4], [15, 0], [11, 4]], '#b8323a', 0.4)]), kr(0, 0, 4.6, '#ff9a9d', 0.6)] },
};

/* ---------- Коробки ---------- */
/** Бок автобуса, перед справа. На другом боку двери нет, и он зеркальный. */
const bokAvtobusa = (W, H, dver) => [
  lenta(W, -1, 5, SP), ...pari(4).map((j) => okno(-W / 2 + 4 + j * 17, 9, 14, 13)), lin([[-W / 2, 27], [W / 2, 27]], 1.4, '#e5484d'),
  ...(dver ? [pryam(W / 2 - 20, 8, 14, H - 12, '#dfe7ee', 0.7), okno(W / 2 - 18.4, 10, 5, 18), okno(W / 2 - 12.6, 10, 5, 18), lin([[W / 2 - 13, 8], [W / 2 - 13, H - 4]], 0.6)] : [okno(W / 2 - 23, 9, 17, 13)]),
  lenta(W, H - 4, H + 1, '#5a6472'), ...koleso(-W / 2 + 19, H - 6.5, 6.5), ...koleso(dver ? W / 2 - 28 : W / 2 - 20, H - 6.5, 6.5),
];
const [SINIY, ZOLOTO] = ['#4b5a9a', '#ffd95a'];
const etazhi = (H) => pari(7).map((j) => 8 + j * 15.4).filter((y) => y < H - 14);
const stranicy = (W, H) => [fon(W, H, '#fff6e0'), ...pari(6).map((j) => lin([[-7 + j * 2.8, -5], [-7 + j * 2.8, H + 5]], 0.4, '#c9b48a'))];
const torec = ({ a }) => [pryam(-a, -40, a * 2, 80, '#fff6e0', 0), ...pari(6).map((j) => lin([[-a, -7 + j * 2.8], [a, -7 + j * 2.8]], 0.4, '#c9b48a'))];
const ramkaKnigi = (W, H) => [pryam(-W / 2 + 4.5, 4.5, W - 9, H - 9, ZOLOTO, 0.5), pryam(-W / 2 + 6.5, 6.5, W - 13, H - 13, SINIY, 0.5)];
export const YASHCHIKI = {
  avtobus: { imya: 'Автобус', a: 95, b: 38, h: 46, cvet: '#ffc52e', fon: '#dff1e0', risunok: ({ i, W, H }) => (i === 0 ? bokAvtobusa(W, H, true) : i === 2 ? otraz(bokAvtobusa(W, H, false)).concat(slovo('АВТОБУС', 0, 36, 6.4, '#7a3b00'))
    : i === 1 ? [lenta(W, -1, 5, SP), okno(-W / 2 + 3, 7, W - 6, 17, '#9ad4f5', 0.7), lin([[-6, 24], [4, 13]], 0.8), pryam(-9, 31, 18, 5, SP, 0.5), ...zerk([kr(W / 2 - 6, 33, 3.4, '#fff3b0', 0.6)]), lenta(W, H - 6, H + 1, '#5a6472')]
      : [lenta(W, -1, 5, SP), okno(-W / 2 + 7, 8, W - 14, 13, '#9ad4f5', 0.7), pryam(-9, 30, 18, 5, SP, 0.5), ...zerk([pryam(W / 2 - 8, 27, 4, 8, '#e5484d', 0.5)]), lenta(W, H - 6, H + 1, '#5a6472')]),
    verh: () => [pryam(-90, -60, 180, 120, SP, 0), ...[-24, 24].map((x) => pryam(x - 9, -9, 18, 18, '#dfe7ee', 0.6))] },
  dom: { imya: 'Многоэтажка', a: 50, b: 38, h: 130, uzkaya: true, cvet: '#f2c48d', fon: '#dcecf9', risunok: ({ i, W, H }) => [
    ...etazhi(i ? H + 12 : H - 10).flatMap((y, j) => (W > 45 ? [-19, -5, 9] : [-13, 3]).flatMap((x, m) => [okno(x, y, 10, 10, (i * 3 + j * 5 + m * 2) % 4 === 1 ? '#ffe07a' : '#9ad4f5'), lin([[x + 5, y], [x + 5, y + 10]], 0.4)])),
    ...(i === 0 ? [pryam(-22, 111, 11, 9, '#9ad4f5'), pryam(11, 111, 11, 9, '#9ad4f5'), pryam(-8, 107, 16, 26, '#7a4a2a', 0.6), lin([[0, 107], [0, H]], 0.5), pryam(-10, 103, 20, 4, '#5a6472')] : []), lenta(W, H - 4, H + 1, '#a8744a')],
    verh: () => [pryam(-21, -15, 42, 30, '#8a94a0', 0.6), pryam(-14, -9, 12, 10, '#c9d0d8', 0.5), kr(11, 3, 5, '#dfe7ee', 0.5), kr(11, 3, 1.6, '#5a6472', 0.3)] },
  akvarium: { imya: 'Аквариум', a: 90, b: 40, h: 55, cvet: '#8fd4f2', fon: '#fdeed2', risunok: ({ i, W, H }) => [
    pryam(-W, -5, W * 2, 12, '#d9f1fb', 0), lin([[-W, 7], [W, 7]], 0.7, SP), lenta(W, H - 9, H + 1, '#f3d08c'),
    ...(W > 60 ? [vodorosl(-36, H - 5, 28, '#5cb85c'), vodorosl(-30, H - 5, 19, '#3f9656'), vodorosl(35, H - 5, 31, '#3f9656'), vodorosl(29, H - 5, 17, '#5cb85c'), ...rybka(-10, 21, 1.35, '#ff9f2e', i ? -1 : 1), ...rybka(15, 33, 1.1, '#e5677a', i ? 1 : -1), ...rybka(17, 16, 0.8, '#ffd200', 1), mn([[-12, H - 4], [-12, H - 13], [-8, H - 13], [-8, H - 16], [-3, H - 16], [-3, H - 13], [2, H - 13], [2, H - 4]], '#c9b8f4', 0.5), arka(-5, H - 11, 4.4, 7, '#5c4484', 0.4)]
      : [vodorosl(-12, H - 5, 25, '#3f9656'), vodorosl(12, H - 5, 17, '#5cb85c'), ...rybka(2, 24, 1.1, i === 1 ? '#c9b8f4' : '#ff8fc0', i === 1 ? 1 : -1)]),
    ...[[-0.18, 14, 1.4], [-0.16, 10.4, 1], [0.3, 27, 1.5], [0.32, 22.6, 1]].map(([k, y, r]) => kr(k * W, y, r, '#eaf8fe', 0.35)), ...[-0.42, -0.24, 0.08, 0.27, 0.41].map((k, j) => el(k * W, H - 3.6 + (j % 2), 2.6, 1.5, ['#d9a45b', '#fff3dc'][j % 2], 0.35))],
    verh: ({ a, b }) => [pryam(-a, -b, a * 2, b * 2, SINIY, 0), pryam(-a / 2 + 5, -b / 2 + 5, a - 10, b - 10, '#d9f1fb', 0.6), ...rybka(-14, 2, 1.1, '#ff9f2e'), ...rybka(18, -4, 0.9, '#e5677a', -1)] },
  chemodan: { imya: 'Чемодан', a: 90, b: 35, h: 62, cvet: '#b9743f', fon: '#e3f1fa', risunok: ({ i, W, H }) => (W > 60 ? [
    ...zerk([pryam(24, -2, 8, H + 4, '#7a4a2a', 0.6), pryam(22.6, 12, 10.8, 8, ZOLOTO, 0.6), pryam(26, 14.6, 4, 2.8, '#7a4a2a', 0.4), mn([[45.5, H + 0.5], [33.5, H + 0.5], [45.5, H - 11.5]], '#7a4a2a'), mn([[45.5, -0.5], [33.5, -0.5], [45.5, 11.5]], '#7a4a2a')]),
    ...(i ? [kr(0, 30, 13, '#8ed16f', 0.6), zvezda(0, 30, 8, '#ffd200')] : [pryam(-17, 8, 20, 14, '#9ad4f5', 0.5), kr(-11, 13, 2.8, '#ffd200', 0.4), mn([[-17, 22], [-9, 15], [-3, 20], [0, 17.4], [3, 22]], '#5cb85c', 0.4), kr(9, 35, 9, '#ffb0c4', 0.5), serdce(9, 35.4, 5.4, '#e5484d'), mn([[-18, 46], [-6, 42], [-3, 50], [-15, 54]], '#ffe07a', 0.5), zvezda(-10.4, 48, 2.8, '#e5007d')])]
    : [lin([[-W / 2, H / 2], [W / 2, H / 2]], 0.8, '#7a4a2a'), kr(0, H / 2, 5, ZOLOTO, 0.5), ...zerk([mn([[W / 2 + 0.5, -0.5], [W / 2 - 9, -0.5], [W / 2 + 0.5, 9]], '#7a4a2a'), mn([[W / 2 + 0.5, H + 0.5], [W / 2 - 9, H + 0.5], [W / 2 + 0.5, H - 9]], '#7a4a2a')])]),
    verh: () => [...zerk([pryam(24, -30, 8, 60, '#7a4a2a', 0.6)]), lin([[-60, 0], [60, 0]], 0.8, '#7a4a2a'), mn([[-13, 4], [-13, -4], [13, -4], [13, 4], [9, 4], [9, 0], [-9, 0], [-9, 4]], '#5b3a22', 0.6)] },
  kniga: { imya: 'Книга-тайник', a: 65, b: 20, h: 90, yaw: 30, cvet: SINIY, fon: '#efe6fa', risunok: ({ i, W, H }) => (i === 0 ? [
    ...ramkaKnigi(W, H), slovo('СКАЗКИ', 0, 21, 10, ZOLOTO), kr(0, 51, 17, '#2f3f7a', 0.6), gl([[4, 38], [-7, 43], [-9, 53], [-1, 62], [9, 61], [0, 57], [-2, 48]], '#ffe07a', 0.5), ...[[8, 45, 3.2], [10, 54, 2.2], [3, 41, 1.6]].map(([x, y, r]) => zvezda(x, y, r, '#ffd200')), ...zerk([zvezda(21, 77, 3.6, ZOLOTO)]), zvezda(0, 77, 4.6, ZOLOTO)]
    : i === 3 ? [...[8, 15, 72, 79].map((y) => lenta(W, y, y + 3, ZOLOTO)), zvezda(0, 34, 5.4, ZOLOTO), zvezda(0, 55, 5.4, ZOLOTO)]
      : i === 2 ? [...ramkaKnigi(W, H), zvezda(0, 45, 12, ZOLOTO)] : stranicy(W, H)),
    verh: torec, dno: torec },
  moloko: { imya: 'Пакет молока', a: 50, b: 45, h: 95, uzkaya: true, cvet: SP, fon: '#fdeef4', risunok: ({ i, W, H }) => [
    lenta(W, 0, 12, '#3f9fdc'), mn([[-W, H + 2], [-W, 72], ...pari(41).map((j) => [-W / 2 + (W * j) / 40, 71 + 3 * cos((2 * PI * j) / 40)]), [W, 72], [W, H + 2]], '#8ed16f', 0.6),
    ...(i % 2 ? [slovo('МОЛОКО', 0, 25, 8.4, '#2f6fb0'), pryam(-8, 36, 16, 27, SP, 0.6), pryam(-8, 44, 16, 19, '#dff1fb', 0.5), ...zerk([kr(3.2, 52, 0.9, CH, 0)]), duga(0, 53.4, 3, 0.3, PI - 0.3, 0.7), ...[[-13, 84], [12, 80], [2, 88]].map(([x, y]) => zvezda(x, y, 3, SP, 0, 0.5, 6))]
      : [slovo('МОЛОКО', 0, 25, 9.4, '#2f6fb0'), ...zerk([gl([[11, 40], [20, 36], [21, 42], [12, 47]], '#f2f2f2', 0.5), gl([[6, 36], [9, 29.5], [11, 37]], '#f7dcb4', 0.5)]), simm([[0, 34], [11, 36], [13, 46], [11, 60], [0, 63]], SP, 0.6), gl([[3, 34.6], [11, 36], [13, 46], [7, 50], [2, 44]], '#8a94a0', 0.4), simm([[0, 53], [9, 54], [11.5, 60], [7, 67], [0, 68]], '#ffb0c4', 0.6), ...zerk([...glaz(5.6, 46, 2.3), el(3.8, 60, 1.2, 1.7, '#a8506a', 0)]), duga(0, 61, 4.4, 0.4, PI - 0.4, 0.6)])],
    verh: ({ a, b }) => [pryam(-a, -b, a * 2, b * 2, '#3f9fdc', 0), kr(0, 0, 11, SP, 0.6), kr(0, 0, 7.6, '#e5484d', 0.6), ...pari(12).map((j) => lin([[7.6 * cos((PI * j) / 6), 7.6 * sin((PI * j) / 6)], [6 * cos((PI * j) / 6), 6 * sin((PI * j) / 6)]], 0.4))] },
};
