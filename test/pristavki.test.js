import test from 'node:test';
import assert from 'node:assert/strict';
import { reshit, slovar, zadaniya, seria, varianty, temy } from '../site/js/engine/pristavki.js';

const words = s => [...new Set(reshit(s).rows.map(q=>q.w))].sort();
test('Объём и состав',()=>{
  assert.equal(slovar.size,700);
  for(const [w,a] of slovar) {
    assert.match(w,/^[а-яё]{4,}$/);
    assert.equal(new Set(a.map(q=>q.i)).size,a.length);
    assert.ok(words(w).includes(w));
  }
});
test('Знаки пропуска и регистр',()=>{
  for (const s of ['пр…красный',' ПР...КРАСНЫЙ ','пр_красный','пр?красный','прикрасный'])
    assert.deepEqual(words(s),['прекрасный']);
  assert.deepEqual(words('под…ем'),['подъём']);
});
test('Разные смыслы',()=>{
  for (const end of ['ступить','дать','творить','бывать','клонить'])
    assert.deepEqual(words('пр…'+end),['пре'+end,'при'+end]);
  assert.deepEqual(words('пр…емник'),['преемник','приёмник']);
  assert.deepEqual(words('придать'),['придать']);
});
test('Начало корня',()=>{
  for(const w of ['природа','пример','здесь','здание','здоровье'])
    assert.match(reshit(w).rows[0].why,/корень/);
});
test('Глухие и звонкие',()=>{
  for(const q of zadaniya.filter(x=>x.tema==='zs' && x.i))
    assert.equal(q.letter,/[пфктшсхцчщ]/.test(q.w[q.i+1])?'с':'з',q.w);
});
test('Твёрдый знак',()=>{
  for(const q of zadaniya.filter(x=>x.tema==='znak' && x.letter==='ъ')) assert.match(q.w,/[двбзст]ъ[еёюя]/);
  assert.deepEqual(words('ра…ъезд'),['разъезд']);
  assert.deepEqual(words('по…ъём'),['подъём']);
  assert.deepEqual(words('подезд'),['подъезд']);
});
test('Несколько позиций',()=>{
  for(const w of ['розыск','разыскать','розыгрыш','разыграть'])
    assert.deepEqual(reshit(w).rows.map(x=>x.i).sort(),[1,2,3]);
});
test('Выбор буквы',()=>{
  for(const pair of ['сдать','сделать','беззвучный','бесшумный','сверхинтересный','предыстория','взимать','подытожить','межинститутский','роспись','расписание','объявление','приехать']){
    const q=reshit(pair).rows[0];
    assert.ok(q,pair);
    assert.ok(words(q.mask).includes(pair));
  }
  for(const [s,w] of [['р…спись','роспись'],['вз…мать','взимать'],['…дать','сдать'],['под…тожить','подытожить']])
    assert.ok(words(s).includes(w));
});
test('Неподходящий ввод',()=>{
  for(const s of ['','0','−1','-','2,5','1/2','8'.repeat(500),'пр…к…сный','<b>','...','кошка']){
    assert.ok(reshit(s).hint);
    assert.deepEqual(words(s),[]);
  }
});
test('Задания и пояснения',()=>{
  assert.ok(zadaniya.length>=700);
  for(const q of zadaniya){
    const a=varianty(q);
    assert.equal(a.length,2,q.w);
    assert.deepEqual(a.filter(x=>x.verno).map(x=>q.mask.replace('…',x.t)),[q.w]);
    assert.ok(q.why.length>25 && !/undefined/.test(q.why),q.w);
    if(words(q.mask).length>1) assert.ok(q.context,q.w);
  }
});
test('Серии без повторов',()=>{
  for(const t of Object.keys(temy)){
    const a=seria(t);
    assert.equal(new Set(a.map(q=>q.w)).size,10);
    assert.ok(a.every(q=>q.tema===t));
  }
});
