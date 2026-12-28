import test from 'node:test';
import assert from 'node:assert/strict';
import { LYUBAYA, reshit, risunokT, tochkiT, UTVERZHDENIYA, VVOD, ZADANIYA, zadachaT } from '../site/js/engine/trapeciya.js';

const RAD = Math.PI / 180; const blizko = (a, b, s) => assert.ok(Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b)), `${s}: ${a} вместо ${b}`);
/** Все величины трапеции по основаниям, сдвигу x и высоте. */
const vse = (a, b, x, h) => { const y = a - b - x; const T = { a, b, m: (a + b) / 2, h, c: Math.hypot(h, x), d: Math.hypot(h, y), A: Math.atan2(h, x) / RAD, D: Math.atan2(h, y) / RAD, d1: Math.hypot(h, b + x), d2: Math.hypot(h, a - x), S: ((a + b) / 2) * h }; T.P = a + b + T.c + T.d; return T; };
const sochet = (m, n, s = 0) => (n === 0 ? [[]] : m.slice(s).flatMap((v, i) => sochet(m, n - 1, s + i + 1).map((r) => [v, ...r])));

test('трапеция: известные примеры', () => {
  const r = reshit({ a: 20, b: 8, c: 10 }, 'r'); assert.equal(r.K.h, 8); assert.equal(r.K.S, 112); assert.equal(r.K.P, 48); assert.equal(r.K.m, 14); assert.ok(r.polno);
  const p = reshit({ a: 15, b: 10, h: 12 }, 'p'); assert.equal(p.K.d, 13); assert.equal(p.K.S, 150); assert.equal(p.K.P, 50); assert.ok(!p.nashli.includes('A'));
  const l = reshit({ a: 25, b: 11, c: 13, d: 15 }, 'l'); blizko(l.K.h, 12, 'h'); blizko(l.K.S, 216, 'S');
  const m = reshit({ a: 10, b: 4 }, 'l'); assert.equal(m.K.m, 7); assert.ok(!m.polno); assert.deepEqual(m.nashli, ['m']);
  assert.equal(reshit({ a: 4, b: 10 }, 'l').K.a, 10); assert.equal(reshit({ m: 7, b: 4 }, 'l').K.a, 10); assert.equal(reshit({ A: 110, b: 5, c: 6 }, 'r').K.A, 70);
  assert.equal(reshit({ A: 45, a: 9, b: 5 }, 'p').K.h, 4); assert.equal(reshit({ D: 135, a: 9, b: 5 }, 'p').K.h, 4);
  assert.match(reshit({ a: 18, b: 8, c: 13 }, 'r').eshche.join(' '), /вписать окружность: r = h : 2 = 6/); assert.match(reshit({ a: 10, b: 4, h: 7 }, 'r').eshche.join(' '), /перпендикулярны/);
});
test('трапеция: любые достаточные данные дают ту же фигуру', () => {
  let polnyh = 0; for (const [tip, F] of [['r', [vse(20, 8, 6, 8), vse(11, 4, 3.5, 9)]], ['p', [vse(15, 10, 0, 12), vse(9, 4, 0, 3)]], ['l', [vse(25, 11, 5, 12), vse(14, 6, 2, 7)]]]) for (const T of F) for (const n of tip === 'l' ? [4] : [3]) for (const k of sochet(VVOD.filter((v) => tip === 'l' || !['d', 'D', ...(tip === 'r' ? ['d2'] : ['A'])].includes(v) || (tip === 'p' && v !== 'A')), n)) {
    const r = reshit(Object.fromEntries(k.map((v) => [v, T[v]])), tip); for (const [v, z] of Object.entries(r.K)) if (T[v] !== undefined) blizko(z, T[v], `${tip} ${k} → ${v}`); if (r.polno) polnyh++; assert.doesNotMatch(r.shagi.join(' '), /NaN|undefined|Infinity/); }
  assert.ok(polnyh > 300, `полных решений ${polnyh}`);
});
test('трапеция: тупой угол при большем основании', () => { const T = vse(12, 7, -2, 6); const r = reshit({ a: 12, b: 7, c: T.c, d: T.d }, 'l'); blizko(r.K.h, 6, 'h'); blizko(r.K.A, T.A, 'A'); assert.ok(r.K.A > 90); });
test('трапеция: невозможные данные', () => {
  for (const [d, t, m] of [[{ a: 5, b: 5 }, 'l', /параллелограмм/], [{ a: 20, b: 8, c: 5 }, 'r', /Такой трапеции нет/], [{ a: 20, b: 8, h: 9, c: 8 }, 'l', /Такой трапеции нет/], [{ a: 3 }, 'l', /две величины/], [{ a: 20, b: 8, c: 10, h: 5 }, 'r', /не согласуются/], [{ A: 100, D: 90, a: 8 }, 'l', /меньше 180/], [{ a: 30, b: 2, c: 3, d: 4 }, 'l', /не сложить треугольник/], [{ a: 8, m: 9 }, 'l', /Такой трапеции нет/], [{ A: 90, a: 5, b: 3 }, 'r', /прямоугольник/]]) assert.throws(() => reshit(d, t), m, JSON.stringify(d));
});
test('трапеция: чертёж без пустых чисел', () => { for (const t of [LYUBAYA, tochkiT(30, 1, 10, 2), tochkiT(12, 7, -2, 6), tochkiT(10, 9.9, 0, 40)]) { const L = risunokT(t, { vys: 'HK', diag: 'oba', sr: true, krug: true, pod: { AD: 1, BC: 2, AB: 3, CD: 4, MN: 5, h: 6, AC: 7, BD: 8, A: '50°', B: '130°', C: '1°', D: '2°', CAD: '30°' } }); assert.doesNotMatch(JSON.stringify(L), /NaN|null/); for (const q of L) if (q.t) assert.ok(q.x > -14 && q.x < 84 && q.y > -12 && q.y < 54, `${q.t} ${q.x} ${q.y}`); } });
test('трапеция: задачи решаются, ответы принимаются', () => {
  assert.equal(UTVERZHDENIYA.length, 20); let n = 7; const rnd = () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
  for (const [v] of ZADANIYA) for (let i = 0; i < 300; i++) { const q = zadachaT(v, rnd); assert.ok(q.verno(q.otvet), `${q.vopros} ${q.otvet}`); assert.ok(!q.verno('')); assert.doesNotMatch(`${q.vopros} ${q.otvet} ${q.razbor.join(' ')}`, /NaN|undefined|Infinity/); if (q.ris) assert.doesNotMatch(JSON.stringify(risunokT(q.ris.t, q.ris.o)), /NaN/); }
});
