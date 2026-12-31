import test from 'node:test';
import assert from 'node:assert/strict';
import {SLOVAR,UPR,PRIMERY,razbor,neznakomoe,voprosy,shag} from '../site/js/engine/tsya.js';
test('296 различных нормативных пар третье лицо – инфинитив',()=>{
 assert.ok(SLOVAR.length>=250);assert.equal(SLOVAR.length,new Set(SLOVAR.map(r=>r[0])).size);
 for(const [a,b] of SLOVAR){assert.match(a,/ться$/);assert.match(b,/тся$/);assert.equal(razbor(a).tip,'inf',a);assert.ok(['fin','plural'].includes(razbor(b).tip),b);}
});
test('учится и учиться: оба написания существуют',()=>{
 const a=razbor('учится'),b=razbor('учиться');assert.equal(a.tip,'fin');assert.equal(b.tip,'inf');assert.equal(a.question,'Что делает?');assert.equal(b.question,'Что делать?');assert.equal(a.inf,'учиться');assert.equal(b.fin,'учится');
});
test('формы множественного числа и будущего времени',()=>{
 for(const [v,q] of [['учатся','Что делают?'],['начнутся','Что сделают?'],['научится','Что сделает?'],['раскроются','Что сделают?']]){const a=razbor(v);assert.equal(a.ok,true);assert.notEqual(a.tip,'unknown');assert.match(a.question,new RegExp(q.replace('?','\\?')));}
});
test('безличные формы с НЕ и без НЕ',()=>{
 for(const w of ['не спится','хочется','смеркается','работается','дышится','сидится','верится']){const a=razbor(w);assert.ok(a.ok);assert.equal(a.tip,'fin');assert.match(a.pravilo,/безличная/);}
});
test('бережётся и беречься, стрижётся и стричься',()=>{
 assert.equal(razbor('беречься').fin,'бережётся');assert.match(razbor('беречься').pravilo,/-чься/);assert.equal(razbor('бережется').v,'бережётся');
 assert.equal(razbor('стричься').fin,'стрижётся');assert.equal(razbor('стрижется').v,'стрижётся');
});
test('незнакомый глагол: два вопроса; ё сохраняется',()=>{
 const r=razbor('незнакомится');assert.equal(r.tip,'unknown');assert.equal(r.varianty.length,2);
 assert.equal(neznakomoe('выдумывается',true).v,'выдумываеться');assert.equal(neznakomoe('выдумывается',false).v,'выдумывается');
 assert.equal(neznakomoe('не выдумывается',false).v,'не выдумывается');assert.equal(neznakomoe('бёстрится',true).v,'бёстриться');
});
test('неподходящий, пустой и длинный ввод',()=>{
 for(const s of ['','не','0','-3','3,5','1/2','учится хорошо','а'.repeat(70),'учица'])assert.equal(razbor(s).ok,false,s);
 assert.equal(neznakomoe('слово',true).ok,false);
});
test('134 различных предложения, у каждого одна правильная форма и вопрос',()=>{
 assert.ok(UPR.length>=120);assert.equal(new Set(UPR.map(q=>q.full)).size,UPR.length);
 for(const q of UPR){
  const inf=q.word.endsWith('ться'),answer=q.question.toLowerCase();assert.equal(inf,/что (?:с)?делать\?/.test(answer),q.full);assert.ok(q.options.filter(v=>v===q.answer).length===1);assert.ok(q.full.includes(q.word));assert.ok(q.why.includes(q.question));assert.notEqual(razbor(q.word).tip,'unknown',q.word);assert.ok(q.wrong!==q.word);
 }assert.ok(UPR.filter(q=>q.tip==='daleko').length>=15);assert.ok(UPR.some(q=>q.tip==='bezlich'));assert.ok(UPR.some(q=>q.tip==='sost'));
});
test('18 готовых предложений второго помощника и случайный тренажёр',()=>{
 assert.equal(PRIMERY.length,18);assert.equal(new Set(PRIMERY.map(q=>q.id)).size,18);
 const a=voprosy(UPR.length,()=>0),b=voprosy(UPR.length,()=>.999999);assert.equal(new Set(a.map(q=>q.id)).size,UPR.length);assert.notDeepEqual(a.map(q=>q.id),b.map(q=>q.id));
 for(const q of UPR){const s=shag({q,k:0});assert.equal(s.v.filter(v=>v.verno).length,1);assert.ok(s.pole);assert.equal(shag({q,k:1}),null);}
});
test('интерфейс импортируется под Node',async()=>assert.equal(typeof(await import('../site/js/tsya-stranica.js')).zapusk,'function'));
