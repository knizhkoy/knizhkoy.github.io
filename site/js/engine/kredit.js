// Все суммы и округления в целых копейках. Месячная ставка – точная дробь.
const round=(a,b)=>(2n*a+b)/(2n*b);
const min=(a,b)=>a<b?a:b,max=(a,b)=>a>b?a:b;
function decimal(v,maxDigits,after,label){const s=String(v).trim().replace(/[ \u00a0\u202f]/g,'').replace(',','.');if(!/^\d+(\.\d+)?$/.test(s))throw Error('Введите '+label+' неотрицательным числом.');const [a,b='']=s.split('.');if(a.length>maxDigits||b.length>after)throw Error('Проверьте разряды: '+label+'.');return [BigInt(a+b),10n**BigInt(b.length)];}
export const money=v=>{const [a,b]=decimal(v,12,2,'сумму');return a*100n/b;};
export const fmt=k=>{const neg=k<0n,s=(neg?-k:k).toString().padStart(3,'0');return (neg?'−':'')+s.slice(0,-2).replace(/\B(?=(\d{3})+(?!\d))/g,' ') +','+s.slice(-2);};
export function months(n,unit='m'){const [a,b]=decimal(n,3,2,'срок');const p=a*(unit==='y'?12n:1n);if(!['m','y'].includes(unit)||p%b||p/b<1n||p/b>360n)throw Error('Срок должен составлять от 1 до 360 целых месяцев.');return Number(p/b);}
function rate(v){const [a,b]=decimal(v,3,4,'годовую ставку');if(a>300n*b)throw Error('Ставка – от 0 до 300 % годовых.');return [a,1200n*b];}
export function loan(price,down,unit='rub'){const p=money(price);let d;if(unit==='pct'){const [a,b]=decimal(down,3,4,'первый взнос');if(a>100n*b)throw Error('Первый взнос не больше 100 %.');d=round(p*a,100n*b);}else if(unit==='rub')d=money(down);else throw Error('Выберите единицу первого взноса.');if(d>=p)throw Error('Сумма кредита должна быть больше нуля.');return {principal:p-d,down:d};}
export function annuity(P,n,r){if(!r[0])return max(1n,round(P,BigInt(n)));const [a,b]=r,A=(a+b)**BigInt(n),B=b**BigInt(n);return max(1n,round(P*a*A,b*(A-B)));}
const date=s=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(s))throw Error('Выберите дату первого платежа.');const [y,m,d]=s.split('-').map(Number),x=new Date(Date.UTC(y,m-1,d));if(y<1900||y>2100||x.getUTCFullYear()!==y||x.getUTCMonth()!==m-1||x.getUTCDate()!==d)throw Error('Проверьте дату первого платежа.');return [y,m,d];};
export function paymentDate(first,i){const [y,m,d]=date(first),x=new Date(Date.UTC(y,m-1+i,1)),last=new Date(Date.UTC(x.getUTCFullYear(),x.getUTCMonth()+1,0)).getUTCDate();return [x.getUTCFullYear(),String(x.getUTCMonth()+1).padStart(2,'0'),String(Math.min(d,last)).padStart(2,'0')].join('-');}
export function schedule({principal,term,annual,kind='ann',first='2027-01-15',extras=[],strategy='term'}){
 const P=typeof principal==='bigint'?principal:money(principal),n=months(term),r=rate(annual);
 if(P<=0n||P>99999999999999n)throw Error('Сумма кредита должна быть больше нуля и не более 999 999 999 999,99 руб.');
 if(!['ann','diff'].includes(kind)||!['term','payment'].includes(strategy))throw Error('Выберите вид платежа и досрочного погашения.');
 date(first);if(extras.length>10)throw Error('Не больше 10 досрочных внесений.');
 const more=extras.map((e,i)=>{const m=Number(e.month);if(!Number.isInteger(m)||m<1||m>n)throw Error('Внесение '+(i+1)+': месяц от 1 до срока кредита.');const amount=money(e.amount);if(!amount)throw Error('Введите сумму досрочного взноса больше нуля.');if(!['once','monthly'].includes(e.repeat))throw Error('Выберите периодичность.');return {m,amount,repeat:e.repeat};});
 let bal=P,reg=kind==='ann'?annuity(P,n,r):max(1n,round(P,BigInt(n))),total=0n,interest=0n;const rows=[];
 for(let m=1;m<=n&&bal>0n;m++){
  const tax=round(bal*r[0],r[1]),pr=m===n?bal:kind==='ann'?min(bal,max(0n,reg-tax)):min(bal,reg);
  const regular=pr+tax;bal-=pr;
  const extra=min(bal,more.reduce((s,e)=>s+(e.m===m||(e.repeat==='monthly'&&e.m<=m)?e.amount:0n),0n));bal-=extra;
  const pay=regular+extra;total+=pay;interest+=tax;
  rows.push({m,date:paymentDate(first,m-1),regular,extra,pay,interest:tax,principal:pr+extra,balance:bal});
  if(extra&&bal&&strategy==='payment'&&m<n)reg=kind==='ann'?annuity(bal,n-m,r):max(1n,round(bal,BigInt(n-m)));
 }
 return {principal:P,rows,total,interest,first:rows[0].regular,last:rows.at(-1).regular,months:rows.length,share:total?round(interest*10000n,total):0n};
}
export function calc(options){const base=schedule({...options,extras:[]}),actual=options.extras?.length?schedule(options):base;return {...actual,base,saved:base.interest-actual.interest,shorter:base.months-actual.months};}
export function sumByPayment(payment,term,annual){const pay=money(payment),n=months(term),[a,b]=rate(annual);if(!pay)throw Error('Введите платёж больше нуля.');if(!a)return pay*BigInt(n);const A=(a+b)**BigInt(n),B=b**BigInt(n);return pay*b*(A-B)/(a*A);}
export function rateByPayment(principal,payment,term){const P=money(principal),pay=money(payment),n=months(term);if(!P||!pay)throw Error('Введите сумму и платёж больше нуля.');const value=i=>annuity(P,n,[BigInt(i),12000000n]);if(pay<value(0)||pay>value(3000000))throw Error('Для такого платежа ставка вне диапазона 0–300 %.');let l=0,h=3000000;while(l<h){const m=Math.floor((l+h)/2);if(value(m)<pay)l=m+1;else h=m;}return l/10000;}
export function byYear(rows){const out=[];for(const r of rows){const k=Math.floor((r.m-1)/12);if(!out[k])out[k]={year:k+1,principal:0n,interest:0n};out[k].principal+=r.principal;out[k].interest+=r.interest;}return out;}
export function tsv(r){return ['Месяц\tДата\tОбычный платёж\tДосрочно\tВсего\tОсновной долг\tПроценты\tОстаток',...r.rows.map(x=>[x.m,x.date,...[x.regular,x.extra,x.pay,x.principal,x.interest,x.balance].map(y=>fmt(y).replace(/ /g,''))].join('\t'))].join('\n');}
