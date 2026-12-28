// Показательные уравнения: одно основание, показатель до второй степени, замена t = a^x, вынесение за скобку. Точно, в дробях; иначе через логарифм.
import { abs, chislo, chislom, delit, drob, minus, okrugl, plus, sravnit, tochno, umn } from './schet.js';
import { reshitKv, uravnenie } from './diskriminant.js';
import { paraVerno } from './viet.js';

export const Z = (x) => tochno(x); const D = (n) => [BigInt(n), 1n]; const otr = (x) => [-x[0], x[1]]; const NOL = D(0); const ODIN = D(1); const nodb = (a, b) => { a = abs(a); b = abs(b); while (b) [a, b] = [b, a % b]; return a; };
/** Дробь с чертой: основание степени. */
export const osn = (a) => (a[1] === 1n ? Z(a) : `(${a[0]}/${a[1]})`); const dr = (x) => (x[1] === 1n ? Z(x) : `${x[0] < 0n ? '−' : ''}${abs(x[0])}/${x[1]}`); export { dr };
export const st = (a, p) => `${osn(a)}^{${p}}`;
const vStep = (a, n) => { let r = ODIN; const k = n < 0 ? delit(ODIN, a) : a; for (let i = 0; i < Math.abs(n); i++) r = umn(r, k); return r; };
/** a = r^e, r > 1 и сам не степень: 1/8 → 2, −3; 9/4 → 3/2, 2. */
export function kStepeni(a) {
  if (a[0] <= 0n) return null; if (a[0] === a[1]) return { r: ODIN, e: 0n }; const F = new Map(); for (const [n0, z] of [[a[0], 1n], [a[1], -1n]]) { let n = n0; for (let p = 2n; p * p <= n && p < 100000n; p += 1n) while (n % p === 0n) { F.set(p, (F.get(p) ?? 0n) + z); n /= p; } if (n > 1n) F.set(n, (F.get(n) ?? 0n) + z); }
  let e = [...F.values()].reduce((q, x) => nodb(q, x), 0n); let r = ODIN; for (const [p, k] of F) r = umn(r, vStep([p, 1n], Number(k / e))); if (sravnit(r, ODIN) < 0) { r = delit(ODIN, r); e = -e; } return { r, e };
}
/** log_a c: точная дробь или null, и приближённо. */
export function log(a, c) { const [p, q] = [kStepeni(a), kStepeni(c)]; const pr = Math.log(chislom(c)) / Math.log(chislom(a)); if (!q.e) return { t: NOL, pr: 0 }; return { t: sravnit(p.r, q.r) === 0 ? drob(q.e, p.e) : null, pr }; }

