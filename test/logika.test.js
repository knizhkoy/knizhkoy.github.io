// Слоги и «Найди лишнее»: слоги без ошибок правописания, рисунки на месте, ряд продолжается однозначно.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONSONANTS, VOWELS, syllables, WORDS, PAIRS, ODD, ROWS, SHOWN, EMPTY, rowItems, ODD_WORDS } from '../scripts/lib/logika.mjs';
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

test('лишнее слово: 6 листов по 10, слова в ряду разные, подсказка к буквам верна', () => {
  assert.equal(ODD_WORDS.length, 6);
  const seen = new Set();
  for (const { name, rows } of ODD_WORDS) {
    assert.equal(rows.length, 10, name);
    for (const [same, odd, why] of rows) {
      const words = [...same.split(' '), odd];
      assert.equal(new Set(words).size, 4, same);
      assert.ok(words.every((w) => w.length <= 11), `не влезет: ${words}`);
      assert.ok(why.length <= 75, `длинный ответ: ${why}`);
      assert.ok(!seen.has(same), `повтор: ${same}`);
      seen.add(same);
    }
  }
  const vowels = (w) => [...w].filter((c) => 'аоуыиеёюяэ'.includes(c));
  // Признак, по которому лишнее слово отличается: у трёх он одинаковый, у лишнего другой
  const SIGN = {
    'Посмотри на первую букву': (w) => w[0], 'Посмотри на последнюю букву': (w) => w.at(-1), 'Сосчитай слоги': (w) => vowels(w).length, 'Найди гласную букву': (w) => vowels(w).join(''),
    'Сосчитай буквы': (w) => w.length, 'Первая буква: гласная или согласная?': (w) => vowels(w[0]).length, 'Поищи ЖИ и ШИ': (w) => /[жш]и/.test(w), 'Посмотри на конец слова': (w) => w.endsWith('ь'),
    'Поищи двойные согласные': (w) => /([^аоуыиеёюяэ])\1/.test(w), 'Зачем здесь мягкий знак?': (w) => /ь[еёюяи]/.test(w),
  };
  let checked = 0;
  for (const { rows } of ODD_WORDS) for (const [same, odd, , hint] of rows) {
    if (!SIGN[hint]) continue;
    const s = same.split(' ').map(SIGN[hint]);
    assert.ok(s.every((x) => x === s[0]) && SIGN[hint](odd) !== s[0], `${hint}: ${same} / ${odd}`);
    checked++;
  }
  assert.equal(checked, 12);
});
