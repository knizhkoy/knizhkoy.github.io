// Кинетическая и потенциальная энергия: расчёт по двум величинам, пружина, закон сохранения, график, задания.
import { chislo } from './parallelogramm.js';
import { okr } from './nyuton.js';

export { okr }; export const EM = { кг: 1, г: 1e-3, т: 1000 }; export const EV = { 'м/с': 1, 'км/ч': 1 / 3.6 }; export const EH = { м: 1, см: 0.01, км: 1000 }; export const EE = { Дж: 1, кДж: 1e3, МДж: 1e6 }; export const EK = { 'Н/м': 1, 'кН/м': 1000 };
const zn = (n) => (Math.abs(Number(Number(n).toPrecision(4)) - n) <= Math.abs(n) * 1e-9 ? '=' : '≈'); const ravno = (n, e = '') => `${zn(n)} ${okr(n)}${e ? ` ${e}` : ''}`;
export const edE = (q) => { const a = Math.abs(q); return a >= 1e6 ? `${okr(q / 1e6)} МДж` : a >= 1e4 ? `${okr(q / 1e3)} кДж` : `${okr(q)} Дж`; }; const Er = (q) => `${ravno(q, 'Дж')}${Math.abs(q) >= 1e4 ? ` = ${edE(q)}` : ''}`;
const vSI = (im, q, E, si, S) => { const n = q[0] * E[q[1]]; if (E[q[1]] !== 1) S.push(`${im} = ${okr(q[0])} ${q[1]} ${ravno(n, si)}`); return n; };
const dve = (o, K, slova) => { const net = K.filter((k) => o[k] === undefined); if (net.length !== 1) throw new Error(`Заполните ровно два поля: ${slova}. Третье страница найдёт.`); return net[0]; };
/** E = mv²/2. */
export function kinet({ m, v, E }) {
  const chto = dve({ m, v, E }, ['m', 'v', 'E'], 'массу, скорость или энергию'); const S = []; const M = m && vSI('m', m, EM, 'кг', S); const V = v && vSI('v', v, EV, 'м/с', S); const q = E && vSI('E', E, EE, 'Дж', S);
  if (chto === 'E') { const r = (M * V * V) / 2; S.push(`E_{к} = m · v^{2} : 2 = ${okr(M)} · ${okr(V)}^{2} : 2 ${Er(r)}`); return { chto, E: r, m: M, v: V, shagi: S }; }
  if (chto === 'm') { const r = (2 * q) / (V * V); S.push(`m = 2E_{к} : v^{2} = 2 · ${okr(q)} : ${okr(V)}^{2} ${ravno(r, 'кг')}`); return { chto, m: r, v: V, E: q, shagi: S }; }
  const r = Math.sqrt((2 * q) / M); S.push(`v = √(2E_{к} : m) = √(2 · ${okr(q)} : ${okr(M)}) ${ravno(r, 'м/с')}`, `Это ${okr(r * 3.6)} км/ч.`); return { chto, v: r, m: M, E: q, shagi: S };
}
/** E = mgh. */
export function poten({ m, h, E, g = 10 }) {
  const chto = dve({ m, h, E }, ['m', 'h', 'E'], 'массу, высоту или энергию'); const S = []; const M = m && vSI('m', m, EM, 'кг', S); const H = h && vSI('h', h, EH, 'м', S); const q = E && vSI('E', E, EE, 'Дж', S);
  if (chto === 'E') { const r = M * g * H; S.push(`E_{п} = m · g · h = ${okr(M)} · ${okr(g)} · ${okr(H)} ${Er(r)}`); return { chto, E: r, m: M, h: H, shagi: S }; }
  if (chto === 'm') { const r = q / (g * H); S.push(`m = E_{п} : (g · h) = ${okr(q)} : (${okr(g)} · ${okr(H)}) ${ravno(r, 'кг')}`); return { chto, m: r, h: H, E: q, shagi: S }; }
  const r = q / (M * g); S.push(`h = E_{п} : (m · g) = ${okr(q)} : (${okr(M)} · ${okr(g)}) ${ravno(r, 'м')}`); return { chto, h: r, m: M, E: q, shagi: S };
}
/** E = kx²/2. */
export function pruzhina({ k, x, E }) {
  const chto = dve({ k, x, E }, ['k', 'x', 'E'], 'жёсткость, удлинение или энергию'); const S = []; const K = k && vSI('k', k, EK, 'Н/м', S); const X = x && vSI('x', x, EH, 'м', S); const q = E && vSI('E', E, EE, 'Дж', S);
  if (chto === 'E') { const r = (K * X * X) / 2; S.push(`E_{п} = k · x^{2} : 2 = ${okr(K)} · ${okr(X)}^{2} : 2 ${Er(r)}`); return { chto, E: r, shagi: S }; }
  if (chto === 'k') { const r = (2 * q) / (X * X); S.push(`k = 2E_{п} : x^{2} = 2 · ${okr(q)} : ${okr(X)}^{2} ${ravno(r, 'Н/м')}`); return { chto, k: r, shagi: S }; }
  const r = Math.sqrt((2 * q) / K); S.push(`x = √(2E_{п} : k) = √(2 · ${okr(q)} : ${okr(K)}) ${ravno(r, 'м')}`); return { chto, x: r, shagi: S };
}
/** Падение или бросок вверх без сопротивления: h0 – начальная высота, v0 – начальная скорость, h – высота, на которой смотрим. */
export function sohr({ h0, v0, h, m, g = 10 }) {
  const S = []; const H = vSI('h_{0}', h0, EH, 'м', S); const V = vSI('v_{0}', v0, EV, 'м/с', S); const h1 = vSI('h', h, EH, 'м', S); const mx = H + (V * V) / (2 * g); if (mx === 0) throw new Error('Высота и скорость равны нулю: тело стоит на земле.'); if (h1 > mx + 1e-9) throw new Error(`Так высоко тело не поднимется. Наибольшая высота – ${okr(mx)} м.`);
  const v = Math.sqrt(Math.max(0, V * V + 2 * g * (H - h1))); S.push('Полная энергия сохраняется: m · g · h_{0} + m · v_{0}^{2} : 2 = m · g · h + m · v^{2} : 2. Масса сокращается.', `v = √(v_{0}^{2} + 2g(h_{0} − h)) = √(${okr(V)}^{2} + 2 · ${okr(g)} · (${okr(H)} − ${okr(h1)})) ${ravno(v, 'м/с')}`, `Наибольшая высота: h_{0} + v_{0}^{2} : (2g) = ${okr(H)} + ${okr(V)}^{2} : ${okr(2 * g)} ${ravno(mx, 'м')}`);
  const M = m ? vSI('m', m, EM, 'кг', S) : 1; const Ep = M * g * h1; const Ek = (M * v * v) / 2; if (m) S.push(`На высоте ${okr(h1)} м: E_{п} = ${edE(Ep)}, E_{к} = ${edE(Ek)}, вместе ${edE(Ep + Ek)}.`); return { v, mx, Ep, Ek, E: Ep + Ek, shagi: S };
}

