// Рисунки на цилиндре. x идёт по окружности от середины рисунка, y вниз от верхнего края, размеры в миллиметрах.
// Тот же рисунок ложится и на лист, и на готовый цилиндр. У стаканчиков есть только нижнее дно.
import { listy, sobrat, svgLista } from '../../site/js/engine/razvertki.js';
import { duga, el, gl, kr, lin, mn, simm, zerk, zvezda } from './konusy.mjs';
import { sheet } from './listy.mjs';
import { polozhit, pryam } from './piramidy.mjs';
import { telo } from './razvertki-listy.mjs';

const { PI, sin, cos, min, max, abs, floor } = Math;
const [CH, SP] = ['#222222', '#fffefe'];
const pari = (n) => Array.from({ length: n }, (_, i) => i);
const sdvinut = (l, dx, dy = 0) => l.map((q) => (q.p ? { ...q, p: q.p.map(([x, y]) => [x + dx, y + dy]) } : { ...q, l: q.l.map(([x, y]) => [x + dx, y + dy]) }));

const obrazec = (k) => sobrat('cilindr', { d: k.d, h: k.h }, { dno: k.stakan ? 'niz' : true });
/** Рисунок, повторённый через шов: то, что вышло за край листа, продолжается с другой стороны. */
const sobrano = (k) => { const L = PI * k.d; return k.risunok({ L, H: k.h }).flatMap((q) => (q.krugom ? [q] : [-L, 0, L].flatMap((s) => sdvinut([q], s)))); };

let nomer = 5000;
const cm = (v) => String(v / 10).replace('.', ',');
export function listCilindra(k, chb) {
  const net = obrazec(k);
  const L = PI * k.d;
  const risunki = polozhit(sobrano(k), ([x, y]) => [x + L / 2, y], [[0, 0], [L, 0], [L, k.h], [0, k.h]], chb);
  // Рисунок на кругах: середина круга в точке (0, 0)
  const krugi = net.chert.oblasti.slice(1).map((o) => [0, 1].map((j) => o.reduce((s, q) => s + q[j], 0) / o.length));
  krugi.forEach((c, i) => { const chto = [k.verh, k.dno][k.stakan ? 1 : i]; if (chto) risunki.push(...polozhit(chto(k.d / 2), ([x, y]) => [c[0] + x, c[1] + y], pari(48).map((j) => [c[0] + (k.d / 2) * cos((PI * j) / 24), c[1] + (k.d / 2) * sin((PI * j) / 24)]), chb)); });
  return listy(net.chert, { cvet: chb ? '' : k.cvet, risunki, sRazmerami: false, podpis: `${k.imya}: ширина ${cm(k.d)} см, высота ${cm(k.h)} см` }).map((l) => sheet({ w: l.W, h: l.H }, svgLista(l, nomer++), false));
}
/** Рисунок для готового цилиндра: полоска → что на ней. Средняя полоска стоит посередине рисунка. */
function naFigure(k, net, chb) {
  const fig = sobrano(k);
  const L = PI * k.d;
  const w = L / net.gladko;
  const out = {};
  const polosy = net.G.slice(0, net.gladko).map(({ p }, i) => ({ i, p, x: min(...p.map((q) => q[0])), y: min(...p.map((q) => q[1])), dx: max(...p.map((q) => q[0])) - min(...p.map((q) => q[0])) })).sort((a, b) => a.x - b.x);
  polosy.forEach((s, j) => {
    const x0 = -L / 2 + j * w;
    const zdes = fig.filter((q) => { const X = (q.p ?? q.l).map((t) => t[0]); return max(...X) > x0 && min(...X) < x0 + w; });
    out[s.i] = polozhit(zdes, ([x, y]) => [s.x + ((x - x0) * s.dx) / w, s.y + y], s.p, chb, 0);
  });
  if (k.verh) { const p = net.G[net.gladko + 1].p; const c = [0, 1].map((j) => p.reduce((s, q) => s + q[j], 0) / p.length); out[net.gladko + 1] = polozhit(k.verh(k.d / 2), ([x, y]) => [c[0] + x, c[1] + y], p, chb); }
  return out;
}
export const naStole = (k, x, y, w, h, { chb, ...o } = {}) => { const net = obrazec(k); return telo(net, x, y, w, h, { yaw: k.yaw ?? 0, pitch: 16, cvet: chb ? '#ffffff' : k.cvet, risunki: naFigure(k, net, chb), vniz: true, ...o }); };
export const kartCilindra = (k, chb) => `<rect width="100" height="100" fill="${chb ? '#f6f5f1' : k.fon}"/><ellipse cx="54" cy="90" rx="${k.d / k.h > 0.6 ? 36 : 26}" ry="5" fill="#0000001c"/>${naStole(k, 7, 4, 86, 90, { chb })}`;

