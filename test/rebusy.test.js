// Ребусы: каждый готовый читается обратно, картинки есть, на странице стоят все листы; генератор справляется со словами из примеров.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { kartinki, narisovat, nepohozhiy, norm, prochitat, razbor, sostavit, varianty, zapis } from '../site/js/engine/rebus.js';
import { chtoNarisovano, listy, otvety, poyasnit, verno, W } from '../site/js/engine/rebus-list.js';
import { shirina } from '../site/js/engine/shirina.js';
import { est } from '../scripts/lib/pdf-otdelno.mjs';
import { LISTY, zagolovok } from '../scripts/lib/rebusy.mjs';

const chitat = (p) => readFileSync(new URL(`../site/shablony/${p}`, import.meta.url), 'utf8');
const R = JSON.parse(chitat('generator-rebusov/kartinki.json'));
const SLOVA = Object.keys(R);
const chisla = (list) => assert.doesNotMatch(JSON.stringify(list), /null|NaN|undefined/);

test('готовые ребусы читаются как слово, картинки нарисованы, на листе нет двух одинаковых слов', () => {
  for (const l of LISTY) {
    assert.equal(new Set(l.rebusy.map((q) => q.slovo)).size, l.rebusy.length, l.id);
    for (const q of l.rebusy) {
      assert.ok(verno(q), `${l.id}: ${q.slovo} ≠ ${prochitat(q.chasti)}`);
      for (const k of [...kartinki(q.chasti), ...chtoNarisovano(q.chasti)]) assert.ok(R[k], `${l.id}: нет картинки «${k}»`);
      assert.equal(zapis(razbor(zapis(q.chasti))), zapis(q.chasti), q.slovo);
      assert.ok(poyasnit(q.chasti).length > 2);
    }
  }
});

test('листы: всё внутри полей, клеток столько, сколько букв', () => {
  for (const l of LISTY) {
    const zad = listy(l.rebusy, R, { nazvanie: zagolovok(l) }); const otv = otvety(l.rebusy, R, { nazvanie: zagolovok(l) });
    assert.equal(zad.length + otv.length, 2, l.id);
    for (const q of [...zad[0], ...otv[0]].filter((x) => x.t)) { const w = shirina(q.t, q.size, true); const x = q.sleva ? q.x : q.x - w / 2; assert.ok(x > 9 && x + w < W - 9 && q.y > 9 && q.y < 292, `${l.id}: «${q.t}»`); }
    chisla(zad); chisla(otv);
    const kletok = zad[0].filter((q) => /^(M[\d.]+ [\d.]+h[\d.]+v[\d.]+h-[\d.]+Z)+$/.test(q.d ?? '')).map((q) => q.d.split('Z').length - 1);
    for (const { slovo } of l.rebusy) assert.ok(kletok.includes(slovo.length), `${l.id}: ${slovo}`);
  }
});

test('на странице есть карточка каждого листа, в игре все слова', () => {
  const html = chitat('rebusy/index.html'); const igra = JSON.parse(chitat('rebusy/rebusy.json'));
  for (const l of LISTY) for (const f of [`rebusy-${l.id}.pdf`, `rebusy-${l.id}-chb.pdf`]) { assert.equal(html.split(`href="../../pdf/rebusy/${f}"`).length, 2, f); assert.ok(est(new URL(`../site/pdf/rebusy/${f}`, import.meta.url)), f); }
  assert.equal(Object.values(igra).flat().length, LISTY.reduce((n, l) => n + l.rebusy.length, 0));
  for (const [slovo, z] of Object.values(igra).flat()) assert.ok(verno({ slovo, chasti: razbor(z) }), slovo);
  const v = [...html.matchAll(/<option value="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual([...v].sort(), Object.keys(igra).sort());
  for (const [, k] of html.matchAll(/data-igra="([^"]+)"/g)) assert.ok(igra[k], k);
});

test('генератор: слова из примеров и обычные слова складываются на каждом уровне', () => {
  const primery = [...chitat('generator-rebusov/index.html').matchAll(/data-primer="([^"]+)"/g)].flatMap((m) => m[1].toLowerCase().split(', '));
  assert.ok(primery.length > 30);
  for (const slovo of [...primery, 'мама', 'папа', 'солнце', 'дружба', 'поздравляем', 'ёжик', 'любовь', 'электричество', 'день', 'рождения']) for (const uroven of [1, 2, 3]) {
    const vse = varianty(slovo, SLOVA, uroven);
    assert.ok(vse.length, `${slovo}, уровень ${uroven}`);
    for (const { chasti } of vse) { assert.equal(norm(prochitat(chasti)), norm(slovo), slovo); assert.ok(!kartinki(chasti).includes(slovo), `${slovo}: ответ нарисован`); }
    chisla(narisovat(vse[0].chasti, R, [0, 0, 100, 40]));
  }
  assert.deepEqual(varianty('ъъъ', SLOVA, 1), []);
  const vse = varianty('подарок', SLOVA, 2);
  assert.notDeepEqual(vse[nepohozhiy(vse, new Set(kartinki(vse[0].chasti)))], vse[0], 'на листе не повторяются картинки');
  assert.ok(sostavit('ракушка', SLOVA).length);
});
