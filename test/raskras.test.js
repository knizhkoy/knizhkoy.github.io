// Раскраска на экране: области рисунка и краски.
import test from 'node:test';
import assert from 'node:assert/strict';
import { oblasti, ramka } from '../site/js/engine/oblasti.js';
import { kraski, tochka } from '../site/js/engine/kraski.js';

const W = 300;
const H = 300;
const BELYJ = 0xffffffff;
/** Лист с линиями: рамки [x1, y1, x2, y2] толщиной 6 точек. */
function risunok(...ramki) {
  const s = new Uint8Array(W * H).fill(255);
  for (const [x1, y1, x2, y2] of ramki) for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) if (x < x1 + 6 || x > x2 - 6 || y < y1 + 6 || y > y2 - 6) s[y * W + x] = 0;
  return s;
}
const steret = (s, x1, y1, x2, y2) => { for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) s[y * W + x] = 255; };
const na = ({ nomer }, x, y) => nomer[y * W + x];

test('области: внутри рамки одна, снаружи другая, под линией — ближняя', () => {
  const o = oblasti(risunok([60, 60, 200, 200]), W, H);
  assert.equal(o.skolko, 2);
  assert.notEqual(na(o, 130, 130), na(o, 10, 10));
  assert.equal(na(o, 65, 130), na(o, 130, 130), 'внутренняя половина линии — внутри');
  assert.equal(na(o, 60, 130), na(o, 10, 10), 'внешняя половина линии — снаружи');
  assert.ok(o.nomer.every((k) => k > 0), 'у каждой точки есть область');
  const k = na(o, 130, 130) * 4;
  assert.deepEqual(o.ramki.slice(k, k + 4), [63, 63, 197, 197]);
});

test('краска не вытекает через разрыв линии: мелкий — всегда, широкий — если остальное обведено', () => {
  const melkij = risunok([60, 60, 200, 200]);
  steret(melkij, 120, 60, 130, 66); // 11 точек
  assert.notEqual(na(oblasti(melkij, W, H), 130, 130), na(oblasti(melkij, W, H), 10, 10));
  const shirokij = risunok([30, 30, 270, 270]);
  steret(shirokij, 130, 264, 160, 270); // 31 точка из почти тысячи
  const o = oblasti(shirokij, W, H);
  assert.notEqual(na(o, 150, 150), na(o, 10, 10));
  steret(shirokij, 60, 30, 240, 36); // а сверху открыто совсем: это уже просвет, а не фигура
  const p = oblasti(shirokij, W, H);
  assert.equal(na(p, 150, 150), na(p, 10, 10));
});

test('тонкий ободок между двумя линиями красится отдельно, соринка — нет', () => {
  const s = risunok([60, 60, 200, 200], [70, 70, 190, 190]); // просвет 4 точки
  const o = oblasti(s, W, H);
  assert.equal(o.skolko, 3);
  assert.equal(na(o, 130, 68), na(o, 68, 130));
  const t = risunok([60, 60, 200, 200], [120, 120, 136, 136]); // внутри 5 на 5
  assert.equal(oblasti(t, W, H).skolko, 2);
});

test('рамка рисунка: поле вокруг линий, у пустого листа — весь лист', () => {
  assert.deepEqual(ramka(risunok([60, 80, 200, 220]), W, H), [48, 68, 165, 165]);
  assert.deepEqual(ramka(new Uint8Array(W * H).fill(255), W, H), [0, 0, W, H]);
  assert.equal(oblasti(new Uint8Array(W * H).fill(255), W, H).skolko, 1);
  assert.equal(oblasti(new Uint8Array(W * H), W, H).skolko, 0);
});

test('краски: заливка, кисть в пределах области, отмена возвращает точка в точку', () => {
  const o = oblasti(risunok([60, 60, 200, 200]), W, H);
  const px = new Uint32Array(W * H).fill(BELYJ);
  const k = kraski(px, W, H, o);
  const [krasnyj, sinij] = [tochka('#ff0000'), tochka('#0000ff')];
  assert.equal(krasnyj, 0xff0000ff);
  assert.equal(k.oblast(130.4, 129.9), na(o, 130, 129));

  k.zalit(k.oblast(130, 130), krasnyj);
  assert.ok(k.gotovo());
  const posle = px.slice();
  assert.equal(px[130 * W + 130], krasnyj);
  assert.equal(px[10 * W + 10], BELYJ);

  // Кисть начала внутри и вышла наружу: снаружи чисто
  k.mazok([180, 130], [260, 130], 12, sinij, k.oblast(180, 130));
  k.mazok([260, 130], [260, 200], 12, sinij, k.oblast(180, 130));
  assert.ok(k.gotovo());
  assert.equal(px[130 * W + 180], sinij);
  assert.equal(px[130 * W + 230], BELYJ);
  assert.equal(k.shagov, 2);
  k.otmenit();
  assert.deepEqual(px, posle);

  // Без ограничения — красит и снаружи; второй палец отменяет начатое
  k.mazok([180, 130], [260, 130], 12, sinij);
  assert.equal(px[130 * W + 230], sinij);
  k.brosit();
  assert.deepEqual(px, posle);
  assert.equal(k.gotovo(), false, 'брошенное в отмену не попадает');

  k.otmenit();
  assert.ok(k.chisto);
  assert.equal(k.otmenit(), null);
});

test('край мазка не темнеет, когда кисть ведут медленно; мимо листа — ничего', () => {
  const o = oblasti(new Uint8Array(W * H).fill(255), W, H);
  const razom = new Uint32Array(W * H).fill(BELYJ);
  const medlenno = razom.slice();
  const c = tochka('#1e6fe0');
  kraski(razom, W, H, o).mazok([50.3, 80.2], [150.3, 80.2], 9.3, c);
  const k = kraski(medlenno, W, H, o);
  for (let x = 50; x < 150; x++) k.mazok([x + 0.3, 80.2], [x + 1.3, 80.2], 9.3, c);
  assert.deepEqual(medlenno, razom);
  assert.equal(k.mazok([-100, -100], [-90, -90], 9, c), null);
  k.gotovo();
  k.ochistit();
  k.gotovo();
  assert.ok(k.chisto);
  k.otmenit();
  assert.deepEqual(medlenno, razom);
});