/* ---------- Чем рисуем ---------- */
const krugom = (l) => l.map((q) => ({ ...q, krugom: true }));
/** Пояс вокруг всего цилиндра, края можно сделать волной. */
const poyas = (k, y1, y2, fill, { verh = () => 0, niz = () => 0, lw = 0.5 } = {}) => { const L = PI * k; const X = pari(181).map((i) => -L / 2 - 1 + ((L + 2) * i) / 180); return krugom([mn([...X.map((x) => [x, y1 + verh(x)]), ...X.map((x) => [x, y2 + niz(x)]).reverse()], fill, lw)]); };
/** Волна, целое число раз укладывается в окружность. */
const volna = (k, n, h, f = 0) => (x) => h * abs(sin((n * x) / k + f));
const ryad = (k, n, y, chto, sdvig = 0) => pari(n).flatMap((i) => sdvinut(chto(i), PI * k * ((i + sdvig) / n - 0.5 + 0.5 / n), y));
const shchyoki = (x, y, r = 4) => zerk([el(x, y, r, r * 0.65, '#ffb0c4', 0)]);
const st = (d, h, o) => ({ d, h, stakan: true, ...o });
const planeta = (r, cv, kolco) => [...(kolco ? [el(0, 0, r * 1.75, r * 0.5, '#ffd95a', 0.5, -0.35)] : []), kr(0, 0, r, cv), ...(kolco ? [duga(0, 0, r * 0.62, PI * 1.05, PI * 1.45, 0.8, SP)] : [kr(-r * 0.3, -r * 0.25, r * 0.22, '#fff3dc', 0.35), kr(r * 0.35, r * 0.3, r * 0.16, '#fff3dc', 0.35)])];
const KARANDASHI = ['#e5484d', '#ff9f2e', '#ffd200', '#5cb85c', '#3f9fdc', '#a878d8', '#ff8fc0', '#7bd0c5'];

