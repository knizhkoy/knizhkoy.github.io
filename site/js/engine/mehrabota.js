// Механическая работа, мощность и КПД: A = Fs·cos α, N = A : t, N = Fv, подъём груза, рисунок силы и пути, задания тренажёра.
import { chislo } from './parallelogramm.js';
import { KR, okr, SI2, strela } from './nyuton.js';

export { okr };
const zn = (n) => (Math.abs(Number(Number(n).toPrecision(4)) - n) <= Math.abs(n) * 1e-9 ? '=' : '≈'); const ravno = (n, e = '') => `${zn(n)} ${okr(n)}${e ? ` ${e}` : ''}`;
export const FF = { Н: 1, кН: 1000 }; export const SS = { м: 1, см: 0.01, км: 1000 }; export const TT = { с: 1, мин: 60, ч: 3600 }; export const AA = { Дж: 1, кДж: 1000, МДж: 1e6 }; export const NN = { Вт: 1, кВт: 1000, 'л. с.': 735.5 }; export const MM = { кг: 1, г: 1e-3, т: 1000 }; export const VV = { 'м/с': 1, 'км/ч': 1 / 3.6 };
const vSI = (q, E, s, im, S) => { const n = q[0] * E[q[1]]; if (E[q[1]] !== 1) S.push(`${im} = ${okr(q[0])} ${q[1]} ${ravno(n, s)}`); return n; }; const dva = (A) => { if (A.filter((q) => q !== undefined).length !== 2) throw new Error('Впишите любые два поля, третье оставьте пустым.'); };
export const kos = (a) => Math.round(Math.cos((a * Math.PI) / 180) * 1e10) / 1e10;

