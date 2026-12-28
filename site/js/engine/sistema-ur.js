// Системы двух уравнений с двумя неизвестными: разбор записи, подстановка, сложение, Крамер, график, системы второй степени. Счёт точный.
import { abs, chislo, chislom, delit, drob, korenDrobi, minus, plus, sravnit, spisokChisel, umn } from './schet.js';
import { N, z } from './progressii.js';

const O = N(0); const E = N(1); const nol = (x) => x[0] === 0n; const ravny = (a, b) => sravnit(a, b) === 0; const neg = (x) => [-x[0], x[1]]; const cel = (x) => x[1] === 1n;
const nod = (a, b) => { a = abs(a); b = abs(b); while (b) [a, b] = [b, a % b]; return a; }; const nok = (a, b) => abs(a * b) / (nod(a, b) || 1n);

// ---------- многочлен от двух букв: ключ 10·i + j → коэффициент при x^i·y^j
const mono = (i, j, c = E) => new Map(nol(c) ? [] : [[i * 10 + j, c]]);
const pl = (p, q, k = E) => { const r = new Map(p); for (const [m, c] of q) { const v = plus(r.get(m) ?? O, umn(c, k)); if (nol(v)) r.delete(m); else r.set(m, v); } return r; };
const um = (p, q) => { const r = new Map(); for (const [m, c] of p) for (const [n, d] of q) { const v = plus(r.get(m + n) ?? O, umn(c, d)); if (nol(v)) r.delete(m + n); else r.set(m + n, v); } return r; };
const st = (p, n) => { let r = mono(0, 0); for (let i = 0; i < n; i++) r = um(r, p); return r; };
const si = (m) => Math.floor(m / 10); const sj = (m) => m % 10; const poV = (m, v) => (v ? sj(m) : si(m)); const st1 = (p) => Math.max(0, ...[...p.keys()].map((m) => si(m) + sj(m))); const stV = (p, v) => Math.max(0, ...[...p.keys()].map((m) => poV(m, v)));
const konst = (p) => p.get(0) ?? O; const chisloLi = (p) => [...p.keys()].every((m) => m === 0); const kratno = (p, k) => pl(new Map(), p, k);

// ---------- разбор записи
const RUS = { х: 'x', у: 'y', а: 'a', с: 'c', е: 'e', о: 'o', р: 'p', к: 'k', м: 'm', т: 't' }; const NAD = { '²': '^2', '³': '^3', '⁴': '^4' };
const zhetony = (t) => { const s = String(t).toLowerCase().replace(/[−–—‑]/g, '-').replace(/[×·⋅]/g, '*').replace(/[:÷]/g, '/').replace(/[²³⁴]/g, (c) => NAD[c]).replace(/[а-яё]/g, (c) => RUS[c] ?? c).trim(); const out = s.match(/\d+(?:[.,]\d+)?|[a-z]|[-+*/^()=]|\S/g) ?? []; const plohoy = out.find((c) => !/^(\d|[a-z]$|[-+*/^()=]$)/.test(c)); if (plohoy) throw Error(`Не понимаю «${plohoy}». Пишите так: 2x + 3y = 7.`); return out; };
function razbor(zh, b) {
  let i = 0; const konec = () => i >= zh.length;
  const mnozhitel = () => {
    const t = zh[i]; let r;
    if (t === '-') { i++; const q = mnozhitel(); return { n: kratno(q.n, neg(E)), d: q.d }; }
    if (t === '(') { i++; const q = summa(); if (zh[i] !== ')') throw Error('Не хватает закрывающей скобки.'); i++; r = { n: q.n, d: q.d }; } else if (/^\d/.test(t ?? '')) { i++; r = { n: mono(0, 0, chislo(t)), d: mono(0, 0) }; } else if (/^[a-z]$/.test(t ?? '')) { i++; const k = b.indexOf(t); r = { n: mono(k ? 0 : 1, k ? 1 : 0), d: mono(0, 0) }; } else throw Error(konec() ? 'Запись обрывается: после знака ничего нет.' : `Лишний знак «${t}».`);
    if (zh[i] === '^') { i++; const p = zh[i++]; if (!/^[1-4]$/.test(p ?? '')) throw Error('Показатель степени – число от 1 до 4.'); r = { n: st(r.n, +p), d: st(r.d, +p) }; } return r;
  };
  const chlen = () => {
    let r = mnozhitel(); const mn = [r.n];
    while (!konec() && !['+', '-', ')', '='].includes(zh[i])) { const del = zh[i] === '/'; if (del || zh[i] === '*') i++; const q = mnozhitel(); if (del) { if (!q.n.size) throw Error('Делить на ноль нельзя.'); r = { n: um(r.n, q.d), d: um(r.d, q.n) }; } else { r = { n: um(r.n, q.n), d: um(r.d, q.d) }; mn.push(q.n); } }
    return { ...r, mn };
  };
  const summa = () => {
    let r = null; let mn = [];
    do { const zn = ['+', '-'].includes(zh[i]) ? zh[i++] : '+'; const q = chlen(); const n = zn === '-' ? kratno(q.n, neg(E)) : q.n; if (!r) { r = { n, d: q.d }; mn = q.mn; } else { mn = []; r = chisloLi(r.d) && chisloLi(q.d) ? { n: pl(kratno(r.n, delit(E, konst(r.d))), kratno(n, delit(E, konst(q.d)))), d: mono(0, 0) } : { n: pl(um(r.n, q.d), um(n, r.d)), d: um(r.d, q.d) }; } } while (['+', '-'].includes(zh[i]));
    return { ...r, mn };
  };
  const r = summa(); if (!konec()) throw Error(`Лишний знак «${zh[i]}».`); return r;
}
const krasivo = (zh) => { let s = ''; zh.forEach((t, i) => { const p = zh[i - 1]; const znak = !p || ['(', '=', '*', '/'].includes(p); if (t === '^') { s += '^{'; return; } if (p === '^') { s += `${t}}`; return; } if (t === '=') s += ' = '; else if (t === '+' || t === '-') s += znak ? (t === '-' ? '−' : '') : ` ${t === '-' ? '−' : '+'} `; else if (t === '*') s += ' · '; else if (t === '/') s += '/'; else s += /^\d/.test(t) ? t.replace('.', ',') : t; }); return s; };
function uravnenie(t, b, nomer) {
  const zh = zhetony(t); if (zh.filter((c) => c === '=').length !== 1) throw Error(zh.length ? `В ${nomer} уравнении нужен один знак «=».` : `Впишите ${nomer === 'первом' ? 'первое' : 'второе'} уравнение.`);
  const k = zh.indexOf('='); if (!k || k === zh.length - 1) throw Error(`В ${nomer} уравнении с одной стороны от «=» пусто.`); const l = razbor(zh.slice(0, k), b); const r = razbor(zh.slice(k + 1), b);
  const p = pl(um(l.n, r.d), um(r.n, l.d), neg(E)); if (st1(p) > 4) throw Error('Степень слишком большая. Здесь решаем системы с первой и второй степенью.');
  const mn = !r.n.size && l.mn.length > 1 ? l.mn.filter((q) => !chisloLi(q)) : []; return { p: kratno(p, delit(E, chisloLi(l.d) && chisloLi(r.d) ? umn(konst(l.d), konst(r.d)) : E)), usl: [l.d, r.d].filter((d) => !chisloLi(d)), mn, tekst: krasivo(zh) };
}

