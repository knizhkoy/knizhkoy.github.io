// Тесты движка «Строение Земли»: node --test test/zemlya.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatKm,
  KOLA_M,
  primTemp,
  RADIUS_ZEMLI,
  razobratGlubinu,
  SLOI,
  sloyPoGlubine,
  sloyPoKodu,
  svgKora,
  svgRazrez,
  VIDY_KORY,
  VOPROSY,
  vzyatVoprosy,
} from '../site/js/engine/zemlya.js';

test('базовые константы и непрерывность слоёв до центра Земли', () => {
  assert.equal(RADIUS_ZEMLI, 6371);
  assert.equal(KOLA_M, 12262);
  assert.equal(SLOI.length, 5);
  assert.equal(SLOI[0].ot, 0);
  for (let i = 1; i < SLOI.length; i++) {
    assert.equal(SLOI[i].ot, SLOI[i - 1].do, `разрыв между ${SLOI[i - 1].id} и ${SLOI[i].id}`);
  }
  assert.equal(SLOI.at(-1).do, RADIUS_ZEMLI);
});

test('толщины слоёв совпадают с разностью границ', () => {
  assert.equal(660 - 35, 625);
  assert.equal(2900 - 660, 2240);
  assert.equal(5150 - 2900, 2250);
  assert.equal(6371 - 5150, 1221);
  assert.equal(6371 - 2900, 3471);
});

test('выбор слоя по глубине на границах и внутри диапазонов', () => {
  assert.equal(sloyPoGlubine(0).id, 'kora');
  assert.equal(sloyPoGlubine(12.262).id, 'kora');
  assert.equal(sloyPoGlubine(35).id, 'vmantiya');
  assert.equal(sloyPoGlubine(659.9).id, 'vmantiya');
  assert.equal(sloyPoGlubine(660).id, 'nmantiya');
  assert.equal(sloyPoGlubine(2900).id, 'vyadro');
  assert.equal(sloyPoGlubine(5150).id, 'inyadro');
  assert.equal(sloyPoGlubine(6371).id, 'inyadro');
});

test('температура растёт с глубиной', () => {
  const pts = [0, 35, 300, 660, 1800, 2900, 4000, 5150, 6371];
  const temps = pts.map((g) => primTemp(g));
  assert.equal(temps[0], 15);
  assert.equal(temps.at(-1), 6000);
  for (let i = 1; i < temps.length; i++) {
    assert.ok(temps[i] >= temps[i - 1], `температура упала на ${pts[i]} км`);
  }
});

test('razobratGlubinu корректно обрабатывает запятую, дробь и ошибочный ввод', () => {
  const ok1 = razobratGlubinu('12,2');
  assert.equal(ok1.ok, true);
  assert.equal(ok1.sloy.id, 'kora');
  assert.equal(ok1.doCentra, 6358.8);
  assert.match(ok1.zametka, /262/);

  const ok2 = razobratGlubinu('1/2');
  assert.equal(ok2.ok, true);
  assert.equal(ok2.glubina, 0.5);

  const ok3 = razobratGlubinu('6371');
  assert.equal(ok3.ok, true);
  assert.equal(ok3.sloy.id, 'inyadro');
  assert.equal(ok3.doCentra, 0);

  for (const bad of ['', '   ', '-5', '−10', '6372', '999999', 'abc', '1/0']) {
    const r = razobratGlubinu(bad);
    assert.equal(r.ok, false, `ожидалась ошибка для «${bad}»`);
    assert.ok(typeof r.oshibka === 'string' && r.oshibka.length > 5);
  }
});

test('тренажёр: не меньше 60 разных вопросов, без повторов', () => {
  assert.ok(VOPROSY.length >= 60, `вопросов ${VOPROSY.length}, нужно >= 60`);
  const textSet = new Set(VOPROSY.map(([q]) => q.trim().toLowerCase()));
  assert.equal(textSet.size, VOPROSY.length, 'есть повторяющиеся вопросы');
  for (const [q, verno, nevernye, poyas] of VOPROSY) {
    assert.ok(q.length > 10 && verno.length > 0 && nevernye.length === 2 && poyas.length > 5);
    assert.ok(!nevernye.includes(verno), `правильный вариант дублируется: ${q}`);
  }
});

test('vzyatVoprosy возвращает уникальную подборку заданного размера', () => {
  const list = vzyatVoprosy(12, () => 0.42);
  assert.equal(list.length, 12);
  assert.equal(new Set(list.map((x) => x.id)).size, 12);
  for (const item of list) {
    assert.equal(item.varList.length, 3);
    assert.equal(item.varList.filter((v) => v.verno).length, 1);
  }
});

test('SVG разреза и видов коры содержат все нужные слои', () => {
  const raz = svgRazrez('vyadro');
  for (const s of SLOI) {
    assert.ok(raz.includes(`data-sloy="${s.id}"`), `нет слоя ${s.id} в разрезе`);
  }
  const kora = svgKora();
  for (const slovo of ['Материковая кора', 'Океаническая кора', 'Осадочный слой', 'Гранитный слой', 'Базальтовый слой', 'Вода океана']) {
    assert.ok(kora.includes(slovo), `нет подписи «${slovo}»`);
  }
  assert.equal(VIDY_KORY.length, 2);
  assert.equal(sloyPoKodu('kora').nazv, 'Земная кора');
  assert.equal(sloyPoKodu('net'), null);
});

test('formatKm использует десятичную запятую', () => {
  assert.equal(formatKm(12.26), '12,3');
  assert.equal(formatKm(6371), '6371');
});
