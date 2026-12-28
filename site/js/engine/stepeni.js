// Степени: возведение числа в степень, упрощение произведений и частных со степенями, задачи.
// Одночлен – { znak: 1 | −1, m: Map(буква или простое число → показатель-дробь) }. В строках решения ^{5} – показатель.
import { abs, chislo, delit, desyatichnaya, drob, minus, plus, sravnit, umn } from './schet.js';
import { N, stepen, z } from './progressii.js';

const nol = (x) => x[0] === 0n; const celoe = (x) => x[1] === 1n; const ODIN = N(1);
/** Число с конечной десятичной записью показываем десятичной, пока она не длиннее 22 знаков. */
export const zap = (x) => { const d = desyatichnaya(x); return d && d.length <= 22 ? d : z(x); };
const vSk = (x) => (x[0] < 0n || zap(x).includes('/') || zap(x).includes('^') ? `(${zap(x)})` : zap(x));
const pok = (e) => (e[1] === 1n ? zap(e) : `${e[0] < 0n ? '−' : ''}${abs(e[0])}/${e[1]}`); const stS = (b, e) => (sravnit(e, ODIN) === 0 ? b : `${b}^{${pok(e)}}`);

// ---------- возвести число в степень
export function vStepen(a, n) {
  if (!Number.isInteger(n)) throw Error('Показатель – целое число: 5, 0 или −2.'); const k = Math.abs(n); if (k > 1000 || k * String(abs(a[0]) > a[1] ? abs(a[0]) : a[1]).length > 4000) throw Error('Слишком большая степень. Возьмите показатель поменьше.');
  const shagi = []; const zn = vSk(a); if (nol(a)) { if (n < 0) throw Error('Ноль нельзя возвести в отрицательную степень: пришлось бы делить на ноль.'); if (!n) throw Error('Выражение 0^{0} в школе считают не имеющим смысла.'); return { itog: a, shagi: ['Ноль в любой натуральной степени равен нулю.'] }; }
  if (!n) return { itog: ODIN, shagi: ['Любое число, кроме нуля, в нулевой степени равно 1.'] };
  const v = stepen(a, k); const proizv = (t) => (k === 1 ? t : k <= 10 ? Array(k).fill(t).join(' · ') : `${t} · ${t} · … · ${t} (${k} множ.)`);
  if (n < 0) shagi.push(`Отрицательный показатель – это единица, делённая на степень: ${zn}^{−${k}} = 1 : ${zn}${k === 1 ? '' : `^{${k}}`}`);
  if (a[0] < 0n) shagi.push(`Показатель ${k % 2 ? 'нечётный: минус остаётся' : 'чётный: минус исчезает'}`);
  if (k > 1) { shagi.push(a[1] !== 1n && zap(a).includes('/') ? `${zn}^{${k}} = ${zap([a[0], 1n])[0] === '−' ? `(${zap([a[0], 1n])})` : zap([a[0], 1n])}^{${k}} / ${a[1]}^{${k}} = ${zap(v)}` : `${zn}^{${k}} = ${proizv(zn)} = ${zap(v)}`); }
  const itog = n < 0 ? delit(ODIN, v) : v; if (n < 0) { const dr = `${v[0] < 0n ? '−' : ''}1/${zap([abs(v[0]), v[1]])}`; shagi.push(`1 : ${vSk(v)} = ${zap(v).includes('/') || !celoe(v) ? zap(itog) : zap(itog).includes('/') ? zap(itog) : `${dr} = ${zap(itog)}`}`); } if (k === 1 && n > 0) shagi.push('Первая степень числа – само число.');
  return { itog, shagi };
}

