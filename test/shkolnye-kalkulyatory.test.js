// Школьные калькуляторы сверяются перебором с другим способом счёта.
import test from 'node:test';
import assert from 'node:assert/strict';
import { chislo, chislom, drob, koren, okrugl, spisokChisel, tochno } from '../site/js/engine/schet.js';
import { kakoeEshche, razobratRyad, slozhenie } from '../site/js/engine/srednee.js';
import { deystvie, gruppy, lesenka, perevesti, vid, zapisat } from '../site/js/engine/sistemy.js';
import { mnozhiteli, reshitKv, resheniem, uravnenie } from '../site/js/engine/diskriminant.js';
import { storona, troyki, vidTreugolnika } from '../site/js/engine/pifagor.js';
import { formy, sravnitVyrazheniya, tablica, zapis } from '../site/js/engine/istinnost.js';

const d = (n) => drob(BigInt(n)); const blizko = (a, b, m = '') => assert.ok(Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b)), `${m}: ${a} и ${b}`);
/** «(3 − 2√5)/4», «−√3/2», «2/3» → число. */
const poschitat = (s) => Function(`return ${s.replace(/\u00a0/g, '').replace(/−/g, '-').replace(/,/g, '.').replace(/(\d)√/g, '$1*√').replace(/√(\d+(?:\.\d+)?)/g, 'Math.sqrt($1)')}`)();

test('числа из поля ввода читаются по-русски', () => {
  assert.deepEqual(['1,5', '-3', '−0,25', '2/3', '1 1/2', '-1 1/2', '1.50', ',5', '7'].map((t) => tochno(chislo(t))), ['1,5', '−3', '−0,25', '2/3', '1,5', '−1,5', '1,5', '0,5', '7']);
  assert.deepEqual(['', '-', 'a', '1/0', '1,2,3', ','].map(chislo), [null, null, null, null, null, null]);
  assert.deepEqual(spisokChisel('1, 2, 3').chisla.map(chislom), [1, 2, 3]); assert.deepEqual(spisokChisel('1,5 2;3').chisla.map(chislom), [1.5, 2, 3]); assert.deepEqual(spisokChisel('1,2,3').chisla.map(chislom), [1, 2, 3]);
  assert.deepEqual(spisokChisel('4 кот 5').nepon, ['кот']); assert.equal(okrugl(2.005, 2), '2,01'); assert.equal(okrugl(-0.001, 2), '0'); assert.equal(okrugl(12345.5, 1), '12\u00a0345,5');
  for (let n = 1; n < 3000; n++) { const { k, m } = koren(BigInt(n)); assert.equal(k * k * m, BigInt(n)); for (let i = 2n; i * i <= m; i++) assert.ok(m % (i * i), `√${n}`); }
  assert.deepEqual(koren(1000003n ** 2n), { k: 1000003n, m: 1n }); assert.deepEqual(koren(3n * 100003n ** 2n).k, 1n * koren(3n * 100003n ** 2n).k);
});

test('среднее, медиана, мода и размах', () => {
  let s = 7; const sl = (n) => { s = (s * 1103515245 + 12345) % 2147483648; return s % n; };
  for (let i = 0; i < 800; i++) {
    const a = Array.from({ length: 1 + sl(12) }, () => sl(41) - 20); const r = razobratRyad(a.map(d)); const q = [...a].sort((x, y) => x - y); const sr = a.reduce((x, y) => x + y, 0) / a.length;
    blizko(chislom(r.srednee), sr); blizko(chislom(r.mediana), a.length % 2 ? q[(a.length - 1) / 2] : (q[a.length / 2 - 1] + q[a.length / 2]) / 2); blizko(chislom(r.razmah), q.at(-1) - q[0]);
    blizko(chislom(r.dispersiya), a.reduce((x, y) => x + (y - sr) ** 2, 0) / a.length);
    const kol = Object.entries(a.reduce((m, x) => ({ ...m, [x]: (m[x] ?? 0) + 1 }), {})); const max = Math.max(...kol.map((x) => x[1])); const zhdem = max > 1 && (kol.length === 1 || kol.some((x) => x[1] < max)) ? kol.filter((x) => x[1] === max).map((x) => +x[0]).sort((x, y) => x - y) : [];
    assert.deepEqual(r.moda.map(chislom), zhdem, a.join()); const e = chislom(kakoeEshche(a.map(d), d(3))); blizko((a.reduce((x, y) => x + y, 0) + e) / (a.length + 1), 3);
  }
  assert.equal(slozhenie([d(3), d(-2), chislo('1,5')]), '3 + (−2) + 1,5'); assert.equal(razobratRyad([]), null);
});

