import test from 'node:test';
import assert from 'node:assert/strict';
import {REGIONS,RUSSIA,ZONES,values,growth,compare,family,pension,money,count,yearDefault,tasks} from '../site/js/engine/pmin.js';
test('89 регионов, контрольные суммы и порядок',()=>{
 assert.equal(REGIONS.length,89);assert.equal(new Set(REGIONS.map(r=>r[0])).size,89);
 assert.equal(REGIONS.reduce((s,r)=>s+r[1][0],0),1749220);
 assert.equal(REGIONS.reduce((s,r)=>s+r[2][0],0),1865792);
 for(const [name,a,b] of REGIONS){for(const r of [a,b]){assert.equal(r.length,4);assert(r.every(x=>Number.isInteger(x)&&x>0));assert(r[1]>r[0]&&r[0]>r[2],name);}assert(b.every((x,i)=>x>a[i]),name);}
 assert.deepEqual(RUSSIA,[[18939,20644,16288,18371],[20227,22047,17395,19620]]);
});
test('исходные числа, исключения, зоны',()=>{
 assert.deepEqual(values('Москва',2027),[26432,30184,19787,22845]);
 assert.deepEqual(values('Хабаровский край',2026),[23106,25186,19871,23758]);
 assert.equal(values('Тверская область',2027)[3],19228);
 assert.deepEqual(values('Якутия',2027,'Первая зона'),[35735,38952,30732,34664]);
 assert.deepEqual(values('Архангельская область',2027,'Зона с Архангельском'),[22712,24756,19532,22031]);
 assert.equal(Object.values(ZONES).flat().length,12);
 assert.throws(()=>values('Якутия',2026,'Первая зона'));
});
test('рост 4 ручных проверки',()=>{
 const g=growth('Россия');assert.deepEqual(g.map(x=>x.diff),[1288,1403,1107,1249]);
 assert.equal(g[0].pct.toFixed(2),'6.80');
 assert.equal(growth('Москва')[0].diff,1090);
 assert.equal(growth('Московская область')[3].diff,965);
});
const fam=(r,a,p,c,i,z='')=>family({region:r,year:2027,zone:z,adults:a,pensioners:p,children:c,annual:i});
test('6 ручных расчётов дохода, сравнение без округления',()=>{
 let f=fam('Москва',2,0,1,720000);assert.equal(f.average,20000);assert(f.underOne&&f.underTwo);
 f=fam('Россия',2,0,2,970896);assert.equal(f.average,20227);assert(f.underOne);
 f=fam('Россия',2,0,2,'970896,01');assert(!f.underOne&&f.underTwo);
 f=fam('Россия',1,0,0,485448);assert.equal(f.average,40454);assert(f.underTwo);
 f=fam('Россия',1,0,0,485449);assert(!f.underTwo);
 f=fam('Якутия',0,1,1,720000,'Первая зона');assert.equal(f.average,30000);assert(f.underOne&&f.underTwo);
});
const pen=(r,p,o='0',w=false,z='')=>pension({region:r,year:2027,zone:z,pension:p,other:o,working:w});
test('6 ручных расчётов пенсии, без федерального порога',()=>{
 assert.equal(pen('Адыгея',12000).dop,2960);
 assert.equal(pen('Москва',16000,1000).dop,2787);
 assert.equal(pen('Москва',22000).dop,0);
 assert.equal(pen('Москва',10000,0,true).dop,null);
 assert.equal(pen('Россия',15000,'2000,50').dop,394.5);
 assert.equal(pen('Карелия',16000,0,false,'Северная часть').dop,4467);
 assert.equal(pen('Адыгея',12000).type,'федеральная');
});
test('сравнение 4 ручных расчёта',()=>{
 assert.deepEqual(compare('Москва','Россия',2027).map(x=>x.difference),[6205,8137,2392,3225]);
 assert.deepEqual(compare('Россия','Москва',2027).map(x=>x.difference),[-6205,-8137,-2392,-3225]);
 assert.deepEqual(compare('Татарстан','Мордовия',2027).map(x=>x.difference),[0,0,0,0]);
 assert.equal(compare('Якутия','Якутия',2027,'Первая зона','Вторая зона (включая Якутск)')[0].difference,5803);
});
test('пустота, минус, дробь, запятая, пределы, год',()=>{
 assert.equal(money('1 200,05'),120005);assert.equal(money('0'),0);
 for(const s of ['',-1,'2/3','1.001','1000000000000','1e5','NaN'])assert.throws(()=>money(s));
 for(const s of ['',-1,'2,5','1/2',100])assert.throws(()=>count(s));
 assert.throws(()=>fam('Россия',0,0,0,0));assert.equal(yearDefault(2026),2027);assert.equal(yearDefault(2029),2027);
});
test('задачи пересчитаны',()=>assert.deepEqual(tasks.map(x=>x[1]),[720000/36,864000/48,18000-15600,20227-18939,19620/2,18500*2]));