// ---------- запись
const kf = (c, s) => { if (!s) return z(c); if (ravny(c, E)) return s; const t = z(c); return `${t.includes('/') ? `(${t})` : t}${s}`; };
const buk = (m, b) => { const f = (k, s) => (k ? s + (k > 1 ? `^{${k}}` : '') : ''); return f(si(m), b[0]) + f(sj(m), b[1]); };
const poryadok = (p) => [...p].sort(([m], [n]) => si(n) + sj(n) - si(m) - sj(m) || si(n) - si(m));
/** В выражении 16 − 3x число ставим вперёд, чтобы не начинать с минуса. */
const porR = (p) => { const a = poryadok(p); const c = a.at(-1); return a.length > 1 && a[0][1][0] < 0n && !c[0] && c[1][0] > 0n ? [c, ...a.slice(0, -1)] : a; };
export const zap = (p, b, por = poryadok) => { let s = ''; for (const [m, c] of por(p)) { const t = kf([abs(c[0]), c[1]], buk(m, b)); s += s ? ` ${c[0] < 0n ? '−' : '+'} ${t}` : `${c[0] < 0n ? '−' : ''}${t}`; } return s || '0'; };
/** Буквы слева, число справа. */
const vid = (p, b) => { const c = konst(p); const q = new Map(p); q.delete(0); return `${zap(q, b)} = ${z(neg(c))}`; };
const naCelye = (p) => { let k = 1n; for (const c of p.values()) k = nok(k, c[1]); return [kratno(p, [k, 1n]), k]; };
const sokr = (p) => { let g = 0n; for (const c of p.values()) g = nod(g, c[0]); return g > 1n ? kratno(p, [1n, g]) : p; };

// ---------- числа вида p + q√m
const S = (p, q = O, m = 1n) => (nol(q) || m === 1n ? { p: plus(p, m === 1n ? q : O), q: O, m: 1n } : { p, q, m });
const sP = (a, b) => S(plus(a.p, b.p), plus(a.q, b.q), a.m === 1n ? b.m : a.m); const sU = (a, b) => { const m = a.m === 1n ? b.m : a.m; return S(plus(umn(a.p, b.p), umn(umn(a.q, b.q), [m, 1n])), plus(umn(a.p, b.q), umn(a.q, b.p)), m); };
export const sZ = (v) => { if (nol(v.q)) return z(v.p); const d = nok(v.p[1], v.q[1]); const a = v.p[0] * (d / v.p[1]); const q = v.q[0] * (d / v.q[1]); const kr = `${abs(q) === 1n ? '' : abs(q)}√${v.m}`; const t = a ? `${a < 0n ? '−' : ''}${abs(a)} ${q < 0n ? '−' : '+'} ${kr}` : `${q < 0n ? '−' : ''}${kr}`; return d === 1n ? t : a ? `(${t})/${d}` : `${t}/${d}`; };
export const sN = (v) => chislom(v.p) + chislom(v.q) * Math.sqrt(Number(v.m)); const sRavny = (a, b) => ravny(a.p, b.p) && ravny(a.q, b.q) && a.m === b.m;
const vych = (p, x, y) => { let r = S(O); for (const [m, c] of p) { let t = S(c); for (let i = 0; i < si(m); i++) t = sU(t, x); for (let i = 0; i < sj(m); i++) t = sU(t, y); r = sP(r, t); } return r; };
const skb = (t) => (/^[\d ,\u00a0]+$/.test(t) ? t : `(${t})`);
/** Многочлен, в который подставили числа. */
const pods = (p, xy, por = poryadok) => { let s = ''; for (const [m, c] of por(p)) { const mn = [0, 1].filter((v) => poV(m, v)).map((v) => skb(xy[v]) + (poV(m, v) > 1 ? `^{${poV(m, v)}}` : '')); const a = [abs(c[0]), c[1]]; const t = [...(mn.length && ravny(a, E) ? [] : [z(a)]), ...mn].join(' · '); const t1 = !s && c[0] > 0n && mn.length && ravny(a, E) && !mn[0].includes('^') ? t.replace(/^\((−[^()]+)\)/, '$1') : t; s += s ? ` ${c[0] < 0n ? '−' : '+'} ${t}` : `${c[0] < 0n ? '−' : ''}${t1}`; } return s || '0'; };

