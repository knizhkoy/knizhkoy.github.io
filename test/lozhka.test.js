// Тесты движка «Сколько грамм в ложке и стакане».
import test from 'node:test';
import assert from 'node:assert/strict';
import { GRUPPY, MERY, PO_ID, PRODUKTY } from '../site/js/engine/lozhka-slova.js';
import { massaMery, otmerit, pereschet, pereschetRecepta, poiskProduktov, razborKol } from '../site/js/engine/lozhka.js';

const blizko = (a, b, tol = 1e-6, msg = '') =>
  assert.ok(Math.abs(a - b) <= tol, `${msg}: получили ${a}, ждали ${b}`);

test('не меньше 90 продуктов и все 10 групп заполнены', () => {
  assert.ok(PRODUKTY.length >= 90, `продуктов всего ${PRODUKTY.length}`);
  assert.equal(new Set(PRODUKTY.map((p) => p.id)).size, PRODUKTY.length, 'повтор id продукта');
  for (const [k] of GRUPPY) {
    if (k === 'vse') continue;
    assert.ok(PRODUKTY.some((p) => p.g === k), `пустая группа ${k}`);
  }
});

test('массы ложек и стаканов согласованы с плотностью (расхождение ≤ 15 %)', () => {
  for (const p of PRODUKTY) {
    assert.ok(p.ro > 0.1 && p.ro < 2.0, `странная плотность у ${p.id}: ${p.ro}`);
    const roCh = p.ch / 5;
    const roDs = p.ds / 10;
    const roSt = p.st / 15;
    const ro200 = p.s200 / 200;
    const ro250 = p.s250 / 250;
    for (const [nazv, val] of [['ч. л.', roCh], ['д. л.', roDs], ['ст. л.', roSt], ['200 мл', ro200], ['250 мл', ro250]]) {
      const diff = Math.abs(val - p.ro) / p.ro;
      assert.ok(diff <= 0.15, `${p.id} (${nazv}): расхождение ${(diff * 100).toFixed(1)} %`);
    }
  }
});

test('разбор целых, десятичных и обыкновенных дробей', () => {
  blizko(razborKol('1'), 1);
  blizko(razborKol('1,5'), 1.5);
  blizko(razborKol('2.25'), 2.25);
  blizko(razborKol('½'), 0.5);
  blizko(razborKol('¼'), 0.25);
  blizko(razborKol('¾'), 0.75);
  blizko(razborKol('⅓'), 1 / 3, 1e-5);
  blizko(razborKol('1/3'), 1 / 3, 1e-5);
  blizko(razborKol('1 1/2'), 1.5);
  blizko(razborKol('1½'), 1.5);
  assert.equal(razborKol(''), null);
  assert.equal(razborKol('абв'), null);
});

test('пересчёт мер и обратный перевод сходятся', () => {
  const r = pereschet('sahar', '1', 's200', false);
  assert.ok(!r.oshibka);
  blizko(r.gramm, PO_ID.sahar.ro * 200, 1e-6);
  const st = r.vse.find((x) => x.k === 'st');
  const ch = r.vse.find((x) => x.k === 'ch');
  blizko(st.znach, 200 / 15, 1e-5);
  blizko(ch.znach, 200 / 5, 1e-5);

  const gObr = pereschet('muka', String(r.gramm), 'g', false);
  assert.ok(!gObr.oshibka);
  blizko(gObr.gramm, r.gramm, 1e-6);
});

test('горка увеличивает массу сыпучих и не меняет жидкости', () => {
  const sBez = pereschet('sahar', '1', 'st', false);
  const sGor = pereschet('sahar', '1', 'st', true);
  assert.ok(sGor.gramm > sBez.gramm * 1.2);

  const vBez = pereschet('voda', '1', 'st', false);
  const vGor = pereschet('voda', '1', 'st', true);
  blizko(vBez.gramm, vGor.gramm, 1e-6, 'вода с горкой');
  assert.ok(vGor.podskazka.length > 0);
});

test('ошибки ввода дают понятную подсказку без NaN', () => {
  for (const x of ['', '0', '-2', 'привет', '9999999']) {
    const r = pereschet('sol', x, 'ch', false);
    assert.ok(r.oshibka, `ждали ошибку для «${x}»`);
    assert.ok(!/NaN|undefined|null/.test(r.oshibka));
  }
  assert.ok(otmerit('muka', '-10').oshibka);
  assert.ok(otmerit('muka', '0').oshibka);
  assert.ok(pereschetRecepta('0', '4', []).oshibka);
});

test('отмерить без весов подбирает близкую комбинацию мер', () => {
  for (const [id, gramm] of [['sahar', 100], ['muka', 260], ['voda', 200], ['ris', 180], ['maslo-rast', 50]]) {
    const r = otmerit(id, String(gramm), false, 's200');
    assert.ok(!r.oshibka);
    assert.ok(r.fraza.length > 0);
    const pogreshnost = Math.abs(r.polucheno - gramm);
    assert.ok(pogreshnost <= massaMery(PO_ID[id], 'ch', false) * 1.5, `${id} ${gramm}г: получили ${r.polucheno}`);
  }
  const malyy = otmerit('sol', '1', false, 's200');
  assert.ok(malyy.fraza.includes('ножа'));
});

test('пересчёт рецепта масштабирует до 12 строк', () => {
  const stroki = Array.from({ length: 14 }, (_, i) => ({
    n: `Продукт ${i + 1}`,
    kol: String((i + 1) * 10),
    ed: 'г',
  }));
  const r = pereschetRecepta('4', '6', stroki);
  assert.ok(!r.oshibka);
  assert.equal(r.stroki.length, 12, 'лимит 12 строк');
  blizko(r.koef, 1.5, 1e-6);
  blizko(r.stroki[0].stalo, 15, 1e-6);
  blizko(r.stroki[11].stalo, 180, 1e-6);
});

test('поиск продуктов нечувствителен к ё/е и регистру', () => {
  const s1 = poiskProduktov('СГУЩЁННОЕ', 'vse');
  const s2 = poiskProduktov('сгущенное', 'sahar');
  assert.equal(s1.length, 1);
  assert.equal(s2.length, 1);
  assert.equal(s1[0].id, 'sgushchenka');
  assert.equal(poiskProduktov('несуществующийпродукт').length, 0);
});

test('объёмы базовых мер соответствуют стандарту', () => {
  assert.equal(MERY.ch.ml, 5);
  assert.equal(MERY.ds.ml, 10);
  assert.equal(MERY.st.ml, 15);
  assert.equal(MERY.s200.ml, 200);
  assert.equal(MERY.s250.ml, 250);
});
