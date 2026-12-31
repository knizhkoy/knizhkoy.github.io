// Все суммы в копейках BigInt. Ставки – целые проценты.
export const rub=n=>BigInt(n)*100n;
const scales=[[rub(2400000),13n],[rub(5000000),15n],[rub(20000000),18n],[rub(50000000),20n],[null,22n]];
const common={main:scales,childLimit:rub(450000),child:[rub(1400),rub(2800),rub(6000)],disabled:rub(12000),social:rub(150000),childStudy:rub(110000),buy:rub(2000000),interest:rub(3000000),flatSale:rub(1000000),carSale:rub(250000),flatTerm:5,shortTerm:3,carTerm:3,kadastr:70n};
export const GODY=Object.freeze({2026:{...common,sale:[[rub(2400000),13n],[null,15n]],merged:false},2027:{...common,sale:scales,merged:true}});
export const MESYACY=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
export const min=(a,b)=>a<b?a:b,max=(a,b)=>a>b?a:b;
export function dengi(input){
 const s=String(input).trim().replace(/\s/g,'').replace(',','.');
 if(!/^\d{1,12}(?:\.\d{1,2})?$/.test(s))throw Error('Введите сумму от 0 до 999 999 999 999,99 руб. без лишних знаков.');
 const [a,b='']=s.split('.');return BigInt(a)*100n+BigInt(b.padEnd(2,'0'));
}
export function fmt(x){
 const sign=x<0n?'−':'';if(x<0n)x=-x;
 return sign+(x/100n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,' ')+(x%100n?','+(x%100n).toString().padStart(2,'0'):'')+' руб.';
}
export function nalog(base,year=2026,kind='main'){
 if(base<0n)base=0n;
 const s=GODY[year]?.[kind];if(!Array.isArray(s))throw Error('Проверьте год и вид дохода.');
 let last=0n,raw=0n,parts=[];
 for(const [end,rate] of s){const sum=max(0n,(end===null?base:min(base,end))-last);if(sum){parts.push({sum,rate});raw+=sum*rate;}if(end===null||base<=end)break;last=end;}
 // raw / 100 = налог в копейках; /100 ещё раз = рубли. Полрубля округляется вверх.
 return {tax:(raw+5000n)/10000n*100n,parts,rate:parts.length?parts[parts.length-1].rate:13n};
}
export const netto=(gross,previous=0n,year=2026)=>gross-(nalog(previous+gross,year).tax-nalog(previous,year).tax);
// Ищем сумму с тем же остатком копеек, поскольку НДФЛ всегда целые рубли.
// На этих кандидатах функция монотонна; округление может дать два соседних решения.
export function brutto(net,previous=0n,year=2026){
 if(net<0n||previous<0n)throw Error('Сумма не может быть отрицательной.');
 let lo=0n,hi=net/100n*2n+2n;const rest=net%100n;
 while(lo<hi){const mid=(lo+hi)/2n;if(netto(mid*100n+rest,previous,year)>=net)hi=mid;else lo=mid+1n;}
 const gross=lo*100n+rest;if(netto(gross,previous,year)!==net)throw Error('Не удалось подобрать начисление.');
 return {gross,ambiguous:netto(gross+100n,previous,year)===net};
}
export function zarplata(amount,mode='gross',year=2026){
 let grossTotal=0n,paid=0n;const rows=[];
 for(let i=0;i<12;i++){const inv=mode==='net'?brutto(amount,grossTotal,year):{gross:amount,ambiguous:false};
  const old=grossTotal;grossTotal+=inv.gross;const now=nalog(grossTotal,year);const tax=now.tax-paid;paid=now.tax;
  const prevRate=nalog(old,year).rate;
  const reached=now.parts.filter(p=>p.rate>prevRate).map(p=>p.rate.toString()+' %');
  rows.push({month:MESYACY[i],gross:inv.gross,tax,net:inv.gross-tax,total:grossTotal,rate:now.rate,reached,ambiguous:inv.ambiguous});
 }
 return {rows,gross:grossTotal,tax:paid,net:grossTotal-paid};
}
export function deti(amount,orders,disabledOrders=[],double=false,year=2026){
 const g=GODY[year];let monthly=0n;
 for(const i of orders){if(!Number.isInteger(i)||i<1)throw Error('Неверный порядок детей.');monthly+=g.child[Math.min(i,3)-1]+(disabledOrders.includes(i)?g.disabled:0n);}
 if(double)monthly*=2n;
 let cum=0n,ded=0n,last=0n,ended=null,savings=0n;const rows=[];
 for(let i=0;i<12;i++){
  cum+=amount;
  if(cum<=g.childLimit)ded+=monthly;else if(ended===null)ended=MESYACY[i];
  const tax=nalog(max(0n,cum-ded),year).tax;
  const noDed=nalog(cum,year).tax; savings=noDed-tax;
  rows.push({month:MESYACY[i],gross:cum,ded:min(cum,ded),tax:tax-last,savings,eligible:cum<=g.childLimit});last=tax;
 }
 return {monthly,ended,rows,ded:min(cum,ded),savings};
}
export function vozvrat({year=2026,base,paid,buy=0n,interest=0n,buyUsed=0n,interestUsed=0n,medical=0n,study=0n,sport=0n,otherSocial=0n,expensive=0n,childStudy=0n,childCount=1,otherChildUsed=0n}){
 const g=GODY[year];
 const housing=min(buy,max(0n,g.buy-buyUsed)),mortgage=min(interest,max(0n,g.interest-interestUsed));
 const social=min(medical+study+sport,max(0n,g.social-otherSocial));
 const child=min(childStudy,max(0n,g.childStudy*BigInt(childCount)-otherChildUsed));
 const available=housing+mortgage+social+expensive+child,applied=min(base,available);
 const before=nalog(base,year).tax,after=nalog(base-applied,year).tax;
 // Возврат — фактически удержано минус итоговая обязанность, не больше снижения налога.
 const refund=max(0n,min(before-after,paid-after));
 return {housing,mortgage,social,child,available,applied,before,after,refund};
}
export function prodazha({year=2026,type='flat',price,term,minimum,exempt=false,kadastr=0n,coef=70n,expenses=0n,used=0n,additional=0n}){
 const g=GODY[year],limit=type==='flat'?g.flatSale:g.carSale;
 if(term>=minimum||exempt)return {income:price,ded:0n,base:0n,tax:0n,free:true};
 const income=type==='flat'?max(price,(kadastr*coef+50n)/100n):price;
 const deduction=min(income,max(expenses,max(0n,limit-used)));
 const base=income-deduction;
 return {income,ded:deduction,base,tax:nalog(base+additional,year,'sale').tax-nalog(additional,year,'sale').tax,free:false};
}
export function arenda({year=2026,income,additional=0n}){return nalog(income+additional,year).tax-nalog(additional,year).tax;}
