import {test} from 'node:test';
import assert from 'node:assert/strict';
import {nod,nok,prostoe,prostyeMnozhiteli} from '../site/js/engine/nod-nok.js';
import {primesTo,PRINT_TASKS,PRINT_NABORY,gotovyeListyNodNok,trenirovkaNodNok} from '../site/js/engine/nod-nok-list.js';
import {solve,parseNumbers,renderResult,markup,trainerStep} from '../site/js/nod-nok-stranica.js';
import {shirina} from '../site/js/engine/shirina.js';
test('Ровно все 168 простых чисел до 1000',()=>{
 const a=primesTo(1000),exp=[];
 for(let n=2;n<=1000;n++){let prime=true;for(let d=2;d*d<=n;d++)if(n%d===0){prime=false;break}if(prime)exp.push(n)}
 assert.deepEqual(a,exp);assert.equal(a.length,168);assert.equal(primesTo(100).length,25);
});
test('Оба способа совпадают для 2–4 чисел',()=>{
 for(const a of [[48,72],[36,60,84],[8,12,15,18],[1,7],[81,81]]){
   for(const f of [nod,nok])assert.equal(f(a,'mnozhiteli').otvet,f(a,'evklid').otvet);
 }
 assert.equal(nod([36,60,84]).otvet,'12');assert.equal(nok([8,12,15,18]).otvet,'360');
});
test('Разложение точно восстанавливает число',()=>{
 for(const n of [1,2,36,96,175,240,997]){
   const r=prostyeMnozhiteli(n);let p=1n;
   for(const {p:q,stepen} of r.mnozhiteli){assert.equal(prostoe(q).da,true);p*=BigInt(q)**BigInt(stepen)}
   assert.equal(p,BigInt(n))
 }
});
test('Калькулятор выдаёт ответ сразу, основной метод и закрытый второй',()=>{
 const r=solve('both','48;72');
 assert.equal(r.answer,'НОД(48; 72) = 24; НОК(48; 72) = 144');assert.equal(r.columns.length,2);
 const html=renderResult(r);assert.ok(html.includes('<details class="bukva nn-alt">'));assert.ok(html.indexOf('Ответ:')<html.indexOf('Разложение числа'));
 assert.match(markup(), /id="nn-value-0"[^>]*value="48"/);assert.doesNotMatch(markup(),/type="submit"|nn-print|nn-preview/);
});
test('Ошибочный ввод и fallback',()=>{
 for(const s of ['48','48;','48;0','18;;30','-4;8','2,5;7;8;9','3.5;7'])assert.throws(()=>parseNumbers(s,true));
 const r=solve('both','1000000000001;2');assert.equal(r.columns.length,0);assert.match(r.note,/Евклида/);assert.equal(r.answer,'НОД(1000000000001; 2) = 1; НОК(1000000000001; 2) = 2000000000002');
});
test('Все школьные режимы',()=>{
 assert.equal(solve('factor','36').answer,'36 = 2² · 3²');
 assert.equal(solve('divisors','42').answer,'1, 2, 3, 6, 7, 14, 21, 42');
 assert.match(solve('prime','1').answer,/ни простое/);
 assert.equal(solve('rules','126').rules.find(r=>r.delitel==='6').da,true);
});
test('Генерация тренажёра: один ответ, уникальные вопросы',()=>{
 for(const mode of ['all','nod','nok','mnozhiteli','priznak']){
 const t=trenirovkaNodNok(mode,1729,10);assert.deepEqual(t,trenirovkaNodNok(mode,1729,10));assert.equal(new Set(t.map(x=>x.question)).size,10);
 for(const q of t){assert.equal(q.options.filter(x=>x===q.answer).length,1);assert.equal(new Set(q.options).size,q.options.length);assert.equal(trainerStep({k:0,q},2).v.filter(v=>v.verno).length,1)}
 }
});
test('Готовые листы: все 28 заданий пересчитаны',()=>{
 assert.equal(Object.values(PRINT_TASKS).flat().length,28);
 for(const t of Object.values(PRINT_TASKS).flat()){
 const {n,d,values}=t.data;let result;
 if(t.tip==='priznak') result=n%d===0?'Да':'Нет';
 else if(t.tip==='prostoe') result=Array.from({length:n-2},(_,i)=>i+2).every(x=>n%x!==0)?'Простое':'Составное';
 else if(t.tip==='deliteli')result=Array.from({length:n},(_,i)=>i+1).filter(x=>n%x===0).join(', ');
 else if(t.tip==='mnozhiteli') result=prostyeMnozhiteli(n).zapis;
 else result=(t.tip==='nod'?nod:nok)(values,'evklid').otvet;
 assert.equal(t.answer,result,t.question)
 }
});
test('Готовые листы: 7 наборов, 10 страниц; поля текста',()=>{
 const pages=PRINT_NABORY.flatMap(gotovyeListyNodNok);assert.equal(pages.length,10);
 for(const page of pages)for(const p of page.filter(x=>x.t!==undefined)){
 const w=shirina(p.t,p.size,p.zhirno);const left=p.sleva?p.x:p.x-w/2,right=left+w;
 assert.ok(left>=10&&right<=200&&p.y>=10&&p.y<=287,p.t);
 assert.ok(p.size>=4,p.t);assert.notEqual(p.t,'книжкой.рф')
 }
});
