import {DATA,MONTHS,WEEK} from './kanik-slova.js';
export {DATA,MONTHS,WEEK};
const DAY=86400000;
export function day(s){
 if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))throw Error('Введите дату.');
 const [y,m,d]=s.split('-').map(Number),n=Date.UTC(y,m-1,d)/DAY;
 if(!Number.isFinite(n)||iso(n)!==s)throw Error('Такой даты нет.');
 return n;
}
export const iso=n=>new Date(n*DAY).toISOString().substring(0,10);
export const date=n=>{const [y,m,d]=iso(n).split('-');return d+'.'+m+'.'+y;};
export const short=n=>{const [,m,d]=iso(n).split('-');return d+'.'+m;};
export const today=(now=new Date())=>day(String(now.getFullYear()).padStart(4,'0')+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0'));
export const dow=n=>(new Date(n*DAY).getUTCDay()+6)%7;
export const isHoliday=n=>DATA.federalHolidays.includes(iso(n).substring(5));
export function isRest(n,week=5){
 const s=iso(n);
 if(isHoliday(n))return true;
 if(week===5&&DATA.working5.includes(s))return false;
 return (week===5?DATA.extra5:DATA.extra6).includes(s)||dow(n)>=week;
}
export const rang=(a,b)=>Array.from({length:Math.max(0,b-a+1)},(_,i)=>a+i);
const MIN=day(DATA.year.from),MAX=day(DATA.year.to);
export function preset(system='quarter',grade=2,week=5){
 if(!['quarter','trimester'].includes(system))throw Error('Выберите учебный график.');
 const p=DATA[system];
 return validate({system,grade,week,start:p.start,end:p.end,breaks:p.breaks.filter(x=>!x[3]||grade===1).map(([name,a,b])=>({name,a,b}))});
}
export function validate(c){
 if(!c||!['quarter','trimester','custom'].includes(c.system))throw Error('Выберите учебный график.');
 const grade=Number(c.grade),week=Number(c.week);
 if(!Number.isInteger(grade)||grade<1||grade>11||![5,6].includes(week))throw Error('Выберите класс и учебную неделю.');
 if(grade===1&&week===6)throw Error('Для первого класса выберите пятидневную неделю.');
 const start=day(c.start),end=day(c.end);
 if(start<MIN||end>=MAX||start>end)throw Error('Учебные даты должны быть внутри 2026/2027 года, начало не позже окончания.');
 if(!Array.isArray(c.breaks)||c.breaks.length>6)throw Error('Можно указать до шести перерывов, не считая летних.');
 const breaks=c.breaks.map((r,i)=>{
  const a=day(r.a),b=day(r.b);
  if(a<start||b>end||a>b)throw Error('Проверьте даты перерыва '+(i+1)+': он должен быть в учебном периоде.');
  const names=['Осенние','Осенние I','Осенние II','Зимние','Для 1 класса','Февральские','Весенние'];
  const name=names.includes(r.name)?r.name:'Каникулы '+(i+1);
  return {name,a:r.a,b:r.b};
 }).sort((x,y)=>x.a.localeCompare(y.a));
 for(let i=1;i<breaks.length;i++)if(breaks[i].a<=breaks[i-1].b)throw Error('Каникулы пересекаются. Поправьте даты.');
 return {system:c.system,grade,week,start:c.start,end:c.end,breaks};
}
export function allBreaks(c){
 return [...c.breaks,{name:'Летние',a:iso(day(c.end)+1),b:DATA.year.to}].map(r=>({...r,from:day(r.a),to:day(r.b),days:day(r.b)-day(r.a)+1}));
}
export const vacation=(n,c)=>allBreaks(c).some(r=>n>=r.from&&n<=r.to);
export const isSchool=(n,c)=>n>=day(c.start)&&n<=day(c.end)&&!isRest(n,c.week)&&!vacation(n,c);
export function returnDay(r,c){
 for(let n=r.to+1;n<=day(c.end);n++)if(isSchool(n,c))return date(n);
 return r.name==='Летние'?'01.09.2027*': 'До нового учебного года';
}
export function counts(c){
 const days=rang(day(c.start),day(c.end)).filter(n=>isSchool(n,c));
 return {days:days.length,weeks:new Set(days.map(n=>n-dow(n))).size,breakDays:allBreaks(c).reduce((s,x)=>s+x.days,0)};
}
export function next(c,n=today()){
 const r=allBreaks(c).find(x=>x.to>=n);
 if(!r)return {kind:'none'};
 if(n>=r.from)return {kind:'during',name:r.name,days:r.to-n+1,schoolDays:0,from:r.a,to:r.b,back:returnDay(r,c)};
 return {kind:'before',name:r.name,days:r.from-n,schoolDays:rang(Math.max(n,day(c.start)),r.from-1).filter(d=>isSchool(d,c)).length,from:r.a,to:r.b,back:returnDay(r,c)};
}
export function calendar(c){
 const months=[];
 for(let i=0;i<12;i++){
  const dt=new Date(Date.UTC(2026,8+i,1)),y=dt.getUTCFullYear(),m=dt.getUTCMonth(),start=dt.getTime()/DAY;
  const last=new Date(Date.UTC(y,m+1,0)).getUTCDate();
  const cells=Array(dow(start)).fill(null);
  for(let j=0;j<last;j++){const n=start+j;cells.push({day:j+1,kind:isHoliday(n)||(c.week===5?DATA.extra5:DATA.extra6).includes(iso(n))?'holiday':vacation(n,c)?'vacation':isSchool(n,c)?'school':'rest',vacation:vacation(n,c)});}
  while(cells.length<42)cells.push(null);
  months.push({name:MONTHS[m],year:y,cells});
 }
 return months;
}
export function leave(a,b){
 const x=day(a),y=day(b);if(x<MIN||y>MAX||y<x)throw Error('Выберите период внутри учебного года.');
 const work=rang(x,y).filter(n=>!isRest(n,5));
 const continuous=work.length?rang(work[0],work[work.length-1]).filter(n=>!isHoliday(n)).length:0;
 return {work:work.length,continuous,first:work.length?date(work[0]):null,last:work.length?date(work[work.length-1]):null,whole:rang(x,y).filter(n=>!isHoliday(n)).length};
}
// RFC 5545: даты без часового пояса; DTEND не включает последний день.
const utf8=new TextEncoder();
function fold(s){let out='',n=0;for(const ch of s){const k=utf8.encode(ch).length;if(n+k>75){out+='\r\n ';n=1;}out+=ch;n+=k;}return out;}
const icsDate=s=>s.replace(/-/g,'');
export function ics(c,now=new Date()){
 const stamp=now.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Kanikuly//School holidays//RU','CALSCALE:GREGORIAN'];
 for(const [i,r] of allBreaks(c).entries()){
  lines.push('BEGIN:VEVENT','UID:kanik-'+icsDate(r.a)+'-'+icsDate(r.b)+'-'+i+'@kanikuly.local','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+icsDate(r.a),'DTEND;VALUE=DATE:'+icsDate(iso(r.to+1)),'SUMMARY:'+(r.name==='Для 1 класса'?'Дополнительные каникулы для 1 класса':r.name.startsWith('Каникулы')?r.name:r.name+' каникулы'),'DESCRIPTION:Сверьте даты с календарным графиком вашей школы.','END:VEVENT');
 }
 return [...lines,'END:VCALENDAR'].map(fold).join('\r\n')+'\r\n';
}
export function share(c){return '#kanik='+encodeURIComponent(JSON.stringify(validate(c)));}
export function unshare(hash){
 if(!hash.startsWith('#kanik=')||hash.length>6000)return null;
 try{return validate(JSON.parse(decodeURIComponent(hash.substring(7))));}catch{return null;}
}
