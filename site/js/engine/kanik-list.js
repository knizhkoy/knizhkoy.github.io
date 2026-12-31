import {calendar,allBreaks,date,short,returnDay,WEEK} from './kanik.js';
export const COLORS={school:'#ffffff',rest:'#e5e5e5',holiday:'#ffd9d5',vacation:'#d8edc6'};
const T=(t,x,y,size,o={})=>({t:String(t),x,y,size,...o});
const L=(t,x,y,size,o={})=>T(t,x,y,size,{sleva:true,...o});
const rect=(x,y,w,h,fill='none',stroke='#aaa',lw=.25)=>({d:'M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',m:[0,0,1],fill,stroke,lw});
const line=(x,y,x2,y2)=>({d:'M'+x+' '+y+'L'+x2+' '+y2,m:[0,0,1],stroke:'#999',lw:.25});
const title=(t,s)=>[T(t,105,18,6.5,{zhirno:true}),T(s,105,26,4.4)];
export const mode=c=>c.system==='quarter'?'Четверти, рекомендация':c.system==='trimester'?'Триместры, вариант школы':'Свой график';
const sub=c=>mode(c)+', '+c.grade+' класс, '+c.week+' учебных дней в неделю';
export function wall(c){
 const out=title('Учебный календарь 2026–2027',sub(c));
 calendar(c).forEach((m,i)=>{
  const x=12+(i%3)*63,y=34+Math.floor(i/3)*57.5,w=8.4,h=6.55;
  out.push(T(m.name+' '+m.year,x+29.4,y+4.8,4.7,{zhirno:true}));
  WEEK.forEach((d,j)=>out.push(T(d,x+w*(j+.5),y+11,4.2)));
  m.cells.forEach((d,j)=>{
   const a=x+(j%7)*w,b=y+13+Math.floor(j/7)*h;
   out.push(rect(a,b,w,h,d?COLORS[d.kind]:'#fafafa',d?.vacation&&d.kind==='holiday'?'#648a40':'#aaa',(d?.vacation&&d.kind==='holiday') ? .6 : .2));
   if(d)out.push(T(d.day,a+w/2,b+4.7,4.3));
  });
 });
 const labs=[['school','Учёба'],['rest','Выходные'],['vacation','Каникулы'],['holiday','Праздники и переносы']];
 labs.forEach(([k,l],i)=>{const x=12+(i%2)*93,y=265+Math.floor(i/2)*8;out.push(rect(x,y,6,5,COLORS[k]),L(l,x+9,y+4.2,4.3));});
 return out;
}
export function dateList(c){
 const out=title('Каникулы 2026–2027',sub(c)),r=allBreaks(c),step=230/r.length,k=Math.min(1.75,(step-4)/27);
 r.forEach((v,i)=>{
  const y=35+i*step;
  out.push(rect(12,y,186,step-4,'#f3f9ed','#9ab77f',.3),L(v.name,18,y+7.6*k,5.6*k,{zhirno:true}),L(date(v.from)+' – '+date(v.to),18,y+15.6*k,5.8*k,{zhirno:true}),L('Дней: '+v.days+'; в школу: '+returnDay(v,c),18,y+23*k,4.6*k));
 });
 out.push(L('Даты уточняйте в своей школе. * Обычное начало учебного года.',12,276,4.3));
 return out;
}
const briefName=(r)=>r.name==='Для 1 класса'?'1 класс':r.name;
export function cards(c){
 const out=title('Карточки каникул в дневник','Учебный год 2026–2027. Вырежи по рамкам.');
 const r=allBreaks(c);
 for(let i=0;i<8;i++){
  const x=12+(i%2)*93,y=32+Math.floor(i/2)*61;
  out.push(rect(x,y,91,59,'#fff','#777',.3),T('Мои каникулы',x+45.5,y+6,5,{zhirno:true}),T(mode(c)+', '+c.grade+' класс',x+45.5,y+12,4.2));
  r.forEach((v,j)=>{const yy=y+19+(j*5.9);out.push(L(briefName(v),x+3,yy,4.2),T(short(v.from)+' – '+short(v.to),x+65.5,yy,4.2));});
 }
 out.push(T('Даты уточни у классного руководителя.',105,279,4.3));
 return out;
}
export function plan(){
 const out=title('Мой план каникул','Запиши планы, а после каникул отметь, что получилось.');
 out.push(L('Каникулы с',12,40,4.7),line(45,41,97,41),L('по',110,40,4.7),line(120,41,198,41));
 const headings=['Что хочу сделать','Что хочу прочитать','Куда хочу сходить','Что хочу узнать','Что получилось'];
 headings.forEach((h,i)=>{const y=54+i*44;out.push(L(h,12,y,5.4,{zhirno:true}),line(12,y+12,198,y+12),line(12,y+23,198,y+23),line(12,y+34,198,y+34));});
 out.push(L('Главное воспоминание:',12,273,4.4),line(65,274,198,274));return out;
}
export const makeList=(c,kind)=>kind==='wall'?wall(c):kind==='dates'?dateList(c):kind==='cards'?cards(c):plan();