export const CILINDRY = {
  kot: st(70, 100, { imya: 'Стаканчик «Кот»', cvet: '#f6a94e', fon: '#e3f1fa', risunok: ({ L, H }) => [
    ...zerk([mn([[9, 30], [28, 27], [27, 5]], '#f6a94e'), mn([[13.5, 26], [24.5, 24.5], [24, 11.5]], '#ffc9cf', 0.4)]),
    ...[-1, 0, 1].map((i) => mn([[i * 6 - 1.8, 26], [i * 6 + 1.8, 26], [i * 6.4, 37 - abs(i) * 2]], '#d9812a', 0.4)),
    ...zerk([el(12.5, 46, 5.8, 7, SP), el(12, 47, 3.3, 5, CH, 0.2), kr(10.8, 44.6, 1.3, SP, 0)]), ...shchyoki(21, 57),
    simm([[0, 53], [7, 54], [11, 60], [6, 66], [0, 66.5]], '#fff1dd', 0.4), simm([[0, 57.5], [3.4, 55], [0, 54.4]], '#e5677a'), lin([[0, 57.5], [0, 60.5]], 0.6), duga(-2.6, 60, 2.6, 0.1, PI - 0.4, 0.7), duga(2.6, 60, 2.6, 0.4, PI - 0.1, 0.7),
    ...zerk([lin([[13, 59], [31, 56]], 0.5), lin([[13, 61.5], [31, 62.5]], 0.5)]),
    simm([[0, 74], [11, 77], [15, 90], [11, H + 6], [0, H + 8]], '#fff1dd'), ...zerk([el(15, H - 3, 9, 6, '#f6a94e'), lin([[12.5, H - 5], [12.5, H]], 0.6), lin([[17.5, H - 5], [17.5, H]], 0.6)]),
    ...[-1, 1].flatMap((z) => [40, 54, 68].map((y, i) => mn([[z * (52 + i * 3), y - 2.6], [z * 82, y - 1], [z * 82, y + 3], [z * (52 + i * 3), y + 1.6]], '#d9812a', 0.4))),
    gl([[L / 2 - 4, H + 4], [L / 2 - 5, 74], [L / 2 - 12, 62], [L / 2 - 8, 50], [L / 2 + 2, 55], [L / 2 + 6, 70], [L / 2 + 5, H + 4]], '#d9812a'),
  ] }),
  sova: st(70, 100, { imya: 'Стаканчик «Сова»', cvet: '#8d6fb8', fon: '#fbeede', risunok: ({ H }) => [
    ...poyas(70, 0, 12, '#6f549a', { niz: volna(70, 16, 4) }),
    simm([[0, 50], [19, 54], [28, 74], [25, 92], [0, H + 6]], '#e9def7'),
    ...[[66, 3], [75, 4], [84, 5], [93, 4]].flatMap(([y, n]) => pari(n).map((i) => duga((i - (n - 1) / 2) * 9, y, 3.6, 0.15, PI - 0.15, 0.8, '#8d6fb8'))),
    ...zerk([mn([[3, 24], [30, 9], [24, 27]], '#6f549a'), kr(13, 36, 13.4, SP), kr(11.6, 37, 8.4, '#ffb52e'), kr(11, 37, 4.8, CH, 0), kr(9.2, 35, 1.7, SP, 0), gl([[33, 48], [44, 54], [47, 74], [40, 92], [33, 80]], '#6f549a'), ...[60, 70, 80].map((y) => duga(39.5, y, 4, 0.5, PI - 0.5, 0.7, '#e9def7'))]),
    simm([[0, 41], [4.6, 46.5], [0, 56]], '#ff9f2e'), ...zerk([5, 10.5, 16].map((x) => el(x, H - 1.5, 2.9, 4.6, '#ff9f2e'))),
    ...[0, 1, 2, 3].flatMap((i) => pari(5).map((j) => duga(((i % 2) * 6.5 + (j - 2) * 13) + PI * 35, 30 + i * 15, 4.4, 0.15, PI - 0.15, 0.8, '#5c4484'))),
  ] }),
  robot: st(70, 100, { imya: 'Стаканчик «Робот»', cvet: '#9fd3e8', fon: '#ffeede', risunok: ({ L, H }) => [
    pryam(-31, 14, 62, 44, '#d9e2ea', 0.7), ...[[-28, 17], [28, 17], [-28, 55], [28, 55]].map(([x, y]) => kr(x, y, 1.3, '#8e9aa6', 0.4)),
    ...zerk([kr(13.5, 31, 8, SP, 0.7), kr(13.5, 31, 4.4, '#2f7fc4'), kr(12, 29.4, 1.4, SP, 0), pryam(31, 27, 6, 14, '#e5484d', 0.6)]), pryam(-15, 44.5, 30, 8.5, '#2b3a4a', 0.6), ...pari(5).map((i) => pryam(-13 + i * 5.4, 46.5, 4, 4.5, '#ffd95a', 0.3)),
    lin([[0, 14], [0, 6]], 1.4), kr(0, 5, 3.2, '#ffd200'), pryam(-20, 64, 40, 28, '#ffffff', 0.7), kr(-11, 73, 4, '#e5484d'), kr(0, 73, 4, '#ffd200'), kr(11, 73, 4, '#5cb85c'),
    lin([[-15, 85], [-8, 85], [-5, 80], [-1, 89], [3, 82], [6, 85], [15, 85]], 1, '#e5007d'),
    ...zerk([pryam(26, 66, 14, 8, '#d9e2ea', 0.6), kr(43, 70, 6, '#8e9aa6'), kr(43, 70, 2.4, SP, 0.4)]),
    ...[-1, 1].flatMap((z) => [[62, 30, 9], [79, 46, 6.5], [66, 62, 5.5], [84, 80, 8]].flatMap(([x, y, r]) => [mn(pari(32).map((i) => { const q = i % 4 < 2 ? r : r * 0.76; return [z * x + q * cos((PI * i) / 16), y + q * sin((PI * i) / 16)]; }), ['#ffd95a', '#f2b6c6', '#b7e0a8', '#c9b8f4'][(floor(x) + (z > 0 ? 1 : 0)) % 4]), kr(z * x, y, r * 0.3, '#9fd3e8')])),
    ...poyas(70, H - 5, H + 1, '#2f7fc4'),
  ] }),
  kosmos: st(70, 100, { imya: 'Стаканчик «Космос»', cvet: '#2f3f7a', fon: '#fdeef4', risunok: ({ L }) => [
    ...pari(70).map((i) => kr(L * ((i * 0.618) % 1) - L / 2, 4 + 92 * ((i * 0.7549 + 0.13) % 1), 0.7 + (i % 3) * 0.35, SP, 0.2)),
    ...sdvinut([gl([[0, -26], [9, -12], [10, 8], [7, 18], [-7, 18], [-10, 8], [-9, -12]], '#f2f5f9'), gl([[0, -26], [6.8, -16], [0, -13.5], [-6.8, -16]], '#e5484d'), kr(0, -3, 5, '#9ad8f7'), kr(-1.6, -4.6, 1.3, SP, 0), ...zerk([gl([[9, 6], [17, 18], [16, 24], [7, 18]], '#e5484d')]), gl([[-5.6, 18], [0, 36], [5.6, 18]], '#ff9f2e', 0.5), gl([[-2.6, 18.4], [0, 28], [2.6, 18.4]], '#ffe07a', 0.3)], 0, 40),
    ...sdvinut(planeta(13, '#ff9b6b', true), 46, 28), ...sdvinut(planeta(10, '#7bd0c5'), -44, 24), ...sdvinut(planeta(8, '#ff8fc0'), 40, 76), ...sdvinut(planeta(14, '#ffd95a'), -50, 72), ...sdvinut(planeta(11, '#9adbd0', true), 86, 62), ...sdvinut(planeta(9, '#c9b8f4'), 82, 22),
    ...[[-22, 14, 4.4], [23, 12, 3.6], [-24, 86, 4], [20, 88, 4.6], [62, 90, 4], [-74, 42, 4.4], [66, 48, 3.6], [-80, 90, 4]].map(([x, y, r]) => zvezda(x, y, r, '#ffd200')),
  ] }),
  karandashi: st(70, 100, { imya: 'Стаканчик «Карандаши»', cvet: '#e9f5ff', fon: '#e4f4dc', risunok: ({ L, H }) => pari(16).flatMap((i) => { const w = L / 16; const x = -L / 2 + i * w; const y = 26 + [0, 7, 3, 10][i % 4]; const c = KARANDASHI[i % 8]; return [
    mn([[x, y], [x + w / 2, y - 20], [x + w, y]], '#f7dcb4'), mn([[x + w * 0.36, y - 14.4], [x + w / 2, y - 20], [x + w * 0.64, y - 14.4]], c), mn([[x, y], [x + w / 6, y + 2.6], [x + w / 3, y], [x + w / 2, y + 2.6], [x + (w * 2) / 3, y], [x + (w * 5) / 6, y + 2.6], [x + w, y], [x + w, H + 1], [x, H + 1]], c), lin([[x + w / 3, y + 1], [x + w / 3, H]], 0.45), lin([[x + (w * 2) / 3, y + 1], [x + (w * 2) / 3, H]], 0.45)]; }) }),
  monstrik: st(70, 100, { imya: 'Стаканчик «Монстрик»', cvet: '#7ac86a', fon: '#efe6fa', risunok: ({ L, H }) => [
    ...poyas(70, 0, 7, '#5aa94c', { niz: (x) => 6 * abs(sin((x * 11) / 70)) + 2 * abs(cos((x * 22) / 70)) }),
    kr(0, 34, 15.5, SP, 0.7), kr(0, 35, 9, '#ffb52e'), kr(0, 35, 5, CH, 0), kr(-2.4, 32.4, 1.9, SP, 0), ...zerk([kr(24, 28, 7, SP, 0.6), kr(23, 28.6, 3.2, CH, 0), kr(21.9, 27.4, 1.1, SP, 0)]),
    mn([...pari(17).map((i) => [-25 + (50 * i) / 16, 56 + 3 * sin((PI * i) / 16)]), ...pari(17).map((i) => [25 * cos((PI * i) / 16), 56 + 21 * sin((PI * i) / 16)])], '#7a2230', 0.7),
    ...[-17, -8.5, 0, 8.5, 17].map((x) => mn([[x - 3.6, 57.4], [x + 3.6, 57.4], [x, 64.6]], SP)), gl([[-9, 73], [0, 68], [9, 73], [0, 77.4]], '#ff8fa8', 0.4),
    ...[[-38, 48, 5], [-46, 66, 3.6], [-36, 82, 4.4], [39, 52, 4], [47, 72, 5.4], [36, 86, 3.4], [L / 2, 30, 7], [L / 2 - 17, 50, 4], [L / 2 + 14, 62, 5], [L / 2 - 10, 80, 6], [62, 28, 4.6], [-64, 26, 5]].map(([x, y, r]) => el(x, y, r, r * 0.85, '#a5e08f', 0.4)),
    ...poyas(70, H - 4, H + 1, '#5aa94c'),
  ] }),
  mayak: { d: 50, h: 150, imya: 'Маяк', cvet: SP, fon: '#cfe9f7', risunok: ({ H }) => [
    ...[34, 72, 110].flatMap((y) => poyas(50, y, y + 19, '#e5484d')), ...poyas(50, 0, 26, '#ffe9a0'), ...pari(12).flatMap((i) => krugom([lin([[-PI * 25 + (i * PI * 50) / 12, 0], [-PI * 25 + (i * PI * 50) / 12, 26]], 0.9)])), kr(0, 13, 6.6, '#ffb52e'),
    ...poyas(50, 26, 32, '#5a6472'), ...poyas(50, 0, 4, '#5a6472'),
    ...[[0, 62], [-26, 98], [28, 90]].flatMap(([x, y]) => [mn([[x - 4, y + 7], [x - 4, y - 2], ...pari(9).map((i) => [x - 4 * cos((PI * i) / 8), y - 2 - 4 * sin((PI * i) / 8)]), [x + 4, y + 7]], '#8ec5ec'), lin([[x, y - 6], [x, y + 7]], 0.5), lin([[x - 4, y], [x + 4, y]], 0.5)]),
    mn([[-8.5, H + 1], [-8.5, 128], ...pari(13).map((i) => [-8.5 * cos((PI * i) / 12), 128 - 8.5 * sin((PI * i) / 12)]), [8.5, H + 1]], '#7a4a2a', 0.6), lin([[0, 119.5], [0, H]], 0.5), kr(3, 136, 1.1, '#ffd200', 0.3),
    ...poyas(50, H - 6, H + 1, '#8a94a0', { verh: volna(50, 14, -2.4) }),
  ], verh: (r) => [kr(0, 0, r + 2, '#e5484d', 0), ...pari(8).map((i) => lin([[0, 0], [r * cos((PI * i) / 4), r * sin((PI * i) / 4)]], 0.6)), kr(0, 0, 4, '#ffd200')] },
  baraban: { d: 85, h: 60, imya: 'Барабан', cvet: '#e5484d', fon: '#fff3d0', risunok: ({ L, H }) => [
    ...pari(10).flatMap((i) => { const w = L / 10; const x = -L / 2 + i * w; return [lin([[x, 9], [x + w / 2, H - 9]], 1.6, '#ffd95a'), lin([[x + w / 2, H - 9], [x + w, 9]], 1.6, '#ffd95a')]; }),
    ...ryad(85, 10, 24, () => [zvezda(0, 0, 5, '#ffd200')]), ...poyas(85, 0, 9, '#2f7fc4'), ...poyas(85, H - 9, H + 1, '#2f7fc4'), ...ryad(85, 20, 4.5, () => [kr(0, 0, 1.6, SP, 0.4)]), ...ryad(85, 20, H - 4.5, () => [kr(0, 0, 1.6, SP, 0.4)]),
  ], verh: (r) => [kr(0, 0, r + 2, '#fff6e0', 0), kr(0, 0, r - 4, '#fffdf4', 0.6)] },
};