// ---------- разбор выражения
const VERH = '⁰¹²³⁴⁵⁶⁷⁸⁹'; const KIR = { а: 'a', в: 'b', с: 'c', е: 'e', к: 'k', м: 'm', н: 'n', о: 'o', р: 'p', т: 't', у: 'y', х: 'x' };
const nepon = (t) => { throw Error(`Не понимаю «${t}». Пишите так: a^5 * a^3 : a^2. Подойдут буквы, числа, скобки, умножение и деление.`); };
/** Дерево: { t: 'chislo', v } | { t: 'bukva', v } | { t: 'step', a, e } | { t: 'proizv', deti: [{ x, op }] } | { t: 'minus', a }. */
export function razobrat(tekst) {
  const s = String(tekst).toLowerCase().replace(/[аveксеймнортух]/g, (c) => KIR[c] ?? c).replace(/[ав]/g, (c) => KIR[c]).replace(/[−–—‑]/g, '-').replace(/(⁻?[⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, (q) => `^(${[...q].map((c) => (c === '⁻' ? '-' : VERH.indexOf(c))).join('')})`).replace(/\*\*/g, '^').replace(/[*×⋅•∙·]/g, '·').replace(/[÷/]/g, ':').replace(/\s+/g, '').replace(/=.*$/, '');
  if (!s) throw Error('Впишите выражение, например a^5 * a^3 : a^2.'); if (s.length > 80) throw Error('Выражение слишком длинное: до 80 знаков.'); let i = 0;
  const cel = () => { const m = /^\d+/.exec(s.slice(i)); if (!m) nepon(s.slice(i, i + 6) || 'конец'); i += m[0].length; if (m[0].length > 4) throw Error('Показатель слишком большой.'); return BigInt(m[0]); };
  function pokazatel() { const sk = s[i] === '('; if (sk) i++; let zn = 1n; if (s[i] === '-') { zn = -1n; i++; } else if (s[i] === '+') i++; const a = cel(); let b = 1n; if (sk && s[i] === ':') { i++; b = cel(); if (!b) throw Error('На ноль делить нельзя.'); } if (sk && s[i++] !== ')') throw Error('Закройте скобку в показателе степени.'); return drob(zn * a, b); }
  function atom() {
    const c = s[i]; if (c === '(') { i++; const x = proizv(); if (s[i] === '+' || s[i] === '-') throw Error('Внутри скобок пока только умножение и деление. Для (a + b)² есть формулы сокращённого умножения.'); if (s[i++] !== ')') throw Error('Не хватает закрывающей скобки.'); return x; }
    const m = /^\d+(?:[.,]\d+)?/.exec(s.slice(i)); if (m) { i += m[0].length; if (m[0].length > 9) throw Error('Число слишком большое: до 9 цифр.'); return { t: 'chislo', v: chislo(m[0]), s: m[0].replace('.', ',') }; }
    if (/[a-z]/.test(c ?? '')) { i++; return { t: 'bukva', v: c }; } return nepon(s.slice(i, i + 8) || 'конец строки');
  }
  function mnozh() { let x = atom(); while (s[i] === '^') { i++; x = { t: 'step', a: x, e: pokazatel() }; } return x; }
  /** Подряд без знака: 2ab² – один множитель. */
  function slitno() { const d = [{ x: mnozh(), op: '·' }]; while (i < s.length && /[a-z0-9(]/.test(s[i])) d.push({ x: mnozh(), op: '·' }); return d.length === 1 ? d[0].x : { t: 'proizv', deti: d, slitno: true }; }
  function proizv() { let zn = false; while (s[i] === '-' || s[i] === '+') { if (s[i] === '-') zn = !zn; i++; } const d = [{ x: slitno(), op: '·' }]; while (s[i] === '·' || s[i] === ':') { const op = s[i++]; let mn = false; if (s[i] === '-') { mn = true; i++; } const x = slitno(); d.push({ x: mn ? { t: 'minus', a: x } : x, op }); } const r = d.length === 1 ? d[0].x : { t: 'proizv', deti: d }; return zn ? { t: 'minus', a: r } : r; }
  const r = proizv(); if (i < s.length) { if (s[i] === '+' || s[i] === '-') throw Error('Со сложением и вычитанием степени не упрощают: показатели складывают только при умножении.'); if (s[i] === ')') throw Error('Лишняя закрывающая скобка.'); nepon(s.slice(i, i + 8)); } return r;
}
const e1 = (e) => sravnit(e, ODIN) === 0;
/** Дерево обратно в строку с ^{…}. */
export function strokoy(x) {
  if (x.t === 'chislo') return x.s; if (x.t === 'bukva') return x.v; if (x.t === 'minus') return `−${strokoy(x.a)}`;
  if (x.t === 'step') { const a = strokoy(x.a); return `${x.a.t === 'chislo' || x.a.t === 'bukva' ? a : `(${a})`}^{${pok(x.e)}}`; }
  return x.deti.map((d, i) => { const t = strokoy(d.x); const u = d.x.t === 'minus' || (d.x.t === 'proizv' && !d.x.slitno) ? `(${t})` : t; return i ? `${x.slitno ? '' : ` ${d.op} `}${u}` : u; }).join('');
}

// ---------- счёт
function prostye(n) { const o = []; for (let p = 2n; p * p <= n; p++) { let k = 0; while (n % p === 0n) { n /= p; k++; } if (k) o.push([String(p), k]); } if (n > 1n) o.push([String(n), 1]); return o; }
const dob = (m, k, e) => { const v = plus(m.get(k) ?? N(0), e); if (nol(v)) m.delete(k); else m.set(k, v); };
export function schitat(x) {
  if (x.t === 'bukva') return { znak: 1, m: new Map([[x.v, ODIN]]) };
  if (x.t === 'chislo') { if (nol(x.v)) throw Error('С нулём упрощать нечего: произведение равно нулю, а делить на ноль нельзя.'); const m = new Map(); for (const [p, k] of prostye(x.v[0])) dob(m, p, N(k)); for (const [p, k] of prostye(x.v[1])) dob(m, p, N(-k)); return { znak: 1, m }; }
  if (x.t === 'minus') { const r = schitat(x.a); return { ...r, znak: -r.znak }; }
  if (x.t === 'step') { const r = schitat(x.a); if (r.znak < 0 && !celoe(x.e)) throw Error('Дробную степень берут только от положительных чисел.'); const m = new Map(); for (const [k, e] of r.m) { const v = umn(e, x.e); if (!nol(v)) m.set(k, v); } return { znak: r.znak < 0 && x.e[0] % 2n !== 0n ? -1 : 1, m }; }
  const m = new Map(); let znak = 1; for (const d of x.deti) { const r = schitat(d.x); znak *= r.znak; for (const [k, e] of r.m) dob(m, k, d.op === ':' ? [-e[0], e[1]] : e); } return { znak, m };
}
const cifra = (k) => /\d/.test(k); const po = (a, b) => (cifra(a) && cifra(b) ? Number(a) - Number(b) : a < b ? -1 : 1);
/** Числовая часть: { chislo: дробь или null, step: 'строка степеней' }. */
function chislovaya(o) { const pr = [...o.m].filter(([k]) => cifra(k)).sort((a, b) => po(a[0], b[0])); const step = pr.map(([k, e]) => (e1(e) ? k : `${k}^{${pok(e)}}`)).join(' · '); let c = ODIN; for (const [k, e] of pr) { if (!celoe(e) || abs(e[0]) * BigInt(k.length) > 60n) return { chislo: null, step }; const v = stepen([BigInt(k), 1n], Number(abs(e[0]))); c = e[0] < 0n ? delit(c, v) : umn(c, v); } return { chislo: c, step }; }
const bukvy = (o, f = () => true) => [...o.m].filter(([k, e]) => !cifra(k) && f(e)).sort((a, b) => po(a[0], b[0])); const bs = (a) => a.map(([k, e]) => (e1(e) ? k : `${k}^{${pok(e)}}`)).join('');
/** Одночлен строкой: 6a^{4}b^{2}. */
export function slovom(o) { const { chislo: c, step } = chislovaya(o); const b = bs(bukvy(o)); const zn = o.znak < 0 ? '−' : ''; if (!c) return `${zn}${step}${b ? ` · ${b}` : ''}`; const t = zap(c); return zn + (b ? (e1(c) ? b : t.includes('/') ? `${t} · ${b}` : t + b) : t); }
/** То же без отрицательных показателей: b^{2} / a^{3}; если их нет – ''. */
export function drobyu(o) {
  const n = bukvy(o, (e) => e[0] < 0n); const { chislo: c } = chislovaya(o); if (!n.length || !c) return ''; const v = bs(bukvy(o, (e) => e[0] > 0n)); const nz = bs(n.map(([k, e]) => [k, [-e[0], e[1]]])); const A = abs(c[0]); const B = c[1];
  const verh = `${A === 1n && v ? '' : A}${v}`; const niz = `${B === 1n ? '' : B}${nz}`; return `${o.znak < 0 ? '−' : ''}${verh}/${niz.length > 1 && /[a-z\d}][a-z]/.test(niz) ? `(${niz})` : niz}`;
}
const koren = (o) => { const d = [...o.m].filter(([, e]) => !celoe(e)); return d.length === 1 && o.m.size === 1 && d[0][1][0] > 0n ? `${d[0][1][1] === 2n ? '√' : `^{${d[0][1][1]}}√`}${d[0][1][0] === 1n ? d[0][0] : `(${d[0][0]}^{${d[0][1][0]}})`}` : ''; };
const zn = (e, op) => (op === ':' ? [-e[0], e[1]] : e);
/** Упростить: { vyr, itog, drob, koren, shagi }. */
export function uprostit(tekst) {
  const x = razobrat(tekst); const o = schitat(x); const shagi = []; const vyr = strokoy(x); const itog = slovom(o);
  let koren0 = x; let zMinus = false; if (x.t === 'minus') { koren0 = x.a; zMinus = true; }
  const deti = (koren0.t === 'proizv' ? koren0.deti : [{ x: koren0, op: '·' }]).flatMap((d) => (d.x.t === 'proizv' && d.x.slitno ? d.x.deti.map((q) => ({ x: q.x, op: d.op })) : [d]));
  // 1. скобки в степени
  for (const { x: d } of deti) if (d.t === 'step' && d.a.t !== 'bukva' && d.a.t !== 'chislo') {
    const v = strokoy(d); const r = schitat(d); const q = d.a.t === 'step' || (d.a.t === 'proizv' && d.a.deti.length === 1); const chislennaya = d.a.t === 'step' && d.a.a.t === 'chislo'; const chast = d.a.t === 'proizv' && d.a.deti.some((c) => c.op === ':'); const rs = chislennaya ? stS(d.a.a.s, umn(d.a.e, d.e)) : (chast && drobyu(r)) || slovom(r);
    shagi.push(q ? `${v} = ${rs}: показатели перемножаем, ${pok(d.a.e)} · ${d.e[0] < 0n ? `(${pok(d.e)})` : pok(d.e)} = ${pok(umn(d.a.e, d.e))}` : `${v} = ${rs}: в степень возводим ${d.a.t === 'minus' ? 'и число, и знак' : chast ? 'и числитель, и знаменатель' : 'каждый множитель'}`);
  } else if (d.t === 'proizv' || d.t === 'minus') { const v = strokoy(d); const r = slovom(schitat(d)); if (d.t === 'proizv' && v !== r) shagi.push(`${v} = ${r}`); }
  // 2. числа
  const ch = deti.map(({ x: d, op }) => { const osn = d.t === 'step' && d.a.t === 'chislo' ? d.a : d.t === 'chislo' ? d : d.t === 'step' && d.a.t === 'step' && d.a.a.t === 'chislo' ? d.a.a : null; return osn && { osn, e: d.t === 'chislo' ? ODIN : d.a.t === 'step' ? umn(d.a.e, d.e) : d.e, op, s: strokoy(d) }; }).filter(Boolean);
  const cislo = chislovaya(o); const odnoOsn = ch.length > 1 && ch.every((c) => c.osn.s === ch[0].osn.s); const odnaStep = ch.length > 1 && !odnoOsn && !e1(ch[0].e) && ch[0].op === '·' && ch.every((c) => sravnit(c.e, ch[0].e) === 0); let svyorn = '';
  if (ch.length > 1 && odnoOsn) { const e = ch.reduce((a, c) => plus(a, zn(c.e, c.op)), N(0)); svyorn = nol(e) || e1(e) ? '' : stS(ch[0].osn.s, e); shagi.push(`Основание ${ch[0].osn.s}: ${summoy(ch.map((c) => zn(c.e, c.op)))} = ${pok(e)}, получаем ${nol(e) ? `${ch[0].osn.s}^{0} = 1` : stS(ch[0].osn.s, e)}`); } else if (odnaStep) { const v = ch.reduce((a, c, i) => (i ? (c.op === ':' ? delit : umn)(a, c.osn.v) : c.osn.v), ODIN); svyorn = `${vSk(v)}^{${pok(ch[0].e)}}`; shagi.push(`Показатели одинаковые: ${ch.map((c, i) => `${i ? ` ${c.op} ` : ''}${stS(c.osn.s, c.e)}`).join('')} = (${ch.map((c, i) => `${i ? ` ${c.op} ` : ''}${c.osn.s}`).join('')})^{${pok(ch[0].e)}} = ${svyorn}`); } else if (ch.length > 1) {
    const obshch = new Set(); const vid = new Map(); for (const c of ch) for (const [p] of prostye(c.osn.v[0]).concat(prostye(c.osn.v[1]))) { if (vid.has(p) && vid.get(p) !== c) obshch.add(p); vid.set(p, c); }
    const slozhnye = ch.some((c) => !e1(c.e)); if (obshch.size && slozhnye) { for (const c of ch) { const r = chislovaya(schitat({ t: 'step', a: c.osn, e: c.e })); const v = e1(c.e) ? c.osn.s : `${c.osn.s}^{${pok(c.e)}}`; if (r.step !== v && r.step) shagi.push(`Разложим: ${v} = ${r.step}`); } for (const p of [...new Set([...vid.keys()])].sort(po)) { const e = ch.map((c) => zn(umn(schitat(c.osn).m.get(p) ?? N(0), c.e), c.op)).filter((q) => !nol(q)); if (e.length > 1) { const it = e.reduce(plus, N(0)); shagi.push(`Основание ${p}: ${summoy(e)} = ${pok(it)}, получаем ${nol(it) ? `${p}^{0} = 1` : stS(p, it)}`); } } } else if (cislo.chislo) shagi.push(`Числа: ${ch.map((c, i) => `${i ? ` ${c.op} ` : c.op === ':' ? '1 : ' : ''}${e1(c.e) ? c.osn.s : `${c.osn.s}^{${pok(c.e)}}`}`).join('')} = ${zap(cislo.chislo)}`);
  }
  // 3. буквы
  for (const b of [...new Set(deti.flatMap(({ x: d }) => [...schitat(d).m.keys()].filter((k) => !cifra(k))))].sort()) { const e = deti.map(({ x: d, op }) => { const v = schitat(d).m.get(b); return v ? zn(v, op) : null; }).filter(Boolean); if (e.length > 1) { const it = e.reduce(plus, N(0)); shagi.push(`${b}: ${summoy(e)} = ${pok(it)}, получаем ${nol(it) ? `${b}^{0} = 1` : e1(it) ? b : `${b}^{${pok(it)}}`}`); } }
  if (zMinus || deti.some(({ x: d }) => schitat(d).znak < 0)) shagi.push(`Знак: минусов ${[zMinus, ...deti.map(({ x: d }) => schitat(d).znak < 0)].filter(Boolean).length % 2 ? 'нечётное число, ответ с минусом' : 'чётное число, ответ без минуса'}`);
  if (cislo.chislo && !bukvy(o).length && shagi.length) { const vse = ch.length === deti.length; const s1 = vse ? svyorn || (ch.length > 1 && !odnoOsn && cislo.step.includes('^') ? cislo.step : ch.length === 1 && !e1(ch[0].e) ? stS(ch[0].osn.s, ch[0].e) : '') : deti.length > 1 ? deti.map(({ x: d, op }, i) => { const t = strokoy(d); return `${i ? ` ${op} ` : ''}${/[(]/.test(t) || d.t === 'proizv' ? slovom(schitat(d)) : t}`; }).join('') : ''; const zn1 = o.znak < 0 && vse ? '−' : ''; if (s1 && s1 !== itog && !shagi.at(-1).endsWith(` = ${itog}`)) shagi.push(`${zn1}${s1} = ${itog}`); }
  const dr = drobyu(o); if (dr) shagi.push(`Без отрицательного показателя: ${itog} = ${dr}`); const kr = koren(o); if (kr) shagi.push(`${itog} = ${kr}`);
  if (!shagi.length && deti.length === 1 && deti[0].x.t === 'step' && nol(deti[0].x.e)) shagi.push('Любое число, кроме нуля, в нулевой степени равно 1.'); if (!shagi.length) shagi.push(vyr === itog ? 'Выражение уже в самом простом виде.' : `${vyr} = ${itog}`);
  return { vyr, itog, drob: dr, koren: kr, shagi, odnochlen: o };
}
const summoy = (a) => a.map((e, i) => (i ? (e[0] < 0n ? ` − ${pok([-e[0], e[1]])}` : ` + ${pok(e)}`) : pok(e))).join('');
export const raven = (a, b) => a.znak === b.znak && a.m.size === b.m.size && [...a.m].every(([k, e]) => b.m.has(k) && sravnit(e, b.m.get(k)) === 0);

// ---------- задачи
const cel = (r, a, b) => a + Math.floor(r() * (b - a + 1)); const iz = (r, a) => a[Math.floor(r() * a.length)]; const M = (n) => String(n).replace('-', '−'); const st = (b, e) => (e === 1 ? b : `${b}^{${M(e)}}`);
/** Свойства степеней: вопрос, ответ, решение. Ответ – число (показатель или значение). */
export function zadachaS(uroven, r = Math.random) {
  const u = Number(uroven); const b = iz(r, ['a', 'b', 'c', 'x', 'y', 'm', 'n']); let v; let pokaz = true;
  if (u === 1) { const x = cel(r, 2, 9); const y = cel(r, 1, 8); const w = cel(r, 2, 6); v = iz(r, [() => `${st(b, x)} · ${st(b, y)}`, () => `${st(b, x + y)} : ${st(b, y)}`, () => `${st(b, x)} · ${st(b, y)} · ${st(b, w)}`, () => `${st(b, x + w)} · ${st(b, y)} : ${st(b, w)}`])(); }
  else if (u === 2) { const x = cel(r, 2, 6); const y = cel(r, 2, 5); const w = cel(r, 1, 7); v = iz(r, [() => `(${st(b, x)})^{${y}}`, () => `(${st(b, x)})^{${y}} · ${st(b, w)}`, () => `(${st(b, x)})^{${y}} : ${st(b, Math.min(w, x * y - 1))}`, () => `(${st(b, x)})^{${y}} · (${st(b, w + 1)})^{2}`])(); }
  else if (u === 3) { pokaz = false; const p = iz(r, [2, 2, 3, 5, 10, 7]); const it = p === 2 ? cel(r, 1, 5) : p === 3 ? cel(r, 1, 4) : cel(r, 1, 2); const x = cel(r, 3, 9); const y = cel(r, 2, 7); v = iz(r, [() => `${st(p, x + it)} : ${st(p, x)}`, () => `${st(p, x)} · ${st(p, y)} : ${st(p, Math.max(1, x + y - it))}`, () => `(${st(p, 2)})^{${y}} : ${st(p, Math.max(1, 2 * y - it))}`, () => { const [q, w] = iz(r, [[2, 5], [4, 25], [20, 5], [50, 2]]); const e = cel(r, 2, q === 2 ? 4 : 2); return `${q}^{${e}} · ${w}^{${e}}`; }])(); }
  else if (u === 4) { pokaz = false; v = iz(r, [() => { const y = cel(r, 3, 6); return `8 · ${st(2, y)} : ${2 ** cel(r, 2, 4)}`; }, () => `9^{${cel(r, 2, 4)}} : 27`, () => `25^{${cel(r, 2, 3)}} : 5^{${cel(r, 2, 4)}}`, () => `4^{${cel(r, 3, 5)}} : 2^{${cel(r, 3, 6)}}`, () => `16^{2} : 4^{${cel(r, 2, 3)}}`, () => `81 · 3^{${cel(r, 2, 4)}} : 9^{${cel(r, 2, 3)}}`, () => `10^{${cel(r, 4, 6)}} : (2^{3} · 5^{3})`])(); }
  else { const x = cel(r, 2, 7); const y = cel(r, 1, 6); const e = cel(r, 1, 4); const k = iz(r, [2, 3, 4, 5, 10]); if (r() < 0.6) v = iz(r, [() => `${st(b, x)} · ${st(b, -y)}`, () => `${st(b, x)} : ${st(b, -y)}`, () => `(${st(b, -y)})^{${M(-e)}}`, () => `${st(b, -x)} · ${st(b, -y)}`])(); else { pokaz = false; v = iz(r, [() => `${k}^{−${k > 4 ? cel(r, 1, 2) : cel(r, 1, 3)}}`, () => `${cel(r, 3, 99)}^{0}`, () => `${k}^{${x}} · ${k}^{−${x}}`, () => `${k}^{${x}} : ${k}^{${x + 1}}`])(); } }
  const q = uprostit(v.replace(/\{/g, '(').replace(/\}/g, ')').replace(/−/g, '-')); const buk = bukvy(q.odnochlen); const x = pokaz ? (buk[0]?.[1] ?? N(0)) : chislovaya(q.odnochlen).chislo;
  return { vopros: pokaz ? `${v} = ${b}^{?}. Какой показатель?` : `Вычислите: ${v}`, chislo: x, otvet: pokaz ? `${pok(x)}, то есть ${v} = ${nol(x) ? '1' : q.itog}` : zap(x), shagi: q.shagi, verno: (t) => { const n = chislo(String(t).toLowerCase().replace(/^\s*[a-zа-я]\s*\^?\s*\(?/, '').replace(/\)$/, '').replace(/(\d)\s+(?=\d{3}(?!\d))/g, '$1')); return !!n && sravnit(n, x) === 0; } };
}
/** Таблица степеней: значение, показатель, отрицательные и дробные основания. */
export function zadachaT(uroven, r = Math.random) {
  const u = Number(uroven); const P = { 2: 10, 3: 6, 4: 5, 5: 4, 6: 4, 7: 3, 8: 3, 9: 3, 10: 7 }; let a; let n;
  if (u === 1) { a = N(iz(r, [2, 2, 3, 5])); n = cel(r, 2, P[a[0]]); } else if (u === 2 || u === 3) { a = N(iz(r, u === 3 ? [2, 2, 3, 4, 5, 10] : [4, 6, 7, 8, 9, 10])); n = cel(r, 2, P[a[0]]); } else { a = iz(r, [N(-2), N(-3), N(-1), N(-10), drob(1n, 2n), drob(2n, 3n), drob(1n, 10n), drob(3n, 2n), drob(1n, 5n)]); n = cel(r, 2, a[1] === 1n ? 5 : 3); }
  const q = vStepen(a, n); if (u === 3) return { vopros: `${zap(a)}^{?} = ${zap(q.itog)}. Какой показатель?`, chislo: N(n), otvet: String(n), shagi: q.shagi, verno: (t) => t.trim() === String(n) };
  return { vopros: `${vSk(a)}^{${n}} = ?`, chislo: q.itog, otvet: zap(q.itog), shagi: q.shagi, verno: (t) => { const v = chislo(t.replace(/(\d)\s+(?=\d{3}(?!\d))/g, '$1')); return !!v && sravnit(v, q.itog) === 0; } };
}
export { minus };