test('системы счисления: туда и обратно, дроби и столбик', () => {
  for (let osn = 2; osn <= 36; osn++) for (let n = 0; n < 700; n += 1 + (osn % 5)) {
    const t = n.toString(osn).toUpperCase(); assert.equal(vid(perevesti(String(n), 10, osn).itog), t); assert.equal(vid(perevesti(t, osn, 10).itog), String(n));
    assert.equal(lesenka(BigInt(n), osn).map((q) => q[2].toString(osn)).reverse().join('').toUpperCase(), t);
  }
  assert.equal(vid(perevesti('0,1', 10, 2).itog), '0,0(0011)'); assert.equal(vid(perevesti('0,1', 3, 10).itog), '0,(3)'); assert.equal(vid(perevesti('101,101', 2, 10).itog), '5,625'); assert.equal(vid(perevesti('-FF', 16, 2).itog, true), '−11111111'); assert.equal(vid(perevesti('ас', 16, 10).itog), '172');
  for (let z = 2; z < 40; z++) for (const osn of [2, 3, 8, 10, 16]) { // период складывается обратно в ту же дробь
    const q = zapisat([1n, BigInt(z)], osn, 60); if (q.period === null && q.dalshe) continue; const p = q.period ?? q.dr.length; const b = BigInt(osn); const v = (c) => c.reduce((a, x) => a * b + BigInt(x), 0n);
    const [do_, per] = [q.dr.slice(0, p), q.dr.slice(p)]; const [A, B] = [b ** BigInt(do_.length), b ** BigInt(per.length) - 1n]; const [ch, zn] = per.length ? [v(do_) * B + v(per), A * B] : [v(do_), A]; assert.equal(ch * BigInt(z), zn, `1/${z} в ${osn}`);
  }
  for (const o of [2, 8, 16]) for (let a = 0; a < 40; a += 3) for (let b = 0; b < 40; b += 7) for (const [z, f] of [['+', a + b], ['−', a - b], ['×', a * b]]) { const r = deystvie(a.toString(o), b.toString(o), o, z); assert.equal(r.itog, `${f < 0 ? '−' : ''}${Math.abs(f).toString(o).toUpperCase()}`); }
  assert.equal(deystvie('1011', '110', 2, '+').perenosy, '111  '); assert.deepEqual(gruppy([1, 0, 1, 1, 0], [1, 1], 3), { cel: [['010', '2'], ['110', '6']], dr: [['110', '6']] });
  assert.match(perevesti('129', 8, 2).oshibka, /Цифры 9/); assert.match(perevesti('', 8, 2).oshibka, /Впишите/); assert.match(perevesti('1,1,1', 8, 2).oshibka, /запятая/i);
});

test('дискриминант: корни подставляются обратно', () => {
  for (let a = -5; a <= 5; a++) for (let b = -9; b <= 9; b++) for (let c = -9; c <= 9; c++) {
    const r = reshitKv(d(a), d(b), d(c)); const m = `${a} ${b} ${c}`; const D = b * b - 4 * a * c;
    if (!a) { assert.equal(r.vid, b ? 'lin' : c ? 'pusto' : 'vse', m); if (b) blizko(chislom(r.x) * b + c, 0, m); continue; }
    assert.equal(chislom(r.D), D, m); assert.equal(r.vid, D < 0 ? 'net' : D ? 'dva' : 'odin', m); if (D < 0) continue;
    const x = r.slovom.map(poschitat); if (D) assert.ok(x[0] < x[1], `${m}: ${r.slovom}`);
    x.forEach((q, i) => { blizko(a * q * q + b * q + c, 0, `${m}: ${r.slovom[i]}`); assert.equal(okrugl(q, 3), r.priblizhenno[i], m); });
    assert.equal(r.korni !== null, Number.isInteger(Math.sqrt(D)), m); const st = resheniem(d(a), d(b), d(c)).st; assert.ok(st.at(-1)[1].includes(r.slovom[0]));
    if (r.korni) { const mn = mnozhiteli(d(a), r); for (const p of [2, -3]) blizko(Function('x', `return ${mn.replace(/²/g, '**2').replace(/−/g, '-').replace(/,/g, '.').replace(/(\d|\))(?=[x(])/g, '$1*').replace(/x(?=\()/g, 'x*').replace(/^-/, '-1*').replace(/^(-1\*)\((.+)\)\*\*2$/, '$1((($2))**2)')}`)(p), a * p * p + b * p + c, `${m}: ${mn}`); }
  }
  for (const [a, b, c] of [['0,5', '-1,5', '1'], ['1/3', '1', '-6'], ['0,1', '0,7', '0,3'], ['-1/2', '1/3', '1']]) { const k = [a, b, c].map(chislo); const r = reshitKv(...k); for (const s of r.slovom) { const x = poschitat(s); blizko(chislom(k[0]) * x * x + chislom(k[1]) * x + chislom(k[2]), 0, `${a} ${b} ${c}: ${s}`); } resheniem(...k); }
  assert.equal(uravnenie(d(1), d(-3), d(2)), 'x² − 3x + 2 = 0'); assert.equal(uravnenie(d(-1), d(0), d(4)), '−x² + 4 = 0'); assert.equal(uravnenie(d(0), d(0), d(0)), '0 = 0');
  assert.equal(resheniem(d(1), d(-5), d(6)).st[2][1], 'D = b² − 4ac = (−5)² − 4 · 1 · 6 = 25 − 24 = 1'); assert.deepEqual(reshitKv(d(1), d(2), d(-1)).slovom, ['−1 − √2', '−1 + √2']);
});

