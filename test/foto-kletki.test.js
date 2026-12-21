// Фото → клеточки: цвета сводятся к нескольким, имена не повторяются, результат один и тот же.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { quantize, gridOf, placeGrid, PENCILS } from '../site/js/kletki-iz-foto.js';

const image = (cols, rows, at) => Uint8ClampedArray.from(Array.from({ length: cols * rows }, (_, i) => at(i % cols, Math.floor(i / cols))).flat());

test('фото в клеточки: простые цвета называются своими именами', () => {
  const data = image(10, 10, (x) => (x < 5 ? [210, 40, 45, 255] : x < 8 ? [255, 255, 255, 255] : [40, 100, 180, 255]));
  const { cells, colors } = quantize(data, 10, 10, 6);
  assert.deepEqual(colors.map((c) => [c.name, c.count]), [['красный', 50], ['белый', 30], ['синий', 20]]);
  assert.deepEqual(cells[3], [0, 0, 0, 0, 0, 1, 1, 1, 2, 2]);
});

test('фото в клеточки: не больше заданного, имена разные, повтор даёт то же', () => {
  const data = image(30, 40, (x, y) => [(x * 8) % 256, (y * 6) % 256, ((x + y) * 5) % 256, 255]);
  for (const max of [6, 8, 12]) {
    const a = quantize(data, 30, 40, max);
    assert.ok(a.colors.length <= max && a.colors.length > 3);
    assert.equal(new Set(a.colors.map((c) => c.name)).size, a.colors.length);
    assert.equal(a.colors.reduce((s, c) => s + c.count, 0), 1200);
    assert.deepEqual(a, quantize(data, 30, 40, max));
  }
});

test('фото в клеточки: оттенки одного цвета не получают чужих имён', () => {
  const { colors } = quantize(image(30, 20, (x) => [25 + x * 4, 50 + x * 5, 95 + x * 4, 255]), 30, 20, 8);
  const cold = ['тёмно-синий', 'синий', 'серо-голубой', 'голубой', 'светло-серый', 'тёмно-серый'];
  assert.ok(colors.length >= 2);
  for (const c of colors) assert.ok(cold.includes(c.name), c.name);
});

test('фото в клеточки: прозрачное — белое, одинокая клетка убирается', () => {
  const clear = quantize(image(8, 8, () => [0, 0, 0, 0]), 8, 8, 6);
  assert.deepEqual(clear.colors.map((c) => c.name), ['белый']);
  const spot = quantize(image(9, 9, (x, y) => (x === 4 && y === 4 ? [20, 20, 20, 255] : [250, 215, 60, 255])), 9, 9, 6);
  assert.deepEqual(spot.colors.map((c) => c.name), ['жёлтый']);
});

test('фото в клеточки: сетка помещается на А4 при любом фото', () => {
  for (const [w, h] of [[4000, 3000], [3000, 4000], [1000, 1000], [4000, 400], [400, 4000]]) {
    for (const long of [20, 30, 40]) {
      const { cols, rows } = gridOf(w, h, long);
      const { s, x, y, W, H, per } = placeGrid(cols, rows, 12);
      assert.ok(x >= 6 && x + cols * s <= W - 5, `${w}×${h}: по ширине ${x} ${cols * s}`);
      assert.ok(y + rows * s + 6 + Math.ceil(12 / per) * 9 <= H - 7, `${w}×${h}: по высоте`);
    }
  }
  assert.equal(new Set(PENCILS.map((p) => p[0])).size, PENCILS.length);
});
