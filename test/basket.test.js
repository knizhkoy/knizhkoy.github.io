import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PLOSHCHADKA,
  SLUCHAI,
  VOPROSY_TRENAZHER,
  ZHESTY,
  ZONY,
  filtrSluchaev,
  formatVremya,
  izmenitFol,
  izmenitOchki,
  naytiZonu,
  novoeTablo,
  otmenit,
  shagTrenazhera,
  sleduyushchayaChetvert,
  statusFolov,
  vzyatVoprosy,
} from '../site/js/engine/basket.js';
import { NABORY } from '../scripts/lib/basket-nabor.mjs';

test('размеры площадки и кольца по правилам 2024', () => {
  assert.equal(PLOSHCHADKA.dlina, 28);
  assert.equal(PLOSHCHADKA.shirina, 15);
  assert.equal(PLOSHCHADKA.kolcoVysota, 3.05);
  assert.equal(PLOSHCHADKA.dugaRadius, 6.75);
  assert.equal(PLOSHCHADKA.shtrafLiniya, 5.80);
  assert.equal(PLOSHCHADKA.kraskaShirina, 4.90);
});

test('схема зон площадки содержит все основные элементы', () => {
  assert.ok(ZONY.length >= 10);
  assert.equal(naytiZonu('trehochk-zona').ochki, '3 очка за попадание');
  assert.equal(naytiZonu('dvuhochk-zona').ochki, '2 очка за попадание');
  assert.equal(naytiZonu('shtraf-liniya').ochki, '1 очко за штрафной');
});

test('40 уникальных случаев судьи и фильтрация', () => {
  assert.equal(SLUCHAI.length, 40);
  const teksty = new Set(SLUCHAI.map((x) => x.s));
  assert.equal(teksty.size, 40);
  assert.ok(filtrSluchaev('probezhka').length > 0);
  assert.ok(filtrSluchaev('vremya').length >= 8);
});

test('12 жестов судьи с уникальными id', () => {
  assert.equal(ZHESTY.length, 12);
  assert.equal(new Set(ZHESTY.map((z) => z.id)).size, 12);
});

test('табло: очки, фолы, четверти, овертайм и отмена', () => {
  let s = novoeTablo();
  s = izmenitOchki(s, 'a', 3);
  s = izmenitOchki(s, 'b', 2);
  s = izmenitOchki(s, 'a', 1);
  assert.equal(s.a, 4);
  assert.equal(s.b, 2);

  s = otmenit(s);
  assert.equal(s.a, 3);
  assert.equal(s.b, 2);

  for (let i = 0; i < 5; i++) s = izmenitFol(s, 'b');
  assert.equal(s.folB, 5);
  assert.match(statusFolov(s.folB), /бонус/);

  s = sleduyushchayaChetvert(s);
  assert.equal(s.chetvert, 2);
  assert.equal(s.folB, 0);
  assert.equal(s.vremya, 600);

  s = sleduyushchayaChetvert(s); // 3
  s = sleduyushchayaChetvert(s); // 4
  s = sleduyushchayaChetvert(s); // OT1
  assert.equal(s.chetvert, 5);
  assert.equal(s.vremya, 300);
  assert.equal(formatVremya(s.vremya), '05:00');
  assert.equal(formatVremya(65), '01:05');
});

test('тренажёр: не меньше 70 уникальных вопросов и разметка mr-fraza', () => {
  assert.ok(VOPROSY_TRENAZHER.length >= 70);
  const unikalnye = new Set(VOPROSY_TRENAZHER.map((q) => q[1]));
  assert.equal(unikalnye.size, VOPROSY_TRENAZHER.length);

  const vibor = vzyatVoprosy('vse', 10, () => 0.3);
  assert.equal(vibor.length, 10);
  const step = shagTrenazhera({ q: vibor[0], k: 0 }, () => 0.2);
  assert.match(step.pole, /^<p class="mr-fraza">/);
  assert.equal(step.v.filter((x) => x.verno).length, 1);
});

test('наборы листов: 6 наборов, уникальные id, без NaN/undefined', () => {
  const q = NABORY.basket;
  assert.equal(q.LISTY.length, 6);
  for (const k of ['id', 'n', 't', 'alt']) {
    assert.equal(new Set(q.LISTY.map((x) => x[k])).size, q.LISTY.length);
  }
  for (const l of q.LISTY) {
    const pages = l.listy();
    assert.ok(pages.length >= 1);
    for (const svg of pages) {
      assert.doesNotMatch(svg, /NaN|undefined|\[object/);
    }
  }
});

test('запрещённые имена отсутствуют в движке', () => {
  const text = JSON.stringify({ SLUCHAI, VOPROSY_TRENAZHER });
  for (const bad of ['Вера', 'Гриша', 'Вася', 'Маша', 'Саша', 'Дима', 'Леша', 'Аня']) {
    assert.equal(text.includes(bad), false, `найдено лишнее имя: ${bad}`);
  }
});
