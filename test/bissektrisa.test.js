import test from 'node:test';
import assert from 'node:assert/strict';
import { DLINY, figM, figP, figS, figT, figU, reshitP, reshitT, reshitU, risunokB, UTVERZHDENIYA, VVOD, vseT, ZADANIYA, zadachaB } from '../site/js/engine/bissektrisa.js';

const blizko = (a, b, s) => assert.ok(Math.abs(a - b) < 1e-5 * Math.max(1, Math.abs(b)), `${s}: ${a} вместо ${b}`);
const sochet = (m, n, s = 0) => (n === 0 ? [[]] : m.slice(s).flatMap((v, i) => sochet(m, n - 1, s + i + 1).map((r) => [v, ...r])));

test('биссектриса угла', () => {
  assert.equal(reshitU({ U: 70 }).p, 35); assert.equal(reshitU({ p: 45 }).U, 90); assert.equal(reshitU({ p: 45 }).vid, 'прямой'); assert.match(reshitU({ U: 180 }).shagi.join(' '), /перпендикулярна/);
  for (const [d, m] of [[{}, /Впишите/], [{ U: 190 }, /не больше 180/], [{ p: 91 }, /не больше 90/], [{ U: 60, p: 20 }, /не согласуется/]]) assert.throws(() => reshitU(d), m);
});
test('биссектриса треугольника: известные примеры', () => {
  const r = reshitT({ a: 7, b: 8, c: 6 }).K; blizko(r.x, 3, 'BD'); blizko(r.y, 4, 'DC'); blizko(r.l, 6, 'AD'); const p = reshitT({ c: 6, b: 9, x: 4 }).K; blizko(p.y, 6, 'DC'); blizko(p.a, 10, 'BC');
  const k = reshitT({ A: 80, B: 60 }); assert.ok(!k.polno); blizko(k.K.u, 80, 'ADB'); blizko(k.K.o, 130, 'BOC'); assert.match(reshitT({ a: 6, b: 5, c: 5 }).eshche[0], /совпадает/); blizko(reshitT({ b: 3, c: 4, A: 90 }).K.a, 5, 'a'); assert.equal(reshitT({ A: 70 }).K.q, 35);
  for (const [c, b, x, y, l] of DLINY) { const T = vseT(x + y, b, c); blizko(T.x, x, 'x'); blizko(T.l, l, 'l'); }
});
test('биссектриса треугольника: любые достаточные данные дают тот же треугольник', () => {
  let polnyh = 0; for (const s of [[7, 8, 6], [14, 13, 15], [10, 6, 8], [9, 5, 6], [5, 9, 6]]) { const T = vseT(...s); for (const n of [2, 3]) for (const k of sochet(VVOD, n)) { let r; try { r = reshitT(Object.fromEntries(k.map((v) => [v, T[v]]))); } catch (e) { assert.match(e.message, /однозначно|два разных/, `${s} ${k}: ${e.message}`); continue; } for (const [v, z] of Object.entries(r.K)) blizko(z, T[v], `${s} ${k} → ${v}`); if (r.polno) polnyh++; assert.doesNotMatch(r.shagi.join(' '), /NaN|undefined|Infinity/); } }
  assert.ok(polnyh > 200, `полных ${polnyh}`);
});
test('биссектриса: невозможные данные', () => { for (const [d, m] of [[{}, /Впишите/], [{ a: 10, b: 3, c: 4 }, /каждая сторона/], [{ A: 100, B: 90 }, /меньше 180/], [{ a: 7, b: 8, c: 6, x: 5 }, /не согласуются/], [{ a: 5, x: 6 }, /длиннее/], [{ b: 6, c: 8, l: 20 }, /нет/], [{ A: 190 }, /меньше 180/], [{ a: 5 }, /однозначно/], [{ b: 9, c: 6, C: 30 }, /два разных/], [{ b: 9, c: 6, C: 120 }, /нет/]]) assert.throws(() => reshitT(d), m, JSON.stringify(d)); });
test('биссектриса параллелограмма', () => {
  assert.equal(reshitP({ x: 5, y: 3 }).K.P, 26); assert.equal(reshitP({ P: 26, y: 3 }).K.p, 5); assert.equal(reshitP({ P: 26, p: 5 }).K.y, 3); assert.equal(reshitP({ A: 70 }).K.w, 35); assert.equal(reshitP({ q: 8, y: 3 }).K.p, 5);
  for (const [d, m] of [[{}, /Впишите/], [{ p: 8, q: 5 }, /Поменяйте/], [{ P: 26 }, /мало/], [{ p: 5, x: 6, y: 2 }, /не согласуются/], [{ P: 10, p: 7 }, /нет/]]) assert.throws(() => reshitP(d), m, JSON.stringify(d));
});
test('биссектриса: чертежи без пустых чисел и внутри поля', () => {
  const F = [figT([7, 8, 6], { bis: 'ABC', pod: { AB: 6, AC: 8, BD: 3, DC: 4, A: '70°' } }), figT([14, 6, 11], { vys: true, med: true }), figT([10, 17, 9], { vys: true }), figT([9, 5, 13], { vys: true }), figT([1, 20, 20], {}), figU(20, { pod: { AOC: '10°' } }), figU(170, {}), figU(90, { eshche: { D: 180 } }), figS(60, { pod: { NOB: '?' } }), figM(50, { pod: { MK: 5, MN: 5 } }), figP(5, 8, { pod: { AB: 5, BE: 5, EC: 3, AD: 8, BEA: '32°' }, vtor: true })];
  for (const f of F) { const L = risunokB(f); assert.doesNotMatch(JSON.stringify(L), /NaN|null/); for (const q of L) if (q.t) assert.ok(q.x > -9 && q.x < 79 && q.y > -8 && q.y < 52, `${q.t} ${q.x} ${q.y}`); }
});
test('биссектриса: задачи решаются, ответы принимаются', () => {
  assert.equal(UTVERZHDENIYA.length, 20); let n = 11; const rnd = () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
  for (const [v] of ZADANIYA) for (let i = 0; i < 400; i++) { const q = zadachaB(v, rnd); assert.ok(q.verno(q.otvet), `${q.vopros} ${q.otvet}`); assert.ok(!q.verno('')); assert.doesNotMatch(`${q.vopros} ${q.otvet} ${q.razbor.join(' ')}`, /NaN|undefined|Infinity|−\d+°? =? ?$/); assert.ok(!/^−|^-/.test(q.otvet), q.vopros); if (q.ris) assert.doesNotMatch(JSON.stringify(risunokB(q.ris)), /NaN/); }
});
