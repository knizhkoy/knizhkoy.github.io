import {test} from 'node:test';
import assert from 'node:assert/strict';
import {money,fmt,deduction,payroll,inverse,tax,calendar,dim,date,partial,extras,delay,contribution} from '../site/js/engine/zarpl.js';
import {REGION_TAX} from '../site/js/engine/zarpl-dannye.js';
const R=x=>BigInt(x)*100n;
test('Деньги и ввод',()=>{assert.equal(money('1 234,56'),123456n);assert.equal(fmt(123456n),'1 234,56');assert.equal(money('0'),0n);for(const x of ['','-1','1/2','2,123','123456789012345','1e3'])assert.throws(()=>money(x));});
test('Границы всех ступеней, отдельная база районных',()=>{
 for(const [b,t] of [[0,0],[2400000,312000],[2401000,312150],[5000000,702000],[20000000,3402000],[50000000,9402000],[50001000,9402220]])assert.equal(tax(R(b)),R(t));
 assert.equal(tax(R(5001000),REGION_TAX),R(650150));assert.equal(tax(499n),R(1));assert.equal(tax(300n),0n);
});
test('Вычет по месяцам и предел',()=>{
 const d=deduction({first:true,second:true,next:1,disabled:1,double:true});assert.equal(d,R(44400));
 const r=payroll({base:R(75000),children:R(1400)});assert.equal(r.rows[5].deduction,R(1400));assert.equal(r.rows[6].deduction,0n);
 assert.equal(r.rows[5].net,R(65432));assert.equal(r.rows[6].net,R(65250));
 assert.equal(payroll({base:R(100000),start:5}).total,R(800000));
 assert.equal(payroll({base:R(100000),coef:'1,2'}).first.net,R(104400));
});
test('500 случаев, независимый расчёт по формуле с фиксированной частью налога и обратный счёт',()=>{
 let x=17;const rnd=n=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x%n;};
 const direct=(v)=>Math.round(v<=2400000?v*.13:v<=5000000?312000+(v-2400000)*.15:v<=20000000?702000+(v-5000000)*.18:v<=50000000?3402000+(v-20000000)*.2:9402000+(v-50000000)*.22);
 for(let i=0;i<500;i++){
  const b=100+rnd(700000000),coef=100+rnd(121),start=1+rnd(12),d=[0,1400,4200,10200,22200][rnd(5)],year=2026+rnd(2);
  const result=payroll({base:BigInt(b),year,start,coef:String(coef/100),children:R(d)});
  const base=b/100,reg=Math.floor((b*(coef-100)+50)/100)/100,months=13-start;
  let prev=0,dd=0;
  for(let j=1;j<=months;j++){
   if(j*base<=450000)dd+=d;
   const t=direct(Math.max(0,j*base-dd))+Math.round(j*reg<=5000000?j*reg*.13:650000+(j*reg-5000000)*.15);
   assert.equal(result.rows[start+j-2].tax,R(t-prev));prev=t;
  }
  assert.equal(result.tax,R(prev));
  const inv=inverse({net:result.first.net,year,start,coef:String(coef/100),children:R(d)});
  assert.equal(inv.first.net,result.first.net);assert(inv.exact);
 }
});
test('Календарь 2026, 2027 и високосный год',()=>{
 const expected={2026:[15,19,21,22,19,21,23,21,22,22,20,22],2027:[15,19,22,22,19,21,22,22,22,21,20,22]};
 for(const y of [2026,2027]){const ms=Array.from({length:12},(_,i)=>calendar(y,i+1));assert.deepEqual(ms.map(m=>m.days),expected[y]);assert.equal(ms.reduce((s,m)=>s+m.hours,0),1972);}
 assert.equal(dim(2028,2),29);assert.equal(dim(2100,2),28);assert.throws(()=>date('2027-02-29'));assert.equal(calendar(2027,2).dayList[19].h,7);
});
test('Неполный месяц и аванс',()=>{
 const r=partial({salary:R(60000),from:'2026-01-12',to:'2026-01-23'});assert.equal(r.days,15);assert.equal(r.worked,10);assert.equal(r.half,4);assert.equal(r.amount,R(40000));assert.equal(r.advance,R(16000));assert.equal(r.second,R(24000));
 assert.throws(()=>partial({salary:R(60000),from:'2026-01-12',to:'2026-02-03'}));
});
test('Доплаты по отдельным часам, граница 120 часов',()=>{
 const r=extras({day:'2027-01-12',rate:R(400),overtime:'3',night:'5',weekOut:'2',weekIn:'1'});
 assert.equal(r.over,R(2000));assert.equal(r.night,R(400));assert.equal(r.holiday,R(2000));assert.equal(r.total,R(4400));
 assert.equal(extras({day:'2026-09-02',rate:R(400),overtime:'2',prior:'119'}).over,R(1400));
 assert.equal(extras({day:'2026-08-31',rate:R(400),overtime:'2',prior:'119'}).over,R(1200));
});
test('Компенсация и изменение ставки',()=>{
 const d=delay({amount:R(60000),due:'2026-07-25',paid:'2026-07-28'});
 // 1 день 14,25%, 2 по 14%; 60 000 * 0,4225 / 150 = 169 руб.
 assert.equal(d.compensation,R(169));assert.equal(d.parts.length,2);assert.equal(d.days,3);
 assert.equal(delay({amount:R(15000),due:'2026-12-31',paid:'2027-01-01',future:[['2027-01-01','14']]}).compensation,R(14));
 assert.throws(()=>delay({amount:R(10000),due:'2026-12-31',paid:'2027-01-02'}));
 assert.equal(delay({amount:R(10000),due:'2026-12-31',paid:'2026-12-31'}).compensation,0n);
});
test('Страховые взносы и 15 ручных расчётов',()=>{
 assert.equal(contribution(R(3000000),2026),R(896871));
 assert.equal(contribution(R(3311000),2027),R(993300));
 for(const [b,net] of [[0,0],[10000,8700],[15000,13050],[20000,17400],[25000,21750],[30000,26100],[40000,34800],[50000,43500],[60000,52200],[70000,60900],[80000,69600],[90000,78300],[100000,87000],[200000,174000],[300000,261000]]){
  assert.equal(payroll({base:R(b)}).first.net,R(net));
 }
});
test('Годовой PDF: три страницы, ширина строк с запасом',async()=>{
 const {annualPdfParts}=await import('../site/js/engine/zarpl-pdf.js');
 const {shirina}=await import('../site/js/engine/shirina.js');
 for(const b of [0n,10000000n,999999999999n]){
  const pages=annualPdfParts(payroll({base:b,year:2027,coef:'10'}),2027);
  assert.equal(pages.length,3);
  for(const page of pages)for(const t of page){assert(t.y<=278);assert(t.x+shirina(t.t,t.size,t.zhirno)*1.08<=198);assert(t.size>=4.2);}
 }
});
test('Вход страницы: начальные ответы и ввод',async()=>{
 const elements=new Map();
 const defaults={'zp-year':'2026','zp-mode':'gross','zp-sum':'100000','zp-start':'1','zp-coef':'1','zp-child3':'0','zp-disabled':'0','zp-part-salary':'60000','zp-from':'2026-01-12','zp-to':'2026-01-23','zp-extra-date':'2026-12-10','zp-rate':'400','zp-night-rate':'400','zp-ot':'3','zp-prior':'0','zp-night':'0','zp-week-in':'0','zp-week-out':'0','zp-debt':'60000','zp-due':'2026-07-25','zp-paid':'2026-07-28','zp-future':''};
 const get=id=>{if(!elements.has(id)){elements.set(id,{value:defaults[id]||'',checked:false,dataset:{},handlers:{},addEventListener(k,fn){this.handlers[k]=fn;}});}return elements.get(id);};
 globalThis.localStorage={getItem:()=> 'no'};
 globalThis.document={body:{},getElementById:get,querySelectorAll:()=>[],addEventListener:()=>{}};
 globalThis.location={hash:''};
 try{
  await import('../site/js/zarpl-stranica.js');
  assert.match(get('zp-result').innerHTML,/87 000/);
  assert.match(get('zp-part-result').innerHTML,/40 000/);
  assert.match(get('zp-extra-result').innerHTML,/2 000/);
  assert.match(get('zp-delay-result').innerHTML,/169/);
  get('zp-sum').value='200000';get('zp-payroll').handlers.input();
  assert.match(get('zp-result').innerHTML,/174 000/);
  get('zp-mode').value='net';get('zp-sum').value='87000';get('zp-payroll').handlers.change();
  assert.match(get('zp-result').innerHTML,/100 000/);
  get('zp-sum').value='1/2';get('zp-payroll').handlers.input();
  assert.match(get('zp-result').textContent,/введите/);assert(get('zp-pdf').disabled);
  assert.equal(get('zarpl').dataset.gotovo,'1');
 }finally{delete globalThis.document;delete globalThis.localStorage;delete globalThis.location;}
});