// ---------- уравнение с одной буквой: коэффициенты от свободного члена
const coef = (p, v) => { const a = []; for (const [m, c] of p) a[poV(m, v)] = c; for (let i = 0; i < a.length; i++) a[i] ??= O; return a; };
const izCoef = (a, v) => { let p = new Map(); a.forEach((c, i) => { p = pl(p, mono(v ? 0 : i, v ? i : 0, c)); }); return p; };
const uniq = (a) => a.filter((x, i) => a.findIndex((y) => sRavny(x, y)) === i).sort((x, y) => sN(x) - sN(y));
const Err = (t) => Object.assign(Error(t), { nesumel: true });
function korni(p0, v, b) {
  const shagi = []; let p = sokr(naCelye(p0)[0]); const u = b[v]; if (!p.size) return { lyuboe: true, shagi }; if (chisloLi(p)) return { korni: [], shagi: [`Получилось ${zap(p, b)} = 0, это неверно.`] };
  let a = coef(p, v); if (a.at(-1)[0] < 0n) { p = kratno(p, neg(E)); a = coef(p, v); } const n = a.length - 1; const ur = `${zap(p, b)} = 0`;
  if (n === 1) { const x = delit(neg(a[0]), a[1]); shagi.push(ravny(a[1], E) ? `${u} = ${z(x)}` : `${kf(a[1], u)} = ${z(neg(a[0]))}, ${u} = ${z(x)}`); return { korni: [S(x)], shagi }; }
  shagi.push(ur);
  if (n === 2) {
    const [c, B, A] = a; const D = minus(umn(B, B), umn(N(4), umn(A, c)));
    if (nol(B)) { const q = delit(neg(c), A); if (q[0] < 0n) { shagi.push(`${u}^{2} = ${z(q)}: квадрат не бывает отрицательным, корней нет.`); return { korni: [], shagi }; } if (nol(q)) { shagi.push(`${u} = 0`); return { korni: [S(O)], shagi }; } const { k, m } = korenDrobi(q); const x = S(O, k, m); shagi.push(`${u}^{2} = ${z(q)}, ${u} = ${sZ(x)} или ${u} = ${sZ(sU(x, S(neg(E))))}`); return { korni: uniq([sU(x, S(neg(E))), x]), shagi }; }
    if (nol(c)) { const x = delit(neg(B), A); shagi.push(`${u}(${zap(izCoef([B, A], v), b)}) = 0, ${u} = 0 или ${u} = ${z(x)}`); return { korni: uniq([S(O), S(x)]), shagi }; }
    const ds = `D = ${skb(z(B))}^{2} − 4 · ${skb(z(A))} · ${skb(z(c))} = ${z(D)}`; if (D[0] < 0n) { shagi.push(`${ds}: дискриминант отрицательный, корней нет.`); return { korni: [], shagi }; }
    const { k, m } = korenDrobi(D); const dva = umn(N(2), A); const r = (zn) => S(delit(neg(B), dva), delit(zn > 0 ? k : neg(k), dva), m); const X = uniq([r(1), r(-1)]);
    if (m === 1n && cel(X[0].p) && ravny(A, E) && X.length > 1) shagi.push(`По теореме Виета сумма корней ${z(neg(B))}, произведение ${z(c)}: ${u} = ${sZ(X[0])} или ${u} = ${sZ(X[1])}`); else shagi.push(ds, X.length === 1 ? `${u} = ${z(neg(B))} : ${z(dva)} = ${sZ(X[0])}` : `${u} = (${z(neg(B))} ± ${m === 1n ? z(k) : `√${z(D)}`}) : ${z(dva)}, то есть ${u} = ${sZ(X[0])} или ${u} = ${sZ(X[1])}`);
    return { korni: X, shagi };
  }
  if (nol(a[0])) { const q = izCoef(a.slice(1), v); shagi.push(`${u}(${zap(q, b)}) = 0, поэтому ${u} = 0 или ${zap(q, b)} = 0`); const r = korni(q, v, b); return { korni: uniq([S(O), ...r.korni]), shagi: [...shagi, ...r.shagi.slice(1)] }; }
  if (n === 4 && nol(a[1]) && nol(a[3])) {
    const t = korni(izCoef([a[0], a[2], a[4]], 0), 0, ['t', '']); shagi.push(`Замена ${u}^{2} = t: ${t.shagi.join('; ')}`); if (t.korni.some((q) => !nol(q.q))) throw Err('корни'); const out = [];
    for (const q of t.korni) { if (q.p[0] < 0n) { shagi.push(`${u}^{2} = ${z(q.p)} не подходит: квадрат не отрицательный.`); continue; } const { k, m } = korenDrobi(q.p); const x = S(O, k, m); shagi.push(nol(q.p) ? `${u}^{2} = 0, ${u} = 0` : `${u}^{2} = ${z(q.p)}, ${u} = ±${sZ(x)}`); out.push(x, sU(x, S(neg(E)))); } return { korni: uniq(out), shagi };
  }
  const del = (q) => { const o = []; const w = abs(q); for (let i = 1n; i <= w && i <= 2000n; i++) if (w % i === 0n) o.push(i); return o; };
  for (const q of del(a[n][0])) for (const w of del(a[0][0])) for (const zn of [1n, -1n]) { const x = drob(zn * w, q); let s = O; for (let i = n; i >= 0; i--) s = plus(umn(s, x), a[i]); if (nol(s)) { const c = []; let r = O; for (let i = n; i > 0; i--) { r = plus(umn(r, x), a[i]); c[i - 1] = r; } const ost = izCoef(c, v); shagi.push(`Подбором находим корень ${u} = ${z(x)}. Делим на ${zap(izCoef([neg(x), E], v), b)}, остаётся ${zap(ost, b)} = 0`); const d = korni(ost, v, b); return { korni: uniq([S(x), ...d.korni]), shagi: [...shagi, ...d.shagi.slice(d.shagi[0] === `${zap(ost, b)} = 0` ? 1 : 0)] }; } }
  throw Err('корни');
}

