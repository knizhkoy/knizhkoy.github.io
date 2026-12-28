// Арифметическая и геометрическая прогрессии: точный счёт в дробях и решение по шагам.
// В строках решения _n и _{n+1} – нижний индекс, ^{5} – степень; html() превращает их в sub и sup.
import { abs, chislo, chislom, delit, drob, esc, minus, nerazryv, okrugl, plus, sravnit, tochno, umn } from './schet.js';

export const N = (k) => [BigInt(k), 1n]; const NOL = N(0); const ODIN = N(1); const nol = (x) => x[0] === 0n; const celoe = (x) => x[1] === 1n; const ravny = (a, b) => sravnit(a, b) === 0;
export const stepen = (x, k) => drob(x[0] ** BigInt(k), x[1] ** BigInt(k));
/** Число для записи: точное, а длинное – с десятью в степени. */
export function z(x) {
  const t = tochno(x); if (t.length <= 22) return t; const a = abs(x[0]); let e = String(a).length - String(x[1]).length;
  const m = (k) => (k >= 0 ? a * 10n ** BigInt(k) / x[1] : a / (x[1] * 10n ** BigInt(-k))); let v = m(4 - e); if (v < 10000n) { e--; v = m(4 - e); } if (v >= 100000n) { e++; v = m(4 - e); }
  return `${x[0] < 0n ? '−' : ''}${okrugl(Number(v) / 10000, 3)} · 10^{${e < 0 ? `−${-e}` : e}}`;
}
const sk = (x) => (x[0] < 0n ? `(${z(x)})` : z(x)); const skd = (x) => (x[0] < 0n || z(x).includes('/') ? `(${z(x)})` : z(x));
/** Скобки не рвутся на конце строки. */
export const skob = (s) => String(s).replace(/\([^()]{1,24}\)/g, (m) => m.replace(/ /g, '\u00a0'));
export const html = (s) => esc(skob(nerazryv(s))).replace(/\^\{([^}]+)\}/g, '<sup>$1</sup>').replace(/_\{([^}]+)\}/g, '<sub>$1</sub>').replace(/_([a-zA-Z]|\d+)/g, '<sub>$1</sub>');

/** Корень степени k из целого, если он целый; иначе null. */
function korenCel(a, k) { if (a < 2n) return a; let x = 1n << BigInt(Math.ceil(a.toString(2).length / k)); for (;;) { const y = ((BigInt(k) - 1n) * x + a / x ** BigInt(k - 1)) / BigInt(k); if (y >= x) break; x = y; } return x ** BigInt(k) === a ? x : null; }
/** Корень степени k из дроби: дробь или null. Для отрицательных – только нечётная степень. */
export function korenK(x, k) { if (x[0] < 0n) { if (k % 2 === 0) return null; const r = korenK([-x[0], x[1]], k); return r && [-r[0], r[1]]; } const a = korenCel(x[0], k); const b = korenCel(x[1], k); return a !== null && b !== null ? [a, b] : null; }

export const NMAX = { a: 1000000, g: 300 };
export function nomer(x, vid = 'a') { if (!celoe(x) || x[0] < 1n) throw Error('n – это номер члена: целое число от 1.'); if (x[0] > BigInt(NMAX[vid])) throw Error(`Возьмите n не больше ${NMAX[vid]}.`); return Number(x[0]); }
const tri = (o) => { const k = Object.keys(o).filter((q) => o[q] !== null && o[q] !== undefined); if (k.length !== 3) throw Error(k.length < 3 ? 'Впишите три известных числа, остальные поля оставьте пустыми.' : 'Оставьте три известных числа, остальные поля очистите.'); };

