// Площади, окружность, простые и случайные числа сверяются другим способом счёта.
import test from 'node:test';
import assert from 'node:assert/strict';
import { bezEdinic, chislo, chislom, drob } from '../site/js/engine/schet.js';
import { chertyozh, DRUGIE, geron, OBRATNO, sinus, TRAPECIYA, TREUGOLNIK } from '../site/js/engine/ploshchad.js';
import { cherezPi, kolco, krug, PI, risunok, sektor } from '../site/js/engine/okruzhnost.js';
import { deliteli, naimenshiy, natural, prostoe, razlozhit, resheto, skolkoDeliteley, sosedi, stolbik, vPromezhutke, zapisat } from '../site/js/engine/prostye.js';
import { celoe, chisla, imena, komandy, peremeshat } from '../site/js/engine/sluchay.js';

const d = (n) => drob(BigInt(n)); const blizko = (a, b, m = '') => assert.ok(Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b)), `${m}: ${a} и ${b}`);
let zerno = 7; const sl = (n) => { zerno = (zerno * 1103515245 + 12345) % 2147483648; return Math.floor((zerno / 2147483648) * n); };
/** Площадь многоугольника по координатам вершин. */
const poTochkam = (T) => Math.abs(T.reduce((s, [x, y], i) => { const [u, v] = T[(i + 1) % T.length]; return s + x * v - u * y; }, 0)) / 2;
const poslednee = (r) => { const t = r.shagi.at(-1).split(/[=≈] /).at(-1).replace(/\u00a0/g, '').replace(/−/g, '-').replace(/,/g, '.').replace(/(\d)√/g, '$1*√').replace(/√(\d+)/g, 'Math.sqrt($1)'); return Function(`return ${t}`)(); };

test('единицы измерения в ответе не мешают', () => assert.deepEqual(['24', '24 см', '24 см2', '24 кв. см', '2,5 м²', '24 м.', '1/2 дм'].map(bezEdinic), ['24', '24', '24', '24', '2,5', '24', '1/2']));

test('площадь треугольника: все способы дают одно и то же', () => {
  for (let i = 0; i < 600; i++) {
    const [a, b, c] = [1 + sl(30), 1 + sl(30), 1 + sl(30)]; const r = TREUGOLNIK.abc.schet(d(a), d(b), d(c)); const est = a + b > c && a + c > b && b + c > a; assert.equal(!r.oshibka, est, `${a} ${b} ${c}`);
    if (est) { const u = Math.acos((a * a + b * b - c * c) / (2 * a * b)); blizko(r.chislo, (a * b * Math.sin(u)) / 2, 'Герон'); blizko(poTochkam(r.risunok[0]), r.chislo, 'чертёж по сторонам'); blizko(poslednee(r), Math.abs(poslednee(r) - r.chislo) < 0.006 ? poslednee(r) : r.chislo, 'последний шаг'); }
    blizko(TREUGOLNIK.ah.schet(d(a), d(b)).chislo, (a * b) / 2); blizko(TREUGOLNIK.kat.schet(d(a), d(b)).chislo, (a * b) / 2);
    const u = 1 + sl(179); const s = TREUGOLNIK.abu.schet(d(a), d(b), d(u)); assert.ok(Math.abs(s.chislo - (a * b * Math.sin((u * Math.PI) / 180)) / 2) <= a * b * 3e-5, `угол ${u}`);
    const T = Array.from({ length: 6 }, () => sl(21) - 10); const v = TREUGOLNIK.xy.schet(...T.map(d)); const S = poTochkam([[T[0], T[1]], [T[2], T[3]], [T[4], T[5]]]); if (S) blizko(v.chislo, S); else assert.ok(v.oshibka);
  }
  blizko(TREUGOLNIK.rav.schet(d(6)).chislo, 9 * Math.sqrt(3)); assert.equal(TREUGOLNIK.rav.schet(d(6)).slovom, '9√3'); assert.equal(TREUGOLNIK.pr.schet(d(24), d(2)).slovom, '24'); assert.equal(TREUGOLNIK.R.schet(d(6), d(8), d(10), d(5)).slovom, '24'); assert.ok(TREUGOLNIK.R.schet(d(6), d(8), d(10), d(7)).oshibka);
  for (let u = 1; u < 180; u++) { const { k, m } = sinus(d(u)); assert.ok(Math.abs(chislom(k) * Math.sqrt(Number(m)) - Math.sin((u * Math.PI) / 180)) < 6e-5, `sin ${u}`); }
  assert.equal(geron(d(13), d(14), d(15)).slovom, '84'); assert.equal(geron(d(2), d(3), d(4)).slovom, '3√15/4');
});

