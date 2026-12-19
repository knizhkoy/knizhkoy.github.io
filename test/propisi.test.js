// Прописи: есть все буквы и цифры, имя любой длины помещается на лист.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GLYPHS, cleanWord, wordWidth, nameSheet } from '../site/js/propisi-bukvy.js';

test('прописи: все 33 буквы и 10 цифр, пути внутри своей ширины', () => {
  for (const ch of 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ0123456789') {
    const [w, d] = GLYPHS[ch];
    assert.match(d, /^M[-MLHVC\d. ]+$/, ch);
    for (const part of d.match(/[MLC][^MLHVC]*/g)) {
      const xs = part.slice(1).trim().split(/\s+/).map(Number).filter((_, i) => i % 2 === 0);
      for (const x of xs) assert.ok(x >= 0 && x <= w, `${ch}: x=${x}, ширина ${w}`);
    }
  }
});

test('прописи: имя чистится и помещается на А4', () => {
  assert.equal(cleanWord('  Маша—2 English '), 'МАША-2 ');
  assert.equal(cleanWord('hello'), '');
  for (const word of ['Я', 'ОЛЯ', 'МАША', 'АЛЕКСАНДРА', 'ШШШШШШШШШШШШШШ']) {
    const { rows } = nameSheet(word);
    assert.ok(rows.length >= 6, word);
    for (const { y, h, copies } of rows) {
      assert.ok(y - h * 0.22 > 8 && y + h * 1.18 < 283, `${word}: строка ${y}`);
      for (const x of copies) assert.ok(x >= 14.9 && x + (wordWidth(word) * h) / 100 <= 195.1, `${word}: ${x}`);
    }
  }
});
