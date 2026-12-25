// Решение уравнений с одним неизвестным по шагам: линейные, со скобками и дробями, с x в знаменателе, квадратные. Считает точно, на целых числах любой длины.
// reshit(строка) → { status: resheno | net | lyuboe, shagi: [{ chto, stroki, poyasnenie, pravilo }], zapis, proverka, otvet, korni, bukva }.
// Строка решения – кусочки: слово, { c, z } – дробь, { w, c, z } – смешанное число.
import { nod, vDesyatichnuyu } from './drobi.js';

class Vvod extends Error {}
class Nol extends Error {}
const net = (t) => { throw new Vvod(t); };
const abs = (n) => (n < 0n ? -n : n);

/* ---------- Числа, многочлены и дроби из многочленов ---------- */
const rat = (n, d = 1n) => { if (!d) throw new Nol(); if (d < 0n) { n = -n; d = -d; } const g = nod(n, d) || 1n; if (String(n).length + String(d).length > 400) net('Слишком большие числа.'); return [n / g, d / g]; };
const [Z, O, N] = [rat(0n), rat(1n), rat(-1n)];
const neg = (a) => [-a[0], a[1]];
const add = (a, b) => rat(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const sub = (a, b) => add(a, neg(b));
const mul = (a, b) => rat(a[0] * b[0], a[1] * b[1]);
const div = (a, b) => rat(a[0] * b[1], a[1] * b[0]);
const nul = (a) => a[0] === 0n; const eq = (a, b) => a[0] === b[0] && a[1] === b[1];
const trim = (p) => { while (p.length > 1 && nul(p.at(-1))) p.pop(); return p; };
const pNul = (p) => p.length === 1 && nul(p[0]);
const st = (p) => p.length - 1; // степень
const pAdd = (a, b) => trim(Array.from({ length: Math.max(a.length, b.length) }, (_, i) => add(a[i] ?? Z, b[i] ?? Z)));
const pK = (p, k) => trim(p.map((a) => mul(a, k)));
const pSub = (a, b) => pAdd(a, pK(b, N));
function pMul(a, b) {
  if (pNul(a) || pNul(b)) return [Z];
  if (st(a) + st(b) > 12) net('Слишком высокая степень.');
  const p = Array(a.length + b.length - 1).fill(Z);
  a.forEach((x, i) => b.forEach((y, j) => { p[i + j] = add(p[i + j], mul(x, y)); }));
  return trim(p);
}
function pDel(a, b) {
  if (pNul(b)) throw new Nol();
  let ost = [...a]; let q = [Z];
  while (!pNul(ost) && st(ost) >= st(b)) { const v = Array(st(ost) - st(b) + 1).fill(Z); v[v.length - 1] = div(ost.at(-1), b.at(-1)); q = pAdd(q, v); ost = pSub(ost, pMul(v, b)); }
  return [q, ost];
}
function pNod(a, b) { while (!pNul(b)) [a, b] = [b, pDel(a, b)[1]]; return pNul(a) ? a : pK(a, div(O, a.at(-1))); }
function rf(p, q) { if (pNul(q)) throw new Nol(); const g = pNod(p, q); [p, q] = [pDel(p, g)[0], pDel(q, g)[0]]; const k = div(O, q.at(-1)); return { p: pK(p, k), q: pK(q, k) }; }

/* ---------- Разбор ---------- */
const POHOZHI = { х: 'x', у: 'y', а: 'a', с: 'c', е: 'e', о: 'o', р: 'p', к: 'k', м: 'm', т: 't', в: 'b', н: 'h' };
function lexemy(s) {
  const t = []; let i = 0; const bukvy = new Set();
  s = s.toLowerCase().replace(/[−–]/g, '-').replace(/[·×]/g, '*').replace(/÷/g, ':').replace(/\^\s*2/g, '²');
  while (i < s.length) {
    const h = s.slice(i); let m;
    if ((m = h.match(/^\s+/)));
    else if ((m = h.match(/^(\d+)\s+(\d+)\s*\/\s*(\d+)(?![\d.,])/)) || (m = h.match(/^()(\d+)\s*\/\s*(\d+)(?![\d.,])/))) {
      const [w, c, z] = [BigInt(m[1] || 0), BigInt(m[2]), BigInt(m[3])];
      if (!z) net('Знаменатель дроби не может быть равен нулю.');
      if (m[1] && c >= z) net('В смешанном числе дробная часть должна быть меньше единицы.');
      t.push({ k: 'n', v: rat(w * z + c, z), vid: m[1] ? { w: String(w), c: String(c), z: String(z) } : { c: String(c), z: String(z) } });
    } else if ((m = h.match(/^(\d*)[.,](\d+)/))) t.push({ k: 'n', des: true, v: rat(BigInt(m[1] + m[2]), 10n ** BigInt(m[2].length)), vid: `${m[1] || '0'},${m[2]}` });
    else if ((m = h.match(/^\d+/))) t.push({ k: 'n', v: rat(BigInt(m[0])), vid: String(BigInt(m[0])) });
    else if ((m = h.match(/^[a-zа-яё]/))) { const b = POHOZHI[m[0]] ?? m[0]; if (!/[a-z]/.test(b)) net(`Не понимаю букву «${m[0]}». Обычно неизвестное обозначают x.`); bukvy.add(b); t.push({ k: 'x' }); }
    else if ('()+-*/:=²'.includes(h[0])) { m = [h[0]]; t.push({ k: h[0] }); }
    else net(h[0] === '^' ? 'Здесь решаются уравнения не выше второй степени.' : `Не понимаю знак «${h[0]}».`);
    i += m[0].length;
  }
  if (bukvy.size > 1) net(`В уравнении разные буквы: ${[...bukvy].join(' и ')}. Здесь решаются уравнения с одним неизвестным.`);
  if (!bukvy.size) net('В уравнении нет неизвестного. Обозначьте его буквой x.');
  return [[...t, { k: 'konec' }], [...bukvy][0]];
}
function razobrat(s) {
  if (typeof s !== 'string' || !s.trim()) net('Введите уравнение, например x + 15 = 40.');
  if (s.length > 200) net('Уравнение слишком длинное.');
  const [t, bukva] = lexemy(s); let i = 0; const teper = () => t[i].k;
  function chislo() {
    if (teper() === 'n' || teper() === 'x') return t[i++];
    if (teper() !== '(') net(teper() === ')' ? 'Лишняя закрывающая скобка или нет числа перед ней.' : 'Не хватает числа или буквы.');
    i++; const a = summa(); if (teper() !== ')') net('Не хватает закрывающей скобки.'); i++; return a;
  }
  const stepen = () => { let a = chislo(); while (teper() === '²') { i++; if (a.k === 'sq') net('Здесь решаются уравнения не выше второй степени.'); a = { k: 'sq', a }; } return a; };
  const odno = () => { if (teper() !== '+' && teper() !== '-') return stepen(); const m = t[i++].k === '-'; const a = odno(); return m ? { k: 'neg', a } : a; };
  function proizv() {
    let a = odno();
    while (['*', '/', ':', '(', 'x'].includes(teper())) { const k = teper(); if (k === '(' || k === 'x') a = { k: '*', ryadom: true, a, b: stepen() }; else { i++; a = { k: k === '*' ? '*' : '/', drob: k === '/', a, b: odno() }; } }
    return a;
  }
  function summa() { let a = proizv(); while (teper() === '+' || teper() === '-') a = { k: t[i++].k, a, b: proizv() }; return a; }
  const l = summa(); if (teper() !== '=') net(teper() === 'konec' ? 'В уравнении нужен знак равенства.' : teper() === ')' ? 'Лишняя закрывающая скобка.' : 'Между числами нужен знак действия.');
  i++; const r = summa(); if (teper() !== 'konec') net(teper() === '=' ? 'Знак равенства должен быть один.' : teper() === ')' ? 'Лишняя закрывающая скобка.' : 'Между числами нужен знак действия.');
  return { l, r, bukva, des: t.some((q) => q.des) && !t.some((q) => q.vid?.c), smesh: t.some((q) => q.vid?.w) };
}
const skolko = (t) => (t.k === 'x' ? 1 : t.k === 'n' ? 0 : skolko(t.a) + (t.b ? skolko(t.b) : 0));
const est = (t, k) => t.k === k || !!(t.a && est(t.a, k)) || !!(t.b && est(t.b, k));
function vRf(t, odz) {
  if (t.k === 'n') return { p: [t.v], q: [O] };
  if (t.k === 'x') return { p: [Z, O], q: [O] };
  const a = vRf(t.a, odz);
  if (t.k === 'neg') return { p: pK(a.p, N), q: a.q };
  if (t.k === 'sq') return rf(pMul(a.p, a.p), pMul(a.q, a.q));
  const b = vRf(t.b, odz);
  if (t.k === '*') return rf(pMul(a.p, b.p), pMul(a.q, b.q));
  if (t.k === '/') { if (pNul(b.p)) { if (!skolko(t.b)) net('На ноль делить нельзя.'); throw new Nol(); } if (st(b.p)) odz.push(b.p); return rf(pMul(a.p, b.q), pMul(a.q, b.p)); }
  return rf((t.k === '+' ? pAdd : pSub)(pMul(a.p, b.q), pMul(b.p, a.q)), pMul(a.q, b.q));
}

/* ---------- Корни вида a + b√d ---------- */
const kor = (a, b = Z, d = 0n) => (nul(b) || !d ? { a, b: Z, d: 0n } : { a, b, d });
const qAdd = (x, y) => kor(add(x.a, y.a), add(x.b, y.b), x.d || y.d);
const qMul = (x, y) => { const d = x.d || y.d; return kor(add(mul(x.a, y.a), mul(mul(x.b, y.b), rat(d))), add(mul(x.a, y.b), mul(x.b, y.a)), d); };
const qNeg = (x) => kor(neg(x.a), neg(x.b), x.d);
function qDiv(x, y) { const n = sub(mul(y.a, y.a), mul(mul(y.b, y.b), rat(y.d))); if (nul(n)) throw new Nol(); return qMul(x, kor(div(y.a, n), div(neg(y.b), n), y.d)); }
const qEq = (x, y) => eq(x.a, y.a) && eq(x.b, y.b) && x.d === y.d;
function podstavit(t, x) {
  if (t.k === 'n') return kor(t.v); if (t.k === 'x') return x;
  const a = podstavit(t.a, x); if (t.k === 'neg') return qNeg(a); if (t.k === 'sq') return qMul(a, a);
  const b = podstavit(t.b, x); return t.k === '+' ? qAdd(a, b) : t.k === '-' ? qAdd(a, qNeg(b)) : t.k === '*' ? qMul(a, b) : qDiv(a, b);
}
const kvKoren = (n) => { if (n < 2n) return n; let x = 1n << BigInt(Math.ceil(n.toString(2).length / 2)); for (;;) { const y = (x + n / x) >> 1n; if (y >= x) return x; x = y; } };
/** √n = m√k, k без квадратов. */
function izPodKornya(n) {
  const q = kvKoren(n); if (q * q === n) return [q, 1n];
  let [m, k] = [1n, 1n];
  for (let p = 2n; p * p <= n; p += p === 2n ? 1n : 2n) { if (p > 100000n) net('Под корнем получилось слишком большое число.'); while (n % (p * p) === 0n) { n /= p * p; m *= p; } if (n % p === 0n) { n /= p; k *= p; } }
  return [m, k * n];
}
/** Корни многочлена степени 1 или 2 по возрастанию. */
function korni(p) {
  if (st(p) === 0) return [];
  if (st(p) > 2) net('После упрощения степень выше второй, такие уравнения здесь не решаются.');
  if (st(p) === 1) return [kor(div(neg(p[0]), p[1]))];
  const [c, b, a] = celye(p)[0]; const D = b * b - 4n * a * c;
  if (D < 0n) return []; if (!D) return [kor(rat(-b, 2n * a))];
  const [m, k] = izPodKornya(D);
  return [-m, m].map((q) => (k === 1n ? kor(rat(-b + q, 2n * a)) : kor(rat(-b, 2n * a), rat(q, 2n * a), k)));
}
/** Целые взаимно простые коэффициенты, старший положительный: [коэффициенты, на что умножили]. */
function celye(p) { let d = 1n; let g = 0n; for (const a of p) d = (d / nod(d, a[1])) * a[1]; const q = p.map((a) => a[0] * (d / a[1])); for (const a of q) g = nod(g, a); if (q.at(-1) < 0n) g = -g; return [q.map((a) => a / g), rat(d, g)]; }

/* ---------- Запись ---------- */
function pisar({ des, smesh }) {
  const chislo = (a, celoe = smesh) => { const n = abs(a[0]); const t = vDesyatichnuyu(n, a[1]); return [...(a[0] < 0n ? ['−'] : []), a[1] === 1n || (des && !/[(…]/.test(t)) ? t : celoe && n > a[1] ? { w: String(n / a[1]), c: String(n % a[1]), z: String(a[1]) } : { c: String(n), z: String(a[1]) }]; };
  const skob = (r) => ['(', ...r, ')'];
  const vSk = (r) => (r[0] === '−' ? skob(r) : r);
  function mnogochlen(p) {
    const out = [];
    for (let i = st(p); i >= 0; i--) {
      const k = p[i]; if (nul(k)) continue; const m = k[0] < 0n;
      out.push(...(out.length ? [m ? ' − ' : ' + '] : m ? ['−'] : []));
      const v = m ? neg(k) : k; if (!i || !eq(v, O)) out.push(...chislo(v)); if (i) out.push(i === 1 ? 'x' : 'x²');
    }
    return out.length ? out : ['0'];
  }
  function koren(x) {
    if (!x.d) return chislo(x.a);
    const z = (x.a[1] / nod(x.a[1], x.b[1])) * x.b[1]; const [a, b] = [x.a, x.b].map((q) => q[0] * (z / q[1]));
    const t = `${a ? `${a < 0n ? '−' : ''}${abs(a)} ${b < 0n ? '−' : '+'} ` : b < 0n ? '−' : ''}${abs(b) === 1n ? '' : abs(b)}√${x.d}`;
    return z === 1n ? [t] : !a && b < 0n ? ['−', { c: t.slice(1), z: String(z) }] : [{ c: t, z: String(z) }];
  }
  const ves = (t) => ({ '+': 1, '-': 1, neg: 1, '*': 2, '/': 2, sq: 3 })[t.k] ?? 4;
  /** Выражение; с x – вместо буквы подставлено число. */
  function vyr(t, x) {
    const chast = (q, nado) => { const r = vyr(q, x); return ves(q) < nado || (r[0] === '−' && nado > 1) || (nado > 3 && typeof r[0] === 'object') ? (r[0] === '(' && r.at(-1) === ')' && !r.slice(1, -1).some((c) => c === '(' || c === ')') ? r : skob(r)) : r; };
    if (t.k === 'n') return [t.vid]; if (t.k === 'x') return x ? koren(x) : ['x'];
    if (t.k === 'neg') return ['−', ...chast(t.a, 2)];
    if (t.k === 'sq') return [...chast(t.a, 4), '²'];
    if (t.k === '/' && t.drob) { const r = [vyr(t.a, x), vyr(t.b, x)]; if (r.flat().every((q) => typeof q === 'string')) return [{ c: r[0].join(''), z: r[1].join('') }]; }
    const [a, b] = [chast(t.a, t.k === '+' || t.k === '-' ? 1 : 2), chast(t.b, { '+': 1.5, '-': 2, '*': 3, '/': 3 }[t.k])];
    return [...a, t.ryadom && !x ? '' : { '+': ' + ', '-': ' − ', '*': ' · ', '/': ' : ' }[t.k], ...b].filter((q) => q !== '');
  }
  return { chislo, vSk, skob, mnogochlen, koren, vyr };
}

/* ---------- Решение ---------- */
/** Строка решения одним текстом: чтобы не писать подряд две одинаковые. */
const strok = (q) => q.map((c) => (typeof c === 'string' ? c : `[${c.w ?? ''} ${c.c}/${c.z}]`)).join('').replace(/(\d) · x/g, '$1x');
const chlenov = (s) => (s.match(/ [+−] /g) ?? []).length;
export const PRAVILA = {
  slagaemoe: ['Неизвестное слагаемое', 'Чтобы найти неизвестное слагаемое, нужно из суммы вычесть известное слагаемое.'],
  umenshaemoe: ['Неизвестное уменьшаемое', 'Чтобы найти неизвестное уменьшаемое, нужно к разности прибавить вычитаемое.'],
  vychitaemoe: ['Неизвестное вычитаемое', 'Чтобы найти неизвестное вычитаемое, нужно из уменьшаемого вычесть разность.'],
  mnozhitel: ['Неизвестный множитель', 'Чтобы найти неизвестный множитель, нужно произведение разделить на известный множитель.'],
  delimoe: ['Неизвестное делимое', 'Чтобы найти неизвестное делимое, нужно частное умножить на делитель.'],
  delitel: ['Неизвестный делитель', 'Чтобы найти неизвестный делитель, нужно делимое разделить на частное.'],
};
export function reshit(vvod) {
  try { return reshenie(vvod); } catch (e) { if (e instanceof Vvod) throw new Error(e.message); if (e instanceof Nol) throw new Error('На ноль делить нельзя.'); throw e; }
}
function reshenie(vvod) {
  const u = razobrat(vvod); const W = pisar(u); const { chislo, vSk, mnogochlen, koren, vyr } = W; let { l, r } = u;
  const [shagi, zapis, proverka] = [[], [], []];
  const ravno = (a, b) => [...a, ' = ', ...b];
  const zapisat = (...ryad) => { for (const q of ryad) if (!zapis.length || strok(q) !== strok(zapis.at(-1))) zapis.push(q); };
  const shag = (chto, stroki, poyasnenie, pravilo) => { shagi.push({ chto, stroki, poyasnenie, ...(pravilo ? { pravilo } : {}) }); zapisat(...stroki); };
  zapisat(ravno(vyr(l), vyr(r)));
  const gotovo = (status, k = [], isk = []) => {
    const odno = k.length === 1;
    const otvet = status === 'lyuboe' ? [[`x – любое число${isk.length ? ', кроме ' : ''}`, ...isk.flatMap((x, i) => [...(i ? [' и '] : []), ...koren(x)])]]
      : status === 'net' ? [[kvadrat ? 'Действительных корней нет' : 'Решений нет']] : k.map((x, i) => { const t = x.d ? '' : vDesyatichnuyu(x.a[0], x.a[1]); const v = koren(x); return [odno ? 'x = ' : `x${'₁₂'[i]} = `, ...v, ...(!x.d && !kvadrat && !u.smesh && typeof v.at(-1) !== 'string' && abs(x.a[0]) > x.a[1] ? [' = ', ...chislo(x.a, true)] : []), ...(!x.d && x.a[1] !== 1n && !/[(…]/.test(t) && typeof v.at(-1) !== 'string' ? [` = ${t}`] : [])]; });
    const im = (ryad) => (u.bukva === 'x' ? ryad : ryad.map((q) => (typeof q === 'string' ? q.replaceAll('x', u.bukva) : { ...q, c: q.c.replaceAll('x', u.bukva), z: q.z.replaceAll('x', u.bukva) })));
    return { status, bukva: u.bukva, shagi: shagi.map((q) => ({ ...q, poyasnenie: u.bukva === 'x' ? q.poyasnenie : q.poyasnenie.replaceAll('x', u.bukva), stroki: q.stroki.map(im) })), zapis: zapis.map(im), proverka: proverka.map((q) => ({ ...q, stroki: q.stroki.map(im) })), otvet: otvet.map(im), korni: k };
  };
  let kvadrat = false; const odz = []; let L; let R;
  try { [L, R] = [vRf(l, odz), vRf(r, odz)]; } catch (e) { if (!(e instanceof Nol)) throw e; shag('Проверяем делитель', [zapis[0]], 'Делитель здесь всегда равен нулю, а на ноль делить нельзя. Поэтому решений нет.'); return gotovo('net'); }
  const isk = []; for (const k of odz) for (const x of korni(k)) if (!isk.some((y) => qEq(x, y))) isk.push(x);
  const znam = pMul(L.q, R.q); const sX = st(znam) > 0;
  let p = pSub(pMul(L.p, R.q), pMul(R.p, L.q));
  if (st(p) > 2) { const g = pNod(p, znam); if (st(g)) p = pDel(p, g)[0]; }
  const vse = korni(p);

  /** Неизвестное встречается один раз: идём от последнего действия к первому, как в начальной школе. */
  function poPravilam() {
    const bylo = [shagi.length, zapis.length];
    const nazad = () => { shagi.length = bylo[0]; zapis.length = bylo[1]; return false; };
    let [v, w] = [l, r];
    if (!skolko(l)) { [v, w] = [r, l]; shag('Меняем части местами', [ravno(vyr(v), vyr(w))], 'Так удобнее: неизвестное слева, число справа.'); }
    let c = podstavit(w, kor(Z)).a;
    if (w.k !== 'n' && !(w.k === 'neg' && w.a.k === 'n')) shag('Считаем то, что известно', [ravno(vyr(v), chislo(c))], 'Сначала вычисляем часть, где нет неизвестного.');
    while (v.k !== 'x') {
      if (v.k === 'neg') { c = neg(c); v = v.a; shag('Меняем знаки', [ravno(vyr(v), chislo(c))], 'Обе части умножаем на −1.'); continue; }
      const sleva = skolko(v.a) > 0; const [x, znayu] = sleva ? [v.a, v.b] : [v.b, v.a]; const k = podstavit(znayu, kor(Z)).a; const znak = v.k;
      if (znayu.k !== 'n' && !(znayu.k === 'neg' && znayu.a.k === 'n')) { const n = { k: 'n', v: k, vid: chislo(k) }; if (n.vid.length > 1) return nazad(); [n.vid] = n.vid; v = { ...v, [sleva ? 'b' : 'a']: n }; shag('Считаем то, что известно', [ravno(vyr(v), chislo(c))], 'Известные числа можно посчитать сразу.'); }
      if (nul(k) && (znak === '*' || znak === '/')) return nazad();
      if (znak === '/' && !sleva && nul(c)) return nazad();
      const [tip, a, d, b, otv] = znak === '+' ? ['slagaemoe', c, ' − ', k, sub(c, k)] : znak === '-' ? (sleva ? ['umenshaemoe', c, ' + ', k, add(c, k)] : ['vychitaemoe', k, ' − ', c, sub(k, c)]) : znak === '*' ? ['mnozhitel', c, ' : ', k, div(c, k)] : sleva ? ['delimoe', c, ' · ', k, mul(c, k)] : ['delitel', k, ' : ', c, div(k, c)];
      shag(PRAVILA[tip][0], [ravno(vyr(x), [...chislo(a), d, ...vSk(chislo(b))]), ravno(vyr(x), chislo(otv))], PRAVILA[tip][1], tip);
      v = x; c = otv;
    }
    return true;
  }
  function obshchiy() {
    let [a, b] = [L.p, R.p];
    const [v, nol] = skolko(l) ? [l, r] : [r, l];
    if (nol.k === 'n' && nul(nol.v) && v.k === '*' && !odz.length && [v.a, v.b].every((q) => skolko(q) && st(vRf(q, []).p) === 1)) {
      kvadrat = true;
      shag('Приравниваем к нулю каждый множитель', [[...vyr(v.a), ' = 0 или ', ...vyr(v.b), ' = 0']], 'Произведение равно нулю, когда хотя бы один множитель равен нулю.');
      shag('Решаем два простых уравнения', vse.map((x, i) => [vse.length > 1 ? `x${'₁₂'[i]} = ` : 'x = ', ...koren(x)]), vse.length > 1 ? 'Каждое решаем отдельно. Подходят оба числа.' : 'Оба уравнения дают одно и то же число.');
      return;
    }
    if (odz.length) shag('Записываем, чему x не может быть равен', isk.length ? [[...isk.flatMap((x, i) => [i ? ', x ≠ ' : 'x ≠ ', ...koren(x)])]] : [['x – любое число']], 'На ноль делить нельзя, поэтому значения, при которых делитель равен нулю, исключаем.');
    if (sX) {
      const mn = (q, z) => (st(z) ? [...(st(q) || q[0][0] < 0n ? W.skob(mnogochlen(q)) : eq(q[0], O) ? [] : mnogochlen(q)), ...(st(q) || !eq(q[0], O) ? [' · '] : []), ...W.skob(mnogochlen(z))] : mnogochlen(pMul(q, z)));
      const stroka = ravno(pNul(a) ? ['0'] : mn(a, R.q), pNul(b) ? ['0'] : mn(b, L.q));
      [a, b] = [pMul(a, R.q), pMul(b, L.q)];
      shag('Избавляемся от знаменателей', [stroka], 'Обе части умножаем на знаменатели. При разрешённых значениях x они не равны нулю.');
      if (st(pSub(a, b)) !== st(p)) { [a, b] = [p, [Z]]; }
    }
    const prosto = ravno(mnogochlen(a), mnogochlen(b));
    const bylo = strok(zapis.at(-1)); const skobki = bylo.includes('('); const vyshe = Math.max(st(a), st(b)) > 1;
    if (odz.length && !sX) shag('Сокращаем дробь', [prosto], 'Раскладываем числитель и знаменатель на множители и делим на общий.');
    else if (strok(prosto) !== (sX || !odz.length ? bylo : '')) {
      if (skobki) shag('Раскрываем скобки и приводим подобные', [prosto], vyshe ? 'Каждое слагаемое одной скобки умножаем на каждое слагаемое другой, потом складываем x² с x², x с x, числа с числами.' : 'Умножаем число на каждое слагаемое в скобках, потом складываем числа с числами, а x с x.');
      else if (chlenov(strok(prosto)) < chlenov(bylo)) shag('Приводим подобные слагаемые', [prosto], 'Складываем числа с числами, а x с x.');
      else shag('Записываем короче', [prosto], 'Считаем то, что можно посчитать сразу.');
    }
    if (st(p) < 2) {
      const [xl, xr] = [[Z, ...a.slice(1)], [Z, ...b.slice(1)]].map((q) => trim([...q])); const [cl, cr] = [a[0], b[0]];
      if (!pNul(xr) || !nul(cl)) {
        const leva = [...(pNul(xl) ? [] : mnogochlen(xl)), ...dopisat(pK(xr, N), pNul(xl))]; const prava = [...(nul(cr) ? [] : chislo(cr)), ...dopisat([neg(cl)], nul(cr))];
        shag('Переносим слагаемые', [ravno(leva.length ? leva : ['0'], prava.length ? prava : ['0'])], 'Всё с x собираем слева, числа справа. При переносе через знак «=» меняем знак слагаемого.');
      }
      const [k, c] = [p[1] ?? Z, neg(p[0])];
      if (nul(k)) { shag(nul(c) ? 'Получилось верное равенство' : 'Получилось неверное равенство', [ravno(['0'], chislo(c))], nul(c) ? `Неизвестное исчезло, а равенство верное. Значит, подходит любое число${isk.length ? ', кроме исключённых' : ''}.` : 'Неизвестное исчезло, а равенство неверное. Значит, решений нет.'); return; }
      if (strok(ravno(mnogochlen([Z, k]), chislo(c))) !== strok(zapis.at(-1))) shag('Приводим подобные слагаемые', [ravno(mnogochlen([Z, k]), chislo(c))], 'Считаем отдельно слева и справа.');
      if (eq(k, N)) shag('Меняем знаки', [ravno(['x'], chislo(neg(c)))], 'Обе части умножаем на −1.');
      else if (!eq(k, O)) shag('Делим на число перед x', [ravno(['x'], [...chislo(c), ' : ', ...vSk(chislo(k))]), ravno(['x'], chislo(div(c, k)))], 'Обе части делим на число, которое стоит перед x.');
      return;
    }
    kvadrat = true;
    const izvlech = (k) => {
      if (k[0] < 0n) shagi.push({ chto: 'Проверяем знак', stroki: [ravno(['x²'], chislo(k, false))], poyasnenie: 'Квадрат числа не бывает отрицательным, поэтому действительных корней нет.' });
      else shag('Извлекаем корень', vse.map((x, i) => [`x${'₁₂'[i]} = `, ...koren(x)]), 'Подходят два противоположных числа: у них одинаковый квадрат.');
    };
    if (st(a) === 2 && nul(a[0]) && nul(a[1]) && st(b) === 0 && !nul(b[0])) {
      const k = div(b[0], a[2]);
      if (!eq(a[2], O)) shag('Делим на число перед x²', [ravno(['x²'], [...chislo(b[0]), ' : ', ...vSk(chislo(a[2]))]), ravno(['x²'], chislo(k, false))], 'Обе части делим на число, которое стоит перед x².');
      izvlech(k); return;
    }
    if (!pNul(b)) shag('Переносим всё влево', [ravno(mnogochlen(p), ['0'])], 'Справа оставляем ноль. При переносе через знак «=» меняем знак слагаемого.');
    const [q, mnozh] = celye(p); const [c, bb, aa] = q; const P = q.map((n) => rat(n));
    if (!eq(mnozh, O)) shag('Упрощаем', [ravno(mnogochlen(P), ['0'])], eq(mnozh, N) ? 'Обе части умножаем на −1.' : mnozh[1] === 1n ? `Обе части умножаем на ${mnozh[0]}`.replace('-', '−') + ', чтобы не было дробей.' : `Обе части делим на ${eq([abs(mnozh[0]), 1n], O) ? `${mnozh[0] < 0n ? '−' : ''}${mnozh[1]}` : `${mnozh[0] < 0n ? '−' : ''}${mnozh[1]}/${abs(mnozh[0])}`}.`);
    if (!bb && !c) shag('Находим корень', [ravno(['x²'], ['0']), ravno(['x'], ['0'])], 'Квадрат равен нулю только у нуля.');
    else if (!bb) {
      const k = rat(-c, aa); shag('Оставляем слева x²', [ravno(['x²'], chislo(k, false))], 'Число переносим вправо и делим на число перед x².');
      izvlech(k);
    } else if (!c) shag('Выносим x за скобки', [['x · (', ...mnogochlen(P.slice(1)), ') = 0'], ['x = 0 или ', ...mnogochlen(P.slice(1)), ' = 0'], ...vse.map((x, i) => [`x${'₁₂'[i]} = `, ...koren(x)])], 'Произведение равно нулю, когда хотя бы один множитель равен нулю.');
    else {
      const D = bb * bb - 4n * aa * c; const n = (x) => (x < 0n ? `(−${-x})` : String(x)); const m = (x) => String(x).replace('-', '−');
      shag('Находим дискриминант', [[`D = b² − 4ac = ${n(bb)}² − 4 · ${n(aa)} · ${n(c)} = ${m(D)}`]], `Здесь a = ${m(aa)}, b = ${m(bb)}, c = ${m(c)}. ${D < 0n ? 'Дискриминант отрицательный, действительных корней нет.' : D ? 'Дискриминант больше нуля, значит корней два.' : 'Дискриминант равен нулю, значит корень один.'}`);
      const [q1, q2] = D > 0n ? izPodKornya(D) : [0n, 1n]; const kD = q2 === 1n ? String(q1) : `√${D}`;
      if (D > 0n) shag('Находим корни по формуле', vse.map((x, i) => [`x${'₁₂'[i]} = `, { c: `${m(-bb)} ${'−+'[i]} ${kD}`, z: String(2n * aa) }, ...(q2 === 1n || koren(x).length !== 1 || koren(x)[0].z !== String(2n * aa) ? [' = ', ...koren(x)] : [])]), `Из −b вычитаем корень из D, потом прибавляем его, и каждый раз делим на 2a.${q2 === 1n ? ` √${D} = ${q1}.` : ''}`);
      if (!D) shag('Находим корень по формуле', [['x = ', { c: m(-bb), z: String(2n * aa) }, ' = ', ...koren(vse[0])]], 'Когда D = 0, корень один: −b делим на 2a.');
    }
  }
  /** Перенесённые слагаемые со своими знаками; pervoe – перед ними ничего нет. */
  function dopisat(q, pervoe) { if (pNul(q)) return []; const t = mnogochlen(q); if (pervoe) return t; return t[0] === '−' ? [' − ', ...t.slice(1)] : [' + ', ...t]; }

  if (!(skolko(l) + skolko(r) === 1 && !est(l, 'sq') && !est(r, 'sq') && vse.length === 1 && poPravilam())) obshchiy();
  if (pNul(p)) return gotovo('lyuboe', [], isk);
  const horoshie = [];
  for (const x of vse) {
    if (isk.some((y) => qEq(x, y))) { proverka.push({ da: false, stroki: [['x = ', ...koren(x)]], poyasnenie: 'При этом значении делитель равен нулю, поэтому корень не подходит.' }); continue; }
    const [a, b] = [podstavit(l, x), podstavit(r, x)]; if (!qEq(a, b)) throw new Error('проверка не сошлась');
    horoshie.push(x);
    if (!x.d) { const stroki = [ravno(vyr(l, x), vyr(r, x)), ravno(koren(a), koren(b))]; proverka.push({ da: true, stroki: strok(stroki[0]) === strok(stroki[1]) ? stroki.slice(1) : stroki, poyasnenie: vse.length > 1 ? 'Подставляем корень вместо x. Равенство верное.' : 'Подставляем найденное число вместо x. Равенство верное.' }); }
  }
  return gotovo(horoshie.length ? 'resheno' : 'net', horoshie, isk);
}
