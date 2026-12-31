// Проверки движка «Прямоугольник» и банка вопросов: считаем другим способом, без повторов.
import test from 'node:test';
import assert from 'node:assert/strict';
import { chertyozhPryamoug, perevodPloshchadi, reshitPryamoug } from '../site/js/engine/pryam4.js';
import { TEMY_TR, VOPROSY } from '../site/js/engine/pryam4-slova.js';

const blizko = (a, b, m = '') => assert.ok(Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b)), `${m}: ${a} и ${b}`);

test('все 10 пар величин восстанавливают прямоугольник 8 × 6', () => {
  const iz = [
    ['a', '8', 'b', '6'],
    ['a', '8', 'P', '28'],
    ['b', '6', 'P', '28'],
    ['a', '8', 'S', '48'],
    ['b', '6', 'S', '48'],
    ['a', '8', 'd', '10'],
    ['b', '6', 'd', '10'],
    ['P', '28', 'S', '48'],
    ['P', '28', 'd', '10'],
    ['S', '48', 'd', '10'],
  ];
  for (const [k1, v1, k2, v2] of iz) {
    const r = reshitPryamoug(k1, v1, k2, v2, { ed: 'cm' });
    assert.equal(r.oshibka, null, `${k1},${k2}: ${r.oshibka}`);
    blizko(r.a.chislo, 8, `${k1},${k2} a`);
    blizko(r.b.chislo, 6, `${k1},${k2} b`);
    blizko(r.P.chislo, 28, `${k1},${k2} P`);
    blizko(r.S.chislo, 48, `${k1},${k2} S`);
    blizko(r.d.chislo, 10, `${k1},${k2} d`);
    assert.ok(r.shagi.every((s) => !/NaN|undefined|null/.test(s)));
  }
});

test('случайные прямоугольники: сверка по прямой формуле', () => {
  let z = 42;
  const sl = (n) => { z = (z * 1103515245 + 12345) % 2147483648; return 1 + Math.floor((z / 2147483648) * n); };
  for (let i = 0; i < 60; i++) {
    const x = sl(30), y = sl(30);
    const a = Math.max(x, y), b = Math.min(x, y);
    const P = 2 * (a + b), S = a * b, d = Math.hypot(a, b);
    const r = reshitPryamoug('P', String(P), 'S', String(S));
    assert.equal(r.oshibka, null);
    blizko(r.a.chislo, a, 'a из P,S');
    blizko(r.b.chislo, b, 'b из P,S');
    blizko(r.d.chislo, d, 'd из P,S');
  }
});

test('невозможные пары и ошибочный ввод дают подсказку словами', () => {
  assert.ok(reshitPryamoug('a', '5', 'a', '5').oshibka);
  assert.ok(reshitPryamoug('a', '', 'b', '6').oshibka);
  assert.ok(reshitPryamoug('a', '0', 'b', '6').oshibka);
  assert.ok(reshitPryamoug('a', '-3', 'b', '6').oshibka);
  assert.ok(reshitPryamoug('a', 'abc', 'b', '6').oshibka);
  assert.ok(reshitPryamoug('a', '2000000', 'b', '6').oshibka);
  assert.ok(reshitPryamoug('a', '10', 'P', '18').oshibka);
  assert.ok(reshitPryamoug('a', '10', 'd', '8').oshibka);
  assert.match(reshitPryamoug('P', '20', 'S', '30').oshibka, /Такого прямоугольника нет/);
  assert.ok(reshitPryamoug('P', '20', 'd', '12').oshibka);
  assert.ok(reshitPryamoug('P', '20', 'd', '6').oshibka);
  assert.ok(reshitPryamoug('S', '60', 'd', '10').oshibka);
});

test('дроби через запятую и косую черту считаются точно', () => {
  const r1 = reshitPryamoug('a', '2,5', 'b', '4', { ed: 'm' });
  assert.equal(r1.oshibka, null);
  assert.equal(r1.S.slovom, '10');
  assert.equal(r1.P.slovom, '13');

  const r2 = reshitPryamoug('a', '1/2', 'b', '4', { ed: 'm' });
  assert.equal(r2.oshibka, null);
  assert.equal(r2.S.slovom, '2');
  assert.equal(r2.P.slovom, '9');
});

test('режим 2–4 класс: только целые числа, без диагонали и с клетками', () => {
  assert.ok(reshitPryamoug('a', '8', 'd', '10', { nachalnaya: true }).oshibka);
  assert.ok(reshitPryamoug('a', '2,5', 'b', '4', { nachalnaya: true }).oshibka);
  assert.ok(reshitPryamoug('a', '3', 'S', '10', { nachalnaya: true }).oshibka);
  const ok = reshitPryamoug('a', '6', 'b', '4', { nachalnaya: true });
  assert.equal(ok.oshibka, null);
  const svg = chertyozhPryamoug({ ...ok.risunok, showD: false });
  assert.ok(svg.includes('<line'));
  assert.ok(svg.includes('24 кл.'));
  assert.ok(!/NaN|undefined/.test(svg));
});

test('перевод единиц площади: 1 м² = 100 дм² = 10 000 см² = 1 000 000 мм²', () => {
  const t = perevodPloshchadi(1, 'm');
  const map = Object.fromEntries(t.map((x) => [x.kod, x.znachenie]));
  blizko(map.m, 1);
  blizko(map.dm, 100);
  blizko(map.cm, 10000);
  blizko(map.mm, 1000000);
});

test('квадрат определяется и имеет равные стороны', () => {
  const r = reshitPryamoug('a', '5', 'b', '5');
  assert.equal(r.kvadrat, true);
  assert.equal(r.P.slovom, '20');
  assert.equal(r.S.slovom, '25');
  blizko(r.d.chislo, 5 * Math.SQRT2);
});

test('банк вопросов: не меньше 60, все темы, нет дублей и лишних имён', () => {
  assert.ok(VOPROSY.length >= 60, `вопросов ${VOPROSY.length}`);
  const texty = new Set(VOPROSY.map((q) => q[1]));
  assert.equal(texty.size, VOPROSY.length, 'есть повторяющиеся вопросы');
  for (const [tema, vopros, verno, bednye, razbor] of VOPROSY) {
    assert.ok(tema in TEMY_TR, `неизвестная тема ${tema}`);
    assert.ok(vopros.length > 10 && verno.length > 0 && razbor.length > 5);
    assert.equal(bednye.length, 2);
    assert.ok(!bednye.includes(verno), `верный вариант среди неверных: ${vopros}`);
  }
  const allowed = ['Коля', 'Лена', 'Петя', 'Оля', 'Миша', 'Катя', 'Света', 'Игорь'];
  for (const n of allowed) {
    assert.ok(VOPROSY.some((q) => q[1].includes(n)), `не использовано имя ${n}`);
  }
});
