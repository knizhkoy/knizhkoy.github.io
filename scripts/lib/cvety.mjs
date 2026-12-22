// Цветы для страниц «Цветы из бумаги» и «8 Марта»: сверху, сбоку и на стебле. Фигуры — как в kontury.mjs, лепестки — из site/js/engine/cvetok.js.
import { f, figura, krugT, krivaya, povernut, put, skruglit } from './kontury.mjs';
import { cv, klip, lico, o } from './ukrasheniya.mjs';
import { venchik } from '../../site/js/engine/cvetok.js';

export const [LIST, LIST2, STEB] = ['#4fae5a', '#3b9149', '#5cb85c'];
const linii = (d) => (m, lw) => `<path d="${d}" fill="none" ${o(lw * 0.8)} opacity="${m === 'cvet' ? 0.45 : 0.8}"/>`;
const T = (p, c, sverhu) => ({ d: put(p), c, sverhu });
const sdvig = (p, x, y) => p.map(([a, b]) => [a + x, b + y]);
const tochka = (x, y, r, c, m, lw) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${cv(m, c)}" ${o(lw)}/>`;
const polyar = (r, a) => [r * Math.sin((a * Math.PI) / 180), -r * Math.cos((a * Math.PI) / 180)];

/** Слой лепестков; zhil: [от, до] — прожилка посередине лепестка в долях R. */
const sloy = (opt, c, zhil) => venchik(opt).map((p, i) => { const a = (opt.a0 ?? 0) + (i * 360) / opt.n; const [q, w] = [polyar(opt.R * (zhil?.[0] ?? 0), a), polyar(opt.R * (zhil?.[1] ?? 0), a)]; return T(p, Array.isArray(c) ? c[i % c.length] : c, zhil && linii(`M${f(q[0])} ${f(q[1])}L${f(w[0])} ${f(w[1])}`)); });
const krugl = (r, c, sverhu, n = 48) => T(krugT(0, 0, r, r, n), c, sverhu);
/** Точки по кругам: [радиус круга, сколько, радиус точки]. */
const semechki = (krugi, c) => (m, lw) => krugi.map(([r, n, q], j) => Array.from({ length: n }, (_, i) => { const [x, y] = polyar(r, (i * 360) / n + j * 17); return tochka(x, y, q, c, m, lw * 0.55); }).join('')).join('');
const tychinki = (n, r1, r2, c, a0 = 0) => (m, lw) => Array.from({ length: n }, (_, i) => { const [p, q] = [polyar(r1, a0 + (i * 360) / n), polyar(r2, a0 + (i * 360) / n)]; return `<path d="M${f(p[0])} ${f(p[1])}L${f(q[0])} ${f(q[1])}" ${o(lw * 0.8)}/>${tochka(q[0], q[1], 1.9, c, m, lw * 0.8)}`; }).join('');

/* ---------- Вид сверху: внешний радиус 50 ---------- */
const VOLNA = (r, n, a) => Array.from({ length: 96 }, (_, i) => { const u = (i * 360) / 96; return polyar(r * (1 + a * Math.cos((n * u * Math.PI) / 180)), u); });
/** Вьюнок в середине розы. */
const vitok = (m, lw) => `<path d="M0 1C-4 1 -5 -5 0 -6C7 -7 9 1 5 6C0 11 -10 9 -11 1C-12 -8 -5 -14 3 -13" fill="none" ${o(lw)}/>`;
const KRUGLYE = (n, c) => [...sloy({ n, forma: 'kruglye', R: 50 }, c, [0.36, 0.62]), krugl(13, '#ffd23f', semechki([[7, 7, 1.3], [0, 1, 1.5]], '#e09a1a'))];
const AG = (cx, cy, rx, ry, a) => povernut(krugT(cx, cy, rx, ry, 44), a, [cx, cy]);

