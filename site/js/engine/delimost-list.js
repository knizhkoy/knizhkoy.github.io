// Печатные листы А4. Проверка чисел и цифр использует неизменённый движок.
import {PRIZNAKI,zadaniyaDelimost,priznak,podobratCifry} from './delimost.js';
import {shirina} from './shirina.js';
const ink='#222222',answer='#c2185b',muted='#555555',line='#b4b4b4';
const t=(p,s,x,y,size=4.6,c=ink,b=false,center=false)=>p.push({t:String(s),x,y,size,c,zhirno:b,sleva:!center});
const path=(p,d,stroke=line,lw=.3,fill='none')=>p.push({d,m:[0,0,1],fill,stroke,lw});
const rect=(p,x,y,w,h,fill='none',stroke=line)=>path(p,`M${x} ${y}h${w}v${h}h-${w}Z`,stroke,.3,fill);
const head=(h,sub)=>{const p=[];t(p,h,105,18.4,8,ink,true,true);t(p,sub,105,27,4.6,muted,false,true);return p};
function para(p,s,x,y,w,size=4.6,b=false,c=ink,dy=5.8){
 const a=[];let row='';
 for(const q of String(s).split(/\s+/)){const v=row?row+' '+q:q;if(row&&shirina(v,size,b)>w){a.push(row);row=q}else row=v}
 if(row)a.push(row);
 for(let i=0;i<a.length;i++){if(shirina(a[i],size,b)>w)throw Error('Широкая строка: '+a[i]);t(p,a[i],x,y+i*dy,size,c,b)}
 return y+a.length*dy;
}
export const PRINT_RULES=[
 [2,'Последняя цифра чётная.','148 оканчивается на 8.'],
 [3,'Сумма цифр делится на 3.','123: 1 + 2 + 3 = 6.'],
 [4,'Число из последних двух цифр делится на 4.','316: 16 : 4 = 4.'],
 [5,'Последняя цифра 0 или 5.','175 оканчивается на 5.'],
 [6,'Число делится и на 2, и на 3.','126: чётное, сумма цифр 9.'],
 [8,'Число из последних трёх цифр делится на 8.','1128: 128 : 8 = 16.'],
 [9,'Сумма цифр делится на 9.','729: 7 + 2 + 9 = 18.'],
 [10,'Последняя цифра 0.','230 оканчивается на 0.'],
 [11,'Разность сумм цифр через одну кратна 11.','121: (1 + 1) − 2 = 0.'],
 [25,'Последние две цифры: 00, 25, 50 или 75.','475: 75 : 25 = 3.']
];
function memo(cvet=true){
 const p=head('Признаки делимости','Число делится без остатка, если выполнен нужный признак.');
 const y0=35,h=23.8;
 PRINT_RULES.forEach(([d,r,e],i)=>{
  const y=y0+i*h;rect(p,12,y,186,h-1,cvet?(i%2?'#fffaf0':'#fff1c8'):'#ffffff');
  rect(p,12,y,24,h-1,cvet?'#ffe19a':'#ececec','none');t(p,d,24,y+14.6,8,ink,true,true);
  const yy=para(p,r,40,y+7.2,153,5.3,true,ink,6.1);
  para(p,e,40,yy+1,153,5.0,false,muted,5.8);
 });
 t(p,'Если цифр не хватает, допиши нули слева.',12,280,4.4,muted);
 return p;
}
export const PRINT_TABLES=[
 {id:'basic',ds:[2,3,5,9,10],nums:[24,35,48,57,60,72,95,126,143,208,315,470]},
 {id:'more',ds:[4,6,8,11,25],nums:[44,72,100,125,132,176,216,250,275,312,445,616]}
];
function marks(p,x,y,yes){
 rect(p,x-4.5,y-4.5,9,9,'none','#888888');
 if(yes===true)path(p,`M${x-3} ${y}l2.1 2.7 4.3 -5.7`,answer,1.2);
 else if(yes===false)path(p,`M${x-2.6} ${y-2.6}l5.2 5.2M${x+2.6} ${y-2.6}l-5.2 5.2`,answer,1.05);
}
function table(data,withAnswers=false){
 const p=head(withAnswers?'Делится или нет: ответы':'Делится или нет',withAnswers?'Галочка означает «делится», крестик – «не делится».':'В клетке поставь галочку, если делится, и крестик, если нет.');
 const xs=[12,43,74,105,136,167,198],y0=35,hh=17,h=18.7;
 rect(p,12,y0,186,hh,'#f4f4f4');rect(p,12,y0+hh,186,h*data.nums.length);
 t(p,'Число',27.5,y0+10.8,5.6,ink,true,true);
 data.ds.forEach((d,i)=>t(p,'На '+d,xs[i+1]+15.5,y0+10.8,5.6,ink,true,true));
 for(let i=1;i<xs.length-1;i++)path(p,`M${xs[i]} ${y0}v${hh+h*data.nums.length}`);
 data.nums.forEach((n,i)=>{
  const yy=y0+hh+(i+.5)*h;t(p,n,27.5,yy+2.8,7.1,ink,true,true);
  if(i)path(p,`M12 ${yy-h/2}H198`);
  data.ds.forEach((d,j)=>marks(p,xs[j+1]+15.5,yy,withAnswers?priznak(n,d).da:undefined));
 });
 return p;
}
export const PRINT_MASKS=[
 {id:'basic',tasks:[['1*4',2],['2*3',3],['36*',5],['*60',10],['42*',9],['1*8',3],['27*',2],['*25',5],['7*2',9],['95*',10]]},
 {id:'more',tasks:[['3*2',4],['1*6',6],['10*4',8],['*21',11],['13*',25],['7*4',4],['24*',6],['5*2',8],['*53',11],['32*',25]]}
];
function masks(data,withAnswers=false){
 const p=head(withAnswers?'Подбери цифру: ответы':'Подбери цифру',withAnswers?'Сравни все подходящие цифры. Если таких нет, написано «нет».':'Все цифры вместо *. Первой цифрой не ставь 0. Если нет ответа, пиши «нет».');
 const y0=35,h=23.8;
 data.tasks.forEach(([mask,d],i)=>{
  const y=y0+i*h;rect(p,12,y,186,h-1);
  t(p,(i+1)+')',16,y+10,5.0,ink,true);
  t(p,mask,31,y+11,7.3,ink,true);
  t(p,'делится на '+d,73,y+10,5.1);
  path(p,`M${31} ${y+19.8}H193`,'#999999');
  if(withAnswers){const q=podobratCifry(mask,d);t(p,q.cifry.length?q.otvet:'нет',32,y+19.1,6.2,answer,true)}
 });
 return p;
}
export const PRINT_NABORY=['memo','memo-bw','table-basic','table-more','mask-basic','mask-more'];
export function gotovyeListyDelimost(vid){
 switch(vid){
  case 'memo':return [memo(true)];
  case 'memo-bw':return [memo(false)];
  case 'table-basic':return [table(PRINT_TABLES[0]),table(PRINT_TABLES[0],true)];
  case 'table-more':return [table(PRINT_TABLES[1]),table(PRINT_TABLES[1],true)];
  case 'mask-basic':return [masks(PRINT_MASKS[0]),masks(PRINT_MASKS[0],true)];
  case 'mask-more':return [masks(PRINT_MASKS[1]),masks(PRINT_MASKS[1],true)];
  default:throw Error('Неизвестный готовый лист.');
 }
}
// Поддержка существующего вызова листов из черновика; готовые PDF выше.
export const VIDY_DELIMOST=Object.freeze([{id:'tablica',nazvanie:'Памятка признаков'},{id:'pamyatka',nazvanie:'Памятка признаков'},{id:'zadaniya',nazvanie:'Задания с ответами'}]);
export function listyDelimost(settings={},gotovye){
 const {vid='tablica',tip='smeshannye',kolichestvo=12,posev=1,otvety=true,cvet=true,deliteli}=settings;
 if(vid==='tablica'||vid==='pamyatka')return [memo(cvet)];
 if(PRINT_NABORY.includes(vid))return gotovyeListyDelimost(vid);
 if(vid!=='zadaniya')throw Error('Выберите вид листа.');
 const qs=gotovye||zadaniyaDelimost(tip,kolichestvo,posev,deliteli);
 if(!Array.isArray(qs)||!qs.length||qs.length>60)throw Error('Нет заданий для печати.');
 function page(a,offset,answers){
  const p=head(answers?'Признаки делимости: ответы':'Признаки делимости',answers?'Проверь себя по номеру задания.':'Ответь «да», «нет» или запиши все цифры вместо *.');
  a.forEach((q,i)=>{const y=35+i*23.8;rect(p,12,y,186,22.8);t(p,(offset+i+1)+')',16,y+8,5,ink,true);para(p,q.vopros,30,y+8,163,5.1,true);path(p,`M30 ${y+19.8}H193`);if(answers)t(p,q.otvet,31,y+19,5.9,answer,true)});
  return p
 }
 const pages=[];for(let i=0;i<qs.length;i+=10)pages.push(page(qs.slice(i,i+10),i,false));
 if(otvety)for(let i=0;i<qs.length;i+=10)pages.push(page(qs.slice(i,i+10),i,true));
 return pages;
}
