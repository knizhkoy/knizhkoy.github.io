// Слоги и «Найди лишнее»: слоги без ошибок правописания, рисунки на месте, ряд продолжается однозначно.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONSONANTS, VOWELS, syllables, WORDS, PAIRS, ODD, ROWS, SHOWN, EMPTY, rowItems } from '../scripts/lib/logika.mjs';
import { PIC } from '../scripts/lib/risunki.mjs';

test('слоги: 20 согласных, нет «жы», «чя» и подобных', () => {
  assert.equal(CONSONANTS.length, 20);
  const all = CONSONANTS.flatMap(syllables);
  for (const s of all) assert.ok(!/[ЖШЧЩ][ЫЮЯ]|[ЧЩ]О|[ГКХ][ЫЮЯ]/.test(s), s);
  assert.equal(new Set(all).size, all.length);
});

test('слова по слогам: в каждом слоге ровно одна гласная, буква листа есть в слове', () => {
  for (const c of CONSONANTS) {
    assert.equal(WORDS[c]?.length, 4, c);
    for (const w of WORDS[c]) assert.ok(w.includes(c), `${c}: ${w}`);
  }
  for (const w of [...Object.values(WORDS).flat(), ...PAIRS.flatMap(([, l]) => l.map((x) => x[0]))]) {
    for (const s of w.split('-')) assert.equal([...s].filter((x) => VOWELS.includes(x) || x === 'Э').length, 1, `${w}: ${s}`);
  }
});

test('все рисунки есть в общей библиотеке, в ряду «найди лишнее» они разные', () => {
  const need = [...PAIRS.flatMap(([, l]) => l.map((x) => x[1])), ...ODD.flatMap(([, l]) => l.flatMap(([a, b]) => [...a.split(' '), b])), ...ROWS.flatMap(([, l]) => l.flatMap(([, p]) => p.split(' ')))];
  for (const n of need) assert.ok(PIC[n], `нет рисунка ${n}`);
  for (const [, l] of ODD) for (const [same, odd, why] of l) assert.ok(new Set([...same.split(' '), odd]).size === 4 && why, odd);
});

test('продолжи ряд: по видимой части узор восстанавливается однозначно', () => {
  for (const [, l] of ROWS) {
    for (const r of l) {
      const items = rowItems(r);
      const seen = items.slice(0, SHOWN);
      const p = r[0].length;
      assert.ok(SHOWN > p, `${r}: узор не успевает повториться`);
      // Самый короткий период, который подходит к видимой части, — и есть узор ряда
      const shortest = [...Array(SHOWN).keys()].slice(1).find((k) => seen.every((x, i) => i < k || x === seen[i - k]));
      assert.equal(shortest, p, String(r));
      assert.equal(items.length, SHOWN + EMPTY);
    }
  }
});