// ---------- линейная система
const lin = (p) => ({ a: p.get(10) ?? O, b: p.get(1) ?? O, c: neg(konst(p)) }); const NOM = ['первое', 'второе']; const IZ = ['первого', 'второго']; 
const cherez = (p, v) => { const k = p.get(v ? 1 : 10); const ost = new Map(p); ost.delete(v ? 1 : 10); return { k, R: kratno(ost, delit(neg(E), k)), ost: kratno(ost, k[0] < 0n ? E : neg(E)), ak: [abs(k[0]), k[1]] }; };
/** Запись выраженной буквы: y = 7 − 2x или y = (7 − 2x) : 3. */
const vyrazhenie = ({ R, ost, ak }, b) => ([...R.values()].every((c) => cel(c)) ? zap(R, b, porR) : `(${zap(ost, b, porR)}) : ${z(ak)}`);
function vyrodilas(P, b) { // определитель ноль
  const [q, w] = P.map(lin); const k = !nol(q.a) ? delit(w.a, q.a) : delit(w.b, q.b); const p1 = kratno(P[0], k); const odno = ravny(umn(q.c, k), w.c); const sh = ravny(k, E) ? `Левые части уравнений одинаковы: ${zap(new Map([...P[0]].filter(([m]) => m)), b)}.` : `Умножим первое уравнение на ${z(k)}: ${vid(p1, b)}. Левая часть стала такой же, как у второго.`;
  if (!odno) return { net: true, shagi: [sh, `Справа числа разные, ${z(umn(q.c, k))} и ${z(w.c)}. Одно выражение не может быть равно сразу двум числам, решений нет.`] };
  const v = nol(q.b) ? 0 : 1; const e = cherez(P[0], v); return { beskonechno: `${b[v]} = ${vyrazhenie(e, b)}`, shagi: [sh, `Справа тоже ${z(w.c)}, значит, это одно и то же уравнение. Решений бесконечно много: ${b[v]} = ${vyrazhenie(e, b)}, ${b[1 - v]} – любое число.`] };
}
function podstanovka(P, b) {
  const var_ = []; P.forEach((p, i) => [1, 0].forEach((v) => { const k = p.get(v ? 1 : 10); if (k) { const e = cherez(p, v); const celye = [...e.R.values()].every(cel); var_.push({ i, v, e, o: (p.size - (konst(p)[0] ? 1 : 0) === 1 ? -5 : 0) + (abs(k[0]) === 1n ? 0 : celye ? 1 : 3) + (k[0] < 0n ? 0.4 : 0) + i * 0.2 + (v ? 0 : 0.1) }); } })); var_.sort((q, w) => q.o - w.o);
  const { i, v, e } = var_[0]; const u = 1 - v; const dr = P[1 - i]; const sh = []; const Y = vyrazhenie(e, b); sh.push(`Из ${IZ[i]} уравнения выразим ${b[v]}: ${b[v]} = ${Y}`);
  const kd = dr.get(v ? 1 : 10) ?? O; const odin = !e.R.size || chisloLi(e.R); if (nol(kd)) { const r = korni(dr, u, b); sh.push(`Во втором уравнении только ${b[u]}: ${r.shagi.at(-1)}`.replace('Во втором', i ? 'В первом' : 'Во втором')); return konec(r.korni[0].p); }
  const ost = new Map(dr); ost.delete(v ? 1 : 10); const co = konst(ost); ost.delete(0); const levo = ost.size ? zap(ost, b) : ''; const dro = !Y.endsWith(')') && Y.includes(') : '); const skob = odin ? skb(Y) : dro ? Y : `(${Y})`; const ab = [abs(kd[0]), kd[1]]; const km = ravny(ab, E) ? skob : odin || dro ? `${z(ab)} · ${skob}` : `${z(ab)}${skob}`;
  sh.push(`Подставим ${odin ? 'это число' : 'это выражение'} ${i ? 'в первое' : 'во второе'} уравнение: ${!levo ? `${kd[0] < 0n ? '−' : ''}${km}` : v ? `${levo} ${kd[0] < 0n ? '−' : '+'} ${km}` : `${kd[0] < 0n ? '−' : ''}${km} ${levo.startsWith('−') ? '−' : '+'} ${levo.replace(/^−/, '')}`} = ${z(neg(co))}`);
  let q = pl(ost, um(e.R, mono(0, 0, kd))); q = pl(q, mono(0, 0, co)); if (dro) { const [w] = naCelye(q); sh.push(`Умножим на ${z(e.ak)} и раскроем скобки: ${vid(w, b)}`); q = w; } else if (!odin) sh.push(`Раскроем скобки и приведём подобные: ${vid(q, b)}`);
  const r = korni(q, u, b); sh.push(`Находим ${b[u]}: ${r.shagi.at(-1)}`); return konec(r.korni[0].p);
  function konec(x) { const y = vych(e.R, S(x), S(x)).p; const xy = v ? [z(x), z(x)] : [z(x), z(x)]; if (chisloLi(e.R)) sh.push(`${b[v]} = ${z(y)} уже известно.`); else sh.push(`Находим ${b[v]}: ${b[v]} = ${[...e.R.values()].every(cel) ? pods(e.R, xy, porR) : `(${pods(e.ost, xy, porR)}) : ${z(e.ak)}`} = ${z(y)}`); return { x: v ? x : y, y: v ? y : x, shagi: sh }; }
}
function slozhenie(P, b) {
  const [q, w] = P.map(lin); if ([q.a, q.b, w.a, w.b].some(nol)) return podstanovka(P, b); const sh = [];
  const V = ['b', 'a'].map((k) => { const m = nok(q[k][0], w[k][0]); return { k, k1: m / abs(q[k][0]), k2: m / abs(w[k][0]), raz: (q[k][0] < 0n) === (w[k][0] < 0n) }; }); V.sort((s, t) => Number(s.k1 + s.k2 - t.k1 - t.k2) || (s.raz ? 1 : 0) - (t.raz ? 1 : 0)); const { k, k1, k2, raz } = V[0]; const v = k === 'b' ? 1 : 0; const u = 1 - v;
  const A = kratno(P[0], [k1, 1n]); const B = kratno(P[1], [k2, 1n]); const um_ = [k1 > 1n ? `первое уравнение на ${k1}` : '', k2 > 1n ? `второе ${k1 > 1n ? '' : 'уравнение '}на ${k2}` : ''].filter(Boolean).join(', ');
  if (um_) sh.push(`Умножим ${um_}: ${vid(A, b)} и ${vid(B, b)}`); sh.push(raz ? `Числа при ${b[v]} одинаковы, вычтем из первого уравнения второе.` : `Числа при ${b[v]} противоположны, сложим уравнения.`);
  const C = pl(A, B, raz ? neg(E) : E); const x = delit(neg(konst(C)), C.get(u ? 1 : 10)); const uz = vid(C, b); sh.push(`${b[v]} исчезает: ${uz}${ravny(C.get(u ? 1 : 10), E) ? '' : `, ${b[u]} = ${z(x)}`}`);
  const i = abs(P[0].get(v ? 1 : 10)[0]) <= abs(P[1].get(v ? 1 : 10)[0]) ? 0 : 1; const p = P[i]; const kv = p.get(v ? 1 : 10); const ku = p.get(u ? 1 : 10); const c = neg(konst(p)); const pr = umn(ku, x); const y = delit(minus(c, pr), kv);
  const chu = `${ravny(ku, E) ? '' : ravny(ku, neg(E)) ? '−' : `${z(ku)} · `}${skb(z(x))}`; const chv = kf([abs(kv[0]), kv[1]], b[v]); const vp = u ? `${kv[0] < 0n ? '−' : ''}${chv} ${ku[0] < 0n ? '−' : '+'} ${ravny([abs(ku[0]), 1n], E) ? '' : `${z([abs(ku[0]), ku[1]])} · `}${skb(z(x))}` : `${ku[0] > 0n && ravny(ku, E) ? z(x) : chu} ${kv[0] < 0n ? '−' : '+'} ${chv}`;
  sh.push(`Подставим ${b[u]} = ${z(x)} в ${NOM[i]} уравнение: ${vp} = ${z(c)}${ravny(kv, E) ? '' : `, ${kf(kv, b[v])} = ${z(minus(c, pr))}`}, ${b[v]} = ${z(y)}`); return { x: v ? x : y, y: v ? y : x, shagi: sh };
}
function kramer(P, b) {
  const [q, w] = P.map(lin); const s = (x) => skb(z(x)); const op = (i, a, d, e, f) => { const D = minus(umn(a, d), umn(e, f)); return [D, `${i} = ${z(a)} · ${s(d)} − ${s(e)} · ${s(f)} = ${z(D)}`]; };
  const [D, t] = op('Δ', q.a, w.b, w.a, q.b); const [X, tx] = op(`Δ_{${b[0]}}`, q.c, w.b, w.c, q.b); const [Y, ty] = op(`Δ_{${b[1]}}`, q.a, w.c, w.a, q.c); const x = delit(X, D); const y = delit(Y, D);
  return { x, y, shagi: [`Определитель из чисел при ${b[0]} и ${b[1]}: ${t}`, `Числа при ${b[0]} заменяем правыми частями: ${tx}`, `Числа при ${b[1]} заменяем правыми частями: ${ty}`, `${b[0]} = Δ_{${b[0]}} : Δ = ${z(X)} : ${s(D)} = ${z(x)}`, `${b[1]} = Δ_{${b[1]}} : Δ = ${z(Y)} : ${s(D)} = ${z(y)}`] };
}
function graficheski(P, b) {
  const sh = []; P.forEach((p, i) => { const { b: k } = lin(p); if (nol(k)) { const x = korni(p, 0, b).korni[0].p; sh.push(`${NOM[i][0].toUpperCase()}${NOM[i].slice(1)} уравнение: ${b[0]} = ${z(x)}, это прямая, параллельная оси ${b[1]}.`); return; } const { R } = cherez(p, 1); const X = [N(0), N(1), N(2), N(3), N(-1), N(-2), N(4), N(5)].filter((x) => cel(vych(R, S(x), S(O)).p)); const T = (X.length > 1 ? X.slice(0, 2) : [N(0), N(1)]).map((x) => `(${z(x)}; ${z(vych(R, S(x), S(O)).p)})`); sh.push(`${NOM[i][0].toUpperCase()}${NOM[i].slice(1)} уравнение: ${b[1]} = ${zap(R, b)}. Прямая проходит через точки ${T.join(' и ')}.`); });
  const o = podstanovka(P, b); sh.push(`Прямые пересекаются в точке (${z(o.x)}; ${z(o.y)}). Её координаты и есть решение.`); return { ...o, shagi: sh };
}
export const SPOSOBY = [['podstanovka', 'подстановка'], ['slozhenie', 'сложение'], ['graficheskiy', 'график'], ['kramer', 'формулы Крамера']]; const METOD = { podstanovka, slozhenie, kramer, graficheskiy: graficheski };

