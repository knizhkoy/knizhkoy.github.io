import test from 'node:test';
import assert from 'node:assert/strict';
import {poisk,vse,bank,seria,zadanie,imya} from '../site/js/engine/paronimy.js';
test('Объём и состав',()=>{
  assert.ok(vse.length>=180&&vse.length<=220);
  assert.equal(new Set(vse.map(imya)).size,vse.length);
  for(const x of vse.flat()){
    assert.equal(new Set(x.c).size,3,x.w);
    assert.ok(x.m&&x.s.includes(x.w)&&x.s.endsWith('.')&&!x.s.includes('*'),x.w);
    assert.ok(x.c.every(s=>s.includes(' ')),x.w);
  }
});
test('Поиск по обоим словам и сочетанию',()=>{
  for(const r of vse) for(const x of r) assert.ok(poisk(x.w).rows.includes(r));
  assert.equal(imya(poisk(' НАДЕТЬ – одеть ').rows[0]),'одеть – надеть');
  assert.equal(imya(poisk('абонемент').rows[0]),'абонент – абонемент');
  assert.equal(imya(poisk('расчетный').rows[0]),'расчётливый – расчётный');
  assert.equal(imya(poisk('лыжный абонемент').rows[0]),'абонент – абонемент');
});
test('Неизвестный ввод',()=>{
 for(const z of ['','0','-','1,5','2/3','9'.repeat(200),'яяяя','<b>']){
   const a=poisk(z); assert.ok(a.msg&&!a.rows.length);
 }
});
test('Пропуски восстанавливаются однозначно по ключу',()=>{
 assert.ok(bank.length>=80);
 assert.equal(new Set(bank.map(q=>q.gap)).size,bank.length);
 for(const q of bank) for(const i of [0,1]){
  const a=zadanie(q,i);
  assert.equal(a.filter(v=>v.verno).length,1);
  assert.equal(q.gap.replace('_____',a[i].t),q.full);
  assert.ok(q.why.includes(q.x.m)&&a.every(v=>v.h));
 }
});
test('Серия без повторов и с разными позициями',()=>{
 const a=seria(20);
 assert.equal(new Set(a.map(q=>q.r)).size,20);
 assert.equal(a.filter(q=>q.v[0].verno).length,10);
});
test('Кнопки решателя и контрольные фразы',()=>{
 assert.equal(bank[0].full,'Пора одеть брата к прогулке.');
 assert.equal(bank[1].r[1],bank[1].x);
 assert.equal(poisk('абонемент').rows[0][1].s,'В кассе продаётся абонемент на пять концертов.');
 for(const q of bank) assert.equal(q.r.length,2);
});
test('Контрольные контексты',()=>{
 for(const [part,w] of [['на малыша','надеть'],['звонок','абонент'],['расход воды','эффективный']])
 assert.equal(bank.find(q=>q.gap.includes(part))?.x.w,w);
});
