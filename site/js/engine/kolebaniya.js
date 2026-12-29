// «Механические колебания»: период и частота, два маятника, уравнение и график, рисунки, задания тренажёра.
import { chislo } from './parallelogramm.js';
import { okr } from './nyuton.js';
import { pruzhina, vsvg } from './uprugost.js';

export { okr };
const PI = Math.PI; const P4 = (n) => Number(n.toPrecision(4)); /** Округление до четырёх значащих цифр со знаком = или ≈. */ export const o4 = (n) => okr(P4(n)); const zn = (n) => (Math.abs(P4(n) - n) <= Math.abs(n) * 1e-9 ? '=' : '≈'); const rav = (n, e = '') => `${zn(n)} ${o4(n)}${e ? ` ${e}` : ''}`;
export const TT = { с: 1, мс: 0.001, мин: 60, ч: 3600 }; export const NN = { Гц: 1, кГц: 1000, МГц: 1e6 }; export const LL = { м: 1, см: 0.01, мм: 0.001 }; export const MM = { кг: 1, г: 0.001 }; export const KK = { 'Н/м': 1, 'кН/м': 1000 };
export const PLANETY = [['9,8', 'Земля, 9,8'], ['10', 'для задач, 10'], ['1,6', 'Луна, 1,6'], ['3,7', 'Марс, 3,7'], ['24,8', 'Юпитер, 24,8']];
const vSi = (S, z, q, E, e) => { const n = q[0] * E[q[1]]; if (E[q[1]] !== 1) S.push(`${z} = ${okr(q[0])} ${q[1]} ${rav(n, e)}`); return n; }; const dve = (...A) => { if (A.filter(Boolean).length !== 2) throw new Error('Впишите любые две величины, третью оставьте пустой.'); };
/** Период, частота, число колебаний. Дано: t и N, или только T, или только nu. */
export function period({ t, N, T, nu }) {
  const S = []; let p; let v;
  if (t && N) { const s = vSi(S, 't', t, TT, 'с'); p = s / N; v = N / s; S.push(`T = t : N = ${o4(s)} : ${okr(N)} ${rav(p, 'с')}`, `ν = N : t = ${okr(N)} : ${o4(s)} ${rav(v, 'Гц')}`); } else if (t || N) throw new Error('Впишите и время, и число колебаний.'); else if (T) { p = vSi(S, 'T', T, TT, 'с'); v = 1 / p; S.push(`ν = 1 : T = 1 : ${o4(p)} ${rav(v, 'Гц')}`); } else if (nu) { v = vSi(S, 'ν', nu, NN, 'Гц'); p = 1 / v; S.push(`T = 1 : ν = 1 : ${o4(v)} ${rav(p, 'с')}`); } else throw new Error('Впишите время и число колебаний, или период, или частоту.');
  S.push(`ω = 2π · ν ${zn(2 * PI * v)} 6,283 · ${o4(v)} ${rav(2 * PI * v, 'рад/с')}`); return { T: p, nu: v, w: 2 * PI * v, shagi: S };
}
/** Математический маятник T = 2π√(l : g): две величины из трёх. */
export function nit({ l, T, g }) {
  dve(l, T, g); const S = []; const L = l && vSi(S, 'l', l, LL, 'м'); const p = T && vSi(S, 'T', T, TT, 'с');
  if (!T) { const n = 2 * PI * Math.sqrt(L / g); S.push('T = 2π · √(l : g)', `T = 6,283 · √(${o4(L)} : ${okr(g)}) = 6,283 · √${o4(L / g)} ${rav(n, 'с')}`, `ν = 1 : T ${rav(1 / n, 'Гц')}`); return { chto: 'T', T: n, l: L, g, shagi: S }; }
  if (!l) { const n = (g * p * p) / (4 * PI * PI); S.push('Из T = 2π · √(l : g) получаем l = g · T² : (4π²)', `l = ${okr(g)} · ${o4(p)}² : 39,48 ${rav(n, 'м')}`); return { chto: 'l', T: p, l: n, g, shagi: S }; }
  const n = (4 * PI * PI * L) / (p * p); S.push('Из T = 2π · √(l : g) получаем g = 4π² · l : T²', `g = 39,48 · ${o4(L)} : ${o4(p)}² ${rav(n, 'м/с²')}`); return { chto: 'g', T: p, l: L, g: n, shagi: S };
}
/** Груз на пружине T = 2π√(m : k): две величины из трёх. */
export function pruzh({ m, k, T }) {
  dve(m, k, T); const S = []; const M = m && vSi(S, 'm', m, MM, 'кг'); const j = k && vSi(S, 'k', k, KK, 'Н/м'); const p = T && vSi(S, 'T', T, TT, 'с');
  if (!T) { const n = 2 * PI * Math.sqrt(M / j); S.push('T = 2π · √(m : k)', `T = 6,283 · √(${o4(M)} : ${o4(j)}) = 6,283 · √${o4(M / j)} ${rav(n, 'с')}`, `ν = 1 : T ${rav(1 / n, 'Гц')}`); return { chto: 'T', T: n, m: M, k: j, shagi: S }; }
  if (!m) { const n = (j * p * p) / (4 * PI * PI); S.push('Из T = 2π · √(m : k) получаем m = k · T² : (4π²)', `m = ${o4(j)} · ${o4(p)}² : 39,48 ${rav(n, 'кг')}`); return { chto: 'm', T: p, m: n, k: j, shagi: S }; }
  const n = (4 * PI * PI * M) / (p * p); S.push('Из T = 2π · √(m : k) получаем k = 4π² · m : T²', `k = 39,48 · ${o4(M)} : ${o4(p)}² ${rav(n, 'Н/м')}`); return { chto: 'k', T: p, m: M, k: n, shagi: S };
}
/** Гармонические колебания по амплитуде (см) и периоду (с): уравнение, скорость, ускорение, смещение в момент t. */
export function garm({ A, T, t, vid = 'cos' }) {
  const w = (2 * PI) / T; const a = A / 100; const f = (s) => A * (vid === 'cos' ? Math.cos(w * s) : Math.sin(w * s)); const kp = 2 / T; const S = [`ω = 2π : T = 2π : ${o4(T)} ${zn(kp)} ${Math.abs(kp - 1) < 1e-9 ? '' : o4(kp)}π рад/с ${rav(w, 'рад/с')}`, `Наибольшая скорость: v = A · ω = ${o4(a)} · ${o4(w)} ${rav(a * w, 'м/с')}`, `Наибольшее ускорение: a = A · ω² = ${o4(a)} · ${o4(w)}² ${rav(a * w * w, 'м/с²')}`, `Путь за один период: s = 4A = ${o4(4 * A)} см`]; let x = null;
  if (t !== undefined) { x = f(t); if (Math.abs(x) < A * 1e-9) x = 0; S.push(`В момент t = ${okr(t)} с: x = ${o4(A)} · ${vid} (${o4(w)} · ${okr(t)}) ${rav(x, 'см')}`); }
  const tochno = Math.abs(P4(kp) - kp) < 1e-9; return { w, zapis: `x = ${o4(A)} · ${vid} (${!tochno ? o4(w) : Math.abs(kp - 1) < 1e-9 ? 'π' : `${o4(kp)}π`}t)`, tochno, x, vm: a * w, am: a * w * w, f, shagi: S };
}