// ---------- система с квадратами и произведениями
const vyrazhaetsya = (p, v) => { const m = [...p.keys()].filter((q) => poV(q, v)); return m.length === 1 && m[0] === (v ? 1 : 10); };
/** Многочлен, где вместо буквы v стоит выражение в скобках. */
const vstavka = (p, v, Y, b) => { let s = ''; const prostoe = /^−?[\d,]*[a-z]?$/.test(Y); for (const [m, c] of poryadok(p)) { const k = poV(m, v); const dr = poV(m, 1 - v); const a = [abs(c[0]), c[1]]; const u = dr ? b[1 - v] + (dr > 1 ? `^{${dr}}` : '') : ''; const chis = /^−?[\d,/\u00a0]+$/.test(Y); const w = k ? (prostoe && Y === b[1 - v] && k === 1 ? Y : `${chis ? skb(Y) : `(${Y})`}${k > 1 ? `^{${k}}` : ''}`) : ''; const t = w ? (chis ? [`${ravny(a, E) ? '' : z(a)}${u}`, w].filter(Boolean).join(' · ') : `${ravny(a, E) ? '' : z(a)}${u}${w}`) : kf(a, u); s += s ? ` ${c[0] < 0n ? '−' : '+'} ${t}` : `${c[0] < 0n ? '−' : ''}${t}`; } return s; };
function poBukve(p, q, v, X, b, sh) { // нашли u, подставляем в уравнение p (или q)
  const u = 1 - v; const out = []; const gde = stV(p, v) ? p : q; if (!stV(gde, v)) throw Err('нет второй буквы');
  for (const x of X) { const a = []; for (const [m, c] of gde) { let t = S(c); for (let i = 0; i < poV(m, u); i++) t = sU(t, x); const k = poV(m, v); a[k] = sP(a[k] ?? S(O), t); } for (let i = 0; i < a.length; i++) a[i] ??= S(O); if (a.some((t) => !nol(t.q))) throw Err('корни'); const r = korni(izCoef(a.map((t) => t.p), v), v, b); if (r.lyuboe) throw Err('любое'); sh.push(`Если ${b[u]} = ${sZ(x)}: ${r.shagi.join('; ')}`); for (const y of r.korni) out.push(v ? [x, y] : [y, x]); } return out;
}
function nelineynaya(P, b, glub = 0) {
  const V = []; P.forEach((p, i) => [1, 0].forEach((v) => { if (vyrazhaetsya(p, v)) { const e = cherez(p, v); V.push({ i, v, e, o: st1(p) * 10 + ([...e.R.values()].every(cel) ? 0 : 4) + (e.k[0] < 0n ? 0.5 : 0) + (v ? 0 : 0.2) }); } })); V.sort((q, w) => q.o - w.o);
  for (const { i, v, e } of V) {
    const u = 1 - v; const q = P[1 - i]; const Y = vyrazhenie(e, b); const drobnoe = Y.includes(') : '); let Q = new Map(); for (const [m, c] of q) { const k = poV(m, v); const r = poV(m, u); Q = pl(Q, um(um(mono(u ? 0 : r, u ? r : 0), st(e.R, k)), mono(0, 0, c))); } if (stV(Q, u) > 4) continue;
    try { const r = korni(Q, u, b); if (r.lyuboe) return { beskonechno: `${b[v]} = ${Y}`, shagi: ['Второе уравнение повторяет первое, решений бесконечно много.'] };
      const sh = [`Из ${IZ[i]} уравнения выразим ${b[v]}: ${b[v]} = ${Y}`, stV(q, v) ? `Подставим ${i ? 'в первое' : 'во второе'}: ${vstavka(new Map([...q].filter(([m]) => m)), v, drobnoe ? Y.replace(/^\((.*)\) : (.*)$/, '$1) : ($2').replace(/^/, '(').replace(/\((\d+)$/, '$1') : Y, b)} = ${z(neg(konst(q)))}` : `В ${i ? 'первом' : 'втором'} уравнении только ${b[u]}: ${vid(q, b)}`]; r.shagi.forEach((t, k) => sh.push(!k && stV(q, v) ? `Раскроем скобки и приведём подобные: ${t}` : t));
      const out = []; for (const x of r.korni) { const y = vych(e.R, x, x); if (chisloLi(e.R)) { out.push(v ? [x, y] : [y, x]); continue; } sh.push(`Если ${b[u]} = ${sZ(x)}, то ${b[v]} = ${drobnoe ? `(${pods(e.ost, [sZ(x), sZ(x)], porR)}) : ${z(e.ak)}` : pods(e.R, [sZ(x), sZ(x)], porR)} = ${sZ(y)}`); out.push(v ? [x, y] : [y, x]); } return { res: out, shagi: sh };
    } catch (x) { if (!x.nesumel) throw x; }
  }
  const pr = P.findIndex((p) => [...p.keys()].every((m) => m === 11 || m === 0) && p.size === 2); // xy = число
  if (pr >= 0 && stV(P[1 - pr], 1) <= 2) { const c = delit(neg(konst(P[pr])), P[pr].get(11)); const q = P[1 - pr]; const n = stV(q, 1); let Q = new Map(); for (const [m, k] of q) { if (sj(m) > n) throw Err('степень'); Q = pl(Q, mono(si(m) + n - sj(m), 0, umn(k, st(mono(0, 0, c), sj(m)).get(0)))); } if (stV(Q, 0) <= 4) try { const r = korni(Q, 0, b); const f = `${z(c)}/${b[0]}`; const sh = [`${b[0]} не равен нулю, поэтому из ${IZ[pr]} уравнения ${b[1]} = ${f}`, `Подставим и умножим на ${b[0]}${n > 1 ? `^{${n}}` : ''}: ${r.shagi[0]}`, ...r.shagi.slice(1)]; const out = r.korni.filter((x) => !(nol(x.p) && nol(x.q))).map((x) => { const inv = delit(E, minus(umn(x.p, x.p), umn(umn(x.q, x.q), [x.m, 1n]))); const y = sU(S(umn(c, inv)), S(x.p, neg(x.q), x.m)); sh.push(`Если ${b[0]} = ${sZ(x)}, то ${b[1]} = ${sZ(y)}`); return [x, y]; }); return { res: out, shagi: sh }; } catch (x) { if (!x.nesumel) throw x; } }
  if (glub < 2) { const obshchie = [...P[0].keys()].filter((m) => m && P[1].has(m)).sort((m, n) => si(n) + sj(n) - si(m) - sj(m)); const VAR = [];
    for (const m of obshchie) { const c1 = P[0].get(m); const c2 = P[1].get(m); const L = nok(c1[0] * c2[1], c2[0] * c1[1]); const k1 = drob(L, abs(c1[0] * c2[1])); const k2 = drob(L, abs(c2[0] * c1[1])); if (!cel(k1) || !cel(k2)) continue; const raz = (c1[0] < 0n) === (c2[0] < 0n); const C = pl(kratno(P[0], k1), kratno(P[1], k2), raz ? neg(E) : E); if (!C.size) continue; const odna = !stV(C, 0) || !stV(C, 1); const o = odna ? st1(C) : vyrazhaetsya(C, 1) || vyrazhaetsya(C, 0) ? 3 + st1(C) : C.size < Math.min(P[0].size, P[1].size) ? 8 : 99; if (o < 99) VAR.push({ C, k1, k2, raz, odna, o: o + Number(k1[0] + k2[0]) / 100 }); }
    VAR.sort((q, w) => q.o - w.o);
    for (const { C, k1, k2, raz, odna } of VAR) try {
      const u_ = [!ravny(k1, E) ? `первое уравнение на ${z(k1)}` : '', !ravny(k2, E) ? `второе ${!ravny(k1, E) ? '' : 'уравнение '}на ${z(k2)}` : ''].filter(Boolean).join(', '); const sh = [`${u_ ? `Умножим ${u_} и ` : ''}${raz ? 'вычтем из первого второе' : 'сложим уравнения'}: ${vid(C, b)}`.replace(/^./, (c) => c.toUpperCase())];
      if (chisloLi(C)) return { res: [], shagi: [...sh, 'Это неверно, решений нет.'] };
      if (odna) { const u = stV(C, 0) ? 0 : 1; const r = korni(C, u, b); sh.push(...r.shagi.filter((t, k) => k || t !== vid(C, b))); return { res: poBukve(P[0], P[1], 1 - u, r.korni, b, sh), shagi: sh }; }
      const d = nelineynaya([C, P[0]], b, glub + 1); return { ...d, shagi: [...sh, `Решаем вместе с первым уравнением: ${vid(P[0], b)}.`, ...d.shagi.map((t) => t.replace('Из первого уравнения', 'Из нового уравнения').replace('Подставим во второе', 'Подставим в первое').replace('Во втором уравнении', 'В первом уравнении'))] };
    } catch (x) { if (!x.nesumel) throw x; } }
  throw Err('Такую систему здесь решить не получается. Подойдут линейные системы и системы, где одну букву можно выразить через другую.');
}

