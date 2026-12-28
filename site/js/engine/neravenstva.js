// Неравенства с одной неизвестной: линейные, квадратные, дробные, двойные, с модулем и системы. Шаги решения, ответ промежутками, числовая прямая.
import { chislo, delit, minus, plus, sravnit, umn } from './schet.js';
import { N, z } from './progressii.js';
import { E, S, chisloLi, coef, izCoef, kf, konst, korni, krasivo, kratno, naCelye, neg, pl, razbor, sN, sRavny, sZ, sokr, st1, um, zap, zhetony } from './sistema-ur.js';

const OBR = { '>': '<', '<': '>', '≥': '≤', '≤': '≥' }; const strog = (o) => o === '>' || o === '<'; const bolshe = (o) => o === '>' || o === '≥';
const norm = (t) => String(t).replace(/>\s*=|=\s*>|⩾/g, '≥').replace(/<\s*=|=\s*<|⩽/g, '≤').replace(/[−–—]/g, '-'); const nol = (x) => x[0] === 0n; const modul = (x) => [x[0] < 0n ? -x[0] : x[0], x[1]];
const Er = (t) => Error(t);

// ---------- множества: список промежутков { a, b, az, bz }, a или b = null – бесконечность, az и bz – конец входит
/** Точки T [{ x, vkl }] и промежутки между ними I [да/нет] → множество. */
export function sobrat(T, I) {
  const out = []; let c = null; const konec = () => { if (c) out.push(c); c = null; };
  for (let i = 0; i <= T.length; i++) { if (I[i]) { c ??= { a: i ? T[i - 1].x : null, az: false }; c.b = T[i]?.x ?? null; c.bz = false; } else konec(); if (i < T.length) { if (T[i].vkl) { if (c) { c.b = T[i].x; c.bz = true; } else c = { a: T[i].x, az: true, b: T[i].x, bz: true }; } else konec(); } } konec(); return out;
}
const konci = (...M) => { const o = []; for (const m of M.flat()) for (const x of [m.a, m.b]) if (x && !o.some((y) => sRavny(x, y))) o.push(x); return o.sort((p, q) => sN(p) - sN(q)); };
const vTochke = (M, x) => M.some((m) => { const l = m.a && sRavny(m.a, x); const p = m.b && sRavny(m.b, x); if (l || p) return (l && m.az) || (p && m.bz) || (l && p && m.az); return (!m.a || sN(m.a) < sN(x)) && (!m.b || sN(m.b) > sN(x)); });
const seredina = (X, i) => (X.length ? (i ? (i === X.length ? sN(X[i - 1]) + 1 : (sN(X[i - 1]) + sN(X[i])) / 2) : sN(X[0]) - 1) : 0); const vChisle = (M, v) => M.some((m) => (!m.a || sN(m.a) < v) && (!m.b || sN(m.b) > v));
const slit = (A, B, f) => { const X = konci(A, B); return sobrat(X.map((x) => ({ x, vkl: f(vTochke(A, x), vTochke(B, x)) })), Array.from({ length: X.length + 1 }, (_, i) => { const v = seredina(X, i); return f(vChisle(A, v), vChisle(B, v)); })); };
export const peresech = (A, B) => slit(A, B, (p, q) => p && q); export const obyedinit = (A, B) => slit(A, B, (p, q) => p || q);
export const ravnyMn = (A, B) => zapis(A) === zapis(B);
const odnaTochka = (m) => m.a && m.b && sRavny(m.a, m.b);
/** Ответ промежутками: (−∞; 2) ∪ [3; +∞). */
export const zapis = (M) => (M.length ? M.map((m) => (odnaTochka(m) ? `{${sZ(m.a)}}` : `${m.az ? '[' : '('}${m.a ? sZ(m.a) : '−∞'}; ${m.b ? sZ(m.b) : '+∞'}${m.bz ? ']' : ')'}`)).join(' ∪ ') : 'решений нет');
/** Ответ неравенством: x < 2 или x ≥ 3. */
export const slovami = (M, x = 'x') => (!M.length ? 'решений нет' : M.length === 1 && !M[0].a && !M[0].b ? `${x} – любое число` : M.map((m) => (odnaTochka(m) ? `${x} = ${sZ(m.a)}` : m.a && m.b ? `${sZ(m.a)} ${m.az ? '≤' : '<'} ${x} ${m.bz ? '≤' : '<'} ${sZ(m.b)}` : m.a ? `${x} ${m.az ? '≥' : '>'} ${sZ(m.a)}` : `${x} ${m.bz ? '≤' : '<'} ${sZ(m.b)}`)).join(' или '));
const luch = (op, x) => { const v = !strog(op); return bolshe(op) ? [{ a: x, az: v, b: null, bz: false }] : [{ a: null, az: false, b: x, bz: v }]; }; const VSE = [{ a: null, b: null, az: false, bz: false }];

