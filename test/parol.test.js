import test from 'node:test';
import assert from 'node:assert/strict';
import { randomFillSync } from 'node:crypto';
import { NABORY, DICT, translit, groups, combinations, randomIndex, passwords, phrases, assess } from '../site/js/engine/parol.js';
const source=a=>randomFillSync(a);
test('отбрасывание неполного интервала и источник',()=>{
 let calls=0;const values=[0xffffffff,8];
 assert.equal(randomIndex(3,a=>{a[0]=values[calls++];}),2);
 assert.equal(calls,2);
});
test('20 000 паролей: равномерность цифр',()=>{
 const freq=Array(10).fill(0);
 for(let k=0;k<1000;k++) {
  const r=passwords({length:6,count:20,sets:['digit']},source);
  for(const p of r.values) freq[Number(p[0])]++;
 }
 const expected=2000;
 const chi=freq.reduce((s,n)=>s+(n-expected)**2/expected,0);
 assert.ok(chi<45,`хи-квадрат ${chi}`);
});
test('все выбранные наборы присутствуют',()=>{
 for(let k=0;k<100;k++){
  const r=passwords({length:6,count:20},source);
  r.values.forEach(p=>Object.values(NABORY).forEach(s=>assert.ok([...p].some(c=>s.includes(c)))));
 }
});
test('похожие знаки убраны',()=>{
 const r=passwords({length:64,count:20,noSimilar:true},source);
 assert.equal(r.values.some(p=>/[0Oo1lI]/.test(p)),false);
});
test('границы длины и числа',()=>{
 for (const len of [6,64]) assert.ok(passwords({length:len,count:20},source).values.every(p=>p.length===len));
 for (const len of [0,-1,5,65,6.5,1e100]) assert.ok(passwords({length:len},source).error);
 for (const count of [0,21,-1,1.1]) assert.ok(passwords({count},source).error);
 assert.ok(passwords({sets:[]},source).error);
});
test('варианты независимо: два набора длины 1',()=>{
 let count=0n;
 for(let i=0;i<64;i++) if(i!==0&&i!==63) count++;
 assert.equal(combinations(6,['a','b']),count);
 assert.equal(combinations(6,groups({sets:['digit']})),1000000n);
});
test('словарь уникален, транслит без коллизий и ё-дублетов',()=>{
 assert.ok(DICT.length>=1500);
 assert.equal(new Set(DICT.map(w=>w.replace(/ё/g,'е'))).size,DICT.length);
 assert.equal(new Set(DICT.map(translit)).size,DICT.length);
 assert.ok(DICT.every(w=>/^[а-яё]+$/.test(w)));
});
test('случайные фразы: границы, разделители, латиница',()=>{
 for(const words of [4,8]) for(const sep of ['-','_','.',' ']) {
 const r=phrases({words,count:20,separator:sep,latin:true},source);
 assert.ok(r.values.every(p=>p.split(sep).length===words && /^[a-z ._-]+$/.test(p)));
 assert.equal(r.variants,BigInt(DICT.length)**BigInt(words));
 }
 assert.ok(phrases({words:3},source).error);
 assert.ok(phrases({words:9},source).error);
});
test('оценка вымышленного образца',()=>{
 assert.equal(assess('abc123').length,6);
 assert.ok(assess('password').common);
 assert.ok(assess('abcdefg1234').sequential);
 assert.ok(assess('aaabcc').repeated);
 assert.ok(assess('').error);
});