/** Решить систему: две строки → { sistema, reshenie: [[x, y]…], net, beskonechno, shagi, proverka, bukvy, lineynaya }. */
export function reshitSistemu(t1, t2, sposob = 'podstanovka') {
  const bukvy = [...new Set([...zhetony(t1), ...zhetony(t2)].filter((c) => /^[a-z]$/.test(c)))].sort(); if (bukvy.length > 2) throw Error(`Неизвестных должно быть две, а здесь ${bukvy.length}: ${bukvy.join(', ')}.`);
  const b = bukvy.length === 2 ? bukvy : bukvy[0] === 'y' ? ['x', 'y'] : bukvy.length ? [bukvy[0], bukvy[0] === 'x' ? 'y' : 'z'] : ['x', 'y']; const U = [uravnenie(t1, b, 'первом'), uravnenie(t2, b, 'втором')]; if (bukvy.length < 2) throw Error('В системе должны быть две неизвестные, например x и y.');
  const sistema = U.map((u) => u.tekst); const pre = ['', '']; const P = U.map((u, i) => { const [p, k] = naCelye(u.p); const t = vid(p, b); if (!u.mn.length || st1(p) < 2) { const gde = i ? 'Во втором' : 'В первом'; if (u.usl.length) pre[i] = `${gde} уравнении умножим на знаменатель, он не равен нулю: ${t}`; else if (k > 1n) pre[i] = `Умножим ${NOM[i]} уравнение на ${k}, чтобы не было дробей: ${t}`; else if (t.replace(/ · /g, '') !== u.tekst.replace(/ · /g, '')) pre[i] = u.tekst.includes('(') ? `${gde} уравнении раскроем скобки и приведём подобные: ${t}` : `${gde} уравнении соберём буквы слева, числа справа: ${t}`; } return p; });
  const uzhe = (sh, graf) => { const r = sh.map((s) => { const i = s.startsWith('Из первого уравнения выразим') ? 0 : s.startsWith('Из второго уравнения выразим') ? 1 : -1; if (i < 0 || !s.endsWith(`: ${sistema[i]}`)) return s; pre[i] = ''; return `${i ? 'Второе' : 'Первое'} уравнение уже показывает, чему равен ${sistema[i][0]}: ${sistema[i]}`; }); if (graf) sistema.forEach((s, i) => { if (s.startsWith(`${b[1]} = `)) pre[i] = ''; }); const L = sistema.map((s) => s.match(/^([a-z]) = (.+)$/)); const j = r.findIndex((s) => s.includes('уравнение уже показывает')); if (j >= 0 && r[j + 1]?.startsWith('Подставим') && L[0] && L[1] && L[0][1] === L[1][1]) { pre.fill(''); r.splice(j, 2, `Слева в обоих уравнениях стоит ${L[0][1]}, значит, правые части равны: ${L[0][2]} = ${L[1][2]}`); } return [...pre.filter(Boolean), ...r]; }; const shagi = [];
  const gotovo = (o) => ({ sistema, bukvy: b, P, ...o });
  for (const [i, p] of P.entries()) if (chisloLi(p)) { if (p.size) return gotovo({ net: true, reshenie: [], shagi: [...pre.filter(Boolean), `${i ? 'Второе' : 'Первое'} уравнение неверно при любых ${b[0]} и ${b[1]}, решений нет.`], proverka: [] }); throw Error(`${i ? 'Второе' : 'Первое'} уравнение верно всегда, осталось одно уравнение с двумя неизвестными.`); }
  if (P.every((p) => st1(p) === 1) && !U.some((u) => u.usl.length)) {
    const [q, w] = P.map(lin); if (nol(minus(umn(q.a, w.b), umn(w.a, q.b)))) { const v = vyrodilas(P, b); return gotovo({ lineynaya: true, reshenie: [], net: v.net, beskonechno: v.beskonechno, shagi: [...pre.filter(Boolean), ...v.shagi], proverka: [] }); }
    const r = (METOD[sposob] ?? podstanovka)(P, b); const xy = [z(r.x), z(r.y)]; return gotovo({ lineynaya: true, reshenie: [[S(r.x), S(r.y)]], shagi: uzhe(r.shagi, sposob === 'graficheskiy'), proverka: P.map((p) => { const q_ = new Map(p); q_.delete(0); return `${pods(q_, xy)} = ${z(neg(konst(p)))}`; }) });
  }
  let res = []; let beskonechno; const k = U.findIndex((u) => u.mn.length > 1);
  if (k >= 0) { shagi.push(...pre.filter(Boolean), `Произведение равно нулю, когда один из множителей равен нулю: ${U[k].mn.map((m) => vid(m, b)).join(' или ')}`); U[k].mn.forEach((m, i) => { const [p] = naCelye(m); const r = nelineynaya([p, P[1 - k]], b); shagi.push(`Случай ${i + 1}: ${vid(p, b)}. ${r.shagi.slice(chisloLi(cherez1(p)) ? 1 : 0).join('; ')}`); res.push(...(r.res ?? [])); if (r.beskonechno) beskonechno = r.beskonechno; }); } else { const r = nelineynaya(P, b); shagi.push(...uzhe(r.shagi)); res = r.res ?? []; beskonechno = r.beskonechno; }
  res = res.filter((q, i) => res.findIndex((w) => sRavny(q[0], w[0]) && sRavny(q[1], w[1])) === i);
  for (const u of U) for (const d of u.usl) res = res.filter(([x, y]) => { const t = vych(d, x, y); if (nol(t.p) && nol(t.q)) { shagi.push(`Пара (${sZ(x)}; ${sZ(y)}) не подходит: знаменатель равен нулю.`); return false; } return true; });
  for (const [x, y] of res) for (const p of P) { const t = vych(p, x, y); if (!nol(t.p) || !nol(t.q)) throw Error('Ошибка счёта, сообщите нам об этой системе.'); }
  res.sort((q, w) => sN(q[0]) - sN(w[0]) || sN(q[1]) - sN(w[1])); if (!res.length && !beskonechno) shagi.push('Решений нет.');
  return gotovo({ lineynaya: false, reshenie: res, net: !res.length && !beskonechno, beskonechno, shagi, proverka: [] });
}
const cherez1 = (p) => { for (const v of [1, 0]) if (vyrazhaetsya(p, v)) return cherez(p, v).R; return mono(1, 0); };
export const otvetom = (r) => (r.net ? 'решений нет' : r.beskonechno ? `бесконечно много решений: ${r.beskonechno}` : r.reshenie.map(([x, y]) => `(${sZ(x)}; ${sZ(y)})`).join(', '));