// ---------- арифметическая
export const chlenA = (a1, d, n) => plus(a1, umn(N(n - 1), d)); export const summaA = (a1, d, n) => umn(plus(a1, chlenA(a1, d, n)), drob(BigInt(n), 2n));
const kn = (k, b = 'n') => (ravny(k, ODIN) ? b : ravny(k, N(-1)) ? `−${b}` : z(k).includes('/') ? `${z(k)} · ${b}` : `${z(k)}${b}`); const plyus = (x) => (nol(x) ? '' : x[0] < 0n ? ` − ${z([-x[0], x[1]])}` : ` + ${z(x)}`);
/** Формула n-го члена: a_n = 3n + 1. */
export const formulaA = (a1, d) => `a_n = ${nol(d) ? z(a1) : `${kn(d)}${plyus(minus(a1, d))}`}`;
const nD = (n) => (n === 1 ? 'd' : `${n}d`); const nx = (n, d) => (n === 1 ? sk(d) : `${n} · ${sk(d)}`); const vSt = (b, n) => (n === 1 ? b : `${b}^{${n}}`);
const shagAn = (a1, d, n) => (n === 1 ? `a_{1} = ${z(a1)}` : `a_{${n}} = a_1 + ${nD(n - 1)} = ${z(a1)} + ${nx(n - 1, d)} = ${z(chlenA(a1, d, n))}`); const shagSa = (a1, d, n) => `S_{${n}} = (a_1 + a_{${n}}) : 2 · ${n} = (${z(a1)} + ${sk(chlenA(a1, d, n))}) : 2 · ${n} = ${z(summaA(a1, d, n))}`;
/** Целые положительные n из уравнения a·n² + b·n + c = 0. */
function kvadratnoe(a, b, c, shagi) {
  const D = minus(umn(b, b), umn(N(4), umn(a, c))); const r = korenK(D, 2); shagi.push(`Уравнение: ${kn(a, 'n²')}${b[0] < 0n ? ' − ' : ' + '}${kn([abs(b[0]), b[1]])}${plyus(c)} = 0. D = ${z(D)}`);
  if (!r) throw Error('Целого числа членов не получается: проверьте данные.'); const x = [plus([-b[0], b[1]], r), minus([-b[0], b[1]], r)].map((q) => delit(q, umn(N(2), a))); const g = x.filter((q, i) => celoe(q) && q[0] > 0n && (i === 0 || !ravny(q, x[0])));
  if (!g.length) throw Error('Целого числа членов не получается: проверьте данные.'); shagi.push(`n = ${x.map(z).filter((q, i, m) => m.indexOf(q) === i).join(' или ')}${g.length < 2 && !ravny(x[0], x[1]) ? `. Подходит n = ${z(g[0])}` : ''}`); return g;
}
/** Известны любые три из a1, d, n, an, S. Возвращает список решений. */
export function reshitA(o) {
  tri(o); const { a1, d, an, S } = o; const n = o.n ? nomer(o.n) : null; const est = (...k) => k.every((q) => (q === 'n' ? n !== null : !!o[q])); const sh = [];
  const itog = (A, D, M, s = sh) => ({ a1: A, d: D, n: M, an: chlenA(A, D, M), S: summaA(A, D, M), shagi: [...s, ...(an ? [] : [shagAn(A, D, M)]), ...(S ? [] : [shagSa(A, D, M)])] });
  if (est('a1', 'd', 'n')) return [itog(a1, d, n)];
  if (est('a1', 'd', 'an')) { if (nol(d)) throw Error(ravny(a1, an) ? 'Разность 0: все члены равны, номер может быть любым.' : 'Разность 0: все члены равны a₁, другого числа в прогрессии нет.'); const k = plus(delit(minus(an, a1), d), ODIN); sh.push(`n = (a_n − a_1) : d + 1 = (${z(an)} − ${sk(a1)}) : ${sk(d)} + 1 = ${z(k)}`); if (!celoe(k) || k[0] < 1n) throw Error(`${z(an)} – не член этой прогрессии: n = ${z(k)}, а номер – целое число от 1.`); return [itog(a1, d, nomer(k))]; }
  if (est('a1', 'd', 'S')) { sh.push('S_n = (2a_1 + (n − 1)d) : 2 · n'); if (nol(d)) { if (nol(a1)) throw Error('Все члены равны нулю: n может быть любым.'); const k = delit(S, a1); sh.push(`n = S_n : a_1 = ${z(k)}`); if (!celoe(k) || k[0] < 1n) throw Error('Целого числа членов не получается: проверьте данные.'); return [itog(a1, d, nomer(k))]; } return kvadratnoe(d, minus(umn(N(2), a1), d), umn(N(-2), S), sh).map((k) => itog(a1, d, nomer(k))); }
  if (est('a1', 'n', 'an') || est('a1', 'n', 'S') || est('n', 'an', 'S')) {
    const A = a1 ?? minus(delit(umn(N(2), S), N(n)), an); const B = an ?? minus(delit(umn(N(2), S), N(n)), a1); if (!a1) sh.push(`a_1 = 2S_n : n − a_n = ${z(umn(N(2), S))} : ${n} − ${sk(an)} = ${z(A)}`); if (!an) sh.push(`a_{${n}} = 2S_n : n − a_1 = ${z(umn(N(2), S))} : ${n} − ${sk(a1)} = ${z(B)}`);
    if (n === 1) throw Error('Для одного члена разность не определить: нужно n от 2.'); const D = delit(minus(B, A), N(n - 1)); sh.push(`d = (a_{${n}} − a_1) : ${n - 1} = (${z(B)} − ${sk(A)}) : ${n - 1} = ${z(D)}`); return [{ a1: A, d: D, n, an: B, S: summaA(A, D, n), shagi: [...sh, ...(S ? [] : [shagSa(A, D, n)])] }];
  }
  if (est('a1', 'an', 'S')) { const q = plus(a1, an); if (nol(q)) throw Error('a₁ + aₙ = 0: число членов по этим данным не найти.'); const k = delit(umn(N(2), S), q); sh.push(`n = 2S_n : (a_1 + a_n) = ${z(umn(N(2), S))} : ${sk(q)} = ${z(k)}`); if (!celoe(k) || k[0] < 1n) throw Error('Целого числа членов не получается: проверьте данные.'); const m = nomer(k); if (m === 1) throw Error('Получается один член, разность не определить.'); const D = delit(minus(an, a1), N(m - 1)); sh.push(`d = (a_{${m}} − a_1) : ${m - 1} = (${z(an)} − ${sk(a1)}) : ${m - 1} = ${z(D)}`); return [itog(a1, D, m)]; }
  if (est('d', 'n', 'an')) { const A = chlenA(an, [-d[0], d[1]], n); sh.push(`a_1 = a_{${n}} − ${nD(n - 1)} = ${z(an)} − ${nx(n - 1, d)} = ${z(A)}`); return [itog(A, d, n)]; }
  if (est('d', 'n', 'S')) { const A = minus(delit(S, N(n)), umn(d, drob(BigInt(n - 1), 2n))); sh.push(`a_1 = S_n : n − (n − 1)d : 2 = ${z(S)} : ${n} − ${n - 1} · ${sk(d)} : 2 = ${z(A)}`); return [itog(A, d, n)]; }
  sh.push('S_n = (2a_n − (n − 1)d) : 2 · n'); if (nol(d)) { if (nol(an)) throw Error('Все члены равны нулю: n может быть любым.'); const k = delit(S, an); sh.push(`n = S_n : a_n = ${z(k)}`); if (!celoe(k) || k[0] < 1n) throw Error('Целого числа членов не получается: проверьте данные.'); return [itog(an, d, nomer(k))]; }
  return kvadratnoe(d, umn(N(-1), plus(umn(N(2), an), d)), umn(N(2), S), sh).map((k) => { const m = nomer(k); const A = chlenA(an, [-d[0], d[1]], m); return itog(A, d, m, [...sh, `При n = ${m}: a_1 = a_n − ${nD(m - 1)} = ${z(an)} − ${nx(m - 1, d)} = ${z(A)}`]); });
}

