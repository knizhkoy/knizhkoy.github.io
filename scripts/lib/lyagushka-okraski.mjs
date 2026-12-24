// Рисунки прыгающих лягушек. Заданы на готовой лягушке, вид сверху, в миллиметрах схемы: (0, 0) — кончик носа, ось y вниз.
// Голова расходится от носа под 45°, туловище ±49,5 до y = 117, передние лапки до (±58, 31), задние до (±70, 137).
import { figurka } from './origami.mjs';
import { ruka } from './origami-okraski.mjs';
import { W, lyagushka } from './lyagushka.mjs';

const C = 'cvet';
const CHERN = '#2b2f36';
const f = (n) => String(Number(n.toFixed(2)));

const glaza = (r, c = '#fff', z = 0.55) => r.dva((s) => r.glazz(s * 21, 36, 9.4, c, z));
const nozdri = (r) => r.dva((s) => r.chern(s * 3.6, 16, 1.3, 1.7));
const ulybka = (r, c = CHERN) => r.ln('M-29 55Q-14 68 0 68Q14 68 29 55', 1.8, c);
const shcheki = (r, c = '#ff9fae') => r.dva((s) => r.ov(s * 38, 57, 4.6, 3.2, c, 0, 0));
const palchiki = (r, c) => r.dva((s) => [r.ln(`M${s * 57} 40L${s * 57.4} 48`, 1.2, c), r.ln(`M${s * 61} 125L${s * 57} 117M${s * 66} 128L${s * 64} 119`, 1.2, c)]);
/** Цветные кончики лапок. */
const noski = (r, c) => r.dva((s) => [r.pt(`M${s * 58} 30L${s * 64.6} 52L${s * 50} 52L${s * 50} 47Z`, c), r.pt(`M${s * 71} 138L${s * 71} 118L${s * 51} 118Z`, c)]);
const pyatna = (r, list, c, lw = 0) => list.map(([x, y, a, b = a, u = 0]) => r.ov(x, y, a, b, c, u, lw));
const zvezda = (x, y, k) => `M${Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5 - Math.PI / 2; const q = i % 2 ? k * 0.45 : k; return `${f(x + q * Math.cos(a))} ${f(y + q * Math.sin(a))}`; }).join('L')}Z`;
const shevron = (t, w) => `M-75 ${t + 75}L0 ${t}L75 ${t + 75}L75 ${t + w + 75}L0 ${t + w}L-75 ${t + w + 75}Z`;
const CIFRY = { 1: 'M-4 -5L1 -9L1 9M-4 9L6 9', 2: 'M-6 -4Q-6 -9 0 -9Q6 -9 6 -4Q6 0 -6 9L6 9', 3: 'M-5 -7Q-3 -9 0 -9Q6 -9 6 -4.500Q6 -0.500 0 -0.500Q6 -0.500 6 4.500Q6 9 0 9Q-4 9 -6 6', 4: 'M3 9L3 -9L-6 4L6.500 4' };