test('теорема Пифагора: стороны, вид треугольника и тройки', () => {
  for (let a = 1; a < 40; a++) for (let b = 1; b < 40; b++) {
    const r = storona('c', d(a), d(b)); blizko(r.chislo, Math.hypot(a, b)); blizko(poschitat(r.slovom), Math.hypot(a, b), r.slovom);
    const q = storona('a', d(b), d(a)); if (b <= a) assert.ok(q.oshibka); else blizko(poschitat(q.slovom), Math.sqrt(b * b - a * a), q.slovom);
    for (const c of [a, b, a + 1, a + b - 1, a + b]) { const v = vidTreugolnika([d(a), d(b), d(c)]); const [x, y, z] = [a, b, c].sort((k, l) => k - l); const u = x * x + y * y - z * z; if (x <= 0 || x + y <= z) assert.ok(v.oshibka); else assert.equal(v.vid, u ? (u > 0 ? 'остроугольный' : 'тупоугольный') : 'прямоугольный'); }
  }
  const t = troyki(100); assert.equal(t.length, 52); assert.equal(t.filter((q) => q[3]).length, 16); assert.ok(t.every(([a, b, c]) => a * a + b * b === c * c));
  assert.equal(storona('c', d(3), d(4)).slovom, '5'); assert.equal(storona('c', d(1), d(1)).slovom, '√2'); assert.equal(storona('c', chislo('1,5'), d(2)).slovom, '2,5'); assert.equal(storona('a', d(4), d(2)).slovom, '2√3');
  assert.deepEqual(storona('c', d(1), d(1)).shagi, ['c² = a² + b²', 'c² = 1² + 1² = 1 + 1 = 2', 'c = √2 ≈ 1,414']);
});

test('таблицы истинности сходятся с вычислением на JavaScript', () => {
  let s = 11; const sl = (n) => { s = (s * 1103515245 + 12345) % 2147483648; return Math.floor(s / 65536) % n; };
  const js = { '∧': (a, b) => `(${a}&${b})`, '∨': (a, b) => `(${a}|${b})`, '⊕': (a, b) => `(${a}^${b})`, '→': (a, b) => `(+(!${a}||!!${b}))`, '≡': (a, b) => `(+(${a}==${b}))` }; const zn = Object.keys(js);
  const der = (g) => { if (!g || !sl(4)) { const p = 'ABCD'[sl(4)]; return [p, p]; } if (!sl(4)) { const [a, b] = der(g - 1); return [`¬(${a})`, `(+!${b})`]; } const z = zn[sl(5)]; const [a, x] = der(g - 1); const [b, y] = der(g - 1); return [`(${a}) ${z} (${b})`, js[z](x, y)]; };
  for (let i = 0; i < 600; i++) {
    const [t, k] = der(4); const r = tablica(t); assert.ok(!r.oshibka, `${t}: ${r.oshibka}`); const f = Function(...'ABCD', `return ${k}`);
    r.stroki.forEach((q) => { const m = Object.fromEntries(r.peremennye.map((p, j) => [p, q.m[j]])); assert.equal(q.v.at(-1), f(m.A, m.B, m.C, m.D), t); });
    assert.equal(tablica(r.zapis).zapis, r.zapis, t); assert.ok(sravnitVyrazheniya(t, r.zapis).ravny, `${t} и ${r.zapis}`);
    const { sdnf, sknf } = formy(r); if (sdnf) assert.ok(sravnitVyrazheniya(t, sdnf).ravny, `СДНФ ${t}`); if (sknf) assert.ok(sravnitVyrazheniya(t, sknf).ravny, `СКНФ ${t}`);
  }
  assert.equal(tablica('не А или В и С').zapis, '¬A ∨ B ∧ C'); assert.equal(tablica('A -> B -> C').zapis, '(A → B) → C'); assert.equal(tablica("!(A && B) || A'B").zapis, '¬(A ∧ B) ∨ ¬A ∧ B'); assert.equal(tablica('A v B').zapis, 'A ∨ B');
  assert.deepEqual(tablica('A и B').stroki.map((q) => q.v[0]), [0, 0, 0, 1]); assert.equal(tablica('A или не A').edinic, 2); assert.equal(sravnitVyrazheniya('не(A и B)', 'не A или не B').ravny, true); assert.equal(sravnitVyrazheniya('A', 'B').gde, 'A = 0, B = 1');
  for (const t of ['', 'A и', '(A', 'A)', 'и A', 'A 5', 'A B C D E F G', 'A → → B']) assert.ok(tablica(t).oshibka, t);
});