// ---------- график
const krivaya = (p) => { const f = (k) => chislom(p.get(k) ?? O); if (vyrazhaetsya(p, 1)) { const { R } = cherez(p, 1); const a = [0, 10, 20, 30].map((m) => chislom(R.get(m) ?? O)); return { y: (x) => a[0] + a[1] * x + a[2] * x * x + a[3] * x ** 3, pryamaya: !a[2] && !a[3] }; } if (st1(p) === 1) return { x0: -f(0) / f(10) }; if ([...p.keys()].every((m) => [0, 20, 2].includes(m)) && p.has(20) && f(20) === f(2) && -f(0) / f(20) > 0) return { r: Math.sqrt(-f(0) / f(20)) }; if ([...p.keys()].every((m) => [0, 11].includes(m)) && p.has(0)) return { g: -f(0) / f(11) }; return null; };
/** Чертёж частями: сетка, оси, две линии и точки пересечения. Квадрат со стороной w, левый верхний угол (x0, y0). */
export function chertezh(P, tochki = [], { w = 100, x0 = 0, y0 = 0, R = 0, cveta = ['#1565c0', '#b30062'], linii = true, b = ['x', 'y'] } = {}) {
  const K = P.map(krivaya); if (linii && K.some((k) => !k)) return null; if (!R) { const m = Math.max(4, ...tochki.flat().map(Math.abs), ...K.filter((k) => k?.r).map((k) => k.r)); if (m > 60) return null; R = Math.ceil(m) + 1; } const shag = R > 40 ? 10 : R > 20 ? 5 : R > 10 ? 2 : 1; const s = w / 2 / R; const X = (x) => +(x0 + w / 2 + x * s).toFixed(2); const Y = (y) => +(y0 + w / 2 - y * s).toFixed(2); const out = []; const L = (d, stroke, lw) => out.push({ d, m: [0, 0, 1], fill: 'none', stroke, lw });
  let set = ''; for (let i = -Math.floor(R / shag) * shag; i <= R; i += shag) if (i) set += `M${X(i)} ${Y(R)}V${Y(-R)}M${X(-R)} ${Y(i)}H${X(R)}`; L(set, '#d5d5d5', w / 500); L(`M${X(-R)} ${Y(0)}H${X(R)}M${X(0)} ${Y(-R)}V${Y(R)}M${X(R) - w / 45} ${Y(0) - w / 90}L${X(R)} ${Y(0)}L${X(R) - w / 45} ${Y(0) + w / 90}M${X(0) - w / 90} ${Y(R) + w / 45}L${X(0)} ${Y(R)}L${X(0) + w / 90} ${Y(R) + w / 45}`, '#222', w / 280);
  const c = w / 26; for (let i = -Math.floor((R - 1) / shag) * shag; i < R; i += shag) if (i && (R <= 6 || (i / shag) % 2 === 0)) out.push({ t: String(i).replace('-', '−'), x: X(i), y: Y(0) + c * 1.1, size: c, c: '#444' }, { t: String(i).replace('-', '−'), x: X(0) - c * 0.75, y: Y(i) + c * 0.35, size: c, c: '#444' }); out.push({ t: b[0], x: X(R) - c * 0.5, y: Y(0) - c * 0.6, size: c * 1.2, c: '#222' }, { t: b[1], x: X(0) + c * 0.8, y: Y(R) + c, size: c * 1.2, c: '#222' });
  if (linii) K.forEach((k, i) => { let d = ''; if (k.x0 !== undefined) d = Math.abs(k.x0) <= R ? `M${X(k.x0)} ${Y(-R)}V${Y(R)}` : ''; else if (k.r) d = `M${X(-k.r)} ${Y(0)}A${(k.r * s).toFixed(2)} ${(k.r * s).toFixed(2)} 0 1 1 ${X(k.r)} ${Y(0)}A${(k.r * s).toFixed(2)} ${(k.r * s).toFixed(2)} 0 1 1 ${X(-k.r)} ${Y(0)}`; else { const f = k.g ? (x) => k.g / x : k.y; let vnutri = false; const n = 600; for (let j = 0; j <= n; j++) { const x = -R + (2 * R * j) / n; const y = f(x); const ok = Math.abs(y) <= R; if (ok) { d += `${vnutri ? 'L' : 'M'}${X(x)} ${Y(y)}`; } vnutri = ok; } if (k.pryamaya) { const t = d.match(/[ML][\d. -]+/g); d = t ? `${t[0]}L${t.at(-1).slice(1)}` : ''; } } if (d) L(d, cveta[i], w / 130); });
  for (const [x, y] of tochki) if (Math.abs(x) <= R && Math.abs(y) <= R) { const r = w / 70; out.push({ d: `M${X(x) - r} ${Y(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`, m: [0, 0, 1], fill: '#222', stroke: '#fff', lw: w / 400 }); } return out;
}

