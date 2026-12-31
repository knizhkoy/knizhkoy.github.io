import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  CVETA_STRANIC,
  DELA_12,
  GRUPPY,
  VIDY,
  VOPROSY_BEDY,
  VOPROSY_KLASS,
  ZNAKI_BEDY,
} from '../site/js/engine/podzas-slova.js';
import {
  OBRAZEC_PROEKTA,
  ikonkaSvg,
  listyProekta,
  proveritOtvetBedy,
  proveritSkladku,
  raskladkaKnizhki,
  sborkaTeksta,
  sklonit,
  sobratRasskaz,
  stranicyKnizhki,
  vybratVidy,
} from '../site/js/engine/podzas.js';

test('в базе ровно 24 вида: 10 зверей, 6 птиц, 5 растений, 3 насекомых', () => {
  assert.equal(VIDY.length, 24);
  assert.equal(new Set(VIDY.map((v) => v.id)).size, 24);
  const byGroup = Object.keys(GRUPPY).reduce((acc, k) => {
    acc[k] = VIDY.filter((v) => v.gruppa === k).length;
    return acc;
  }, {});
  assert.deepEqual(byGroup, { zver: 10, ptica: 6, rastenie: 5, nasekomoe: 3 });
});

test('у каждого из 24 видов заполнены все поля и рассказ из 6–8 предложений', () => {
  for (const v of VIDY) {
    assert.ok(v.id && v.nazvanie && v.lat && v.kat && v.cvet);
    assert.ok(ZNAKI_BEDY[v.znak], `неизвестный знак беды у ${v.id}`);
    assert.ok(v.kakVyglyadit && v.gdeZhivyot && v.pochemuMalo && v.sovet);
    assert.ok(Array.isArray(v.rasskaz));
    assert.ok(v.rasskaz.length >= 6 && v.rasskaz.length <= 8, `${v.id}: предложений ${v.rasskaz.length}`);
    for (const s of v.rasskaz) assert.ok(s.trim().length > 10);
  }
});

test('выбор 3–8 видов работает и отсеивает неверные границы', () => {
  assert.equal(vybratVidy(['amurskiy-tigr', 'sterh']).ok, false);
  assert.equal(vybratVidy(['amurskiy-tigr', 'sterh', 'zubr']).ok, true);
  assert.equal(vybratVidy(VIDY.slice(0, 8).map((v) => v.id)).ok, true);
  assert.equal(vybratVidy(VIDY.slice(0, 9).map((v) => v.id)).ok, false);
  assert.equal(vybratVidy(['amurskiy-tigr', 'amurskiy-tigr', 'sterh', 'zubr']).vidy.length, 3);
});

test('книжка из одного листа складывается в порядок 1–8', () => {
  const res = proveritSkladku();
  assert.equal(res.rotOk, true);
  assert.deepEqual(res.poryadok, [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.equal(res.vseVerno, true);
  const str = stranicyKnizhki(OBRAZEC_PROEKTA);
  const cells = raskladkaKnizhki(str);
  assert.equal(cells.length, 8);
  assert.equal(new Set(cells.map((c) => c.position)).size, 8);
});

test('30 вопросов «почему стало мало»: один верный ответ у каждого и нет дублей вопросов', () => {
  assert.equal(VOPROSY_BEDY.length, 30);
  assert.equal(new Set(VOPROSY_BEDY.map((q) => q.vopros)).size, 30);
  for (const q of VOPROSY_BEDY) {
    assert.ok(VIDY.some((v) => v.id === q.vid), `неизвестный вид ${q.vid}`);
    assert.equal(q.otvety.length, 4);
    assert.equal(new Set(q.otvety).size, 4);
    assert.ok(q.verno >= 0 && q.verno < q.otvety.length);
    assert.ok(q.razbor && q.razbor.length > 10);
    assert.equal(proveritOtvetBedy(q, q.verno).verno, true);
    assert.equal(proveritOtvetBedy(q, (q.verno + 1) % 4).verno, false);
  }
});

test('12 вопросов для класса, 12 дел и 6 цветов страниц', () => {
  assert.equal(VOPROSY_KLASS.length, 12);
  assert.equal(DELA_12.length, 12);
  assert.equal(new Set(DELA_12).size, 12);
  assert.equal(CVETA_STRANIC.length, 6);
});

test('рассказ для класса собирается на 5, 8 и 12 предложений, замена и разные ответы работают', () => {
  for (const n of [5, 8, 12]) {
    const r = sobratRasskaz({ ...OBRAZEC_PROEKTA, dlina: n });
    assert.equal(r.predlozheniya.length, n);
  }
  const r1 = sobratRasskaz({ imya: 'Петя', klass: '2', mesto: 'село Озёрное', vidy: ['zubr', 'filin', 'zhenshen'], dlina: 8 });
  const r2 = sobratRasskaz({ imya: 'Катя', klass: '2', mesto: 'город Сосновый', vidy: ['kalan', 'berkut', 'zhuk-olen'], dlina: 8 });
  assert.notEqual(r1.text, r2.text);
  const rSwap = sobratRasskaz({ ...OBRAZEC_PROEKTA, dlina: 8, zamena: { 0: 1 } });
  const rBase = sobratRasskaz({ ...OBRAZEC_PROEKTA, dlina: 8 });
  assert.notEqual(rSwap.predlozheniya[0].text, rBase.predlozheniya[0].text);
});

test('listyProekta возвращает корректные листы для А4 и складной книжки без NaN/undefined', () => {
  for (const format of ['a4', 'knizhka']) {
    const pages = listyProekta({ ...OBRAZEC_PROEKTA, format });
    assert.ok(pages.length >= 1);
    const json = JSON.stringify(pages);
    assert.equal(/NaN|undefined|\[object/.test(json), false);
  }
});

test('sborkaTeksta содержит название, рассказ, виды и 12 дел', () => {
  const txt = sborkaTeksta(OBRAZEC_PROEKTA);
  assert.ok(txt.includes('НАША КРАСНАЯ КНИГА'));
  assert.ok(txt.includes('Амурский тигр'));
  assert.ok(txt.includes('12. '));
});

test('склонения и значки SVG работают корректно', () => {
  assert.equal(sklonit(1, 'вид', 'вида', 'видов'), 'вид');
  assert.equal(sklonit(3, 'вид', 'вида', 'видов'), 'вида');
  assert.equal(sklonit(5, 'вид', 'вида', 'видов'), 'видов');
  assert.equal(sklonit(11, 'вид', 'вида', 'видов'), 'видов');
  for (const k of Object.keys(ZNAKI_BEDY)) {
    assert.ok(ikonkaSvg(k).startsWith('<svg'));
    assert.ok(ikonkaSvg(k, true).includes('stroke="#222222"'));
  }
});

test('в файлах движка нет длинного тире', () => {
  for (const f of ['site/js/engine/podzas.js', 'site/js/engine/podzas-slova.js']) {
    const s = readFileSync(f, 'utf8');
    assert.equal(s.includes('—'), false, `найдено длинное тире в ${f}`);
  }
});
