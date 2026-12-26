/**
 * stolbik-list.js – генератор упражнений и листов А4, чистый ES-модуль.
 * primeryStolbik({znak,znakov,znakovB,perehod,ostatok,skolko,posev})
 *   знак +, −, ·, : (также - * × / ÷); только положительные целые.
 *   znakov и znakovB – точное число цифр обоих операндов, от 1 до 6.
 *   Второй по умолчанию: столько же цифр для +/−, одна для ·/:.
 *   В делении делитель до 3 цифр и не длиннее делимого, частное >= 1;
 *   в вычитании уменьшаемое >= вычитаемого.
 *   perehod: 'da' (хотя бы один перенос/заём), 'net' (ни одного),
 *   'lyuboy' – для +/−; ostatok с теми же значениями – для деления.
 *   Не относящиеся к действию фильтры игнорируются.
 *   skolko: 1..60, для листов только 6/9/12, по умолчанию 12.
 *   posev: целое безопасное number, по умолчанию 1; повторяемый генератор.
 * Результат примеров [{a,b,znak,otvet,ostatok}]; a,b,otvet – точные
 * десятичные строки; ostatok – строка остатка (в том числе '0') или null.
 * listyStolbik(nastroyki) -> массив листов; сначала задания, затем ответы,
 * одинаковое число страниц обоих видов; поля 10 мм, сетка ровно 5 мм.
 * Части совместимы с list.js / list-pdf.js: {d,m,fill,stroke,lw} либо
 * {t,x,y,size,c,sleva,zhirno}. Решения рисуются по результату stolbik().
 * GOTOVYE_STOLBIK (alias GOTOVYE): 20 постоянных настроек с названиями.
 */