export const SVERHU = {
  romashka: ['Ромашка', 'ромашки', () => [...sloy({ n: 13, forma: 'uzkie', R: 50, r0: 6, W: 18.5 }, '#fff', [0.42, 0.74]), krugl(13.5, '#ffd23f', semechki([[9.5, 12, 1.1], [5, 7, 1.1], [0, 1, 1.2]], '#e09a1a'))]],
  'romashka-prostaya': ['Ромашка, 8 лепестков', 'ромашки с восемью лепестками', () => [...sloy({ n: 8, forma: 'uzkie', R: 50, r0: 5, W: 27 }, '#fff', [0.42, 0.72]), krugl(14, '#ffd23f', semechki([[8.5, 9, 1.3], [3.4, 4, 1.3]], '#e09a1a'))]],
  'pyat-lepestkov': ['5 лепестков', 'цветка с пятью лепестками', () => KRUGLYE(5, '#ff9cc0')],
  'shest-lepestkov': ['6 лепестков', 'цветка с шестью лепестками', () => KRUGLYE(6, '#ffb066')],
  'vosem-lepestkov': ['8 лепестков', 'цветка с восемью лепестками', () => KRUGLYE(8, '#b491ea')],
  nezabudka: ['Незабудка', 'незабудки', () => [...sloy({ n: 5, forma: 'kruglye', R: 50, W: 49 }, '#7cb9f2', [0.4, 0.66]), T(venchik({ n: 5, forma: 'ostrye', R: 19, W: 15 }).flat(), '#fff'), krugl(8.5, '#ffd23f', (m, lw) => tochka(0, 0, 3, '#e09a1a', m, lw * 0.7))]],
  yablonya: ['Цветок яблони', 'цветка яблони', () => [...sloy({ n: 5, forma: 'serdechkom', R: 50 }, '#ffd3e2', [0.34, 0.6]), krugl(6, '#c7dd6a', tychinki(10, 6, 17, '#f2a516'))]],
  vasilyok: ['Василёк', 'василька', () => [...sloy({ n: 9, forma: 'zubchatye', R: 50, r0: 4 }, '#4f7df0', [0.36, 0.7]), ...sloy({ n: 9, forma: 'zubchatye', R: 27, r0: 2, a0: 20 }, '#7a5fe0'), krugl(6.5, '#3b2f8f', semechki([[3.4, 5, 0.9]], '#cfc6ff'))]],
  podsolnuh: ['Подсолнух', 'подсолнуха', () => [...sloy({ n: 16, forma: 'ostrye', R: 50, r0: 10, W: 17, a0: 11.25 }, '#f7a823'), ...sloy({ n: 16, forma: 'ostrye', R: 48, r0: 10, W: 16.5 }, '#ffd23f', [0.5, 0.78]), krugl(20.5, '#7a4a24', semechki([[16.6, 20, 1.15], [12, 15, 1.15], [7.4, 9, 1.15], [3, 4, 1.15]], '#c98a4f'))]],
  gerbera: ['Гербера', 'герберы', () => [...sloy({ n: 18, forma: 'uzkie', R: 50, r0: 8, W: 13.5, a0: 10 }, '#f0672f'), ...sloy({ n: 18, forma: 'uzkie', R: 43, r0: 8, W: 11.5 }, '#ff8f4d', [0.5, 0.78]), krugl(14, '#ffd23f', semechki([[11, 18, 1.15]], '#c96a10')), krugl(7.6, '#5a3a22', semechki([[4.4, 7, 0.9]], '#d9a066'))]],
  hrizantema: ['Хризантема', 'хризантемы', () => [...sloy({ n: 18, forma: 'uzkie', R: 50, r0: 6, W: 14.5 }, '#e08ad0', [0.72, 0.88]), ...sloy({ n: 16, forma: 'uzkie', R: 38.5, r0: 5, W: 12.5, a0: 8 }, '#eba2dd', [0.68, 0.86]), ...sloy({ n: 13, forma: 'uzkie', R: 27, r0: 3, W: 10.5 }, '#f5bfe9', [0.6, 0.84]), ...sloy({ n: 8, forma: 'uzkie', R: 16, W: 9, a0: 12 }, '#fbd9f3'), krugl(4.6, '#ffe071')]],
  mak: ['Мак', 'мака', () => [...sloy({ n: 2, forma: 'volnistye', R: 50, W: 74, a0: 90 }, '#d53a35'), ...sloy({ n: 2, forma: 'volnistye', R: 50, W: 72 }, '#f0544f'), krugl(17, '#3a2430', undefined), krugl(8, '#9cc56a', (m, lw) => tychinki(14, 10, 22, '#3a2430')(m, lw) + `<path d="M-6 0H6M0 -6V6M-4.200 -4.200L4.200 4.200M4.200 -4.200L-4.200 4.200" ${o(lw * 0.7)}/>`)]],
  roza: ['Роза', 'розы', () => [...sloy({ n: 5, forma: 'volnistye', R: 50, W: 57 }, '#d93a45'), ...sloy({ n: 5, forma: 'kruglye', R: 38.5, W: 46, a0: 36 }, '#e8505a'), ...sloy({ n: 4, forma: 'kruglye', R: 27, W: 37, a0: 10 }, '#f0676f'), krugl(16.5, '#f58088', vitok)]],
  pion: ['Пион', 'пиона', () => [...sloy({ n: 8, forma: 'volnistye', R: 50, W: 38 }, '#f07fae'), ...sloy({ n: 7, forma: 'volnistye', R: 40, W: 34, a0: 24 }, '#f695bd'), ...sloy({ n: 6, forma: 'volnistye', R: 29.5, W: 29, a0: 8 }, '#fbadcc'), ...sloy({ n: 5, forma: 'volnistye', R: 18.5, W: 21, a0: 30 }, '#ffc8dd'), krugl(5, '#ffe071', semechki([[2.6, 4, 0.8]], '#e09a1a'))]],
  narciss: ['Нарцисс', 'нарцисса', () => [...sloy({ n: 3, forma: 'ostrye', R: 50, W: 37, a0: 60 }, '#fff3b0', [0.4, 0.74]), ...sloy({ n: 3, forma: 'ostrye', R: 50, W: 37 }, '#fff9d6', [0.4, 0.74]), T(VOLNA(18.5, 14, 0.07), '#ff9f43', linii(Array.from({ length: 14 }, (_, i) => { const [p, q] = [polyar(11, (i * 360) / 14), polyar(16.5, (i * 360) / 14)]; return `M${f(p[0])} ${f(p[1])}L${f(q[0])} ${f(q[1])}`; }).join(''))), krugl(9.5, '#e57f1e', (m, lw) => tychinki(5, 0, 5.4, '#ffe071', 20)(m, lw * 0.8))]],
  liliya: ['Лилия', 'лилии', () => { const kr = (a0) => (m, lw) => [[13, -2.4], [17, 2.2], [21, -1.8], [25.5, 1.4]].map(([r, d]) => { const [x, y] = povernut([[d, -r]], a0)[0]; return `<circle cx="${f(x)}" cy="${f(y)}" r=".9" fill="${m === 'cvet' ? '#b8326a' : '#222'}"/>`; }).join('') + linii(put(povernut([[0, -12], [0, -40]], a0), false).replace('Z', ''))(m, lw); return [...[60, 180, 300].map((a) => T(venchik({ n: 1, forma: 'ostrye', R: 50, W: 27, a0: a })[0], '#f59ac0', kr(a))), ...[0, 120, 240].map((a) => T(venchik({ n: 1, forma: 'ostrye', R: 50, W: 32, a0: a })[0], '#ffb8d4', kr(a))), krugl(4.4, '#c7dd6a', tychinki(6, 4, 17, '#c9682a', 30))]; }],
  'anyutiny-glazki': ['Анютины глазки', 'анютиных глазок', () => { const us = (d) => (m, lw) => `<path d="${d}" fill="none" stroke="${m === 'cvet' ? '#3a1d6e' : '#222'}" stroke-width="${f(lw * 1.5)}" stroke-linecap="round"/>`; return [T(AG(-17, -24, 23, 25, -14), '#6b3fc0'), T(AG(17, -24, 23, 25, 14), '#7a4bd0'), T(AG(-27, 7, 23, 20, 12), '#a884ee', us('M-9 4L-24 1M-9 7L-25 8M-10 10L-23 15')), T(AG(27, 7, 23, 20, -12), '#a884ee', us('M9 4L24 1M9 7L25 8M10 10L23 15')), T(skruglit([...krivaya([0, 0], [-32, 4], [-31, 26], 9), ...krivaya([-31, 26], [-28, 55], [0, 47], 9), ...krivaya([0, 47], [28, 55], [31, 26], 9), ...krivaya([31, 26], [32, 4], [0, 0], 9)], 4), '#ffd23f', us('M-5 12L-11 25M0 13V28M5 12L11 25')), T(krugT(0, 6, 5.6, 5, 30), '#f7a823')]; }],
  puansettiya: ['Пуансеттия', 'рождественской звезды', () => [...sloy({ n: 6, forma: 'ostrye', R: 50, W: 25, a0: 30 }, '#3b9149', [0.4, 0.86]), ...sloy({ n: 6, forma: 'ostrye', R: 48, W: 25 }, '#c92f36', [0.3, 0.84]), ...sloy({ n: 6, forma: 'ostrye', R: 35, W: 19, a0: 30 }, '#e5484d', [0.3, 0.82]), ...sloy({ n: 6, forma: 'ostrye', R: 21, W: 12 }, '#f0676f'), krugl(6.5, '#ffd23f', semechki([[3.4, 5, 1.2]], '#e09a1a'))]],
  's-lichikom': ['С личиком', 'цветочка с личиком', () => [...sloy({ n: 8, forma: 'kruglye', R: 50, r0: 8, W: 33 }, ['#ff8fb0', '#ffd23f', '#7cc4f5', '#9fdc8c'], undefined), krugl(23, '#fff1c9', (m, lw) => lico(0, -2, 7, m, lw * 1.2))]],
};