test('площадь трапеции и других четырёхугольников', () => {
  let bylo = 0;
  for (let i = 0; i < 900; i++) {
    const [a, b, c, e] = [1 + sl(24), 1 + sl(24), 1 + sl(20), 1 + sl(20)]; const poH = TRAPECIYA.abh.schet(d(a), d(b), d(c)); if (a === b) assert.ok(poH.oshibka); else blizko(poH.chislo, ((a + b) * c) / 2); blizko(TRAPECIYA.mh.schet(d(a), d(c)).chislo, a * c);
    const r = TRAPECIYA.abcd.schet(d(a), d(b), d(c), d(e)); const q = Math.abs(a - b); const est = q > 0 && q + c > e && q + e > c && c + e > q; assert.equal(!r.oshibka, est, `${a} ${b} ${c} ${e}`);
    if (est) { bylo++; const x = (q * q + c * c - e * e) / (2 * q); const h = Math.sqrt(c * c - x * x); blizko(r.chislo, ((a + b) / 2) * h, 'четыре стороны'); blizko(r.h.chislo, h); const T = r.risunok[0]; blizko(poTochkam(T), r.chislo, 'чертёж трапеции'); const dl = (p, z) => Math.hypot(p[0] - z[0], p[1] - z[1]); blizko(dl(T[0], T[1]), Math.max(a, b)); blizko(dl(T[1], T[2]), a > b ? e : e); blizko(dl(T[3], T[0]), c); }
    const g = TRAPECIYA.rb.schet(d(a), d(b), d(c)); if (q && 2 * c > q) blizko(g.chislo, ((a + b) / 2) * Math.sqrt(c * c - (q * q) / 4), 'равнобедренная'); else assert.ok(g.oshibka);
  }
  assert.ok(bylo > 200); blizko(TRAPECIYA.dd.schet(d(10), d(8), d(90)).chislo, 40);
  const zhdem = { par: [[9, 4], 36], paru: [[9, 6, 90], 54], romb: [[10, 6], 30], rombh: [[7, 6], 42], prya: [[12, 5], 60], kvad: [[7], 49], kvadd: [[10], 50] };
  for (const [k, [x, S]] of Object.entries(zhdem)) blizko(DRUGIE[k].schet(...x.map(d)).chislo, S, k); assert.deepEqual(Object.keys(zhdem), Object.keys(DRUGIE));
});

test('обратные задачи возвращают исходный размер, примеры на странице считаются', () => {
  for (let i = 0; i < 200; i++) { const [a, b, h] = [1 + sl(20), 1 + sl(20), 1 + sl(20)]; const S = drob(BigInt(a * h), 2n); const Q = drob(BigInt((a + b) * h), 2n); const T = OBRATNO.treugolnik; const P = OBRATNO.trapeciya;
    assert.equal(chislom(T.h.schet(S, d(a)).k), h); assert.equal(chislom(T.a.schet(S, d(h)).k), a); assert.equal(chislom(T.kat.schet(S, d(a)).k), h); const vysota = P.h.schet(Q, d(a), d(b)); const osnova = P.a.schet(Q, d(h), d(b));
    if (a === b) { assert.ok(vysota.oshibka); assert.ok(osnova.oshibka); }
    else { assert.equal(chislom(vysota.k), h); assert.equal(chislom(osnova.k), a); } assert.equal(chislom(P.m.schet(Q, d(h)).k), (a + b) / 2); }
  for (const N of [TREUGOLNIK, TRAPECIYA, DRUGIE, OBRATNO.treugolnik, OBRATNO.trapeciya]) for (const [k, s] of Object.entries(N)) {
    const r = s.schet(...s.polya.map((p) => chislo(p[1]))); assert.ok(!r.oshibka, `${k}: ${r.oshibka}`); assert.ok(r.shagi.every((t) => !/undefined|NaN|null/.test(t)), k); if (r.risunok) { const svg = chertyozh(...r.risunok); assert.ok(!/NaN|undefined|Infinity/.test(svg), k); for (const m of svg.matchAll(/<text x="([-\d.]+)" y="([-\d.]+)"/g)) assert.ok(+m[1] > 4 && +m[1] < 316 && +m[2] > 10 && +m[2] < 220, `${k}: подпись за краем ${m[1]} ${m[2]}`); }
    if (!s.lyubye) assert.ok(s.schet(...s.polya.map(() => d(0))).oshibka, `${k}: ноль`);
  }
});

