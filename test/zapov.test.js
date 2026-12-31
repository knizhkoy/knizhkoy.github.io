import test from 'node:test';
import assert from 'node:assert/strict';
import {
  KVIZ,
  MESTA,
  RAZL,
  VOPROSY_KLASSA,
  ZONY,
  filtrMest,
  formatPloshchad,
  proektVListy,
  proektVTekst,
  proveritKviz,
  proveritSluchay,
  sklon,
  sostavitProekt,
  sostavitRasskaz,
} from '../site/js/engine/zapov.js';

test('в каталоге ровно 40 мест: 22 заповедника, 10 нацпарков РФ, 8 парков мира', () => {
  assert.equal(MESTA.length, 40);
  assert.equal(MESTA.filter((m) => m.tip === 'zapovednik').length, 22);
  assert.equal(MESTA.filter((m) => m.tip === 'park-rf').length, 10);
  assert.equal(MESTA.filter((m) => m.tip === 'park-mir').length, 8);
  assert.equal(new Set(MESTA.map((m) => m.id)).size, 40);
});

test('все места имеют заполненные поля, год 1864–2026, зону из списка и 8–12 предложений', () => {
  const zonyIds = new Set(ZONY.map((z) => z.id));
  for (const m of MESTA) {
    assert.ok(m.nazvanie.length > 4, m.id);
    assert.ok(m.kratko.length > 3, m.id);
    assert.ok(m.region.length > 2, m.id);
    assert.ok(m.god >= 1864 && m.god <= 2026, `${m.id}: god=${m.god}`);
    assert.ok(m.ploshchadKm2 > 0, `${m.id}: ploshchad`);
    assert.ok(zonyIds.has(m.zona), `${m.id}: zona=${m.zona}`);
    assert.ok(m.ohranyayut.length >= 4 && m.ohranyayut.length <= 6, `${m.id}: ohranyayut`);
    assert.ok(m.fakt.length > 10, `${m.id}: fakt`);
    assert.ok(m.mozhnoLi.length > 10, `${m.id}: mozhnoLi`);
    assert.ok(m.url.startsWith('http'), `${m.id}: url`);
    assert.ok(m.soobshchenie.length >= 8 && m.soobshchenie.length <= 12, `${m.id}: len=${m.soobshchenie.length}`);
  }
});

test('оглавление проекта строго совпадает со страницами', () => {
  const p = sostavitProekt({ imya: 'Петя и Оля', klass: '4 «Б»', mestoIds: ['barguzinskiy', 'kavkazskiy', 'yellouston'] });
  assert.equal(p.stranicy.length, 7);
  for (const row of p.oglavlenie) {
    const page = p.stranicy.find((s) => s.nomer === row.nomer);
    assert.ok(page, `нет страницы ${row.nomer}`);
    assert.equal(page.zagolovok, row.nazvanie);
  }
});

test('фильтр мест по зоне и поиску работает', () => {
  const tayga = filtrMest({ z: 'tayga' });
  assert.ok(tayga.length >= 5);
  assert.ok(tayga.every((m) => m.zona === 'tayga'));
  const tigr = filtrMest({ q: 'тигр' });
  assert.ok(tigr.some((m) => m.id === 'sihote-alinskiy'));
});

test('рассказ для класса собирается на 5, 8 и 12 предложений и различается при заменах', () => {
  const r5 = sostavitRasskaz({ mestoIds: ['barguzinskiy'], kolvo: 5 });
  const r8 = sostavitRasskaz({ mestoIds: ['barguzinskiy'], kolvo: 8 });
  const r12 = sostavitRasskaz({ mestoIds: ['barguzinskiy'], kolvo: 12 });
  assert.equal(r5.predlozheniya.length, 5);
  assert.equal(r8.predlozheniya.length, 8);
  assert.equal(r12.predlozheniya.length, 12);

  const r8b = sostavitRasskaz({ mestoIds: ['barguzinskiy'], kolvo: 8, zameny: { 0: 1, 2: 2 } });
  assert.notEqual(r8.tekst, r8b.tekst);
  const rOther = sostavitRasskaz({ mestoIds: ['sochinskiy'], kolvo: 8 });
  assert.notEqual(r8.tekst, rOther.tekst);
});

test('викторина (40), «можно или нельзя» (24) и вопросы класса (12) полные и корректные', () => {
  assert.equal(KVIZ.length, 40);
  assert.equal(RAZL.length, 24);
  assert.equal(VOPROSY_KLASSA.length, 12);
  KVIZ.forEach((v, i) => {
    assert.equal(v.otvety.length, 3);
    assert.equal(proveritKviz(i, v.verno).da, true);
    assert.equal(proveritKviz(i, (v.verno + 1) % 3).da, false);
  });
  RAZL.forEach((s, i) => {
    assert.equal(proveritSluchay(i, s.mozhno).da, true);
    assert.equal(proveritSluchay(i, !s.mozhno).da, false);
  });
});

test('склонения, площадь, текст проекта и страницы для listyPdf', () => {
  assert.equal(sklon(1, ['место', 'места', 'мест']), 'место');
  assert.equal(sklon(2, ['место', 'места', 'мест']), 'места');
  assert.equal(sklon(5, ['место', 'места', 'мест']), 'мест');
  assert.equal(sklon(11, ['место', 'места', 'мест']), 'мест');
  assert.ok(formatPloshchad(41692).includes('≈'));
  const p = sostavitProekt({ mestoIds: ['barguzinskiy', 'ostrov-vrangelya'] });
  const txt = proektVTekst(p);
  assert.ok(txt.includes('Баргузинский'));
  const { vse } = proektVListy(p);
  assert.equal(vse.length, p.stranicy.length);
});

test('в текстах движка и словарей нет длинного тире', () => {
  const dump = JSON.stringify({ MESTA, KVIZ, RAZL, VOPROSY_KLASSA });
  assert.equal(dump.includes('\u2014'), false);
});