/** «x² − 3x + 2», «2x-1», «x/2», «5» → [c0, c1, c2]. */
export function pokazatel(t) {
  let s = String(t).toLowerCase().replace(/[−–—]/g, '-').replace(/х/g, 'x').replace(/x\s*(\^\s*2|²)/g, 'q').replace(/[\s*·]/g, ''); if (!s) return null; const C = [NOL, NOL, NOL]; const re = /([+-]?)(\d+(?:[.,]\d+)?(?:\/\d+)?)?([xq])?(?:\/(\d+))?/y; if (!/^[-+\dxq.,/]+$/.test(s)) return null;
  while (re.lastIndex < s.length) { const n = re.lastIndex; const m = re.exec(s); if (!m || re.lastIndex === n || (!m[2] && !m[3]) || (n && !m[1])) return null; let v = m[2] ? chislo(m[2]) : ODIN; if (!v) return null; if (m[4]) { if (m[4] === '0') return null; v = delit(v, D(m[4])); } if (m[1] === '-') v = otr(v); const i = m[3] === 'q' ? 2 : m[3] ? 1 : 0; C[i] = plus(C[i], v); } return C;
}
export const mnogo = (C) => { let s = ''; for (const [i, b] of [[2, 'x²'], [1, 'x'], [0, '']]) { const v = C[i]; if (!v?.[0]) continue; const m = [abs(v[0]), v[1]]; const k = b && m[0] === m[1] ? '' : dr(m); s += `${s ? (v[0] < 0n ? ' − ' : ' + ') : v[0] < 0n ? '−' : ''}${k.includes('/') && b ? `${k} · ` : k}${b}`; } return s || '0'; };
const naE = (C, e) => C.map((x) => umn(x, [e, 1n]));
/** Корни многочлена C = 0: { korni: [дроби] | null, slovom, st }. */
function kvadrat(C) {
  if (!C[2][0]) { if (!C[1][0]) return { korni: [], vse: !C[0][0], st: [C[0][0] ? 'x сократился, равенство неверно: корней нет.' : 'x сократился, равенство верно при любом x.'] }; const x = delit(otr(C[0]), C[1]); return { korni: [x], st: [`x = ${dr(x)}`] }; }
  const r = reshitKv(C[2], C[1], C[0]); const u = uravnenie(C[2], C[1], C[0]); if (r.vid === 'net') return { korni: [], st: [u, `D = ${Z(r.D)} < 0, корней нет.`] }; if (r.korni) { const K = [...r.korni].sort(sravnit); return { korni: K, st: [u, `D = ${Z(r.D)}`, K.length > 1 ? `x₁ = ${dr(K[0])}, x₂ = ${dr(K[1])}` : `x = ${dr(K[0])}`] }; }
  return { korni: null, slovom: r.slovom, st: [u, `D = ${Z(r.D)}`, `x₁ = ${r.slovom[0]}, x₂ = ${r.slovom[1]}`, `Приближённо ${r.priblizhenno.join(' и ')}`] };
}
const prov = (a) => { if (a[0] <= 0n || a[0] === a[1]) throw new Error('Основание должно быть положительным и не равным 1.'); };
/** a^P = b^Q (Q = null: справа просто число b). */
export function reshitO(a, P, b, Q) {
  prov(a); const vid = `${st(a, mnogo(P))} = ${Q ? st(b, mnogo(Q)) : dr(b)}`; const out = (o) => ({ ur: vid, ...o }); if (b[0] <= 0n) return out({ korni: [], shagi: [`Степень положительного числа всегда больше нуля, а справа ${dr(b)}. Корней нет.`] });
  if (b[0] === b[1]) Q = null; const [p, q] = [kStepeni(a), kStepeni(b)]; const R = Q ?? [ODIN, NOL, NOL]; const S = [];
  if (!q.e || sravnit(p.r, q.r) === 0) {
    const L1 = naE(P, p.e); const L2 = naE(R, q.e); if (!q.e) S.push(`Любое число в нулевой степени равно 1, поэтому 1 = ${st(p.r, '0')}`); const pr = [[a, p.e], ...(q.e ? [[b, q.e]] : [])].filter(([v, e], i, A) => e !== 1n && A.findIndex((w) => sravnit(w[0], v) === 0) === i); if (pr.length) S.push(`Приводим к основанию ${osn(p.r)}: ${pr.map(([v, e]) => `${dr(v)} = ${st(p.r, Z([e, 1n]))}`).join(', ')}`);
    if (pr.length || !Q) S.push(`${st(p.r, mnogo(L1))} = ${st(p.r, mnogo(L2))}`); S.push(`Основания равны, приравниваем показатели: ${mnogo(L1)} = ${mnogo(L2)}`); const k = kvadrat(L1.map((x, i) => minus(x, L2[i]))); return out({ korni: k.korni, vse: k.vse, slovom: k.slovom, shagi: [...S, ...k.st] });
  }
  if (!Q && !P[2][0] && P[1][0]) { const l = log(a, b); const x = (l.pr - chislom(P[0])) / chislom(P[1]); return out({ korni: null, priblizhenno: [x], shagi: [`Числа ${dr(a)} и ${dr(b)} нельзя записать степенями одного рационального числа. Берём логарифм.`, `${mnogo(P)} = log_{${dr(a)}} ${dr(b)} ≈ ${okrugl(l.pr, 4, true)}`, `x ≈ ${okrugl(x, 4, true)}`] }); }
  const [la, lb] = [Math.log(chislom(a)), Math.log(chislom(b))]; const N = [0, 1, 2].map((i) => chislom(P[i]) * la - chislom(R[i]) * lb); const X = Math.abs(N[2]) < 1e-12 ? (Math.abs(N[1]) < 1e-12 ? [] : [-N[0] / N[1]]) : (() => { const d = N[1] ** 2 - 4 * N[2] * N[0]; return d < 0 ? [] : [(-N[1] - Math.sqrt(d)) / (2 * N[2]), (-N[1] + Math.sqrt(d)) / (2 * N[2])].sort((x, y) => x - y); })();
  return out({ korni: X.length ? null : [], priblizhenno: X, shagi: ['Основания разные, к одному не приводятся. Логарифмируем обе части.', `(${mnogo(P)}) · ln ${dr(a)} = ${Q ? `(${mnogo(Q)}) · ` : ''}ln ${dr(b)}`, X.length ? X.map((x, i) => `x${X.length > 1 ? '₁₂'[i] : ''} ≈ ${okrugl(x, 4, true)}`).join(', ') : 'Действительных корней нет.'] });
}
const kf = (v, b, pervyy) => { if (!v[0]) return ''; const m = [abs(v[0]), v[1]]; const e = m[0] === m[1] && b; return `${pervyy ? (v[0] < 0n ? '−' : '') : v[0] < 0n ? ' − ' : ' + '}${e ? '' : `${dr(m)}${b ? ' · ' : ''}`}${b}`; };
/** A·a^(2x) + B·a^x + C = 0. */
export function reshitZ(a, A, B, C) {
  prov(a); if (!A[0]) throw new Error('Первый коэффициент не должен быть нулём.'); const ax = st(a, 'x'); let s = kf(A, st(umn(a, a), 'x'), true); s += kf(B, ax, !s) + kf(C, '', !s); const ur = `${s} = 0`; const r = reshitKv(A, B, C); const S = [`${st(umn(a, a), 'x')} = (${ax})². Замена t = ${ax}, t > 0`, uravnenie(A, B, C).replaceAll('x', 't')];
  if (r.vid === 'net') return { ur, korni: [], shagi: [...S, `D = ${Z(r.D)} < 0, корней нет.`] }; if (!r.korni) { const X = r.priblizhenno.map((t) => Number(String(t).replace(/\s/g, '').replace('−', '-').replace(',', '.'))); const T = (() => { const d = Math.sqrt(chislom(r.D)); return [(-chislom(B) - d) / (2 * chislom(A)), (-chislom(B) + d) / (2 * chislom(A))].sort((p, q) => p - q); })(); const G = T.filter((t) => t > 0).map((t) => Math.log(t) / Math.log(chislom(a))).sort((p, q) => p - q); return { ur, korni: G.length ? null : [], priblizhenno: G, shagi: [...S, `t₁ = ${r.slovom[0]}, t₂ = ${r.slovom[1]}`, ...(X.some((t) => t <= 0) ? ['Отрицательное t не подходит: степень всегда больше нуля.'] : []), G.length ? `x = log_{${dr(a)}} t: ${G.map((x) => `x ≈ ${okrugl(x, 4, true)}`).join(', ')}` : 'Подходящих t нет, корней нет.'] }; }
  const K = [...r.korni].sort(sravnit); S.push(K.length > 1 ? `t₁ = ${dr(K[0])}, t₂ = ${dr(K[1])}` : `t = ${dr(K[0])}`); const X = []; let pr = false; for (const t of K) { if (t[0] <= 0n) { S.push(`t = ${dr(t)} не подходит: степень всегда больше нуля.`); continue; } const l = log(a, t); X.push(l); if (!l.t) pr = true; S.push(`${ax} = ${dr(t)}, x = ${l.t ? dr(l.t) : `log_{${dr(a)}} ${dr(t)} ≈ ${okrugl(l.pr, 4, true)}`}`); } X.sort((p, q) => p.pr - q.pr);
  if (!X.length) S.push('Корней нет.'); return { ur, korni: pr ? null : X.map((x) => x.t), priblizhenno: X.map((x) => x.pr), shagi: S };
}
/** P·a^(x+m) + Q·a^(x+n) = C, m и n целые. */
export function reshitV(a, P, m, Q, n, C) {
  prov(a); if (![m, n].every((x) => Number.isInteger(x) && Math.abs(x) <= 20)) throw new Error('Сдвиги m и n – целые числа от −20 до 20.'); const pk = (k) => mnogo([D(k), ODIN, NOL]); const ur = `${kf(P, st(a, pk(m)), true)}${kf(Q, st(a, pk(n)), !P[0])} = ${dr(C)}`; const k = Math.min(m, n); const v = st(a, pk(k)); const [s1, s2] = [umn(P, vStep(a, m - k)), umn(Q, vStep(a, n - k))]; const s = plus(s1, s2);
  const S = [`Выносим за скобку степень с меньшим показателем: ${v} · (${dr(s1)}${kf(s2, '', false)}) = ${dr(C)}`]; if (!s[0]) return { ur, korni: [], vse: !C[0], shagi: [...S, C[0] ? 'В скобках ноль, а справа не ноль. Корней нет.' : 'В скобках ноль, равенство верно при любом x.'] }; const c = delit(C, s); S.push(`${v} · ${s[0] < 0n ? `(${dr(s)})` : dr(s)} = ${dr(C)}`, `${v} = ${dr(c)}`); const r = reshitO(a, [D(k), ODIN, NOL], c, null); return { ...r, ur, shagi: [...S, ...r.shagi] };
}
/** Ответ словами. */
export const otvetom = (r) => (r.vse ? 'x – любое число' : r.korni ? (r.korni.length ? r.korni.map((x, i) => `x${r.korni.length > 1 ? '₁₂'[i] : ''} = ${dr(x)}`).join(', ') : 'корней нет') : r.slovom ? `x₁ = ${r.slovom[0]}, x₂ = ${r.slovom[1]}` : r.priblizhenno.map((x, i) => `x${r.priblizhenno.length > 1 ? '₁₂'[i] : ''} ≈ ${okrugl(x, 4, true)}`).join(', '));

