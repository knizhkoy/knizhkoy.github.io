import test from 'node:test';
import assert from 'node:assert/strict';
import { ch, KOEF, reshitG, reshitN, risG, risN, UTVERZHDENIYA, ZADANIYA, zadachaT } from '../site/js/engine/trenie.js';

const blizko = (a, b, s) => assert.ok(Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b)), `${s}: ${a} вместо ${b}`);
test('сила трения: горизонтальная поверхность', () => {
  const r = reshitG({ m: 5, mu: 0.3 }).K; blizko(r.N, 50, 'N'); blizko(r.F, 15, 'F'); blizko(reshitG({ m: 5, F: 15 }).K.mu, 0.3, 'mu'); blizko(reshitG({ F: 60, mu: 0.3 }).K.m, 20, 'm'); blizko(reshitG({ m: 2, mu: 0.5 }, 9.8).K.F, 9.8, 'F при 9,8');
  const s = reshitG({ m: 5, mu: 0.3, T: 10 }); assert.ok(s.stoit); blizko(s.K.f, 10, 'покой'); assert.match(s.vyvod, /стоит/); blizko(reshitG({ m: 20, mu: 0.25, T: 70 }).K.a, 1, 'a'); assert.match(reshitG({ m: 5, mu: 0.2, T: 10 }).vyvod, /равномерно/);
  blizko(reshitG({ m: 3, T: 9 }, 10, true).K.mu, 0.3, 'mu из тяги'); blizko(reshitG({ F: 30, s: 6 }).K.A, -180, 'A'); assert.equal(reshitG({ m: 5, mu: 0.3, T: 10, s: 2 }).K.A, 0); assert.equal(reshitG({ m: 5 }).K.N, 50);
  for (const [d, m, ro] of [[{}, /Впишите/], [{ mu: 0.3 }, /ещё одно/], [{ m: -1, mu: 0.3 }, /больше нуля/], [{ m: 5, N: 70 }, /не сходятся/], [{ N: 50, mu: 0.3, F: 20 }, /не сходятся/], [{ F: 10, T: 20 }, /равна силе трения/, true]]) assert.throws(() => reshitG(d, 10, ro), m, JSON.stringify(d));
});
test('сила трения: любые достаточные данные дают те же числа', () => {
  const T = { m: 4, N: 40, mu: 0.25, F: 10 }; for (const k of [['m', 'mu'], ['N', 'mu'], ['m', 'F'], ['N', 'F'], ['F', 'mu'], ['m', 'N', 'F'], ['m', 'N', 'mu', 'F']]) { const r = reshitG(Object.fromEntries([...k.map((v) => [v, T[v]]), ['s', 3]])); for (const v of Object.keys(T)) blizko(r.K[v], T[v], `${k} → ${v}`); blizko(r.K.A, -30, 'A'); assert.doesNotMatch(r.shagi.join(' '), /NaN|undefined|Infinity/); }
});
test('сила трения: наклонная плоскость', () => {
  const r = reshitN({ al: 30, mu: 0.3, m: 2 }); assert.ok(!r.stoit); blizko(r.K.l, 10, 'sin'); assert.equal(ch(r.K.N), '17,32'); assert.equal(ch(r.K.a), '2,4'); const s = reshitN({ al: 20, mu: 0.4, m: 4 }); assert.ok(s.stoit); blizko(s.K.f, s.K.l, 'покой'); assert.ok(s.K.f < s.K.F); assert.equal(reshitN({ al: 45, mu: 1 }).stoit, true);
  for (const [d, m] of [[{ al: 30 }, /коэффициент/], [{ al: 95, mu: 0.3 }, /меньше 90/], [{ al: 30, mu: 0 }, /больше нуля/]]) assert.throws(() => reshitN(d), m, JSON.stringify(d)); for (let al = 1; al < 90; al++) assert.doesNotMatch(reshitN({ al, mu: 0.5, m: 3 }).shagi.join(' '), /NaN|undefined|Infinity/);
});
test('сила трения: рисунки внутри поля', () => {
  for (const L of [risG({ sily: 'NPFTv' }), risG({ sily: 'NPFT', stoit: true, pod: { T: ['200 Н'], N: ['1000 Н'], P: ['1000 Н'], F: ['200 Н'] } }), risG({ vid: 'koleso' }), ...[5, 15, 20, 30, 45, 70, 89].map((al) => risN({ al, pod: { al: `${al}°` } }))]) { assert.doesNotMatch(JSON.stringify(L), /NaN|null|undefined/); for (const q of L) if (q.t) assert.ok(q.x > 0 && q.x < 98 && q.y > 1 && q.y < 58, `${q.t} ${q.x} ${q.y}`); }
});
test('сила трения: задачи решаются, ответы принимаются', () => {
  assert.equal(UTVERZHDENIYA.length, 20); assert.ok(KOEF.length > 9); let n = 7; const rnd = () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
  for (const [v] of ZADANIYA) for (let i = 0; i < 400; i++) { const q = zadachaT(v, rnd); assert.ok(q.verno(q.otvet), `${q.vopros} ${q.otvet}`); assert.ok(!q.verno('')); assert.doesNotMatch(`${q.vopros} ${q.otvet} ${q.razbor.join(' ')}`, /NaN|undefined|Infinity/); if (q.ris) assert.doesNotMatch(JSON.stringify(risG({ pod: q.ris })), /NaN|undefined/); }
  const q = zadachaT(6, () => 0); assert.ok(q.verno(q.otvet.replace('−', '-')) && !q.verno(q.otvet.replace('−', '')));
});
