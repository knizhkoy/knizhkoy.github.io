// Контуры из фото: линия идёт по краю предмета, мелкий узор и пустое поле не дают линий.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kontur, prepare, enlarge, sweep } from '../site/js/engine/kontur.js';
import { input, fromNet } from '../site/js/engine/kontur-net.js';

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

test('нейросеть: на вход идут три слоя подряд, 0..1', () => {
  assert.deepEqual([...input(Uint8ClampedArray.of(255, 0, 51, 255, 0, 255, 102, 255), 2, 1)].map((v) => +v.toFixed(2)), [1, 0, 0, 1, 0.2, 0.4]);
});

test('нейросеть: из ответа выходит ровная линия, крошки и бледная штриховка пропадают', () => {
  const [a, b] = [336, 448];
  const paper = new Float32Array(a * b).fill(1);
  const put = (x, y, v) => (paper[y * a + x] = v);
  for (let y = 60; y < 390; y++) [0.55, 0.05, 0.55].forEach((v, i) => put(167 + i, y, v)); // линия сверху вниз
  put(40, 40, 0.3); // крошка
  for (let x = 220; x < 320; x += 3) for (let y = 200; y < 300; y++) put(x, y, 0.93); // бледная штриховка
  const [W, H] = [750, 1000];
  const draw = fromNet(paper, a, b, W, H);
  const width = (m, y) => { let n = 0; for (let x = 330; x < 420; x++) n += m[y * W + x]; return n; };
  const all = [3, 4, 6].map((thick) => draw(0.5, thick));
  for (let y = 160; y < 840; y += 20) {
    const [thin, usual, thick] = all.map((m) => width(m, y));
    assert.ok(thin > 2 && thin < usual && usual < thick && thick < 9, `${y}: ${thin} ${usual} ${thick}`);
  }
  const off = (m) => m.reduce((s, v, i) => s + (v > 0.5 && Math.abs((i % W) - 375) > 20), 0);
  assert.equal(off(all[1]), 0);
  assert.equal(ink(fromNet(new Float32Array(a * b).fill(1), a, b, W, H)(1, 6)), 0);
});
