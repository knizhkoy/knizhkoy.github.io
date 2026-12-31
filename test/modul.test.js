// Проверки движка «Модуль числа» и банка вопросов: сверяем независимым счётом.
import test from 'node:test';
import assert from 'node:assert/strict';
import { chislo, chislom, drob } from '../site/js/engine/schet.js';
import { fmt, modul, rasstoyanie, razborVyrazheniya, reshitNeravenstvo, reshitUravnenie, sravnitModuli, uravnenieTekst } from '../site/js/engine/modul.js';
import { VOPROSY } from '../site/js/engine/modul-slova.js';

const D = (n) => drob(BigInt(n));
const blizko = (a, b, m = '') => assert.ok(Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b)), `${m}: ${a} и ${b}`);

test('модуль целых, дробей и выражений', () => {
  assert.equal(razborVyrazheniya('-7').otvet, '7');
  assert.equal(razborVyrazheniya('|−5|').otvet, '5');
  assert.equal(razborVyrazheniya('0').otvet, '0');
  assert.equal(razborVyrazheniya('12,5').otvet, '12,5');
  assert.equal(razborVyrazheniya('-3/4').otvet, '0,75');
  assert.equal(razborVyrazheniya('-1 1/2').otvet, '1,5');
  assert.equal(razborVyrazheniya('|3 − 8|').otvet, '5');
  assert.equal(razborVyrazheniya('-4 + 1,5').otvet, '2,5');
  assert.equal(razborVyrazheniya('(-2) · 5').otvet, '10');
  assert.equal(razborVyrazheniya('-6 : 3').otvet, '2');
  assert.equal(razborVyrazheniya('2/3 - 1').otvet, '1/3');
});

test('непонятный ввод и деление на ноль дают подсказку', () => {
  assert.equal(razborVyrazheniya('').ok, false);
  assert.equal(razborVyrazheniya('|  |').ok, false);
  assert.equal(razborVyrazheniya('abc').ok, false);
  assert.equal(razborVyrazheniya('5 : 0').ok, false);
  assert.equal(razborVyrazheniya('3 +').ok, false);
  assert.equal(razborVyrazheniya('(2 - 5').ok, false);
  assert.equal(razborVyrazheniya('999999999999999').ok, false);
});

test('расстояние между точками и сравнение модулей', () => {
  assert.equal(fmt(rasstoyanie(D(-3), D(4))), '7');
  assert.equal(fmt(rasstoyanie(D(-5), D(-2))), '3');
  assert.equal(fmt(rasstoyanie(D(6), D(6))), '0');
  assert.equal(fmt(rasstoyanie(chislo('-1,5'), chislo('2,5'))), '4');
  const s = sravnitModuli(D(-9), D(5));
  assert.equal(s.znak, -1); // −9 < 5
  assert.equal(s.znakMod, 1); // |−9| > |5|
});

test('уравнения |ax + b| = c: проверка подстановкой', () => {
  const cases = [[1, 0, 5], [2, -3, 7], [1, 4, 0], [3, -1, -5], [-2, 6, 4], [0, -4, 4], [0, -4, 2]];
  for (const [a, b, c] of cases) {
    const r = reshitUravnenie(D(a), D(b), D(c));
    if (c < 0) assert.equal(r.vid, 'net');
    else if (a === 0) assert.equal(r.vid, Math.abs(b) === c ? 'vse' : 'net');
    else if (c === 0) {
      assert.equal(r.vid, 'odin');
      blizko(Math.abs(a * chislom(r.korni[0]) + b), 0);
    } else {
      assert.equal(r.vid, 'dva');
      assert.equal(r.korni.length, 2);
      for (const x of r.korni) blizko(Math.abs(a * chislom(x) + b), c);
    }
  }
});

test('неравенства |ax + b| < c, ≤, >, ≥: проверка случайными точками', () => {
  const checkPoint = (a, b, z, c, x) => {
    const lhs = Math.abs(a * x + b);
    if (z === '<') return lhs < c - 1e-9;
    if (z === '≤') return lhs <= c + 1e-9;
    if (z === '>') return lhs > c + 1e-9;
    return lhs >= c - 1e-9;
  };
  const inIntervals = (ivs, x) => ivs.some((iv) => {
    const lOk = iv.ot === null ? true : iv.otVkl ? x >= chislom(iv.ot) - 1e-9 : x > chislom(iv.ot) + 1e-9;
    const rOk = iv.do === null ? true : iv.doVkl ? x <= chislom(iv.do) + 1e-9 : x < chislom(iv.do) - 1e-9;
    return lOk && rOk;
  });
  for (const [a, b, c] of [[1, 0, 3], [2, -4, 6], [-1, 2, 5], [1, 1, 0], [1, 1, -2], [0, -3, 3]]) {
    for (const z of ['<', '≤', '>', '≥']) {
      const r = reshitNeravenstvo(D(a), D(b), z, D(c));
      for (let x = -10; x <= 10; x += 0.5) {
        if (Math.abs(Math.abs(a * x + b) - c) < 1e-6) continue;
        assert.equal(inIntervals(r.intervaly, x), checkPoint(a, b, z, c, x), `${a},${b},${z},${c} при x=${x}`);
      }
    }
  }
});

test('форматирование уравнений и банк вопросов (не меньше 60)', () => {
  assert.equal(uravnenieTekst(D(1), D(0), D(5), '='), '|x| = 5');
  assert.equal(uravnenieTekst(D(2), D(-3), D(7), '='), '|2x − 3| = 7');
  assert.equal(uravnenieTekst(D(-1), D(4), D(2), '<'), '|−x + 4| < 2');
  assert.ok(VOPROSY.length >= 60, `вопросов ${VOPROSY.length}`);
  assert.equal(new Set(VOPROSY.map((x) => x.q)).size, VOPROSY.length, 'повтор вопросов');
  for (const q of VOPROSY) {
    assert.ok(q.v.includes(q.o), `нет ответа в вариантах: ${q.q}`);
    assert.equal(new Set(q.v).size, q.v.length, `повтор вариантов: ${q.q}`);
    assert.ok(q.h.length > 5, `пустая подсказка: ${q.q}`);
  }
});
