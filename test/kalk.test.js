import test from 'node:test';
import assert from 'node:assert/strict';
import {calculate,inserted,memoryAdd} from '../site/js/engine/kalk.js';
const f=e=>{const r=calculate(e);assert.ok(!r.error,e+': '+r.error);return r.fraction;};
const d=e=>calculate(e).decimal?.text;
test('320 выражений с известным ответом: целые, дроби, десятичные, проценты',()=>{
 for(let i=1;i<=80;i++){
  assert.equal(f(`${i}+2·3`),String(i+6));
  assert.equal(f(`${i}/3+${2*i}/3`),String(i));
  assert.equal(f(`${i},1+0,2`),String(10*i+3)+'/10');
  assert.equal(f(`${100*i}+10%`),String(110*i));
 }
});
test('500 случайных выражений, сверка независимым вычислением рациональных чисел',()=>{
 let seed=18339;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%90+1;};
 for(let i=0;i<500;i++){
  const a=rand(),b=rand(),c=rand(),k=rand();
  const r=calculate(`(${a}/${b}+${c})·${k}/${c}`);
  assert.ok(!r.error);const [n,m]=r.value.q;
  const nn=BigInt((a+b*c)*k),dd=BigInt(b*c);
  assert.equal(n*dd,m*nn);
 }
});
test('порядок действий, унарные и неявные',()=>{
 for(const [e,a] of [['2+2*2','6'],['2^3^2','512'],['-2^2','−4'],['(-2)^2','4'],['2^-2','1/4'],['2(3+4)','14'],['(2+3)4','20'],['2×3÷2','3'],['1:2·4','2'],['1e3+0,5','2001/2'],['-(-2)','2']])assert.equal(f(e),a);
});
test('проценты',()=>{
 for(const [e,a] of [['200+10%','220'],['200-10%','180'],['200·10%','20'],['200/10%','2000'],['10%','1/10'],['200+10%+10%','242'],['200+(-10%)','180']])assert.equal(f(e),a);
});
test('точные корни, факториал и степени',()=>{
 for(const [e,a] of [['root(3;-8)','−2'],['root(4;81)','3'],['sqrt(4/9)','2/3'],['0!','1'],['5!','120'],['2³','8'],['2²','4'],['inv(2)','1/2'],['pow10(3)','1000'],['abs(-4)','4'],['|−5|','5']])assert.equal(f(e),a);
 let n=1n;for(let i=2n;i<=170n;i++)n*=i;assert.equal(f('170!'),String(n));
});
test('научные операции и 14 значащих цифр',()=>{
 assert.equal(d('sqrt(2)'),'1,4142135623731');assert.equal(d('sin(30)'),'0,5');assert.equal(d('cos(180)'),'−1');assert.equal(d('tg(45)'),'1');assert.equal(d('ctg(45)'),'1');assert.equal(d('asin(0.5)'),'30');assert.equal(d('acos(0)'),'90');assert.equal(d('arctg(1)'),'45');assert.equal(d('arcctg(1)'),'45');assert.equal(d('lg(100)'),'2');assert.equal(d('ln(e)'),'1');assert.equal(d('log(2;8)'),'3');assert.equal(calculate('sin(pi/2)',{mode:'rad'}).decimal.text,'1');assert.equal(calculate('sin(pi)',{mode:'rad'}).decimal.text,'0');
});
test('точные, смешанные и десятичные',()=>{const r=calculate('-7/3');assert.equal(r.fraction,'−7/3');assert.equal(r.mixed,'−2 1/3');assert.equal(r.decimal.exact,false);assert.equal(d('0,1+0,2'),'0,3');assert.equal(calculate('1/8').decimal.exact,true);});
test('ошибки и место ошибки',()=>{
 for(const e of ['', '1/0','(2+3','2+3)','sqrt(-1)','171!','2.5!','root(0;3)','lg(0)','log(1;3)','0^0','2 3','evil(1)','1e99999','tg(90)','asin(2)','0^-2']){const r=calculate(e);assert.ok(r.error,e);assert.ok(r.pos>=1);}
});
test('память без округления',()=>{let m=memoryAdd(null,calculate('1/3').value);m=memoryAdd(m,calculate('2/3').value);assert.equal(inserted(m),'1');m=memoryAdd(m,calculate('1/4').value,true);assert.equal(inserted(m),'(3/4)');});
test('точное округление очень больших и малых дробей',()=>{
 assert.equal(d('1/7'),'0,14285714285714');
 assert.equal(d('1e−900/3'),'3,3333333333333e−901');
 assert.equal(d('1e900/3'),'3,3333333333333e899');
 assert.equal(d('1e−3'),'0,001');
 assert.equal(d('999999999999999999999999999999/3'),'333333333333333333333333333333');
});
test('повтор приближённого результата сохраняет статус',()=>{const a=calculate('sin(30)').value;const r=calculate(inserted(a)+'+1');assert.equal(r.decimal.text,'1,5');assert.equal(r.decimal.exact,false);});
