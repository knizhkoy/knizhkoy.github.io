// Листы А4 и задания по квадратам, кубам, степеням и корням.
// Данные вычисляются точным движком, не из вручную заполненных таблиц.
import {kvadrat,kub,stepen,koren} from './kvadraty.js';
const SUP=['⁰','¹','²','³','⁴','⁵','⁶','⁷','⁸','⁹'];
const sup=n=>String(n).split('').map(c=>SUP[Number(c)]).join('');
const v=x=>String(x.otvet);
const square=n=>v(kvadrat(n)),cube=n=>v(kub(n)),power=(a,n)=>v(stepen(a,n)),root=n=>v(koren(n));
function task(tip,a,b){
 let uslovie,otvet,poyasnenie;
 if(tip==='kvadraty'){uslovie=a+'²';otvet=square(a);poyasnenie=a+' · '+a+' = '+otvet+'.';}
 else if(tip==='kubiki'){uslovie=a+'³';otvet=cube(a);poyasnenie=a+' · '+a+' · '+a+' = '+otvet+'.';}
 else if(tip==='stepeni'){uslovie=String(a)+sup(b);otvet=power(a,b);poyasnenie=Array(b).fill(a).join(' · ')+' = '+otvet+'.';}
 else if(tip==='korni'){const n=square(a);uslovie='√'+n;otvet=root(n);poyasnenie=a+'² = '+n+', поэтому '+uslovie+' = '+otvet+'.';}
 else throw new RangeError('Неизвестный вид задания.');
 return Object.freeze({tip,uslovie,otvet,poyasnenie});
}
const make=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const sq=make(90,i=>task('kvadraty',10+i*37%90));
const cb=make(30,i=>task('kubiki',1+i*17%30));
const pw=make(81,i=>{const j=i*37%81;return task('stepeni',2+Math.floor(j/9),2+j%9);});
const rt=make(99,i=>task('korni',1+i*37%99));
const mix=make(Math.max(sq.length,cb.length,pw.length,rt.length),i=>[sq[i],cb[i],pw[i],rt[i]].filter(Boolean)).flat().filter((q,i,a)=>a.findIndex(t=>t.uslovie===q.uslovie)===i);
export const ZADACHI_KVADRATY=Object.freeze({kvadraty:Object.freeze(sq),kubiki:Object.freeze(cb),kuby:Object.freeze(cb),stepeni:Object.freeze(pw),korni:Object.freeze(rt),smeshannye:Object.freeze(mix)});
export function zadachaKvadraty({tip='smeshannye',nomer=1}={}){
 const a=ZADACHI_KVADRATY[tip];
 if(!a||!Number.isSafeInteger(nomer)||nomer<1)throw new RangeError('Выберите вид и положительный номер задания.');
 return {...a[(nomer-1)%a.length],nomer};
}

