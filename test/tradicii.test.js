// Семейные традиции: сто разных идей, карточки и список печатаются целиком, на странице то же, что в файлах.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GRUPPY, IDEI, V_BANKU } from '../scripts/lib/tradicii-idei.mjs';
import { razlozhit } from '../site/js/engine/proekt.js';
import { kartochkami, spiskom } from '../site/js/engine/tradicii.js';

const vse = Object.values(IDEI).flat();
const html = readFileSync(new URL('../site/shablony/semeynye-tradicii/index.html', import.meta.url), 'utf8');

test('традиций ровно сто, все разные, без точки в конце, все на странице', () => {
  assert.deepEqual(Object.keys(IDEI), Object.keys(GRUPPY));
  assert.equal(vse.length, 100);
  assert.equal(new Set(vse.map((t) => t.toLowerCase())).size, 100);
  assert.equal(V_BANKU.flatMap((g) => IDEI[g]).length, 48);
  for (const t of vse) { assert.match(t, /^[А-ЯЁ0-9].*[^.\s]$/, t); assert.ok(html.includes(`<span>${t}</span>`), t); }
});

test('список и карточки: ничего не потерялось, слова внутри своей клетки, лист карточек полный', () => {
  const o = { cvetno: true, gotovo: true, akcent: '#b8451f' };
  const slova = (l) => razlozhit(l, o).filter((q) => q.t);
  const bezProbelov = (t) => t.replace(/\s/g, '');
  const spisok = spiskom(vse);
  assert.equal(spisok.length, 9);
  const naListah = bezProbelov(spisok.flatMap(slova).map((q) => q.t).join(''));
  for (const t of vse) assert.ok(naListah.includes(bezProbelov(t)), t);
  for (const l of spisok) for (const q of slova(l)) assert.ok(q.x >= 21.9 && q.x + q.w <= 198.1 && q.y <= 290 && (q.size >= 4 || q.t === 'книжкой.рф'), `${q.t}: ${q.x} ${q.y} ${q.size}`);
  const karty = Object.entries(IDEI).flatMap(([g, i]) => i.map((t) => [...GRUPPY[g], t]));
  const listy = kartochkami(karty);
  assert.equal(listy.length, 9);
  for (const l of listy) {
    assert.equal(l.karty.length, 12);
    for (const q of slova(l)) {
      const n = Math.floor((q.x - 12) / 62);
      assert.ok(q.t === 'книжкой.рф' || (q.x > 12 + n * 62 + 3 && q.x + q.w < 12 + (n + 1) * 62 - 3 && q.size > 3.4), `${q.t}: ${q.x} ${q.w} ${q.size}`);
    }
  }
  const naKartah = bezProbelov(listy.flatMap(slova).map((q) => q.t).join(''));
  for (const t of vse) assert.ok(naKartah.includes(bezProbelov(t)), t);
});
