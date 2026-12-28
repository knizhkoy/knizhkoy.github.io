// Сила упругости: закон Гука, груз на пружине, две пружины, энергия и работа, рисунок пружины, задания тренажёра.
import { chislo } from './parallelogramm.js';
import { KR, okr, SI2, strela, ZE } from './nyuton.js';

export { okr };
const zn = (n) => (Math.abs(Number(Number(n).toPrecision(4)) - n) <= Math.abs(n) * 1e-9 ? '=' : '≈'); const ravno = (n, e = '') => `${zn(n)} ${okr(n)}${e ? ` ${e}` : ''}`; const ch = (n) => Number(n.toPrecision(8));
export const FF = { Н: 1, кН: 1000 }; export const KK = { 'Н/м': 1, 'кН/м': 1000, 'Н/см': 100 }; export const XX = { см: 0.01, м: 1, мм: 0.001 }; export const MM = { кг: 1, г: 1e-3, т: 1000 };
const vSi = (S, z, q, E, e) => { const n = q[0] * E[q[1]]; if (E[q[1]] !== 1) S.push(`${z} = ${okr(q[0])} ${q[1]} ${ravno(n, e)}`); return n; }; const dl = (x) => `${okr(x)} м${Math.abs(x) < 1 ? ` = ${okr(x * 100)} см` : ''}`;
/** Закон Гука: заданы две величины из трёх, каждая [число, единица]. */
export function guk({ F, k, x }) {
  if ([F, k, x].filter(Boolean).length !== 2) throw new Error('Впишите любые две величины, третью оставьте пустой.'); const S = []; const f = F && vSi(S, 'F', F, FF, 'Н'); const j = k && vSi(S, 'k', k, KK, 'Н/м'); const d = x && vSi(S, 'x', x, XX, 'м');
  if (!F) { const n = j * d; S.push(`F = k · x = ${okr(j)} · ${okr(d)} ${ravno(n, 'Н')}`); return { chto: 'F', F: n, k: j, x: d, shagi: S }; } if (!k) { const n = f / d; S.push(`k = F : x = ${okr(f)} : ${okr(d)} ${ravno(n, 'Н/м')}`); return { chto: 'k', F: f, k: n, x: d, shagi: S }; } const n = f / j; S.push(`x = F : k = ${okr(f)} : ${okr(j)} ${zn(n)} ${dl(n)}`); return { chto: 'x', F: f, k: j, x: n, shagi: S };
}
/** Груз висит на пружине: m · g = k · x. */
export function gruz({ m, k, x, g = 9.8 }) {
  if ([m, k, x].filter(Boolean).length !== 2) throw new Error('Впишите любые две величины, третью оставьте пустой.'); const S = ['Груз висит неподвижно: сила упругости равна силе тяжести, k · x = m · g']; const M = m && vSi(S, 'm', m, MM, 'кг'); const j = k && vSi(S, 'k', k, KK, 'Н/м'); const d = x && vSi(S, 'x', x, XX, 'м');
  if (!m) { const n = (j * d) / g; S.push(`F = k · x = ${okr(j)} · ${okr(d)} ${ravno(j * d, 'Н')}`, `m = F : g = ${okr(j * d)} : ${okr(g)} ${ravno(n, 'кг')}`); return { chto: 'm', m: n, k: j, x: d, F: j * d, shagi: S }; } const F = M * g; S.push(`F = m · g = ${okr(M)} · ${okr(g)} ${ravno(F, 'Н')}`); if (!k) { S.push(`k = F : x = ${okr(F)} : ${okr(d)} ${ravno(F / d, 'Н/м')}`); return { chto: 'k', m: M, k: F / d, x: d, F, shagi: S }; } S.push(`x = F : k = ${okr(F)} : ${okr(j)} ${zn(F / j)} ${dl(F / j)}`); return { chto: 'x', m: M, k: j, x: F / j, F, shagi: S };
}
export const SOED = [['ryadom', 'рядом (параллельно)'], ['drug', 'друг за другом (последовательно)']];
export function dve({ vid, k1, k2 }) { if (vid === 'ryadom') { const n = k1 + k2; return { k: n, shagi: ['Пружины рядом растягиваются одинаково, их силы складываются.', `k = k_{1} + k_{2} = ${okr(k1)} + ${okr(k2)} ${ravno(n, 'Н/м')}`] }; } const n = (k1 * k2) / (k1 + k2); return { k: n, shagi: ['Пружины друг за другом тянет одна и та же сила, складываются удлинения.', `k = k_{1} · k_{2} : (k_{1} + k_{2}) = ${okr(k1)} · ${okr(k2)} : (${okr(k1)} + ${okr(k2)}) ${ravno(n, 'Н/м')}`] }; }
/** Энергия пружины и работа, чтобы изменить удлинение с x1 до x2. */
export function energiya({ k, x1, x2 }) { const S = []; const j = vSi(S, 'k', k, KK, 'Н/м'); const a = x1 ? vSi(S, 'x_{1}', x1, XX, 'м') : 0; const b = vSi(S, a ? 'x_{2}' : 'x', x2, XX, 'м'); const E1 = (j * a * a) / 2; const E2 = (j * b * b) / 2; if (a) S.push(`E_{1} = k · x_{1}² : 2 = ${okr(j)} · ${okr(a)}² : 2 ${ravno(E1, 'Дж')}`); S.push(`E${a ? '_{2}' : ''} = k · x${a ? '_{2}' : ''}² : 2 = ${okr(j)} · ${okr(b)}² : 2 ${ravno(E2, 'Дж')}`); const A = E2 - E1; if (a) S.push(A >= 0 ? `Чтобы растянуть, нужно совершить работу A = E_{2} − E_{1} = ${okr(E2)} − ${okr(E1)} ${ravno(A, 'Дж')}` : `Пружина сама совершит работу A = E_{1} − E_{2} = ${okr(E1)} − ${okr(E2)} ${ravno(-A, 'Дж')}`); return { E: E2, A: Math.abs(A), dva: !!a, shagi: S }; }
export const PRIMERY = [['Школьный динамометр', 40], ['Резиновый жгут', 100], ['Пружина авторучки', 300], ['Пружина эспандера', 500], ['Пружина подвески автомобиля', 25000]];

