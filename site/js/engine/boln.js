// Федеральные суммы и лимиты; ссылки и даты вступления в силу в ZAMETKI.txt.
export const YEARS=Object.freeze({
 2023:{base:191700000n},2024:{base:222500000n},2025:{base:275900000n},
 2026:{base:297900000n,mrot:2709300n,child:{under7:60,list:90,under15:45,disabled:120}},2027:{base:331100000n,mrot:2893500n,child:{under7:90,list:null,under15:75,disabled:150}}
});
export const BRACKETS=Object.freeze([[240000000n,13n],[500000000n,15n],[2000000000n,18n],[5000000000n,20n],[null,22n]]);
export const STAZH=[['short','Менее 6 месяцев'],['low','От 6 месяцев до 5 лет'],['mid','От 5 до 8 лет'],['high','8 лет и более']];
export const PERCENT={short:60,low:60,mid:80,high:100};
export const SPECIAL=[['usual','Обычный случай'],['list','Особый перечень, ребёнок до 7 лет'],['disabled','Ребёнок с инвалидностью'],['hiv','ВИЧ, совместное пребывание в стационаре'],['unlimited','Поствакцинальное осложнение или онкология']];
const min=(a,b)=>a<b?a:b,max=(a,b)=>a>b?a:b;
const U=86400000;
const round=(a,b)=>(2n*a+b)/(2n*b); // до ближайшей копейки или рубля, неотрицательные
export function money(value){
 const s=String(value).trim().replace(/[\s\u00a0]/g,'').replace(',','.');
 if(!/^\d{1,12}(?:\.\d{1,2})?$/.test(s))throw Error('Введите неотрицательную сумму в рублях (до двух знаков после запятой).');
 const [a,b='']=s.split('.');return BigInt(a)*100n+BigInt(b.padEnd(2,'0'));
}
export const rub=v=>{const n=v/100n,k=v%100n;return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g,' ')+','+String(k).padStart(2,'0');};
const decimalRatio=(v,lo,hi,label)=>{
 const s=String(v).trim().replace(',','.');if(!/^\d{1,3}(?:\.\d{1,4})?$/.test(s))throw Error('Проверьте '+label+'.');
 const [a,b='']=s.split('.'),d=10n**BigInt(b.length),n=BigInt(a)*d+BigInt(b||'0');if(n<BigInt(lo)*d||n>BigInt(hi)*d||n===0n)throw Error('Проверьте '+label+'.');return [n,d];
};
export function date(s){
 const m=/^(\d{2})\.(\d{2})\.(\d{4})$/.exec(String(s).trim());if(!m)throw Error('Введите дату в виде ДД.ММ.ГГГГ.');
 const [d,mo,y]=m.slice(1).map(Number),t=Date.UTC(y,mo-1,d),x=new Date(t);
 if(y<1900||y>2100||x.getUTCDate()!==d||x.getUTCMonth()!==mo-1||x.getUTCFullYear()!==y)throw Error('Такой даты нет или год вне диапазона 1900–2100.');
 return t;
}
export function dateText(t){const d=new Date(t);return String(d.getUTCDate()).padStart(2,'0')+'.'+String(d.getUTCMonth()+1).padStart(2,'0')+'.'+d.getUTCFullYear();}
export function yearRules(year){
 const a=YEARS[year-2],b=YEARS[year-1],c=YEARS[year];if(!c?.mrot||!a?.base||!b?.base)throw Error('Выберите 2026 или 2027 год.');
 return {mrot:c.mrot,base1:a.base,base2:b.base,minAvg:round(c.mrot*24n,730n),maxAvg:round(a.base+b.base,730n)};
}
export function childRules({age,kind='out',special='usual',stazh='high',year=2026,listLimit}){
 const limits=YEARS[year]?.child;if(!limits)throw Error('Для этого года лимиты ухода не подтверждены.');
 if(String(age).trim()==='')throw Error('Укажите возраст ребёнка.');age=Number(age);if(!Number.isInteger(age)||age<0||age>17)throw Error('Укажите возраст ребёнка от 0 до 17 полных лет.');
 if(!['in','out'].includes(kind)||!SPECIAL.some(x=>x[0]===special)||!(stazh in PERCENT))throw Error('Проверьте условия ухода и стаж.');
 let annual,perCase,eligible=true;
 if(special==='disabled'){annual=limits.disabled;perCase=Infinity;}
 else if(special==='unlimited'){annual=perCase=Infinity;}
 else if(special==='hiv'){if(kind!=='in')throw Error('Без ограничения дней при ВИЧ — только совместное пребывание в стационаре. Для амбулаторного ухода уточните категорию ЭЛН.');annual=perCase=Infinity;}
 else if(age<7){annual=special==='list'?(limits.list??int(listLimit,1,366,'официальный лимит по специальному перечню на 2027 год')):limits.under7;perCase=Infinity;}
 else if(age<15){if(special==='list')throw Error('Особый перечень 90 дней относится к детям до 7 лет.');annual=limits.under15;perCase=15;}
 else{if(special==='list')throw Error('Особый перечень 90 дней относится к детям до 7 лет.');annual=30;perCase=7;eligible=kind==='out';}
 const first=age<8?100:PERCENT[stazh],after=age<8?100:kind==='out'?50:first;
 return {annual,perCase,eligible,first,after};
}
const int=(x,lo,hi,label)=>{if(String(x).trim()===''||!Number.isInteger(Number(x))||Number(x)<lo||Number(x)>hi)throw Error('Проверьте '+label+'.');return Number(x);};
// НДФЛ с основной налоговой базы налогового резидента; округление общей суммы до рублей по каждому агенту.
function taxTotal(base){
 let left=base,prev=0n,scaled=0n;
 for(const [limit,rate] of BRACKETS){const take=limit===null?left:min(left,limit-prev);scaled+=take*rate;left-=take;if(!left)break;prev=limit;}
 return round(scaled,10000n)*100n;
}
export function taxAdded(prior,amount){return taxTotal(prior+amount)-taxTotal(prior);}
export function calculate(o){
 try{
 const start=date(o.start),end=date(o.end),year=int(o.year,2026,2027,'год начала болезни');
 if(new Date(start).getUTCFullYear()!==year)throw Error('Год первой даты должен совпадать с выбранным годом.');
 if(end<start)throw Error('Дата окончания не может быть раньше начала.');
 const days=(end-start)/U+1;if(days>732)throw Error('Для больничного свыше двух лет нужен индивидуальный расчёт.');
 const {mrot,base1,base2,minAvg,maxAvg}=yearRules(year);
 const earn1=money(o.earn1),earn2=money(o.earn2),used1=min(earn1,base1),used2=min(earn2,base2);
 const [rn,rd]=decimalRatio(o.region??'1',1,5,'районный коэффициент (от 1 до 5)');
 const [pn,pd]=decimalRatio(o.part??'1',0,1,'долю рабочего времени (больше 0 и не больше 1)');
 const stazh=o.stazh;if(!Object.prototype.hasOwnProperty.call(PERCENT,stazh))throw Error('Выберите страховой стаж.');
 if(!['self','child'].includes(o.type))throw Error('Выберите причину больничного.');
 const child=o.type==='child',rules=child?childRules({age:o.age,kind:o.kind,special:o.special,stazh,year,listLimit:o.listLimit}):null;
 const usedDays=child?int(o.usedDays??0,0,366,'оплаченные ранее дни'):0;
 // Сравнение точных дробей до округления: средний заработок и расчёт из МРОТ.
 const floorMonthlyN=mrot*rn*pn,floorMonthlyD=rd*pd;
 const actualN=used1+used2,den=730n;
 const fromMrot=actualN*floorMonthlyD<floorMonthlyN*24n;
 const avg=fromMrot?round(floorMonthlyN*24n, floorMonthlyD*den):round(actualN,den);
 const capped=min(avg,maxAvg);
 let employer=0n,sfr=0n,paid=0,curYear=year,yearUsed=usedDays;
 const blocks=[];let currentRules=rules;
 for(let i=0;i<days;i++){
  const t=start+i*U,d=new Date(t),y=d.getUTCFullYear(),m=d.getUTCMonth();
  if(y!==curYear){curYear=y;yearUsed=0;if(child)currentRules=childRules({age:o.age,kind:o.kind,special:o.special,stazh,year:y,listLimit:o.listLimit});}
  const monthDays=new Date(Date.UTC(y,m+1,0)).getUTCDate();
  if(child&&(!currentRules.eligible||i>=currentRules.perCase||yearUsed>=currentRules.annual))continue;
  const pct=child?(i<10?rules.first:rules.after):PERCENT[stazh];
  const payFloor=round(floorMonthlyN,floorMonthlyD*BigInt(monthDays));
  const payCap=round(mrot*rn,rd*BigInt(monthDays));
  let daily=max(round(capped*BigInt(pct),100n),payFloor);
  // Статья 7 часть 6: ограничение для стажа менее шести месяцев; исключение — уход за ребёнком до 8 лет.
  if(stazh==='short'&&!(child&&Number(o.age)<8))daily=min(daily,payCap);
  const payer=!child&&i<3?'Работодатель':'СФР';
  if(payer==='Работодатель')employer+=daily;else sfr+=daily;
  paid++;yearUsed++;
  const label=String(m+1).padStart(2,'0')+'.'+y, last=blocks[blocks.length-1];
  if(last&&last.month===label&&last.pct===pct&&last.payer===payer&&last.daily===daily){last.days++;last.sum+=daily;}
  else blocks.push({month:label,pct,payer,daily,days:1,sum:daily});
 }
 const taxEmployer=taxAdded(money(o.taxEmployerPrior??0),employer),taxSfr=taxAdded(money(o.taxSfrPrior??0),sfr),tax=taxEmployer+taxSfr,total=employer+sfr;
 return {year,days,paid,used1,used2,fromMrot,avg:capped,mrot,minAvg,maxAvg,employer,sfr,taxEmployer,taxSfr,tax,total,net:total-tax,blocks,firstPct:child?rules.first:PERCENT[stazh],afterPct:child?rules.after:null,rules,monthMinLow:round(floorMonthlyN,floorMonthlyD*31n),monthMinHigh:round(floorMonthlyN,floorMonthlyD*28n)};
 }catch(e){return {error:e.message};}
}
function addMonths(t,n){const d=new Date(t),y=d.getUTCFullYear(),m=d.getUTCMonth()+n,day=d.getUTCDate();const last=new Date(Date.UTC(y,m+1,0)).getUTCDate();return Date.UTC(y,m,Math.min(day,last));}
export function experience(periods,asOf){
 try{
 const upper=asOf?date(asOf)-U:Infinity;
 const rows=periods.filter(r=>r[0]||r[1]).map(([a,b])=>{const l=date(a),r=date(b);if(r<l)throw Error('Окончание периода раньше начала.');return [l,Math.min(r,upper)];}).filter(([l,r])=>r>=l).sort((x,y)=>x[0]-y[0]);
 const merged=[];for(const r of rows){const last=merged[merged.length-1];if(last&&r[0]<=last[1]+U)last[1]=Math.max(last[1],r[1]);else merged.push(r.slice());}
 let months=0,days=0,calendarDays=0;
 for(const [a,b] of merged){const end=b+U;calendarDays+=(end-a)/U;let m=(new Date(end).getUTCFullYear()-new Date(a).getUTCFullYear())*12+new Date(end).getUTCMonth()-new Date(a).getUTCMonth();if(addMonths(a,m)>end)m--;months+=m;days+=(end-addMonths(a,m))/U;}
 months+=Math.floor(days/30);days%=30;const years=Math.floor(months/12);months%=12;
 const code=years>=8?'high':years>=5?'mid':years===0&&months<6?'short':'low';
 return {years,months,days,calendarDays,code};
 }catch(e){return {error:e.message};}
}
export const EXAMPLE={year:2026,start:'10.03.2026',end:'16.03.2026',earn1:'730000',earn2:'730000',region:'1',part:'1',stazh:'mid',type:'self'};
