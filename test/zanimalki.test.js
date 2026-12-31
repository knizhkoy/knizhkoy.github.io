// Занималки и комплекты: рисунки есть, ряд продолжается однозначно, в комплекте задания впереди, ответы в конце.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { PDFDocument } from 'pdf-lib';
import { ZANIMALKI, KOMPLEKTY } from '../scripts/lib/zanimalki.mjs';
import { adres, est, naDiske } from '../scripts/lib/pdf-otdelno.mjs';
import { PIC } from '../scripts/lib/risunki.mjs';
import { cleanWord } from '../site/js/propisi-bukvy.js';

const SHABLONY = new URL('../site/shablony/', import.meta.url);

test('занималки: рисунки, счёт и слова по силам', () => {
  for (const b of ZANIMALKI) {
    const names = [b.cover, ...b.way, b.color[0], ...b.odd.flatMap(([a, c]) => [...a.split(' '), c]), ...(b.count ?? b.sums).map((x) => x[0]), ...(b.lines ?? b.words.map((x) => [x[1]])).flat(), ...b.rows.flatMap((r) => r[1].split(' '))];
    for (const n of names) assert.ok(PIC[n], `${b.id}: нет рисунка ${n}`);
    for (const [a, c, why] of b.odd) assert.ok(new Set([...a.split(' '), c]).size === 4 && why, `${b.id}: ${a}`);
    for (const [, n] of b.count ?? []) assert.ok(n >= 2 && n <= 6);
    for (const [, n, m] of b.sums ?? []) assert.ok(n + m <= 8);
    for (const w of [b.color[1], ...(b.words ?? []).map((x) => x[0])]) assert.equal(cleanWord(w), w);
    // Видно пять рисунков: узор из двух-трёх должен читаться по ним однозначно
    for (const [p] of b.rows) {
      const seen = [...Array(5).keys()].map((i) => p[i % p.length]);
      const next = [5, 6].map((i) => p[i % p.length]).join('');
      const shortest = [1, 2, 3, 4].find((k) => seen.every((x, i) => i < k || x === seen[i - k]));
      assert.equal([5, 6].map((i) => seen[i % shortest]).join(''), next, `${b.id}: ${p}`);
    }
  }
});

test('комплекты: файлы на месте, страниц столько, сколько заданий и ответов', async () => {
  for (const { id, list } of KOMPLEKTY) {
    let n = 0;
    for (const [file, tasks, keys = []] of list) {
      const url = new URL(adres(`${file}.pdf`), SHABLONY);
      assert.ok(est(url), file);
      const total = existsSync(url) ? (await PDFDocument.load(readFileSync(url))).getPageCount() : file.startsWith('raskraski/') ? 1 : Infinity; // лист во втором репозитории: страниц не сосчитать, в раскраске всегда одна
      for (const p of [...tasks, ...keys]) assert.ok(p <= total, `${file}: нет страницы ${p}`);
      n += tasks.length + keys.length;
    }
    const list1 = `zadaniya/${id}.pdf`; if (naDiske(list1)) assert.equal((await PDFDocument.load(readFileSync(naDiske(list1)))).getPageCount(), n, id); else assert.ok(adres(list1).startsWith('../pdf/'), id);
  }
});
