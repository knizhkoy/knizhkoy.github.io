// Линейная функция y = kx + b: свойства, формула по двум точкам и по точке с k, пересечение прямых, чертёж, задания. Дроби точные.
import { chertezh, D, drob } from './grafik.js';
import { ch, vvod } from './parabola.js';
import { vSvg } from './list.js';

export { ch, drob, vvod };
const um = (a, b) => D(a[0] * b[0], a[1] * b[1]); const pl = (a, b) => D(a[0] * b[1] + b[0] * a[1], a[1] * b[1]); const mi = (a) => D(-a[0], a[1]); const vy = (a, b) => pl(a, mi(b)); const del = (a, b) => D(a[0] * b[1], a[1] * b[0]); const C = (n) => D(n, 1); const rav = (a, b) => a[0] === b[0] && a[1] === b[1];
const sk = (a) => (a[0] < 0 || drob(a).includes('/') ? `(${drob(a)})` : drob(a)); const pm = (a) => `${a[0] < 0 ? '−' : '+'} ${drob([Math.abs(a[0]), a[1]])}`; const kf = (a) => { const t = drob([Math.abs(a[0]), a[1]]); return t === '1' ? '' : t.includes('/') ? `(${t})` : t; };
/** Запись функции: y = 2x − 3, y = −x, y = 4. */
export const zapis = (k, b) => (k[0] ? `y = ${k[0] < 0 ? '−' : ''}${kf(k)}x${b[0] ? ` ${pm(b)}` : ''}` : `y = ${drob(b)}`);
const CHET = (k, b) => { const K = Math.sign(k[0]); const B = Math.sign(b[0]); if (!K) return B > 0 ? 'I и II' : B < 0 ? 'III и IV' : 'идёт по оси x'; if (!B) return K > 0 ? 'I и III' : 'II и IV'; return K > 0 ? (B > 0 ? 'I, II и III' : 'I, III и IV') : (B > 0 ? 'I, II и IV' : 'II, III и IV'); };
export function razbor(k, b) {
  const x0 = k[0] ? del(mi(b), k) : null; const v = k[0] > 0; const z = zapis(k, b); const g = !k[0];
  const X = k[1] > 1 && k[1] <= 6 ? [-2, -1, 0, 1, 2].map((i) => i * k[1]) : [-2, -1, 0, 1, 2]; const tochki = X.map((x) => [drob(C(x)), drob(pl(um(k, C(x)), b))]);
  const svoystva = [['Угловой коэффициент', `k = ${drob(k)}`], ['Число b', `b = ${drob(b)}`], ['Поведение', g ? 'постоянная: горизонтальная прямая' : v ? 'возрастает' : 'убывает'], ['Точка на оси y', `(0; ${drob(b)})`], ['Точка на оси x', x0 ? `(${drob(x0)}; 0)` : b[0] ? 'нет' : 'вся ось x'], ['Четверти', CHET(k, b)], ...(g ? [] : [['y > 0', `при x ${v ? '>' : '<'} ${drob(x0)}`], ['y < 0', `при x ${v ? '<' : '>'} ${drob(x0)}`]])];
  const shagi = g ? ['k = 0: значение функции не зависит от x.', `Прямая параллельна оси x и проходит через точку (0; ${drob(b)}).`] : [`k = ${drob(k)} ${v ? '> 0: функция возрастает' : '< 0: функция убывает'}.`, `При x = 0: y = ${drob(b)}. Точка (0; ${drob(b)}) на оси y.`, ...(b[0] ? [`При y = 0: ${z.slice(4)} = 0, x = ${drob(mi(b))} : ${sk(k)} = ${drob(x0)}. Точка (${drob(x0)}; 0) на оси x.`, 'Отметьте обе точки и проведите через них прямую.'] : [`b = 0: прямая проходит через начало координат. Вторая точка: x = ${k[1]}, y = ${k[0] < 0 ? '−' : ''}${Math.abs(k[0])}.`, 'Проведите прямую через эти две точки.'])];
  return { k, b, x0, zapis: z, svoystva, shagi, tochki, pryamye: [{ k, b }], metki: [] };
}
export function poDvum(x1, y1, x2, y2) {
  if (rav(x1, x2)) throw new Error(rav(y1, y2) ? 'Это одна и та же точка. Нужны две разные.' : `Прямая вертикальная: x = ${drob(x1)}. Это не функция: одному x отвечает много y.`); const dy = vy(y2, y1); const dx = vy(x2, x1); const k = del(dy, dx); const b = vy(y1, um(k, x1)); const r = razbor(k, b);
  return { ...r, metki: [[x1, y1], [x2, y2]], shagi: [`k = (y_{2} − y_{1}) : (x_{2} − x_{1}) = (${drob(y2)} − ${sk(y1)}) : (${drob(x2)} − ${sk(x1)}) = ${drob(dy)} : ${sk(dx)} = ${drob(k)}`, `b = y_{1} − k · x_{1} = ${drob(y1)} − ${sk(k)} · ${sk(x1)} = ${drob(b)}`, `Функция: ${r.zapis}`, `Проверка: при x = ${drob(x2)} получаем y = ${drob(k)} · ${sk(x2)} ${pm(b)} = ${drob(y2)}.`] };
}
export function poTochke(k, x, y) { const b = vy(y, um(k, x)); const r = razbor(k, b); return { ...r, metki: [[x, y]], shagi: [`Подставляем точку в y = kx + b: ${drob(y)} = ${drob(k)} · ${sk(x)} + b`, `b = ${drob(y)} − ${sk(um(k, x))} = ${drob(b)}`, `Функция: ${r.zapis}`] }; }
export function peresech(k1, b1, k2, b2) {
  const A = zapis(k1, b1); const B = zapis(k2, b2); const pryamye = [{ k: k1, b: b1 }, { k: k2, b: b2 }]; const o = { zapis: `${A} и ${B}`, pryamye, metki: [], tochki: null };
  if (rav(k1, k2)) { const odna = rav(b1, b2); return { ...o, tochka: null, svoystva: [['Угловые коэффициенты', 'равны'], ['Прямые', odna ? 'совпадают' : 'параллельны']], shagi: [`k_{1} = k_{2} = ${drob(k1)}.`, odna ? 'Числа b тоже равны: это одна и та же прямая.' : 'Числа b разные: прямые параллельны, общих точек нет.'] }; }
  const x = del(vy(b2, b1), vy(k1, k2)); const y = pl(um(k1, x), b1); const p = rav(um(k1, k2), C(-1));
  return { ...o, tochka: [x, y], metki: [[x, y]], svoystva: [['Точка пересечения', `(${drob(x)}; ${drob(y)})`], ['Угловые коэффициенты', 'разные'], ['Прямые', p ? 'перпендикулярны' : 'пересекаются']], shagi: [`В точке пересечения y одинаковые: ${A.slice(4)} = ${B.slice(4)}`, `${drob(vy(k1, k2))} · x = ${drob(vy(b2, b1))}, x = ${drob(x)}`, `y = ${drob(k1)} · ${sk(x)} ${pm(b1)} = ${drob(y)}`, `Точка пересечения (${drob(x)}; ${drob(y)}).`, ...(p ? ['k_{1} · k_{2} = −1: прямые перпендикулярны.'] : [])] };
}
/** Лежит ли точка на прямой. */
export function lezhit(k, b, x, y) { const z = pl(um(k, x), b); const da = rav(z, y); const r = razbor(k, b); return { ...r, da, metki: [[x, y]], svoystva: [[`Точка (${drob(x)}; ${drob(y)})`, da ? 'лежит на прямой' : 'не лежит на прямой'], ...r.svoystva], shagi: [`Подставляем x = ${drob(x)}: y = ${drob(k)} · ${sk(x)} ${pm(b)} = ${drob(z)}`, da ? `Получили ${drob(y)}, как у точки: она лежит на прямой.` : `У точки y = ${drob(y)}, а не ${drob(z)}: она не лежит на прямой.`] }; }