/* ---------- Чертёж: столбики энергии ---------- */
const k2 = (n) => Math.round(n * 100) / 100; export const KC = '#e8743b'; export const PC = '#3a86c8';
/** Горка: шарик в пяти точках и столбики E_п и E_к. Рамка 170 × 96, x, y – левый верх, k – масштаб. */
export function risGorka(x, y, k = 1, { otv = true } = {}) {
  const m = [0, 0, 1]; const Y = (t) => 14 + 46 * (1 - Math.cos((t - 0) * Math.PI * 2)) / 2; const X = (t) => 10 + 150 * t; const P = (a) => k2(x + a * k); const Q = (b) => k2(y + b * k); const E = []; const T = Array.from({ length: 41 }, (_, i) => i / 40);
  E.push({ d: `${T.map((t, i) => `${i ? 'L' : 'M'}${P(X(t))} ${Q(Y(t))}`).join('')}L${P(160)} ${Q(66)}L${P(10)} ${Q(66)}Z`, m, fill: '#e6f2dd', stroke: '#5b8a3c', lw: 0.7 * k });
  [0, 0.25, 0.5, 0.75, 1].forEach((t, i) => { const a = X(t); const b = Y(t) - 4.2; E.push({ d: `M${P(a - 4)} ${Q(b)}a${k2(4 * k)} ${k2(4 * k)} 0 1 0 ${k2(8 * k)} 0a${k2(4 * k)} ${k2(4 * k)} 0 1 0 ${k2(-8 * k)} 0Z`, m, fill: '#ffd34d', stroke: '#222222', lw: 0.6 * k }, { t: String(i + 1), x: P(a), y: Q(b + 1.7), size: 4.8 * k }); const p = (60 - Y(t)) / 46; const h = 22; const o = 94; E.push({ d: `M${P(a - 7)} ${Q(o)}h${k2(14 * k)}v${k2(-h * k)}h${k2(-14 * k)}Z`, m, fill: '#ffffff', stroke: '#222222', lw: 0.4 * k }); if (otv) { if (p > 0.01) E.push({ d: `M${P(a - 7)} ${Q(o)}h${k2(14 * k)}v${k2(-h * p * k)}h${k2(-14 * k)}Z`, m, fill: PC }); if (p < 0.99) E.push({ d: `M${P(a - 7)} ${Q(o - h * p)}h${k2(14 * k)}v${k2(-h * (1 - p) * k)}h${k2(-14 * k)}Z`, m, fill: KC }); } }); return E;
}
export const svgGorka = () => `<svg viewBox="0 0 170 98" role="img" aria-label="Шарик катится с горки: потенциальная энергия переходит в кинетическую и обратно" style="display:block;width:100%;max-width:560px;margin:8px auto">${risGorka(0, 0).map((e) => (e.t ? `<text x="${e.x}" y="${e.y}" font-size="${e.size}" text-anchor="middle" fill="#222">${e.t}</text>` : `<path d="${e.d}" fill="${e.fill ?? 'none'}"${e.stroke ? ` stroke="${e.stroke}" stroke-width="${e.lw}" stroke-linejoin="round"` : ''}/>`)).join('')}</svg>`;