// ---------- тренажёр
const cs = (r, a, b) => { let k; do k = a + Math.floor(r() * (b - a + 1)); while (!k); return k; }; const ur = (a, b, c) => { const p = pl(pl(mono(1, 0, N(a)), mono(0, 1, N(b))), mono(0, 0, N(-c))); return vid(p, ['x', 'y']); }; const vTekst = (t) => t.replace(/\^\{(\d)\}/g, '^$1').replace(/\u00a0/g, '');
export function zadachaS(uroven, r = Math.random) {
  const u = Number(uroven) || 1; let e; let o; let sposob = 'podstanovka';
  if (u <= 3) { const x = cs(r, u === 1 ? 1 : -6, 9); const y = cs(r, u === 1 ? 1 : -6, 9); let a; let b; let c; let d; if (u === 1) { [a, b, c, d] = [1, 1, 1, -1]; sposob = 'slozhenie'; } else if (u === 2) { a = r() < 0.5 ? 1 : cs(r, 2, 4); b = a === 1 ? cs(r, -4, 4) : r() < 0.5 ? 1 : -1; c = cs(r, 2, 5); d = cs(r, -4, 5); } else { a = cs(r, 2, 5); b = cs(r, -5, 5); c = cs(r, 2, 6); d = cs(r, -5, 5); sposob = 'slozhenie'; } if (a * d === b * c) return zadachaS(u, r); e = [ur(a, b, a * x + b * y), ur(c, d, c * x + d * y)]; } else if (u === 4) { const a = cs(r, 1, 4); const b = cs(r, -4, 5); const c = cs(r, -8, 9); const k = cs(r, 2, 3); const t = Math.floor(r() * 3); e = [ur(a, b, c), t === 2 ? ur(a * k, b * k + 1, c * k + 1) : ur(a * k, b * k, t ? c * k : c * k + cs(r, 1, 5))]; if (t === 2 && b * k + 1 === 0) return zadachaS(u, r); } else { const x1 = cs(r, -4, 5); const x2 = cs(r, -4, 5); if (x1 === x2) return zadachaS(u, r); const k = x1 + x2; const m = -x1 * x2; const lin_ = pl(pl(mono(0, 1), mono(1, 0, N(-k))), mono(0, 0, N(-m))); e = [vid(pl(mono(2, 0), mono(0, 1, N(-1))), ['x', 'y']), vid(lin_, ['x', 'y'])]; }
  const s = reshitSistemu(vTekst(e[0]), vTekst(e[1]), sposob);
  if (u === 4) { const k = s.net ? 0 : s.beskonechno ? 'много' : 1; return { e, vopros: 'Сколько решений у системы? Ответ: 0, 1 или много', otvet: k === 'много' ? 'бесконечно много' : String(k), verno: (t) => { const q = String(t).toLowerCase().trim(); return k === 'много' ? /мног|беск|∞/.test(q) : k ? /^(1|одно|один)/.test(q) : /^(0|нет|нол|нул)/.test(q); }, shagi: s.shagi }; }
  if (u === 5) { const X = s.reshenie.map((q) => q[0].p); const bol = X.reduce((a, b) => (sravnit(a, b) > 0 ? a : b)); return { e, vopros: 'Решите систему. В ответ впишите больший x', otvet: z(bol), verno: (t) => { const c = chislo(String(t).replace(/^\s*[xх]\s*=/i, '')); return !!c && ravny(c, bol); }, shagi: [...s.shagi, `Решения: ${otvetom(s)}`] }; }
  o = s.reshenie[0].map((q) => q.p); return { e, vopros: 'Решите систему. Впишите x и y через точку с запятой', otvet: `${z(o[0])}; ${z(o[1])}`, verno: (t) => { const { chisla } = spisokChisel(String(t).replace(/[()]/g, ' ').replace(/[a-zа-я]\s*=/gi, ' ')); return chisla.length === 2 && ravny(chisla[0], o[0]) && ravny(chisla[1], o[1]); }, shagi: s.shagi };
}
/** Решение одной строкой: слова перед двоеточием убраны. */
export const kratko = (r) => { const slov = (s) => s.replace(/^Случай \d: ([^.]+)\. /, 'если $1, то ').replace(/(По теореме Виета|[Рр]аскроем скобки|[Пп]одставим|Замена)[^:=]*[^\s:]: /g, ''); const a = r.shagi.map((s) => (/^(Пара|x не равен|Если)/.test(s) ? s : slov(s.replace(/^Числа при .*вычтем.*$/, 'Вычтем').replace(/^Числа при .*сложим.*$/, 'Сложим')).replace(/^[А-ЯЁ][^:]*?[^\s:]: /, '')).replace(/ уже известно\.$/, '').replace(/\.$/, '')); return a.filter((s, i) => s !== a[i - 1] && !a[i + 1]?.startsWith(`${s}, `)).join('; ').replace(/(Вычтем|Сложим); /g, '$1: ').replace(/; Если/g, '; если').replace(/; Пара/g, '; пара').replace(/[a-z] исчезает: /g, ''); };
export { E, S, chisloLi, coef, izCoef, kf, konst, korni, krasivo, kratno, naCelye, neg, pl, razbor, sRavny, sokr, st1, um, zhetony };