/** A = F · s · cos α: известны два из трёх, угол по умолчанию 0. */
export function rabota({ F, s, A, a = 0 }) {
  dva([F, s, A]); if (!(a >= 0 && a <= 180)) throw new Error('Угол между силой и движением – от 0 до 180 градусов.'); const S = []; const c = kos(a); const f = F && vSI(F, FF, 'Н', 'F', S); const p = s && vSI(s, SS, 'м', 's', S); const w = A && vSI(A, AA, 'Дж', 'A', S); const ug = a !== 0; if (ug) S.push(`cos ${okr(a)}° ${ravno(c)}`); const k = ug ? ` · ${c < 0 ? `(${okr(c)})` : okr(c)}` : '';
  if (!A) { const n = f * p * c; S.push(`A = F · s${ug ? ' · cos α' : ''} = ${okr(f)} · ${okr(p)}${k} ${ravno(n, 'Дж')}`); if (!c) S.push('Сила перпендикулярна движению, работы нет.'); else if (c < 0) S.push('Работа отрицательная: сила мешает движению.'); return { chto: 'A', A: n, shagi: S }; }
  if (c <= 0) throw new Error('При таком угле работа не бывает положительной. Возьмите угол меньше 90 градусов.'); if (!F) { const n = w / (p * c); S.push(`F = A : ${ug ? '(s · cos α)' : 's'} = ${okr(w)} : ${ug ? `(${okr(p)}${k})` : okr(p)} ${ravno(n, 'Н')}`); return { chto: 'F', F: n, shagi: S }; } const n = w / (f * c); S.push(`s = A : ${ug ? '(F · cos α)' : 'F'} = ${okr(w)} : ${ug ? `(${okr(f)}${k})` : okr(f)} ${ravno(n, 'м')}`); return { chto: 's', s: n, shagi: S };
}
const ls = (n, S) => { if (n >= 1000) S.push(`${okr(n)} Вт ${ravno(n / 1000, 'кВт')} ≈ ${okr(Number((n / 735.5).toPrecision(3)))} л. с.`); };
/** N = A : t, известны два из трёх. */
export function moshchnost({ A, t, N }) {
  dva([A, t, N]); const S = []; const w = A && vSI(A, AA, 'Дж', 'A', S); const T = t && vSI(t, TT, 'с', 't', S); const n = N && vSI(N, NN, 'Вт', 'N', S); if (!N) { const q = w / T; S.push(`N = A : t = ${okr(w)} : ${okr(T)} ${ravno(q, 'Вт')}`); ls(q, S); return { chto: 'N', N: q, shagi: S }; } if (!A) { const q = n * T; S.push(`A = N · t = ${okr(n)} · ${okr(T)} ${ravno(q, 'Дж')}`); return { chto: 'A', A: q, shagi: S }; } const q = w / n; S.push(`t = A : N = ${okr(w)} : ${okr(n)} ${ravno(q, 'с')}`); return { chto: 't', t: q, shagi: S };
}
/** N = F · v при равномерном движении, известны два из трёх. */
export function tyaga({ N, F, v }) {
  dva([N, F, v]); const S = []; const n = N && vSI(N, NN, 'Вт', 'N', S); const f = F && vSI(F, FF, 'Н', 'F', S); const u = v && vSI(v, VV, 'м/с', 'v', S); if (!N) { const q = f * u; S.push(`N = F · v = ${okr(f)} · ${okr(u)} ${ravno(q, 'Вт')}`); ls(q, S); return { chto: 'N', N: q, shagi: S }; } if (!F) { const q = n / u; S.push(`F = N : v = ${okr(n)} : ${okr(u)} ${ravno(q, 'Н')}`); return { chto: 'F', F: q, shagi: S }; } const q = n / f; S.push(`v = N : F = ${okr(n)} : ${okr(f)} ${ravno(q, 'м/с')}`); return { chto: 'v', v: q, shagi: S };
}
/** Равномерный подъём: A = mgh; время и затраченная работа – по желанию. */
export function podem({ m, h, g = 10, t, Az }) {
  if (!m || !h) throw new Error('Впишите массу и высоту.'); const S = []; const M = vSI(m, MM, 'кг', 'm', S); const H = vSI(h, SS, 'м', 'h', S); const F = M * g; const A = F * H; S.push(`Сила равна силе тяжести: F = m · g = ${okr(M)} · ${okr(g)} ${ravno(F, 'Н')}`, `A = F · h = ${okr(F)} · ${okr(H)} ${ravno(A, 'Дж')}`); let N = null; let kpd = null;
  if (t) { const T = vSI(t, TT, 'с', 't', S); N = A / T; S.push(`N = A : t = ${okr(A)} : ${okr(T)} ${ravno(N, 'Вт')}`); ls(N, S); } if (Az) { const z = vSI(Az, AA, 'Дж', 'A_{з}', S); if (z < A * (1 - 1e-9)) throw new Error(`Полезная работа ${okr(A)} Дж. Затраченная не может быть меньше.`); kpd = (A / z) * 100; S.push(`η = A : A_{з} · 100 % = ${okr(A)} : ${okr(z)} · 100 % ${ravno(kpd, '%')}`); } return { F, A, N, kpd, shagi: S };
}
/** КПД: полезная работа, затраченная работа, η в процентах; известны два из трёх. */
export function kpd({ Ap, Az, k }) {
  dva([Ap, Az, k]); if (k > 100) throw new Error('КПД не бывает больше 100 %.'); const S = []; const p = Ap && vSI(Ap, AA, 'Дж', 'A_{п}', S); const z = Az && vSI(Az, AA, 'Дж', 'A_{з}', S); if (!k) { if (p > z) throw new Error('Полезная работа не может быть больше затраченной.'); const q = (p / z) * 100; S.push(`η = A_{п} : A_{з} · 100 % = ${okr(p)} : ${okr(z)} · 100 % ${ravno(q, '%')}`); return { chto: 'k', k: q, shagi: S }; } S.push(`${okr(k)} % = ${okr(k / 100)}`); if (!Ap) { const q = (z * k) / 100; S.push(`A_{п} = A_{з} · η = ${okr(z)} · ${okr(k / 100)} ${ravno(q, 'Дж')}`); return { chto: 'Ap', Ap: q, shagi: S }; } const q = (p * 100) / k; S.push(`A_{з} = A_{п} : η = ${okr(p)} : ${okr(k / 100)} ${ravno(q, 'Дж')}`); return { chto: 'Az', Az: q, shagi: S };
}
/** Мощность вокруг нас, Вт, примерно. */
export const PRIMERY = [['Светодиодная лампа', 10], ['Ноутбук', 60], ['Человек, долгая работа', 75], ['Телевизор', 100], ['Лошадь', 735], ['Утюг', 2000], ['Мотор лифта', 7500], ['Легковой автомобиль', 80000], ['Трактор', 110000], ['Тепловоз', 2200000]];