/* ---------- Вид сбоку: от (−40, 0) до (40, 150) ---------- */
/** Стебель вдоль кривой толщиной w. */
export const stebel = (a, b, c, w, cvet = STEB) => { const n = 14; const os = [a, ...krivaya(a, b, c, n)]; const nz = os.map((_, i) => { const [p, q] = [os[Math.max(0, i - 1)], os[Math.min(n, i + 1)]]; const L = Math.hypot(q[0] - p[0], q[1] - p[1]); return [-(q[1] - p[1]) / L, (q[0] - p[0]) / L]; }); return T([...os.map(([x, y], i) => [x + (nz[i][0] * w) / 2, y + (nz[i][1] * w) / 2]), ...os.map(([x, y], i) => [x - (nz[i][0] * w) / 2, y - (nz[i][1] * w) / 2]).reverse()], cvet); };
/** Лист: растёт из (x, y) под углом a от вертикали. */
export const listok = (x, y, L, W, a, c = LIST, zhilok = 3) => { const p = venchik({ n: 1, forma: 'ostrye', R: L, W, a0: 0 })[0]; const mesto = (q) => sdvig(povernut(q, a), x, y); const l = (q) => { const [s, e] = mesto(q); return `M${f(s[0])} ${f(s[1])}L${f(e[0])} ${f(e[1])}`; }; return T(mesto(p), c, linii(l([[0, 0], [0, -L * 0.9]]) + Array.from({ length: zhilok }, (_, i) => { const h = -L * (0.24 + i * 0.19); return [-1, 1].map((s) => l([[0, h], [s * W * (0.34 - i * 0.05), h - L * 0.12]])).join(''); }).join(''))); };
/** Длинный лист тюльпана или нарцисса, изогнутый. s — в какую сторону. */
export const dlinnyy = (x, y, L, W, s, c = LIST) => { const [a, b, k] = [[x, y], [x + s * W * 0.2, y - L * 0.62], [x + s * L * 0.42, y - L]]; const v = [[x, y], [x + s * W * 1.15, y - L * 0.35], [x + s * L * 0.42, y - L]]; return T([a, ...krivaya(a, b, k, 12), ...krivaya(k, v[1], v[0], 12)], c, linii(`M${f(x + s * W * 0.16)} ${f(y - L * 0.14)}Q${f(x + s * W * 0.72)} ${f(y - L * 0.5)} ${f(x + s * L * 0.34)} ${f(y - L * 0.86)}`)); };
const BUTON = (c1, c2, y = 0) => {
  const l = [[0, 56], ...krivaya([0, 56], [-30, 54], [-27, 24], 10), ...krivaya([-27, 24], [-26, 10], [-21, 0], 6), ...krivaya([-21, 0], [-8, 12], [0, 30], 8)];
  const seredina = [[0, 57], ...krivaya([0, 57], [-20, 48], [-15.5, 24], 10), ...krivaya([-15.5, 24], [-10, 8], [0, -3], 8), ...krivaya([0, -3], [10, 8], [15.5, 24], 8), ...krivaya([15.5, 24], [20, 48], [0, 57], 10)];
  return [T(sdvig([[-9, 26], ...krivaya([-9, 26], [-9, 8], [-2, 1], 6), ...krivaya([2, 1], [9, 8], [9, 26], 6)], 0, y), c2), T(sdvig(l, 0, y), c2), T(sdvig(l.map(([x, q]) => [-x, q]).reverse(), 0, y), c2), T(sdvig(seredina, 0, y), c1, linii(`M0 ${y + 16}V${y + 40}M-6 ${y + 24}V${y + 40}M6 ${y + 24}V${y + 40}`))];
};
const venets = (x, y, k, tela) => tela.map((t) => ({ ...t, d: put([...t.d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) => [x + m[1] * k, y + m[2] * k])), sverhu: t.sverhu && ((m, lw) => `<g transform="translate(${x} ${y}) scale(${k})">${t.sverhu(m, lw / k)}</g>`) }));
/** Цветок сверху на стебле с двумя листьями. */
const naSteble = (id, { w = 4.5, k = 0.8, list = [40, 19] } = {}) => () => [stebel([0, 0], [4, 70], [0, 118], w), listok(1.5, 92, ...list, 58), listok(1, 76, ...list, -56), ...venets(0, 0, k, SVERHU[id][2]())];
const dvaLista = (y = 118) => [dlinnyy(-1, y, 82, 15, -1), dlinnyy(1, y, 70, 14, 1, LIST2)];
const kolokol = (x, y, k, a, c) => { const t = (p) => sdvig(povernut(p.map(([u, v]) => [u * k, v * k]), a), x, y); const telo = [[-5, 0], ...krivaya([-5, 0], [-15, 3], [-15, 18], 8), ...krivaya([-15, 18], [-15, 29], [-23, 34], 6), [-15, 32], [-11.5, 39], [-5, 33], [0, 40.5], [5, 33], [11.5, 39], [15, 32], [23, 34], ...krivaya([23, 34], [15, 29], [15, 18], 6), ...krivaya([15, 18], [15, 3], [5, 0], 8)]; const l = t([[-6, 12], [-7, 28], [6, 12], [7, 28], [0, 10], [0, 29]]); return [T(t([[-1.6, 30], [1.6, 30], [2.6, 43], [0, 45], [-2.6, 43]]), '#ffe071'), T(t(telo), c, linii([0, 2, 4].map((i) => `M${f(l[i][0])} ${f(l[i][1])}L${f(l[i + 1][0])} ${f(l[i + 1][1])}`).join(''))), T(t([[-6.5, 2.5], [-3, -3], [3, -3], [6.5, 2.5], [2.5, 4.5], [0, 7.5], [-2.5, 4.5]]), LIST)]; };
const veer = (R, n, c, y0, ug) => { const p = [[0, y0 + 6]]; for (let i = 0; i <= n * 2; i++) { const a = -ug + (2 * ug * i) / (n * 2); const [x, y] = polyar(i % 2 ? R * 0.93 : R, a); p.push([x, y + y0]); } return T(p, c, linii(Array.from({ length: 7 }, (_, i) => { const [a, b] = [polyar(R * 0.56, ((i - 3) * ug) / 4), polyar(R * 0.84, ((i - 3) * ug) / 4)]; return `M${f(a[0])} ${f(a[1] + y0)}L${f(b[0])} ${f(b[1] + y0)}`; }).join(''))); };
const puh = (x, y, r) => T(sdvig(VOLNA(r, 12, 0.07), x, y), '#ffd23f', (m, lw) => [[-0.35, -0.3], [0.3, -0.35], [0, 0.1], [-0.4, 0.35], [0.4, 0.35]].map(([a, b]) => `<circle cx="${f(x + a * r)}" cy="${f(y + b * r)}" r="${f(r * 0.1)}" fill="${m === 'cvet' ? '#e8a51c' : '#222'}"/>`).join(''));
/** Перистый лист мимозы. */
export const pero = (x, y, L, a) => { const n = 9; const t = (p) => sdvig(povernut(p, a), x, y); return [T(t([[-0.7, 0], [0.7, 0], [0.4, -L], [-0.4, -L]]), LIST2), ...Array.from({ length: n }, (_, i) => { const h = -L * (0.16 + (0.84 * i) / n); const d = L * 0.24 * Math.sin(((i + 1.6) / (n + 1.6)) * Math.PI * 0.86); return [-1, 1].map((s) => T(t(sdvig(povernut(krugT(0, -d / 2, d * 0.17, d / 2, 16), s * 62), 0, h)), LIST)); }).flat(), T(t(sdvig(krugT(0, -L * 0.045, L * 0.035, L * 0.07, 16), 0, -L)), LIST)]; };

