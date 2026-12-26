// Листы А4: сами части, общая подпись добавляется сборщиком sheet.
import {STRANY,REGIONS,vybor,sortStrany,rndPosev,mesh} from './strany.js';
import {shirina} from './shirina.js';
const C={ink:'#222222',grey:'#717171',pink:'#c2185b',line:'#a8a8a8',blue:'#e3f2fb',yellow:'#fff2c2'};
const t=(text,x,y,size=5,{left=true,bold=false,c=C.ink}={})=>({t:String(text),x,y,size,c,sleva:left,zhirno:bold});
const mid=(text,x,y,size=5,c=C.ink)=>t(text,x,y,size,{left:false,bold:true,c});
const rect=(x,y,w,h,fill='none',stroke=C.line,lw=.25)=>({d:`M${x} ${y}h${w}v${h}h-${w}z`,m:[0,0,1],fill,stroke,lw});
const line=(x,y,x2,y2,c=C.line,lw=.3)=>({d:`M${x} ${y}L${x2} ${y2}`,m:[0,0,1],stroke:c,lw});
const heading=(title,sub)=>[mid(title,105,20,Math.min(8,186/shirina(title,1,true))),mid(sub,105,29,4.6)];
const named=()=>[t('Имя:',12,39,4.6),line(25,40,112,40),t('Дата:',123,39,4.6),line(137,40,198,40)];
function wrap(s,w,size,bold=false){const out=[];let str='';for(const x of s.split(/\s+/)){const a=str?str+' '+x:x;if(str&&shirina(a,size,bold)>w){out.push(str);str=x;}else str=a;}if(str)out.push(str);return out;}
const fit=(s,w,max)=>Math.min(max,w/shirina(s,1,true));
function shortCap(q){
 if(q.kod==='NR')return 'Ярен (адм. центр)';
 if(q.kod==='IL')return 'Иерусалим (заявленная)';
 if(q.kod==='PS')return 'Восточный Иерусалим (заявленная)';
 if(q.kod==='CH')return 'Берн (федеральный город)';
 if(q.kod==='GQ')return 'Сьюдад-де-ла-Пас (с 2026 г.)';
 if(q.kod==='ID')return 'Джакарта (готовится перенос)';
 return q.stolicy.join(', ');
}
export function tablStrany(region,cvet=true){
 if(!REGIONS.includes(region))throw Error('Выберите часть света.');
 const rows=sortStrany(vybor(region)),pages=Math.ceil(rows.length/20),out=[];let i=0;
 for(let p=0;p<pages;p++){
  const n=Math.ceil((rows.length-i)/(pages-p));const chunk=rows.slice(i,i+n);
  const a=heading(region,'Страны и столицы: '+(i+1)+'–'+(i+n)+' из '+rows.length);
  a.push(rect(12,35,186,11,cvet?C.yellow:'#eee'),mid('Страна',54,42,5.5),mid('Столица',147,42,5.5),line(96,35,96,46));
  const per=chunk.map(q=>[wrap(q.nazvanie,80,5.4,true),wrap(shortCap(q),96,5.2)]);
  const mins=per.map(([l,r])=>Math.max(9,Math.max(l.length,r.length)*6+3));
  const sum=mins.reduce((n,v)=>n+v,0),extra=(233-sum)/chunk.length;
  if(extra<0)throw Error('Строки не помещаются.');
  let y=46;
  chunk.forEach((q,j)=>{
   const [l,r]=per[j],h=mins[j]+extra;
   a.push(rect(12,y,186,h,cvet&&j%2===0?'#f1f8fc':'#fff'),line(96,y,96,y+h));
   l.forEach((s,k)=>a.push(t(s,15,y+h/2+(k-(l.length-1)/2)*6+1.8,5.4,{bold:true})));
   r.forEach((s,k)=>a.push(t(s,99,y+h/2+(k-(r.length-1)/2)*6+1.8,5.2)));
   y+=h;
  });
  out.push(a);i+=n;
 }return out;
}
const kartochki=sortStrany(vybor('vse',1));
export function kartochkiStrany(){
 const out=[];
 for(let page=0;page<5;page++){
  const rows=kartochki.slice(page*8,page*8+8);
  for(const back of [false,true]){
   const a=heading('Карточки: страны и столицы',back?'Оборот. Печатай по длинному краю.':'Лицевая сторона. Вырежи и проверь себя.');
   rows.forEach((q,i)=>{
    const col=back?1-i%2:i%2,row=Math.floor(i/2),x=12+93*col,y=38+60*row;
    a.push(rect(x,y,93,60,'#fff',C.grey,.3),t((page*8+i+1)+')',x+3,y+7,4.6,{c:C.grey}));
    const name=back?q.stolicy[0]:q.nazvanie;
    const lines=wrap(name,83,7,true);lines.forEach((s,j)=>a.push(mid(s,x+46.5,y+31+(j-(lines.length-1)/2)*8,fit(s,83,7))));
    a.push(mid(back?'Столица':'Страна',x+46.5,y+51,4.4,C.grey));
   });
   out.push(a);
  }
 }return out;
}
export const BUKVY=['А','Б','В','Г','Д','Е','Ж','З','И','К','Л','М'];
const selected=(step=1,seed=101)=>mesh(vybor('vse',step===1?1:'vse',true).filter(q=>q.stolicy.length===1&&!['CH','NL','NR','GQ'].includes(q.kod)),rndPosev(seed)).slice(0,12);
export function paryStrany(step=1){
 const rows=selected(step,step===1?33:76),old=rows.map(q=>q.stolicy[0]);
 let right=mesh(old,rndPosev(240+step));
 // Перестановка без ответов на одной строке.
 for(let i=0;i<right.length;i++)if(right[i]===old[i]){
  const j=right.findIndex((v,k)=>k!==i&&v!==old[i]&&old[k]!==right[i]);
  if(j>=0)[right[i],right[j]]=[right[j],right[i]];
 }
 return {rows,right,answers:rows.map(q=>BUKVY[right.indexOf(q.stolicy[0])])};
}
export function zadachiPary(step=1){
 const {rows,right,answers}=paryStrany(step);
 return [false,true].map(ans=>{
 const a=[...heading(ans?'Соедини пары: ответы':'Соедини страну и столицу','Уровень '+step+'. '+(ans?'Сверь буквы у номеров.':'Проведи линии между названиями.')),...named()];
 for(let i=0;i<rows.length;i++){
  const y=52+i*19.5, q=rows[i],l=wrap(q.nazvanie,57,5.6,true),r=wrap(right[i],57,5.6,true);
  a.push(rect(12,y-6,76,18,'#fff'),rect(122,y-6,76,18,'#fff'),t((i+1)+')',15,y+4.8,4.8,{bold:true}),t(BUKVY[i]+')',125,y+4.8,4.8,{bold:true}));
  l.forEach((s,j)=>a.push(t(s,28,y+4.9+(j-(l.length-1)/2)*6,5.6,{bold:true})));
  r.forEach((s,j)=>a.push(t(s,138,y+4.9+(j-(r.length-1)/2)*6,5.6,{bold:true})));
  if(ans)a.push(mid(answers[i],105,y+5.2,6.2,C.pink));
  else a.push(line(88,y+3,91,y+3,C.ink,.5),line(119,y+3,122,y+3,C.ink,.5));
 }return a;});
}
export function zadachiVpisat(step=1){
 const rows=selected(step,step===1?511:742);
 return [false,true].map(ans=>{
 const a=[...heading(ans?'Впиши столицу: ответы':'Впиши столицу','Уровень '+step+'. '+(ans?'Сверь названия.':'Напиши столицу каждой страны.')),...named()];
 rows.forEach((q,i)=>{
  const y=47+i*19.5;
  a.push(rect(12,y,186,18),t((i+1)+')',15,y+10.9,5.2,{bold:true}));
  const parts=wrap(q.nazvanie,83,5.8,true);
  parts.forEach((s,j)=>a.push(t(s,28,y+11+(j-(parts.length-1)/2)*6,5.8,{bold:true})));
  if(ans)a.push(t(q.stolicy[0],117,y+11,fit(q.stolicy[0],78,5.8),{c:C.pink,bold:true}));
  else a.push(line(116,y+13,194,y+13,C.grey));
 });return a;});
}
export function listyStrany({vid='tablica',region='Европа',cvet=true,uroven=1}={}){
 if(vid==='tablica')return tablStrany(region,cvet);
 if(vid==='vse')return REGIONS.flatMap(r=>tablStrany(r,cvet));
 if(vid==='kartochki')return kartochkiStrany();
 if(vid==='pary')return zadachiPary(uroven);
 if(vid==='vpisat')return zadachiVpisat(uroven);
 if(vid==='trenirovka')return [zadachiPary(1),zadachiPary(2),zadachiVpisat(1),zadachiVpisat(2)].map(x=>x[0]).concat([zadachiPary(1),zadachiPary(2),zadachiVpisat(1),zadachiVpisat(2)].map(x=>x[1]));
 throw Error('Неизвестный вид листа.');
}
