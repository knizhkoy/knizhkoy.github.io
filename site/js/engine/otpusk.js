// Нормативные данные обновляются здесь. Постановления 1466 (2026), 1187 (2027).
const TAX=[[2400000,13],[5000000,15],[20000000,18],[50000000,20],[null,22]];
export const YEARS={
 2025:{tax:TAX,off:['12-31'],on:[],partial:true},
 2026:{tax:TAX,mrot:27093,off:['01-09','03-09','05-11','12-31'],on:[]},
 2027:{tax:TAX,mrot:28935,off:['02-22','05-03','05-10','06-14','11-05','12-31'],on:['02-20']}
};
export const MES=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
const DAY=86400000;
export const iso=d=>new Date(d*DAY).toISOString().split('T')[0];
export const ru=s=>typeof s==='number'?iso(s).split('-').reverse().join('.'):String(s).split('-').reverse().join('.');
export function date(s){if(!/^\d{4}-\d{2}-\d{2}$/.test(s))throw Error('Проверьте дату.');const d=Date.parse(s+'T00:00:00Z')/DAY;if(!Number.isInteger(d)||iso(d)!==s||s<'1900-01-01'||s>'2099-12-31')throw Error('Проверьте дату.');return d;}
const parts=d=>iso(d).split('-').map(Number);
const first=(y,m)=>Date.UTC(y,m-1,1)/DAY;
export const ndays=(y,m)=>first(y,m+1)-first(y,m);
const holidays=new Set(['01-01','01-02','01-03','01-04','01-05','01-06','01-07','01-08','02-23','03-08','05-01','05-09','06-12','11-04']);
export const holiday=d=>holidays.has(iso(d).substring(5));
export function work(d){const [y]=parts(d),conf=YEARS[y],md=iso(d).substring(5),w=new Date(d*DAY).getUTCDay();if(!conf||conf.partial&&md<'12-25')return null;if(conf.on.includes(md))return true;return !holiday(d)&&!conf.off.includes(md)&&w!==0&&w!==6;}
export function calendar(y,m){if(!YEARS[y]||YEARS[y].partial)throw Error('Производственный календарь пока не подтверждён.');return Array.from({length:ndays(y,m)},(_,i)=>{const d=first(y,m)+i;return {day:i+1,date:iso(d),holiday:holiday(d),work:work(d),weekday:(new Date(d*DAY).getUTCDay()+6)%7};});}
const round=(a,b)=>(2n*a+b)/(2n*b),max=(a,b)=>a>b?a:b;
function decimal(v,digits,after,label){const s=String(v).trim().replace(/[ \u00a0\u202f]/g,'').replace(',','.');if(!/^\d+(\.\d+)?$/.test(s))throw Error('Введите '+label+' неотрицательным числом.');const [a,b='']=s.split('.');if(a.length>digits||b.length>after)throw Error('Проверьте разряды: '+label+'.');return [BigInt(a+b),10n**BigInt(b.length)];}
export const money=v=>{const [a,b]=decimal(v,12,2,'сумму');return a*100n/b;};
export const fmt=k=>{const s=(k<0n?-k:k).toString().padStart(3,'0');return (k<0n?'−':'')+s.slice(0,-2).replace(/\B(?=(\d{3})+(?!\d))/g,' ') +','+s.slice(-2);};
function integer(v,min,max,label){const n=Number(v);if(String(v).trim()===''||!Number.isInteger(n)||n<min||n>max)throw Error(label+': от '+min+' до '+max+'.');return n;}
const gcd=(a,b)=>b?gcd(b,a%b):(a<0n?-a:a);
const frac=(a,b)=>{const g=gcd(a,b);return [a/g,b/g];};
const plus=([a,b],[c,d])=>frac(a*d+b*c,b*d);
const mul=([a,b],[c,d])=>frac(a*c,b*d);
const div=([a,b],[c,d])=>frac(a*d,b*c);
// Период – 12 полных календарных месяцев, после приёма – фактический доступный период.
export function period(start,hire=''){
 const s=date(start),[y,m]=parts(s);if(y<2026||y>2027)throw Error('Выберите начало отпуска в 2026 или 2027 году.');
 let a=first(y-1,m),end=first(y,m);
 if(hire){const h=date(hire);if(h>=s)throw Error('Дата приёма должна быть раньше начала отпуска.');a=Math.max(a,h);if(h>=end)end=s;}
 const rows=[];for(let d=a;d<end;){const [yy,mm]=parts(d),e=Math.min(first(yy,mm+1),end),n=ndays(yy,mm);rows.push({key:iso(first(yy,mm)).substring(0,7),year:yy,month:mm,days:n,available:e-d,from:d,to:e-1});d=e;}
 return rows;
}
export function holidayDates(start,n){const s=date(start);n=integer(n,1,365,'Дней отпуска');let d=s,k=0,hols=[];while(k<n){if(holiday(d))hols.push(iso(d));else k++;d++;}
 let next=d;while(work(next)===false)next++;const unknown=work(next)===null;
 let pay=s-4;while(work(pay)===false)pay--;return {last:iso(d-1),next:unknown?null:iso(next),after:iso(d),pay:work(pay)===null?null:iso(pay),hols,days:n,start:iso(s)};
}
export function taxTotal(k,y){const rates=YEARS[y]?.tax;if(!rates)throw Error('Ставки НДФЛ на этот год не подтверждены.');let x=0n,low=0n;for(const [limit,r] of rates){const hi=limit===null?k:BigInt(limit)*100n;if(k>low)x+=(k<hi?k:hi)-low>0n?((k<hi?k:hi)-low)*BigInt(r):0n;if(k<=hi)break;low=hi;}return round(x,10000n)*100n;}
export function taxFor(gross,base,y){return taxTotal(gross+base,y)-taxTotal(base,y);}
export function calc({start,hire='',days,rows,annual='0',raise=null,base='0',fullMinimum=false,payYear=null}){
 const p=period(start,hire),v=holidayDates(start,days);if(rows.length!==p.length)throw Error('Заполните месяцы расчётного периода.');
 let earned=[0n,1n],norm=[0n,1n];const add=money(annual),detail=[];
 let index=null;if(raise){const old=money(raise.old),now=money(raise.now);if(!old||now<old||!/^\d{4}-(0[1-9]|1[0-2])$/.test(raise.month)||raise.month>start.substring(0,7))throw Error('Проверьте месяц повышения и старый и новый оклады.');index=[now,old];}
 for(let i=0;i<p.length;i++){const a=p[i],row=rows[i],ex=integer(row.excluded,0,a.available,'Исключаемые дни');const kept=a.available-ex,amount=money(row.salary),bonus=money(row.bonus||'0');if(!kept&&(amount||bonus))throw Error('В полностью исключённом месяце укажите нулевой заработок.');const n=frac(293n*BigInt(kept),10n*BigInt(a.days));let s=[amount,1n];if(index&&a.key<raise.month)s=mul(s,index);s=plus(s,[bonus,1n]);earned=plus(earned,s);norm=plus(norm,n);detail.push({...a,excluded:ex,kept,norm:round(n[0]*100n,n[1]),salary:amount,bonus,indexed:round(s[0],s[1])});}
 if(!norm[0])throw Error('Нет дней для расчёта. Если заработка не было, бухгалтерия определит другой расчётный период.');
 earned=plus(earned,[add,1n]);let avg=div(earned,norm),floor=false;const year=Number(start.substring(0,4));if(fullMinimum){const mrot=YEARS[year].mrot,minimum=frac(BigInt(mrot)*1000n,293n);if(avg[0]*minimum[1]<minimum[0]*avg[1]){avg=minimum;floor=true;}}
 const gross=round(avg[0]*BigInt(v.days),avg[1]),taxYear=payYear===null?Number((v.pay||v.start).substring(0,4)):Number(payYear),tax=taxFor(gross,money(base),taxYear);if(tax>gross)throw Error('Очень малая сумма: уточните удержание у бухгалтерии.');
 return {...v,detail,earned:round(earned[0],earned[1]),norm:round(norm[0]*100n,norm[1]),avg:round(avg[0],avg[1]),gross,tax,net:gross-tax,taxYear,floor,annual:add};
}
function shift(d,m){const [y,mo,day]=parts(d),base=first(y,mo+m),[yy,mm]=parts(base);return base+Math.min(day,ndays(yy,mm))-1;}
export function accrual({hire,asof,used='0',annual=28,excluded=0,avg='0'}){
 const a=date(hire),b=date(asof)+1,ex=integer(excluded,0,36500,'Дни вне отпускного стажа');if(b<=a||b-a<ex)throw Error('Проверьте период работы и исключённые дни.');const e=b-ex;let m=0;while(shift(a,m+1)<=e)m++;const rest=e-shift(a,m);if(rest>=15)m++;const entitlement=integer(annual,1,365,'Дней отпуска за рабочий год'),[u,v]=decimal(used,5,4,'использованные дни'),[av,ad]=decimal(avg,12,2,'средний дневной заработок');
 const earned=frac(BigInt(m*entitlement),12n),full=Math.floor(m/12)*12+(m%12===11?12:m%12),comp=frac(BigInt(full*entitlement),12n),balance=frac(earned[0]*v-u*earned[1],earned[1]*v),remain=frac(comp[0]*v-u*comp[1],comp[1]*v);
 const signed=([n,d])=>n<0n?-round(-n*100n,d):round(n*100n,d);
 return {months:m,rest,earned:signed(earned),balance:signed(balance),compDays:max(0n,signed(remain)),compensation:remain[0]>0n?round(remain[0]*av*100n,remain[1]*ad):0n};
}
export function comparison(y,salary,days=7){const s=money(salary);days=integer(days,1,14,'Дней отпуска');return MES.map((_,i)=>{const c=calendar(y,i+1),working=c.filter(d=>d.work).length,start=c.find(d=>d.work).date,v=holidayDates(start,days),miss=c.filter(d=>d.work&&d.date>=start&&d.date<=v.last).length,ot=round(s*10n*BigInt(days),293n),w=round(s*BigInt(working-miss),BigInt(working));return {m:i+1,working,miss,start,leave:ot,salary:w,total:w+ot};});}