// ---------- многочлены от одной буквы
const vF = (p) => { const a = coef(p, 0).map((c) => Number(c[0]) / Number(c[1])); return (x) => a.reduceRight((s, c) => s * x + c, 0); };
const starshiy = (p) => coef(p, 0).at(-1);
const razdelit = (p, q) => { let a = coef(p, 0); const b = coef(q, 0); const c = []; while (a.length >= b.length && a.length) { const k = delit(a.at(-1), b.at(-1)); const s = a.length - b.length; c[s] = k; a = a.map((v, i) => (i >= s ? minus(v, umn(k, b[i - s])) : v)); a.pop(); while (a.length && nol(a.at(-1))) a.pop(); } for (let i = 0; i < c.length; i++) c[i] ??= N(0); return [izCoef(c, 0), izCoef(a, 0)]; };
const nodMn = (p, q) => { while (q.size) [p, q] = [q, razdelit(p, q)[1]]; return kratno(p, delit(E, starshiy(p))); };
const nayti = (p, b) => { try { return korni(p, 0, b); } catch { throw Er('Корни этого выражения не записать просто. Здесь решаются неравенства, где корни находятся через дискриминант или подбором.'); } };
const spis = (X, x) => X.map((q) => `${x} = ${sZ(q)}`).join(', ');
const kakie = (op, r = 'равно') => ({ '>': 'больше нуля', '<': 'меньше нуля', '≥': `больше нуля или ${r} нулю`, '≤': `меньше нуля или ${r} нулю` })[op];
const vydelit = (T, f, op) => { const X = T.map((t) => t.x); const zn = Array.from({ length: X.length + 1 }, (_, i) => (f(seredina(X, i)) > 0 ? '+' : '−')); return { znaki: zn, I: zn.map((q) => (q === '+') === bolshe(op)) }; };
const itogZn = (sh, T, zn, op, b) => { sh.push(`Отметим точки на прямой и найдём знаки. Слева направо: ${zn.join(', ')}.`); const ch = T.filter((_, i) => zn[i] === zn[i + 1]); if (ch.length) sh.push(`В точке ${spis(ch.map((t) => t.x), b[0])} знак не меняется: множитель стоит в чётной степени.`); };