/* ---------- Задания ---------- */
export const UTVERZHDENIYA = [
  ['Кинетическая энергия есть у любого движущегося тела.', true, 'Она зависит от массы и скорости.'], ['Если скорость увеличить вдвое, кинетическая энергия вырастет вдвое.', false, 'Вчетверо: скорость стоит в квадрате.'], ['У книги на полке есть потенциальная энергия относительно пола.', true, 'Книга поднята над полом: E = mgh.'], ['Энергию измеряют в ньютонах.', false, 'В джоулях. В ньютонах измеряют силу.'], ['У сжатой пружины есть потенциальная энергия.', true, 'Она равна kx²/2.'], ['У стоящей на дороге машины большая кинетическая энергия, потому что она тяжёлая.', false, 'Скорость равна нулю, значит и кинетическая энергия равна нулю.'], ['Когда мяч летит вверх, его кинетическая энергия уменьшается.', true, 'Она переходит в потенциальную.'], ['Потенциальная энергия не зависит от выбора нулевого уровня.', false, 'Высоту отсчитывают от нулевого уровня, поэтому зависит.'],
  ['Без трения полная механическая энергия сохраняется.', true, 'Сумма кинетической и потенциальной энергии не меняется.'], ['Из-за трения энергия исчезает.', false, 'Она переходит во внутреннюю: тела нагреваются.'], ['В верхней точке полёта мяча, брошенного вертикально, кинетическая энергия равна нулю.', true, 'На мгновение скорость равна нулю.'], ['Если массу увеличить втрое, потенциальная энергия вырастет втрое.', true, 'E = mgh, энергия прямо пропорциональна массе.'], ['Скорость падения без сопротивления воздуха зависит от массы.', false, 'Масса сокращается: v = √(2gh).'], ['1 кДж = 1000 Дж.', true, 'Приставка «кило» – тысяча.'], ['Кинетическая энергия может быть отрицательной.', false, 'Масса положительна, квадрат скорости не бывает отрицательным.'], ['Вода за плотиной обладает потенциальной энергией.', true, 'На электростанции она переходит в кинетическую и электрическую.'],
];
export const ZADANIYA = [['0', 'все подряд'], ['1', 'кинетическая энергия'], ['2', 'потенциальная энергия'], ['3', 'найти скорость'], ['4', 'найти массу'], ['5', 'найти высоту'], ['6', 'пружина'], ['7', 'закон сохранения'], ['8', 'верно – неверно']];
const otv = (n, e) => ({ verno: (t) => { const s = String(t).replace(/^[^=]*=/, '').replace(/\s*(кДж|МДж|Дж|кг|м\/с|м)\s*$/i, ''); const q = chislo(s); return q !== null && !Number.isNaN(q) && Math.abs(q - n) <= Math.max(Math.abs(n) * 0.006, 1e-9); }, otvet: `${okr(n)} ${e}` });
/** Задача тренажёра: { vopros, verno(s), otvet, razbor }. */
export function zadachaEn(vid = 0, rnd = Math.random) {
  const ot = (a, b) => a + Math.floor(rnd() * (b - a + 1)); const vz = (A) => A[ot(0, A.length - 1)]; vid = Number(vid) || ot(1, 8); const m = vz([0.2, 0.5, 1, 2, 4, 5, 10, 20, 60, 80]); const v = vz([2, 3, 4, 5, 6, 8, 10, 12, 20]); const h = vz([1, 2, 3, 5, 8, 10, 12, 20, 25]); const E = (m * v * v) / 2;
  if (vid === 1) return { vopros: `Тело массой ${okr(m)} кг движется со скоростью ${v} м/с. Найдите кинетическую энергию в джоулях.`, ...otv(E, 'Дж'), razbor: [`E = m · v^{2} : 2 = ${okr(m)} · ${v}^{2} : 2 = ${okr(m)} · ${v * v} : 2 = ${okr(E)} Дж`] };
  if (vid === 2) return { vopros: `Тело массой ${okr(m)} кг подняли на высоту ${h} м. Найдите потенциальную энергию в джоулях, g = 10 Н/кг.`, ...otv(m * 10 * h, 'Дж'), razbor: [`E = m · g · h = ${okr(m)} · 10 · ${h} = ${okr(m * 10 * h)} Дж`] };
  if (vid === 3) return { vopros: `Кинетическая энергия тела массой ${okr(m)} кг равна ${okr(E)} Дж. Найдите скорость в м/с.`, ...otv(v, 'м/с'), razbor: [`v^{2} = 2E : m = 2 · ${okr(E)} : ${okr(m)} = ${v * v}`, `v = √${v * v} = ${v} м/с`] };
  if (vid === 4) return { vopros: `Тело движется со скоростью ${v} м/с, его кинетическая энергия ${okr(E)} Дж. Найдите массу в килограммах.`, ...otv(m, 'кг'), razbor: [`m = 2E : v^{2} = 2 · ${okr(E)} : ${v * v} = ${okr(m)} кг`] };
  if (vid === 5) return { vopros: `Потенциальная энергия тела массой ${okr(m)} кг равна ${okr(m * 10 * h)} Дж. На какой высоте оно находится? g = 10 Н/кг.`, ...otv(h, 'м'), razbor: [`h = E : (m · g) = ${okr(m * 10 * h)} : (${okr(m)} · 10) = ${h} м`] };
  if (vid === 6) { const k = vz([100, 200, 400, 500, 1000, 2000]); const x = vz([2, 4, 5, 10, 20]); const e = (k * (x / 100) ** 2) / 2; return { vopros: `Пружину жёсткостью ${okr(k)} Н/м сжали на ${x} см. Найдите её энергию в джоулях.`, ...otv(e, 'Дж'), razbor: [`x = ${x} см = ${okr(x / 100)} м`, `E = k · x^{2} : 2 = ${okr(k)} · ${okr(x / 100)}^{2} : 2 = ${okr(e)} Дж`] }; }
  if (vid === 7) { const [H, u] = vz([[5, 10], [20, 20], [45, 30], [80, 40], [1.8, 6], [3.2, 8], [0.8, 4], [7.2, 12], [1.25, 5]]); return rnd() < 0.5 ? { vopros: `Мяч падает без начальной скорости с высоты ${okr(H)} м. С какой скоростью он достигнет земли? Ответ в м/с, g = 10 м/с², сопротивления нет.`, ...otv(u, 'м/с'), razbor: ['m · g · h = m · v^{2} : 2, масса сокращается', `v = √(2gh) = √(2 · 10 · ${okr(H)}) = √${okr(20 * H)} = ${u} м/с`] } : { vopros: `Мяч бросили вертикально вверх со скоростью ${u} м/с. На какую высоту он поднимется? Ответ в метрах, g = 10 м/с², сопротивления нет.`, ...otv(H, 'м'), razbor: ['m · v^{2} : 2 = m · g · h, масса сокращается', `h = v^{2} : (2g) = ${u * u} : 20 = ${okr(H)} м`] }; }
  const [t, da, p] = vz(UTVERZHDENIYA); return { vopros: `Верно ли утверждение: «${t}»`, verno: (s) => (da ? /^\s*(да|верно|\+)/i : /^\s*(нет|неверно|не верно|[-–−])/i).test(s), otvet: da ? 'да' : 'нет', razbor: [p] };
}