// ---------- геометрическая
export const chlenG = (b1, q, n) => umn(b1, stepen(q, n - 1)); export const summaG = (b1, q, n) => (ravny(q, ODIN) ? umn(b1, N(n)) : delit(umn(b1, minus(stepen(q, n), ODIN)), minus(q, ODIN)));
export const formulaG = (b1, q) => `b_n = ${z(b1)} · ${skd(q)}^{n − 1}`;
/** Сумма бесконечно убывающей прогрессии или null. */
export const beskonechnaya = (b1, q) => (sravnit([abs(q[0]), q[1]], ODIN) < 0 ? delit(b1, minus(ODIN, q)) : null);
export const shagBesk = (b1, q) => `S = b_1 : (1 − q) = ${z(b1)} : (1 − ${sk(q)}) = ${z(b1)} : ${z(minus(ODIN, q))} = ${z(beskonechnaya(b1, q))}`;
const shagBn = (b1, q, n) => (n === 1 ? `b_{1} = ${z(b1)}` : n === 2 ? `b_{2} = b_1 · q = ${z(b1)} · ${skd(q)} = ${z(chlenG(b1, q, n))}` : `b_{${n}} = b_1 · q^{${n - 1}} = ${z(b1)} · ${skd(q)}^{${n - 1}} = ${z(b1)} · ${skd(stepen(q, n - 1))} = ${z(chlenG(b1, q, n))}`);
const shagSg = (b1, q, n) => (ravny(q, ODIN) ? `q = 1, все члены равны: S_{${n}} = ${z(b1)} · ${n} = ${z(summaG(b1, q, n))}` : `S_{${n}} = b_1(q^{${n}} − 1) : (q − 1) = ${z(b1)} · (${z(stepen(q, n))} − 1) : (${z(q)} − 1) = ${z(summaG(b1, q, n))}`);
const netNol = (b1, q) => { if ((b1 && nol(b1)) || (q && nol(q))) throw Error('В геометрической прогрессии ни один член и знаменатель q не равны нулю.'); };
/** Показатель k, при котором q^k = x: 0…299 или null. */
function pokazatel(q, x) { let p = ODIN; for (let k = 0; k < NMAX.g; k++) { if (ravny(p, x)) return k; p = umn(p, q); } return null; }
export function reshitG(o) {
  tri(o); const { b1, q, bn, S } = o; const n = o.n ? nomer(o.n, 'g') : null; netNol(b1, q); if (bn) netNol(bn); const est = (...k) => k.every((t) => (t === 'n' ? n !== null : !!o[t])); const sh = [];
  const itog = (B, Q, M, s = sh) => ({ b1: B, q: Q, n: M, bn: chlenG(B, Q, M), S: summaG(B, Q, M), shagi: [...s, ...(bn ? [] : [shagBn(B, Q, M)]), ...(S ? [] : [shagSg(B, Q, M)])] });
  const poQ = (B, Q, s) => { if (ravny(Q, ODIN) || ravny(Q, N(-1))) throw Error('При q = 1 и q = −1 члены повторяются, один номер не назвать.'); const x = delit(bn, B); const k = pokazatel(Q, x); if (k === null) throw Error(`${z(bn)} – не член этой прогрессии: ${z(x)} не степень числа ${z(Q)}.`); s.push(`q^{n − 1} = b_n : b_1 = ${z(bn)} : ${sk(B)} = ${z(x)} = ${skd(Q)}^{${k}}, значит, n = ${k + 1}`); return k + 1; };
  if (est('b1', 'q', 'n')) return [itog(b1, q, n)]; if (est('b1', 'q', 'bn')) { const m = poQ(b1, q, sh); return [itog(b1, q, m)]; }
  if (est('b1', 'q', 'S')) { if (ravny(q, ODIN)) { const k = delit(S, b1); sh.push(`q = 1, все члены равны: n = S_n : b_1 = ${z(k)}`); if (!celoe(k) || k[0] < 1n) throw Error('Целого числа членов не получается: проверьте данные.'); return [itog(b1, q, nomer(k, 'g'))]; } if (ravny(q, N(-1))) throw Error('При q = −1 суммы повторяются, одно n не назвать.'); const x = plus(delit(umn(S, minus(q, ODIN)), b1), ODIN); const k = pokazatel(q, x); if (!k) throw Error('Целого числа членов не получается: проверьте данные.'); sh.push(`q^{n} = S_n(q − 1) : b_1 + 1 = ${z(x)} = ${skd(q)}^{${k}}, значит, n = ${k}`); return [itog(b1, q, k)]; }
  if (est('b1', 'n', 'bn')) { if (n === 1) throw Error('Для одного члена знаменатель не определить: нужно n от 2.'); const x = delit(bn, b1); const s = `${n === 2 ? 'q' : `q^{${n - 1}}`} = b_{${n}} : b_1 = ${z(bn)} : ${sk(b1)} = ${z(x)}`; return korni(x, n - 1).map((Q, i, a) => itog(b1, Q, n, [s, ...(n === 2 ? [] : [`q = ${z(Q)}${a.length > 1 ? (i ? ' – второй ответ' : ' – первый ответ') : ''}`])])); }
  if (est('b1', 'bn', 'S')) { const a = minus(S, b1); const b = minus(S, bn); if (nol(b) || nol(a)) throw Error('По этим числам знаменатель не найти: сумма равна одному из членов.'); const Q = delit(a, b); netNol(null, Q); sh.push(`q = (S_n − b_1) : (S_n − b_n) = ${z(a)} : ${sk(b)} = ${z(Q)}`); if (ravny(Q, ODIN)) { const k = delit(S, b1); sh.push(`n = S_n : b_1 = ${z(k)}`); if (!celoe(k) || k[0] < 1n) throw Error('Целого числа членов не получается: проверьте данные.'); return [itog(b1, Q, nomer(k, 'g'))]; } const m = poQ(b1, Q, sh); return [itog(b1, Q, m)]; }
  if (est('q', 'n', 'bn')) { const B = delit(bn, stepen(q, n - 1)); sh.push(`b_1 = b_{${n}} : ${vSt('q', n - 1)} = ${z(bn)} : ${skd(stepen(q, n - 1))} = ${z(B)}`); return [itog(B, q, n)]; }
  if (est('q', 'n', 'S')) { const k = summaG(ODIN, q, n); if (nol(k)) throw Error('При q = −1 сумма чётного числа членов всегда 0.'); const B = delit(S, k); if (nol(B)) throw Error('Сумма 0 при таком q не получается.'); sh.push(ravny(q, ODIN) ? `b_1 = S_n : n = ${z(B)}` : `b_1 = S_n(q − 1) : (q^{${n}} − 1) = ${z(S)} · (${z(q)} − 1) : (${z(stepen(q, n))} − 1) = ${z(B)}`); return [itog(B, q, n)]; }
  if (est('q', 'bn', 'S')) { const B = minus(umn(bn, q), umn(S, minus(q, ODIN))); if (nol(B)) throw Error('Первый член получился 0: проверьте данные.'); sh.push(`b_1 = b_n · q − S_n(q − 1) = ${z(umn(bn, q))} − ${sk(umn(S, minus(q, ODIN)))} = ${z(B)}`); const m = poQ(B, q, sh); return [itog(B, q, m)]; }
  if (est('b1', 'n', 'S') && n === 2) { const Q = minus(delit(S, b1), ODIN); netNol(null, Q); sh.push(`q = S_2 : b_1 − 1 = ${z(Q)}`); return [itog(b1, Q, n)]; }
  if (est('b1', 'n', 'S') && n === 3) { const D = minus(ODIN, umn(N(4), minus(ODIN, delit(S, b1)))); sh.push(`q² + q + 1 = S_3 : b_1 = ${z(delit(S, b1))}, D = ${z(D)}`); const r = korenK(D, 2); if (!r) throw Error('Точного знаменателя не получается: проверьте данные.'); const x = [drob(r[0] - r[1], 2n * r[1]), drob(-r[0] - r[1], 2n * r[1])].filter((t, i, a) => !nol(t) && (!i || !ravny(t, a[0]))); return x.map((Q) => itog(b1, Q, n, [...sh, `q = ${z(Q)}`])); }
  throw Error('По этим трём числам знаменатель находят только подбором. Впишите q или оба крайних члена: b₁ и bₙ.');
}
function korni(x, k) { const r = korenK(x, k); if (!r) { if (x[0] < 0n && k % 2 === 0) throw Error(`q^${k} не бывает отрицательным: проверьте знаки.`); const c = Math.abs(chislom(x)) ** (1 / k) * (x[0] < 0n ? -1 : 1); throw Error(`Точного знаменателя нет: q ≈ ${okrugl(c, 4)}.`); } return k % 2 ? [r] : [r, [-r[0], r[1]]]; }

