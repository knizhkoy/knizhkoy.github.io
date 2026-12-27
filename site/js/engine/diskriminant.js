// Дискриминант и корни квадратного уравнения ax² + bx + c = 0: точно, с корнями из чисел.
import { abs, chislom, drob, koren, korenSlovom, minus, okrugl, plus, tochno, umn, delit } from './schet.js';
import { nod } from './drobi.js';

const U2 = '²'; const Z = (x) => tochno(x); const vSk = (x) => (x[0] < 0n || Z(x).includes('/') ? `(${Z(x)})` : Z(x));
/** «2x² − 3x + 5 = 0». */
export function uravnenie(a, b, c) {
  const ch = (k, x, pervyy) => { if (!k[0]) return ''; const m = k[0] < 0n; const v = [abs(k[0]), k[1]]; const e = v[0] === v[1] && x; return `${pervyy ? (m ? '−' : '') : m ? ' − ' : ' + '}${e ? '' : Z(v)}${x}`; };
  let s = ch(a, `x${U2}`, true); s += ch(b, 'x', !s); s += ch(c, '', !s); return `${s || '0'} = 0`;
}
/** Целые коэффициенты: на что умножили обе части. */
const kCelym = (k) => { const m = k.reduce((q, x) => (q * x[1]) / nod(q, x[1]), 1n); return { m, k: k.map((x) => (x[0] * m) / x[1]) }; };
/** (p ± q√m)/r, сокращённо, строкой. */
function kornyami(p, q, m, r) {
  if (r < 0n) { p = -p; r = -r; } const g = nod(nod(abs(p), q), r); p /= g; q /= g; r /= g;
  const kv = `${q === 1n ? '' : q}√${m}`; const chisl = (z) => (p ? `${p < 0n ? '−' : ''}${abs(p)} ${z} ${kv}` : `${z === '−' ? '−' : ''}${kv}`);
  return ['−', '+'].map((z) => (r === 1n ? chisl(z) : p ? `(${chisl(z)})/${r}` : `${chisl(z)}/${r}`));
}
/** a, b, c – точные дроби. vid: lin | net | odin | dva | vse | pusto. */
export function reshitKv(a, b, c) {
  if (!a[0]) return b[0] ? { vid: 'lin', x: delit([-c[0], c[1]], b) } : { vid: c[0] ? 'pusto' : 'vse' };
  const D = minus(umn(b, b), umn([4n, 1n], umn(a, c))); const dva = umn([2n, 1n], a);
  const out = { D, vershina: [delit([-b[0], b[1]], dva), delit([-D[0], D[1]], umn([4n, 1n], a))], summa: delit([-b[0], b[1]], a), proizv: delit(c, a) };
  if (D[0] < 0n) return { ...out, vid: 'net' };
  if (!D[0]) return { ...out, vid: 'odin', korni: [out.vershina[0]], slovom: [Z(out.vershina[0])], priblizhenno: [okrugl(chislom(out.vershina[0]), 3, true)] };
  const { k, m } = koren(D[0] * D[1]); const kD = { k: drob(k, D[1]), m };
  if (m === 1n) { const [x1, x2] = [delit(minus([-b[0], b[1]], kD.k), dva), delit(plus([-b[0], b[1]], kD.k), dva)]; const po = a[0] > 0n ? [x1, x2] : [x2, x1]; return { ...out, vid: 'dva', korenD: kD, korni: po, slovom: po.map(Z), priblizhenno: po.map((x) => okrugl(chislom(x), 3, true)) }; }
  const c1 = kCelym([a, b, c]); const [A, B, C] = c1.k; const kk = koren(B * B - 4n * A * C); const s = kornyami(-B, kk.k, kk.m, 2n * A); // минус – меньший корень: знаменатель сделали положительным
  // Складываем по модулю, малый корень находим по теореме Виета.
  const q = -(Number(B) + (B < 0n ? -1 : 1) * Math.sqrt(Number(B * B - 4n * A * C))) / 2;
  const chisla = [q / Number(A), Number(C) / q].sort((x, y) => x - y);
  return { ...out, vid: 'dva', korenD: kD, korni: null, slovom: s, priblizhenno: chisla.map((x) => okrugl(x, 3, true)) };
}
/** Решение строками: [[заголовок, строка], …]. */
export function resheniem(a, b, c) {
  const r = reshitKv(a, b, c); const st = [['Уравнение', uravnenie(a, b, c)]];
  if (r.vid === 'vse') return { r, st: [...st, ['Ответ', 'Подходит любое число: слева и справа ноль.']] };
  if (r.vid === 'pusto') return { r, st: [...st, ['Ответ', 'Равенство неверно, корней нет.']] };
  if (r.vid === 'lin') return { r, st: [...st, ['Это линейное уравнение', 'a = 0, поэтому дискриминант не нужен.'], ['Корень', `x = ${vSk([-c[0], c[1]])} : ${vSk(b)} = ${Z(r.x)}`]] };
  st.push(['Коэффициенты', `a = ${Z(a)}, b = ${Z(b)}, c = ${Z(c)}`]);
  const ac = umn([4n, 1n], umn(a, c)); st.push(['Дискриминант', `D = b${U2} − 4ac = ${vSk(b)}${U2} − 4 · ${vSk(a)} · ${vSk(c)} = ${Z(umn(b, b))} ${ac[0] < 0n ? '+' : '−'} ${Z([abs(ac[0]), ac[1]])} = ${Z(r.D)}`]);
  if (r.vid === 'net') return { r, st: [...st, ['Ответ', 'D < 0: действительных корней нет.']] };
  const dva = Z(umn([2n, 1n], a)); const mb = Z([-b[0], b[1]]); const znam = dva.startsWith('−') || dva.includes('/') ? `(${dva})` : dva;
  if (r.vid === 'odin') return { r, st: [...st, ['Корень', `D = 0, корень один: x = −b : (2a) = ${mb} : ${znam} = ${r.slovom[0]}`], ['Ответ', `x = ${r.slovom[0]}`]] };
  const kD = korenSlovom(r.korenD); const vK = kD.includes('/') ? `(${kD})` : kD;
  // В движке корни идут по возрастанию, в решении – по знакам −√D и +√D.
  const poFormule = a[0] < 0n ? [1, 0] : [0, 1];
  if (r.korenD.m === 1n) {
    const [p, q] = ['−', '+'].map((z) => [z, delit((z === '−' ? minus : plus)([-b[0], b[1]], r.korenD.k), umn([2n, 1n], a))]);
    st.push(['Корни', `D > 0, √D = √${tochno(r.D).includes('/') ? `(${Z(r.D)})` : Z(r.D)} = ${kD}`], ...[p, q].map(([z, x], i) => ['', `x${'₁₂'[i]} = (${mb} ${z} ${vK}) : ${znam} = ${Z(x)}`]));
  } else st.push(['Корни', `D > 0, √${tochno(r.D).includes('/') ? `(${Z(r.D)})` : Z(r.D)}${`√${Z(r.D)}` === kD ? ` ≈ ${okrugl(Math.sqrt(chislom(r.D)), 3, true)}` : ` = ${kD}`}, корни не целые – оставляем знак корня`], ...poFormule.map((j, i) => ['', `x${'₁₂'[i]} = ${r.slovom[j]} ≈ ${r.priblizhenno[j]}`]));
  return { r, st: [...st, ['Ответ', poFormule.map((j, i) => `x${'₁₂'[i]} = ${r.slovom[j]}`).join('; ')]] };
}
/** a(x − x₁)(x − x₂) для точных корней. */
export function mnozhiteli(a, r) {
  if (!r.korni) return ''; const sk = (x) => (x[0] ? `(x ${x[0] < 0n ? '+' : '−'} ${Z([abs(x[0]), x[1]])})` : 'x'); const k = a[0] === a[1] ? '' : a[0] === -a[1] ? '−' : Z(a);
  return r.korni.length === 1 ? `${k}${sk(r.korni[0])}${U2}` : `${k}${[...r.korni].sort((x) => (x[0] ? 1 : -1)).map(sk).join('')}`;
}
