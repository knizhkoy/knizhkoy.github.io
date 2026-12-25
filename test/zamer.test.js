// Техника чтения: счёт слов, скорость, подсказка после замера и сами тексты.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ORIENTIRY, skorost, slova, slovV, sovet } from '../site/js/engine/zamer.js';
import { TEKSTY } from '../site/js/engine/chtenie-teksty.js';

test('слова: предлоги считаются, тире нет, слово с дефисом одно', () => {
  assert.equal(slova('Кот — это зверь. Он спит на окне, а кое-кто гладит.').length, 10);
  assert.equal(slova('  ').length, 0);
});

test('скорость и формы слова', () => {
  assert.equal(skorost(45, 50), 54);
  assert.equal(skorost(39, 60), 39);
  assert.equal(slovV(21), '21 слово');
  assert.equal(slovV(112), '112 слов');
});

test('подсказка: ориентир, много ошибок, свой текст без класса', () => {
  assert.match(sovet(2, 41, 0, 41), /уже есть/);
  assert.match(sovet(2, 30, 1, 30), /осталось 10.*Перечитайте/);
  assert.match(sovet(3, 60, 9, 60), /полегче/);
  assert.equal(sovet(undefined, 50, 0, 50), '');
});

test('тексты: по шесть на класс, длина растёт, число слов верное, у первоклассника стоят ударения', () => {
  for (const k of Object.keys(ORIENTIRY).map(Number)) {
    const vse = TEKSTY.filter((d) => d.k === k);
    assert.equal(vse.length, 6);
    vse.forEach((d, i) => {
      assert.equal(slova(d.t).length, d.slov, d.n);
      assert.equal(d.v.length, 3);
      if (i) assert.ok(d.slov > vse[i - 1].slov, d.n);
      assert.equal(/\u0301/.test(d.t), k === 1, d.n);
    });
  }
});
