import test from 'node:test';
import assert from 'node:assert/strict';
import { pickPoints, crosses, placeLabels } from '../scripts/lib/tochki.mjs';

/** Волнистый круг — похож на контур рисунка. */
const wave = Array.from({ length: 1200 }, (_, i) => { const a = (i * Math.PI) / 600; const r = 70 + 9 * Math.sin(a * 7); return [105 + r * Math.sin(a), 150 - r * Math.cos(a)]; });

test('точки: ровно сколько просили, по порядку, начиная сверху', () => {
  for (const n of [12, 25, 40, 60]) {
    const dots = pickPoints(wave, n, n > 40 ? 5 : 8);
    assert.equal(dots.length, n);
    assert.equal(dots[0][1], Math.min(...wave.map((p) => p[1])));
    const at = dots.map((d) => wave.indexOf(d));
    assert.ok(at.slice(1).every((v, i) => (v - at[0] + 1200) % 1200 > (at[i] - at[0] + 1200) % 1200), 'порядок');
    assert.equal(crosses(dots), false);
  }
});

test('точки: перекрещенную ломаную узнаём', () => {
  assert.equal(crosses([[0, 0], [10, 10], [10, 0], [0, 10]]), true);
  assert.equal(crosses([[0, 0], [10, 0], [10, 10], [0, 10]]), false);
});

test('точки: номера не налезают друг на друга и на чужие точки', () => {
  const size = 3.9;
  const dots = pickPoints(wave, 60, 5);
  const labels = placeLabels(dots, wave, size);
  const half = (i) => [String(i + 1).length * size * 0.27, size * 0.38];
  labels.forEach((a, i) => {
    labels.slice(i + 1).forEach((b, k) => {
      const j = i + 1 + k;
      const gap = Math.max(Math.abs(a[0] - b[0]) - half(i)[0] - half(j)[0], Math.abs(a[1] - b[1]) - half(i)[1] - half(j)[1]);
      assert.ok(gap >= 1, `номера ${i + 1} и ${j + 1}: ${gap.toFixed(1)} мм`);
    });
    const own = Math.hypot(a[0] - dots[i][0], a[1] - dots[i][1]);
    assert.ok(own < 9, `номер ${i + 1} далеко от точки`);
  });
});