import {shirina} from './shirina.js';
const C='#222222',G='#555555',M='#c2185b',L=12,R=198,Y='#fff0a6',B='#def7fa';
const razryady=s=>s.length>4?s.replace(/\B(?=(\d{3})+$)/g,'\u00a0'):s; // 10 000 000 000, а 4096 – слитно
const rd=n=>Math.round(n*1000)/1000;
const word=(t,x,y,size=4.6,c=C,zhirno=false)=>({t:String(t),x:rd(x),y:rd(y),size,c,sleva:true,zhirno});
const center=(t,x,y,size=4.6,c=C)=>({t:String(t),x:rd(x),y:rd(y),size,c});
const line=(x1,y1,x2,y2,lw=.25,stroke=G)=>({d:'M'+rd(x1)+' '+rd(y1)+'L'+rd(x2)+' '+rd(y2),m:[0,0,1],stroke,lw});
const box=(x,y,w,h,fill,stroke,lw=.25)=>({d:'M'+rd(x)+' '+rd(y)+'H'+rd(x+w)+'V'+rd(y+h)+'H'+rd(x)+'Z',m:[0,0,1],...(fill?{fill}:{}),...(stroke?{stroke,lw}:{})});
function head(t,sub){
 const z=Math.min(8.1,186/shirina(t,1,true));
 if(z<7)throw Error('Заголовок листа не помещается.');
 if(shirina(sub,4.6,true)>186)throw Error('Пояснение не помещается.');
 return [center(t,105,20.5,z),center(sub,105,29.5,4.6,G)];
}
function table(p,x,y,widths,rows,{h=10,size=6.5,headSize=5.5,cvet=true,blank=false,answer=false}={}){
 const w=widths.reduce((a,b)=>a+b,0),X=[x];widths.forEach(v=>X.push(X[X.length-1]+v));
 rows.forEach((row,i)=>{
  const top=y+i*h;
  if(i===0)p.push(box(x,top,w,h,cvet?Y:'#eeeeee'));
  else{
   if(cvet&&i%2===0&&!blank)p.push(box(x,top,w,h,'#f4fbfc'));
   p.push(box(x,top,widths[0],h,cvet?B:'#eeeeee'));
  }
  p.push(line(x,top,x+w,top,.3));
  X.forEach(xx=>p.push(line(xx,top,xx,top+h,.25)));
  row.forEach((t,j)=>{
    if(t===''||t===undefined)return;const s=String(t),z=i===0?headSize:size;
    if(shirina(s,z,true)>widths[j]-1.2)throw Error('Ячейка мала: '+s);
    p.push(center(s,(X[j]+X[j+1])/2,top+(h+z*.72)/2,z,answer&&i&&j?M:C));
  });
 });
 p.push(line(x,y+rows.length*h,x+w,y+rows.length*h,.3));
}
function squareTable({cvet=true,blank=false,answer=false}={}){
 const p=head(blank?'Заполни таблицу квадратов':answer?'Ответы: квадраты 10–99':'Таблица квадратов 10–99',
 blank?'Найди число по строке и столбцу. Запиши его квадрат.':'Строка – десятки, столбец – единицы. В клетке – квадрат числа.');
 const rows=[['Д/Е',...make(10,i=>i)],...make(9,i=>[(i+1)*10,...make(10,j=>blank?'':square((i+1)*10+j))])];
 table(p,L,38,[16,...make(10,()=>17)],rows,{h:24,size:6.1,headSize:5.8,cvet,blank,answer});
 return p;
}
function squareCubeTable(){
 const p=head('Квадраты и кубы чисел 1–20','Квадрат: n² = n · n. Куб: n³ = n · n · n.');
 const rows=[['Число n','Квадрат n²','Куб n³'],...make(20,i=>{const n=1+i;return[n,square(n),cube(n)];})];
 table(p,L,38,[42,69,75],rows,{h:11.4,size:7.2,headSize:5.5});
 return p;
}
function powersTable(){
 const p=head('Таблица степеней чисел 2–10','Строка – основание a, столбец – показатель n.');
 for(let k=0;k<2;k++){
  const ex=k===0?[2,3,4,5,6]:[7,8,9,10];
  const rows=[['a / n',...ex],...make(9,i=>[i+2,...ex.map(n=>razryady(power(i+2,n)))])];
  table(p,L,36+122*k,[19,...(k?[37,40,43,47]:ex.map(()=>167/ex.length))],rows,{h:11.8,size:5.8,headSize:5.5});
 }
 return p;
}
const TITLE={kvadraty:'Найди квадраты чисел',kubiki:'Найди кубы чисел',kuby:'Найди кубы чисел',stepeni:'Вычисли степени',korni:'Найди квадратные корни',smeshannye:'Квадраты, кубы, степени и корни'};
function practicePage(tasks,tip,first,ans=false,title=TITLE[tip]){
 const p=head(ans?'Ответы: '+title.toLowerCase():title,ans?'Сверь ответы после вычислений.':'Вычисли значения. Если нужно, запиши ход решения.');
 p.push(word('Имя',L,39.5,4.6),line(26,40.2,110,40.2),word('Дата',126,39.5,4.6),line(141,40.2,R,40.2));
 const rows=Math.ceil(tasks.length/2),h=235/rows;
 for(let i=0;i<tasks.length;i++){
  const t=tasks[i],x=L+(i%2)*95,y=45+Math.floor(i/2)*h;
  p.push(word(String(first+i)+')',x,y+7,4.6,C,true));
  const z=6.8,q=t.uslovie+' =',xx=x+12+shirina(q,z,true)+3,end=x+89.5;
  p.push(word(q,x+12,y+7,z,C,true));
  if(ans){
   const a=shirina(t.otvet,z,true);
   if(xx+a>end)throw Error('Ответ не помещается.');
   p.push(word(t.otvet,xx,y+7,z,M,true));
   const reason=t.poyasnenie.replace(/\.$/,'');
   if(h>=23&&shirina(reason,4.6)<=86&&reason!==t.uslovie+' = '+t.otvet)p.push(word(reason,x+2,y+17,4.6));
  }else{
   if(end-xx<9)throw Error('Мало места для ответа.');
   p.push(line(xx,y+8,end,y+8,.32));
   for(let j=17;j<h-2;j+=9)p.push(line(x+12,y+j,end,y+j,.25,'#b3b3b3'));
  }
  p.push(line(x,y+h-1,x+91,y+h-1,.17,'#dddddd'));
 }
 return p;
}
export const PECHAT_NABORY=[
 {title:'Квадраты от 2 до 19',tip:'kvadraty',tasks:make(18,i=>task('kvadraty',2+i*7%18))},
 {title:'Квадратные корни',tip:'korni',tasks:make(18,i=>task('korni',2+i*7%18))},
 {title:'Квадраты и корни',tip:'smeshannye',tasks:make(18,i=>i%2?task('korni',25+(i*17)%72):task('kvadraty',25+(i*17)%72))}
];
export function listyKvadraty(options={}){
 if(typeof options==='string')options={vid:options};
 const {vid='kvadraty',tip='smeshannye',nomer=1,kolichestvo=18,otvety=true,cvet=true}=options;
 if(vid==='kvadraty')return [squareTable({cvet})];
 if(vid==='kubiki'||vid==='kuby')return [squareCubeTable()];
 if(vid==='stepeni')return [powersTable()];
 if(vid==='pustaya')return otvety?[squareTable({blank:true,cvet:false}),squareTable({answer:true,cvet:false})]:[squareTable({blank:true,cvet:false})];
 if(vid==='uprazhneniya'){
  if(!ZADACHI_KVADRATY[tip]||!Number.isSafeInteger(kolichestvo)||kolichestvo<1||kolichestvo>30||!Number.isSafeInteger(nomer)||nomer<1)throw new RangeError('Выберите вид и количество заданий.');
  const a=options.tasks??make(kolichestvo,i=>zadachaKvadraty({tip,nomer:nomer+i}));
  if(!Array.isArray(a)||a.length<1||a.length>30)throw Error('Неверный список заданий.');
  const title=options.title??TITLE[tip];
  return otvety?[practicePage(a,tip,1,false,title),practicePage(a,tip,1,true,title)]:[practicePage(a,tip,1,false,title)];
 }
 throw new RangeError('Выберите вид листа.');
}

