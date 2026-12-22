// Контуры из фото: линия идёт по краю предмета, мелкий узор и пустое поле не дают линий.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kontur, prepare, enlarge, sweep } from '../site/js/engine/kontur.js';

const [w, h] = [720, 960];
/** Картинка из функции цвета точки. */
const paint = (color) => Uint8ClampedArray.from({ length: w * h * 4 }, (_, i) => (i % 4 === 3 ? 255 : color((i >> 2) % w, Math.floor((i >> 2) / w))[i % 4]));
const inside = (x, y) => Math.hypot(x - 360, y - 480) < 220;
const ink = (m) => m.reduce((s, v) => s + (v > 0.5), 0);

test('контур: круг обведён целиком, внутри и снаружи пусто', () => {
  const m = kontur(paint((x, y) => (inside(x, y) ? [210, 105, 30] : [79, 154, 60])), w, h);
  for (let a = 0; a < 360; a += 5) {
    const near = Array.from({ length: 25 }, (_, i) => i / 2 - 6).some((d) => m[Math.round(480 + (220 + d) * Math.sin((a * Math.PI) / 180)) * w + Math.round(360 + (220 + d) * Math.cos((a * Math.PI) / 180))] > 0.5);
    assert.ok(near, `разрыв на ${a}°`);
  }
  assert.equal(m[480 * w + 360], 0);
  assert.equal(m[20 * w + 20], 0);
});

test('контур: ровное поле пустое, трава почти не мешает, ползунок прибавляет линии', () => {
  assert.equal(ink(kontur(paint(() => [120, 160, 200]), w, h, 1)), 0);
  let seed = 7;
  const noise = Float32Array.from({ length: w * h }, () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5) * 60);
  const grass = paint((x, y) => (inside(x, y) ? [215, 110, 40] : [80, 150, 60]).map((c) => c + noise[y * w + x]));
  const draw = prepare(grass, w, h); // одно фото, два положения ползунка
  const [few, many] = [draw(0.4), draw(1)];
  let far = 0;
  few.forEach((v, i) => (far += v > 0.5 && Math.abs(Math.hypot((i % w) - 360, Math.floor(i / w) - 480) - 220) > 14));
  assert.ok(far < 0.003 * w * h, `лишнего ${far}`);
  assert.ok(ink(many) >= ink(few));
});

test('контур: крошки убираются, увеличение сохраняет линию', () => {
  const m = new Uint8Array(400);
  m[21] = 2; // одинокая точка
  for (let x = 2; x < 18; x++) m[200 + x] = 1; // длинная, но неуверенная
  for (let x = 2; x < 18; x++) m[300 + x] = 2;
  assert.equal(sweep(m, 20, 20, 5).reduce((s, v) => s + (v > 0), 0), 16);
  const big = enlarge(Float32Array.from(m, (v) => (v ? 1 : 0)), 20, 20, 2);
  assert.equal(big.length, 40 * 40 * 4);
  assert.ok(big[(31 * 40 + 20) * 4] < 128 && big[(5 * 40 + 20) * 4] === 255);
});