import {stolbik} from './stolbik.js';
const fail=t=>{throw Error(t);};
const pick=(n,r)=>Math.floor(r()*n);
const rndFrom=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const signs={'+':'+','-':'−','−':'−','*':'·','·':'·','×':'·','/':':',':':':','÷':':'};
function opts(n={}){
  if(!n||typeof n!=='object'||Array.isArray(n))fail('Выбери настройки задания.');
  const znak=typeof n.znak==='string'&&Object.prototype.hasOwnProperty.call(signs,n.znak)?signs[n.znak]:null;
  if(!znak)fail('Выбери действие: +, −, · или :.');
  const znakov=n.znakov??2,znakovB=n.znakovB??(['+','−'].includes(znak)?znakov:1);
  const perehod=n.perehod??'lyuboy',ostatok=n.ostatok??'lyuboy',skolko=n.skolko??12,posev=n.posev??1;
  if(!Number.isInteger(znakov)||znakov<1||znakov>6||!Number.isInteger(znakovB)||znakovB<1||znakovB>6)fail('Выбери от 1 до 6 цифр в каждом числе.');
  if(!['da','net','lyuboy'].includes(perehod)||!['da','net','lyuboy'].includes(ostatok))fail('Выбери «с», «без» или «любые» для перехода и остатка.');
  if(!Number.isInteger(skolko)||skolko<1||skolko>60)fail('Выбери от 1 до 60 примеров.');
  if(!Number.isSafeInteger(posev))fail('Номер набора должен быть целым безопасным числом.');
  if(znak==='−'&&znakovB>znakov)fail('Вычитаемое не должно иметь больше цифр, чем уменьшаемое.');
  if(znak==='−'&&perehod==='da'&&znakov===1)fail('Для вычитания с заёмом выбери уменьшаемое из двух или более цифр.');
  if(znak===':'&&(znakovB>3||znakovB>znakov))fail('Для деления выбери делитель до трёх цифр и не длиннее делимого.');
  return {znak,znakov,znakovB,perehod,ostatok,skolko,posev,nazvanie:typeof n.nazvanie==='string'?n.nazvanie.trim():''};
}
const range=n=>[10**(n-1),10**n-1];
const randInt=(a,b,r)=>a+pick(b-a+1,r);
function carry(a,b,op){
  let c=0,yes=false;
  while(a||b){
    const x=a%10,y=b%10;
    c=op==='+'?(x+y+c>=10?1:0):(x-y-c<0?1:0);
    if(c)yes=true;
    a=Math.floor(a/10);b=Math.floor(b/10);
  }
  return yes;
}
function valid(a,b,o){
  // Для письменного счёта исключаем действия на 1 и очевидные устные случаи.
  if(o.znak==='·'&&(a<10||b<2||a%10===0||b%10===0))return false;
  if(o.znak===':'&&(b<2||Math.floor(a/b)<10||a%10===0&&b%10===0))return false;
  if(['+','−'].includes(o.znak)&&(a<10||b<10||a%10===0||b%10===0||a===b&&o.znak==='−'))return false;
  if(o.znak==='−'&&a<b||o.znak===':'&&a<b)return false;
  if(['+','−'].includes(o.znak)&&o.perehod!=='lyuboy'&&carry(a,b,o.znak)!==(o.perehod==='da'))return false;
  if(o.znak===':'&&o.ostatok!=='lyuboy'&&(a%b!==0)!==(o.ostatok==='da'))return false;
  return true;
}
function calc(a,b,znak){
  const x=BigInt(a),y=BigInt(b);
  const z=znak==='+'?x+y:znak==='−'?x-y:znak==='·'?x*y:x/y;
  return {a:String(a),b:String(b),znak,otvet:String(z),ostatok:znak===':'?String(x%y):null};
}
function shuffle(a,r){for(let i=a.length-1;i>0;i--){const j=pick(i+1,r);[a[i],a[j]]=[a[j],a[i]];}return a;}
export function primeryStolbik(nastroyki){
  const o=opts(nastroyki),r=rndFrom(o.posev),[amin,amax]=range(o.znakov),[bmin,bmax]=range(o.znakovB);
  const out=[],seen=new Set();
  const add=(a,b)=>{const k=['+','·'].includes(o.znak)?Math.min(a,b)+':'+Math.max(a,b):a+':'+b;if(!seen.has(k)){seen.add(k);out.push(calc(a,b,o.znak));}};
  // При маленьком пространстве вариантов точный перебор гарантирует,
  // что не обещаем 60 различных примеров там, где их существует меньше.
  if((amax-amin+1)*(bmax-bmin+1)<=10000){
    const candidates=[];
    for(let a=amin;a<=amax;a++)for(let b=bmin;b<=bmax;b++)if(valid(a,b,o))candidates.push([a,b]);
    shuffle(candidates,r);
    if(candidates.length<o.skolko)fail('Для этих настроек есть только '+candidates.length+' разных примеров. Уменьши их число или измени настройки.');
    for(const [a,b] of candidates){add(a,b);if(out.length===o.skolko)break;}
    if(out.length<o.skolko)fail('Для этих настроек слишком мало разных примеров. Измените настройки.');
    return out;
  }
  for(let attempt=0;out.length<o.skolko&&attempt<30000;attempt++){
    let a,b;
    if(o.znak===':'){
      b=randInt(bmin,bmax,r);
      const withRest=o.ostatok==='da'||o.ostatok==='lyuboy'&&pick(2,r)===1;
      if(withRest&&b===1)continue;
      const rest=withRest?randInt(1,b-1,r):0;
      const low=Math.max(1,Math.ceil((amin-rest)/b)),high=Math.floor((amax-rest)/b);
      if(low>high)continue;
      a=randInt(low,high,r)*b+rest;
    }else{
      a=randInt(amin,amax,r);b=randInt(bmin,bmax,r);
    }
    if(valid(a,b,o))add(a,b);
  }
  if(out.length!==o.skolko)fail('Не удалось собрать достаточно разных примеров. Уменьши их число или измени настройки.');
  return out;
}
const INK='#222222',MUTED='#555555',GRID='#c7d8e7';
const f=n=>Number(n.toFixed(3));
const text=(t,x,y,size=4.5,sleva=false,zhirno=false,c=INK)=>({t,x:f(x),y:f(y),size:f(size),c,sleva,zhirno});
const path=(d,lw=.3,stroke=INK)=>({d,m:[0,0,1],fill:'none',stroke,lw});
const line=(x,y,X,Y,lw=.3,c=INK)=>path('M'+f(x)+' '+f(y)+'L'+f(X)+' '+f(Y),lw,c);
function grid(x,y,cols,rows){
  let d='';for(let i=0;i<=cols;i++)d+='M'+f(x+i*7)+' '+f(y)+'V'+f(y+rows*7);
  for(let j=0;j<=rows;j++)d+='M'+f(x)+' '+f(y+j*7)+'H'+f(x+cols*7);
  return path(d,.15,GRID);
}
const titleName={'+':'Сложение в столбик','−':'Вычитание в столбик','·':'Умножение в столбик',':':'Деление в столбик'};
function fitTitle(s,x,y,w,size){const fs=Math.min(size,w/(Math.max(1,s.length)*.78));if(fs<4)fail('Название листа слишком длинное.');return text(s,x,y,fs);}
function header(o,answer){
  const title=titleName[o.znak]+(answer?': ответы':'');
  const type=o.znak==='+'||o.znak==='−'?(o.perehod==='da'?'с переходом':o.perehod==='net'?'без перехода':'разные случаи'):o.znak===':'?(o.ostatok==='da'?'с остатком':o.ostatok==='net'?'без остатка':'разные случаи'):'разные множители';
  const desc=answer?'Сверь ответ и запись столбиком.':'Цифр в числах: '+o.znakov+' и '+o.znakovB+'; '+type+'. Запиши столбиком.';
  const out=[fitTitle(title,105,18,185,7.5),fitTitle(desc,105,26,185,4.6)];
  if(!answer)out.push(text('Имя',12,35,4.5,true),line(25,35.6,111,35.6,.3,MUTED),text('Дата',120,35,4.5,true),line(133,35.6,198,35.6,.3,MUTED));
  return out;
}
function prep(q){
  const g=stolbik(q.a,q.znak,q.b,{rezhim:'ostatok'});
  if(g.otvet!==q.otvet||g.ostatok!==q.ostatok)fail('Не совпали вычисленные ответы.');
  let minX=0,minY=0,maxX=0,maxY=0;
  for(const k of g.kletki){minX=Math.min(minX,k.x);minY=Math.min(minY,k.y);maxX=Math.max(maxX,k.x+1);maxY=Math.max(maxY,k.y+1);}
  for(const l of g.linii){minX=Math.min(minX,l.x1,l.x2);minY=Math.min(minY,l.y1,l.y2);maxX=Math.max(maxX,l.x1,l.x2);maxY=Math.max(maxY,l.y1,l.y2);}
  const expr=q.a+' '+q.znak+' '+q.b,otv='Ответ: '+q.otvet+(q.ostatok!==null&&q.ostatok!=='0'?' (ост. '+q.ostatok+')':'');
  return {...q,g,minX,minY,w:maxX-minX,h:maxY-minY,expr,otv};
}
function draw(p,x,y){
  const out=[],dx=x+7-p.minX*7,dy=y+7-p.minY*7;
  for(const l of p.g.linii)out.push(line(dx+l.x1*7,dy+l.y1*7,dx+l.x2*7,dy+l.y2*7,.55,INK));
  for(const k of p.g.kletki){
    const t=k.vid==='znak'&&k.t==='·'&&k.y!==0?'×':String(k.t);
    out.push(text(t,dx+(k.x+.5)*7,dy+(k.y+.5)*7+2,k.vid==='perenos'||k.vid==='zaem'?4.6:7,false,k.vid==='otvet',k.vid==='otvet'?'#c2185b':k.vid==='perenos'||k.vid==='zaem'?MUTED:INK));
  }
  return out;
}
function makeLayout(tasks){
  const x0=12,y0=43,W=186,H=242,gapX=5,gapY=5;
  const cols=Math.max(8,...tasks.map(p=>p.w+2)),rows=Math.max(7,...tasks.map(p=>p.h+2));
  // Заголовок примера и строка ответа остаются ≥4 мм, без масштабирования.
  const textW=Math.max(...tasks.flatMap((p,i)=>[14+p.expr.length*4.5*.78,p.otv.length*4.2*.78]));
  const bw=Math.max(cols*7,textW)+2,bh=8+rows*7+8;
  const across=Math.min(3,Math.floor((W+gapX)/(bw+gapX))),down=Math.floor((H+gapY)/(bh+gapY));
  if(across<1||down<1)fail('Столбик не помещается на листе А4.');
  const cw=(W-(across-1)*gapX)/across;
  return {x0,y0,gapX,gapY,across,down,cw,bh,cols,rows,per:across*down};
}
function sheet(tasks,o,layout,answer,offset){
  const out=header(o,answer);
  tasks.forEach((p,i)=>{
    const {x0,y0,gapX,gapY,across,cw,bh,cols,rows}=layout;
    const x=x0+(i%across)*(cw+gapX),y=y0+Math.floor(i/across)*(bh+gapY);
    const gx=x+(cw-cols*7)/2,gy=y+7;
    out.push(text((offset+i+1)+')',x+1,y+4.7,4.5,true,true),text(p.expr,x+15,y+4.7,4.5,true,true));
    out.push(grid(gx,gy,cols,rows));
    if(answer){
      out.push(...draw(p,gx,gy));
      out.push(text(p.otv,x+1,gy+rows*7+5,4.2,true,true));
    }
  });
  out.push(text('книжкой.рф',189,290,3.5,false,false,MUTED));
  return out;
}
export function listyStolbik(nastroyki){
  const o=opts(nastroyki);
  if(![6,9,12].includes(o.skolko))fail('Для печатных листов выбери 6, 9 или 12 примеров.');
  const tasks=primeryStolbik(o).map(prep),layout=makeLayout(tasks);
  const groups=Array.from({length:Math.ceil(tasks.length/layout.per)},(_,i)=>tasks.slice(i*layout.per,(i+1)*layout.per));
  return [...groups.map((g,i)=>sheet(g,o,layout,false,i*layout.per)),...groups.map((g,i)=>sheet(g,o,layout,true,i*layout.per))];
}
const raw=[
 ['Сложение двузначных без перехода','+',2,2,'net','lyuboy',12],
 ['Сложение двузначных с переходом','+',2,2,'da','lyuboy',12],
 ['Сложение трёхзначных с переходом','+',3,3,'da','lyuboy',12],
 ['Сложение пятизначных чисел','+',5,5,'lyuboy','lyuboy',9],
 ['Вычитание двузначных без заёма','−',2,2,'net','lyuboy',12],
 ['Вычитание двузначных с заёмом','−',2,2,'da','lyuboy',12],
 ['Вычитание трёхзначных без заёма','−',3,3,'net','lyuboy',12],
 ['Вычитание трёхзначных с заёмом','−',3,3,'da','lyuboy',12],
 ['Вычитание четырёхзначных с заёмом','−',4,3,'da','lyuboy',9],
 ['Вычитание шестизначных чисел','−',6,6,'lyuboy','lyuboy',6],
 ['Умножение двузначного на однозначное','·',2,1,'lyuboy','lyuboy',12],
 ['Умножение трёхзначного на однозначное','·',3,1,'lyuboy','lyuboy',12],
 ['Умножение трёхзначного на двузначное','·',3,2,'lyuboy','lyuboy',9],
 ['Умножение четырёхзначного на трёхзначное','·',4,3,'lyuboy','lyuboy',6],
 ['Деление двузначного на однозначное без остатка',':',2,1,'lyuboy','net',12],
 ['Деление трёхзначного на однозначное с остатком',':',3,1,'lyuboy','da',9],
 ['Деление на двузначное без остатка',':',4,2,'lyuboy','net',9],
 ['Деление на трёхзначное с остатком',':',6,3,'lyuboy','da',6]
];
export const GOTOVYE_STOLBIK=Object.freeze(raw.map(([nazvanie,znak,znakov,znakovB,perehod,ostatok,skolko],i)=>Object.freeze({
 id:'stolbik-'+String(i+1).padStart(2,'0'),nazvanie,znak,znakov,znakovB,perehod,ostatok,skolko,posev:314159+(i+1)*7919
})));
export const GOTOVYE=GOTOVYE_STOLBIK;


