// Решатель уравнений: корни, запись по-школьному и проверка, что каждая строка решения верна при найденном корне.
import test from 'node:test';
import assert from 'node:assert/strict';
import { reshit, PRAVILA } from '../site/js/engine/uravneniya.js';

/** Считает строку решения: кусочки, вместо x – число. Свой маленький разбор, чтобы не проверять решатель им же. */
function schitat(ryad, x) {
  const t = [];
  for (const q of ryad) {
    if (typeof q !== 'string') { t.push(Number(q.w ?? 0) + schitat([q.c], x) / schitat([q.z], x)); continue; }
    for (const [k] of q.matchAll(/\d+(?:,\d+)?|\S/g)) t.push(/^\d/.test(k) ? Number(k.replace(',', '.')) : /[a-z]/.test(k) ? x : k);
  }
  let i = 0;
  const chislo = () => { const k = t[i++]; let v; if (typeof k === 'number') v = k; else if (k === '√') v = Math.sqrt(t[i++]); else if (k === '−') return -mnozh(); else { assert.equal(k, '(', JSON.stringify(ryad)); v = summa(); assert.equal(t[i++], ')'); } while (t[i] === '²') { i++; v *= v; } return v; };
  const mnozh = () => { let v = chislo(); while (i < t.length && !['+', '−', ')'].includes(t[i])) { if (t[i] === '·') { i++; v *= chislo(); } else if (t[i] === ':') { i++; v /= chislo(); } else v *= chislo(); } return v; };
  const summa = () => { let v = mnozh(); while (t[i] === '+' || t[i] === '−') v = t[i++] === '+' ? v + mnozh() : v - mnozh(); return v; };
  const v = summa(); assert.equal(i, t.length, JSON.stringify(ryad)); return v;
}
const poZnaku = (ryad, znak) => ryad.reduce((a, q) => { if (typeof q !== 'string') { a.at(-1).push(q); return a; } q.split(znak).forEach((k, i) => { if (i) a.push([]); if (k) a.at(-1).push(k); }); return a; }, [[]]);
const blizko = (a, b) => Math.abs(a - b) < 1e-8 * Math.max(1, Math.abs(a), Math.abs(b));
const vernoLi = (ryad, x) => { const c = poZnaku(ryad, '=').map((q) => schitat(q, x)); return c.every((v) => blizko(v, c[0])); };
const vChislo = (k) => Number(k.a[0]) / Number(k.a[1]) + (Number(k.b[0]) / Number(k.b[1])) * Math.sqrt(Number(k.d));

function proverit(s, r) {
  const x = r.korni.map(vChislo); const tekst = (q) => q.map((c) => (typeof c === 'string' ? c : `${c.c}/${c.z}`)).join('');
  for (const q of [...r.zapis, ...r.shagi.flatMap((h) => h.stroki)]) {
    const t = tekst(q); if (t.includes('≠') || t.startsWith('D')) continue;
    const m = t.match(/^x([₁₂]) = /); const tochki = r.status === 'lyuboe' ? [0.37, 5.21] : m ? [x['₁₂'.indexOf(m[1])]] : x;
    const chistaya = m ? ['x', ...[q[0].slice(2), ...q.slice(1)]] : q;
    for (const v of tochki) assert.ok(poZnaku(chistaya, ' или ').some((c) => vernoLi(c, v)), `${s}: неверная строка «${t}» при x = ${v}`);
  }
  for (const q of r.proverka.filter((p) => p.da)) for (const c of q.stroki) assert.ok(vernoLi(c, 0), `${s}: проверка ${tekst(c)}`);
  for (let i = 1; i < r.zapis.length; i++) assert.notEqual(tekst(r.zapis[i]), tekst(r.zapis[i - 1]), `${s}: повтор строки`);
}
const imya = (k) => (k.d ? `${k.a.join('/')}+${k.b.join('/')}√${k.d}` : k.a[1] === 1n ? `${k.a[0]}` : k.a.join('/'));
function odno(s, zhdem, status = zhdem.length ? 'resheno' : 'net') {
  const r = reshit(s); assert.equal(r.status, status, s); assert.deepEqual(r.korni.map(imya), zhdem.map(String), s); proverit(s, r); return r;
}