export const SBOKU = {
  tyulpan: ['Тюльпан', 'тюльпана', () => [stebel([0, 50], [2, 90], [0, 140], 5), ...dvaLista(140), ...BUTON('#f0544f', '#d93a45')]],
  'roza-na-steble': ['Роза на стебле', 'розы на стебле', naSteble('roza', { list: [36, 21] })],
  'romashka-na-steble': ['Ромашка на стебле', 'ромашки на стебле', naSteble('romashka', { w: 3.6, list: [38, 13] })],
  'podsolnuh-na-steble': ['Подсолнух на стебле', 'подсолнуха на стебле', naSteble('podsolnuh', { w: 6, k: 0.86, list: [42, 27] })],
  'mak-na-steble': ['Мак на стебле', 'мака на стебле', naSteble('mak', { w: 3.4, k: 0.78, list: [40, 14] })],
  gvozdika: ['Гвоздика', 'гвоздики', () => [stebel([0, 58], [3, 100], [0, 140], 3.8), dlinnyy(-1, 128, 52, 8, -1), dlinnyy(1, 112, 46, 8, 1, LIST2), veer(36, 13, '#d93a45', 34, 94), veer(33, 11, '#e8505a', 38, 74), veer(27, 9, '#f0676f', 40, 62), veer(18, 6, '#f8949b', 42, 52), T(skruglit([[-10, 40], [-5, 37], [0, 40], [5, 37], [10, 40], [7, 64], [-7, 64]], 2.5), LIST, linii('M-3 46V58M3 46V58'))]],
  kolokolchik: ['Колокольчик', 'колокольчика', () => [stebel([-14, 142], [-22, 34], [10, 6], 3.4), dlinnyy(-14, 142, 74, 13, -1), dlinnyy(-13, 142, 52, 12, 1, LIST2), stebel([-17, 78], [-2, 62], [12, 66], 2.6), stebel([-18, 60], [-32, 44], [-34, 52], 2.4), ...kolokol(10, 7, 1.08, -8, '#6f86ea'), ...kolokol(13, 67, 0.86, -10, '#8498f0'), ...kolokol(-34, 53, 0.7, 8, '#8498f0')]],
  podsnezhnik: ['Подснежник', 'подснежника', () => { const lep = (a, W, L, c) => T(sdvig(povernut(venchik({ n: 1, forma: 'ostrye', R: L, W })[0].map(([x, y]) => [x, -y]), a), 16, 30), c, linii((() => { const [p, q] = sdvig(povernut([[0, 9], [0, L * 0.72]], a), 16, 30); return `M${f(p[0])} ${f(p[1])}L${f(q[0])} ${f(q[1])}`; })())); return [dlinnyy(-6, 142, 96, 13, -1), dlinnyy(-4, 142, 74, 13, 1, LIST2), stebel([-6, 142], [-24, -6], [16, 16], 3.4), T(sdvig(povernut([[-6, 4], [6, 4], [5, 21], [0, 17], [-5, 21]], 0), 16, 28), '#a8d98a'), lep(33, 20, 44, '#eef6ff'), lep(-33, 20, 44, '#eef6ff'), lep(0, 21, 47, '#fff'), T(skruglit([[10.5, 30], [12.5, 15], [19.5, 15], [21.5, 30]], 3.5), LIST2)]; }],
  landysh: ['Ландыш', 'ландыша', () => { const [a, b, c] = [[-6, 144], [-30, 30], [26, 8]]; const zv = [[0.42, 13], [0.55, 12.5], [0.67, 11.5], [0.78, 10.5], [0.88, 9.5], [0.97, 8]].map(([t, r]) => { const x = (1 - t) ** 2 * a[0] + 2 * (1 - t) * t * b[0] + t * t * c[0]; const y = (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * b[1] + t * t * c[1]; return [x, y, r]; }); return [listok(-4, 144, 112, 40, -17, LIST2, 0), listok(-4, 144, 96, 36, 24, LIST, 0), stebel(a, b, c, 2.8), ...zv.flatMap(([x, y, r]) => { const [u, v] = [x + r * 0.95, y + r * 0.7]; return [stebel([x, y], [u, y - 1], [u, v], 1.6), T(sdvig([[-r * 0.5, 0], ...krivaya([-r * 0.5, 0], [-r * 0.86, r * 0.3], [-r * 0.72, r * 0.86], 6), [-r * 0.92, r * 1.12], [-r * 0.36, r * 0.98], [0, r * 1.18], [r * 0.36, r * 0.98], [r * 0.92, r * 1.12], ...krivaya([r * 0.72, r * 0.86], [r * 0.86, r * 0.3], [r * 0.5, 0], 6)], u, v), '#fff')]; })]; }],
  mimoza: ['Мимоза', 'мимозы', () => [stebel([4, 146], [-14, 84], [2, 12], 2.8, '#7a9a4a'), stebel([-3, 88], [-20, 72], [-26, 50], 2, '#7a9a4a'), stebel([-3, 74], [16, 62], [24, 42], 2, '#7a9a4a'), ...pero(-1, 112, 52, -64), ...pero(0, 118, 50, 60), ...pero(-4, 66, 44, -74), ...pero(-1, 60, 42, 76), ...[[2, 10, 9], [-9, 20, 8], [11, 22, 8.5], [0, 30, 8.5], [-11, 37, 7.5], [11, 40, 8], [0, 47, 8], [-26, 46, 8], [-35, 56, 7.5], [-21, 60, 8], [-31, 69, 7], [25, 38, 8], [35, 47, 7.5], [22, 53, 8], [32, 62, 7], [-9, 62, 7], [9, 64, 7]].map((q) => puh(...q))]],
};

const vse = { ...SVERHU, ...SBOKU };
/** Фигура цветка по имени. */
export const cvetok = (id) => figura({ tela: vse[id][2]() });
export const imya = (id) => vse[id][0];
/** «ромашки», «розы на стебле» — для подписей к картинкам. */
export const kogo = (id) => vse[id][1];
export const [SVERHU_ID, SBOKU_ID] = [SVERHU, SBOKU].map(Object.keys);
export { T as telo, venets };