export const LYAGUSHKI = {
  zelyonaya: { name: 'Зелёная лягушка', fon: '#79c850', vn: '#eef8e4', r: (r) => [...pyatna(r, [[-22, 86, 9, 6.5], [6, 81, 6, 4.5], [27, 88, 8, 6], [-40, 72, 4, 5], [41, 72, 4, 5], [0, 30, 4.5, 3.5], [-5, 98, 5, 4], [-62, 62, 4, 5], [62, 62, 4, 5], [-62, 104, 5, 4], [62, 104, 5, 4]], '#4f9f35', 0), ...glaza(r), ...nozdri(r), ulybka(r), ...shcheki(r), ...palchiki(r, '#3f8a2a')] },
  kvaksha: { name: 'Красноглазая квакша', fon: '#46bd63', vn: '#eafaed', r: (r) => [...r.dva((s) => [r.pt(`M${s * 50} 58L${s * 40} 64L${s * 40} 92L${s * 50} 98Z`, '#3f7fe0'), ...[70, 80, 89].map((y) => r.ln(`M${s * 49.5} ${y}L${s * 40} ${y - 3}`, 1.8, '#ffe066'))]), ...noski(r, '#ff8a2b'), ...r.dva((s) => r.el(`<circle cx="${s * 21}" cy="36" r="9.400" fill="${r.m === C ? '#e8352e' : '#fff'}" stroke="${CHERN}" stroke-width=".9"/><ellipse cx="${s * 21}" cy="36" rx="2.300" ry="7" fill="${CHERN}"/><circle cx="${s * 21 - 3.4}" cy="32.500" r="1.500" fill="#fff"/>`, s * 21 - 9.4, 26.6, s * 21 + 9.4, 45.4)), ...nozdri(r), ulybka(r)] },
  zhaba: { name: 'Жаба', fon: '#b38d5f', vn: '#fbf1e0', r: (r) => [...pyatna(r, [[-31, 75, 5.5], [-18, 88, 4], [-37, 92, 4.5], [-4, 80, 5], [13, 90, 5.5], [25, 77, 4], [38, 86, 5], [37, 70, 3], [-7, 98, 3.4], [30, 99, 3.6], [-25, 106, 4], [6, 109, 4], [0, 28, 3], [-61, 66, 4], [61, 66, 4], [-60, 107, 4.5], [60, 107, 4.5]], '#8d6a3f', 0.6), ...r.dva((s) => r.el(`<circle cx="${s * 21}" cy="36" r="9.400" fill="${r.m === C ? '#ffd23f' : '#fff'}" stroke="${CHERN}" stroke-width=".9"/><ellipse cx="${s * 21}" cy="36" rx="6.500" ry="2.800" fill="${CHERN}"/><circle cx="${s * 21 - 2.6}" cy="33.600" r="1.300" fill="#fff"/>`, s * 21 - 9.4, 26.6, s * 21 + 9.4, 45.4)), ...nozdri(r), r.ln('M-36 55Q-16 70 0 70Q16 70 36 55', 1.8), ...palchiki(r, '#6f5230')] },
  drevolaz: { name: 'Синий древолаз', fon: '#2f8fe6', vn: '#e5f2fd', r: (r) => [...pyatna(r, [[-27, 80, 8, 5, 20], [-8, 90, 6, 7, 0], [15, 79, 7, 5, -25], [31, 91, 7, 6, 10], [-38, 96, 5, 6, 0], [3, 104, 7, 4, 0], [40, 72, 4, 5, 0], [-42, 66, 3.6, 4.6, 0], [0, 27, 4, 5, 0], [-12, 22, 2.6, 2.6, 0], [10, 51, 4, 2.6, 0], [-8, 53, 3, 2.4, 0], [-60, 58, 4, 6, 10], [60, 58, 4, 6, -10], [-63, 74, 3, 4, 0], [63, 74, 3, 4, 0], [-60, 101, 5, 4, 0], [60, 101, 5, 4, 0], [-65, 118, 3.6, 5, 0], [65, 118, 3.6, 5, 0]], '#1d3458', 0.6), ...glaza(r, '#fff', 0.62), ...nozdri(r), ulybka(r)] },
  tomat: { name: 'Красная лягушка', fon: '#f0623c', vn: '#fdeee8', r: (r) => [r.pt('M-49 60Q-30 76 0 76Q30 76 49 60L49 70Q30 84 0 84Q-30 84 -49 70Z', '#ffb066', 0.6), ...pyatna(r, [[-22, 97, 6, 4], [4, 95, 5, 4], [28, 98, 6, 4], [0, 29, 4, 3], [-61, 62, 4, 5], [61, 62, 4, 5], [-61, 106, 5, 4], [61, 106, 5, 4]], '#c93f22', 0), ...glaza(r, '#fff3b0'), ...nozdri(r), ulybka(r), ...palchiki(r, '#a62f17')] },
  polosataya: { name: 'Жёлтая в полоску', fon: '#ffd23f', vn: '#fff9e0', r: (r) => [r.pt('M-50 74L50 74L50 86L-50 86Z', CHERN, 0.6), r.pt('M-50 98L50 98L50 109L-50 109Z', CHERN, 0.6), r.pt('M-14 14L0 0L14 14Q8 24 0 24Q-8 24 -14 14Z', CHERN, 0.6), ...r.dva((s) => [r.ov(s * 61, 60, 6, 4, CHERN, 0, 0.6), r.ov(s * 63, 108, 5, 6, CHERN, 0, 0.6)]), ...glaza(r), ulybka(r), ...shcheki(r, '#ff9d5c')] },
  tsarevna: { name: 'Царевна-лягушка', fon: '#6cc472', vn: '#ecf8ee', r: (r) => [r.pt('M-12.500 25L-11 13.500L-5.500 18.500L0 7L5.500 18.500L11 13.500L12.500 25Z', '#ffd23f', 1), r.kr(0, 20.5, 2, '#e5484d', 0.6), r.kr(-7, 21.5, 1.3, '#4aa8e8', 0.5), r.kr(7, 21.5, 1.3, '#4aa8e8', 0.5), ...glaza(r), ...r.dva((s) => [r.ln(`M${s * 30} 31L${s * 34.5} 35.500M${s * 27} 28L${s * 28.6} 29.600`, 1.3)]), r.pt('M-15 58Q-7 55 0 58Q7 55 15 58Q8 69 0 69Q-8 69 -15 58Z', '#e8506a', 1), r.ln('M-15 58Q0 63 15 58', 1), ...shcheki(r), ...[-36, -27, -18, -9, 0, 9, 18, 27, 36].map((x) => r.kr(x, 88 - (x * x) / 110, 3.6, x % 18 ? '#fff' : '#ffb3d1', 0.8)), r.pt('M0 92L4.500 97L0 104L-4.500 97Z', '#e5484d', 0.9), ...palchiki(r, '#3f8f49')] },
  raduga: { name: 'Радужная лягушка', fon: '#ff8a80', vn: '#fff1ef', r: (r) => [...['#ffb25c', '#ffe066', '#8fdc83', '#7ccbf2', '#a99bf0', '#f29bd4', '#ff8a80'].map((c, i) => r.pt(shevron(20 + i * 16, 16), c, 0.7)), ...glaza(r), ...nozdri(r), ulybka(r)] },
  arbuz: { name: 'Лягушка-арбуз', fon: '#3f9f4c', vn: '#ecf8e8', r: (r) => [...[-34, -17, 0, 17, 34].map((x) => r.pt(`M${x - 3} 72L${x + 3} 72L${x + 1} 79L${x + 4} 86L${x + 1} 93L${x + 3} 99L${x - 3} 99L${x - 1} 93L${x - 4} 86L${x - 1} 79Z`, '#a5dc7c', 0.6)), r.pt('M-50 99L50 99L50 103L-50 103Z', '#f3fbdc', 0.6), r.pt('M-50 103L50 103L50 118L-50 118Z', '#f0565c', 0.6), ...[-40, -24, -8, 8, 24, 40].map((x) => r.ov(x, 110, 1.6, 2.6, CHERN, 0, 0)), ...r.dva((s) => [r.ln(`M${s * 60} 46L${s * 57} 66L${s * 62} 82`, 2.6, '#a5dc7c'), r.ln(`M${s * 58} 96L${s * 64} 108L${s * 62} 122`, 2.6, '#a5dc7c')]), ...glaza(r), ...nozdri(r), ulybka(r), ...shcheki(r, '#f0565c')] },
  kosmos: { name: 'Космическая лягушка', fon: '#3b4a94', vn: '#eceffb', r: (r) => [...[[-30, 80, 5.5], [-4, 79, 4], [38, 90, 5], [-12, 96, 4.5], [0, 27, 4.5], [-41, 98, 3.4], [58, 58, 4.5], [-58, 58, 4.5], [63, 108, 5], [-63, 108, 5]].map(([x, y, k]) => r.pt(zvezda(x, y, k), '#ffd84d', 0.5)), r.kr(-20, 109, 4.5, '#ff9f3b', 0.8), r.kr(18, 84, 6.5, '#7fd0f0', 0.8), r.ln('M8 87Q18 91 28 80', 1.6, '#fff'), ...glaza(r, '#fff3b0'), ...nozdri(r), ulybka(r, '#fff')] },
  svoya: { name: 'Своя лягушка', fon: '#ffffff', vn: '#ffffff', r: (r) => [...glaza(r), ...nozdri(r), ulybka(r)] },
};
/** Четыре лягушки для гонок: цвет, полоса и номер. */
const KOMANDA = { 1: ['#f0565c', '#fff'], 2: ['#4aa3ea', '#fff'], 3: ['#ffcf3a', '#fff'], 4: ['#79c850', '#fff'] };
for (const [n, [fon, svet]] of Object.entries(KOMANDA)) LYAGUSHKI[`nomer-${n}`] = { name: `Лягушка № ${n}`, fon, vn: '#ffffff', gonka: true, r: (r) => [r.pt('M-7 7L0 0L7 7L7 118L-7 118Z', svet, 0.7), r.el(`<circle cx="0" cy="83.500" r="13" fill="#fff" stroke="${CHERN}" stroke-width="1.200"/><path d="${CIFRY[n]}" transform="translate(0 83.500) scale(.9)" fill="none" stroke="${CHERN}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`, -13, 70.5, 13, 96.5), ...glaza(r), ...nozdri(r), ulybka(r), ...noski(r, svet)] };

let gotovaya; export const mod = () => (gotovaya ??= lyagushka());
export const okras = (id, m) => { const q = LYAGUSHKI[id]; return { fon: m === C ? q.fon : '#fff', vnutri: m === C ? q.vn : '#fff', list: q.r(ruka(m)), ed: { k: 1, x0: W / 2, y0: W / 2 } }; };
/** Готовая лягушка картинкой 100 × 100, вид сверху. */
export const vid = (id, m = C, dop = {}) => figurka(mod().st, okras(id, m), { pole: 84, m, ...dop });
