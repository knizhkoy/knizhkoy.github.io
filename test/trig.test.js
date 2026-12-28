import test from 'node:test';
import assert from 'node:assert/strict';
import { UGLY, NET, krugom, priblizhenno, radiany, razbor, tochno, ugol, verno, vopros, znachenie } from '../site/js/engine/trig.js';

const chit = (t) => { const z = t[0] === '−' ? -1 : 1; const m = t.replace('−', '').match(/^(√?)(\d+)(?:\/(\d+))?$/); return (z * (m[1] ? Math.sqrt(m[2]) : Number(m[2]))) / Number(m[3] ?? 1); };
const M = { sin: Math.sin, cos: Math.cos, tg: Math.tan, ctg: (x) => 1 / Math.tan(x) };
test('точные значения совпадают с вычисленными на трёх оборотах', () => {
  for (const k of [-2, -1, 0, 1]) for (const u of UGLY) for (const f of Object.keys(M)) {
    const d = u + 360 * k; const t = tochno(f, d); const net = f === 'tg' ? krugom(d) % 180 === 90 : f === 'ctg' && krugom(d) % 180 === 0;
    assert.equal(t === NET, net, `${f} ${d}`); if (net) { assert(Number.isNaN(priblizhenno(f, d))); continue; }
    assert(Math.abs(chit(t) - M[f]((d * Math.PI) / 180)) < 1e-9, `${f} ${d} = ${t}`);
  }
});
test('приближённые значения всех градусов', () => {
  for (let d = -400; d <= 800; d++) for (const f of ['sin', 'cos']) assert(Math.abs(priblizhenno(f, d) - M[f]((d * Math.PI) / 180)) < 1e-9, `${f} ${d}`);
  assert.equal(znachenie('sin', 20), '≈ 0,342'); assert.equal(znachenie('tg', 89), '≈ 57,29'); assert.equal(tochno('sin', 20), null);
});
test('радианы и запись угла', () => {
  assert.deepEqual([0, 30, 150, 180, 270, 360, -45, 75].map(radiany), ['0', 'π/6', '5π/6', 'π', '3π/2', '2π', '−π/4', '5π/12']);
  for (const [t, d] of [['30', 30], ['−45°', -45], ['5π/6', 150], ['3/4π', 135], ['pi', 180], ['2 пи', 360], ['-π/3', -60], ['750 градусов', 750], ['22,5', 22.5]]) assert.equal(ugol(t), d, t);
  assert(Math.abs(ugol('1 рад') - 57.29578) < 1e-4);
  for (const t of ['', 'abc', 'π/0', '30/2', '1e9', '999999', '/2π', '3/4π/2']) assert.throws(() => ugol(t), undefined, t);
});
test('решение по шагам: оборот, четверть, острый угол, знак', () => {
  const s = razbor(-60).join(' '); assert.match(s, /−60° \+ 360° = 300°/); assert.match(s, /IV четверть/); assert.match(s, /360° − 300° = 60°/); assert.match(s, /sin 300° = −sin 60° = −√3\/2/); assert.match(s, /cos 300° = cos 60° = 1\/2/);
  assert.match(razbor(750)[0], /убираем 2 · 360°: 750° − 720° = 30°/); assert.match(razbor(90)[0], /\(0; 1\)/); assert.match(razbor(30).at(-1), /sin 30° = 1\/2; cos 30° = √3\/2/); assert.match(razbor(20).at(-1), /^sin 20° ≈ 0,342; cos 20° ≈ 0,9397/);
});
test('ответы ученика', () => {
  for (const [a, o] of [['√3/2', '√3/2'], ['корень3/2', '√3/2'], ['корень из 3 / 2', '√3/2'], ['-√2/2', '−√2/2'], ['1/√2', '√2/2'], ['0,5', '1/2'], ['-1', '−1'], ['0', '0'], ['0,866', '√3/2'], ['√3/3', '√3/3'], ['1/√3', '√3/3']]) assert(verno(a, o), a);
  for (const [a, o] of [['1/2', '√3/2'], ['√2/2', '−√2/2'], ['', '0'], ['abc', '1'], ['√3', '√3/3']]) assert(!verno(a, o), a);
  let n = 1; const rnd = () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
  for (let i = 0; i < 300; i++) { const q = vopros(rnd, 1 + (i % 2)); assert.notEqual(q.otvet, NET); assert(verno(q.otvet, q.otvet)); assert(i % 2 ? q.d > 90 : q.d <= 90); }
});
