// Прописи: есть все буквы и цифры, имя любой длины помещается на лист.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { adres, naDiske } from '../scripts/lib/pdf-otdelno.mjs';
import { PDFDocument } from 'pdf-lib';
import { GLYPHS, cleanWord, wordWidth, nameSheet } from '../site/js/propisi-bukvy.js';
import { LETTERS, plan, strokes, lengthOf } from '../scripts/lib/propisi.mjs';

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

test('прописи: у каждой буквы линии по порядку, номера не налезают, стрелки вниз и вправо', () => {
  const all = 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ';
  for (const ch of all + all.toLowerCase() + '0123456789') assert.ok(strokes(LETTERS[ch][1]).length, ch);
  for (const ch of all + '0123456789') {
    const { marks, long } = plan(ch, 0, 40, 50);
    assert.ok(marks.length >= 1 && marks.length <= 6, `${ch}: номеров ${marks.length}`);
    marks.forEach((a, i) => marks.slice(i + 1).forEach((b) => assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= 6.9, `${ch}: номера рядом`)));
    // Прямые линии печатных букв ведут сверху вниз или слева направо
    for (const p of long) {
      const [a, b] = [p[0], p.at(-1)];
      const straight = Math.hypot(b[0] - a[0], b[1] - a[1]) > lengthOf(p) * 0.99;
      if (straight) assert.ok(b[1] > a[1] + 0.1 || b[0] > a[0], `${ch}: линия ведёт не туда`);
    }
  }
});

test('прописи: в комплектах листы А4, в тетрадке — по листу бумаги на 4 страницы', async () => {
  const pages = async (f) => (await PDFDocument.load(readFileSync(naDiske(`${f}.pdf`)))).getPages().map((p) => Math.round((p.getWidth() / 72) * 25.4));
  const sets = { 'propisi/propisi-3-4-goda': 10, 'propisi/propisi-4-5-let': 10, 'propisi/propisi-5-6-let': 14, 'propisi/propisi-6-7-let': 18, 'propisi-cifry/propisi-vse-cifry': 14, 'propisi-bukvy/propisi-vse-bukvy': 34 };
  for (const [f, n] of Object.entries(sets)) {
    if (!naDiske(`${f}.pdf`)) { assert.ok(adres(`${f}.pdf`).startsWith('../pdf/'), f); continue; } // лист во втором репозитории
    assert.deepEqual(await pages(f), Array(n).fill(210), f);
    assert.deepEqual(await pages(`${f}-tetradkoy`), Array((n + 2) / 2).fill(297), `${f}: тетрадка`);
  }
});
