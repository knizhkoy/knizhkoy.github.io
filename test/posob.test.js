import test from 'node:test';
import assert from 'node:assert/strict';
import {DATA,money,indexed,several,shares,needIncome,limits,addMonths,ageMonths,number,family,calendar,refusal,cards,REFUSALS} from '../site/js/engine/posob.js';
const b=(birth,more={})=>({birth,...more});
const p={asof:'2027-01-01',parents:2,mom:'work',other:'work',children:[],cap:'unknown'};
const has=(r,key)=>r.list.some(x=>x.id===key);
test('Федеральные суммы: ручной расчёт пределов и разницы маткапитала',()=>{
 const L=limits();assert.deepEqual(L.maternity,[{days:140,min:133180.60,max:1100437.80},{days:156,min:148401.24,max:1226202.12},{days:194,min:184550.26,max:1524892.38}]);assert.equal(L.careMin,11574);assert.equal(L.careMax,95580.88);
 assert.equal(Math.round((DATA.capitalFull-DATA.capitalFirst)*100),23432127);assert.match(indexed(DATA.birth),/28\s450,45 руб\., с 1 февраля сумму повысят, процент ещё не утверждён/);assert.equal(money(123456.5),'123\u00a0456,50 руб.');
});
const cases=[
 ['без детей',{},[],['birth','unified','careWork','family','capital','capitalRest']],
 ['один новорождённый',{children:[b('2026-12-31')]},['birth','careWork','unified','capital','capitalMonthly','deduction'],['family','careNon']],
 ['один год',{children:[b('2026-01-01')]},['careWork','unified','capitalMonthly'],['birth','family']],
 ['трое',{children:[b('2015-01-01'),b('2021-01-01'),b('2026-12-01')]},['family','unified','birth','careWork'],[]],
 ['двойня',{children:[b('2026-12-31'),b('2026-12-31')]},['birth','careWork','family'],[]],
 ['неработающие',{mom:'none',other:'none',children:[b('2026-10-01')]},['careNon','birth'],['careWork']],
 ['самозанятая',{parents:1,mom:'self',pregnant:true,weeks:20},['pregnant','maternity','careNon'],['careWork','student']],
 ['ИП со взносами',{parents:1,mom:'ipinsured',pregnant:true,weeks:30},['maternity','careWork','pregnant'],['careNon']],
 ['ИП без взносов',{parents:1,mom:'ip',children:[b('2026-12-20')]},['careNon','birth'],['careWork']],
 ['студентка',{parents:1,mom:'student',pregnant:true,weeks:10},['student','pregnant','careNon'],['careWork']],
 ['работающая студентка',{parents:1,mom:'studentwork',pregnant:true,weeks:30},['student','maternity','careWork'],['careNon']],
 ['ликвидация',{mom:'liquidated',pregnant:true,weeks:20},['student','careWork','careNon'],[]],
 ['усыновление',{adoptDate:'2026-12-18',children:[b('2016-08-02')]},['adoption','unified','capital'],['birth','careWork']],
 ['усыновление позднее срока',{adoptDate:'2026-06-30',children:[b('2016-08-02')]},['unified'],['adoption']],
 ['один родитель с двумя детьми',{parents:1,mom:'work',children:[b('2017-01-01'),b('2019-01-01')]},['family','deduction','unified'],['birth']],
 ['инвалидность',{children:[b('2017-01-01',{disabled:true})]},['disability','unified','deduction'],['careWork']],
 ['1,5 года ровно',{children:[b('2025-07-01')]},['capitalMonthly','careWork'],['birth']],
 ['2 года и день',{children:[b('2024-12-31')]},['capitalMonthly','unified'],['careWork']],
 ['3 года ровно',{children:[b('2024-01-01')]},['unified'],['capitalMonthly','careWork']],
 ['17 лет ровно',{children:[b('2010-01-01')]},['deduction'],['unified','family']],
 ['двое старших очно',{children:[b('2005-01-02',{student:true}),b('2006-01-01',{student:true})]},['family','deduction'],['unified']],
 ['старшие не учатся',{children:[b('2005-01-02'),b('2006-01-01')]},[],['family','deduction']],
 ['маткапитал исчерпан',{cap:'spent',children:[b('2026-12-01')]},['unified','birth'],['capital','capitalMonthly','capitalRest']],
 ['доплата за второго',{cap:'first',children:[b('2021-01-01'),b('2026-12-01')]},['capital','capitalMonthly','family'],[]],
 ['капитал на первого потрачен, родился второй',{cap:'firstspent',children:[b('2021-01-01'),b('2026-12-01')]},['capital','capitalMonthly'],['capitalRest']],
 ['дата ровно шесть месяцев',{children:[b('2026-07-01')]},['birth'],[]],
 ['дата на день позже',{children:[b('2026-06-30')]},['careWork'],['birth']]
];
test('27 вручную определённых семейных сценариев',()=>{for(const [name,x,yes,no] of cases){const r=family({...p,...x});assert.equal(new Set(r.list.map(z=>z.id)).size,r.list.length,name);for(const k of yes)assert.ok(has(r,k),name+' '+k);for(const k of no)assert.ok(!has(r,k),name+' '+k);}});
test('Доход на человека только ориентир и произвольные разделители',()=>{assert.equal(family({...p,parents:1,children:[b('2020-02-01')],annual:'240 000,00'}).avg,10000);assert.equal(family({...p,annual:''}).avg,null);assert.equal(family({...p,annual:'0'}).avg,0);assert.equal(number(' 648 000,50 руб.'),648000.5);assert.equal(number('648\u00a0000 ₽'),648000);assert.equal(number('648000.5'),648000.5);for(const x of ['-1','1/2','1e20','1,234','9999999999999',''])assert.throws(()=>number(x));});
test('Даты рождения и граничные месяцы',()=>{assert.equal(addMonths('2027-08-31',6),'2028-02-29');assert.equal(addMonths('2026-08-31',6),'2027-02-28');assert.equal(addMonths('2024-02-29',36),'2027-02-28');assert.equal(ageMonths('2025-07-01','2027-01-01'),18);assert.equal(ageMonths('2025-07-02','2027-01-01'),17);assert.equal(ageMonths('2024-01-01','2027-01-01'),36);assert.equal(ageMonths('2010-01-01','2027-01-01'),204);});
test('Календарь: даты, заявление, прогноз и прошедшие события',()=>{const r=calendar({birth:'2027-01-31',kind:'expected',asof:'2027-01-01'});for(const d of ['2027-07-31','2028-07-31','2029-01-31','2030-01-31','2044-01-31','2027-06-01','2027-09-30','2026-07-19','2026-11-22'])assert.ok(r.some(x=>x.when===d),d);assert.ok(r.find(x=>x.when==='2026-07-19').past);assert.equal(calendar({birth:'2026-10-01',asof:'2027-01-01',end:'2026-12-10'}).find(x=>x.what.includes('декретные')).when,'2027-06-10');assert.throws(()=>calendar({birth:'2027-02-01',asof:'2027-01-01'}));});
test('Пустые, невозможные и слишком большие поля',()=>{for(const a of [{asof:''},{parents:''},{parents:0},{parents:3},{children:[b('2027-02-29')]},{children:[b('2027-01-02')]},{pregnant:true,weeks:''},{pregnant:true,weeks:43},{adoptDate:'2027-01-02'},{annual:'-10'}])assert.throws(()=>family({...p,...a}));});
test('У карточек есть условия, документы, сроки, канал и источник',()=>{const C=cards();assert.equal(C.length,19);for(const c of C)for(const k of ['title','sum','who','where','deadline','docs','auto','info','source'])assert.ok(c[k],c.id+' '+k);assert.equal(REFUSALS.length,11);for(const r of REFUSALS)assert.match(refusal(r[0]).source,/^https:\/\//);assert.throws(()=>refusal(''));});
test('Дополнительные обстоятельства и проверка дохода за 2026 год',()=>{
 const a=family({...p,maternal:false,parents:1,children:[b('2026-12-31'),b('2020-01-01')],annual:'648000',members:'3',pmPrevious:'12000',conscript:true,survivor:true});
 assert.ok(!has(a,'maternity'));assert.ok(has(a,'conscriptChild'));assert.ok(has(a,'survivor'));assert.equal(a.avg,18000);assert.deepEqual(a.familyComparison,{threshold:18000,within:true});
 assert.equal(family({...p,annual:'864000,01',members:4,pmPrevious:12000}).familyComparison.within,false);
 assert.throws(()=>family({...p,maternal:false,pregnant:true,weeks:20}));assert.throws(()=>family({...p,members:0}));
});
test('Примеры текста: двойня, расчётный НДФЛ и пороги',()=>{
 assert.equal(Math.round(DATA.birth*200),5690090);assert.equal(480000*7/100,33600);assert.equal(DATA.mrot*DATA.unifiedMinimum,289350);
});

test('Единое пособие: доли прожиточного минимума и порог заработка',()=>{
 assert.deepEqual(shares(DATA.pmChild),[9810,14715,19620]);assert.deepEqual(shares(DATA.pmWork),[11023.5,16535.25,22047]);assert.deepEqual(shares(18443),[9221.5,13832.25,18443]);
 assert.equal(DATA.mrotPrevious*DATA.unifiedMinimumPrevious,216744);assert.equal(needIncome(0),289350);assert.equal(needIncome(1),265237.5);assert.equal(needIncome(4),192900);assert.equal(needIncome(9),72337.5);assert.equal(needIncome(10),0);assert.throws(()=>needIncome(13));
});
test('Индексация не выдумана, после 1 февраля калькулятор предупреждает',()=>{
 assert.equal(DATA.index,null);assert.match(several([['На первого',DATA.capitalFirst]]),/728\s921,90 руб\. С 1 февраля суммы повысят, процент/);
 assert.equal(family({...p,asof:'2027-01-31'}).waitIndex,false);assert.equal(family({...p,asof:'2027-02-01'}).waitIndex,true);
});