function lineynoe(L, op, R, tekst, b) {
  const sh = []; const x = b[0]; const [, k] = naCelye(pl(L, R.size ? new Map([...R].map(([m, c]) => [m + 100, c])) : R)); const dr = tekst.includes('/'); const st2 = st1(L) > 1;
  if (dr && k > 1n) { L = kratno(L, [k, 1n]); R = kratno(R, [k, 1n]); } const t = () => `${zap(L, b)} ${op} ${zap(R, b)}`; if (dr && k > 1n) sh.push(`Умножим обе части на ${k}: ${t()}`); else if (tekst.includes('(')) sh.push(`Раскроем скобки: ${t()}`); else if ((L.size || 1) + (R.size || 1) < (tekst.match(/ [+−] /g)?.length ?? 0) + 2) sh.push(`Приведём подобные: ${t()}`);
  if (st2) { L = new Map([...L].filter(([m]) => m <= 10)); R = new Map([...R].filter(([m]) => m <= 10)); sh.push(`Старшие слагаемые слева и справа одинаковы, они уничтожаются: ${t()}`); }
  if (!L.has(10)) { [L, R] = [R, L]; op = OBR[op]; sh.push(`Поменяем части местами, знак повернётся: ${t()}`); }
  const a = minus(L.get(10) ?? N(0), R.get(10) ?? N(0)); const c = minus(konst(R), konst(L)); const ax = sravnit(a, N(-1)) === 0 ? `−${x}` : kf(a, x); const t2 = `${ax} ${op} ${z(c)}`; if (R.has(10) || L.has(0)) sh.push(`Перенесём ${R.has(10) ? `${x} влево${L.has(0) ? ', числа вправо, меняя знаки' : ', меняя знак'}` : 'число вправо, меняя знак'}: ${t2}`);
  const v = delit(c, a); if (a[0] < 0n) { op = OBR[op]; sh.push(sravnit(a, N(-1)) === 0 ? `Умножим обе части на −1, знак неравенства меняется: ${x} ${op} ${z(v)}` : `Разделим обе части на ${z(a)}. Число отрицательное, поэтому знак меняется: ${x} ${op} ${z(v)}`); } else if (sravnit(a, E) !== 0) sh.push(`Разделим обе части на ${z(a)}: ${x} ${op} ${z(v)}`);
  if (!sh.length) sh.push(`Неравенство уже решено: ${x} ${op} ${z(v)}`); return { shagi: sh, mnozh: luch(op, S(v)) };
}
function mnogochlen(l, r, P, op, tekst, b) {
  const sh = []; const x = b[0]; const fakt = !r.n.size && l.mn.length > 1 && l.mn.filter((m) => !chisloLi(m)).length > 1; let p = sokr(naCelye(P)[0]); let X;
  if (!fakt) { const t = `${zap(p, b)} ${op} 0`; if (t !== tekst) sh.push(`${r.n.size ? 'Перенесём всё влево' : 'Приведём к обычному виду'}: ${t}`); if (starshiy(p)[0] < 0n) { p = kratno(p, N(-1)); op = OBR[op]; sh.push(`Умножим на −1, знак неравенства меняется: ${zap(p, b)} ${op} 0`); }
    const k = nayti(p, b); X = k.korni; const ur = `${zap(p, b)} = 0`; const s = k.shagi[0] === ur ? k.shagi.slice(1) : k.shagi; sh.push(`Решим уравнение ${ur}${s.length ? `. ${s.join('; ')}` : ''}`); } else { X = []; for (const m of l.mn) if (!chisloLi(m)) for (const q of nayti(m, b).korni) if (!X.some((y) => sRavny(y, q))) X.push(q); X.sort((s, t) => sN(s) - sN(t)); sh.push(X.length ? `Приравняем каждый множитель к нулю: ${spis(X, x)}` : 'Ни один множитель не обращается в ноль.'); }
  const T = X.map((q) => ({ x: q, vkl: !strog(op) })); const { znaki, I } = vydelit(T, vF(p), op); const M = sobrat(T, I);
  if (!fakt && st1(p) === 2) sh.push(!X.length ? 'Ветви параболы направлены вверх, ось она не пересекает: выражение всегда больше нуля.' : X.length === 1 ? `Парабола ветвями вверх касается оси в точке ${spis(X, x)}: там ноль, в остальных точках выражение больше нуля.` : 'Ветви параболы направлены вверх: между корнями выражение меньше нуля, снаружи больше.'); else if (X.length) itogZn(sh, T, znaki, op, b); else sh.push(`Знак всюду один: ${znaki[0]}.`);
  sh.push(`Нужны ${x}, при которых выражение ${kakie(op)}: ${zapis(M)}`); return { shagi: sh, mnozh: M, T, znaki };
}
function drobnoe(l, r, op, tekst, b) {
  const sh = []; const x = b[0]; let n = l.n; let d = l.d; const est = r.n.size || !chisloLi(r.d); if (est) { const g = nodMn(l.d, r.d); const A = razdelit(r.d, g)[0]; const B = razdelit(l.d, g)[0]; d = um(l.d, A); n = pl(um(l.n, A), um(r.n, B), N(-1)); } const zn = (q) => { const [c, k] = naCelye(q); return [c, k]; }; const [n1, k1] = zn(n); const [d1, k2] = zn(d); const m = delit([k2, 1n], [k1, 1n]); n = m[0] === 1n && m[1] === 1n ? n1 : kratno(n1, [m[0], 1n]); d = kratno(d1, [m[1], 1n]);
  const skob = (p) => (p.size > 1 ? `(${zap(p, b)})` : zap(p, b)); if (est) sh.push(`Перенесём всё влево и приведём к общему знаменателю: ${n.size ? `${skob(n)}/${skob(d)}` : '0'} ${op} 0`); if (est && n.size && (starshiy(n)[0] < 0n) !== (starshiy(d)[0] < 0n)) { if (starshiy(n)[0] < 0n) n = kratno(n, N(-1)); else d = kratno(d, N(-1)); op = OBR[op]; sh.push(`Умножим на −1, знак неравенства меняется: ${skob(n)}/${skob(d)} ${op} 0`); }
  const D = nayti(d, b).korni; sh.push(D.length ? `Знаменатель не может быть нулём: ${D.map((q) => `${x} ≠ ${sZ(q)}`).join(', ')}. ${D.length > 1 ? 'Эти точки выколоты' : 'Эта точка выколота'}.` : 'Знаменатель нулю не равен ни при каких значениях.');
  let X = []; if (!n.size) sh.push('Дробь равна нулю при всех допустимых значениях.'); else if (chisloLi(n)) sh.push('Числитель – число, нулю он не равен.'); else { const ff = !est && l.mn.length > 1 ? l.mn.filter((q) => !chisloLi(q)) : []; const mn = ff.length > 1 && ff.every((q) => { try { return razdelit(n, q)[1].size === 0; } catch { return false; } }) ? ff : [n]; for (const q of mn) for (const y of nayti(q, b).korni) if (!X.some((w) => sRavny(w, y))) X.push(y); X.sort((s, t) => sN(s) - sN(t)); sh.push(X.length ? `Числитель равен нулю: ${spis(X, x)}` : 'Числитель нулю не равен.'); }
  const T = X.filter((q) => !D.some((y) => sRavny(y, q))).map((q) => ({ x: q, vkl: !strog(op) })).concat(D.map((q) => ({ x: q, vkl: false }))).sort((s, t) => sN(s.x) - sN(t.x)); if (!n.size) { const M = sobrat(T, Array(T.length + 1).fill(!strog(op))); return { shagi: sh, mnozh: M, T }; }
  const fn = vF(n); const fd = vF(d); const { znaki, I } = vydelit(T, (v) => fn(v) * fd(v), op); const M = sobrat(T, I); if (T.length) itogZn(sh, T, znaki, op, b); else sh.push(`Знак дроби всюду один: ${znaki[0]}.`); sh.push(`Нужны ${x}, при которых дробь ${kakie(op, 'равна')}: ${zapis(M)}`); return { shagi: sh, mnozh: M, T, znaki };
}
const storona = (t, b) => { const zh = zhetony(t); if (!zh.length) throw Er('С одной стороны от знака неравенства пусто.'); const r = razbor(zh, b); if (!r.d.size) throw Er('Делить на ноль нельзя.'); return { ...r, t: krasivo(zh) }; }; const chistyy = (q) => kratno(q.n, delit(E, konst(q.d)));
function odno(lt, op, rt, b) {
  const l = storona(lt, b); const r = storona(rt, b); const tekst = `${l.t} ${op} ${r.t}`; let o; if (chisloLi(l.n) && chisloLi(l.d) && !(chisloLi(r.d) && st1(r.n) < 2)) { const q = odno(rt, OBR[op], lt, b); return { ...q, tekst, shagi: [`Поменяем части местами, знак повернётся: ${q.tekst}`, ...q.shagi] }; }
  if (chisloLi(l.d) && chisloLi(r.d)) { const L = chistyy(l); const R = chistyy(r); const P = pl(L, R, N(-1)); if (st1(P) > 4) throw Er('Степень слишком большая. Здесь решаются неравенства до четвёртой степени.');
    if (chisloLi(P)) { const c = konst(P); const da = nol(c) ? !strog(op) : (c[0] > 0n) === bolshe(op); o = { shagi: [`После переноса ${b[0]} исчезает: ${z(c)} ${op} 0. Это ${da ? 'верно, подходит любое число' : 'неверно, решений нет'}.`], mnozh: da ? VSE : [] }; } else o = st1(P) === 1 ? lineynoe(L, op, R, tekst, b) : mnogochlen(l, r, P, op, tekst, b); } else o = drobnoe(l, r, op, tekst, b); return { ...o, tekst };
}
/** a < f < c */
function dvoynoe(at, o1, ft, o2, ct, b) {
  const [A, F, C] = [at, ft, ct].map((t) => storona(t, b)); const tekst = `${A.t} ${o1} ${F.t} ${o2} ${C.t}`; const prost = [A, F, C].every((q) => chisloLi(q.d));
  if (prost && chisloLi(A.n) && chisloLi(C.n) && st1(F.n) === 1 && bolshe(o1) === bolshe(o2)) {
    let a = konst(chistyy(A)); let c = konst(chistyy(C)); let f = chistyy(F); const sh = []; const x = b[0]; const t = () => `${z(a)} ${o1} ${zap(f, b)} ${o2} ${z(c)}`; const [, k] = naCelye(f); if (k > 1n && F.t.includes('/')) { a = umn(a, [k, 1n]); c = umn(c, [k, 1n]); f = kratno(f, [k, 1n]); sh.push(`Умножим все части на ${k}: ${t()}`); } else if (F.t.includes('(')) sh.push(`Раскроем скобки: ${t()}`);
    const s = konst(f); if (!nol(s)) { a = minus(a, s); c = minus(c, s); f = new Map([...f].filter(([m]) => m)); sh.push(`${s[0] > 0n ? `Вычтем ${z(s)} из всех частей` : `Прибавим ${z(modul(s))} ко всем частям`}: ${t()}`); } const q = f.get(10); if (sravnit(q, E) !== 0) { a = delit(a, q); c = delit(c, q); f = izCoef([N(0), E], 0); if (q[0] < 0n) { o1 = OBR[o1]; o2 = OBR[o2]; sh.push(`Разделим все части на ${z(q)}, оба знака меняются: ${t()}`); } else sh.push(`Разделим все части на ${z(q)}: ${t()}`); }
    const M = peresech(luch(OBR[o1], S(a)), luch(o2, S(c))); if (bolshe(o1) && M.length) sh.push(`Запишем от меньшего к большему: ${slovami(M, x)}`); if (!M.length) sh.push('Такого быть не может: решений нет.'); return { tekst, shagi: sh.length ? sh : [`Неравенство уже решено: ${t()}`], mnozh: M };
  }
  const p = odno(at, o1, ft, b); const q = odno(ft, o2, ct, b); const M = peresech(p.mnozh, q.mnozh); return { tekst, shagi: [`Двойное неравенство – это система: ${p.tekst} и ${q.tekst}`, `Первое. ${p.shagi.map((s) => s.replace(/\.$/, '')).join('; ')}`, `Второе. ${q.shagi.map((s) => s.replace(/\.$/, '')).join('; ')}`, `Общая часть: ${zapis(M)}`], mnozh: M, ryady: [p.mnozh, q.mnozh] };
}
function sModulem(ft, op, ct, b) {
  const F = storona(ft, b); const C = storona(ct, b); const tekst = `|${F.t}| ${op} ${C.t}`; if (!chisloLi(C.n) || !chisloLi(C.d)) throw Er('Неравенства с модулем решаются здесь, если справа стоит число: |2x − 1| < 5.'); const c = konst(chistyy(C)); const m = z(c); const sh = [];
  if (c[0] < 0n || (nol(c) && op === '<')) { const da = bolshe(op); return { tekst, shagi: [da ? `Модуль не бывает отрицательным, поэтому он всегда больше ${m}. Подходит любое число.` : `Модуль не бывает отрицательным, меньше ${nol(c) ? 'нуля' : m} он быть не может. Решений нет.`], mnozh: da ? VSE : [] }; }
  if (!bolshe(op)) { const o = dvoynoe(z(neg(c)).replace(/\u00a0/g, ''), op, ft, op, ct, b); return { ...o, tekst, shagi: [`Модуль ${op === '<' ? 'меньше' : 'не больше'} ${m}, значит, само выражение лежит от ${z(neg(c))} до ${m}: ${o.tekst}`, ...o.shagi] }; }
  const p = odno(ft, OBR[op], z(neg(c)).replace(/\u00a0/g, ''), b); const q = odno(ft, op, ct, b); const M = obyedinit(p.mnozh, q.mnozh); sh.push(`Модуль ${op === '>' ? 'больше' : 'не меньше'} ${m}, поэтому возможны два случая: ${p.tekst} или ${q.tekst}`, `Первый случай. ${p.shagi.map((s) => s.replace(/\.$/, '')).join('; ')}`, `Второй случай. ${q.shagi.map((s) => s.replace(/\.$/, '')).join('; ')}`, `Объединим: ${zapis(M)}`); return { tekst, shagi: sh, mnozh: M };
}
function stroka(t0, b) {
  const t = norm(t0).trim(); const ch = t.split(/([><≥≤])/); if (ch.length === 1) throw Er(/=/.test(t) ? 'Это уравнение. Для неравенства нужен знак >, <, ≥ или ≤.' : 'Не вижу знака неравенства. Пишите >, <, >= или <=.'); if (t.includes('=')) throw Er('Лишний знак «=».');
  const q = ch.map((s) => s.trim()); if (t.includes('|')) { const l = q[0].match(/^\|([^|]+)\|$/); const r = q[2]?.match(/^\|([^|]+)\|$/); if (ch.length === 3 && l) return sModulem(l[1], q[1], q[2], b); if (ch.length === 3 && r) return sModulem(r[1], OBR[q[1]], q[0], b); throw Er('С модулем решаются неравенства вида |2x − 1| < 5.'); }
  if (ch.length === 3) return odno(q[0], q[1], q[2], b); if (ch.length === 5) return dvoynoe(...q, b); throw Er('Слишком много знаков неравенства в одной строке.');
}
/** Решить неравенство или систему из двух: { tekst: [], chasti: [{ zag, shagi }], mnozh, x, risunok }. */
export function reshitNer(t1, t2 = '') {
  const S_ = `${t1}\n${t2}`.replace(/[{}]/g, ' ').split(/\n|;| и /).map((q) => q.trim()).filter(Boolean); if (!S_.length) throw Er('Впишите неравенство, например 3x − 5 > 7.'); if (/sin|cos|tg|log|ln|lg|√|корень/i.test(S_.join())) throw Er('Неравенства с корнями, логарифмами и синусами здесь не решаются. Подойдут линейные, квадратные, дробные и с модулем.'); if (S_.length > 3) throw Er('В системе здесь может быть до трёх неравенств.');
  const bukvy = [...new Set(S_.flatMap((q) => zhetony(norm(q).replace(/[><≥≤|]/g, ' + '))).filter((c) => /^[a-z]$/.test(c)))]; if (bukvy.length > 1) throw Er(`Неизвестная должна быть одна, а здесь ${bukvy.length}: ${bukvy.join(', ')}.`); if (!bukvy.length) throw Er('Нет неизвестной. Впишите неравенство с буквой, например 3x − 5 > 7.'); const b = [bukvy[0], ''];
  const R = S_.map((q) => stroka(q, b)); const x = b[0]; if (R.length === 1) { const r = R[0]; return { x, tekst: [r.tekst], chasti: [{ zag: '', shagi: r.shagi }], mnozh: r.mnozh, risunok: { T: r.T, znaki: r.znaki, ryady: r.ryady, mnozh: r.mnozh } }; }
  const M = R.slice(1).reduce((a, r) => peresech(a, r.mnozh), R[0].mnozh); return { x, tekst: R.map((r) => r.tekst), chasti: [...R.map((r, i) => ({ zag: `${['Первое', 'Второе', 'Третье'][i]} неравенство: ${r.tekst}`, shagi: [...r.shagi, ...(r.shagi.at(-1).endsWith(zapis(r.mnozh)) ? [] : [`Решение: ${zapis(r.mnozh)}`])] })), { zag: 'Общее решение', shagi: [M.length ? `Отметим оба решения на одной прямой. Общая часть: ${zapis(M)}` : 'Общих точек нет, поэтому система решений не имеет.'] }], mnozh: M, risunok: { ryady: R.map((r) => r.mnozh), mnozh: M } };
}
/** Решение одной строкой – для листов ответов. */
export const kratkoN = (r) => r.chasti.map((c) => c.shagi.flatMap((s) => (/^(Первый|Второй) случай\. |^(Первое|Второе)\. /.test(s) ? s.replace(/^[^.]*\. /, '').split(/; (?=[А-Я])/) : [s])).map((s) => s.replace(/^(Модуль меньше|Модуль не|Модуль больше|Объединим|Разделим|Умножим|Перенесём|Раскроем|Вычтем|Прибавим|Приведём|Поменяем|Запишем|Общая|Решение|Неравенство)[^:]*: /, '').replace(/^Отметим оба[^:]*: /, 'общая часть: ').replace(/^Решим уравнение ([^.]*)\. (По теореме[^:]*: )?/, '$1; ').replace(/^Решим уравнение /, '').replace(/^Знаменатель не может быть нулём: /, '').replace(/^Числитель равен нулю: /, 'нули: ').replace(/^Отметим точки.*направо: (.*)\.$/, 'знаки: $1').replace(/^Нужны.*$/, '').replace(/^В точке/, 'в точке').replace(/^Числитель – число.*$/, 'числитель нулю не равен').replace(/ (Эти точки выколоты|Эта точка выколота)\.$/, '').replace(/^Ветви параболы.*снаружи больше\.$/, '').replace(/^Приравняем[^:]*: /, 'нули: ').replace(/\.$/, '')).filter(Boolean)).flat().join('; ');