// ---------- по нескольким членам
/** Первые члены подряд: какая это прогрессия. */
export function poChlenam(a) {
  if (a.length < 3) throw Error('Впишите хотя бы три первых члена через точку с запятой: 3; 7; 11.'); const r = a.slice(1).map((x, i) => minus(x, a[i])); const arif = r.every((x) => ravny(x, r[0])); const est0 = a.some(nol); const o = est0 ? [] : a.slice(1).map((x, i) => delit(x, a[i])); const geom = !est0 && o.every((x) => ravny(x, o[0]));
  return { raznosti: r, otnosheniya: o, d: arif ? r[0] : null, q: geom ? o[0] : null };
}
/** Два члена с номерами: шаги, первый член и разность или знаменатель. */
export function poDvum(vid, k, x, m, y) {
  if (k === m) throw Error('Номера должны быть разными.'); if (k > m) return poDvum(vid, m, y, k, x); const B = vid === 'a' ? 'a' : 'b';
  if (vid === 'a') { const d = delit(minus(y, x), N(m - k)); const a1 = chlenA(x, [-d[0], d[1]], k); return [{ pervyy: a1, shag: d, shagi: [`d = (a_{${m}} − a_{${k}}) : (${m} − ${k}) = (${z(y)} − ${sk(x)}) : ${m - k} = ${z(d)}`, ...(k > 1 ? [`a_1 = a_{${k}} − ${nD(k - 1)} = ${z(x)} − ${nx(k - 1, d)} = ${z(a1)}`] : [])] }]; }
  netNol(x, y); const t = delit(y, x); return korni(t, m - k).map((q) => { const b1 = delit(x, stepen(q, k - 1)); return { pervyy: b1, shag: q, shagi: [m - k === 1 ? `q = ${B}_{${m}} : ${B}_{${k}} = ${z(y)} : ${sk(x)} = ${z(q)}` : `q^{${m - k}} = ${B}_{${m}} : ${B}_{${k}} = ${z(y)} : ${sk(x)} = ${z(t)}, q = ${z(q)}`, ...(k > 1 ? [`b_1 = b_{${k}} : ${vSt('q', k - 1)} = ${z(x)} : ${skd(stepen(q, k - 1))} = ${z(b1)}`] : [])] }; });
}