test('линейные уравнения: корень и каждая строка решения', () => {
  for (const [s, x] of [['x+5=12', 7], ['x-9=4', 13], ['15-x=7', 8], ['5x=35', 7], ['x · 4=28', 7], ['x:4=6', 24], ['12:x=3', 4], ['11=x', 11], ['3 + x=2', -1], ['-x=7', -7], ['−х=−1', 1], ['2(x + 1)=10', 4],
    ['3(x+1)=2x+9', 6], ['3x+2x=20', 4], ['2x-5=x+7', 12], ['2(x-3)+4=10', 6], ['3(2x+1)-x=18', 3], ['(x+2):5=3', 13], ['20:(x+1)=4', 4], ['3×х−2=7', 3], ['4*X=8', 2], ['x ÷ 3 = 9', 27], ['7=2x+1', 3], ['2x+3=2', '-1/2'], ['2x=1/3', '1/6'],
    ['x+3/4=1', '1/4'], ['x-0,3=0,2', '1/2'], ['0.25*x=3', 12], ['x:0,5=4', 2], ['1 1/2 + x = 2', '1/2'], ['1/2x=3', 6], ['(2/3)x=4', 6], ['x:3/4=8', 6], ['3/4:x=3/8', 2], ['x/(1/2)=6', 3], ['x:12:3=1', 36], ['x=-1 1/3', '-4/3'], ['.5x=1', 2],
    ['2(x+1)-3(x-2)=9', -1], ['9007199254740993+x=9007199254740997', 4], ['x=2^2+3', 7], ['x = 12345678901234567890', '12345678901234567890'], ['60-(x+4)=20', 36], ['x-12=7*4', 40], ['x/12=3/4', 9], ['y+3=5', 2]]) odno(s, [x]);
});
test('квадратные уравнения', () => {
  for (const [s, x] of [['x²=9', [-3, 3]], ['x²=0', [0]], ['x²=-1', []], ['x²=2', ['0/1+-1/1√2', '0/1+1/1√2']], ['x²+2x-1=0', ['-1/1+-1/1√2', '-1/1+1/1√2']], ['2x²=3', ['0/1+-1/2√6', '0/1+1/2√6']], ['x²=9/4', ['-3/2', '3/2']], ['x²-5x+6=0', [2, 3]], ['x²+4x+4=0', [-2]],
    ['x²+x+1=0', []], ['x²-3x=0', [0, 3]], ['-x²+4=0', [-2, 2]], ['(x+2)^2=9', [-5, 1]], ['x²=(2x-1)²', ['1/3', 1]], ['(1/2)x²-2=0', [-2, 2]], ['(x+1)(x-2)=0', [-1, 2]], ['x(x-3)=0', [0, 3]], ['0,5x²+0,5x-1=0', [-2, 1]], ['2x²+2x-1=0', ['-1/2+-1/2√3', '-1/2+1/2√3']], ['2x²-7x+3=0', ['1/2', 3]]]) odno(s, x);
});
test('x в делителе: лишние корни отбрасываются', () => {
  for (const [s, x, st] of [['12:x=3', [4]], ['0:x=0', [], 'lyuboe'], ['0:x=1', []], ['12:x=0', []], ['x/x=1', [], 'lyuboe'], ['x/x=2', []], ['(x²-1)/(x-1)=2', []], ['(x²-1)/(x-1)=3', [2]], ['1/(x-1)=2', ['3/2']], ['1/(x-1)=1/(x+1)', []], ['1/(x-1)+1/(x+1)=0', [0]],
    ['1/(1/x)=4', [4]], ['x/(x-x)=2', []], ['(x+1)/(x-2)=x', ['3/2+-1/2√13', '3/2+1/2√13']], ['x/(x-1)=x²/(x-1)', [0]], ['x+x=2x', [], 'lyuboe'], ['x-x=1', []], ['0*x=1', []], ['0*x=0', [], 'lyuboe']]) odno(s, x, st);
});
test('в начальной школе решение идёт по правилам и записано как в тетради', () => {
  const zapis = (s) => reshit(s).zapis.map((q) => q.map((c) => (typeof c === 'string' ? c : `${c.c}/${c.z}`)).join(''));
  assert.deepEqual(zapis('x + 18 = 45'), ['x + 18 = 45', 'x = 45 − 18', 'x = 27']);
  assert.deepEqual(zapis('3*x+5=26'), ['3 · x + 5 = 26', '3 · x = 26 − 5', '3 · x = 21', 'x = 21 : 3', 'x = 7']);
  assert.deepEqual(zapis('5x+4=2x+19'), ['5x + 4 = 2x + 19', '5x − 2x = 19 − 4', '3x = 15', 'x = 15 : 3', 'x = 5']);
  assert.deepEqual(zapis('(x-4)(x+3)=0'), ['(x − 4)(x + 3) = 0', 'x − 4 = 0 или x + 3 = 0', 'x₁ = −3', 'x₂ = 4']);
  for (const [s, k] of [['x+5=8', 'slagaemoe'], ['x-5=8', 'umenshaemoe'], ['8-x=5', 'vychitaemoe'], ['2x=8', 'mnozhitel'], ['x:2=8', 'delimoe'], ['8:x=2', 'delitel']]) { const h = reshit(s).shagi[0]; assert.equal(h.pravilo, k); assert.equal(h.poyasnenie, PRAVILA[k][1]); }
  assert.ok(reshit('a+3=5').otvet[0][0].startsWith('a = '), 'буква как в условии');
});
test('понятные ошибки ввода', () => {
  for (const s of ['', 'x', 'x==1', 'x+y=1', '3(x+1=7', 'x^3=2', 'sqrt(x)=1', 'x // 2=3', 'x+ = 2', '2+3=5', '2 3+x=8', 'x**2=1', 'x²x=3', 'x/()=3', 'x=1;alert(1)', 'x=1 2/0', 'x=1 3/2', 'x/0=5', 'x:0=2', '1/0+x=1', 42]) assert.throws(() => reshit(s), (e) => e.constructor === Error && /[а-яё]/.test(e.message) && !/[<>]/.test(e.message), String(s));
});
test('400 случайных уравнений', () => {
  let z = 6183; const sl = (n) => { z = (Math.imul(z, 1664525) + 1013904223) >>> 0; return (z >>> 8) % n; };
  for (let i = 0; i < 200; i++) {
    const a = sl(19) - 9; let b = sl(19) - 9; if (a === b) b++;
    const k = sl(41) - 20; const c = sl(30) - 15; odno(`(${a})x+(${c})=(${b})x+(${(a - b) * k + c})`, [k]);
    const [p, q, m] = [sl(31) - 15, sl(31) - 15, sl(9) + 1]; odno(`(${m})x²+(${-m * (p + q)})x+(${m * p * q})=0`, p === q ? [p] : [p, q].sort((x, y) => x - y));
  }
});
