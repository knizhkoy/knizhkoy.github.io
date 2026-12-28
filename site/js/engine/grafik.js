// Построитель графиков: разбор формулы, кривая без лишних соединений, чертёж, свойства функции, тренажёр.
// razobrat(строка) → { zapis, f: [функции – ветви], p, q (многочлены дроби p/q или null), x (вертикальная прямая), krug, trig }.

class Vvod extends Error {}
const net = (t) => { throw new Vvod(t); };
const nod = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };

/* ---------- Точные дроби и многочлены (массив коэффициентов от свободного члена) ---------- */
class Mnogo extends Error {}
export const D = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = nod(n, d); n = n / g || 0; d /= g; if (Math.abs(n) > 1e12 || d > 1e12 || !d) throw new Mnogo(); return [n, d]; };
const sl = (a, b) => D(a[0] * b[1] + b[0] * a[1], a[1] * b[1]); const um = (a, b) => D(a[0] * b[0], a[1] * b[1]); const minus = (a) => [-a[0] || 0, a[1]]; const del = (a, b) => D(a[0] * b[1], a[1] * b[0]);
const ch = (a) => a[0] / a[1]; const nul = (a) => !a[0];
const trim = (p) => { while (p.length > 1 && nul(p.at(-1))) p.pop(); return p; };
const pSl = (a, b) => trim(Array.from({ length: Math.max(a.length, b.length) }, (_, i) => sl(a[i] ?? [0, 1], b[i] ?? [0, 1])));
const pUm = (a, b) => { const r = Array.from({ length: a.length + b.length - 1 }, () => [0, 1]); a.forEach((x, i) => b.forEach((y, j) => { r[i + j] = sl(r[i + j], um(x, y)); })); return trim(r); };
const pNul = (p) => p.length === 1 && nul(p[0]);
const pX = (p, x) => p.reduceRight((s, c) => s * x + ch(c), 0);
/** Деление на (x − r), r – точная дробь: частное или null. */
const pDel = (p, r) => { const out = []; let s = [0, 1]; for (let i = p.length - 1; i >= 0; i--) { s = sl(um(s, r), p[i]); out.unshift(s); } return nul(out[0]) ? trim(out.slice(1)) : null; };

/* ---------- Числа на экран ---------- */
const des = (d) => { while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d === 1; };
export const drob = (a) => { const [n, d] = a; const z = n < 0 ? '−' : ''; const m = Math.abs(n); return d === 1 ? `${z}${m}` : des(d) && d <= 1000 ? `${z}${String(+(m / d).toFixed(6)).replace('.', ',')}` : `${z}${m}/${d}`; };
const kDrobi = (v, max = 60) => { for (let d = 1; d <= max; d++) { const n = Math.round(v * d); if (Math.abs(v * d - n) < 1e-7 * d) return D(n, d); } return null; };
/** Число: точно, если это дробь с небольшим знаменателем или доля π; иначе ≈ до сотых. */
export function chislo(v, trig = false) {
  if (Math.abs(v) < 1e-9) return '0'; if (trig) { const k = kDrobi(v / Math.PI, 12); if (k) { const [n, d] = k; return `${n < 0 ? '−' : ''}${Math.abs(n) === 1 ? '' : Math.abs(n)}π${d === 1 ? '' : `/${d}`}`; } }
  const k = kDrobi(v); return k ? drob(k) : `≈ ${v.toFixed(2).replace('-', '−').replace('.', ',')}`;
}
export const tochka = (x, y, trig) => { const s = `(${chislo(x, trig)}; ${chislo(y)})`; return s.includes('≈') ? `≈ ${s.replace(/≈ /g, '')}` : s; };
const ikses = (a, trig) => a.map((x) => `x = ${chislo(x, trig)}`.replace('= ≈', '≈')).join('; ');

/* ---------- Разбор ---------- */
const BUKVY = { х: 'x', у: 'y', е: 'e', с: 'c', о: 'o', а: 'a', р: 'p', т: 't', п: 'π' }; const STEP = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9 }; const IND = { '₀': 0, '₁': 1, '₂': 2, '₃': 3, '₄': 4, '₅': 5, '₆': 6, '₇': 7, '₈': 8, '₉': 9 };
const FUN = ['arcsin', 'arccos', 'arcctg', 'arctg', 'sqrt', 'cbrt', 'sin', 'cos', 'ctg', 'tg', 'abs', 'log', 'ln', 'lg', 'exp'];
export const norm = (s) => String(s ?? '').toLowerCase().replace(/корень|√/g, 'sqrt').replace(/∛/g, 'cbrt').replace(/модуль/g, 'abs').replace(/пи/g, 'π').replace(/син/g, 'sin').replace(/кос/g, 'cos').replace(/[хуеcсоартп]/g, (c) => BUKVY[c] ?? c)
  .replace(/[−–—]/g, '-').replace(/[×·⋅•]/g, '*').replace(/[÷:]/g, '/').replace(/\*\*/g, '^').replace(/[⁰¹²³⁴-⁹]+/g, (m) => `^${[...m].map((c) => STEP[c]).join('')}`).replace(/[₀-₉]+/g, (m) => [...m].map((c) => IND[c]).join('')).replace(/log_?\{?(\d+)\}?/g, 'log$1 ')
  .replace(/pi/g, 'π').replace(/arctan|atan|arctg/g, 'arctg').replace(/arccot|acot/g, 'arcctg').replace(/\basin/g, 'arcsin').replace(/\bacos/g, 'arccos').replace(/cotan|cot/g, 'ctg').replace(/tan/g, 'tg').replace(/(\d),(\d)/g, '$1.$2').replace(/[[{]/g, '(').replace(/[\]}]/g, ')');
