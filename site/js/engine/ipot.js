// Деньги хранятся в копейках BigInt. Ставка – точная дробь.
const min=(a,b)=>a<b?a:b,max=(a,b)=>a>b?a:b;
const abs=x=>x<0n?-x:x;
export const round=(a,b)=>a<0n?-round(-a,b):(2n*a+b)/(2n*b);
export const ceil=(a,b)=>(a+b-1n)/b;
export function money(s){
 const t=String(s).trim().replace(/[\s\u00a0]/g,'').replace(',','.');
 if(!/^\d{1,12}(?:\.\d{1,2})?$/.test(t))throw Error('Введите сумму в рублях, не больше 12 цифр и двух знаков после запятой.');
 const [a,b='']=t.split('.');return BigInt(a)*100n+BigInt(b.padEnd(2,'0'));
}
export const rub=v=>(v<0n?'−':'')+(abs(v)/100n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,'\u00a0')+','+String(abs(v)%100n).padStart(2,'0');
export const rubInt=v=>(v<0n?'−':'')+String(round(abs(v),100n)).replace(/\B(?=(\d{3})+(?!\d))/g,'\u00a0');
function ratio(s,lo,hi,label){
 const t=String(s).trim().replace(',','.').replace('−','-');
 if(!/^-?\d{1,3}(?:\.\d{1,4})?$/.test(t))throw Error('Проверьте '+label+'.');
 const neg=t.startsWith('-'),[a,b='']=t.replace('-','').split('.'),d=10n**BigInt(b.length),n=(BigInt(a)*d+BigInt(b||'0'))*(neg?-1n:1n);
 if(n<BigInt(lo)*d||n>BigInt(hi)*d)throw Error('Проверьте '+label+' (от '+lo+' до '+hi+').');return [n,d];
}
export function months(s){
 const [n,d]=ratio(s,1,40,'срок в годах');if(n*12n%d)throw Error('Срок должен соответствовать целому числу месяцев, от 1 до 40 лет.');
 return Number(n*12n/d);
}
export function monthlyRate(s){const [a,b]=ratio(s,0,100,'годовую ставку');return [a,b*1200n];}
const int=(s,a,b,label)=>{const n=Number(s);if(String(s).trim()===''||!Number.isInteger(n)||n<a||n>b)throw Error('Проверьте '+label+'.');return n;};
const inputMoney=s=>typeof s==='bigint'?s:money(s);
export function annuity(debt,rate,n){
 if(debt===0n)return 0n;if(!Number.isInteger(n)||n<1||n>480)throw Error('Неверное число месяцев.');
 const [a,b]=rate;
 if(!a)return max(1n,round(debt,BigInt(n)));
 const e=BigInt(n),u=(a+b)**e,v=b**e;
 return max(1n,round(debt*a*u,b*(u-v)));
}
export function schedule({debt,rate,n,type='annuity',monthly=0n,extras=[],strategy='term'}){
 if(debt<0n||!Number.isInteger(n)||n<1||n>480||monthly<0n||!['annuity','diff'].includes(type)||!['term','payment'].includes(strategy))throw Error('Проверьте срок и способ погашения.');
 if(!debt)return {rows:[],years:[],interest:0n,total:0n,paidExtra:0n,first:0n,last:0n,regular:0n,months:0};
 const extraMap=new Map();if(extras.length>12)throw Error('Можно указать до 12 разовых платежей.');
 for(const item of extras){const m=int(item.month,1,n,'месяц досрочного платежа'),v=inputMoney(item.amount);if(v<0n)throw Error('Досрочная сумма не может быть отрицательной.');extraMap.set(m,(extraMap.get(m)??0n)+v);}
 const [a,b]=rate;let balance=debt,principal=ceil(debt,BigInt(n)),regular=annuity(debt,rate,n),total=0n,interestSum=0n,paidExtra=0n;
 const rows=[],years=[];
 for(let i=1;i<=n&&balance>0n;i++){
  const interest=round(balance*a,b),start=balance;
  let core=type==='annuity'?max(0n,regular-interest):principal;
  if(i===n)core=balance;else core=min(balance,core);
  const payment=interest+core;
  balance-=core;
  const extra=min(balance,monthly+(extraMap.get(i)??0n));balance-=extra;
  rows.push({month:i,start,payment,core,interest,extra,balance});total+=payment+extra;interestSum+=interest;paidExtra+=extra;
  let y=years[years.length-1];const year=Math.ceil(i/12);
  if(!y||y.year!==year){y={year,payment:0n,core:0n,interest:0n,extra:0n,balance:0n,months:0};years.push(y);}
  y.payment+=payment;y.core+=core;y.interest+=interest;y.extra+=extra;y.balance=balance;y.months++;
  if(extra&&balance&&strategy==='payment'&&i<n){regular=annuity(balance,rate,n-i);principal=ceil(balance,BigInt(n-i));}
 }
 if(balance!==0n)throw Error('Не удалось закрыть долг.');
 return {rows,years,interest:interestSum,total,paidExtra,first:rows[0].payment,last:rows[rows.length-1].payment,regular:type==='annuity'?annuity(debt,rate,n):rows[0].payment,months:rows.length};
}
export function mortgage(o){
 try{
  const price=money(o.price),mat=money(o.mat??'0');if(!price)throw Error('Введите цену жилья больше нуля.');
  let down;
  if(o.downMode==='percent'){const [a,b]=ratio(o.down,0,100,'первый взнос');down=round(price*a,b*100n);}
  else if(o.downMode==='rub')down=money(o.down);else throw Error('Выберите способ расчёта взноса.');
  if(down+mat>price)throw Error('Первый взнос и материнский капитал вместе больше цены жилья.');
  const debt=price-down-mat,n=months(o.years),rate=monthlyRate(o.rate),type=o.type;
  const [share,d]=ratio(o.share??40,1,100,'долю платежа в доходе');
  const s=schedule({debt,rate,n,type});
  const income=ceil(s.first*d*100n,share);
  return {price,down,mat,debt,n,rate,type,income,...s};
 }catch(e){return {error:e.message};}
}
export function early(o,{monthly='0',extras=[],strategy='term'}={}){
 const base=mortgage(o);if(base.error)return base;
 try{
 const s=schedule({debt:base.debt,rate:base.rate,n:base.n,type:base.type,monthly:money(monthly),extras,strategy});
 return {...s,base,save:base.interest-s.interest,monthsSaved:base.months-s.months};
 }catch(e){return {error:e.message};}
}
// Подбор цены жилья из платежа и первого взноса. Максимум – точная граница принятой модели в копейках.
export function affordable(o){
 try{
 const payment=money(o.payment),down=money(o.down),rate=monthlyRate(o.rate),n=months(o.years);
 if(payment===0n)throw Error('Введите посильный платёж больше нуля.');
 let lo=0n,hi=payment*BigInt(n)+1n;
 if(!['annuity','diff'].includes(o.type))throw Error('Выберите вид платежа.');
 const [a,b]=rate;
 const first=p=>o.type==='diff'?ceil(p,BigInt(n))+round(p*a,b):annuity(p,rate,n);
 const fits=p=>{
  if(o.type==='diff')return first(p)<=payment;
  let remaining=p;
  for(let i=0;i<n&&remaining;i++){const interest=round(remaining*a,b);if(interest>=payment)return false;remaining=max(0n,remaining-(payment-interest));}
  return remaining===0n;
 };
 while(lo+1n<hi){const mid=(lo+hi)/2n;if(fits(mid))lo=mid;else hi=mid;}
 return {debt:lo,price:lo+down,down,payment:o.type==='diff'?first(lo):payment};
 }catch(e){return {error:e.message};}
}
export function compareRent(o,opts){
 const base=mortgage(o);if(base.error)return base;
 try{
 const n=int(opts.horizon,1,40,'срок сравнения'),rg=ratio(opts.rentGrowth,-50,100,'изменение аренды'),pg=ratio(opts.priceGrowth,-50,100,'изменение цены жилья');
 let rent=money(opts.rent),price=base.price,ownership=money(opts.ownership),rentTotal=0n,buyTotal=base.down+money(opts.upfront??'0'),balance=base.debt;const rows=[];
 for(let y=1;y<=n;y++){
  rentTotal+=rent*12n;buyTotal+=ownership*12n;
  const group=base.years[y-1];if(group){buyTotal+=group.payment+group.extra;balance=group.balance;}
  price=round(price*(100n*pg[1]+pg[0]),100n*pg[1]);
  const equity=price-balance,netCost=buyTotal-equity;
  rows.push({year:y,rentTotal,buyTotal,price,balance,equity,netCost,difference:rentTotal-netCost});
  rent=round(rent*(100n*rg[1]+rg[0]),100n*rg[1]);
 }
 return {base,rows,last:rows[rows.length-1]};
 }catch(e){return {error:e.message};}
}
// Налоговые параметры основной базы резидента. Ст. 220 НК РФ; источники в ZAMETKI.
export const TAX_LIMITS={purchase:200000000n,interest:300000000n};
export const TAX_BRACKETS=[[240000000n,13n],[500000000n,15n],[2000000000n,18n],[5000000000n,20n],[null,22n]];
function tax(base){
 let left=base,prior=0n,out=0n;
 for(const [limit,rate] of TAX_BRACKETS){const n=limit===null?left:min(left,limit-prior);out+=n*rate;left-=n;if(!left)break;prior=limit;}
 return round(out,10000n)*100n;
}
export function deduction(o){
 try{
 const price=money(o.price),subsidy=money(o.subsidy),paid=money(o.paidInterest),usedPurchase=money(o.usedPurchase),usedThis=money(o.usedPurchaseThis??'0'),usedInterest=money(o.usedInterest),income=money(o.income),paidTax=money(o.paidTax);
 if(subsidy>price)throw Error('Сумма субсидий не может быть больше расходов на покупку.');
 if(usedPurchase>TAX_LIMITS.purchase||usedInterest>TAX_LIMITS.interest)throw Error('Ранее использованная база превышает лимит.');
 if(usedThis>usedPurchase||usedThis>price-subsidy||usedInterest>paid)throw Error('Ранее использованная база больше указанных расходов.');
 const purchaseBase=min(price-subsidy-usedThis,TAX_LIMITS.purchase-usedPurchase),interestBase=min(paid-usedInterest,TAX_LIMITS.interest-usedInterest);
 const purchaseUse=min(purchaseBase,income),interestUse=min(interestBase,income-purchaseUse),fullTax=tax(income);
 if(paidTax>fullTax)throw Error('Указанный НДФЛ больше налога по введённой основной базе. Проверьте доход и налог.');
 const afterPurchase=tax(income-purchaseUse),afterBoth=tax(income-purchaseUse-interestUse);
 const refundPurchase=max(0n,paidTax-afterPurchase),refundInterest=max(0n,paidTax-afterBoth)-refundPurchase;
 return {purchaseBase,interestBase,purchaseUse,interestUse,refundPurchase,refundInterest,refund:refundPurchase+refundInterest,restPurchase:purchaseBase-purchaseUse,restInterest:interestBase-interestUse,fullTax,afterBoth};
 }catch(e){return {error:e.message};}
}
export const EXAMPLE={price:'6000000',downMode:'percent',down:'20',mat:'0',rate:'12',years:'20',type:'annuity',share:'40'};
export const MATCAP_2026={first:72892190n,second:96324317n,add:23432127n};
