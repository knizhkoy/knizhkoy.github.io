// Независимая проверка движка размеров детской одежды, обуви, шапок и варежек.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  metrikaIzMm,
  podborObuvi,
  podborOdezhd,
  podborShapki,
  podborVarezhek,
  razobratChislo,
  ruIzGrudi,
  shithIzMm,
  strokaPoRostu,
} from '../site/js/engine/razm.js';
import { SETKA_ROSTA } from '../site/js/engine/razm-slova.js';

test('разбор чисел с запятой, точкой, пробелами и ошибками', () => {
  assert.equal(razobratChislo('116'), 116);
  assert.equal(razobratChislo(' 15,5 '), 15.5);
  assert.equal(razobratChislo('1 00'), 100);
  assert.equal(razobratChislo(''), null);
  assert.equal(razobratChislo('-50'), null);
  assert.equal(razobratChislo('abc'), null);
});

test('российский размер равен половине обхвата груди с округлением к чётному', () => {
  assert.equal(ruIzGrudi(48), 24);
  assert.equal(ruIzGrudi(56), 28);
  assert.equal(ruIzGrudi(64), 32);
  assert.equal(ruIzGrudi(76), 38);
  assert.equal(ruIzGrudi(84), 42);
});

test('рост вне диапазона и пустое поле дают понятную подсказку', () => {
  assert.ok(podborOdezhd({ rost: null }).oshibka);
  assert.ok(podborOdezhd({ rost: 40 }).oshibka);
  assert.ok(podborOdezhd({ rost: 200 }).oshibka);
  assert.ok(podborOdezhd({ rost: 116, grud: 20 }).oshibka);
  assert.ok(podborOdezhd({ rost: 116, taliya: 150 }).oshibka);
  assert.ok(podborOdezhd({ rost: 116, bedra: 200 }).oshibka);
});

test('сетка ростов монотонна и покрывает 50–176 см с шагом 6 см', () => {
  assert.equal(SETKA_ROSTA[0].rost, 50);
  assert.equal(SETKA_ROSTA.at(-1).rost, 176);
  for (let i = 1; i < SETKA_ROSTA.length; i++) {
    assert.equal(SETKA_ROSTA[i].rost - SETKA_ROSTA[i - 1].rost, 6);
    assert.ok(SETKA_ROSTA[i].ru >= SETKA_ROSTA[i - 1].ru);
  }
});

test('подбор одежды только по росту возвращает все поля', () => {
  const r = podborOdezhd({ rost: 116, pol: 'dev' });
  assert.equal(r.oshibka, undefined);
  assert.equal(r.eu, 116);
  assert.equal(r.ru, 30);
  assert.equal(r.bukva, 'XS');
  assert.equal(r.estRaznye, false);
  assert.equal(strokaPoRostu(122).rost, 122);
});

test('при разных мерках даёт отдельные советы для кофты, брюк и куртки', () => {
  const r = podborOdezhd({ rost: 116, pol: 'mal', grud: 68, taliya: 62, bedra: 70 });
  assert.equal(r.estRaznye, true);
  assert.equal(r.sovety.length, 3);
  assert.ok(r.kofta >= 122);
  assert.ok(r.bryuki >= 122);
  assert.ok(r.kurtka >= r.bryuki);
});

test('мальчики и девочки от 128 см различаются по типовым обхватам талии и бёдер', () => {
  const mal = podborOdezhd({ rost: 140, pol: 'mal', bedra: 77 });
  const dev = podborOdezhd({ rost: 140, pol: 'dev', bedra: 77 });
  assert.ok(mal.poBedram.rost >= dev.poBedram.rost);
});

test('обувь: независимая проверка формулы штихмассового и метрического размеров', () => {
  for (let mm = 100; mm <= 240; mm += 5) {
    assert.equal(metrikaIzMm(mm), Math.ceil(mm / 5) * 5);
    assert.equal(shithIzMm(mm), Math.round((mm * 1.5) / 10));
  }
  const o = podborObuvi(155, 7);
  assert.equal(o.metrikaBez, 155);
  assert.equal(o.euBez, Math.round((155 * 1.5) / 10));
  assert.equal(o.sZapasomMm, 162);
  assert.equal(o.metrikaS, 165);
  assert.equal(o.euS, Math.round((162 * 1.5) / 10));
  assert.equal(o.gruppa, 'малодетская');
  assert.ok(podborObuvi(50).oshibka);
  assert.ok(podborObuvi(350).oshibka);
});

test('шапки и варежки определяют размер и ловят неверный ввод', () => {
  assert.equal(podborShapki(52).razmer, 52);
  assert.equal(podborShapki(35).razmer, 35);
  assert.ok(podborShapki(20).oshibka);
  assert.ok(podborShapki(70).oshibka);

  const v = podborVarezhek(14);
  assert.equal(v.razmer, 14);
  assert.equal(v.mezhd, '3');
  assert.ok(podborVarezhek(5).oshibka);
  assert.ok(podborVarezhek(25).oshibka);
});
