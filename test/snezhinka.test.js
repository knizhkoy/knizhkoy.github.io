import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { R, UROVNI, listSlozhi, pridumaj, snezhinka, vyrezano } from '../site/js/snezhinka.js';
import { seeded } from '../site/js/labirint.js';

const vnutri = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
/** На сколько кусков распадётся бумага: сетка с шагом 2 мм, а самая тонкая перемычка — 3,6 мм. */
function kuskov(u) {
  const s = snezhinka(u);
  const dyry = s.dyry.map((p) => ({ p, r: Math.max(...p.map((q) => Math.hypot(...q))), m: Math.min(...p.map((q) => Math.hypot(...q))) }));
  const n = Math.floor(R / 2);
  const M = 2 * n + 1;
  const est = new Uint8Array(M * M);
  for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
    const [x, y] = [i * 2 + 0.01, j * 2 + 0.013];
    const d = Math.hypot(x, y);
    if (d < R && vnutri(s.vneshniy, x, y) && !dyry.some((q) => d <= q.r && d >= q.m - 25 && vnutri(q.p, x, y))) est[(j + n) * M + i + n] = 1;
  }
  let k = 0;
  for (let q = 0; q < M * M; q++) {
    if (!est[q]) continue;
    k++;
    const st = [q];
    est[q] = 0;
    while (st.length) { const t = st.pop(); for (const z of [t - 1, t + 1, t - M, t + M, t - M - 1, t - M + 1, t + M - 1, t + M + 1]) if (est[z]) { est[z] = 0; st.push(z); } }
  }
  return k;
}

test('снежинки: каждая готовая остаётся одним куском', () => {
  const uzory = JSON.parse(readFileSync(new URL('../scripts/risunki/snezhinki.json', import.meta.url), 'utf8'));
  assert.ok(uzory.length >= 50);
  assert.equal(new Set(uzory.map((s) => s.id)).size, uzory.length);
  assert.deepEqual(uzory.filter((s) => kuskov(s.u) !== 1).map((s) => s.id), []);
});

test('снежинки: случайные тоже целые, вырезано не больше, чем обещано', () => {
  for (const [uroven, { dolya }] of Object.entries(UROVNI)) {
    for (let i = 1; i <= 8; i++) {
      const u = pridumaj(seeded(i * 97), uroven, [undefined, 'serdce', 'zvezda', 'elka'][i % 4]);
      const d = vyrezano(snezhinka(u));
      assert.ok(d >= dolya[0] && d <= dolya[1], `${uroven} ${i}: ${d}`);
      assert.equal(kuskov(u), 1, `${uroven} ${i}: ${JSON.stringify(u)}`);
    }
  }
});

test('снежинки: лист «сложи и вырежи» помещается на А4', () => {
  const { risunok, nadpisi } = listSlozhi(pridumaj(seeded(5), 'azhurnaya'));
  for (const { d } of risunok) {
    assert.doesNotMatch(d, /NaN|undefined/);
    const chisla = [...d.replace(/A[^A-Z]*/g, '').matchAll(/([ML])([\d.-]+) ([\d.-]+)/g)];
    for (const [, , x, y] of chisla) assert.ok(x > 5 && x < 205 && y > 5 && y < 292, d);
  }
  assert.ok(nadpisi.every((q) => q.y < 292));
});