/* ---------- Чертёж ---------- */
export const liniyaF = (k, b) => ({ f: [(x) => k * x + b] }); const CV = ['#1565c0', '#2e7d32'];
export function grafik(r) {
  const T = []; let p = 5; const vz = (v) => { p = Math.max(p, Math.abs(v) * 1.25); }; for (const q of r.pryamye) { const b = ch(q.b); vz(b); T.push({ x: 0, y: b, c: '#222' }); if (q.k[0]) { const x = -b / ch(q.k); if (Math.abs(x) <= 4 * Math.max(5, Math.abs(b))) { vz(x); T.push({ x, y: 0, c: '#222' }); } } } for (const [x, y] of r.metki) { vz(ch(x)); vz(ch(y)); T.push({ x: ch(x), y: ch(y), c: '#b30062' }); }
  return chertezh([-p, p, -p, p], r.pryamye.map((q, i) => ({ r: liniyaF(ch(q.k), ch(q.b)), c: CV[i] })), { h: 100, tochki: T });
}
export const svgL = (r, sh = 400) => `<svg viewBox="0 0 100 100" role="img" aria-label="График ${r.zapis}" style="display:block;width:100%;max-width:${sh}px;margin:8px auto">${vSvg(grafik(r))}</svg>`;

/* ---------- Задания ---------- */
export const UTVERZHDENIYA = [
  ['График линейной функции – прямая.', true, 'Да, при любых k и b.'], ['Чтобы построить прямую, хватит двух точек.', true, 'Через две разные точки проходит одна прямая.'], ['При k < 0 функция возрастает.', false, 'При k < 0 она убывает.'], ['Прямая y = 3x проходит через начало координат.', true, 'При x = 0 получается y = 0.'],
  ['Прямая y = 2x + 5 пересекает ось y в точке (5; 0).', false, 'В точке (0; 5).'], ['Прямые y = 2x + 1 и y = 2x − 7 параллельны.', true, 'k одинаковые, b разные.'], ['Прямые y = 3x и y = −3x параллельны.', false, 'k разные: они пересекаются в точке (0; 0).'], ['График y = 4 – прямая, параллельная оси x.', true, 'При любом x получается 4.'],
  ['Точка (1; 3) лежит на прямой y = 2x + 1.', true, '2 · 1 + 1 = 3.'], ['Число b показывает, где прямая пересекает ось x.', false, 'Где она пересекает ось y.'], ['Прямая пропорциональность y = kx – частный случай линейной функции.', true, 'Это случай b = 0.'], ['Чем больше |k|, тем круче прямая.', true, 'При росте x на 1 значение меняется на k.'],
  ['Функция y = x² – линейная.', false, 'Её график – парабола.'], ['Прямая x = 3 – график линейной функции.', false, 'Она вертикальная: одному x отвечает много y.'], ['У функции y = 5 − 2x число k равно 5.', false, 'k стоит перед x: k = −2.'], ['Прямая y = −x + 2 проходит через I, II и IV четверти.', true, 'k < 0, b > 0.'],
];
export const ZADANIYA = [['0', 'все подряд'], ['1', 'найти значение функции'], ['2', 'найти x по y'], ['3', 'k и b по формуле'], ['4', 'точка на оси x'], ['5', 'k по двум точкам'], ['6', 'пересечение прямых'], ['7', 'верно – неверно']];
const chisla = (t) => (String(t).replace(/[−–]/g, '-').match(/-?\d+(?:[.,]\d+)?/g) ?? []).map((x) => Number(x.replace(',', '.'))); const odno = (n) => ({ verno: (t) => { const q = chisla(String(t).replace(/^[^=]*=/, '')); return q.length === 1 && q[0] === n; }, otvet: drob(C(n)) });
export function zadachaLin(vid = 0, rnd = Math.random) {
  const ot = (p, q) => p + Math.floor(rnd() * (q - p + 1)); const vz = (A) => A[ot(0, A.length - 1)]; vid = Number(vid) || ot(1, 7); const k = vz([-4, -3, -2, -1, 1, 2, 3, 4, 5]); const b = vz([-9, -6, -4, -2, -1, 1, 3, 5, 8]); const x = vz([-4, -3, -2, 2, 3, 4, 5]); const F = zapis(C(k), C(b)); const y = k * x + b; const d = (n) => drob(C(n));
  if (vid === 1) return { vopros: `Найдите значение функции ${F} при x = ${d(x)}.`, ...odno(y), razbor: [`y = ${d(k)} · ${sk(C(x))} ${pm(C(b))} = ${d(y)}`] };
  if (vid === 2) return { vopros: `При каком x функция ${F} принимает значение ${d(y)}?`, ...odno(x), razbor: [`${F.slice(4)} = ${d(y)}`, `${d(k)} · x = ${d(y)} − ${sk(C(b))} = ${d(y - b)}`, `x = ${d(x)}`] };
  if (vid === 3) { const n = rnd() < 0.5; return { vopros: `Чему равно ${n ? 'k' : 'b'} у функции y = ${rnd() < 0.5 ? `${d(b)} ${k < 0 ? '−' : '+'} ${kf(C(k))}x` : F.slice(4)}?`, ...odno(n ? k : b), razbor: [n ? 'k – число перед x вместе со знаком.' : 'b – число без x вместе со знаком.', `${n ? 'k' : 'b'} = ${d(n ? k : b)}`] }; }
  if (vid === 4) { const B = -k * x; return { vopros: `Прямая ${zapis(C(k), C(B))} пересекает ось x. Найдите x этой точки.`, ...odno(x), razbor: ['На оси x всегда y = 0.', `${zapis(C(k), C(B)).slice(4)} = 0`, `x = ${d(-B)} : ${sk(C(k))} = ${d(x)}`] }; }
  if (vid === 5) { const x2 = x + vz([1, 2, 3]); const y2 = k * x2 + b; return { vopros: `Прямая y = kx + b проходит через точки (${d(x)}; ${d(y)}) и (${d(x2)}; ${d(y2)}). Найдите k.`, ...odno(k), razbor: [`k = (${d(y2)} − ${sk(C(y))}) : (${d(x2)} − ${sk(C(x))}) = ${d(y2 - y)} : ${d(x2 - x)} = ${d(k)}`] }; }
  if (vid === 6) { const k2 = vz([-3, -2, -1, 1, 2, 3, 4].filter((q) => q !== k)); const b2 = y - k2 * x; return { vopros: `В какой точке пересекаются прямые ${F} и ${zapis(C(k2), C(b2))}? Ответ запишите двумя числами, например (3; −2).`, verno: (t) => { const q = chisla(t); return q.length === 2 && q[0] === x && q[1] === y; }, otvet: `(${d(x)}; ${d(y)})`, razbor: peresech(C(k), C(b), C(k2), C(b2)).shagi }; }
  const [t, da, p] = vz(UTVERZHDENIYA); return { vopros: `Верно ли утверждение: «${t}»`, verno: (s) => (da ? /^\s*(да|верно|\+)/i : /^\s*(нет|неверно|не верно|[-–−])/i).test(s), otvet: da ? 'да' : 'нет', razbor: [p] };
}
