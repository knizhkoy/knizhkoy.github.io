// Картинки и карточки по теме: у каждой есть предмет и загадка в четыре строки, игры собраны верно, файлы на месте.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { est } from '../scripts/lib/pdf-otdelno.mjs';
import { PREDMETY } from '../scripts/lib/predmety.mjs';
import { shirina } from '../site/js/engine/shirina.js';

for (const f of readdirSync(new URL('../scripts/lib/', import.meta.url)).filter((x) => /^karty-.+\.mjs$/.test(x))) {
  const K = await import(`../scripts/lib/${f}`);
  const DIR = new URL(`../site/shablony/${K.PAPKA}/`, import.meta.url);
  const ids = K.KARTY.map((q) => q.id); const vse = [...ids, ...(K.GOSTI ?? []).map((q) => q.id)];

  test(`${f}: слова, предметы и загадки`, () => {
    assert.equal(new Set(ids).size, ids.length);
    const vParah = K.KARTY.filter((q) => !K.BEZ_PARY?.includes(q.id));
    // Одну еду могут есть несколько зверей: тогда предметы не повторяются только в пределах листа
    if (!K.VESHCHI_POVTOR) assert.equal(new Set(vParah.map((q) => q.veshch)).size, vParah.length, 'предметы в парах не повторяются');
    for (const p of K.PARY) assert.equal(new Set(p.map((id) => K.KARTY.find((q) => q.id === id)?.veshch)).size, p.length, `на листе два одинаковых предмета: ${p}`);
    for (const q of K.KARTY) {
      assert.ok(K.CHELOVEK[q.id] && PREDMETY[q.veshch], q.id);
      assert.equal(q.zagadka.length, 4, q.id);
      for (const s of q.zagadka) assert.ok(shirina(s, 5.8) <= 97 - 14, `строка мельче остальных: ${s}`);
      assert.ok(!q.zagadka.join(' ').toLowerCase().includes(q.name.toLowerCase()), `отгадка в загадке: ${q.name}`);
    }
  });

  test(`${f}: в играх никто не потерян и не повторяется`, () => {
    const pary = K.PARY.flat();
    assert.equal(new Set(pary).size, pary.length);
    assert.ok(pary.length >= ids.length - 1 - (K.BEZ_PARY?.length ?? 0));
    assert.ok(!K.BEZ_PARY?.some((id) => pary.includes(id)));
    // В лото у каждой клетки своя карточка: картинка на двух полях, значит, и карточек две
    const skolko = (list, id) => list.filter((x) => x === id).length; const loto = K.LOTO.flat();
    for (const id of loto) assert.equal(skolko(loto, id), K.VSE ? skolko(K.VSE, id) : 1, id);
    assert.ok(new Set(loto).size >= ids.length - 1);
    for (const id of [...K.PARY, ...K.LOTO, ...K.TENI, K.PAZLY, K.KNIZHKA].flat()) assert.ok(vse.includes(id) && K.CHELOVEK[id], id);
    for (const id of [...K.PARY, K.PAZLY].flat()) assert.ok(ids.includes(id), `нет своей картинки: ${id}`);
    assert.ok(K.LOTO.every((p) => p.length === 8 && new Set(p).size === 8));
  });

  test(`${f}: на странице все картинки и наборы, файлы есть`, () => {
    const html = readFileSync(new URL('index.html', DIR), 'utf8');
    const pdf = html.includes(`href="../../pdf/${K.PAPKA}/`) ? `../../pdf/${K.PAPKA}/` : ''; // листы раздела могли переехать во второе хранилище
    for (const [, u] of html.matchAll(/(?:href|src)="((?:\.\.\/\.\.\/pdf\/[\w-]+\/)?[\w-]+\.(?:pdf|webp))"/g)) assert.ok(est(new URL(u, DIR)), u);
    for (const q of K.KARTY) assert.ok(html.includes(`${q.zagadka.join('<br>')} <b>${q.name}</b>`), `загадка на странице: ${q.name}`);
  });
}
