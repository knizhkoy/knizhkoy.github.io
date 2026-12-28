import test from 'node:test';
import assert from 'node:assert/strict';
import { CHERTEZHI, PRYAMOUGOLNYE, STORONY, UGLY, chertezh, nomerOtveta, para, priznak, zadacha } from '../site/js/engine/treugolniki.js';

test('признак по трём данным: все двадцать сочетаний', () => {
  const v = [...STORONY, ...UGLY]; const s = { 0: 0, 1: 0, 2: 0, 3: 0 };
  for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) for (let k = j + 1; k < 6; k++) s[priznak([v[i], v[j], v[k]]).nomer]++;
  assert.deepEqual(s, { 0: 7, 1: 3, 2: 9, 3: 1 });
  assert.equal(priznak(['AB', 'AC', 'A']).nomer, 1); assert.equal(priznak(['AB', 'AC', 'B']).nomer, 0); assert.match(priznak(['AB', 'BC', 'A']).pochemu, /угол B, а известен угол A/); assert.match(priznak(['A', 'B', 'C']).pochemu, /подобными/); assert.match(priznak(['AB', 'A', 'C']).pochemu, /∠B = ∠B₁/); assert.equal(priznak([]).nomer, 0);
});
test('чертежи: отмеченные отрезки и углы действительно равны', () => {
  const d = (t, a, b) => Math.hypot(t[a][0] - t[b][0], t[a][1] - t[b][1]); const ug = (t, [a, o, b]) => { const u = [t[a][0] - t[o][0], t[a][1] - t[o][1]]; const w = [t[b][0] - t[o][0], t[b][1] - t[o][1]]; return Math.acos((u[0] * w[0] + u[1] * w[1]) / Math.hypot(...u) / Math.hypot(...w)); };
  const vse = [...CHERTEZHI.map((c) => c.f), ...PRYAMOUGOLNYE.map((q) => q[1]), ...['ryadom', 'zerkalo', 'poverot'].flatMap((vid) => [0, 1, 2, 3].map((fig) => para(['AB', 'BC', 'A', 'C'], { vid, fig })))];
  for (const f of vse) {
    for (const n of [1, 2, 3]) { const a = (f.sh ?? []).filter((q) => q[2] === n).map((q) => d(f.t, q[0], q[1])); for (const q of a) assert.ok(Math.abs(q - a[0]) < 1e-6, JSON.stringify(f.sh)); const b = (f.du ?? []).filter((q) => q[3] === n).map((q) => ug(f.t, q)); for (const q of b) assert.ok(Math.abs(q - b[0]) < 1e-6, JSON.stringify(f.du)); }
    for (const q of f.pr ?? []) assert.ok(Math.abs(ug(f.t, q) - Math.PI / 2) < 1e-6);
    for (const q of chertezh(f)) assert.doesNotMatch(q.d ?? q.t, /NaN|undefined/);
  }
});
test('ответ ученика и задачи', () => {
  for (const [t, n] of [['1', 1], ['I', 1], ['первый', 1], ['2 признак', 2], ['II', 2], ['ІІ', 2], ['третий', 3], ['iii', 3], ['0', 0], ['нет', 0], ['абв', -1], ['', -1]]) assert.equal(nomerOtveta(t), n, t);
  let x = 7; const rnd = () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; };
  for (let i = 0; i < 400; i++) { const z = zadacha(rnd, 1 + (i % 2)); assert.ok([0, 1, 2, 3].includes(z.n)); assert.doesNotMatch(JSON.stringify(z), /undefined|NaN|null/); if (i % 2 === 0) assert.ok(z.n > 0); }
});
