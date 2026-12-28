import test from 'node:test';
import assert from 'node:assert/strict';
import { SPOSOBY, chertezh, kratko, otvetom, reshitSistemu, sN, zadachaS } from '../site/js/engine/sistema-ur.js';

test('линейные системы: все способы дают один ответ', () => {
  for (const [a, b, o] of [['2x+3y=7', 'x-y=1', '(2; 1)'], ['3x + 2y = 16', '5x − 3y = −5', '(2; 5)'], ['x/2+y/3=5', 'x/4-y/3=-2', '(4; 9)'], ['2(x-y)+3y=7', '3x-(y+4)=4', '(3; 1)'], ['0,3x+0,5y=2,1', '0,2x-0,1y=0,1', '(2; 3)'], ['5y=10', '2x-y=4', '(3; 2)'], ['2x+4y=6', '3x-7y=2', '(25/13; 7/13)']]) for (const [s] of SPOSOBY) assert.equal(otvetom(reshitSistemu(a, b, s)), o, `${a}, ${b}: ${s}`);
  assert.equal(otvetom(reshitSistemu('x+y=4', '2x+2y=9')), 'решений нет'); assert.match(otvetom(reshitSistemu('x+y=5', '2x+2y=10')), /бесконечно много/);
});
test('системы второй степени', () => {
  for (const [a, b, o] of [['x+y=5', 'xy=6', '(2; 3), (3; 2)'], ['x^2+y^2=25', 'x-y=1', '(−3; −4), (4; 3)'], ['3x²+y=4', '2x²-y=1', '(−1; 1), (1; 1)'], ['x^2+3y^2=31', '2x^2+6y^2=31x', '(2; −3), (2; 3)'], ['(2x+3)^2=5y', '(3x+2)^2=5y', '(−1; 0,2), (1; 5)'], ['(x-4)(y-6)=0', '(y-4)/(x+y-8)=2', '(3; 6)'], ['x^2+y^2=1', 'x+y=5', 'решений нет'], ['1/x+1/y=5/6', 'x+y=5', '(2; 3), (3; 2)']]) assert.equal(otvetom(reshitSistemu(a, b)), o, `${a}, ${b}`);
});
test('ошибки записи, чертёж, краткое решение', () => {
  for (const [a, b] of [['', 'x+y=1'], ['x+y', 'x=1'], ['x+y+z=1', 'x=2'], ['2x+=3', 'x+y=1'], ['x=1', 'x=2'], ['x+y=1', 'x=1)']]) assert.throws(() => reshitSistemu(a, b), `${a}, ${b}`);
  const r = reshitSistemu('x^2+y^2=25', 'x-y=1'); assert.ok(chertezh(r.P, r.reshenie.map((q) => q.map(sN))).length > 10); assert.doesNotMatch(kratko(r), /undefined|NaN/);
});
test('тренажёр принимает свой ответ', () => { for (let u = 1; u <= 5; u++) for (let i = 0; i < 200; i++) { const q = zadachaS(u); assert.ok(q.verno(q.otvet), q.e.join(', ')); assert.doesNotMatch(q.e + q.shagi, /undefined|NaN|null/); } });