// ---------- тренажёр
/** 21 место, 22 места, 25 мест. */
export const sl = (n, a, b, c) => { const d = n % 10; const s = n % 100; return `${n} ${s > 10 && s < 15 ? c : d === 1 ? a : d > 1 && d < 5 ? b : c}`; };
const mest = (n) => sl(n, 'место', 'места', 'мест'); const raz = (n) => sl(n, 'раз', 'раза', 'раз');
const cel = (r, a, b) => a + Math.floor(r() * (b - a + 1)); const iz = (r, a) => a[Math.floor(r() * a.length)]; const ryad = (f, k) => Array.from({ length: k }, (_, i) => z(f(i + 1))).join('; ');
const TEKST_A = [
  (r) => { const a = cel(r, 12, 24); const d = cel(r, 2, 4); const n = cel(r, 6, 12); return [a, d, n, 'an', `В первом ряду зала ${mest(a)}, в каждом следующем на ${d} больше. Сколько мест в ${n}-м ряду?`]; },
  (r) => { const a = cel(r, 12, 24); const d = cel(r, 2, 4); const n = cel(r, 6, 12); return [a, d, n, 'S', `В первом ряду зала ${mest(a)}, в каждом следующем на ${d} больше. Сколько всего мест в ${n} рядах?`]; },
  (r) => { const a = cel(r, 4, 12); const d = cel(r, 2, 5); const n = cel(r, 5, 10); return [a, d, n, 'S', `Коля в первый день решил ${sl(a, 'задачу', 'задачи', 'задач')}, а каждый следующий день решал на ${d} больше, чем накануне. Сколько задач он решил за ${n} дней?`]; },
  (r) => { const a = cel(r, 5, 12); const d = cel(r, 2, 4); const n = cel(r, 5, 11); return [a, d, n, 'n', `Лена в первый день прыгнула через скакалку ${raz(a * 5)}, а каждый следующий день – на ${raz(d * 5)} больше, чем накануне. На какой день она прыгнула ${raz((a + d * (n - 1)) * 5)}?`, 5]; },
];
const TEKST_G = [
  (r) => { const b = cel(r, 2, 6); const n = cel(r, 5, 8); return [b, 2, n, 'bn', `В первый день ролик посмотрели ${raz(b)}, а каждый следующий день – вдвое больше, чем накануне. Сколько раз его посмотрели на ${n}-й день?`]; },
  (r) => { const b = cel(r, 2, 6); const n = cel(r, 5, 7); return [b, 2, n, 'S', `В первый день ролик посмотрели ${raz(b)}, а каждый следующий день – вдвое больше, чем накануне. Сколько всего просмотров за ${n} дней?`]; },
  (r) => { const n = cel(r, 4, 6); const b = cel(r, 2, 4); return [b, 3, n, 'bn', `Петя рассказал новость: в первый час её узнали ${sl(b, 'человек', 'человека', 'человек')}, а в каждый следующий час – втрое больше, чем в предыдущий. Сколько человек узнали новость за ${n}-й час?`]; },
];
/** Задача для тренажёра: вопрос, проверка, ответ, решение (строки с индексами). */
export function zadacha(vid, uroven, r = Math.random) {
  const u = Number(uroven); const A = vid === 'a'; let vopros; let otvet; let sh;
  if (u === 5) { const [a, d, n, chto, t, k = 1] = iz(r, A ? TEKST_A : TEKST_G)(r); const p = N(a * k); const s = N(d * k); vopros = t; otvet = chto === 'n' ? N(n) : chto === 'S' ? (A ? summaA : summaG)(p, A ? s : N(d), n) : (A ? chlenA : chlenG)(p, A ? s : N(d), n); const x = A ? (chto === 'n' ? reshitA({ a1: p, d: s, an: chlenA(p, s, n) }) : reshitA({ a1: p, d: s, n: N(n) })) : reshitG({ b1: p, q: N(d), n: N(n) }); sh = [A ? `Это арифметическая прогрессия: a_1 = ${z(p)}, d = ${z(s)}` : `Это геометрическая прогрессия: b_1 = ${z(p)}, q = ${d}`, ...(chto === 'n' || (chto === 'S' && A) ? x[0].shagi.slice(0, chto === 'n' ? 1 : 2) : [x[0].shagi[chto === 'S' ? 1 : 0]])]; return gotovaya(vopros, otvet, sh); }
  const p = A ? N(iz(r, [-1, 1, 1]) * cel(r, 1, 15)) : N(iz(r, [1, 1, -1]) * iz(r, [1, 2, 3, 5, 16, 32, 81])); const s = A ? N(iz(r, [-1, 1, 1]) * cel(r, 2, 9)) : p[0] > 5n || p[0] < -5n ? (abs(p[0]) === 81n ? drob(1n, 3n) : drob(1n, 2n)) : N(iz(r, [2, 3, -2, 2]));
  const f = (n) => (A ? chlenA : chlenG)(p, s, n); const b = A ? 'a' : 'b'; const dano = A ? `a_1 = ${z(p)}, d = ${z(s)}` : `b_1 = ${z(p)}, q = ${z(s)}`;
  if (u === 1) { if (r() < 0.5) { vopros = `${A ? 'Арифметическая' : 'Геометрическая'} прогрессия: ${ryad(f, 4)}; … Найдите следующий член.`; otvet = f(5); sh = A ? [`d = ${z(f(2))} − ${sk(p)} = ${z(s)}`, `a_5 = ${z(f(4))} + ${sk(s)} = ${z(f(5))}`] : [`q = ${z(f(2))} : ${sk(p)} = ${z(s)}`, `b_5 = ${z(f(4))} · ${sk(s)} = ${z(f(5))}`]; } else { vopros = `${A ? 'Арифметическая' : 'Геометрическая'} прогрессия: ${ryad(f, 4)}; … Найдите ${A ? 'разность d' : 'знаменатель q'}.`; otvet = s; sh = [A ? `d = a_2 − a_1 = ${z(f(2))} − ${sk(p)} = ${z(s)}` : `q = b_2 : b_1 = ${z(f(2))} : ${sk(p)} = ${z(s)}`]; } }
  else if (u === 2) { const n = A ? cel(r, 8, 30) : cel(r, 4, 7); vopros = `${dano}. Найдите ${b}_{${n}}.`; otvet = f(n); sh = [A ? shagAn(p, s, n) : shagBn(p, s, n)]; }
  else if (u === 3) { const n = A ? cel(r, 5, 20) : cel(r, 3, 6); vopros = `${dano}. Найдите сумму первых ${n} членов.`; otvet = (A ? summaA : summaG)(p, s, n); sh = A ? [shagAn(p, s, n), shagSa(p, s, n)] : [shagSg(p, s, n)]; }
  else { const k = cel(r, 2, 4); const m = A ? k + cel(r, 2, 6) : k + iz(r, [1, 3]); vopros = `${b}_{${k}} = ${z(f(k))}, ${b}_{${m}} = ${z(f(m))}. Найдите ${A ? 'разность d' : 'знаменатель q'}.`; otvet = s; sh = poDvum(vid, k, f(k), m, f(m))[0].shagi.slice(0, 1); }
  return gotovaya(vopros, otvet, sh);
}
const gotovaya = (vopros, x, shagi) => ({ vopros, chislo: x, otvet: z(x), shagi, verno: (t) => { const v = chislo(String(t).replace(/^\s*[a-z]\s*[₀-₉\d]*\s*=\s*/i, '')); return !!v && ravny(v, x); } });
export { NOL, plyus };