// ---------- числовая прямая
/** Части чертежа. Ширина w, левый верхний угол (x0, y0); высота – risVys(). */
export const risVys = (o) => (o.ryady ? 13 + o.ryady.length * 5 : o.znaki ? 24 : 17);
export function pryamaya(o, { w = 100, x0 = 0, y0 = 0, x = 'x', pusto = false, c = '#b30062' } = {}) {
  const k = w / 100; const X = o.T ? o.T.map((t) => t.x) : konci(...(o.ryady ?? []), o.mnozh); const H = risVys(o); const os = y0 + (H - 8) * k; const px = X.map((_, i) => x0 + (w * (i + 1)) / (X.length + 1)); const P = (v) => (v ? px[X.findIndex((q) => sRavny(q, v))] : null); const L = (d, stroke, lw, fill = 'none') => ({ d, m: [0, 0, 1], fill, stroke, lw: lw * k }); const f = (n) => +n.toFixed(2); const out = []; const kray = [x0 + 1.5 * k, x0 + w - 5 * k];
  if (!pusto) for (const m of o.mnozh) { const a = P(m.a) ?? kray[0]; const b = P(m.b) ?? kray[1]; if (b > a) out.push({ d: `M${f(a)} ${f(os - 4 * k)}H${f(b)}V${f(os)}H${f(a)}Z`, m: [0, 0, 1], fill: '#ffe27a' }); }
  if (!pusto && o.ryady) o.ryady.forEach((M, i) => { const h = os - (6 + i * 5) * k; const cv = ['#1565c0', '#b30062', '#2e7d32'][i]; for (const m of M) { const a = P(m.a) ?? kray[0]; const b = P(m.b) ?? kray[1]; out.push(L(`${m.a ? `M${f(a)} ${f(os)}V${f(h)}` : `M${f(a)} ${f(h)}`}H${f(b)}${m.b ? `V${f(os)}` : ''}`, cv, 0.7)); } });
  if (!pusto && o.znaki) for (let i = 0; i <= X.length; i++) { const a = i ? px[i - 1] : x0 + 2 * k; const b = i < X.length ? px[i] : x0 + w - 7 * k; const sr = (a + b) / 2; if (X.length) out.push(L(i && i < X.length ? `M${f(a)} ${f(os)}Q${f(sr)} ${f(os - 17 * k)} ${f(b)} ${f(os)}` : i ? `M${f(a)} ${f(os)}Q${f(a + (b - a) * 0.45)} ${f(os - 10 * k)} ${f(b)} ${f(os - 9 * k)}` : `M${f(a)} ${f(os - 9 * k)}Q${f(b - (b - a) * 0.45)} ${f(os - 10 * k)} ${f(b)} ${f(os)}`, '#777', 0.4)); out.push({ t: o.znaki[i], x: sr, y: os - 10.8 * k, size: 6 * k, c: o.znaki[i] === '+' ? '#1565c0' : '#b30062' }); }
  out.push(L(`M${f(x0)} ${f(os)}H${f(x0 + w - 1)}M${f(x0 + w - 3.4 * k)} ${f(os - 1.5 * k)}L${f(x0 + w - k)} ${f(os)}L${f(x0 + w - 3.4 * k)} ${f(os + 1.5 * k)}`, '#222', 0.5), { t: x, x: x0 + w - 2.4 * k, y: os + 5.4 * k, size: 4.6 * k, c: '#222' });
  if (!pusto) { for (const m of o.mnozh) { const a = P(m.a) ?? kray[0]; const b = P(m.b) ?? kray[1]; if (b > a) out.push(L(`M${f(a)} ${f(os)}H${f(b)}`, c, 1)); } X.forEach((v, i) => { const vkl = o.T ? o.T[i].vkl : o.ryady ? (o.ryady.every((M) => !M.some((m) => (m.a && sRavny(m.a, v) && !m.az) || (m.b && sRavny(m.b, v) && !m.bz)))) : vTochke(o.mnozh, v); const r = 1.35 * k; const t = sZ(v); out.push(L(`M${f(px[i] - r)} ${f(os)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0Z`, '#222', 0.5, vkl ? '#222' : '#fff'), { t, x: px[i], y: os + 6.6 * k, size: Math.min(5, 28 / Math.max(4, t.length)) * k, c: '#222' }); }); } return out;
}

