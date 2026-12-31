import test from 'node:test';
import assert from 'node:assert/strict';
import {razbor,SLOVAR,UPR,voprosy,shag,PRAVILA} from '../site/js/engine/neglag.js';
import {PRIMERY} from '../site/js/engine/neglag-slova.js';
test('обычные глаголы, включая ё, пробелы и прописные',()=>{
 for(const [s,a] of [['нечитал','не читал'],['НЕ НАШЁЛ','не нашёл'],['не  пишет','не пишет'],['непринес','не принёс'],['не могу','не могу']])assert.equal(razbor(s).otvet,a);
});
test('шесть обязательных исключений',()=>{
 for(const s of ['ненавидеть','негодовать','недоумевать','нездоровиться','неволить','несдобровать']){
 assert.equal(razbor('не '+s.slice(2)).otvet,s);assert.equal(razbor(s).tip,'iskl');}
});
test('непохожие формы исключений',()=>{
 for(const s of ['ненавижу','недоумевал','негодовала','нездоровится','неволит','невзлюбил','недомогает','неистовствует'])assert.equal(razbor(s).otvet,s);
});
test('недостаточность и незавершённость: обе формы и смысл',()=>{
 for(const [s,a,b] of [['недосмотрел','недосмотрел','не досмотрел'],['не досолил','недосолил','не досолил'],['недоварила','недоварила','не доварила']]){
 const r=razbor(s);assert.deepEqual(r.varianty.map(q=>q.otvet),[a,b]);assert.match(r.varianty[0].pravilo,/меньше/);assert.match(r.varianty[1].pravilo,/до конца/);}
 assert.equal(razbor('недооценила').otvet,'недооценила');assert.equal(razbor('недочитал').otvet,'не дочитал');
});
test('деепричастия',()=>{
 assert.equal(razbor('нечитая').otvet,'не читая');assert.equal(razbor('не читая').tip,'deepr');assert.equal(razbor('не годуя').otvet,'негодуя');
});
test('неизвестное слово, пустой и ошибочный ввод',()=>{
 const r=razbor('нелетучился');assert.equal(r.tip,'unknown');assert.match(r.pravilo,/словарю/);
 for(const s of ['','не','не 123','3,5','-4','не 1/3','не читать книгу','не'+'а'.repeat(70)])assert.equal(razbor(s).ok,false);
});
test('словарь содержит не менее 250 различных форм',()=>{
 assert.ok(SLOVAR.length>=250);assert.equal(SLOVAR.length,new Set(SLOVAR).size);assert.ok(SLOVAR.every(s=>/^[а-яё]+$/.test(s)));
});
test('100 авторских вопросов с одним верным вариантом и однозначным ключом',()=>{
 assert.ok(UPR.length>=90);assert.equal(new Set(UPR.map(q=>q.text)).size,UPR.length);
 for(const q of UPR){
  assert.equal(q.options.filter(v=>v.verno).length,1);assert.ok(PRAVILA[q.tip]);
  assert.ok(q.text.includes(q.otvet));const r=razbor(q.otvet);assert.ok(r.ok);assert.notEqual(r.tip,'unknown',q.otvet);
  assert.ok(r.otvet===q.otvet||r.varianty.some(v=>v.otvet===q.otvet),q.otvet);
  assert.equal(q.options.filter(v=>v.verno)[0].k,q.vid==='sluchay'?q.tip:q.otvet);
 }
 assert.deepEqual(new Set(UPR.map(q=>q.vid)),new Set(['slit','oshibka','sluchay','propusk','nedo']));
});
test('случайный выбор без повторов, варианты переставлены',()=>{
 const a=voprosy(100,()=>0),b=voprosy(100,()=>.999999);assert.equal(a.length,100);assert.equal(new Set(a.map(q=>q.id)).size,100);
 assert.notDeepEqual(a.map(q=>q.id),b.map(q=>q.id));
 assert.equal(shag({q:a[0],k:0}).v.filter(x=>x.verno).length,1);assert.equal(shag({q:a[0],k:1}),null);
});
test('интерфейс импортируется в Node',async()=>assert.equal(typeof(await import('../site/js/neglag-stranica.js')).zapusk,'function'));