/* ---------- Рисунки ---------- */
const F = (n) => +n.toFixed(2); const lin = (d, c = '#222', lw = 0.4, fill = 'none') => ({ d, m: [0, 0, 1], stroke: c, lw, fill }); const Tx = (t, x, y, size = 4, c = '#222') => ({ t: String(t), x: F(x), y: F(y), size, c }); const kr = (x, y, r, fill = '#1565c0') => ({ d: `M${F(x - r)} ${F(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`, m: [0, 0, 1], fill, stroke: '#222', lw: 0.3 });
const chil = (a, b, c, d, cv, lw = 0.5) => { const u = Math.atan2(d - b, c - a); const k = (s) => `M${F(c - 2.6 * Math.cos(u + s))} ${F(d - 2.6 * Math.sin(u + s))}L${F(c)} ${F(d)}`; return lin(`M${F(a)} ${F(b)}L${F(c)} ${F(d)}${k(0.45)}${k(-0.45)}`, cv, lw); };
/** График колебаний. A – амплитуда, T – период, dt и da – цена клетки, kt и ka – сколько клеток между подписями; pusto – только сетка. */
export function graf({ x, y, w, h, A, T, tmax, dt, da, kt = 1, ka = 1, vid = 'cos', c = '#b30062', ex = 'см', et = 'с', size = 3.6, pusto = false }) {
  const n = Math.round(tmax / dt); const m = Math.ceil(A / da - 1e-9) + 1; const cx = w / (n + 0.6); const cy = h / (2 * m); const y0 = y + h / 2; const X = (t) => x + (t / dt) * cx; const Y = (v) => y0 - (v / da) * cy; let g = ''; for (let i = 0; i <= n; i++) g += `M${F(x + i * cx)} ${F(y)}V${F(y + h)}`; for (let i = 0; i <= 2 * m; i++) g += `M${F(x)} ${F(y + i * cy)}H${F(x + w)}`;
  const out = [lin(g, '#cfdbe6', 0.2), lin(`M${F(x)} ${F(y0)}H${F(x + w)}M${F(x + w - 2.4)} ${F(y0 - 1.1)}L${F(x + w)} ${F(y0)}L${F(x + w - 2.4)} ${F(y0 + 1.1)}M${F(x)} ${F(y + h)}V${F(y - 2)}M${F(x - 1.1)} ${F(y + 0.4)}L${F(x)} ${F(y - 2)}L${F(x + 1.1)} ${F(y + 0.4)}`, '#222', 0.42), Tx(`x, ${ex}`, x + 6, y - 0.6, size + 0.4), Tx(`t, ${et}`, x + w - 2.5, y0 - 2.4, size + 0.4), Tx('0', x - 2.4, y0 + 1.2, size, '#444')];
  for (let i = kt; i <= n; i += kt) out.push(lin(`M${F(x + i * cx)} ${F(y0 - 0.8)}v1.6`, '#222', 0.3), Tx(okr(Number((i * dt).toFixed(6))), x + i * cx, y + h + size + 0.6, size, '#444')); for (let i = ka; i < m; i += ka) for (const s of [1, -1]) out.push(lin(`M${F(x - 0.8)} ${F(y0 - s * i * cy)}h1.6`, '#222', 0.3), Tx(okr(Number((s * i * da).toFixed(6))), x - 1.4 - String(okr(Number((s * i * da).toFixed(6)))).length * size * 0.27, y0 - s * i * cy + 1.2, size, '#444'));
  if (!pusto) { const k = 160; out.push(lin(Array.from({ length: k + 1 }, (_, i) => { const t = (tmax * i) / k; return `${i ? 'L' : 'M'}${F(X(t))} ${F(Y(A * (vid === 'cos' ? Math.cos((2 * PI * t) / T) : Math.sin((2 * PI * t) / T))))}`; }).join(''), c, 0.75)); } return out;
}
/** Нитяной маятник в трёх положениях, amp – угол в градусах. podp – подписи под шариками. */
export function risNit(cx, y, L, { amp = 28, podp = ['1', '2', '3'], c = '#1565c0' } = {}) { const a = (amp * PI) / 180; const P = [-a, 0, a].map((u) => [cx + L * Math.sin(u), y + L * Math.cos(u)]); const [[x1, y1], , [x3, y3]] = P; return [lin(`M${F(cx - 14)} ${F(y)}H${F(cx + 14)}`, '#222', 1.1), ...P.map(([px, py], i) => lin(`M${F(cx)} ${F(y)}L${F(px)} ${F(py)}`, i === 2 ? '#222' : '#9a9a9a', 0.45)), lin(`M${F(x1)} ${F(y1)}A${F(L)} ${F(L)} 0 0 0 ${F(x3)} ${F(y3)}`, '#c9a227', 0.35), ...P.map(([px, py], i) => kr(px, py, 3.4, i === 2 ? c : '#cfe3f7')), ...P.map(([px, py], i) => Tx(podp[i], px, py + 9.4, 4.4))]; }
/** Груз на пружине: сжата, равновесие, растянута. */
export function risPr(x, y, { podp = ['1', '2', '3'], sh = 24 } = {}) { const Y = [18, 27, 36]; return [lin(`M${F(x - 6)} ${F(y)}H${F(x + 2 * sh + 6)}`, '#222', 1.1), lin(`M${F(x - 6)} ${F(y + Y[1] + 4)}H${F(x + 2 * sh + 8)}`, '#c9a227', 0.35), ...Y.flatMap((q, i) => [pruzhina(x + i * sh, y, y + q, { r: 3.6, n: 8 }), { d: `M${F(x + i * sh - 5)} ${F(y + q)}h10v8h-10Z`, m: [0, 0, 1], fill: i === 1 ? '#cfe3f7' : '#1565c0', stroke: '#222', lw: 0.3 }, Tx(podp[i], x + i * sh, y + 52, 4.4)])]; }
export const svgGraf = (r) => vsvg(graf({ x: 13, y: 7, w: 118, h: 62, ...r }), 134, 75, `График колебаний: амплитуда ${okr(r.A)} см, период ${o4(r.T)} с`, 560);
export const svgNit = () => vsvg([...risNit(38, 6, 46, { podp: ['1', '2', '3'] }), ...risPr(88, 6)], 150, 70, 'Нитяной маятник и груз на пружине в трёх положениях: крайние и равновесие', 560);
/** Удобная цена клетки: чтобы на n клеток приходилось около v. */
export const shag = (v, n) => { const q = v / n; const p = 10 ** Math.floor(Math.log10(q)); return [1, 2, 5, 10].map((k) => k * p).find((k) => k >= q * 0.999); };
export function grafik({ A, T, vid }) { const tmax0 = 2 * T; const dt = shag(tmax0, 12); const da = shag(A, 3); const n = Math.ceil(tmax0 / dt - 1e-9); return svgGraf({ A, T, vid, tmax: n * dt, dt, da, kt: n > 10 ? 2 : 1 }); }