// ---------- ответ ученика
/** «x > 3», «-1 < x <= 4», «(−∞; 2) U [3; +∞)», «нет» → множество или null. */
export function otvetUchenika(s0) {
  const s = norm(s0).toLowerCase().replace(/х/g, 'x').replace(/\s+/g, ' ').trim(); if (/^(нет|реш\S* нет|∅|пусто|0 решений)/.test(s)) return []; if (/^(любое|все|x ?[-–] ?любое|r$)/.test(s)) return VSE; const besk = /∞|беск[а-я]*|inf|oo|оо/g; const ch = (t) => { const c = chislo(t.trim()); return c ? S(c) : null; };
  if (/[([\]{]/.test(s) && /;/.test(s) || /^\{/.test(s)) { let M = []; const kuski = s.replace(/^x ?(∈|принадлежит|e|є) ?/, '').match(/\{[^}]*\}|[([][^()[\]]*[)\]]/g); if (!kuski) return null; for (const q of kuski) { if (q[0] === '{') { const c = ch(q.slice(1, -1)); if (!c) return null; M = obyedinit(M, [{ a: c, b: c, az: true, bz: true }]); continue; } const p = q.slice(1, -1).split(';'); if (p.length !== 2) return null; const [a, b] = p.map((t) => (t.search(besk) >= 0 || !t.trim() ? null : ch(t) ?? undefined)); if (a === undefined || b === undefined) return null; if (a && b && sN(a) > sN(b)) return null; M = obyedinit(M, [{ a, b, az: !!a && q[0] === '[', bz: !!b && q.at(-1) === ']' }]); } return M; }
  try { return s.split(/ или |,? ?u ?|∪| or /).filter((t) => t.trim()).map((t) => { const e = t.trim().match(/^x ?= ?(.+)$/); if (e) { const c = ch(e[1]); if (!c) throw 0; return [{ a: c, b: c, az: true, bz: true }]; } return reshitNer(t.replace(/;/g, '\n')).mnozh; }).reduce((a, b) => obyedinit(a, b)); } catch { return null; }
}

// ---------- тренажёр
const cs = (r, a, b) => { let k; do k = a + Math.floor(r() * (b - a + 1)); while (!k); return k; }; const zn = (n) => (n < 0 ? `- ${-n}` : `+ ${n}`); const ZZ = ['>', '<', '≥', '≤']; const kx = (k) => (k === 1 ? 'x' : k === -1 ? '-x' : `${k}x`); const sk = (a) => (a > 0 ? `(x - ${a})` : `(x + ${-a})`);
export function zadachaN(uroven, r = Math.random) {
  const u = Number(uroven) || 1; const op = ZZ[Math.floor(r() * 4)]; let t; let t2 = ''; const v = cs(r, -9, 9);
  if (u === 1) { const a = cs(r, 2, 7); const b = cs(r, -9, 9); t = `${kx(a)} ${zn(b)} ${op} ${a * v + b}`; } else if (u === 2) { const a = cs(r, -4, 5); const c = a + cs(r, 2, 6) * (r() < 0.7 ? 1 : -1); if (!c) return zadachaN(u, r); const k = cs(r, 2, 4); t = r() < 0.5 ? `${kx(a)} ${zn(cs(r, -9, 9))} ${op} ` : `${k}(x ${zn(cs(r, -5, 5))}) ${op} `; const P = t.includes('(') ? k : a; const q = t.includes('(') ? k * Number(t.match(/x ([+-] \d+)/)[1].replace(' ', '')) : Number(t.match(/([+-] \d+) [><≥≤]/)[1].replace(' ', '')); const c2 = P === c ? c + 3 : c; const d = (P - c2) * v + q; if (!c2 || !d) return zadachaN(u, r); t += `${kx(c2)} ${zn(d)}`; } else if (u === 3) { const a = cs(r, -7, 6); const b = cs(r, -7, 8); const s = -(a + b); const p = a * b; t = r() < 0.2 ? `x^2 ${zn(-(a * a))} ${op} 0` : `x^2 ${s ? `${s < 0 ? '-' : '+'} ${Math.abs(s) === 1 ? '' : Math.abs(s)}x ` : ''}${zn(p)} ${op} 0`; } else if (u === 4) { const a = cs(r, -6, 6); const b = cs(r, -6, 6); const c = cs(r, -6, 6); if (a === b || b === c || a === c) return zadachaN(u, r); t = [`${sk(a)}/${sk(b)} ${op} 0`, `${sk(a)}${sk(b)}${sk(c)} ${op} 0`, `${sk(a)}${sk(b)}/${sk(c)} ${op} 0`][Math.floor(r() * 3)]; } else { const g = (o) => { const a = cs(r, 2, 5); const q = cs(r, -7, 8); const b = cs(r, -9, 9); return `${kx(a)} ${zn(b)} ${o} ${a * q + b}`; }; t = g(op); t2 = g(ZZ[Math.floor(r() * 4)]); }
  const s = reshitNer(t, t2); if (u !== 5 && !s.mnozh.length) return zadachaN(u, r); return { t: s.tekst, vopros: s.tekst.length > 1 ? 'Решите систему неравенств' : 'Решите неравенство', otvet: zapis(s.mnozh), slova: slovami(s.mnozh, s.x), verno: (q) => { const m = otvetUchenika(q); return !!m && ravnyMn(m, s.mnozh); }, r: s };
}
void plus;