export const UTVERZHDENIYA = [
  ['Уравнение 2^{x} = −4 не имеет корней.', true, 'Степень положительного числа всегда больше нуля.'], ['Корень уравнения 2^{x} = 8 равен 4.', false, '8 = 2^{3}, корень 3.'], ['Если 5^{x} = 1, то x = 0.', true, 'Любое число, кроме нуля, в нулевой степени равно 1.'], ['Уравнение 3^{x} = 0 имеет корень 0.', false, '3^{0} = 1. Нулю степень не равна никогда.'],
  ['1/9 = 3^{−2}.', true, 'Отрицательный показатель переворачивает число.'], ['Корень уравнения 4^{x} = 8 равен 2.', false, '2^{2x} = 2^{3}, x = 3/2.'], ['Уравнение 2^{x} = 3 имеет корень.', true, 'x = log_{2} 3 ≈ 1,585.'], ['2^{x} · 2^{x} = 4^{x}.', true, '2^{x + x} = 2^{2x} = 4^{x}.'],
  ['2^{x} + 2^{x} = 4^{x}.', false, 'Это 2 · 2^{x} = 2^{x + 1}.'], ['Из 7^{a} = 7^{b} следует a = b.', true, 'Показательная функция каждое значение принимает один раз.'], ['Функция y = (1/2)^{x} возрастает.', false, 'Основание меньше 1, функция убывает.'], ['(1/3)^{x} = 9 при x = −2.', true, '(1/3)^{−2} = 3^{2} = 9.'],
  ['После замены t = 3^{x} подходит любой корень t.', false, 'Только t > 0.'], ['9^{x} = (3^{x})².', true, '9^{x} = 3^{2x}.'], ['3^{x + 2} = 3^{x} + 9.', false, 'Показатели складываются при умножении: 3^{x} · 9.'], ['2^{x} · 5^{x} = 10^{x}.', true, 'Одинаковые показатели: основания перемножаем.'],
];
export const ZADANIYA = [['0', 'все подряд'], ['1', 'простейшие'], ['2', 'показатель kx + m'], ['3', 'разные основания'], ['4', 'степени в обеих частях'], ['5', 'x² в показателе'], ['6', 'замена t'], ['7', 'вынести за скобку'], ['8', 'верно – неверно']];
/** Задача тренажёра: { vopros, verno(s), otvet, razbor }. */
export function zadachaPok(vid = 0, rnd = Math.random) {
  const ot = (a, b) => a + Math.floor(rnd() * (b - a + 1)); const nn = (a, b) => { let x = 0; while (!x) x = ot(a, b); return x; }; const vz = (A) => A[ot(0, A.length - 1)]; vid = Number(vid) || ot(1, 8); const P = (m, k = 1, q = 0) => [D(m), D(k), D(q)];
  const iz = (r, dop = '') => ({ vopros: `Решите уравнение: ${r.ur}${dop}`, verno: r.korni.length > 1 ? paraVerno(r.korni) : (s) => { const v = chislo(String(s).replace(/^[^=]*=/, '')); return !!v && sravnit(v, r.korni[0]) === 0; }, otvet: r.korni.map(dr).join(' и '), razbor: r.shagi });
  if (vid === 8) { const [t, da, p] = vz(UTVERZHDENIYA); return { vopros: `Верно ли утверждение: «${t}»`, verno: (s) => (da ? /^\s*(да|верно|\+)/i : /^\s*(нет|неверно|не верно|[-–−])/i).test(s), otvet: da ? 'да' : 'нет', razbor: [p] }; }
  const a = vz([2, 3, 5]); const step = (n) => vStep(D(a), n);
  if (vid === 1) return iz(reshitO(rnd() < 0.3 ? drob(1n, BigInt(a)) : D(a), P(0), step(ot(a === 2 ? -5 : -3, a === 2 ? 7 : a === 3 ? 5 : 4)), null)); if (vid === 2) { const k = nn(-3, 4); const x = ot(-4, 5); const c = ot(-2, 3); return iz(reshitO(D(a), P(c - k * x, k), step(c), null)); }
  if (vid === 3) { const [m, n] = vz([[4, 8], [8, 4], [4, 32], [16, 8], [9, 27], [27, 9], [25, 125], [81, 27], [4, 128], [8, 16]]); return iz(reshitO(rnd() < 0.5 ? D(m) : drob(1n, BigInt(m)), P(0), D(n), null), '. Дробь пишите так: 3/2.'); }
  if (vid === 4) { const [m, n] = vz([[2, 4], [4, 8], [3, 9], [9, 27], [5, 25], [2, 8]]); const [e1, e2] = [kStepeni(D(m)).e, kStepeni(D(n)).e].map(Number); const x = ot(-4, 5); const k = ot(1, 3); let q = ot(1, 3); if (e1 * k === e2 * q) q += 1; const p = e2 * nn(-2, 2) + (e2 * q * x - e1 * k * x) ; if (p % e1) return zadachaPok(4, rnd); const b = (e1 * k * x + p - e2 * q * x) / e2; return Number.isInteger(b) ? iz(reshitO(D(m), P(p / e1, k), D(n), P(b, q))) : zadachaPok(4, rnd); }
  if (vid === 5) { const x1 = ot(-4, 5); let x2 = ot(-4, 5); if (x2 === x1) x2 += 1; const c = ot(0, 3); return iz(reshitO(D(a), P(x1 * x2 + c, -(x1 + x2), 1), step(c), null)); }
  if (vid === 6) { const u = ot(0, 3); const v = rnd() < 0.35 ? null : ot(0, 3); const t1 = step(u); const t2 = v === null || v === u ? D(-ot(1, 9)) : step(v); return iz(reshitZ(D(a), ODIN, otr(plus(t1, t2)), umn(t1, t2))); }
  const m = ot(1, 3); let q = nn(-4, 4); const w = Number(vStep(D(a), m)[0]); if (q === -w) q += 1; const x = ot(0, 3); return iz(reshitV(D(a), ODIN, m, D(q || 1), 0, umn(D(w + (q || 1)), step(x))));
}
