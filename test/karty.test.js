// Картинки и карточки по теме: у каждой есть предмет и загадка в четыре строки, игры собраны верно, файлы на месте.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { PREDMETY } from '../scripts/lib/predmety.mjs';
import { shirina } from '../site/js/engine/shirina.js';

for (const f of readdirSync(new URL('../scripts/lib/', import.meta.url)).filter((x) => /^karty-.+\.mjs$/.test(x))) {
  const K = await import(`../scripts/lib/${f}`);
  const DIR = new URL(`../site/shablony/${K.PAPKA}/`, import.meta.url);
  const ids = K.KARTY.map((q) => q.id); const vse = [...ids, ...(K.GOSTI ?? []).map((q) => q.id)];

  test(`${f}: слова, предметы и загадки`, () => {
    assert.equal(new Set(ids).size, ids.length);
    assert.equal(new Set(K.KARTY.map((q) => q.veshch)).size, ids.length, 'предметы не повторяются');
    for (const q of K.KARTY) {
      assert.ok(K.CHELOVEK[q.id] && PREDMETY[q.veshch], q.id);
      assert.equal(q.zagadka.length, 4, q.id);
      for (const s of q.zagadka) assert.ok(shirina(s, 5.8) <= 97 - 14, `строка мельче остальных: ${s}`);
      assert.ok(!q.zagadka.join(' ').toLowerCase().includes(q.name.toLowerCase()), `отгадка в загадке: ${q.name}`);
    }
  });

  test(`${f}: в играх никто не потерян и не повторяется`, () => {
    for (const nabor of [K.PARY, K.LOTO]) { const kto = nabor.flat(); assert.equal(new Set(kto).size, kto.length); assert.ok(kto.length >= ids.length - 1); }
    for (const id of [...K.PARY, ...K.LOTO, ...K.TENI, K.PAZLY, K.KNIZHKA].flat()) assert.ok(vse.includes(id) && K.CHELOVEK[id], id);
    for (const id of [...K.PARY, K.PAZLY].flat()) assert.ok(ids.includes(id), `нет своей картинки: ${id}`);
    assert.ok(K.LOTO.every((p) => p.length === 8));
  });

  test(`${f}: на странице все картинки и наборы, файлы есть`, () => {
    const html = readFileSync(new URL('index.html', DIR), 'utf8');
    for (const id of ids) assert.ok(html.includes(`href="kartinka-${id}.pdf"`) && html.includes(`href="kartinka-${id}-raskraska.pdf"`), id);
    for (const [, u] of html.matchAll(/(?:href|src)="([\w-]+\.(?:pdf|webp))"/g)) assert.ok(existsSync(new URL(u, DIR)), u);
    for (const q of K.KARTY) assert.ok(html.includes(`${q.zagadka.join('<br>')} <b>${q.name}</b>`), `загадка на странице: ${q.name}`);
  });
}
