import test from 'node:test';
import assert from 'node:assert/strict';
import {calculate,EXAMPLE,yearRules,money,rub,date,experience,childRules,taxAdded} from '../site/js/engine/boln.js';
const c=(x={})=>{const r=calculate({...EXAMPLE,...x});assert.ok(!r.error,r.error);return r;};
test('официальные суммы за 2026–2027',()=>{assert.equal(yearRules(2026).mrot,2709300n);assert.equal(yearRules(2026).minAvg,89073n);assert.equal(yearRules(2026).maxAvg,682740n);assert.equal(yearRules(2027).mrot,2893500n);assert.equal(yearRules(2027).minAvg,95129n);assert.equal(yearRules(2027).maxAvg,786027n);});
test('15 ручных случаев',()=>{
 const cases=[
 [{},1120000n],[{stazh:'high'},1400000n],[{stazh:'low'},840000n],[{end:'12.03.2026'},480000n],
 [{type:'child',age:6,kind:'out',special:'usual',usedDays:0},1400000n],
 [{type:'child',age:9,kind:'out',special:'usual',usedDays:0},1120000n],
 [{type:'child',age:9,kind:'in',special:'usual',usedDays:44},160000n],
 [{type:'child',age:6,kind:'in',special:'usual',usedDays:59},200000n],
 [{type:'child',age:15,kind:'in',special:'usual',usedDays:0},0n],
 [{type:'child',age:7,kind:'out',special:'usual',stazh:'short',usedDays:0},1400000n],
 [{earn1:'0',earn2:'0',start:'01.02.2026',end:'28.02.2026'},2709308n],
 [{earn1:'0',earn2:'0',start:'01.03.2026',end:'01.03.2026'},87397n],
 [{start:'31.03.2026',end:'01.04.2026',earn1:'0',earn2:'0'},177707n],
 [{earn1:'9999999',earn2:'9999999',stazh:'high',end:'10.03.2026'},682740n],
 [{year:2027,start:'10.03.2027',end:'10.03.2027',earn1:'9999999',earn2:'9999999',stazh:'high'},786027n]
 ];for(const [params,total] of cases)assert.equal(c(params).total,total,JSON.stringify(params));
});
test('300 случайных случаев – независимая формула на Number',()=>{
 let seed=75;const next=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed;};
 for(let i=0;i<300;i++){
 const y=2026+next()%2,mo=next()%12+1,day=next()%23+1,days=next()%5+1,a=next()%4000000,b=next()%4000000,pct=[60,80,100][next()%3],rk=[1,1.2,1.5][next()%3],part=[1,0.5][next()%2];
 const dt=n=>String(n).padStart(2,'0')+'.'+String(mo).padStart(2,'0')+'.'+y;
 const r=c({year:y,start:dt(day),end:dt(day+days-1),earn1:String(a),earn2:String(b),stazh:{60:'low',80:'mid',100:'high'}[pct],region:String(rk),part:String(part)});
 const mrot=y===2026?27093:28935, lim1=y===2026?2225000:2759000,lim2=y===2026?2759000:2979000;
 const round=x=>Math.floor(x+0.5+1e-8);
 const avg=round(Math.max((Math.min(a,lim1)+Math.min(b,lim2))/730,mrot*rk*part*24/730)*100);
 const month=new Date(Date.UTC(y,mo,0)).getUTCDate(), floor=round(mrot*rk*part/month*100),daily=Math.max(round(avg*pct/100),floor);
 assert.equal(r.total,BigInt(daily*days));assert.equal(r.employer,BigInt(daily*Math.min(3,days)));
 assert.equal(r.sfr+r.employer-r.tax,r.net);
 }
});
test('новые годовые лимиты и смена года',()=>{
 assert.equal(childRules({age:6,year:2027}).annual,90);assert.equal(childRules({age:10,year:2027}).annual,75);assert.equal(childRules({age:16,special:'disabled',year:2027}).annual,150);
 assert.equal(childRules({age:6,special:'list',year:2027,listLimit:120}).annual,120);
 assert.equal(c({start:'30.12.2026',end:'03.01.2027',type:'child',age:6,kind:'out',special:'usual',usedDays:60}).paid,3);
});
test('амбулаторный ребёнок 8+ – 50% с 11-го дня',()=>{const r=c({start:'01.03.2026',end:'15.03.2026',type:'child',age:9,kind:'out',special:'usual',usedDays:0,stazh:'low'});assert.equal(r.total,1700000n);assert.equal(r.employer,0n);});
test('стаж, перекрытия и дата',()=>{assert.deepEqual(experience([['01.01.2020','31.12.2024'],['01.01.2023','31.12.2024']]).years,5);assert.equal(experience([['01.01.2025','30.06.2025']]).code,'low');assert.equal(experience([['01.01.2017','31.12.2024']]).code,'high');assert.throws(()=>date('31.02.2026'));});
test('налог на превышение и копейки',()=>{assert.equal(taxAdded(money('2399000'),money('2000')),28000n);assert.equal(rub(money('1234567,89')),'1 234 567,89');assert.equal(c().net,974400n);});
test('ошибочные поля',()=>{for(const p of [{start:'31.02.2026'},{end:'01.01.2026'},{earn1:'-1'},{part:'0'},{region:'0'},{year:2027},{type:'child',age:''}])assert.ok(calculate({...EXAMPLE,...p}).error,JSON.stringify(p));});