/* ---------- Шляпа-цилиндр: стенка с верхом на одном листе, поля на другом ---------- */
const D = 85; // ширина тульи, высота 6,5 см, поля до 16,5 см
const POLYA = 165;
export const SHLYAPA = { d: D, h: 65, imya: 'Шляпа-цилиндр', cvet: '#4b5a9a', risunok: ({ H }) => [
  ...poyas(D, H - 18, H - 4, '#e5484d'), ...ryad(D, 12, 22, (i) => [zvezda(0, 0, i % 2 ? 4 : 6, '#ffd200')]), mn([[-9, H - 19.5], [9, H - 19.5], [9, H - 2.5], [-9, H - 2.5]], '#ffd200', 0.7), mn([[-5, H - 15.5], [5, H - 15.5], [5, H - 6.5], [-5, H - 6.5]], '#e5484d', 0.7),
] };
const shlyapa = () => { const net = sobrat('cilindr', { d: D, h: SHLYAPA.h }); const { chert } = net; return { ...net, chert: { ...chert, zalivka: chert.zalivka.slice(0, 2), rez: chert.rez.slice(0, 2), oblasti: chert.oblasti.slice(0, 2) } }; };
export function listShlyapy(chb) {
  const L = PI * D;
  const risunki = polozhit(sobrano(SHLYAPA), ([x, y]) => [x + L / 2, y], [[0, 0], [L, 0], [L, SHLYAPA.h], [0, SHLYAPA.h]], chb);
  const [x, y] = [105, 112];
  const c = chb ? '#ffffff' : SHLYAPA.cvet;
  return [...listy(shlyapa().chert, { cvet: chb ? '' : SHLYAPA.cvet, risunki, sRazmerami: false, podpis: 'Шляпа-цилиндр, лист 1 из 2: стенка и верх' }).map((l) => sheet({ w: l.W, h: l.H }, svgLista(l, nomer++), false)),
    sheet({ w: 210, h: 297 }, `<circle cx="${x}" cy="${y}" r="${POLYA / 2}" fill="${c}" stroke="#222" stroke-width=".45"/><circle cx="${x}" cy="${y}" r="${D / 2}" fill="#fff" stroke="#222" stroke-width=".45"/>${[['Поля шляпы, лист 2 из 2', 214, 6], ['Вырежьте середину. Наденьте поля на стенку снизу, зубчики отогните наружу', 226, 4.4], ['и приклейте к полям снизу. Готовую шляпу прикрепите к ободку для волос', 233, 4.4], ['двумя полосками бумаги или резинкой.', 240, 4.4]].map(([t, v, r]) => `<text x="105" y="${v}" style="font-size:${r}px;text-anchor:middle">${t}</text>`).join('')}`)];
}
/** Готовая шляпа: ширина тульи w, cx и niz — середина нижнего края. */
export const shlyapaNaStole = (cx, niz, w, chb) => {
  const pitch = 20;
  const [s, c, k] = [sin((pitch * PI) / 180), cos((pitch * PI) / 180), w / D];
  const net = shlyapa();
  const [rx, ry] = [(POLYA / 2) * k, (POLYA / 2) * k * s];
  const h = (SHLYAPA.h * c + D * s) * k;
  return `<ellipse cx="${cx}" cy="${niz}" rx="${rx}" ry="${ry}" fill="${chb ? '#ffffff' : '#44528c'}" stroke="#222" stroke-width="${0.02 * w}"/>${telo(net, cx - w / 2 - 1.5, niz + (D / 2) * s * k - h - 1.5, w + 3, h + 3, { yaw: 0, pitch, cvet: chb ? '#ffffff' : SHLYAPA.cvet, risunki: naFigure(SHLYAPA, net, chb) })}`;
};
export const kartShlyapy = (chb) => `<rect width="100" height="100" fill="${chb ? '#f6f5f1' : '#fdeed2'}"/><ellipse cx="54" cy="79" rx="43" ry="14" fill="#0000001c"/>${shlyapaNaStole(50, 74, 44, chb)}`;
