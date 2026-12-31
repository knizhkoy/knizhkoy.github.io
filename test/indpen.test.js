import test from 'node:test';
import assert from 'node:assert/strict';
import {DATA,current,planned,insurance,byPoints,social,military,historical,standardFixed,addOns,schedule,workingDay,table,money,points,increase} from '../site/js/engine/indpen.js';
test('план и исходные значения',()=>{
 assert.equal(current.point,15676);assert.equal(current.fixed,958469);
 assert.deepEqual(planned(),{pointFeb:16742,fixedFeb:1023645,pointApr:17294,fixedApr:1023645});
 assert.equal(DATA.insurance.feb.status,'план');assert.equal(DATA.insurance.apr.status,'план');
 assert.equal(DATA.military.from2027,9734);
});
test('пять ручных расчётов: февраль обе части, апрель только баллы',()=>{
 const cases=[
 [20000,9584.69,2136000,2172708],
 [10000,0,1068000,1103244],
 [30000,10000,3204000,3274488],
 [20000,20000,2136000,2136000],
 [0,0,0,0]
 ];
 for(const [paid,fixed,feb,apr] of cases){const r=insurance({paid,fixed});assert.deepEqual(r.steps.map(s=>s.amount),[feb,apr]);}
});
test('работающие: полный размер больше выплачиваемого',()=>{
 const r=insurance({paid:15000,full:25000,fixed:10000,working:true});
 assert.deepEqual(r.steps.map(s=>s.amount),[1670000,1722866]);assert.equal(r.steps[1].full,2722866);
 assert.equal(r.gain,222866);
 const f=insurance({paid:25000,full:25000,fixed:10000,working:true});
 assert.equal(f.total,2722866);
});
test('остаток после февральской индексации',()=>{
 const r=insurance({paid:21360,fixed:10236.45,stage:'after'});
 assert.equal(r.total,2172708);assert.equal(r.steps.length,1);
});
test('точный состав из баллов: четыре ручные проверки',()=>{
 const a=byPoints({count:100,fixed:9584.69});assert.equal(a.paid,2526069);assert.deepEqual(a.steps.map(x=>x.amount),[2697845,2753045]);
 const b=byPoints({count:0,fixed:9584.69});assert.equal(b.total,1023645);
 const c=byPoints({count:50,fixed:0});assert.equal(c.total,864700);
 const d=byPoints({count:100,fixed:9584.69,working:true,paid:20000});assert.equal(d.total,2226976);
});
test('социальные и военные: четыре ручные проверки',()=>{
 assert.equal(social(10000).total,1068000);assert.equal(social(15000).gain,102000);
 assert.equal(military(25000).total,2600000);assert.equal(military(40000).gain,160000);
});
test('история: восемь вручную рассчитанных сумм',()=>{
 assert.deepEqual(historical(10000).map(x=>x.amount),[1066000,1133158,1230610,1353671,1418647,1525046,1669925,1796839]);
 assert.equal(historical(0).at(-1).amount,0);
});
test('фиксированная выплата и надбавки',()=>{
 assert.equal(standardFixed('invalid','1'),1916938);assert.equal(standardFixed('invalid','3'),479235);assert.equal(standardFixed('survivor'),479235);
 const a=addOns();assert.deepEqual([a.age,a.dep,a.rural,a.north,a.nearNorth,a.care],[958469,319490,239617,479235,287541,141386]);
});
test('календарь: все 12 месяцев, федеральные выходные, переносы',()=>{
 const actual=schedule(6).map(x=>x.early);
 assert.deepEqual(actual,['30.12.2026','05.02.2027','05.03.2027','06.04.2027','06.05.2027','04.06.2027','06.07.2027','06.08.2027','06.09.2027','06.10.2027','03.11.2027','06.12.2027']);
 assert(workingDay(2,20));assert(!workingDay(2,22));assert(!workingDay(11,5));assert(!workingDay(12,31));
 assert.equal(schedule(31)[1].nominal,null);assert.equal(schedule(31)[11].early,'30.12.2027');
 for(let d=1;d<=31;d++)assert.equal(schedule(d).length,12);
 let n=0;for(let m=1;m<=12;m++)for(let d=1;d<=new Date(Date.UTC(2027,m,0)).getUTCDate();d++)if(workingDay(m,d))n++;
 assert.equal(n,247);
});
test('таблица 17 строк, независимая формула до копеек',()=>{
 const rows=table();assert.equal(rows.length,17);assert.equal(rows[0][0],1000000);assert.equal(rows[16][0],5000000);
 for(const [p,b,a] of rows){const fix=Math.round(958469*1.068),part=Math.round((p-958469)*1.068);assert.equal(b,fix+part);assert.equal(a,fix+Math.round(part*1.033));}
});
test('ввод, ноль, запятая, минус, очень большие суммы',()=>{
 assert.equal(money('1 000,05'),100005);assert.equal(points('12,345'),12345);assert.equal(money(0),0);
 for(const s of ['','-1','1/2','1,001','1000000000','1e10','NaN'])assert.throws(()=>money(s));
 assert.throws(()=>points('1/2'));assert.throws(()=>points('1,0001'));assert.throws(()=>schedule(''));assert.throws(()=>schedule('1,2'));
 assert.throws(()=>insurance({paid:10000,fixed:11000}));
 assert.throws(()=>insurance({paid:10000,full:9000,fixed:5000,working:true}));
 assert.equal(increase(money('999999999,99'),680),106799999999);
});