function leksemy(s) {
  const out = []; let i = 0; while (i < s.length) {
    const c = s[i]; if (/\s/.test(c)) { i++; continue; }
    const n = s.slice(i).match(/^(\d+(\.\d+)?|\.\d+)/); if (n) { out.push({ n: n[0] }); i += n[0].length; continue; }
    const f = FUN.find((q) => s.startsWith(q, i)); if (f) { i += f.length; if (f === 'log') { const o = s.slice(i).match(/^(\d+) /); if (o) { out.push({ f, o: Number(o[1]) }); i += o[0].length; continue; } } out.push({ f }); continue; }
    if ('xyeπ()+-*/^|='.includes(c)) { out.push(c === 'e' || c === 'π' ? { c } : { z: c }); i++; continue; }
    if (/[a-zа-яё]/.test(c)) net(`Букву «${c}» программа не знает. В формуле могут быть x, числа, π и e.`); net(`Знак «${c}» здесь не подходит.`);
  } return out;
}
const cel = (t) => { const [a, b = ''] = t.split('.'); if (a.length + b.length > 12) net('Слишком длинное число.'); return D(Number((a || '0') + b), 10 ** b.length); };
function derevo(L) {
  let i = 0; let mod = 0; const vid = () => L[i]?.z; const est = (z) => vid() === z && (i++, true);
  const nachalo = () => { const q = L[i]; return q && (q.n || q.c || q.f || q.z === 'x' || q.z === 'y' || q.z === '(' || (q.z === '|' && !mod)); };
  const summa = () => { let a = est('-') ? ['neg', chlen()] : (est('+'), chlen()); for (;;) { if (est('+')) a = ['+', a, chlen()]; else if (est('-')) a = ['-', a, chlen()]; else return a; } };
  const chlen = () => { let a = stepen(); for (;;) { if (est('*')) a = ['*', a, znak()]; else if (est('/')) a = ['/', a, znak()]; else if (nachalo()) a = ['*', a, stepen()]; else return a; } };
  const znak = () => (est('-') ? ['neg', stepen()] : stepen());
  const stepen = () => { const a = atom(); if (est('^')) { const m = est('-'); const b = stepen(); return ['^', a, m ? ['neg', b] : b]; } return a; };
  const argument = (koren) => { if (vid() === '(') return atom(); if (est('-')) return ['neg', stepen()]; let a = stepen(); if (!koren) while (nachalo() && !L[i].f && vid() !== '(') a = ['*', a, stepen()]; return a; };
  function atom() {
    const q = L[i++]; if (!q) net('Формула обрывается. Допишите её.');
    if (q.n) return ['n', cel(q.n)]; if (q.c) return ['c', q.c]; if (q.z === 'x') return ['x']; if (q.z === 'y') return ['y'];
    if (q.z === '(') { const m = mod; mod = 0; const a = summa(); mod = m; if (!est(')')) net('Не хватает закрывающей скобки.'); return a; }
    if (q.z === '|') { mod++; const a = summa(); mod--; if (!est('|')) net('Закройте модуль второй чертой: |x − 2|.'); return ['f', 'abs', a]; }
    if (q.f) { let st = null; if (est('^')) st = atom(); const a = argument(q.f === 'sqrt' || q.f === 'cbrt'); const r = ['f', q.f, a, q.o]; if (q.o !== undefined && (q.o < 2)) net('Основание логарифма – число больше 1.'); return st ? ['^', r, st] : r; }
    if (q.z === ')') net('Лишняя закрывающая скобка.'); return net(q.z === '=' ? 'Знак = должен быть один.' : 'Здесь пропущено число или x.');
  }
  const a = summa(); if (i < L.length) net(L[i].z === ')' ? 'Лишняя закрывающая скобка.' : L[i].z === '=' ? 'Знак = должен быть один.' : 'Проверьте запись формулы.'); return a;
}
const S1 = { sin: Math.sin, cos: Math.cos, tg: Math.tan, ctg: (x) => 1 / Math.tan(x), arcsin: Math.asin, arccos: Math.acos, arctg: Math.atan, arcctg: (x) => Math.PI / 2 - Math.atan(x), sqrt: Math.sqrt, cbrt: Math.cbrt, abs: Math.abs, ln: Math.log, lg: Math.log10, exp: Math.exp };
function schet(t) {
  const [k, a, b] = t; if (k === 'n') { const v = ch(a); return () => v; } if (k === 'c') { const v = a === 'e' ? Math.E : Math.PI; return () => v; } if (k === 'x') return (x) => x; if (k === 'y') return (x, y) => y;
  if (k === 'f') { const g = schet(b); if (a === 'log') { const o = Math.log(t[3] ?? 10); return (x, y) => Math.log(g(x, y)) / o; } const f = S1[a]; return (x, y) => f(g(x, y)); }
  const g = schet(a); if (k === 'neg') return (x, y) => -g(x, y); const h = schet(b);
  return { '+': (x, y) => g(x, y) + h(x, y), '-': (x, y) => g(x, y) - h(x, y), '*': (x, y) => g(x, y) * h(x, y), '/': (x, y) => g(x, y) / h(x, y), '^': (x, y) => g(x, y) ** h(x, y) }[k];
}
/** Дробь многочленов [p, q] или null. y заменяется числом Y. */
function racional(t, Y) {
  const [k, a, b] = t; if (k === 'n') return [[a], [[1, 1]]]; if (k === 'x') return [[[0, 1], [1, 1]], [[1, 1]]]; if (k === 'y') return Y === undefined ? null : [[[Y, 1]], [[1, 1]]]; if (k === 'c' || k === 'f') return null;
  const A = racional(a, Y); if (!A) return null; if (k === 'neg') return [A[0].map(minus), A[1]]; const B = racional(b, Y); if (!B) return null; const odin = (u, v) => u.length === v.length && u.every((q, i) => q[0] === v[i][0] && q[1] === v[i][1]);
  if (k === '+' || k === '-') { const c = k === '-' ? B[0].map(minus) : B[0]; return odin(A[1], B[1]) ? [pSl(A[0], c), A[1]] : [pSl(pUm(A[0], B[1]), pUm(c, A[1])), pUm(A[1], B[1])]; }
  if (k === '*') return [pUm(A[0], B[0]), pUm(A[1], B[1])]; if (k === '/') return pNul(B[0]) ? null : [pUm(A[0], B[1]), pUm(A[1], B[0])];
  if (B[0].length > 1 || B[1].length > 1) return null; const n = del(B[0][0], B[1][0]); if (n[1] !== 1 || Math.abs(n[0]) > 8) return null; let [p, q] = n[0] < 0 ? [A[1], A[0]] : A; if (pNul(q)) return null; let r = [[[1, 1]], [[1, 1]]]; for (let i = 0; i < Math.abs(n[0]); i++) r = [pUm(r[0], p), pUm(r[1], q)]; return r;
}
const probuy = (f) => { try { return f(); } catch (e) { if (e instanceof Mnogo) return null; throw e; } };
/** Формула обратно в текст: ^{…} – степень. */
const vStepeni = (q) => vTekst(q).replace(/\^\{(\d)\}/g, (_, d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).replace(/\^\{([^{}]*)\}/g, (_, q) => (q.length > 1 ? `^(${q})` : `^${q}`)).replace(/_\{(\d+)\}/g, (_, d) => [...d].map((c) => '₀₁₂₃₄₅₆₇₈₉'[c]).join(''));
const PR = { '+': 1, '-': 1, neg: 1, '*': 2, '/': 2, '^': 3, f: 4, n: 5, c: 5, x: 5, y: 5 };
export function vTekst(t) {
  const [k, a, b] = t; const s = (q, m) => (PR[q[0]] < m || (q[0] === 'n' && q[1][1] > 1 && !des(q[1][1])) ? `(${vTekst(q)})` : vTekst(q));
  if (k === 'n') return drob(a); if (k === 'c') return a; if (k === 'x' || k === 'y') return k;
  if (k === 'f') { const v = vTekst(b); if (a === 'abs') return `|${v}|`; if (a === 'exp') return `e^{${vStepeni(b)}}`; const im = { sqrt: '√', cbrt: '∛', log: t[3] ? `log_{${t[3]}}` : 'lg' }[a] ?? a; const pr = PR[b[0]] === 5; return pr ? `${im}${im === '√' || im === '∛' ? '' : ' '}${v}` : `${im}(${v})`; }
  if (k === 'neg') return `−${s(a, 2)}`; if (k === '+') return `${vTekst(a)} + ${s(b, b[0] === 'neg' ? 2 : 1)}`; if (k === '-') return `${vTekst(a)} − ${s(b, 2)}`;
  if (k === '^') return a[0] === 'f' && !['abs', 'sqrt', 'cbrt', 'exp'].includes(a[1]) && b[0] === 'n' ? vTekst(a).replace(/^(arc)?(sin|cos|tg|ctg|ln|lg|log_\{\d+\})/, `$&^{${vStepeni(b)}}`) : `${s(a, 4)}^{${vStepeni(b)}}`;
  const golaya = (q) => q[0] === 'f' && /[a-zπ0-9]$/.test(vTekst(q)) && !['sqrt', 'cbrt', 'abs', 'exp'].includes(q[1]); if (k === '/') return `${golaya(a) ? `(${vTekst(a)})` : s(a, 2)}/${golaya(b) ? `(${vTekst(b)})` : s(b, 3)}`; const l = a[0] === '/' ? `(${vTekst(a)})` : s(a, 2); if (golaya(a) || (a[0] === '*' && golaya(a[2]))) return `${l} · ${s(b, 2 + (b[0] === '/'))}`; const r = s(b, 2 + (b[0] === '/')); return b[0] === 'n' || (b[0] === '^' && b[1][0] === 'n') || /^\d/.test(r) ? `${l} · ${r}` : `${l}${/[a-zπ)]$/.test(l) && /^[a-z]{2}/.test(r) ? ' ' : ''}${r}`;
}
const TRIG = (t) => Array.isArray(t) && (['sin', 'cos', 'tg', 'ctg'].includes(t[1]) || t.some(TRIG));
export function razobrat(s0) {
  const s = norm(s0).trim().replace(/^[fgh]\s*\(\s*x\s*\)\s*=/, 'y='); if (!s) net('Впишите формулу, например y = 2x − 3.');
  const L = leksemy(s); const r = L.findIndex((q) => q.z === '='); if (r < 0) { const t = derevo(L); if (JSON.stringify(t).includes('"y"')) net('Допишите знак =, например x + y = 5.'); return odna(t); }
  if (!L.slice(0, r).length || !L.slice(r + 1).length) net('По обе стороны знака = должно что-то стоять.'); const a = derevo(L.slice(0, r)); const b = derevo(L.slice(r + 1)); const estY = (t) => JSON.stringify(t).includes('"y"');
  if (a[0] === 'y' && !estY(b)) return odna(b); if (b[0] === 'y' && !estY(a)) return odna(a);
  const zapis = `${vTekst(a)} = ${vTekst(b)}`; const F = schet(['-', a, b]);
  if (!estY(a) && !estY(b)) { const q = probuy(() => racional(['-', a, b])); if (q && q[0].length === 2 && q[1].length === 1) { const x = del(minus(q[0][0]), q[0][1]); return { zapis, f: [], x, trig: false }; } net('В уравнении нет y. Запишите формулу так: y = 2x − 3.'); }
  // y входит в первой или второй степени: F = A y² + B y + C
  const pr = [0.37, 1.61, -2.3, 3.3, -0.83]; const koef = (x) => { const c = F(x, 0); const u = F(x, 1); const v = F(x, -1); return [(u + v) / 2 - c, (u - v) / 2, c]; }; const god = pr.filter((x) => Number.isFinite(F(x, 0)) && Number.isFinite(F(x, 1))); if (!god.length || god.some((x) => { const [A, B, C] = koef(x); const v = F(x, 2.7); return Math.abs(A * 7.29 + B * 2.7 + C - v) > 1e-6 * (1 + Math.abs(v)); })) net('Такое уравнение не построить. Выразите y через x.');
  const lin = god.every((x) => Math.abs(koef(x)[0]) < 1e-9); if (lin) { const t = ['-', a, b]; const R = probuy(() => { const u = racional(t, 0); const w = racional(t, 1); if (!u || !w) return null; const m = u[0].map(minus); const k = pSl(pUm(w[0], u[1]), pUm(m, w[1])); return pNul(k) ? null : sokratit(pUm(m, pUm(w[1], u[1])), pUm(k, u[1])); }); return { zapis, f: [(x) => { const [, B, C] = koef(x); return -C / B; }], p: R?.[0] ?? null, q: R?.[1] ?? null, dyry: R?.[2] ?? [], trig: TRIG(a) || TRIG(b), iz: true }; }
  const v = (z) => (x) => { const [A, B, C] = koef(x); if (Math.abs(A) < 1e-12) return z > 0 ? -C / B : NaN; const d = B * B - 4 * A * C; return (-B + z * Math.sqrt(Math.abs(d) < 1e-13 ? 0 : d)) / (2 * A); };
  const c = F(0, 0); const ax = (F(1, 0) + F(-1, 0)) / 2 - c; const bx = (F(1, 0) - F(-1, 0)) / 2; const [A, B] = koef(0); const krug = Math.abs(ax - A) < 1e-9 && Math.abs(A) > 1e-9 && pr.every((x) => pr.every((y) => Math.abs(ax * x * x + bx * x + A * y * y + B * y + c - F(x, y)) < 1e-6)) ? { x: -bx / 2 / A || 0, y: -B / 2 / A || 0, r2: (bx * bx + B * B) / 4 / A / A - c / A } : null; if (krug && krug.r2 < -1e-9) net('Ни одна точка не подходит: сумма квадратов не бывает отрицательной.');
  return { zapis, f: [v(1), v(-1)], p: null, q: null, krug, dve: true, trig: false };
}
/** Сократить на общие множители (x − r) с рациональными r; dyry – выколотые точки. */
function sokratit(p, q) {
  const dyry = []; for (const r of korniTochno(q)) { let P = pDel(p, r); let Q = pDel(q, r); if (P && Q && !pNul(p)) { while (P && Q) { p = P; q = Q; P = pDel(p, r); Q = pDel(q, r); } if (Math.abs(pX(q, ch(r))) > 1e-12) dyry.push(r); } }
  if (q.length === 1) { p = p.map((c) => del(c, q[0])); q = [[1, 1]]; } return [p, q, dyry];
}
/** Рациональные корни многочлена. */
function korniTochno(p) { const out = []; if (p.length < 2) return out; for (const d of [1, 2, 3, 4, 5, 6, 8, 10]) for (let n = -60 * d; n <= 60 * d; n++) if (nod(n, d) === 1 && Math.abs(pX(p, n / d)) < 1e-9 && probuy(() => pDel(p, D(n, d)))) out.push(D(n, d)); return out; }
function odna(t) { const R = probuy(() => { const r = racional(t); return r && sokratit(...r); }); return { zapis: `y = ${vTekst(t)}`, f: [schet(t)], p: R?.[0] ?? null, q: R?.[1] ?? null, dyry: R?.[2] ?? [], trig: TRIG(t), t }; }

/* ---------- Кривая ---------- */
const kon = (f, x) => { const v = f(x); return Number.isFinite(v) ? v : NaN; };
/** Ломаные [[x, y], …] внутри окна [x0, x1, y0, y1]: у разрывов и границ области определения линия обрывается. */
export function krivaya(f, [x0, x1, y0, y1], n = 500) {
  const H = y1 - y0; const kuski = [[]]; const novy = () => { if (kuski.at(-1).length) kuski.push([]); }; const add = (x, y) => kuski.at(-1).push([x, y]); let px = x0; let py = kon(f, x0); if (!Number.isNaN(py)) add(px, py);
  for (let i = 1; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n; const y = kon(f, x); const a = Number.isNaN(py); const b = Number.isNaN(y);
    if (a !== b) { let u = px; let v = x; let yy = a ? y : py; for (let k = 0; k < 44; k++) { const m = (u + v) / 2; const ym = kon(f, m); if (Number.isNaN(ym) === a) u = m; else v = m; if (!Number.isNaN(ym)) yy = ym; } if (a) { novy(); add(v, yy); add(x, y); } else { add(u, yy); novy(); } }
    else if (!a) {
      if (Math.abs(y - py) > H * 0.01) { let u = px; let v = x; let yu = py; let yv = y; let dyra = false; for (let k = 0; k < 44; k++) { const m = (u + v) / 2; const ym = kon(f, m); if (Number.isNaN(ym)) { dyra = true; break; } if (Math.abs(ym - yu) > Math.abs(yv - ym)) { v = m; yv = ym; } else { u = m; yu = ym; } } if (dyra || Math.abs(yv - yu) > Math.min(H * 0.005, Math.abs(y - py) / 2)) { add(u, yu); novy(); add(v, yv); } }
      add(x, y);
    } px = x; py = y;
  }
  const out = []; for (const k of kuski) { let t = []; for (let i = 0; i < k.length; i++) { const [x, y] = k[i]; const vn = y >= y0 && y <= y1; if (i) { const [ax, ay] = k[i - 1]; const av = ay >= y0 && ay <= y1; const per = (g) => [ax + ((x - ax) * (g - ay)) / (y - ay), g]; if (av !== vn) { const g = (vn ? ay : y) > y1 ? y1 : y0; t.push(per(g)); if (!vn) { out.push(t); t = []; } } else if (!vn && (ay > y1) !== (y > y1)) out.push(ay > y1 ? [per(y1), per(y0)] : [per(y0), per(y1)]); } if (vn) t.push([x, y]); } if (t.length) out.push(t); }
  return out.filter((q) => q.length > 1);
}

/* ---------- Чертёж ---------- */
export const CVETA = ['#1565c0', '#b30062', '#2e7d32'];
const krasivo = (w) => { const k = 10 ** Math.floor(Math.log10(w)); const m = w / k; return m < 1.5 ? k : m < 3.5 ? 2 * k : m < 7.5 ? 5 * k : 10 * k; };
const L = (d, stroke, lw, fill = 'none') => ({ d, m: [0, 0, 1], fill, stroke, lw }); const F = (n) => +n.toFixed(2);
/** Части чертежа: krivye [{ r, c, lw }], tochki [{ x, y, t, pusto, c }], asim [{ x } | { y } | { k, b }]. Ширина w, левый верхний угол (x0, y0). */
export function chertezh([a, b, c, d], krivye = [], { w = 100, h = (w * (d - c)) / (b - a), x0 = 0, y0 = 0, trig = false, tochki = [], asim = [], podpisi = true, podp = null, setka = null, lw = 0.8, chb = false, shr = 3.1 } = {}) {
  const k = w / 100; const m = shr / 3.1; const X = (v) => F(x0 + ((v - a) / (b - a)) * w); const Y = (v) => F(y0 + ((d - v) / (d - c)) * h); const out = []; const osX = Math.min(d, Math.max(c, 0)); const osY = Math.min(b, Math.max(a, 0)); const sx = trig ? Math.PI / 2 : (podp ?? krasivo((b - a) / 9)); const sy = podp ?? krasivo((d - c) / ((9 * h) / w)); const gx = trig ? Math.PI / 6 : (setka ?? ((b - a) / sx > 26 ? sx : sx >= 2 && sx % 2 === 0 ? sx / 2 : sx < 1 || sx === 1 ? sx : sx / 5)); const gy = setka ?? (sy >= 2 && sy % 2 === 0 ? sy / 2 : sy <= 1 ? sy : sy / 5); const E = 1e-9;
  let ln = ''; for (let i = Math.ceil(a / gx - E); i * gx <= b + E; i++) ln += `M${X(i * gx)} ${F(y0)}V${F(y0 + h)}`; for (let i = Math.ceil(c / gy - E); i * gy <= d + E; i++) ln += `M${F(x0)} ${Y(i * gy)}H${F(x0 + w)}`; out.push(L(ln, chb ? '#c9c9c9' : '#cfdbe6', 0.22 * k));
  for (const q of asim) { const p = []; const n = 34; for (let i = 0; i < n; i++) { const t = i / n; const u = t + 0.55 / n; if (q.x !== undefined) p.push(`M${X(q.x)} ${F(y0 + h * t)}V${F(y0 + h * u)}`); else { const g = (s) => { const v = a + (b - a) * s; return [v, (q.k ?? 0) * v + (q.b ?? q.y)]; }; const [m1, m2] = [g(t), g(u)]; if ([m1, m2].every(([, y]) => y >= c && y <= d)) p.push(`M${X(m1[0])} ${Y(m1[1])}L${X(m2[0])} ${Y(m2[1])}`); } } if (p.length) out.push(L(p.join(''), '#777', 0.45 * k)); }
  out.push(L(`M${F(x0)} ${Y(osX)}H${F(x0 + w)}M${F(x0 + w - 2.4 * k)} ${F(Y(osX) - 1.1 * k)}L${F(x0 + w)} ${Y(osX)}L${F(x0 + w - 2.4 * k)} ${F(Y(osX) + 1.1 * k)}M${X(osY)} ${F(y0 + h)}V${F(y0)}M${F(X(osY) - 1.1 * k)} ${F(y0 + 2.4 * k)}L${X(osY)} ${F(y0)}L${F(X(osY) + 1.1 * k)} ${F(y0 + 2.4 * k)}`, '#222', 0.42 * k));
  if (podpisi) { const s = shr * k; const nizh = Y(osX) + 3.9 * m * k > y0 + h ? -1.3 * k : (0.9 + 3 * m) * k; const N = (v) => (trig ? chislo(v, true) : drob(kDrobi(v, 1000) ?? [Math.round(v), 1])); const sh = Math.max(1, Math.ceil(((trig ? 7.5 : 5.2) * m * k) / ((sx / (b - a)) * w))); let zas = ''; for (let i = Math.ceil(a / sx - E); i * sx <= b + E; i++) { const v = i * sx; if (!i || i % sh || X(v) < x0 + 2 * k || X(v) > x0 + w - 5 * m * k) continue; zas += `M${X(v)} ${F(Y(osX) - 0.8 * k)}V${F(Y(osX) + 0.8 * k)}`; out.push({ t: N(v), x: X(v), y: F(Y(osX) + nizh), size: s, c: '#444' }); }
    for (let i = Math.ceil(c / sy - E); i * sy <= d + E; i++) { const v = i * sy; if (!i || Y(v) < y0 + 4.6 * m * k || Y(v) > y0 + h - 2 * k) continue; const t = drob(kDrobi(v, 1000) ?? [Math.round(v), 1]); zas += `M${F(X(osY) - 0.8 * k)} ${Y(v)}H${F(X(osY) + 0.8 * k)}`; const pr = X(osY) - (t.length * 1.9 * m + 1.4) * k < x0; out.push({ t, x: F(pr ? X(osY) + 1.6 * k : X(osY) - (t.length * 1.75 * m + 1.2) * k), y: F(Y(v) + 1.1 * m * k), size: s, c: '#444', sleva: true, zhirno: true }); }
    if (zas) out.push(L(zas, '#222', 0.35 * k)); if (osX === 0 && osY === 0) out.push({ t: '0', x: F(X(0) - 1.7 * m * k), y: F(Y(0) + nizh), size: s, c: '#444' }); out.push({ t: 'x', x: F(x0 + w - 1.8 * k), y: F(Y(osX) + (nizh > 0 ? 0.9 + 3.5 * m : -2) * k), size: 3.8 * m * k, c: '#222' }, { t: 'y', x: F(X(osY) + (X(osY) + 5 * k > x0 + w ? -3 : 3) * m * k), y: F(y0 + 3.6 * m * k), size: 3.8 * m * k, c: '#222' }); }
  krivye.forEach((q, i) => { const cv = q.c ?? CVETA[i % 3]; if (q.r.x) { const v = ch(q.r.x); if (v >= a && v <= b) out.push(L(`M${X(v)} ${F(y0)}V${F(y0 + h)}`, cv, (q.lw ?? lw) * k)); return; } for (const f of q.r.f) { const s = krivaya(f, [a, b, c, d]).map((t) => prostye(t.map(([x, y]) => [X(x), Y(y)]))).map((t) => `M${t.map((z) => z.join(' ')).join('L')}`).join(''); if (s) out.push(L(s, cv, (q.lw ?? lw) * k)); } });
  for (const q of tochki) { if (q.x < a - E || q.x > b + E || q.y < c - E || q.y > d + E) continue; const R = (q.R ?? 1) * k; out.push(L(`M${F(X(q.x) - R)} ${Y(q.y)}a${F(R)} ${F(R)} 0 1 0 ${F(2 * R)} 0a${F(R)} ${F(R)} 0 1 0 ${F(-2 * R)} 0Z`, q.c ?? '#222', 0.45 * k, q.pusto ? '#fff' : (q.c ?? '#222'))); if (q.t) { const dl = q.t.length * 1.7 * k; const vl = X(q.x) + dl + 3 * k > x0 + w; out.push({ t: q.t, x: F(vl ? X(q.x) - dl - 1.6 * k : X(q.x) + 1.8 * k), y: F(Math.max(y0 + 3.5 * k, Y(q.y) - 1.8 * k)), size: 3.2 * k, c: q.c ?? '#222', sleva: true, zhirno: true }); } }
  return out;
}
/** Убрать лишние точки на прямых участках. */
function prostye(t) { const out = [t[0]]; for (let i = 1; i < t.length - 1; i++) { const a = out.at(-1); const [x, y] = t[i]; const b = t[i + 1]; const dl = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; if (Math.abs((b[0] - a[0]) * (a[1] - y) - (a[0] - x) * (b[1] - a[1])) / dl > 0.012 || dl > 6) out.push(t[i]); } out.push(t.at(-1)); return out; }

/* ---------- Свойства ---------- */
const TOCHN = 1e-9; const kv = (v) => Math.abs(v) < TOCHN;
/** Нули функции на отрезке: смена знака без разрыва и касание. */
export function nuli(f, a, b, n = 1600) {
  const out = []; const add = (x) => { const k = kDrobi(x, 60); const v = k && Math.abs(kon(f, ch(k)) || 0) < 1e-9 ? ch(k) : x; if (!out.some((q) => Math.abs(q - v) < (b - a) * 1e-6)) out.push(v); }; const h = (b - a) / n; const Z = Array.from({ length: n + 1 }, (_, i) => kon(f, a + h * i));
  for (let i = 0; i <= n; i++) { const x = a + h * i; const y = Z[i]; if (Number.isNaN(y)) continue; if (kv(y)) { if (!kv(Z[i - 1] ?? 1) && !kv(Z[i + 1] ?? 1)) add(x); continue; } if (i && !Number.isNaN(Z[i - 1]) && !kv(Z[i - 1]) && (Z[i - 1] < 0) !== (y < 0)) { let u = x - h; let v = x; const s = Z[i - 1] < 0; for (let k = 0; k < 60; k++) { const m = (u + v) / 2; const w = kon(f, m); if (Number.isNaN(w)) { u = v = NaN; break; } if ((w < 0) === s) u = m; else v = m; } if (!Number.isNaN(u) && Math.abs(kon(f, u)) < 1e-4 * (1 + Math.abs(Z[i - 1] - y))) add((u + v) / 2); }
    if (i > 1 && !Number.isNaN(Z[i - 1]) && !Number.isNaN(Z[i - 2]) && (Z[i - 1] < 0) === (y < 0) && (Z[i - 2] < 0) === (y < 0) && Math.abs(Z[i - 1]) <= Math.abs(y) && Math.abs(Z[i - 1]) <= Math.abs(Z[i - 2])) { const m = zoloto((q) => Math.abs(kon(f, q)), x - 2 * h, x); if (Math.abs(kon(f, m)) < 1e-9) add(m); } }
  return out.sort((x, y) => x - y);
}
function zoloto(g, a, b) { const p = (Math.sqrt(5) - 1) / 2; for (let i = 0; i < 80; i++) { const u = b - p * (b - a); const v = a + p * (b - a); if (g(u) < g(v)) b = v; else a = u; } return (a + b) / 2; }
export function ekstremumy(f, a, b, n = 800) { const out = []; const h = (b - a) / n; const Z = Array.from({ length: n + 1 }, (_, i) => kon(f, a + h * i)); for (let i = 1; i < n; i++) { const [u, v, w] = [Z[i - 1], Z[i], Z[i + 1]]; if ([u, v, w].some(Number.isNaN)) continue; const mx = v >= u && v > w && v > u - 1e-12; const mn = v <= u && v < w; if (!mx && !mn) continue; const x = zoloto((q) => (mx ? -1 : 1) * f(q), a + h * (i - 1), a + h * (i + 1)); const y = f(x); if (!Number.isFinite(y) || Math.abs(y - v) > 1 + Math.abs(v)) continue; const k = kDrobi(x, 24); const t = kDrobi(x / Math.PI, 12); const tx = [k && ch(k), t && ch(t) * Math.PI].find((q) => q !== null && Math.abs(q - x) < 1e-5 && Math.abs(f(q) - y) < 1e-9) ?? (Math.abs(x) < 1e-6 ? 0 : x); if (kv(y - u) && kv(y - w)) continue; out.push({ x: tx, y: f(tx), max: mx }); } return out; }
/** Область определения по точкам окна: { t, asim } или null, если функция определена везде или кусков много. */
function oblast(f, a, b, n = 1200) {
  const h = (b - a) / n; const kr = []; let p = Number.isNaN(kon(f, a)); if (!p) kr.push({ x: null, est: false });
  for (let i = 1; i <= n; i++) { const net1 = Number.isNaN(kon(f, a + h * i)); if (net1 === p) continue; let u = a + h * (i - 1); let v = a + h * i; for (let k = 0; k < 60; k++) { const m = (u + v) / 2; if (Number.isNaN(kon(f, m)) === p) u = m; else v = m; } const k = kDrobi(u, 60); const x = k && Math.abs(ch(k) - u) < 1e-7 ? ch(k) : u; const blizko = Math.abs(kon(f, x + (p ? 1e-9 : -1e-9))); kr.push({ x, est: Number.isFinite(f(x)), asim: blizko > 12 }); p = net1; }
  if (!p) kr.push({ x: null, est: false }); if (kr.length === 2 && kr[0].x === null && kr[1].x === null) return null; if (kr.length > 6 || !kr.length) return null;
  const t = []; for (let i = 0; i < kr.length; i += 2) { const [l, r] = [kr[i], kr[i + 1]]; const N = (q) => chislo(q.x); t.push(l.x === null ? `x ${r.est ? '≤' : '<'} ${N(r)}` : r.x === null ? `x ${l.est ? '≥' : '>'} ${N(l)}` : `${N(l)} ${l.est ? '≤' : '<'} x ${r.est ? '≤' : '<'} ${N(r)}`); }
  return { t: t.join(' или '), asim: [...new Set(kr.filter((q) => q.asim).map((q) => q.x))] };
}
/** Приближённый период или null. */
function period(f) { const X = [0.13, 0.71, 1.37, 2.9, -1.1, -2.3, 4.1, 5.77].filter((x) => Number.isFinite(f(x))); if (X.length < 4) return null; for (const k of [1 / 4, 1 / 3, 1 / 2, 2 / 3, 1, 4 / 3, 3 / 2, 2, 3, 4, 6, 8, 12]) if (X.every((x) => Math.abs(f(x + k * Math.PI) - f(x)) < 1e-6)) return k * Math.PI; return null; }
const chetn = (f) => { const X = [0.31, 0.77, 1.3, 2.2, 3.7, 5.1].filter((x) => Number.isFinite(f(x)) || Number.isFinite(f(-x))); if (!X.length) return 0; if (X.every((x) => Math.abs(f(x) - f(-x)) < 1e-9 * (1 + Math.abs(f(x))))) return 1; if (X.every((x) => Math.abs(f(x) + f(-x)) < 1e-9 * (1 + Math.abs(f(x))))) return -1; return 0; };
const skb = (a) => (a[0] < 0 ? `(${drob(a)})` : drob(a)); const plus = (a, t = '') => `${a[0] < 0 ? '−' : '+'} ${drob([Math.abs(a[0]), a[1]])}${t}`;
const izKornya = (d) => { const m = Math.sqrt(d[0] * d[1]); return Number.isInteger(m) ? D(m, d[1]) : null; };
/** Разбор квадратного трёхчлена: вершина, корни. */
export function parabola([c, b, a]) { const x = del(minus(b), um([2, 1], a)); const y = sl(sl(um(a, um(x, x)), um(b, x)), c); const d = sl(um(b, b), minus(um([4, 1], um(a, c)))); const s = d[0] >= 0 ? izKornya(d) : null; const k = d[0] < 0 ? [] : s ? [del(sl(minus(b), minus(s)), um([2, 1], a)), del(sl(minus(b), s), um([2, 1], a))] : null; const kch = d[0] < 0 ? [] : [-1, 1].map((z) => (-ch(b) + z * Math.sqrt(ch(d))) / 2 / ch(a)); const u = (q) => [...new Set(q)].sort((m, n) => m - n); return { x, y, d, a, b, c, korni: u(k ? k.map(ch) : kch), vverh: a[0] > 0 }; }
/** Вид функции: pryamaya | parabola | giperbola | kub | drugaya | vert | krug. */
export function vid(r) { if (r.x) return 'vert'; if (r.krug) return 'krug'; if (!r.p) return 'drugaya'; const n = r.p.length - 1; const m = r.q.length - 1; if (m === 0) return n < 2 ? 'pryamaya' : n === 2 ? 'parabola' : 'mnogochlen'; return m === 1 && n < 2 ? 'giperbola' : 'drugaya'; }
/** Гипербола (p1 x + p0)/(q1 x + q0) = k/(x − m) + n. */
export const giperbola = (r) => { const [q0, q1] = r.q; const [p0, p1 = [0, 1]] = r.p; const m = del(minus(q0), q1); const n = del(p1, q1); return { m, n, k: del(sl(p0, um(p1, m)), q1) }; };
/** Свойства: { stroki: [[название, текст]], tochki, asim } для окна. */
export function svoystva(r, [a, b, c, d]) {
  const S = []; const tochki = []; const asim = []; const v = vid(r); const t = r.trig; const T = (x, y, o = {}) => tochki.push({ x, y, ...o }); const f = r.f[0];
  if (v === 'vert') { S.push(['График', `прямая, параллельная оси y: на ней все точки с x = ${drob(r.x)}`], ['Функция ли это?', 'нет: одному x соответствует много значений y']); return { S, tochki, asim, v }; }
  if (v === 'krug') { const { x, y, r2 } = r.krug; S.push(['График', kv(r2) ? 'одна точка' : 'окружность'], ['Центр', tochka(x, y)], ['Радиус', kv(r2) ? '0' : Math.abs(Math.sqrt(r2) - Math.round(Math.sqrt(r2) * 100) / 100) < 1e-9 ? chislo(Math.sqrt(r2)) : `√${chislo(r2)} ${chislo(Math.sqrt(r2))}`]); T(x, y); return { S, tochki, asim, v }; }
  if (r.dve) { S.push(['График', 'линия из двух частей: верхняя и нижняя ветви'], ['Функция ли это?', 'нет: одному x могут соответствовать два значения y']); return { S, tochki, asim, v }; }
  for (const z of r.dyry ?? []) { const y = pX(r.p, ch(z)) / pX(r.q, ch(z)); if (Number.isFinite(y)) T(ch(z), y, { pusto: true, c: '#b30062', R: 1.15 }); }
  if (v === 'pryamaya') { const [q0, k = [0, 1]] = r.p; if (nul(k)) { S.push(['График', nul(q0) ? 'сама ось x: при любом x значение 0' : `прямая, параллельная оси x: при любом x значение ${drob(q0)}`]); } else { const x = del(minus(q0), k); S.push(['График', 'прямая'], ['Наклон', `k = ${drob(k)}, ${k[0] > 0 ? 'функция возрастает' : 'функция убывает'}`], ['Пересечение с осью y', tochka(0, ch(q0))], ['Пересечение с осью x', tochka(ch(x), 0)]); T(0, ch(q0)); if (!nul(q0)) T(ch(x), 0); } }
  else if (v === 'parabola') { const q = parabola(r.p); S.push(['График', `парабола, ветви направлены ${q.vverh ? 'вверх, потому что' : 'вниз, потому что'} a = ${drob(q.a)} ${q.vverh ? '> 0' : '< 0'}`], ['Вершина', `x = −b/(2a) = ${drob(minus(q.b))}/(2 · ${skb(q.a)}) = ${drob(q.x)}, y = ${drob(q.y)}. Точка (${drob(q.x)}; ${drob(q.y)})`], ['Ось симметрии', `x = ${drob(q.x)}`], ['Пересечение с осью x', q.korni.length ? `D = ${drob(q.d)}, ${q.korni.length > 1 ? 'точки' : 'касается в точке'} ${q.korni.map((x) => tochka(x, 0)).join(' и ')}` : `D = ${drob(q.d)} < 0, общих точек нет`], ['Пересечение с осью y', tochka(0, ch(q.c))], ['Возрастает и убывает', q.vverh ? `убывает при x ≤ ${drob(q.x)}, возрастает при x ≥ ${drob(q.x)}` : `возрастает при x ≤ ${drob(q.x)}, убывает при x ≥ ${drob(q.x)}`], ['Значения', `y ${q.vverh ? '≥' : '≤'} ${drob(q.y)}`]); T(ch(q.x), ch(q.y), { c: '#b30062' }); q.korni.forEach((x) => T(x, 0)); T(0, ch(q.c)); }
  else if (v === 'giperbola') { const { m, n, k } = giperbola(r); asim.push({ x: ch(m) }, { y: ch(n) }); S.push(['График', nul(m) && nul(n) ? `гипербола, ветви в ${k[0] > 0 ? 'I и III' : 'II и IV'} четвертях, потому что k = ${drob(k)}` : `гипербола y = ${drob(k)}/x, сдвинутая так, что её центр в точке (${drob(m)}; ${drob(n)})`], ['Асимптоты', `x = ${drob(m)} и y = ${drob(n)}. Ветви подходят к ним всё ближе, но не касаются`], ['Область определения', `все числа, кроме ${drob(m)}`], ['Убывает или возрастает', k[0] > 0 ? 'убывает на каждом из двух промежутков' : 'возрастает на каждом из двух промежутков']); }
  if (['mnogochlen', 'drugaya', 'giperbola'].includes(v)) {
    if (v === 'mnogochlen') S.push(['График', r.p.length === 4 ? 'кубическая парабола' : `кривая ${r.p.length - 1}-й степени`]);
    if (v === 'drugaya' && r.q && r.q.length > 1) { const kq = nuli((x) => pX(r.q, x), Math.min(a, -50), Math.max(b, 50), 6000); kq.forEach((x) => asim.push({ x })); if (r.p.length <= r.q.length) asim.push({ y: r.p.length < r.q.length ? 0 : ch(r.p.at(-1)) / ch(r.q.at(-1)) }); else if (r.p.length === r.q.length + 1) { const k = del(r.p.at(-1), r.q.at(-1)); const o = pSl(r.p, pUm(r.q, [[0, 1], minus(k)])); asim.push({ k: ch(k), b: ch(del(o[r.q.length - 1] ?? [0, 1], r.q.at(-1))) }); } if (kq.length) S.push(['Область определения', `все числа, кроме ${[...kq, ...(r.dyry ?? []).map(ch)].sort((x, y) => x - y).map((x) => chislo(x)).join(' и ')}`]); if (asim.length) S.push(['Асимптоты', asim.map((q) => (q.x !== undefined ? `x = ${chislo(q.x)}` : q.y !== undefined ? `y = ${chislo(q.y)}` : `y = ${{ 1: '', '-1': '−' }[q.k] ?? drob(kDrobi(q.k))}x${kv(q.b) ? '' : ` ${plus(kDrobi(q.b, 1000))}`}`)).join(', ')]); }
    if (!r.p) { const O = r.trig ? null : oblast(f, a, b); if (O) S.push(['Область определения', O.t]); for (const x of O ? O.asim : nuli((q) => 1 / f(q), a, b)) asim.push({ x }); }
    const y = kon(f, 0); const N = nuli(f, a, b); if (!(r.dyry ?? []).some(nul)) S.push(['Пересечение с осью y', Number.isNaN(y) ? 'нет, при x = 0 функция не определена' : tochka(0, y)]); if (!Number.isNaN(y) && !(r.dyry ?? []).some(nul)) T(0, y); const Nz = N.filter((x) => !(r.dyry ?? []).some((z) => kv(ch(z) - x)));
    const lezhit = !r.p && Array.from({ length: 200 }, (_, i) => a + ((b - a) * (i + 0.37)) / 200).filter((x) => f(x) === 0).length > 3; S.push(['Нули на рисунке', lezhit ? 'целый промежуток: там график лежит на оси x' : Nz.length ? (Nz.length > 12 ? 'их много' : ikses(Nz, t)) : 'нет']); Nz.slice(0, 14).forEach((x) => T(x, 0));
    if (v !== 'giperbola') { const E = ekstremumy(f, a, b).filter((q) => q.y >= c && q.y <= d); if (E.length && E.length < 9) { for (const [m, im] of [[true, 'Максимумы на рисунке'], [false, 'Минимумы на рисунке']]) { const q = E.filter((z) => z.max === m); if (q.length) S.push([im, q.map((z) => tochka(z.x, z.y, t)).join(', ')]); } E.forEach((q) => T(q.x, q.y, { c: '#b30062' })); } }
    const P = t ? period(f) : null; if (P) S.push(['Период', chislo(P, true)]);
  }
  if (r.dyry?.length) S.push(['Выколотые точки', tochki.filter((q) => q.pusto).map((q) => tochka(q.x, q.y)).join(', ') || `x = ${r.dyry.map(drob).join(', ')}`]);
  const h = chetn(f); if (h && !(v === 'pryamaya' && r.p.length === 1)) S.push(['Симметрия', h > 0 ? 'функция чётная, график симметричен относительно оси y' : 'функция нечётная, график симметричен относительно точки (0; 0)']);
  return { S, tochki, asim, v };
}
/** Таблица значений: [[x, y], …] строками. */
export function tablica(r) {
  if (!r.f.length || r.dve || r.krug) return []; const f = r.f[0]; let X; if (r.trig) X = [0, 1 / 6, 1 / 4, 1 / 3, 1 / 2, 2 / 3, 3 / 4, 1].map((k) => k * Math.PI); else if (vid(r) === 'parabola') { const x = parabola(r.p).x; const s = x[1] === 1 || x[1] === 2 ? ch(x) : Math.round(ch(x)); X = [-3, -2, -1, 0, 1, 2, 3].map((i) => s + i); } else if (vid(r) === 'pryamaya' && r.p.length > 1 && r.p[1][1] > 1 && r.p[1][1] < 8) X = [-2, -1, 0, 1, 2].map((i) => i * r.p[1][1]); else X = [-3, -2, -1, 0, 1, 2, 3];
  if (!r.trig && Number.isNaN(kon(f, -1)) && Number.isNaN(kon(f, -2))) X = Number.isNaN(kon(f, 0)) ? [0.5, 1, 2, 3, 4, 8] : [0, 1, 2, 3, 4, 9]; return X.map((x) => { const dyra = (r.dyry ?? []).some((z) => kv(ch(z) - x)); const y = kon(f, x); return [chislo(x, r.trig), dyra || Number.isNaN(y) || Math.abs(y) > 1e6 ? '–' : chislo(y).replace('≈ ', '')]; });
}
/** Общие точки двух графиков в окне. */
export function peresecheniya(r, g, [a, b, c, d]) {
  if (r.x || g.x) { if (r.x && g.x) return []; const x = ch(r.x ?? g.x); const f = (r.x ? g : r).f; return x < a || x > b ? [] : f.map((q) => [x, kon(q, x)]).filter(([, y]) => y >= c && y <= d); }
  const out = []; for (const u of r.f) for (const w of g.f) { const pr = [0.317, 1.93, -2.71, 3.3].filter((x) => Number.isFinite(u(x)) && Number.isFinite(w(x))); if (pr.length && pr.every((x) => Math.abs(u(x) - w(x)) < 1e-9)) return null; for (const x of nuli((q) => u(q) - w(q), a, b)) { const y = kon(u, x); if (y >= c && y <= d && !out.some((q) => Math.hypot(q[0] - x, q[1] - y) < 1e-6)) out.push([x, y]); } } return out.sort((p, q) => p[0] - q[0]);
}
/** Окно по умолчанию: важные точки должны попасть на рисунок. Отношение высоты к ширине 0,8. */
export function okno(R) {
  if (R.some((r) => r.trig)) return [-2.25 * Math.PI, 2.25 * Math.PI, -1.8 * Math.PI, 1.8 * Math.PI]; let s = 10; for (const r of R) { const v = vid(r); const X = []; const Y = []; if (v === 'pryamaya') { const [b, k = [0, 1]] = r.p; Y.push(ch(b)); if (!nul(k)) { const x = -ch(b) / ch(k); if (Math.abs(x) < 200) X.push(x); } } if (v === 'parabola') { const q = parabola(r.p); X.push(ch(q.x), ...q.korni); Y.push(ch(q.y)); } if (v === 'giperbola') { const g = giperbola(r); X.push(ch(g.m)); Y.push(ch(g.n)); } if (v === 'vert') X.push(ch(r.x)); if (r.krug) { const q = r.krug; const z = Math.sqrt(q.r2); X.push(q.x - z, q.x + z); Y.push(q.y - z, q.y + z); } for (const x of X) s = Math.max(s, Math.abs(x) * 1.15); for (const y of Y) s = Math.max(s, Math.abs(y) * 1.35); }
  s = [10, 15, 20, 30, 50, 100, 200, 500, 1000, 5000, 1e5].find((q) => q >= s) ?? 1e6; return [-s, s, -0.8 * s, 0.8 * s];
}

/* ---------- Тренажёр ---------- */
const sl1 = (a, b) => a + Math.floor(Math.random() * (b - a + 1)); const iz = (a) => a[Math.floor(Math.random() * a.length)]; const nn = (a, b) => { let v; do v = sl1(a, b); while (!v); return v; };
const mt = (n) => String(n).replace('-', '−'); const lin = (k, b) => `y = ${k === 1 ? '' : k === -1 ? '−' : mt(k)}x${b ? ` ${b < 0 ? '−' : '+'} ${Math.abs(b)}` : ''}`;
const odnoYi = (t, r) => { try { const q = razobrat(t); return Boolean(q.p) && q.q.length === r.q.length && [0.7, 2.3, -1.9, 4.1].every((x) => Math.abs(q.f[0](x) - r.f[0](x)) < 1e-9) && q.p.length === r.p.length; } catch { return false; } };
const paraVerna = (t, x, y) => { const m = String(t).replace(/[−–]/g, '-').replace(/(\d),(\d)/g, '$1.$2').match(/-?\d+(\.\d+)?/g); return m?.length === 2 && Math.abs(m[0] - x) < 1e-9 && Math.abs(m[1] - y) < 1e-9; };
const chVerno = (t, x) => { const m = String(t).replace(/[−–]/g, '-').replace(',', '.').match(/^\s*(?:[xyk]\s*=)?\s*(-?\d+(?:\.\d+)?)\s*$/i); return Boolean(m) && Math.abs(m[1] - x) < 1e-9; };
/** Задача: { vopros, formula, verno, otvet, razbor: [строки], ris: { okno, r, tochki } | null, risPosle }. Виды 1–5. */
export function zadachaG(vid0) {
  const v = Number(vid0) || iz([1, 2, 3, 4, 5]); const O = [-7, 7, -7, 7];
  if (v === 1) { const k = nn(-6, 6); const b = nn(-9, 9); const x = nn(-5, 6); if (Math.random() < 0.5) { const r = razobrat(lin(k, b)); return { vopros: `Найдите y при x = ${mt(x)}.`, formula: lin(k, b), verno: (t) => chVerno(t, k * x + b), otvet: mt(k * x + b), razbor: [`y = ${mt(k)} · ${x < 0 ? `(${mt(x)})` : x} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${mt(k * x)} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${mt(k * x + b)}`], ris: null, r }; } const da = Math.random() < 0.5; const y = k * x + b + (da ? 0 : iz([-2, -1, 1, 2, k])); return { vopros: `Проходит ли график через точку (${mt(x)}; ${mt(y)})? Ответьте «да» или «нет».`, formula: lin(k, b), verno: (t) => new RegExp(`^\\s*${y === k * x + b ? 'да' : 'нет'}`, 'i').test(t), otvet: y === k * x + b ? 'да' : 'нет', razbor: [`Подставим x = ${mt(x)}: y = ${mt(k * x + b)}.`, y === k * x + b ? 'Значение совпало, точка лежит на графике.' : `Получилось не ${mt(y)}, точка не лежит на графике.`], ris: null }; }
  if (v === 2) { const k = iz([1, 2, 3, -1, -2, -3]); const b = sl1(-4, 4); const r = razobrat(lin(k, b)); return { vopros: 'Какая функция на рисунке? Запишите формулу.', formula: '', verno: (t) => odnoYi(t, r), otvet: lin(k, b), razbor: [`График – прямая, y = kx + b. Она пересекает ось y в точке (0; ${mt(b)}), значит, b = ${mt(b)}.`, `Сдвинемся на 1 вправо: y ${k > 0 ? 'вырос' : 'уменьшился'} на ${Math.abs(k)}. Поэтому k = ${mt(k)}.`], ris: { okno: O, r, tochki: [{ x: 0, y: b }, { x: 1, y: k + b }] } }; }
  if (v === 3) { const a = iz([1, 1, -1, 2, -2]); const m = nn(-5, 5); const n = sl1(-9, 9); const b = -2 * a * m; const c = a * m * m + n; const fr = `y = ${a === 1 ? '' : a === -1 ? '−' : mt(a)}x^{2} ${b < 0 ? '−' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}x${c ? ` ${c < 0 ? '−' : '+'} ${Math.abs(c)}` : ''}`; return { vopros: 'Найдите вершину параболы. Запишите две координаты.', formula: fr, verno: (t) => paraVerna(t, m, n), otvet: `(${mt(m)}; ${mt(n)})`, razbor: [`x = −b/(2a) = ${mt(-b)}/${a < 0 ? `(${mt(2 * a)})` : 2 * a} = ${mt(m)}`, `y = ${a === 1 ? '' : a === -1 ? '−' : `${mt(a)} · `}${m < 0 ? `(${mt(m)})` : m}^{2} ${b < 0 ? '−' : '+'} ${Math.abs(b)} · ${m < 0 ? `(${mt(m)})` : m}${c ? ` ${c < 0 ? '−' : '+'} ${Math.abs(c)}` : ''} = ${mt(n)}`], ris: null }; }
  if (v === 4) { const a = iz([1, 1, -1]); const m = sl1(-4, 4); const n = a > 0 ? sl1(-5, 2) : sl1(-2, 5); const sk = m ? `(x ${m < 0 ? '+' : '−'} ${Math.abs(m)})^{2}` : 'x^{2}'; const fr = `y = ${a < 0 ? '−' : ''}${sk}${n ? ` ${n < 0 ? '−' : '+'} ${Math.abs(n)}` : ''}`; const r = razobrat(fr.replace(/\^\{2\}/g, '^2')); return { vopros: 'Парабола получена сдвигом графика y = x² или y = −x². Запишите её формулу.', formula: '', verno: (t) => odnoYi(t, r), otvet: fr, razbor: [`Ветви направлены ${a > 0 ? 'вверх, перед скобкой плюс' : 'вниз, перед скобкой минус'}.`, `Вершина в точке (${mt(m)}; ${mt(n)}). Поэтому ${fr}.`], ris: { okno: O, r, tochki: [{ x: m, y: n, c: '#b30062' }] } }; }
  const k = iz([1, 2, 3, 4, 6, -1, -2, -3, -4, -6]); const r = razobrat(`y=${k}/x`); const X = [1, 2, 3].filter((x) => Number.isInteger(k / x)); const x = iz(X); return { vopros: 'На рисунке гипербола y = k/x. Найдите k.', formula: '', verno: (t) => chVerno(t, k), otvet: mt(k), razbor: [`Точка (${x}; ${mt(k / x)}) лежит на графике. k = x · y = ${x} · ${k < 0 ? `(${mt(k / x)})` : k / x} = ${mt(k)}.`, k > 0 ? 'Ветви в I и III четвертях, поэтому k положительное.' : 'Ветви во II и IV четвертях, поэтому k отрицательное.'], ris: { okno: O, r, tochki: [{ x, y: k / x }] } };
}
