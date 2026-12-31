import {RAMKI,FON,POLYA,LISTY,nastroyki,podpisy,kartinka} from './portfolio.js';
import {shirina} from './shirina.js';
import {vSvg} from './list.js';

const T=(t,x,y,size=4.6,zhirno=false,sleva=true)=>({t:String(t),x,y,size,zhirno,sleva});
const L=(x,y,x2,y2)=>({d:'M'+x+' '+y+'L'+x2+' '+y2,m:[0,0,1],stroke:'#888888',lw:.35});
const B=(x,y,w,h)=>({d:'M'+x+' '+y+'H'+(x+w)+'V'+(y+h)+'H'+x+'Z',m:[0,0,1],stroke:'#888888',lw:.45});
function razbit(s,w,size){
 const out=[]; let cur='';
 for(const c of s){
  if(cur&&shirina(cur+c,size)>w){out.push(cur.trim());cur='';}
  cur+=c;
 } if(cur.trim())out.push(cur.trim());
 return out;
}
function zag(p,t,x,r,y){let sz=7.8; if(shirina(t,sz,true)>r-x-2)sz=Math.max(7,(r-x-2)*sz/shirina(t,sz,true));p.push(T(t,(x+r)/2,y,sz,true,false));}
function rasp(p,labels,x,r,top,bottom,lines=1){
 const h=(bottom-top)/labels.length;
 labels.forEach((s,i)=>{
   const y=top+i*h;p.push(T(s,x,y+5.3,4.6,true));
   for(let j=1;j<=lines;j++)p.push(L(x,y+7+(h-9)*j/lines,r,y+7+(h-9)*j/lines));
 });
}
function tablo(p,headers,ratios,rows,x,r,top,bottom,values=[]){
 const xs=[x];ratios.forEach(a=>xs.push(xs[xs.length-1]+(r-x)*a));
 const hh=14,h=(bottom-top-hh)/rows;
 p.push(B(x,top,r-x,bottom-top));
 for(let i=1;i<xs.length-1;i++)p.push(L(xs[i],top,xs[i],bottom));
 p.push(L(x,top+hh,r,top+hh));
 for(let i=1;i<rows;i++)p.push(L(x,top+hh+i*h,r,top+hh+i*h));
 headers.forEach((s,i)=>{const ch=razbit(s,xs[i+1]-xs[i]-4,4.4);ch.forEach((q,j)=>p.push(T(q,(xs[i]+xs[i+1])/2,top+5.8+j*5.1,4.4,true,false)));});
 values.forEach((s,i)=>p.push(T(s,x+2,top+hh+i*h+h*.68,4.4)));
}
function portfolioPage(i,o){
 const {ramka,vid,data}=o;
 const [x,t,r,b]=ramka.box; const w=r-x;
 const p=[];
 zag(p,LISTY[i],x,r,t+8);
 const top=t+15,bot=b-1;
 if(i===0){
  const ph=32,px=(x+r)/2-23;
  p.push(T(vid==='doshkolnik'?'Дошкольника':'Ученика',(x+r)/2,t+17,5.1,true,false));
  p.push(B(px,t+22,46,ph),T('Фото или рисунок',(x+r)/2,t+39,4.4,false,false));
  const rowsTop=t+57,row=(bot-rowsTop)/6;
  podpisy(vid).forEach((s,j)=>{
   const yy=rowsTop+j*row,name=data[POLYA[j]];
   p.push(T(s,x,yy+4.6,4.4,true));
   const z=razbit(name,w-2,4.4);
   z.forEach((q,k)=>p.push(T(q,x+1,yy+10.4+k*5.8,4.4)));
   p.push(L(x,yy+row-1,r,yy+row-1));
  });
 } else if(i===1){
  p.push(B((x+r)/2-31,top,62,48),T('Мой портрет',(x+r)/2,top+25,4.6,false,false));
  rasp(p,['Мне … лет','У меня хорошо получается','Я люблю','Моя мечта'],x,r,top+53,bot);
 } else if(i===2){
  rasp(p,['Кто в моей семье','Что мы любим делать вместе','Наши традиции'],x,r,top,top+(bot-top)*.48);
  const yy=top+(bot-top)*.49;p.push(T('Нарисуй свою семью',x,yy+5,4.6,true),B(x,yy+8,w,bot-yy-8));
 } else if(i===3)rasp(p,['Мои друзья','Как мы познакомились','Что мы делаем вместе','За что я ценю друзей'],x,r,top,bot,2);
 else if(i===4)rasp(p,['Моё любимое дело','Мои любимые игры',vid==='doshkolnik'?'Что я делаю в свободное время':'Что я делаю после уроков' , 'Что я хочу попробовать'],x,r,top,bot,2);
 else if(i===5)tablo(p,['Время дня','Что я делаю'],[.34,.66],5,x,r,top,bot,['Утро','День','После обеда','Вечер','Перед сном']);
 else if(i===6)tablo(p,['Месяц','Чем я горжусь'],[.31,.69],12,x,r,top,bot,['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь']);
 else if(i===7)tablo(p,['Дата','Моё достижение'],[.25,.75],6,x,r,top,bot);
 else if(i===8){
  const h=(bot-top-10)/2;
  p.push(T('Приклей фото или нарисуй поделку',x,top+5,4.4,true),B(x,top+8,w,h-8));
  p.push(T('Что я сделал',x,top+h+5,4.6,true),B(x,top+h+8,w,bot-top-h-8));
 } else if(i===9)tablo(p,['Название книги','Что запомнилось'],[.47,.53],5,x,r,top,bot);
 else if(i===10)rasp(p,['Чему я хочу научиться','Что я для этого сделаю','Кто может помочь','Как я пойму, что получилось'],x,r,top,bot,2);
 else if(i===11)rasp(p,['От семьи','От друзей',vid==='doshkolnik'?'От воспитателя':'От учителя'],x,r,top,bot,3);
 return p;
}
export function listyPortfolio(o={}){const n=nastroyki(o);return LISTY.map((_,i)=>portfolioPage(i,n));}
export const fonPortfolio=(id,href)=>kartinka(id)?'<image href="'+href+'" x="'+FON.x+'" y="'+FON.y+'" width="'+FON.w+'" height="'+FON.h+'"/>':'';
export function svgPortfolio(p,id,href){return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 297"><rect width="210" height="297" fill="#fff"/>'+fonPortfolio(id,href)+vSvg(p)+'</svg>';}
export function proveritRazmery(o={}){
 const n=nastroyki(o),[x,t,r,b]=n.ramka.box, lists=listyPortfolio(o),err=[];
 lists.forEach((parts,i)=>{
  const rects=parts.filter(q=>q.t).map(q=>{const w=shirina(q.t,q.size,!q.sleva||q.zhirno),l=q.sleva?q.x:q.x-w/2;return {l,r:l+w,t:q.y-q.size*.96,b:q.y+q.size*.22,s:q.t,size:q.size};});
  for(const q of rects)if(q.l<x-.01||q.r>r+.01||q.t<t-.01||q.b>b+.01||q.size<4.4)err.push([i,q.s,'граница',q]);
  for(let j=0;j<rects.length;j++)for(let k=j+1;k<rects.length;k++){const a=rects[j],c=rects[k];if(Math.min(a.r,c.r)-Math.max(a.l,c.l)>.1&&Math.min(a.b,c.b)-Math.max(a.t,c.t)>.1)err.push([i,a.s,c.s,'наезд']);}
 });
 return err;
}
