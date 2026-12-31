import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { est } from '../scripts/lib/pdf-otdelno.mjs';
import { ABC, VIDY_ZAPISI, poBukvam } from '../site/js/engine/angliyskiy.js';
import { labirint } from '../site/js/engine/alfavit.js';
import { SCENY } from '../scripts/lib/angliyskiy-sceny.mjs';
import { ANGL_TOLKO, LISTY, NAZVANIYA, PO_PORYADKU, RUS_TOLKO, SHIFR } from '../scripts/lib/angliyskiy-listy.mjs';

const PAPKA = new URL('../site/shablony/angliyskiy-alfavit/', import.meta.url);
const str = readFileSync(new URL('index.html', PAPKA), 'utf8');

test('в английском алфавите 26 букв по порядку, 5 гласных, у каждой транскрипция и слова', () => {
  assert.equal(ABC.map((q) => q.b).join(''), 'ABCDEFGHIJKLMNOPQRSTUVWXYZ');
  assert.equal(ABC.filter((q) => q.vid === 'g').map((q) => q.b).join(''), 'AEIOU');
  for (const q of ABC) {
    assert.ok(q.imya && q.rus && /^\/.+\/$/.test(q.zvuki), q.b);
    assert.ok(q.slova.length > 1, q.b);
    for (const s of q.slova) { assert.ok(s.en && s.tr && s.ru, `${q.b}: ${s.en}`); assert.ok(q.b === 'X' ? s.en.includes('x') : s.en.startsWith(q.m), `${q.b}: ${s.en}`); }
  }
});

test('слово раскладывается на буквы, чужие знаки пропускаются', () => {
  assert.equal(poBukvam('Anna').map((q) => q.rus).join(' '), 'эй эн эн эй');
  assert.equal(poBukvam('José-7 кот').map((q) => q.b).join(''), 'JOSE');
  assert.deepEqual(poBukvam(''), []);
});

test('алфавит записывается девятью способами, в каждом все буквы', () => {
  for (const [k, [, f]] of Object.entries(VIDY_ZAPISI)) for (const q of ABC) assert.ok(f().toUpperCase().includes(q.b), `${k}: ${q.b}`);
});

test('лабиринт проходит от A до Z по соседним клеткам', () => {
  const ryad = ABC.map((q) => q.b);
  const { pole, put } = labirint(7, 9, 4, ryad);
  assert.equal(put.map((k) => pole[k]).join(''), ryad.join(''));
  for (let i = 1; i < put.length; i++) assert.ok([1, 7].includes(Math.abs(put[i] - put[i - 1])), String(i));
});

test('задания без двусмысленностей', () => {
  const pohozhi = 'ABCEHKMOPTXY';
  assert.equal([...ANGL_TOLKO, ...pohozhi].sort().join(''), ABC.map((q) => q.b).join(''));
  assert.ok(RUS_TOLKO.every((b) => !/[A-Z]/.test(b)));
  assert.equal(new Set(NAZVANIYA.map((b) => ABC.find((q) => q.b === b).rus)).size, NAZVANIYA.length);
  for (const [slova] of PO_PORYADKU) assert.equal(new Set(slova).size, slova.length);
  assert.equal(new Set(PO_PORYADKU[0][0].map((s) => s[0])).size, 8, 'первые буквы разные');
  assert.equal(new Set(SHIFR.map(([s]) => s)).size, SHIFR.length);
});

test('фразы короткие, слова сцен начинаются на свою букву и есть на странице', () => {
  for (const q of ABC) {
    const s = SCENY[q.b];
    const n = s.skor.split(' ').length;
    assert.ok(n >= 3 && n <= 7, `${q.b}: ${n} слов`);
    for (const w of s.slova) { assert.ok(w.en && w.tr && w.ru, `${q.b}: ${w.en}`); assert.ok(q.b === 'X' ? w.en.includes('x') : w.en.startsWith(q.m), `${q.b}: ${w.en}`); }
    assert.ok(str.includes(s.skor) && str.includes(s.perevod), q.b);
  }
});

test('все листы английского алфавита лежат на месте и показаны на странице', () => {
  for (const q of LISTY) for (const f of [`${q.id}.pdf`, `${q.id}.webp`, ...(q.raskraska ? [`${q.id}-chb.pdf`] : [])]) {
    const u = f.endsWith('.pdf') ? `../../pdf/angliyskiy-alfavit/${f}` : f; // PDF во втором репозитории
    assert.ok(est(new URL(u, PAPKA)), f);
    assert.ok(str.includes(`"${u}"`), f);
  }
});