/* ---------- Рисунок ---------- */
const T = (t, x, y, size, c = '#222') => ({ t, x, y, size, c }); const lin = (d, c, lw) => ({ d, m: [0, 0, 1], stroke: c, lw }); const f2 = (n) => +n.toFixed(2);
/** Пружина от y1 до y2 по вертикали: одно и то же число витков, длина разная. */
export function pruzhina(cx, y1, y2, { r = 5, n = 9, c = '#444', lw = 0.6 } = {}) { const a = y1 + 2; const b = y2 - 2; let d = `M${f2(cx)} ${f2(y1)}V${f2(a)}`; for (let i = 0; i < n; i += 1) d += `L${f2(cx + (i % 2 ? -r : r))} ${f2(a + ((b - a) * (i + 0.5)) / n)}`; return lin(`${d}L${f2(cx)} ${f2(b)}V${f2(y2)}`, c, lw); }
const kor = (x, y, w, h, f) => ({ d: `M${f2(x)} ${f2(y)}h${w}v${h}h${-w}Z`, m: [0, 0, 1], fill: f, stroke: '#222', lw: 0.4 });
/** Линейка в сантиметрах, пружина без груза и с грузом. l0, l – в сантиметрах, sm – миллиметров рисунка в сантиметре. */
export function risLin(x, y, { l0, l, gruzT }, { sm = 6.6, dl: D = 10 } = {}) {
  const out = [lin(`M${x} ${y}H${x + 78}`, '#222', 1.1), kor(x + 2, y, 9, D * sm + 3, '#fff3c9')]; for (let i = 0; i <= D; i += 1) out.push(lin(`M${x + 11} ${f2(y + i * sm)}h-3.4`, '#222', 0.3), ...(i ? [T(String(i), x + 5, y + i * sm + 1.4, 3.6)] : [])); out.push(T('см', x + 6.5, y + D * sm + 8, 3.8, '#555'));
  for (const [i, L] of [l0, l].entries()) { const cx = x + 32 + i * 30; const e = y + L * sm; out.push(pruzhina(cx, y, e), lin(`M${x + 11} ${f2(e)}H${cx}`, '#c9a227', 0.25)); if (i) out.push(kor(cx - 8, e, 16, 9, '#cfe3f7'), T(gruzT, cx, e + 6.2, 4.2)); } return out;
}
/** Груз на пружине со стрелками сил. */
export function risSily(x, y, { x: t, F }) { const cx = x + 74; return [lin(`M${x + 8} ${y + 4}H${x + 96}`, '#222', 1.1), pruzhina(x + 26, y + 4, y + 30), lin(`M${x + 26} ${y + 30}H${x + 58}M${x + 74} ${y + 48}H${x + 44}`, '#999', 0.25), ...strela(x + 48, y + 30, x + 48, y + 48, ZE, 0.7), T(t, x + 58.5, y + 41, 4.2, ZE), pruzhina(cx, y + 4, y + 48), kor(cx - 8, y + 48, 16, 11, '#cfe3f7'), ...strela(cx + 12, y + 53, cx + 12, y + 31, KR, 1), T(F, cx + 25, y + 36, 4.4, KR), ...strela(cx, y + 53, cx, y + 73, SI2, 1), T('mg', cx + 6, y + 71, 4.4, SI2), T('без груза', x + 26, y + 37, 3.8, '#555')]; }
export const vsvg = (E, W, H, alt, sh = 420) => `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${alt}" style="display:block;width:100%;max-width:${sh}px;margin:8px auto">${E.map((e) => (e.t ? `<text x="${e.x}" y="${e.y}" font-size="${e.size}" text-anchor="middle" fill="${e.c}">${e.t}</text>` : `<path d="${e.d}" fill="${e.fill ?? 'none'}"${e.stroke ? ` stroke="${e.stroke}" stroke-width="${e.lw}" stroke-linejoin="round"` : ''}/>`)).join('')}</svg>`;
export const svgSily = (r) => vsvg(risSily(0, 0, { x: `x = ${okr(r.x * 100)} см`, F: `F = ${okr(r.F)} Н` }), 116, 77, 'Пружина без груза и с грузом, сила упругости направлена вверх, сила тяжести вниз');

