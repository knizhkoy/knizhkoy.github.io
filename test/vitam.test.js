// Тесты страницы «Витамины»: node --test test/vitam.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as vitam from '../site/js/engine/vitam.js';
import { NABORY, VOPROSY_LISTOV } from '../scripts/lib/vitam-nabor.mjs';

const EXPECTED_IDS = ['A', 'B1', 'B2', 'B3', 'B5', 'B6', 'B7', 'B9', 'B12', 'C', 'D', 'E', 'K'];

test('все 13 витаминов заполнены и делятся на воду и жир', () => {
  assert.equal(vitam.VITAMINY.length, 13);
  assert.deepEqual(vitam.VITAMINY.map((v) => v.id), EXPECTED_IDS);
  for (const v of vitam.VITAMINY) {
    assert.ok(v.imya && v.drugie && v.zachem && v.produkty && v.deficit && v.gotovka);
    assert.ok(v.rastv === 'вода' || v.rastv === 'жир');
  }
  assert.deepEqual(vitam.poRastvorimosti('жир').map((v) => v.id), ['A', 'D', 'E', 'K']);
  assert.equal(vitam.poRastvorimosti('вода').length, 9);
});

test('ровно 60 уникальных продуктов и все ссылки на витамины верны', () => {
  assert.equal(vitam.PRODUKTY.length, 60);
  const ids = new Set(vitam.PRODUKTY.map((p) => p.id));
  const names = new Set(vitam.PRODUKTY.map((p) => p.nazv));
  assert.equal(ids.size, 60);
  assert.equal(names.size, 60);
  const validVit = new Set(EXPECTED_IDS);
  for (const p of vitam.PRODUKTY) {
    assert.ok(p.vitaminy.length >= 1, `у продукта ${p.nazv} нет витаминов`);
    for (const vid of p.vitaminy) assert.ok(validVit.has(vid), `неизвестный витамин ${vid}`);
  }
});

test('прямой и обратный поиск согласованы', () => {
  for (const v of vitam.VITAMINY) {
    const prods = vitam.produktySVitaminom(v.id);
    assert.ok(prods.length >= 1, `для ${v.id} нет продуктов`);
    for (const p of prods) {
      const rev = vitam.vitaminyVProdukte(p.id);
      assert.ok(rev && rev.vitaminy.some((x) => x.id === v.id));
    }
  }
});

test('фильтр продуктов и пустой/неверный ввод работают спокойно', () => {
  assert.equal(vitam.naytiVitamin(''), null);
  assert.equal(vitam.naytiVitamin('Z99'), null);
  assert.equal(vitam.naytiProdukt('нет'), null);
  assert.equal(vitam.vitaminyVProdukte('нет'), null);
  assert.deepEqual(vitam.produktySVitaminom('нет'), []);
  assert.equal(vitam.naytiProduktPoNazvaniyu('').length, 60);
  assert.ok(vitam.naytiProduktPoNazvaniyu('свёкла').length === 1);
  assert.ok(vitam.naytiProduktPoNazvaniyu('свекла').length === 1);
  assert.equal(vitam.naytiProduktPoNazvaniyu('несуществующийпродукт').length, 0);
});

test('в тренажёре не меньше 70 уникальных вопросов по всем 5 темам', () => {
  const qs = vitam.vseVoprosy();
  assert.ok(qs.length >= 70, `вопросов ${qs.length}, нужно >= 70`);
  assert.equal(new Set(qs.map((q) => q.id)).size, qs.length);
  assert.equal(new Set(qs.map((q) => q.vopros)).size, qs.length);
  for (const tema of ['produkt', 'bolezn', 'rastv', 'istoriya', 'verno']) {
    const count = qs.filter((q) => q.tip === tema).length;
    assert.ok(count >= 10, `в теме ${tema} всего ${count} вопросов`);
  }
});

test('у каждого вопроса тренажёра 3 разных варианта и ровно 1 верный', () => {
  for (const q of vitam.vseVoprosy()) {
    const v = vitam.variantyVoprosa(q, () => 0.37);
    assert.equal(v.length, 3, `вопрос ${q.id}`);
    assert.equal(new Set(v.map((x) => x.t)).size, 3, `повтор вариантов в ${q.id}`);
    assert.equal(v.filter((x) => x.verno).length, 1, `число верных ответов в ${q.id}`);
  }
  assert.equal(vitam.vzyatVoprosy('vse', 15, () => 0.5).length, 15);
  assert.equal(vitam.vzyatVoprosy('istoriya', 5, () => 0.1).length, 5);
});

test('вопросы на листах не повторяют вопросы тренажёра', () => {
  const norm = (s) => s.toLowerCase().replace(/ё/g, 'е').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const trenSet = new Set(vitam.vseVoprosy().map((q) => norm(q.vopros)));
  for (const q of VOPROSY_LISTOV) {
    assert.ok(!trenSet.has(norm(q)), `повтор вопроса между листом и тренажёром: ${q}`);
  }
});

test('все 6 наборов листов есть, поля уникальны и без NaN', () => {
  const n = NABORY.vitam;
  assert.ok(n && n.LISTY.length === 6);
  for (const k of ['id', 'n', 't', 'alt']) {
    assert.equal(new Set(n.LISTY.map((x) => x[k])).size, 6, `повтор ${k}`);
  }
  for (const l of n.LISTY) {
    for (const svg of l.listy()) {
      assert.ok(!/NaN|undefined|null|\[object/.test(svg), `мусор в листе ${l.id}`);
    }
  }
});

test('все именованные импорты vitam-stranica.js есть в vitam.js', () => {
  const src = readFileSync(new URL('../site/js/vitam-stranica.js', import.meta.url), 'utf8');
  const m = src.match(/import\s*\{([^}]+)\}\s*from\s*'\.\/engine\/vitam\.js'/);
  assert.ok(m, 'не найден импорт из engine/vitam.js');
  const names = m[1].split(',').map((s) => s.trim()).filter(Boolean);
  for (const name of names) {
    assert.ok(name in vitam, `в vitam.js нет экспорта ${name}`);
  }
});
