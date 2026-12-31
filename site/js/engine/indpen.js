import {DATA,MONTHS} from './indpen-slova.js';
export {DATA,MONTHS};
export const current=DATA.history[DATA.history.length-1];
export const fmt=(cents)=>new Intl.NumberFormat('ru-RU',{minimumFractionDigits:2,maximumFractionDigits:2}).format(cents/100).replace(/[\u202f ]/g,'\u00a0');
export const rub=(n)=>new Intl.NumberFormat('ru-RU',{maximumFractionDigits:0}).format(n).replace(/[\u202f ]/g,'\u00a0');
export const pct=(bps)=>new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2}).format(bps/100);
export function money(s){
 const raw=String(s??'').trim().replace(/[\u00a0\u202f ]/g,'').replace(',','.');
 if(!/^\d{1,9}(?:\.\d{1,2})?$/.test(raw))throw Error('Введите сумму в рублях, не более 999 999 999,99.');
 const [r,k='']=raw.split('.');return Number(r)*100+Number(k.padEnd(2,'0'));
}
export function points(s){
 const raw=String(s??'').trim().replace(',','.');
 if(!/^\d{1,5}(?:\.\d{1,3})?$/.test(raw))throw Error('Введите число баллов, до трёх знаков после запятой.');
 const [r,k='']=raw.split('.');return Number(r)*1000+Number(k.padEnd(3,'0'));
}
export const rounding=(n,d)=>Number((BigInt(n)*2n+BigInt(d))/(2n*BigInt(d)));
export const increase=(c,bps)=>Number((BigInt(c)*BigInt(10000+bps)+5000n)/10000n);
export function planned(){
 const feb=DATA.insurance.feb,apr=DATA.insurance.apr;
 const pointFeb=feb.point??increase(current.point,feb.bps),fixedFeb=feb.fixed??increase(current.fixed,feb.bps);
 return {pointFeb,fixedFeb,pointApr:apr.point??increase(pointFeb,apr.bps),fixedApr:fixedFeb};
}
// Приближённый расчёт по сумме. Для старых работающих индексации вычисляются от полного установленного размера.
export function insurance({paid,full=paid,fixed,working=false,stage='before'}){
 const p=money(paid),f=money(fixed),base=working?money(full):p;
 if(base<p)throw Error('Полный размер не может быть меньше выплачиваемой пенсии.');
 if(f>base)throw Error('Фиксированная выплата больше полного размера пенсии. Проверьте суммы.');
 if(stage==='after'){
  const aprFull=increase(base-f,DATA.insurance.apr.bps)+f;
  return {paid:p,full:base,fixed:f,steps:[{date:DATA.insurance.apr.date,amount:p+aprFull-base,delta:aprFull-base,full:aprFull}],total:p+aprFull-base,gain:aprFull-base};
 }
 if(stage!=='before')throw Error('Выберите исходный период.');
 const febFixed=increase(f,DATA.insurance.feb.bps),febPart=increase(base-f,DATA.insurance.feb.bps);
 const febFull=febFixed+febPart,aprFull=febFixed+increase(febPart,DATA.insurance.apr.bps);
 const feb=p+febFull-base,apr=p+aprFull-base;
 return {paid:p,full:base,fixed:f,steps:[{date:DATA.insurance.feb.date,amount:feb,delta:feb-p,full:febFull},{date:DATA.insurance.apr.date,amount:apr,delta:apr-feb,full:aprFull}],total:apr,gain:apr-p};
}
export function byPoints({count,fixed,paid,working=false,stage='before'}){
 const ipk=points(count),f=money(fixed),pl=planned();
 const roundPoint=cost=>rounding(ipk*cost,1000);
 const oldCost=stage==='after'?pl.pointFeb:current.point;
 const start=roundPoint(oldCost)+f;
 const p=working?money(paid):start;
 if(p>start)throw Error('Выплачиваемая сумма больше расчётной. Проверьте данные выписки.');
 const febFixed=stage==='after'?f:increase(f,DATA.insurance.feb.bps);
 const febFull=roundPoint(pl.pointFeb)+febFixed,aprFull=roundPoint(pl.pointApr)+febFixed;
 const amounts=stage==='after'?[[DATA.insurance.apr.date,aprFull]]:[[DATA.insurance.feb.date,febFull],[DATA.insurance.apr.date,aprFull]];
 let prev=p;
 const steps=amounts.map(([date,full])=>{const amount=p+full-start,delta=amount-prev;prev=amount;return {date,amount,delta,full};});
 return {paid:p,full:start,fixed:f,steps,total:prev,gain:prev-p};
}
export function social(paid){
 const p=money(paid),amount=increase(p,DATA.social.bps);
 return {paid:p,steps:[{date:DATA.social.date,amount,delta:amount-p}],total:amount,gain:amount-p};
}
export function military(paid){
 const p=money(paid);
 const plan=DATA.military.future;if(!plan)return {paid:p,steps:[],total:null,gain:null,coefficient:DATA.military.from2027};
 const a=increase(p,plan.bps);return {paid:p,steps:[{date:plan.date,amount:a,delta:a-p}],total:a,gain:a-p,coefficient:DATA.military.from2027};
}
export function historical(start){
 let c=money(start);
 return DATA.history.map(v=>{const old=c;c=increase(c,v.bps);return {...v,amount:c,delta:c-old};});
}
export function standardFixed(type,group='2',stage='before'){
 const f=stage==='after'?planned().fixedFeb:current.fixed;
 if(type==='age')return f;
 if(type==='invalid')return group==='1'?2*f:group==='3'?rounding(f,2):f;
 if(type==='survivor')return rounding(f,2);
 return 0;
}
export function addOns(stage='before'){
 const f=stage==='after'?planned().fixedFeb:current.fixed;
 const c=DATA.increases;
 const part=bps=>increase(f,bps)-f;
 return {fixed:f,age:part(c.age),dep:rounding(f,c.dependents),depMax:f,rural:part(c.rural),north:part(c.north),nearNorth:part(c.nearNorth),care:stage==='after'?increase(DATA.care2026,DATA.insurance.feb.bps):DATA.care2026};
}
const pad=n=>String(n).padStart(2,'0');
export const dateString=d=>pad(d.getUTCDate())+'.'+pad(d.getUTCMonth()+1)+'.'+d.getUTCFullYear();
export function workingDay(month,day){
 const cal=DATA.calendar;
 if(month===cal.workSaturday[0]&&day===cal.workSaturday[1])return true;
 if(cal.holidayRanges.some(([m,a,b])=>m===month&&day>=a&&day<=b))return false;
 const w=new Date(Date.UTC(cal.year,month-1,day)).getUTCDay();
 return w!==0&&w!==6;
}
export function schedule(day){
 if(!/^\d{1,2}$/.test(String(day).trim())||Number(day)<1||Number(day)>31)throw Error('Укажите число месяца от 1 до 31.');
 day=Number(day);
 return MONTHS.map((month,i)=>{
  const m=i+1,year=DATA.calendar.year,last=new Date(Date.UTC(year,m,0)).getUTCDate();
  if(day>last)return {month,nominal:null,early:null};
  const nominal=dateString(new Date(Date.UTC(year,i,day)));
  let n=day;while(n>0&&!workingDay(m,n))n--;
  let early;
  if(n)early=dateString(new Date(Date.UTC(year,i,n)));
  else if(m===1)early=DATA.calendar.previousYearLastWorking;
  else{let p=new Date(Date.UTC(year,i,0));while(!workingDay(p.getUTCMonth()+1,p.getUTCDate()))p.setUTCDate(p.getUTCDate()-1);early=dateString(p);}
  return {month,nominal,early,changed:early!==nominal};
 });
}
export const table=()=>Array.from({length:17},(_,i)=>{
 const p=10000+i*2500;return [p*100,...insurance({paid:p,fixed:fmt(current.fixed)}).steps.map(s=>s.amount)];
});
