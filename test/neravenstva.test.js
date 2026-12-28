import test from 'node:test';
import assert from 'node:assert/strict';
import { kratkoN, otvetUchenika, pryamaya, ravnyMn, reshitNer, slovami, zadachaN, zapis } from '../site/js/engine/neravenstva.js';

const o = (...a) => zapis(reshitNer(...a).mnozh);
test('линейные, двойные и системы неравенств', () => {
  for (const [a, b] of [['3x-5>7', '(4; +∞)'], ['4 − 3x ≤ x + 12', '[−2; +∞)'], ['x/2-(x-1)/3>=1', '[4; +∞)'], ['5>x', '(−∞; 5)'], ['2x>2x-5', '(−∞; +∞)'], ['2x>2x+5', 'решений нет'], ['-3<2x+1<=5', '(−2; 2]'], ['1<=5-2x<9', '(−2; 2]']]) assert.equal(o(a), b, a);
  assert.equal(o('2x-1>3', 'x+4<=10'), '(2; 6]'); assert.equal(o('x>5', 'x<2'), 'решений нет'); assert.equal(o('x>=2', 'x<=2'), '{2}'); assert.equal(o('x^2-9<=0; 2x>1'), '(0,5; 3]');
});
test('квадратные, метод интервалов, дробные, с модулем', () => {
  for (const [a, b] of [['x^2-5x+6>0', '(−∞; 2) ∪ (3; +∞)'], ['-x²+4x-3>=0', '[1; 3]'], ['x^2-4x+4<=0', '{2}'], ['x^2+x+5<0', 'решений нет'], ['x^2>=5', '(−∞; −√5] ∪ [√5; +∞)'], ['(x-1)(x+2)(x-5)<0', '(−∞; −2) ∪ (1; 5)'], ['(x-1)^2(x+3)>=0', '[−3; +∞)'], ['(x-3)/(x+2)<=0', '(−2; 3]'], ['1/x<2', '(−∞; 0) ∪ (0,5; +∞)'], ['(x-2)/(x-2)>0', '(−∞; 2) ∪ (2; +∞)'], ['|x-3|<5', '(−2; 8)'], ['|2x-1|>=7', '(−∞; −3] ∪ [4; +∞)'], ['|x|>-2', '(−∞; +∞)'], ['|x+1|<0', 'решений нет']]) assert.equal(o(a), b, a);
});
test('ошибки записи', () => { for (const a of ['', 'x=5', '3x+5', 'x+y>1', '3>2', 'x>', 'x>=<3', '1/0>x', 'sin x>0', 'x>1>2>3']) assert.throws(() => reshitNer(a), a); });
test('ответ ученика читается по-разному', () => {
  for (const [a, b] of [['x>3', '(3; +∞)'], ['(−∞; 2) U (3;+∞)', '(−∞; 2) ∪ (3; +∞)'], ['x<2 или x>3', '(−∞; 2) ∪ (3; +∞)'], ['-1<x<=4', '(−1; 4]'], ['3<x', '(3; +∞)'], ['нет', 'решений нет'], ['x=2', '{2}'], ['х≤−2 или х≥5', '(−∞; −2] ∪ [5; +∞)']]) assert.equal(zapis(otvetUchenika(a)), b, a); assert.equal(otvetUchenika('абв'), null); assert.ok(ravnyMn(otvetUchenika('[1;5)'), reshitNer('1<=x<5').mnozh));
});
test('тренажёр принимает свой ответ, чертёж строится', () => { for (let u = 1; u <= 5; u++) for (let i = 0; i < 200; i++) { const q = zadachaN(u); assert.ok(q.verno(q.otvet) && q.verno(q.slova), q.t.join(', ')); assert.doesNotMatch(JSON.stringify([q.t, q.r.chasti]) + kratkoN(q.r) + slovami(q.r.mnozh), /undefined|NaN|null/); if (q.r.mnozh.length) assert.ok(pryamaya(q.r.risunok).length > 3); } });
