/**
 * Листы ФСУ: формат частей совместим с list.js / list-pdf.js.
 * listyFsu({vid:'pamyatka'|'kartochki'|'zadaniya',tip,kolichestvo,posev,
 * otvety:true|false,cvet:true|false}, gotovye?) -> массив листов.
 * Памятка – 1 А4, карточки – 8 на А4 (две формулы кубов на одной карточке).
 * Задания: 6/12/18/24/30; сначала задания, затем ответы. Поля ≥12 мм;
 * кегль ≥4 мм, цвет и чёрно-белый вариант. Готовый массив для повторения
 * ошибок можно передать вторым аргументом.
 */
import {FORMULY,reshit,proverit} from './fsu.js';
const f=x=>Number(x.toFixed(3)),fail=t=>{throw Error(t);};
const INK='#222222',GRAY='#555555',ACC='#a40063',GRID='#cbddeb';
const text=(t,x,y,size=4.5,sleva=true,zhirno=false,c=INK)=>({t,x:f(x),y:f(y),size:f(size),c,sleva,zhirno});
const path=(d,lw=.3,stroke=INK,fill='none')=>({d,m:[0,0,1],stroke,fill,lw});
const line=(x,y,X,Y,lw=.3,c=INK)=>path('M'+f(x)+' '+f(y)+'L'+f(X)+' '+f(Y),lw,c);
const rect=(x,y,w,h,lw=.3,c=INK)=>path('M'+f(x)+' '+f(y)+'H'+f(x+w)+'V'+f(y+h)+'H'+f(x)+'Z',lw,c);
const width=(s,size)=>s.length*size*.78;
function lines(s,x,y,w,size=4.5,bold=false,c=INK){
 const out=[],tokens=String(s).trim().split(/\s+/);let row='',yy=y;
 const emit=()=>{if(row){out.push(text(row,x,yy+size,size,true,bold,c));yy+=size*1.42;row='';}};
 for(const t of tokens){if(width(t,size)>w)fail('Слишком длинная строка для печати.');const a=row?row+' '+t:t;if(width(a,size)>w){emit();row=t;}else row=a;}
 emit();return {out,y:yy};
}
function title(s,y=20,size=7){const z=Math.min(size,184/width(s,1));if(z<4)fail('Слишком длинный заголовок.');return text(s,105,y,z,false,true);}
function heading(s,sub){return [title(s),text(sub,105,28,4.2,false,false,GRAY)];}
function name(){return [text('Имя',13,36,4.3),line(26,36.6,115,36.6,.3,GRAY),text('Дата',123,36,4.3),line(138,36.6,197,36.6,.3,GRAY)];}
function formula(id){return FORMULY.find(q=>q.id===id);}
function make(q,mode,tip){
 const r=reshit(q,mode);if(!r.formula||!proverit(q,r.otvet))fail('Не удалось проверить пример '+q+'.');
 return {tip,uslovie:q,otvet:r.otvet,formula:r.formula,nazvanie:r.nazvanie,reshenie:r};
}
const Z={raskryt:[],razlozhit:[],ustno:[],propusk:[],formula:[]};
for(let i=1;i<=6;i++){
 const a=i+1,b=i+2;
 for(const s of ['+','−']){
  Z.raskryt.push(make('('+a+'x '+s+' '+b+')²','raskryt','raskryt'));
  Z.raskryt.push(make('(y '+s+' '+b+')³','raskryt','raskryt'));
  Z.razlozhit.push(make(reshit('('+a+'x '+s+' '+b+')²').otvet,'razlozhit','razlozhit'));
 }
 Z.raskryt.push(make('(a − '+b+'b)(a + '+b+'b)','raskryt','raskryt'));
 Z.raskryt.push(make('(x + y − '+b+')²','raskryt','raskryt'));
 Z.razlozhit.push(make('x² − '+b*b,'razlozhit','razlozhit'));
 Z.razlozhit.push(make((a*a*a)+'x³ + '+(b*b*b),'razlozhit','razlozhit'));
 Z.razlozhit.push(make('y³ − '+(b*b*b),'razlozhit','razlozhit'));
 Z.razlozhit.push(make('x⁵ − '+(b**5),'razlozhit','razlozhit'));
}
for(const n of [19,21,29,31,39,41,49,51,59,61,69,71,79,81,89,91,98,102])Z.ustno.push(make(n+'²','auto','ustno'));
for(const center of [20,30,40,50,60,70,80,100])for(const d of [1,2])Z.ustno.push(make((center-d)+' · '+(center+d),'auto','ustno'));
for(let a=2;a<=7;a++)for(let b=1;b<=4;b++){
 const correct=String(2*a*b)+'x',plus=(a*a)+'x² + ___ + '+b*b,minus=(a*a)+'x² − ___ + '+b*b;
 for(const s of ['+','−']){
  const left='('+a+'x '+s+' '+b+')²',uslovie=left+' = '+(s==='+'?plus:minus);
  const reshenie=reshit(left),full=uslovie.replace('___',correct).split('=')[1].trim();
  if(!proverit(left,full))fail('Не совпал пропущенный член.');
  Z.propusk.push({tip:'propusk',uslovie,otvet:correct,formula:reshenie.formula,nazvanie:reshenie.nazvanie,reshenie,varianty:[correct,String(a*b)+'x',String(2*a*b)+'x²','−'+correct]});
 }
}
for(const a of [2,3,4,5,6,7]){
 const left='(x − '+a+')³',correct=String(3*a)+'x²',uslovie=left+' = x³ − ___ + '+(3*a*a)+'x − '+a*a*a;
 const reshenie=reshit(left);if(!proverit(left,uslovie.replace('___',correct).split('=')[1]))fail('Неверный пропуск.');
 Z.propusk.push({tip:'propusk',uslovie,otvet:correct,formula:reshenie.formula,nazvanie:reshenie.nazvanie,reshenie,varianty:[correct,String(a)+'x²',String(3*a)+'x','−'+correct]});
}
for(const [i,q] of [...Z.raskryt.slice(0,20),...Z.razlozhit.slice(0,20),...Z.ustno.slice(0,10)].entries()){
 Z.formula.push({...q,tip:'formula',otvet:q.nazvanie,uslovie:q.uslovie+' → '+q.otvet,varianty:[q.nazvanie,...FORMULY.filter(f=>f.id!==q.formula).slice(i%5,i%5+3).map(f=>f.nazvanie)]});
}
export const ZADACHI_FSU=Object.freeze(Object.fromEntries(Object.entries(Z).map(([k,a])=>[k,Object.freeze(a)])));
const order=['raskryt','razlozhit','ustno','propusk','formula'];
export const VIDY_FSU=Object.freeze([{id:'raskryt',nazvanie:'Раскрыть скобки'},{id:'razlozhit',nazvanie:'Разложить на множители'},{id:'ustno',nazvanie:'Устный счёт'},{id:'propusk',nazvanie:'Допишите член'},{id:'formula',nazvanie:'Выберите формулу'},{id:'smeshannye',nazvanie:'Все действия'}]);
function rnd(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
export function zadaniyaFsu(tip='smeshannye',kolichestvo=12,posev=1){
 if(!VIDY_FSU.some(q=>q.id===tip)||!Number.isInteger(kolichestvo)||kolichestvo<1||kolichestvo>30||!Number.isSafeInteger(posev))fail('Проверьте вид задания и количество.');
 const r=rnd(posev),shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
 if(tip!=='smeshannye')return shuf(Z[tip]).slice(0,kolichestvo);
 const banks=order.map(k=>shuf(Z[k]));return Array.from({length:kolichestvo},(_,i)=>banks[i%banks.length][Math.floor(i/banks.length)]);
}
function memo(cvet){
 const c=cvet?ACC:INK,out=heading('Формулы сокращённого умножения','Памятка: формулу можно читать в обе стороны.');
 let y=34;
 for(const q of FORMULY){
  const n=lines(q.nazvanie,13,y,184,4.6,true,c),z=lines(q.zapis,13,n.y+1,184,5,true),p=lines(q.primer,13,z.y+1,184,4.2);
  if(p.y>284)fail('Памятка не помещается на А4.');
  out.push(...n.out,...z.out,...p.out);y=p.y+5.5;
 }
 return [out];
}
function cards(cvet){
 const c=cvet?ACC:INK,out=heading('Карточки-подсказки','Вырежьте по линиям. Повторяйте формулы в обе стороны.');
 const groups=[['sum2'],['diff2'],['diffsq'],['sum3'],['diff3'],['sumcubes','diffcubes'],['trinomial'],['diffn']];
 const X=12.5,Y=34,W=185,H=250,cw=W/2,ch=H/4;
 for(let i=0;i<groups.length;i++){
  const x=X+(i%2)*cw,y=Y+Math.floor(i/2)*ch;out.push(rect(x,y,cw,ch,.3,GRAY));
  let yy=y+3;
  for(const id of groups[i]){
   const q=formula(id),h=lines(q.nazvanie,x+3,yy,cw-6,4.5,true,c),z=lines(q.zapis,x+3,h.y+1,cw-6,4.4,true);
   out.push(...h.out,...z.out);yy=z.y+2;
   if(groups[i].length===1){const p=lines(q.oshibka,x+3,yy,cw-6,4.1);out.push(...p.out);yy=p.y+1;}
  }
  if(yy>y+ch-1)fail('Карточка не помещается на А4.');
 }
 return [out];
}
function workGrid(x,y,w,rows,cvet){let d='';const cols=Math.floor(w/5);for(let i=0;i<=cols;i++)d+='M'+f(x+i*5)+' '+f(y)+'V'+f(y+rows*5);for(let j=0;j<=rows;j++)d+='M'+f(x)+' '+f(y+j*5)+'H'+f(x+cols*5);return path(d,.13,cvet?GRID:'#d9d9d9');}
function taskPage(tasks,answer,cvet,offset,tip){
 const c=cvet?ACC:INK,out=heading(answer?'ФСУ: ответы':'ФСУ: задания',answer?'Сверьте формулу и вычисление.':'Выполните действие, запишите ответ.');if(!answer)out.push(...name());
 const x0=13,y0=42,cw=90,ch=238/Math.ceil(tasks.length/2);
 tasks.forEach((q,i)=>{
  const x=x0+(i%2)*94,y=y0+Math.floor(i/2)*ch;
  const directive={raskryt:'Раскройте',razlozhit:'Разложите',ustno:'Вычислите устно',propusk:'Вставьте член',formula:'Назовите формулу'}[q.tip]||'Выполните';
  out.push(text((offset+i+1)+')',x,y+4.5,4.6,true,true,c),text(directive,x+16,y+4.5,4.3,true,true,c));
  const u=lines(q.uslovie,x+1,y+6.1,cw-2,4.4,true);out.push(...u.out);let yy=Math.max(y+12,u.y+1);
  if(answer){const a=lines('Ответ: '+q.otvet,x+1,yy,cw-2,4.4,true,'#c2185b');out.push(...a.out);yy=a.y+1;const b=lines(q.nazvanie,x+1,yy,cw-2,4.1);if(b.y<=y+ch-1)out.push(...b.out);if(a.y>y+ch-1)fail('Ответ не помещается на листе.');}
  else{const rows=Math.floor((y+ch-2-yy)/5);if(rows<1)fail('Условие не помещается.');out.push(workGrid(x+1,yy,cw-3,rows,cvet));}
 });
 return out;
}
export function listyFsu(settings={},gotovye){
 const {vid='pamyatka',tip='smeshannye',kolichestvo=12,posev=1,otvety=true,cvet=true}=settings;
 if(typeof cvet!=='boolean'||typeof otvety!=='boolean')fail('Выберите цвет и необходимость ответов.');
 if(vid==='pamyatka')return [pamyatkaFsu(cvet)];if(vid==='kartochki')return [kartochki7Fsu()];
 if(vid!=='zadaniya')fail('Неизвестный вид листа.');
 const tasks=gotovye??zadaniyaFsu(tip,kolichestvo,posev);
 if(!Array.isArray(tasks)||!tasks.length||tasks.length>30)fail('От 1 до 30 заданий.');
 const chunks=Array.from({length:Math.ceil(tasks.length/12)},(_,i)=>tasks.slice(i*12,(i+1)*12));
 const p=chunks.map((q,i)=>taskPage(q,false,cvet,i*12,tip));
 return otvety?[...p,...chunks.map((q,i)=>taskPage(q,true,cvet,i*12,tip))]:p;
}


// Готовые листы: семь классических формул и две геометрические модели.
import {shirina} from './shirina.js';
const F7=FORMULY.slice(0,7);
const box=(x,y,w,h,fill='#ffffff',stroke='#777777')=>path('M'+x+' '+y+'H'+(x+w)+'V'+(y+h)+'H'+x+'Z',.35,stroke,fill);
const middle=(t,x,y,sz=6,c=INK)=>text(t,x,y,sz,false,true,c);
const leafHeading=(t,s)=>[middle(t,105,19,Math.min(8,8*184/shirina(t,8,true))),middle(s,105,28,4.6,GRAY)];
export function pamyatkaFsu(cvet=true){
 const p=leafHeading('Формулы сокращённого умножения','Семь формул. Читай слева направо и обратно.');
 const cs=['#fff1b8','#e1f0ff','#e4f3cf','#fae2ee','#e0e9ff','#f9e5cc','#d9f0ec'];
 F7.forEach((q,i)=>{const y=34+i*35.8;p.push(box(12,y,186,33.5,cvet?cs[i]:'#ffffff'),text(q.nazvanie,17,y+8.5,5.2,true,true),middle(q.zapis,105,y+19.4,Math.min(7.3,7.3*176/shirina(q.zapis,7.3,true))),middle(q.primer,105,y+28.6,Math.min(5.6,5.6*176/shirina(q.primer,5.6,true)),GRAY));});
 return p;
}
export function geometriyaFsu(){
 const p=leafHeading('Почему работают формулы','Площади квадратов и прямоугольников.');
 p.push(middle('Квадрат суммы',105,43,6.3));
 // 60×60 = a², 30×30 = b², two 60×30 = ab
 const x=57,y=55,a=60,b=30;
 p.push(box(x,y,a,a,'#fff1b8'),box(x+a,y,b,a,'#e2f2fc'),box(x,y+a,a,b,'#e2f2fc'),box(x+a,y+a,b,b,'#f8dfed'));
 p.push(middle('a',x+a/2,y-2,5),middle('b',x+a+b/2,y-2,5),middle('a',x-6,y+a/2+2,5),middle('b',x-6,y+a+b/2+2,5),middle('a²',x+a/2,y+a/2+2,8),middle('ab',x+a+b/2,y+a/2+2,7),middle('ab',x+a/2,y+a+b/2+2,7),middle('b²',x+a+b/2,y+a+b/2+2,7));
 p.push(middle('(a + b)² = a² + 2ab + b²',105,156,7));
 p.push(middle('Разность квадратов',105,172,6.3));
 // a=60,b=22; remove top right b×b and split L into 60×38 and 22×38.
 const sx=25,sy=185,A=60,B=22,d=A-B,rx=117,ry=193;
 p.push(box(sx,sy,d,A,'#fff1b8'),box(sx+d,sy,B,d,'#e2f2fc'),box(sx+d,sy+d,B,B,'#ffffff'));
 p.push(path('M'+(sx+d)+' '+(sy+d)+'L'+(sx+A)+' '+(sy+A)+'M'+(sx+A)+' '+(sy+d)+'L'+(sx+d)+' '+(sy+A),.35,'#888888'));
 p.push(middle('a',sx+A/2,sy-3,5),middle('a',sx-5,sy+A/2,5),middle('b',sx+A+5,sy+d+B/2+1,5));
 // rotate blue d×B piece and append to yellow d×A rectangle rearranged horizontally
 p.push(middle('→',101,216,8),box(rx,ry,A,d,'#fff1b8'),box(rx+A,ry,B,d,'#e2f2fc'));
 p.push(middle('a',rx+A/2,ry-3,5),middle('b',rx+A+B/2,ry-3,5),middle('высота a − b',rx+A/2,ry+d/2+2,4.7),middle('a + b',rx+(A+B)/2,ry+d+7,5.5));
 p.push(middle('a² − b² = (a − b)(a + b)',105,259,7));
 p.push(middle('Для рисунков a ≥ b ≥ 0. Формулы верны для любых a и b.',105,278,4.6,GRAY));
 return p;
}
export function kartochki7Fsu(){
 const p=leafHeading('Карточки: начало и конец','Разрежь пары по линиям. Соедини равные выражения.');
 F7.forEach((q,i)=>{const y=34+i*35.8,[a,b]=q.zapis.split(' = ');const x=12,w=93;
  p.push(box(x,y,w,33.5,'#ffffff'),box(x+w,y,w,33.5,'#ffffff'),text('Начало '+(i+1),x+4,y+7,4.4,true,true,GRAY),text('Конец',x+w+4,y+7,4.4,true,true,GRAY));
  p.push(middle(a,x+w/2,y+22,Math.min(7,7*(w-8)/shirina(a,7,true))),middle(b,x+w+w/2,y+22,Math.min(7,7*(w-8)/shirina(b,7,true))));
 });
 return p;
}
export const READY_EXPAND=['(2x + 3)²','(3x − 4)²','(a − 7)(a + 7)','(y + 2)³','(x − 4)³','(m + 5)(m² − 5m + 25)','(p − 6)(p² + 6p + 36)','(4a + 1)²','(2b − 5)²','(3y − 2)(3y + 2)','(a + 4)³','(b − 3)³'];
export const READY_FACTOR=['25x² + 20x + 4','9y² − 30y + 25','a² − 25','x³ + 27','8m³ − 125','p³ + 6p² + 12p + 8','b³ − 15b² + 75b − 125','16a² − 8a + 1','49 − x²','y³ − 64','27m³ + 8','z² + 14z + 49'];
export function treningFsu(vid,otvet=false){
 const left=vid==='raskryt';if(!left&&vid!=='razlozhit')fail('Неизвестный лист.');
 const arr=left?READY_EXPAND:READY_FACTOR;
 const p=leafHeading(otvet?(left?'Ответы: раскрой скобки':'Ответы: разложи на множители'):(left?'Раскрой скобки':'Разложи на множители'),otvet?'Сверь результат. Равные записи допустимы.':'Запиши преобразование и ответ в клетках.');
 arr.forEach((q,i)=>{const x=12+(i%2)*94,y=35+Math.floor(i/2)*41,w=92;
  p.push(box(x,y,w,39,'#ffffff'),text((i+1)+')',x+3,y+9,5.1,true,true),middle(q,x+w/2+5,y+9,Math.min(6.2,6.2*(w-19)/shirina(q,6.2,true))));
  if(otvet){const ans=reshit(q,vid).otvet;p.push(middle(ans,x+w/2,y+24,Math.min(6.3,6.3*(w-8)/shirina(ans,6.3,true)),'#c2185b'));}
  else p.push(workGrid(x+6,y+15,80,4,true));
 });
 return p;
}