/* ---------- Рисунок: брусок, сила под углом и путь ---------- */
const T = (t, x, y, size, c = '#222') => ({ t, x, y, size, c });
export const SLUCHAI = [[0, 'тянут вперёд'], [60, 'верёвка под углом 60°'], [180, 'сила трения'], [90, 'сила опоры'], [120, 'тянут назад под углом 120°'], [-90, 'сила тяжести']];
export const znakRaboty = (a) => { const c = kos(a); return c > 0 ? 'A > 0' : c < 0 ? 'A < 0' : 'A = 0'; };
/** a – угол силы к движению; брусок едет вправо. Ширина 90, высота 48. */
export function risSila(x, y, a) { const [cx, cy] = [x + 36, y + 28.5]; const r = (a * Math.PI) / 180; const [ux, uy] = [Math.cos(r), -Math.sin(r)]; const L = a === -90 ? 14 : 22; const lx = cx + ux * (L + 4) + (Math.abs(ux) < 0.1 ? 4.5 : 0); const ly = cy + uy * (Math.abs(ux) < 0.1 ? L - 2 : L + 3.5) + 1.6; return [{ d: `M${x + 6} ${y + 34}h78`, m: [0, 0, 1], stroke: '#222', lw: 0.6 }, { d: `M${cx - 9} ${y + 23}h18v11h-18Z`, m: [0, 0, 1], fill: '#ffe08a', stroke: '#222', lw: 0.4 }, ...strela(cx, cy, cx + ux * L, cy + uy * L, KR, 1), T('F', lx, ly, 5, KR), ...strela(x + 52, y + 42, x + 78, y + 42, SI2, 1), T('s', x + 82, y + 43.6, 5, SI2)]; }
export const svgSila = (a, sh = 300) => `<svg viewBox="0 0 90 48" role="img" aria-label="Брусок едет вправо, стрелка F показывает силу, стрелка s – путь" style="display:block;width:100%;max-width:${sh}px;margin:8px auto">${risSila(0, 0, a).map((e) => (e.t ? `<text x="${e.x}" y="${e.y}" font-size="${e.size}" text-anchor="middle" fill="${e.c}">${e.t}</text>` : `<path d="${e.d}" fill="${e.fill ?? 'none'}"${e.stroke ? ` stroke="${e.stroke}" stroke-width="${e.lw}"` : ''}/>`)).join('')}</svg>`;

