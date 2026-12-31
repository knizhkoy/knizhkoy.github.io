import test from 'node:test';
import assert from 'node:assert/strict';
import {money,rub,months,monthlyRate,annuity,schedule,mortgage,early,affordable,compareRent,deduction,EXAMPLE,TAX_LIMITS} from '../site/js/engine/ipot.js';
const cents=x=>money(String(x)),rate=x=>monthlyRate(String(x));
test('12 ручных случаев',()=>{
 const a=schedule({debt:cents(120000),rate:rate(0),n:12});assert.equal(a.first,cents(10000));assert.equal(a.interest,0n);
 const b=schedule({debt:cents(12000),rate:rate(12),n:12,type:'diff'});assert.equal(b.first,cents(1120));assert.equal(b.last,cents(1010));assert.equal(b.interest,cents(780));
 const c=schedule({debt:cents(100000),rate:rate(12),n:1});assert.equal(c.first,cents(101000));
 const d=schedule({debt:cents(3000),rate:rate(12),n:3,type:'diff'});assert.equal(d.interest,cents(60));
 const e=schedule({debt:cents(3000),rate:rate(0),n:3,monthly:cents(1000)});assert.equal(e.months,2);assert.equal(e.total,cents(3000));
 const f=schedule({debt:cents(3000),rate:rate(0),n:3,extras:[{month:1,amount:'1000'}],strategy:'payment'});assert.equal(f.rows[1].payment,cents(500));
 const g=mortgage({...EXAMPLE,price:'1000000',down:'20',mat:'100000',rate:'0',years:'10'});assert.equal(g.debt,cents(700000));
 const h=mortgage({...EXAMPLE,price:'1000000',downMode:'rub',down:'100000',mat:'900000'});assert.equal(h.debt,0n);assert.equal(h.months,0);
 const j=schedule({debt:cents(1000),rate:rate(12),n:2,extras:[{month:1,amount:'1000'}]});assert.equal(j.months,1);assert.equal(j.total,cents(1010));
 const k=affordable({payment:'10000',down:'100000',rate:'0',years:'1',type:'annuity'});assert.equal(k.price,cents(220000));
 const l=compareRent({...EXAMPLE,price:'120000',downMode:'rub',down:'0',mat:'0',rate:'0',years:'1'},{horizon:'1',rent:'1000',ownership:'0',upfront:'0',rentGrowth:'0',priceGrowth:'0'});assert.equal(l.last.netCost,0n);assert.equal(l.last.rentTotal,cents(12000));
 const m=deduction({price:'2500000',subsidy:'0',paidInterest:'500000',usedPurchase:'0',usedInterest:'0',income:'1000000',paidTax:'130000'});assert.equal(m.refund,cents(130000));assert.equal(m.restPurchase,cents(1000000));
 const n=deduction({price:'1000000',subsidy:'0',paidInterest:'0',usedPurchase:'0',usedInterest:'0',income:'3000000',paidTax:'402000'});assert.equal(n.refund,cents(142000));
});
test('400 случайных расчётов – независимая формула и помесячный расчёт Number',()=>{
 let seed=1234567;const next=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed;};
 const rnd=x=>Math.floor(x+0.5+1e-7);
 for(let i=0;i<400;i++){
  const P=10000000+next()%900000000,n=12+next()%469,r=(next()%2501)/100, kind=i%2?'annuity':'diff',debt=BigInt(P),monthly=i%3?BigInt(next()%400000):0n,strategy=i%4?'term':'payment';
  const s=schedule({debt,rate:rate(r),n,type:kind,monthly,strategy});
  let left=P,interest=0,total=0,period=0;
  const mr=r/1200,m=Number(monthly);
  const pay=(p,n)=>Math.max(1,rnd(mr?p*mr/(1-(1+mr)**(-n)):p/n));
  let reg=pay(left,n),principal=Math.ceil(left/n);
  for(let k=1;k<=n&&left>0;k++){
   const charge=rnd(left*mr);let core=kind==='annuity'?Math.max(0,reg-charge):principal;
   core=k===n?left:Math.min(core,left);left-=core;
   const ex=Math.min(left,m);left-=ex;interest+=charge;total+=charge+core+ex;period=k;
   if(ex&&left&&strategy==='payment'&&k<n){reg=pay(left,n-k);principal=Math.ceil(left/(n-k));}
  }
  // Для двойной арифметики допустима разница в копейку на каждом округлении.
  assert.ok(Math.abs(Number(s.interest)-interest)<=n*2,'interest '+i);
  assert.ok(Math.abs(Number(s.total)-total)<=n*2,'total '+i);
  assert.equal(s.rows.at(-1).balance,0n);assert.equal(s.rows.reduce((a,r)=>a+r.core+r.extra,0n),debt);
  assert.ok(Math.abs(s.months-period)<=1);
 }
});
test('досрочно уменьшает проценты, два режима, последний платёж ноль',()=>{
 const base=mortgage(EXAMPLE);for(const strategy of ['term','payment']){const s=early(EXAMPLE,{monthly:'5000',extras:[{month:4,amount:'100000'},{month:10,amount:'200000'}],strategy});assert.ok(!s.error);assert.ok(s.interest<base.interest);assert.equal(s.rows.at(-1).balance,0n);assert.equal(s.total,base.debt+s.interest);}
});
test('нулевая ставка, границы, неверные поля',()=>{
 assert.equal(money('1 234,56'),123456n);assert.equal(rub(123456n),'1\u00a0234,56');assert.equal(months('1,5'),18);
 for(const p of [{price:'0'},{down:'101'},{mat:'99999999'},{rate:'-1'},{years:'41'},{years:'1,01'},{price:''}])assert.ok(mortgage({...EXAMPLE,...p}).error);
 assert.throws(()=>money('1/2'));
});
test('налог: маткапитал исключён, удержанный налог и прогрессия',()=>{
 const base={price:'3000000',subsidy:'1500000',paidInterest:'4000000',usedPurchase:'0',usedInterest:'0',income:'5000000',paidTax:'702000'};
 const r=deduction(base);assert.equal(r.purchaseBase,cents(1500000));assert.equal(r.interestBase,TAX_LIMITS.interest);assert.equal(r.refund,cents(637000));
 const q=deduction({...base,price:'400000',subsidy:'0',paidInterest:'0',income:'1000000',paidTax:'50000'});assert.equal(q.refund,0n);
});
test('аренда – заданные изменения без прогнозов',()=>{
 const r=compareRent({...EXAMPLE,price:'120000',downMode:'rub',down:'120000',mat:'0',rate:'0',years:'1'},{horizon:'2',rent:'1000',ownership:'100',upfront:'1000',rentGrowth:'10',priceGrowth:'0'});
 assert.equal(r.last.rentTotal,cents(25200));assert.equal(r.last.netCost,cents(3400));
});
test('остаток вычетов при предыдущем использовании по этому объекту',()=>{
 const r=deduction({price:'1500000',subsidy:'0',paidInterest:'500000',usedPurchase:'1000000',usedPurchaseThis:'1000000',usedInterest:'300000',income:'1000000',paidTax:'130000'});
 assert.equal(r.purchaseBase,cents(500000));assert.equal(r.interestBase,cents(200000));assert.equal(r.refund,cents(91000));
});