// Готовые наборы: 8 примеров с одинаковой геометрией на листе заданий и ответов.
const PAPER='#222222',ANS='#c2185b';
const txt=(t,x,y,size=4.6,sleva=false,zhirno=false,c=PAPER)=>({t,x,y,size,sleva,zhirno,c});
const seg=(d,stroke=PAPER,lw=.3)=>({d,m:[0,0,1],stroke,lw,fill:'none'});
function setGrid(x,y,w,h,c){
 let d='';for(let i=0;i<=w;i++)d+='M'+(x+i*7)+' '+y+'V'+(y+h*7);
 for(let j=0;j<=h;j++)d+='M'+x+' '+(y+j*7)+'H'+(x+w*7);
 return seg(d,c,.18);
}
const rowsToTasks=rows=>rows.map(([a,znak,b])=>{
 const g=stolbik(a,znak,b,znak===':'&&[a,b].some(x=>x.includes(','))?{rezhim:'desyatichnaya',znakov:4}:{rezhim:'ostatok'});
 return{a,b,znak,g,w:Math.max(...g.kletki.map(k=>k.x+1),...g.linii.flatMap(l=>[l.x1,l.x2])),h:Math.max(...g.kletki.map(k=>k.y+1),...g.linii.flatMap(l=>[l.y1,l.y2]))};
});
const pair=(a,z,b)=>[String(a),z,String(b)];
export const NABORY_STOLBIK=[
 {id:'slozhenie-i-vychitanie',nazvanie:'Сложение и вычитание',section:'slozhenie',rows:[['487','+','236'],['358','+','174'],['689','+','257'],['765','+','389'],['532','−','178'],['1000','−','467'],['843','−','297'],['607','−','358']]},
 {id:'umnozhenie-na-odnoznachnoe',nazvanie:'Умножение на однозначное',section:'umnozhenie',rows:[[247,'·',6],[368,'·',7],[483,'·',5],[629,'·',8],[754,'·',3],[806,'·',4],[917,'·',9],[293,'·',7]].map(r=>pair(...r))},
 {id:'umnozhenie-na-dvuznachnoe',nazvanie:'Умножение на двузначное',section:'umnozhenie',rows:[[36,'·',24],[47,'·',28],[58,'·',37],[64,'·',29],[79,'·',42],[83,'·',56],[92,'·',34],[67,'·',48]].map(r=>pair(...r))},
 {id:'delenie-na-odnoznachnoe',nazvanie:'Деление на однозначное',section:'delenie',rows:[[936,4],[735,5],[864,6],[952,7],[816,8],[927,9],[756,3],[824,4]].map(([a,b])=>pair(a,':',b))},
 {id:'delenie-s-ostatkom',nazvanie:'Деление с остатком',section:'delenie',rows:[[937,4],[738,5],[869,6],[957,7],[819,8],[932,9],[758,3],[827,4]].map(([a,b])=>pair(a,':',b))},
 {id:'delenie-na-dvuznachnoe',nazvanie:'Деление на двузначное',section:'delenie',rows:[[336,14],[456,19],[572,22],[825,25],[672,21],[912,24],[744,31],[936,39]].map(([a,b])=>pair(a,':',b))},
 {id:'desyatichnye-drobi',nazvanie:'Десятичные дроби',section:'desyatichnye',rows:[['45,7','+','6,85'],['8,93','+','7,8'],['16,4','−','5,87'],['9,02','−','4,56'],['2,4','·','3'],['12,4','·','2'],['8,4',':','1,2'],['12,6',':','1,4']]}
];
function drawSolution(p,x,y,ansColor=ANS){
 const out=[];
 for(const l of p.g.linii)out.push(seg('M'+(x+l.x1*7)+' '+(y+l.y1*7)+'L'+(x+l.x2*7)+' '+(y+l.y2*7),PAPER,.42));
 for(const k of p.g.kletki)out.push(txt(k.vid==='znak'&&k.t==='·'&&k.y!==0?'×':String(k.t),x+(k.x+.5)*7,y+(k.y+.5)*7+2,k.vid==='zaem'||k.vid==='perenos'?4.6:7,false,k.vid==='otvet',k.vid==='otvet'?ansColor:PAPER));
 return out;
}
function exerciseSheets(name,rows,cvet=true){
 const tasks=rowsToTasks(rows);
 const heights=Array.from({length:Math.ceil(tasks.length/2)},(_,i)=>Math.max(...tasks.slice(2*i,2*i+2).map(p=>p.h),4));
 const required=heights.reduce((s,h)=>s+h*7+10,0);
 if(required>244)throw Error('Не помещаются 8 столбиков.');
 let reserve=244-required;for(let i=0;reserve>=7;i=(i+1)%heights.length){heights[i]++;reserve-=7;}
 const extra=reserve/heights.length;
 return [false,true].map(answer=>{
 const p=[txt(name+(answer?' – ответы':''),105,18,7.2,false,true),txt(answer?'Сверь запись и ответ.':'Реши столбиком. Проверь обратным действием.',105,26,4.6)];
 if(!answer)p.push(txt('Имя __________________________',12,34,4.5,true));
 const gc=cvet?'#b4cce1':'#b6b6b6';
 let y=40;
 for(let i=0;i<heights.length;i++){
 const h=heights[i];
 for(let j=0;j<2;j++){
 const n=i*2+j,q=tasks[n];if(!q)continue;
 const x=j?108:12,w=12;
 p.push(txt((n+1)+')',x,y+5,6.25,true,true),txt(q.a+' '+q.znak+' '+q.b,x+14,y+5,6.25,true,true));
 p.push(setGrid(x,y+8,w,h,gc));
 if(answer)p.push(...drawSolution(q,x+(Math.floor(Math.max(0,w-q.w)/2))*7,y+8,cvet?ANS:ANS));
 }
 y+=h*7+10+extra;
 }
 return p;
 });
}
export function gotovyeListyStolbik(id,cvet=true){
 const n=NABORY_STOLBIK.find(x=>x.id===id);if(!n)throw Error('Нет такого набора.');
 return exerciseSheets(n.nazvanie,n.rows,cvet);
}
export function pamyatkaStolbik(cvet=true){
 const samples=rowsToTasks([['487','+','236'],['532','−','178'],['36','·','24'],['936',':','4']]);
 const labels=['Сложение','Вычитание','Умножение','Деление'];
 const rules=[
 ['Запиши единицы под единицами.','Складывай справа налево.','7 + 6 = 13: пиши 3, перенеси 1.','8 + 3 + 1 = 12: пиши 2.','4 + 2 + 1 = 7.','487 + 236 = 723','Проверка: 723 − 236 = 487.'],
 ['Вычитай справа налево.','Если цифры не хватает, займи','из старшего разряда.','12 − 8 = 4, осталось 2 десятка.','12 − 7 = 5, осталось 4 сотни.','4 − 1 = 3.','532 − 178 = 354','Проверка: 354 + 178 = 532.'],
 ['Умножай на каждую цифру.','36 · 4 = 144.','36 · 20 = 720.','Строчку десятков сдвинь влево.','Сложи: 144 + 720 = 864.','Проверка: 864 : 24 = 36.'],
 ['Выбери неполное делимое.','9 : 4 = 2 (ост. 1), сносим 3.','13 : 4 = 3 (ост. 1), сносим 6.','16 : 4 = 4. Частное 234.','936 : 4 = 234.','Проверка: 234 · 4 = 936.']
 ];
 const c=cvet?'#1f5fae':PAPER,p=[txt('Как решать столбиком',105,20,8,false,true,c),txt('Четыре действия с примерами.',105,29,4.6)];
 for(let i=0;i<4;i++){
 const x=i%2?108:12,y=i<2?44:151,q=samples[i];
 p.push(txt(labels[i],x,y,6.4,true,true,c));
 const gx=x,gy=y+7;p.push(setGrid(gx,gy,12,q.h,cvet?'#b4cce1':'#b6b6b6'),...drawSolution(q,gx+Math.floor((12-q.w)/2)*7,gy,cvet?ANS:PAPER));
 rules[i].forEach((r,j)=>p.push(txt(r,x,gy+q.h*7+8+j*7,4.65,true,j===rules[i].length-1)));
 }
 // Нижний край памятки занят проверкой.
 p.push(txt('Проверяй обратным действием: + и −, · и :.',105,281,4.6,false,true,c));
 return [p];
}