/* ---------- Задания ---------- */
export const UTVERZHDENIYA = [
  ['Работу измеряют в джоулях.', true, '1 Дж = 1 Н · 1 м.'], ['Если тело стоит, работа силы равна нулю.', true, 'Путь равен нулю, значит, и A = 0.'], ['Школьник держит рюкзак на месте и совершает механическую работу.', false, 'Рюкзак не движется: s = 0, A = 0.'], ['Сила трения скольжения о пол совершает отрицательную работу над ящиком.', true, 'Она направлена против движения.'],
  ['Сила тяжести совершает работу, когда тележка едет по ровному полу.', false, 'Сила перпендикулярна движению, работа равна 0.'], ['Мощность показывает, как быстро совершается работа.', true, 'N = A : t.'], ['Мощность измеряют в ньютонах.', false, 'В ваттах: 1 Вт = 1 Дж/с.'], ['Чем больше мощность, тем быстрее сделана та же работа.', true, 't = A : N.'],
  ['1 кВт – это 100 Вт.', false, '1 кВт = 1000 Вт.'], ['Лошадиная сила – единица силы.', false, 'Это единица мощности: примерно 735 Вт.'], ['КПД механизма может быть больше 100 %.', false, 'Полезная работа не больше затраченной.'], ['Наклонная плоскость даёт выигрыш в силе, но не в работе.', true, 'Это золотое правило механики.'],
  ['Ящик подняли вдвое выше – работа вдвое больше.', true, 'A = m · g · h.'], ['Киловатт-час – единица работы.', true, '1 кВт·ч = 3 600 000 Дж.'], ['Если силу и путь увеличить вдвое, работа вырастет вдвое.', false, 'Вырастет в 4 раза: 2 · 2.'], ['При одинаковой мощности сила тяги больше на меньшей скорости.', true, 'F = N : v.'],
];
export const ZADANIYA = [['0', 'все подряд'], ['1', 'работа, сила, путь'], ['2', 'работа под углом'], ['3', 'подъём груза'], ['4', 'мощность'], ['5', 'мощность и скорость'], ['6', 'КПД'], ['7', 'верно – неверно']];
const otv = (n, e) => ({ verno: (t) => { const s = String(t).replace(/^[^=]*=/, '').replace(/\s*(Дж|Вт|кВт|м\/с|Н|м|с|%)\s*$/i, ''); const m = /^\s*[-–−]/.test(s); const v = chislo(s.replace(/^\s*[-–−]\s*/, '')); const q = m && v ? -v : v; return q !== null && !Number.isNaN(q) && Math.abs(q - n) <= Math.max(Math.abs(n) * 0.006, 1e-9); }, otvet: `${okr(n)} ${e}` });
export function zadachaMr(vid = 0, rnd = Math.random) {
  const ot = (a, b) => a + Math.floor(rnd() * (b - a + 1)); const vz = (A) => A[ot(0, A.length - 1)]; vid = Number(vid) || ot(1, 7); const ch = (n) => Number(n.toPrecision(8)); const F = vz([20, 40, 50, 80, 120, 200, 300, 500]); const s = vz([2, 3, 5, 8, 10, 20, 50]);
  if (vid === 1) { const k = ot(0, 2); const A = F * s; if (!k) return { vopros: `Ящик тянут с силой ${F} Н на расстояние ${s} м. Найдите работу в джоулях.`, ...otv(A, 'Дж'), razbor: rabota({ F: [F, 'Н'], s: [s, 'м'] }).shagi }; if (k === 1) return { vopros: `Работа ${okr(A)} Дж совершена на пути ${s} м. Найдите силу в ньютонах.`, ...otv(F, 'Н'), razbor: rabota({ A: [A, 'Дж'], s: [s, 'м'] }).shagi }; return { vopros: `Сила ${F} Н совершила работу ${okr(A)} Дж. Найдите путь в метрах.`, ...otv(s, 'м'), razbor: rabota({ A: [A, 'Дж'], F: [F, 'Н'] }).shagi }; }
  if (vid === 2) { const a = vz([60, 90, 120, 180]); return { vopros: `Сила ${F} Н действует под углом ${a}° к направлению движения, путь ${s} м. Найдите работу в джоулях, cos ${a}° = ${okr(kos(a))}.`, ...otv(F * s * kos(a), 'Дж'), razbor: rabota({ F: [F, 'Н'], s: [s, 'м'], a }).shagi }; }
  if (vid === 3) { const m = vz([2, 5, 10, 20, 50, 200]); const h = vz([1.5, 2, 3, 5, 12]); return { vopros: `Груз массой ${m} кг равномерно подняли на высоту ${okr(h)} м. Найдите работу в джоулях, g = 10 Н/кг.`, ...otv(ch(m * h * 10), 'Дж'), razbor: podem({ m: [m, 'кг'], h: [h, 'м'] }).shagi }; }
  if (vid === 4) { const N = vz([50, 80, 200, 500, 1500]); const t = vz([5, 10, 20, 30, 60]); const k = ot(0, 2); if (!k) return { vopros: `Работа ${okr(N * t)} Дж совершена за ${t} с. Найдите мощность в ваттах.`, ...otv(N, 'Вт'), razbor: moshchnost({ A: [N * t, 'Дж'], t: [t, 'с'] }).shagi }; if (k === 1) return { vopros: `Мотор мощностью ${okr(N)} Вт работал ${t} с. Найдите работу в джоулях.`, ...otv(N * t, 'Дж'), razbor: moshchnost({ N: [N, 'Вт'], t: [t, 'с'] }).shagi }; return { vopros: `За сколько секунд мотор мощностью ${okr(N)} Вт совершит работу ${okr(N * t)} Дж?`, ...otv(t, 'с'), razbor: moshchnost({ A: [N * t, 'Дж'], N: [N, 'Вт'] }).shagi }; }
  if (vid === 5) { const f = vz([400, 500, 800, 1000, 1500]); const v = vz([36, 54, 72, 90]); return { vopros: `Автомобиль едет равномерно со скоростью ${v} км/ч, сила тяги ${okr(f)} Н. Найдите мощность в ваттах.`, ...otv(ch((f * v) / 3.6), 'Вт'), razbor: tyaga({ F: [f, 'Н'], v: [v, 'км/ч'] }).shagi }; }
  if (vid === 6) { const z = vz([200, 400, 500, 800, 1000]); const k = vz([40, 50, 60, 75, 80, 90]); if (rnd() < 0.6) return { vopros: `Полезная работа ${okr((z * k) / 100)} Дж, затраченная ${okr(z)} Дж. Найдите КПД в процентах.`, ...otv(k, '%'), razbor: kpd({ Ap: [(z * k) / 100, 'Дж'], Az: [z, 'Дж'] }).shagi }; return { vopros: `КПД механизма ${k} %, затраченная работа ${okr(z)} Дж. Найдите полезную работу в джоулях.`, ...otv((z * k) / 100, 'Дж'), razbor: kpd({ Az: [z, 'Дж'], k }).shagi }; }
  const [t, da, p] = vz(UTVERZHDENIYA); return { vopros: `Верно ли утверждение: «${t}»`, verno: (q) => (da ? /^\s*(да|верно|\+)/i : /^\s*(нет|неверно|не верно|[-–−])/i).test(q), otvet: da ? 'да' : 'нет', razbor: [p] };
}
