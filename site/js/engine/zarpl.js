import {TAX,REGION_TAX,CHILD,YEARS,CONTRIBUTION,WORK,KEY_RATE,RATE_END} from './zarpl-dannye.js';
export const MONTHS=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
const min=(a,b)=>a<b?a:b, max=(a,b)=>a>b?a:b;
const rub=n=>BigInt(n)*100n;
const round=(n,d)=>(n+d/2n)/d;
const err=t=>{throw new Error(t)};
export function money(s, label='Сумма'){
 const a=String(s).replace(/[ \u00a0\u202f]/g,'').replace(',','.');
 if(!/^\d{1,10}(?:\.\d{1,2})?$/.test(a))err(label+': введите неотрицательную сумму (до двух знаков после запятой).');
 const [n,f='']=a.split('.');return BigInt(n)*100n+BigInt((f+'00').slice(0,2));
}
export function integer(s,label,limit=100){
 if(!/^\d+$/.test(String(s)) || Number(s)>limit)err(label+': введите целое число от 0 до '+limit+'.');
 return Number(s);
}
export const fmt=n=>{
 const neg=n<0n;if(neg)n=-n;const r=(n/100n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,'\u00a0');
 return (neg?'−':'')+r+(n%100n?','+(n%100n).toString().padStart(2,'0'):'');
};
const pct=(s)=>money(s,'Процент');
const ratio=s=>{const n=money(s,'Коэффициент');if(n<100n||n>1000n)err('Районный коэффициент должен быть от 1 до 10.');return n;};
function yearData(y){const d=YEARS[y];if(!d)err('Выберите 2026 или 2027 год.');return d;}
export function tax(base,scale=TAX){
 base=max(0n,base);let prev=0n, sum=0n;
 for(const [upper,p] of scale){
  const end=upper===null?base:min(base,rub(upper));
  if(end>prev)sum+=(end-prev)*BigInt(p);
  if(end>=base)break;
  prev=end;
 }
 // Полные рубли, один итог на отдельную налоговую базу.
 return round(sum,1000000n)*100n;
}
function taxDetail(base,scale=TAX){
 const i=scale.findIndex(([end])=>end===null||base<=rub(end));
 return scale[i][1]/100;
}
export function deduction({first=true,second=false,next=0,disabled=0,double=false}={}){
 const v=integer(next,'Число детей с третьего',100),d=integer(disabled,'Число детей с инвалидностью',100);
 return rub((Number(!!first)*CHILD.first+Number(!!second)*CHILD.second+v*CHILD.next+d*CHILD.disabled)*(double?2:1));
}
export function contribution(gross,y){
 const limit=rub(yearData(y).contributionLimit);
 return round(min(gross,limit)*BigInt(CONTRIBUTION[0])+max(0n,gross-limit)*BigInt(CONTRIBUTION[1]),10000n);
}
const district=(base,k)=>round(base*(k-100n),100n);
export function payroll({base,year=2026,start=1,coef='1',children=0n}){
 yearData(year);start=integer(start,'Месяц',12);if(!start)err('Выберите месяц.');
 if(typeof base!=='bigint'||base<0n||typeof children!=='bigint'||children<0n)err('Проверьте сумму оклада и вычет.');
 const k=ratio(coef), region=district(base,k),gross=base+region;
 let Ybase=0n,Yregion=0n,D=0n,prev=0n,rows=[],previousRate=0,previousR=0;
 for(let month=1;month<=12;month++){
  const active=month>=start, b=active?base:0n,r=active?region:0n;
  Ybase+=b;Yregion+=r;
  const dec=active&&Ybase<=rub(CHILD.limit)?children:0n;D+=dec;
  const taxable=max(0n,Ybase-D), totalTax=tax(taxable)+tax(Yregion,REGION_TAX), current=totalTax-prev;
  const rate=active?taxDetail(taxable):0,regRate=r?taxDetail(Yregion,REGION_TAX):0;
  rows.push({month,active,base:b,region:r,gross:b+r,deduction:dec,tax:current,net:b+r-current,
   accrued:Ybase+Yregion,cumulativeTax:totalTax,cumulativeNet:Ybase+Yregion-totalTax,
   rate,regRate,change:active&&previousRate!==0&&rate>previousRate,
   regionChange:active&&previousR!==0&&regRate>previousR});
  prev=totalTax;previousRate=rate;previousR=regRate;
 }
 const total=Ybase+Yregion,ins=contribution(total,year);
 return {base,region,gross,first:rows[start-1],rows,total,tax:prev,net:total-prev,contributions:ins,cost:total+ins};
}
export function inverse({net,year=2026,start=1,coef='1',children=0n}){
 if(typeof net!=='bigint'||net<0n)err('Проверьте сумму на руки.');
 const k=ratio(coef), limit=rub(CHILD.limit), high=net*2n+100000n;
 // Точная оценка без округления НДФЛ; монотонна внутри каждого участка
 // детского вычета. Проверяем ближайшие копейки и оба края обрыва вычета.
 function ideal(b,child){
  const rg=district(b,k), u=max(0n,b-child);
  function unrounded(base,scale){let n=0n,prev=0n;for(const [edge,p] of scale){const end=edge===null?base:min(base,rub(edge));if(end>prev)n+=(end-prev)*BigInt(p);if(end>=base)break;prev=end;}return n;}
  return (b+rg)*10000n-unrounded(u,TAX)-unrounded(rg,REGION_TAX);
 }
 let best=null, exact=0;
 for(const [L,H,d] of [[0n,min(limit,high),children],[limit+1n,high,0n]]){
  if(L>H)continue;
  let lo=L,hi=H;
  while(lo<hi){const m=(lo+hi)/2n;if(ideal(m,d)<net*10000n)lo=m+1n;else hi=m;}
  const from=max(L,lo-150n),to=min(H,lo+150n);
  for(let b=from;b<=to;b++){
   const rg=district(b,k),value=b+rg-tax(max(0n,b-d))-tax(rg,REGION_TAX);
   const diff=value>=net?value-net:net-value;
   if(diff===0n)exact++;
   if(!best||diff<best.diff||(diff===best.diff&&b<best.base))best={base:b,diff};
  }
 }
 const out=payroll({base:best.base,year,start,coef,children});
 return {...out,requested:net,exact:best.diff===0n,alternatives:exact};
}
const MS=86400000;
export function date(s){
 const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s));
 if(!m)err('Укажите дату.');
 const y=+m[1],month=+m[2],day=+m[3];const t=Date.UTC(y,month-1,day);
 const d=new Date(t);
 if(y<1900||y>2199||d.getUTCFullYear()!==y||d.getUTCMonth()+1!==month||d.getUTCDate()!==day)err('Неверная дата.');
 return t;
}
const iso=t=>new Date(t).toISOString().slice(0,10);
export const dateFmt=s=>String(s).split('-').reverse().join('.');
export const dim=(y,m)=>new Date(Date.UTC(y,m,0)).getUTCDate();
export function workDay(s){
 const t=date(s),d=new Date(t),y=d.getUTCFullYear(),m=d.getUTCMonth()+1,n=d.getUTCDate(),v=yearData(y),key=iso(t).slice(5);
 if(v.work.includes(key))return v.short.includes(key)?7:8;
 if(d.getUTCDay()===0||d.getUTCDay()===6||m===1&&n<=8||
 ['02-23','03-08','05-01','05-09','06-12','11-04'].includes(key)||v.off.includes(key))return 0;
 return v.short.includes(key)?7:8;
}
export function calendar(y,m){
 yearData(y);if(m<1||m>12)err('Выберите месяц.');
 let days=0,hours=0;
 const dayList=Array.from({length:dim(y,m)},(_,i)=>{const s=iso(Date.UTC(y,m-1,i+1)),h=workDay(s);days+=Number(h>0);hours+=h;return {date:s,h};});
 return {days,hours,dayList};
}
export function partial({salary,from,to}){
 const a=date(from),b=date(to),y=+from.slice(0,4),m=+from.slice(5,7);
 if(b<a||from.slice(0,7)!==to.slice(0,7))err('Выберите даты в пределах одного месяца, по порядку.');
 if(typeof salary!=='bigint'||salary<0n)err('Проверьте оклад.');
 const cal=calendar(y,m),selected=cal.dayList.filter(d=>date(d.date)>=a&&date(d.date)<=b&&d.h);
 const half=selected.filter(d=>+d.date.slice(8)<=WORK.halfMonth).length;
 const amount=round(salary*BigInt(selected.length),BigInt(cal.days));
 const advance=round(salary*BigInt(half),BigInt(cal.days));
 return {...cal,worked:selected.length,half,amount,advance,second:amount-advance,rounded:salary*BigInt(selected.length)%BigInt(cal.days)!==0n};
}
export function extras({day,rate,nightRate=rate,overtime='0',prior='0',night='0',weekIn='0',weekOut='0'}){
 const d=date(day);if(typeof rate!=='bigint'||typeof nightRate!=='bigint'||rate<0n||nightRate<0n)err('Проверьте часовую оплату.');
 // Часы в сотых долях часа; первые два часа именно этой смены.
 const ot=pct(overtime), before=pct(prior), n=pct(night), wi=pct(weekIn),wo=pct(weekOut);
 if(ot>2400n||n>2400n||wi>2400n||wo>2400n)err('Укажите часы одной смены (не более 24).');
 const allowance=d>=date(WORK.change)?max(0n,BigInt(WORK.annualOvertime)*100n-before):ot;
 const first=min(min(ot,200n),allowance),second=ot-first;
 const overNum=rate*(first*BigInt(WORK.first)+second*BigInt(WORK.other)); const over=round(overNum,10000n);
 const nNum=nightRate*n*BigInt(WORK.night);const nPay=round(nNum,10000n);
 const hNum=rate*(wi*BigInt(WORK.holidayWithin)+wo*BigInt(WORK.holidayBeyond));const holiday=round(hNum,10000n);
 return {first,second,over,night:nPay,holiday,total:over+nPay+holiday,rounded:[overNum,nNum,hNum].some(n=>n%10000n!==0n)};
}
export function delay({amount,due,paid,future=[]}){
 const a=date(due),b=date(paid);
 if(a<date('2026-01-01')-MS||b<a||b-a>MS*1500)err('Выберите срок выплаты с 31.12.2025 и дату расчёта не раньше срока (до 1500 дней).');
 if(typeof amount!=='bigint'||amount<0n)err('Проверьте сумму задолженности.');
 const knownEnd=date(RATE_END), manual=future.map(([s,p])=>{const t=date(s),v=pct(p);if(t<=knownEnd||v>10000n)err('Укажите ставку после 31.12.2026, от 0 до 100 %.');return [t,v];}).sort((x,y)=>x[0]-y[0]);
 if(new Set(manual.map(x=>x[0])).size!==manual.length)err('Не повторяйте даты ставок.');
 const rates=KEY_RATE.map(([s,p])=>[date(s),BigInt(p)]).concat(manual);
 let parts=[],sum=0n;
 for(let t=a+MS;t<=b;t+=MS){
  if(t>knownEnd&&!manual.some(([f])=>f<=t))err('Ставки на будущие даты не подтверждены. Введите ставку Банка России вручную.');
  let r=0n;for(const [f,p] of rates){if(f>t)break;r=p;}
  let last=parts[parts.length-1];
  if(!last||last.rate!==r){last={from:iso(t),to:iso(t),days:0,rate:r};parts.push(last);}
  last.to=iso(t);last.days++;sum+=amount*r;
 }
 const denominator=BigInt(WORK.delayDenom)*10000n;
 return {days:(b-a)/MS,parts,compensation:round(sum,denominator),rounded:sum%denominator!==0n,assumption:b>knownEnd};
}
