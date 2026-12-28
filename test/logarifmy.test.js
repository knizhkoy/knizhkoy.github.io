import test from 'node:test';
import assert from 'node:assert/strict';
import { solve } from '../site/js/engine/logarifmy.js';

const L = (a,b) => solve('log',{a,b});
test('общее основание',()=>{
  assert.match(L(8,32).answer,/ = 5\/3$/);
  assert.match(L(8,32).steps[0],/2<sup>5/);
  assert.match(L('4/9','27/8').answer,/ = −3\/2$/);
});
test('десятичные и отрицательные степени',()=>{
  assert.match(L('0,5',8).answer,/ = −3$/);
  assert.match(L(16,'1/4').answer,/ = −1\/2$/);
  assert.match(L('e',1).answer,/ = 0$/);
});
test('соседние целые',()=>{
  assert.match(L(2,7).answer,/≈ 2,80735492/);
  assert.match(L('1/2',7).steps[0],/−3 &lt; .* &lt; −2/);
  assert.match(L('e',2).answer,/0,69314718/);
});
test('границы области',()=>{
  for (const a of [0,-2,1]) assert.match(L(a,5).error,/Основание/);
  for (const b of [0,-5]) assert.match(L(3,b).error,/Аргумент/);
});
test('ошибки записи',()=>{
  for (const b of ['', '3/0','1'.repeat(60),'1,2,3']) assert.match(L(2,b).error,/Введите/);
});
test('число по показателю',()=>{
  assert.equal(solve('number',{a:27,c:'-2/3'}).answer,'x = 1/9');
  assert.equal(solve('number',{a:2,c:'1/2'}).answer,'x ≈ 1,41421356');
  assert.ok(solve('number',{a:10,c:999999999999}).error);
});
test('основание',()=>{
  assert.equal(solve('base',{b:81,c:4}).answer,'x = 3');
  assert.equal(solve('base',{b:8,c:-3}).answer,'x = 0,5');
});
test('основание при b = 1 или c = 0',()=>{
  for (const [b,c] of [[1,3],[2,0]]) assert.equal(solve('base',{b,c}).answer,'Решений нет');
  assert.match(solve('base',{b:1,c:0}).answer,/Любое/);
});
test('сумма и разность',()=>{
  const args={a:3,b:27,d:'1/9'};
  assert.match(solve('sum',args).answer,/ = 1$/);
  assert.match(solve('diff',args).answer,/ = 5$/);
  assert.ok(solve('sum',{a:2,b:-2,d:-4}).error);
});
test('ОДЗ с отрицательным коэффициентом',()=>{
  const r=solve('eq',{a:2,k:-3,m:5,c:3});
  assert.equal(r.answer,'x = −1');
  assert.match(r.steps[0],/x &lt; 5\/3/);
  assert.match(r.steps.at(-1),/8 &gt; 0/);
});
test('постоянный аргумент',()=>{
  const eq=m=>solve('eq',{a:3,k:0,m,c:2}).answer;
  assert.match(eq(9),/любое/);
  for (const m of [0,8]) assert.equal(eq(m),'Решений нет');
});
test('округление при дробном показателе',()=>{
  const r=solve('eq',{a:3,c:'0,5',k:2,m:1});
  const x=Number(r.answer.slice(4).replace(',','.'));
  assert.ok(Math.abs((2*x+1)**2-3)<1e-8);
});