/* ---------- Задания ---------- */
export const UTVERZHDENIYA = [
  ['Сила упругости возникает, когда тело деформируют.', true, 'Растянули, сжали или согнули – появилась сила упругости.'], ['Сила упругости направлена туда же, куда тянут пружину.', false, 'Наоборот: она возвращает пружину к прежней длине.'], ['Закон Гука: F = k · x.', true, 'k – жёсткость, x – удлинение.'], ['Жёсткость измеряют в ньютонах.', false, 'В ньютонах на метр, Н/м.'],
  ['Удлинение вдвое больше – сила вдвое больше.', true, 'Пока работает закон Гука.'], ['Закон Гука верен для любой деформации.', false, 'Только для малых упругих деформаций.'], ['Пластилин после сжатия сам возвращает форму.', false, 'Не возвращает: его деформация пластическая.'], ['Чем больше жёсткость, тем легче растянуть пружину.', false, 'Тем труднее: нужна большая сила.'],
  ['На книгу на столе действует сила упругости стола.', true, 'Её ещё называют силой реакции опоры.'], ['Пружинный динамометр измеряет силу по растяжению пружины.', true, 'Удлинение пропорционально силе.'], ['Половина пружины вдвое мягче целой.', false, 'Вдвое жёстче: та же сила растянет её вдвое меньше.'], ['Две одинаковые пружины рядом вдвое жёстче одной.', true, 'k = k_{1} + k_{2}.'],
  ['Две одинаковые пружины друг за другом вдвое жёстче одной.', false, 'Вдвое мягче: складываются удлинения.'], ['Энергия растянутой пружины E = k · x² : 2.', true, 'Это потенциальная энергия упругости.'], ['Растянули вдвое сильнее – энергия вдвое больше.', false, 'В 4 раза: удлинение в квадрате.'], ['График F(x) для пружины – прямая через ноль.', true, 'Сила пропорциональна удлинению.'],
];
export const ZADANIYA = [['0', 'все подряд'], ['1', 'сила упругости'], ['2', 'жёсткость'], ['3', 'удлинение'], ['4', 'груз на пружине'], ['5', 'две пружины'], ['6', 'верно – неверно']];
const otv = (n, e) => ({ verno: (t) => { const v = chislo(String(t).replace(/^[^=]*=/, '').replace(/\s*(кН\/м|Н\/м|Н\/см|Н|см|мм|м|кг|г)\s*$/i, '')); return v !== null && !Number.isNaN(v) && Math.abs(v - n) <= Math.max(Math.abs(n) * 0.006, 1e-9); }, otvet: `${okr(n)} ${e}` });
export function zadachaUp(vid = 0, rnd = Math.random) {
  const ot = (a, b) => a + Math.floor(rnd() * (b - a + 1)); const vz = (A) => A[ot(0, A.length - 1)]; vid = Number(vid) || ot(1, 6); const k = vz([50, 100, 200, 250, 400, 500, 1000]); const x = vz([1, 2, 3, 4, 5, 6, 8, 10]); const F = ch((k * x) / 100);
  if (vid === 1) return { vopros: `Пружину жёсткостью ${okr(k)} Н/м растянули на ${x} см. Найдите силу упругости в ньютонах.`, ...otv(F, 'Н'), razbor: guk({ k: [k, 'Н/м'], x: [x, 'см'] }).shagi };
  if (vid === 2) return { vopros: `Под действием силы ${okr(F)} Н пружина удлинилась на ${x} см. Найдите жёсткость в Н/м.`, ...otv(k, 'Н/м'), razbor: guk({ F: [F, 'Н'], x: [x, 'см'] }).shagi };
  if (vid === 3) return { vopros: `На сколько сантиметров растянет пружину жёсткостью ${okr(k)} Н/м сила ${okr(F)} Н?`, ...otv(x, 'см'), razbor: guk({ F: [F, 'Н'], k: [k, 'Н/м'] }).shagi };
  if (vid === 4) { const m = vz([100, 200, 300, 400, 500]); const X = vz([1, 2, 4, 5]); const K = ch(m / 100 / (X / 100)); return rnd() < 0.5 ? { vopros: `Груз массой ${m} г растянул пружину на ${X} см. Найдите жёсткость в Н/м, g = 10 м/с².`, ...otv(K, 'Н/м'), razbor: gruz({ m: [m, 'г'], x: [X, 'см'], g: 10 }).shagi } : { vopros: `К пружине жёсткостью ${okr(K)} Н/м подвесили груз массой ${m} г. На сколько сантиметров она удлинится? g = 10 м/с².`, ...otv(X, 'см'), razbor: gruz({ m: [m, 'г'], k: [K, 'Н/м'], g: 10 }).shagi }; }
  if (vid === 5) { const [a, b] = vz([[100, 100], [200, 200], [300, 600], [100, 400], [200, 300], [600, 600], [150, 300]]); const v = vz(['ryadom', 'drug']); const r = dve({ vid: v, k1: a, k2: b }); return { vopros: `Пружины жёсткостью ${a} и ${b} Н/м соединили ${v === 'ryadom' ? 'рядом, параллельно' : 'друг за другом'}. Найдите общую жёсткость в Н/м.`, ...otv(ch(r.k), 'Н/м'), razbor: r.shagi }; }
  const [q, da, p] = vz(UTVERZHDENIYA); return { vopros: `Верно ли утверждение: «${q}»`, verno: (s) => (da ? /^\s*(да|верно|\+)/i : /^\s*(нет|неверно|не верно|[-–−])/i).test(s), otvet: da ? 'да' : 'нет', razbor: [p] };
}