test('окружность: из любой величины получаются остальные', () => {
  for (const pi of Object.keys(PI)) { const p = chislom(PI[pi].k); for (let i = 1; i < 60; i++) { const r = i / 4; const D = { r, d: 2 * r, C: 2 * p * r, S: p * r * r }; const iz = krug('r', drob(BigInt(i), 4n), pi);
    for (const k of ['r', 'd', 'C', 'S']) { const q = krug(k, iz.tochnye[k], pi); for (const m of ['r', 'd', 'C', 'S']) { assert.ok(Math.abs(chislom(q.tochnye[m]) - D[m]) < 1e-6 * D[m] + 1e-8, `${pi} ${k} → ${m}, r = ${r}`); if (m !== k) assert.ok(Math.abs(chislom(chislo(q[m].t.replace(/\u00a0/g, ''))) - D[m]) <= (D[m] < 1 ? 6e-5 : 0.0051), `${pi} ${k} → ${m}: ${q[m].t}`); if (m !== k && q[m].r === '=') blizko(chislom(chislo(q[m].t.replace(/\u00a0/g, ''))), chislom(q.tochnye[m]), 'знак равенства'); } assert.ok(q.shagi.every((t) => !/undefined|NaN/.test(t))); } } }
  assert.equal(krug('r', d(5)).C.t, '31,4'); assert.equal(krug('r', d(5)).S.t, '78,5'); assert.deepEqual([krug('C', chislo('31,4')).r, krug('S', chislo('78,5')).r], [{ t: '5', r: '=' }, { t: '5', r: '=' }]); assert.deepEqual(krug('d', d(7), 'pi').vPi, { C: '7π', S: '12,25π' }); assert.equal(cherezPi(d(1)), 'π');
  for (let u = 1; u <= 360; u += 7) { const q = sektor(d(6), d(u)); blizko(chislom(q.tochnye.l), (3.14 * 6 * u) / 180); blizko(chislom(q.tochnye.S), (3.14 * 36 * u) / 360); assert.ok(!/NaN|undefined/.test(risunok({ r: '6', ugol: u }))); }
  blizko(chislom(kolco(d(5), d(3)).tochnye.S), 3.14 * 16); assert.ok(kolco(d(3), d(5)).oshibka && sektor(d(3), d(361)).oshibka && krug('r', d(0)).oshibka);
});

test('простые числа: проверка, разложение, делители', () => {
  const P = new Set(resheto(20000)); assert.equal(resheto(100).length, 25); assert.equal(resheto(1000).length, 168); assert.equal(P.size, 2262);
  for (let n = 0; n <= 20000; n++) { assert.equal(prostoe(n), P.has(n), String(n)); if (n > 1) { assert.equal(razlozhit(n).reduce((s, [p, k]) => s * p ** k, 1), n); assert.ok(razlozhit(n).every(([p]) => P.has(p))); } }
  for (let n = 1; n <= 400; n++) { const D = []; for (let i = 1; i <= n; i++) if (n % i === 0) D.push(i); assert.deepEqual(deliteli(n), D); assert.equal(skolkoDeliteley(n), D.length); }
  assert.deepEqual(vPromezhutke(1, 1000), resheto(1000)); assert.deepEqual(vPromezhutke(90, 110), [97, 101, 103, 107, 109]); assert.deepEqual(vPromezhutke(2, 2), [2]); assert.deepEqual(stolbik(12), [[12, 2], [6, 2], [3, 3], [1, '']]); assert.equal(zapisat(360), '2 · 2 · 2 · 3 · 3 · 5');
  assert.ok(prostoe(999999999989) && !prostoe(999999999999)); assert.equal(naimenshiy(91), 7); assert.deepEqual([sosedi(2), sosedi(90), sosedi(3)], [[null, 3], [89, 97], [2, 5]]); assert.deepEqual(['12', ' 1 024 ', '-3', '1,5', '', '2000000000000'].map(natural), [12, 1024, null, null, null, null]);
});

test('случайные числа: в границах, без повторов, без перекоса', () => {
  for (let i = 0; i < 300; i++) { const [a, b] = [sl(50) - 25, sl(50) - 25]; const [x, y] = [Math.min(a, b), Math.max(a, b)]; const k = 1 + sl(y - x + 1); const r = chisla(a, b, k, true, sl).chisla; assert.equal(new Set(r).size, k); assert.ok(r.every((q) => q >= x && q <= y)); assert.equal(chisla(a, b, y - x + 2, true, sl).oshibka !== undefined, true); }
  assert.deepEqual([...chisla(1, 20, 20, true).chisla].sort((a, b) => a - b), Array.from({ length: 20 }, (_, i) => i + 1)); assert.ok(chisla(1, 1e9, 1000, true).chisla.length === 1000);
  const kol = Array(6).fill(0); for (let i = 0; i < 60000; i++) kol[celoe(1, 6) - 1]++; assert.ok(kol.every((x) => Math.abs(x - 10000) < 600), kol.join(' ')); const pervyy = Array(4).fill(0); for (let i = 0; i < 40000; i++) pervyy[peremeshat([0, 1, 2, 3])[0]]++; assert.ok(pervyy.every((x) => Math.abs(x - 10000) < 600), pervyy.join(' '));
  assert.deepEqual(imena('Коля\n Лена \n\n3. Петя; Оля, Миша'), ['Коля', 'Лена', 'Петя', 'Оля', 'Миша']); const k = komandy(['а', 'б', 'в', 'г', 'д', 'е', 'ж'], 3); assert.deepEqual(k.map((q) => q.length), [3, 2, 2]); assert.equal(new Set(k.flat()).size, 7);
  assert.match(chisla(1, 3, 5, true).oshibka, /всего 3 числа/); assert.ok(chisla(1.5, 3, 1, false).oshibka && chisla(1, 5, 0, false).oshibka && chisla(0, 2e9, 1, false).oshibka);
});