/* ---------- Задания ---------- */
export const UTVERZHDENIYA = [
  ['Период – это время одного полного колебания.', true, 'Измеряют в секундах.'], ['Частота измеряется в секундах.', false, 'В герцах: 1 Гц – одно колебание в секунду.'], ['Если период 0,5 с, частота 2 Гц.', true, 'ν = 1 : T = 1 : 0,5 = 2 Гц.'], ['Амплитуда – расстояние между крайними положениями.', false, 'От положения равновесия до крайнего.'],
  ['Период нитяного маятника зависит от массы шарика.', false, 'Зависит от длины нити и g.'], ['Нить удлинили в 4 раза – период вырос в 2 раза.', true, 'Длина стоит под корнем.'], ['На Луне маятник качается медленнее, чем на Земле.', true, 'g меньше, значит период больше.'], ['Чем жёстче пружина, тем больше период груза на ней.', false, 'Тем меньше: T = 2π · √(m : k).'],
  ['Скорость маятника больше всего в положении равновесия.', true, 'Там вся энергия кинетическая.'], ['В крайнем положении маятник на миг останавливается.', true, 'Скорость равна нулю, потом меняет направление.'], ['За один период тело проходит путь, равный двум амплитудам.', false, 'Четыре амплитуды: туда и обратно.'], ['Свободные колебания из-за трения затухают.', true, 'Механическая энергия переходит во внутреннюю.'],
  ['Игла швейной машины совершает свободные колебания.', false, 'Вынужденные: её двигает мотор.'], ['При резонансе амплитуда резко растёт.', true, 'Частота внешней силы близка к собственной частоте.'],
];
export const ZADANIYA = [['0', 'все подряд'], ['1', 'период и частота'], ['2', 'нитяной маятник'], ['3', 'груз на пружине'], ['4', 'уравнение колебаний'], ['5', 'прочитать график'], ['6', 'верно – неверно']];
const EDI = /\s*(рад\/с|Н\/м|м\/с|кГц|Гц|сек|кг|см|мм|м|с|г)\s*$/i; const otv = (n, e) => ({ verno: (t) => { const v = chislo(String(t).replace(/^[^=≈]*[=≈]/, '').replace(EDI, '')); return v !== null && !Number.isNaN(v) && Math.abs(v - n) <= Math.max(Math.abs(n) * 0.021, 1e-9); }, otvet: `${o4(n)} ${e}` });
export function zadachaKb(vid = 0, rnd = Math.random) {
  const ot = (a, b) => a + Math.floor(rnd() * (b - a + 1)); const vz = (A) => A[ot(0, A.length - 1)]; vid = Number(vid) || ot(1, 6);
  if (vid === 1) { const [N, t] = vz([[20, 40], [30, 15], [50, 25], [12, 60], [100, 20], [45, 90], [60, 30], [10, 4], [25, 100], [200, 50]]); const r = period({ t: [t, 'с'], N }); const q = ot(0, 2); if (q < 2) return { vopros: `Тело совершило ${N} колебаний за ${t} с. Найдите ${q ? 'частоту в герцах' : 'период в секундах'}.`, ...(q ? otv(r.nu, 'Гц') : otv(r.T, 'с')), razbor: r.shagi.slice(0, 2) }; const nu = vz([0.5, 2, 4, 5, 10, 20, 25, 50, 0.2, 0.25]); return { vopros: `Частота колебаний ${okr(nu)} Гц. Найдите период в секундах.`, ...otv(1 / nu, 'с'), razbor: period({ nu: [nu, 'Гц'] }).shagi.slice(0, 1) }; }
  if (vid === 2) { const l = vz([0.1, 0.4, 0.9, 1.6, 2.5, 10]); const r = nit({ l: [l, 'м'], g: 10 }); if (rnd() < 0.6) return { vopros: `Длина нити маятника ${okr(l)} м. Найдите период в секундах, g = 10 м/с², π = 3,14.`, ...otv(r.T, 'с'), razbor: r.shagi.slice(0, 2) }; const k = vz([2, 3, 4, 5]); return { vopros: `Нить маятника удлинили в ${k * k} раз${[4].includes(k * k) ? 'а' : ''}. Во сколько раз вырос период?`, ...otv(k, 'раза'), verno: (t) => Number((String(t).match(/\d+/) ?? [])[0]) === k, otvet: k === 5 ? '5 раз' : `${k} раза`, razbor: [`Период пропорционален корню из длины: √${k * k} = ${k}.`] }; }
  if (vid === 3) { const [m, k] = vz([[1, 100], [0.4, 40], [0.5, 200], [0.1, 40], [2, 50], [4, 100], [0.9, 10], [0.25, 100]]); const r = pruzh({ m: [m, 'кг'], k: [k, 'Н/м'] }); return { vopros: `Груз массой ${okr(m)} кг висит на пружине жёсткостью ${k} Н/м. Найдите период колебаний в секундах, π = 3,14.`, ...otv(r.T, 'с'), razbor: r.shagi.slice(0, 2) }; }
  if (vid === 4) { const A = vz([2, 3, 5, 8, 10, 12]); const n = vz([1, 2, 4, 5, 8, 10, 20]); const q = ot(0, 2); const T = 2 / n; const z = `x = ${A} · cos (${n === 1 ? '' : n}πt)`; const S = [`Сравниваем с x = A · cos (ωt): A = ${A} см, ω = ${n === 1 ? '' : n}π рад/с.`]; return { vopros: `Координата меняется по закону ${z}, x в сантиметрах. Найдите ${['амплитуду в сантиметрах', 'период в секундах', 'частоту в герцах'][q]}.`, ...[otv(A, 'см'), otv(T, 'с'), otv(1 / T, 'Гц')][q], razbor: q ? [...S, `T = 2π : ω = 2 : ${n} = ${o4(T)} с`, ...(q > 1 ? [`ν = 1 : T = ${o4(1 / T)} Гц`] : [])] : S }; }
  if (vid === 5) { const A = vz([2, 3, 4, 5, 6]); const [T, dt] = vz([[4, 1], [8, 1], [2, 0.5], [0.8, 0.2], [1.2, 0.1], [6, 1]]); const v = vz(['cos', 'sin']); const q = ot(0, 2); return { ris: { A, T, vid: v, tmax: dt * Math.ceil((1.5 * T) / dt), dt, da: 1 }, vopros: `По графику найдите ${['амплитуду в сантиметрах', 'период в секундах', 'частоту в герцах'][q]}.`, ...[otv(A, 'см'), otv(T, 'с'), otv(1 / T, 'Гц')][q], razbor: [['Амплитуда – самое большое отклонение от оси t.', `A = ${A} см`], ['Период – время между соседними вершинами. Между соседними пересечениями оси – только половина периода.', `T = ${okr(T)} с`], [`Период по графику T = ${okr(T)} с.`, `ν = 1 : T = 1 : ${okr(T)} ${rav(1 / T, 'Гц')}`]][q] }; }
  const [q, da, p] = vz(UTVERZHDENIYA); return { vopros: `Верно ли утверждение: «${q}»`, verno: (s) => (da ? /^\s*(да|верно|\+)/i : /^\s*(нет|неверно|не верно|[-–−])/i).test(s), otvet: da ? 'да' : 'нет', razbor: [p] };
}
