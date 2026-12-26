// Формат частей листа соответствует общему engine/list.js. Движок вычислений не изменяется.
import {prostyeMnozhiteli,deliteli,prostoe,nod,nok,priznaki} from './nod-nok.js';
export const RULES=[
 ['2','Последняя цифра чётная.','148: последняя цифра 8.'],
 ['3','Сумма цифр делится на 3.','123: 1 + 2 + 3 = 6.'],
 ['4','Число из двух последних цифр делится на 4.','316: 16 : 4 = 4.'],
 ['5','Последняя цифра 0 или 5.','175: последняя цифра 5.'],
 ['6','Число делится и на 2, и на 3.','126: 6 чётная, 1 + 2 + 6 = 9.'],
 ['8','Число из трёх последних цифр делится на 8.','1128: 128 : 8 = 16.'],
 ['9','Сумма цифр делится на 9.','729: 7 + 2 + 9 = 18.'],
 ['10','Последняя цифра 0.','230: последняя цифра 0.'],
 ['11','Разность сумм цифр через одну кратна 11.','121: (1 + 1) − 2 = 0.'],
 ['25','Две последние цифры: 00, 25, 50 или 75.','475: 75 : 25 = 3.']
];
export const primesTo=n=>Array.from({length:n-1},(_,i)=>i+2).filter(n=>prostoe(n).da);
export const GOTOVYE_NABORY=[
 {vid:'div-2-5-10',nazvanie:'Делимость на 2, 5, 10',tip:'priznak',ds:[2,5,10],posev:5101},
 {vid:'div-3-9',nazvanie:'Делимость на 3 и 9',tip:'priznak',ds:[3,9],posev:5102},
 {vid:'div-4-8-25',nazvanie:'Делимость на 4, 8, 25',tip:'priznak',ds:[4,8,25],posev:5103},
 {vid:'div-6-11',nazvanie:'Делимость на 6 и 11',tip:'priznak',ds:[6,11],posev:5104},
 {vid:'factor-small',nazvanie:'Разложение чисел до 100',tip:'mnozhiteli',limit:100,posev:5105},
 {vid:'factor-large',nazvanie:'Разложение чисел до 1000',tip:'mnozhiteli',limit:1000,posev:5106},
 {vid:'divisors',nazvanie:'Все делители числа',tip:'deliteli',posev:5107},
 {vid:'prime',nazvanie:'Простые и составные числа',tip:'prostoe',posev:5108},
 {vid:'nod-two',nazvanie:'НОД двух чисел',tip:'nod',many:false,posev:5109},
 {vid:'nod-many',nazvanie:'НОД трёх и четырёх чисел',tip:'nod',many:true,posev:5110},
 {vid:'nok-two',nazvanie:'НОК двух чисел',tip:'nok',many:false,posev:5111},
 {vid:'nok-many',nazvanie:'НОК трёх и четырёх чисел',tip:'nok',many:true,posev:5112}
];
const CONFIG=Object.fromEntries(GOTOVYE_NABORY.map(q=>[q.vid,q]));
export const NABORY=[['primes100','Таблица простых чисел до 100'],['primes1000','Таблица простых чисел до 1000'],['rules','Памятка признаков делимости'],['sieve','Решето Эратосфена'],...GOTOVYE_NABORY.map(q=>[q.vid,q.nazvanie])];
export const randomSeed=posev=>{let x=Number(posev)>>>0;return()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};};
const rnd=(r,a,b)=>a+Math.floor(r()*(b-a+1));
const pick=(r,a)=>a[rnd(r,0,a.length-1)];
const step=(chto,stroki,poyasnenie)=>({chto,stroki:stroki.map(s=>[s]),poyasnenie});
export const mathSigns=s=>String(s).replace(/-(?=\d)/g,'−');
function candidates(n){
 const vals=[n,n+1n,n*2n,n>1n?n-1n:n+3n,n+2n];
 return Array.from(new Set(vals.map(String))).slice(0,4);
}
function makeTask(r,c){
 const tip=c.tip;
 if(tip==='priznak'){
  const d=pick(r,c.ds),base=rnd(r,2,100)*d,n=base+(r()<.5?0:rnd(r,1,d-1));
  const p=priznaki(n).priznaki.find(q=>q.delitel===String(d)),answer=p.da?'Да':'Нет';
  return {tip,question:'Делится ли '+n+' на '+d+'?',answer,options:['Да','Нет'],hint:RULES.find(q=>q[0]===String(d))[1],shagi:[step('Примените признак',[mathSigns(p.poyasnenie)],p.da?'Делится без остатка.':'Не делится без остатка.')],data:{n,d}};
 }
 if(tip==='mnozhiteli'){
  let n;do{n=rnd(r,4,c.limit);}while(prostoe(n).da||prostyeMnozhiteli(n).stolbik.length>6);
  const f=prostyeMnozhiteli(n),options=[f.zapis,...[n+1,n+2,n+3].map(v=>prostyeMnozhiteli(v).zapis)];
  return {tip,question:'Разложи '+n+' на простые множители.',answer:f.zapis,options,hint:'Делите только на простые числа; произведение должно равняться исходному числу.',shagi:f.shagi,stolbik:f.stolbik,data:{n}};
 }
 if(tip==='deliteli'){
  const n=rnd(r,2,99),ds=deliteli(n);
  return {tip,question:'Найди все положительные делители '+n+'.',answer:ds.join(', '),options:[],data:{n}};
 }
 if(tip==='prostoe'){
  const n=rnd(r,1,150),p=prostoe(n);
  return {tip,question:'Число '+n+': простое, составное или ни то ни другое?',answer:n===1?'Ни простое, ни составное':p.da?'Простое':'Составное',options:[],data:{n}};
 }
 const common=rnd(r,1,9),count=c.many?rnd(r,3,4):2,values=[];
 while(values.length<count){const n=common*rnd(r,2,c.many?12:18);if(!values.includes(n))values.push(n);}
 const f=(tip==='nod'?nod:nok)(values,'mnozhiteli');
 return {tip,question:(tip==='nod'?'НОД':'НОК')+'('+values.join('; ')+') = ?',answer:f.otvet,options:candidates(BigInt(f.otvet)),hint:tip==='nod'?'Возьмите общие простые множители в наименьших степенях.':'Возьмите все простые множители в наибольших степенях.',shagi:f.shagi,data:{values}};
}
function cfg(nabor){
 const a=typeof nabor==='string'?{vid:nabor}:nabor;
 if(!a||!CONFIG[a.vid])throw Error('Неизвестный набор.');
 return {...CONFIG[a.vid],...a};
}
export function zadaniyaNodNok(nabor,count=12){
 const c=cfg(nabor),r=randomSeed(c.posev),a=[],seen=new Set();
 if(!Number.isInteger(count)||count<1||count>50)throw Error('Укажите от 1 до 50 заданий.');
 for(let i=0;a.length<count&&i<2000;i++){
  const t=makeTask(r,c);if(!seen.has(t.question)){seen.add(t.question);a.push(t);}
 }
 if(a.length!==count)throw Error('Не удалось собрать набор.');
 return a;
}
export function trenirovkaNodNok(tip,posev=Date.now(),count=10){
 const r=randomSeed(posev),a=[],seen=new Set(),allowed=['priznak','mnozhiteli','nod','nok'];
 const choices=GOTOVYE_NABORY.filter(x=>allowed.includes(x.tip)&&(tip==='all'||tip===x.tip));
 if(!choices.length||!Number.isInteger(count)||count<1||count>50)throw Error('Неизвестный режим или количество заданий.');
 for(let i=0;a.length<count&&i<2000;i++){
  const t=makeTask(r,pick(r,choices));
  if(!seen.has(t.question)){seen.add(t.question);a.push(t);}
 }
 if(a.length!==count)throw Error('Не удалось собрать тренажёр.');
 return a;
}
const L=12,W=186;
const text=(l,t,x,y,size=4.5,sleva=true,zhirno=false)=>l.push({t:String(t),x,y,size,sleva,zhirno});
const line=(l,x,y,X,Y,lw=.28)=>l.push({d:'M '+x+' '+y+' L '+X+' '+Y,m:[0,0,1],stroke:'#222222',lw,fill:'none'});
export const width=(s,size)=>Array.from(String(s)).reduce((w,c)=>w+size*(' .,:;!1іl'.includes(c)?.40:'жшщюыЖШЩЮЫМФ'.includes(c)?.98:.76),0);
function wrap(s,max,size){
 const a=[];let row='';
 for(const v of String(s).split(/\s+/)){if(row&&width(row+' '+v,size)>max){a.push(row);row=v;}else row=row?row+' '+v:v;}
 if(row)a.push(row);
 if(a.some(v=>width(v,size)>max))throw Error('Слишком длинная строка: '+s);
 return a;
}
function para(l,s,x,y,max,size=4.5,bold=false){
 const a=wrap(s,max,size);a.forEach((v,i)=>text(l,v,x,y+i*(size+1.4),size,true,bold));return y+a.length*(size+1.4);
}
function head(title,sub){
 const l=[],y=para(l,title,L,20,W,5.5,true);para(l,sub,L,y+2,W,4.3);return l;
}
function table(n){
 const l=head('Простые числа до '+n,'Запомни: у простого числа ровно два положительных делителя. Число 1 не простое и не составное.');
 const a=primesTo(n),cols=n===100?5:7,rows=Math.ceil(a.length/cols),w=W/cols,h=n===100?24:9.1,top=51;
 for(let i=0;i<=cols;i++)line(l,L+i*w,top,L+i*w,top+rows*h);
 for(let i=0;i<=rows;i++)line(l,L,top+i*h,L+W,top+i*h);
 a.forEach((v,i)=>text(l,v,L+(i%cols+.5)*w,top+(Math.floor(i/cols)+.65)*h,n===100?7:4.8,false,true));
 text(l,'Всего простых чисел: '+a.length+'.',L,top+rows*h+9,4.4);
 return l;
}
function memo(){
 const l=head('Признаки делимости','Проверь число без деления в столбик. Для 4, 8 и 25 бери всё число, если цифр не хватает.');
 RULES.forEach(([d,r,e],i)=>{
  const y=48+i*23;
  text(l,'На '+d,L,y,4.7,true,true);
  const next=para(l,r,L+26,y,W-26,4.3,true);
  para(l,e,L+26,next+.8,W-26,4.2);
  line(l,L,y+18.7,L+W,y+18.7);
 });
 return l;
}
function sieve(answer){
 const l=head(answer?'Решето Эратосфена: ответы':'Решето Эратосфена',answer?'Простые числа выделены жирным и подчёркнуты. Остальные числа не простые.':'Зачеркни 1. Обведи 2, зачеркни остальные кратные 2. Повтори для 3, 5 и 7. Обведи все числа, которые остались.');
 const a=new Set(primesTo(100)),y0=60,w=W/10,h=18;
 for(let i=0;i<=10;i++){line(l,L+w*i,y0,L+w*i,y0+10*h);line(l,L,y0+h*i,L+W,y0+h*i);}
 for(let n=1;n<=100;n++){
  const x=L+((n-1)%10+.5)*w,y=y0+(Math.floor((n-1)/10)+.59)*h;
  text(l,n,x,y,5.2,false,answer&&a.has(n));
  if(answer&&a.has(n))line(l,x-5.8,y+1.8,x+5.8,y+1.8,.6);
 }
 para(l,answer?'Всего до 100 включительно 25 простых чисел.':'Сколько простых чисел получилось? Запиши: ___________________',L,254,W,4.5);
 return l;
}
function sheet(tasks,title,from,number){
 const l=head(title, tasks[0].tip==='mnozhiteli'?'Разложи числа столбиком. Запиши произведения простых множителей.':tasks[0].tip==='nod'||tasks[0].tip==='nok'?'Разложи числа на простые множители. Покажи решение и запиши ответ.':'Реши и запиши ответ. При необходимости используй место под заданием.');
 const spacious=tasks[0].tip==='mnozhiteli'||tasks[0].tip==='nod'||tasks[0].tip==='nok';
 if(spacious){
  const h=76,w=W/2;
  tasks.forEach((t,i)=>{
   const x=L+(i%2)*w,y=47+Math.floor(i/2)*h;
   text(l,(from+i+1)+')',x+2,y+4,4.4,true,true);
   para(l,t.question,x+16,y+4,w-19,4.4,true);
   line(l,x+2,y+68,x+w-4,y+68);
  });
  line(l,L+w,44,L+w,272);
  line(l,L,118,L+W,118);line(l,L,194,L+W,194);
  text(l,'Лист '+number,L,282,4.2);
 }else tasks.forEach((t,i)=>{
  const y=48+i*19.1;
  text(l,(from+i+1)+')',L,y,4.4,true,true);
  const next=para(l,t.question,L+14,y,W-14,4.4,true);
  line(l,L+5,next+2,L+W,next+2);
 });
 return l;
}
function answerSheet(tasks,title){
 const l=head('Ответы: '+title,'Сверь свои результаты. Если нужно, реши пример ещё раз.');
 tasks.forEach((t,i)=>{
  const y=48+i*19.1;
  text(l,(i+1)+')',L,y,4.4,true,true);
  const next=para(l,t.question,L+14,y,W-14,4.4,true);
  para(l,t.answer,L+5,next+.5,W-5,4.4);
 });
 return l;
}
export function listyNodNok(nabor='primes100'){
 const a=typeof nabor==='string'?{vid:nabor}:nabor;
 if(a.vid==='primes100')return [table(100)];
 if(a.vid==='primes1000')return [table(1000)];
 if(a.vid==='rules')return [memo()];
 if(a.vid==='sieve')return [sieve(false),...(a.otvety===false?[]:[sieve(true)])];
 const c=cfg(a),tasks=zadaniyaNodNok(c),space=['mnozhiteli','nod','nok'].includes(c.tip);
 return [...(space?[sheet(tasks.slice(0,6),c.nazvanie,0,1),sheet(tasks.slice(6),c.nazvanie,6,2)]:[sheet(tasks,c.nazvanie,0,1)]),...(c.otvety===false?[]:[answerSheet(tasks,c.nazvanie)])];
}

/* Готовые листы А4. Все ответы получаются существующим движком. */
import {shirina} from './shirina.js';
const C={ink:'#222222',muted:'#555555',answer:'#c2185b',grid:'#c9d8e3',line:'#999999',yellow:'#fff3c9',light:'#fff9e3',grey:'#f1f1f1'};
const tx=(p,t,x,y,s=4.6,b=false,c=C.ink,center=false)=>p.push({t:String(t),x,y,size:s,sleva:!center,zhirno:b,c});
const box=(p,x,y,w,h,fill='none',stroke=C.line,lw=.25)=>p.push({d:`M0 0H${w}V${h}H0Z`,m:[x,y,1],fill,stroke,lw});
const seg=(p,d,stroke=C.line,lw=.3)=>p.push({d,m:[0,0,1],stroke,lw,fill:'none'});
function lines(s,max,size=4.6,bold=false){
 const a=[];let row='';
 for(const w of String(s).split(/\s+/)){const t=row?row+' '+w:w;if(row&&shirina(t,size,bold)>max){a.push(row);row=w}else row=t}
 if(row)a.push(row);if(a.some(q=>shirina(q,size,bold)>max))throw Error('Широкая строка: '+s);return a;
}
function paragraph(p,s,x,y,w,size=4.6,bold=false,c=C.ink,dy=6){
 const a=lines(s,w,size,bold);a.forEach((t,i)=>tx(p,t,x,y+i*dy,size,bold,c));return y+a.length*dy;
}
function startSheet(title,sub){
 const p=[];tx(p,title,105,18,8,true,C.ink,true);tx(p,sub,105,26.4,4.6,false,C.muted,true);return p;
}
function primesPoster(color=true){
 const p=startSheet('Простые числа до 1000','168 чисел от 2 до 997. У каждого ровно два положительных делителя.');
 const nums=primesTo(1000),w=186/7,h=10.1,y0=36; // 24 ряда
 for(let row=0;row<24;row++){
  if(row%2===0)box(p,12,y0+row*h,186,h,color?C.light:'#f5f5f5','none');
 }
 let g='';for(let i=0;i<=7;i++)g+=`M${12+w*i} ${y0}V${y0+24*h}`;for(let i=0;i<=24;i++)g+=`M12 ${y0+h*i}H198`;
 seg(p,g,color?'#c8b577':'#aaaaaa',.25);
 nums.forEach((v,i)=>tx(p,v,12+w*(i%7+.5),y0+h*(Math.floor(i/7)+.67),6.1,true,color&&v===2?C.answer:C.ink,true));
 return p;
}
function methodMemo(color=true){
 const p=startSheet('Делимость, НОД и НОК','Сначала проверь делимость, затем выбери способ решения.');
 // Пять строк, два столбца; каждое правило и свой рассчитанный пример.
 const fill=color?C.yellow:C.grey,w=91,y0=36,h=21.1;
 for(let i=0;i<RULES.length;i++){
  const [d,r,e]=RULES[i],x=12+(i%2)*95,y=y0+Math.floor(i/2)*h;
  box(p,x,y,w,h-1.5,color?C.light:'#fcfcfc',C.line);
  box(p,x,y,13,h-1.5,fill,'none');
  tx(p,d,x+6.5,y+10.6,6.6,true,C.ink,true);
  const yy=paragraph(p,r,x+16,y+5.7,w-18,4.4,true,C.ink,5.2);
  paragraph(p,e,x+16,yy+.3,w-18,4.4,false,C.muted,5.2);
 }
 tx(p,'Если цифр меньше, проверяй всё число (правила на 4, 8, 25).',12,149,4.4,false,C.muted);
 // Два метода на одной паре чисел. Цвет выделяет только итог.
 box(p,12,155,186,60,'none',C.line);
 box(p,12,155,186,10,fill,'none');
 tx(p,'1. Разложение на простые множители',15,162,5.1,true);
 tx(p,'24 = 2³ · 3;   36 = 2² · 3²',15,174,6.3,true);
 paragraph(p,'Для НОД: общие простые множители в меньших степенях.',15,182,180,4.6);
 tx(p,'НОД(24; 36) = 2² · 3 = 12',15,191.2,6.2,true,color?C.answer:C.ink);
 paragraph(p,'Для НОК: все простые множители в наибольших степенях.',15,199.5,180,4.6);
 tx(p,'НОК(24; 36) = 2³ · 3² = 72',15,208,6.2,true,color?C.answer:C.ink);
 box(p,12,219,186,57,'none',C.line);
 box(p,12,219,186,10,fill,'none');
 tx(p,'2. Алгоритм Евклида',15,226,5.1,true);
 tx(p,'36 = 24 · 1 + 12',15,237,6.1,true);
 tx(p,'24 = 12 · 2 + 0',100,237,6.1,true);
 paragraph(p,'Последний ненулевой делитель: НОД(24; 36) = 12.',15,247,180,4.6);
 tx(p,'НОК = (24 : 12) · 36 = 72',15,259,6.2,true,color?C.answer:C.ink);
 paragraph(p,'Для трёх чисел сначала найди НОД (или НОК) двух, затем – с третьим.',15,269,180,4.4);
 return p;
}
export const PRINT_TASKS={
 divisibility:[
  [148,2],[257,5],[342,3],[518,4],[126,6],[735,8],[936,9],[2450,10],[231,11],[425,25]
 ].map(([n,d])=>({tip:'priznak',question:`Делится ли ${n} на ${d}?`,answer:priznaki(n).priznaki.find(q=>q.delitel===String(d)).da?'Да':'Нет',data:{n,d}})).concat([
  {tip:'prostoe',question:'97 – простое или составное?',answer:'Простое',data:{n:97}},
  {tip:'deliteli',question:'Все делители числа 42.',answer:deliteli(42).join(', '),data:{n:42}}
 ]),
 factor:[36,45,72,84,96,126,175,240].map(n=>({tip:'mnozhiteli',question:`Разложи число ${n}.`,answer:prostyeMnozhiteli(n).zapis,data:{n}})),
 gcdlcm:[['nod',[48,72]],['nok',[18,24]],['nod',[54,81]],['nok',[35,42]],['nod',[36,60,84]],['nok',[12,18,30]],['nod',[30,45,75,105]],['nok',[8,12,15,18]]].map(([tip,values])=>({tip,question:(tip==='nod'?'НОД':'НОК')+'('+values.join('; ')+') = ?',answer:(tip==='nod'?nod:nok)(values,'mnozhiteli').otvet,data:{values}}))
};
const PRINT_LABELS={divisibility:'Делимость и делители',factor:'Простые множители',gcdlcm:'НОД и НОК'};
function graph(p,x,y,w,h){
 let d='';for(let i=0;i<=Math.floor(w/5);i++)d+=`M${x+i*5} ${y}v${h}`;for(let j=0;j<=Math.floor(h/5);j++)d+=`M${x} ${y+j*5}h${w}`;
 seg(p,d,C.grid,.16);
}
function explainPriznak(t){
 const {n,d}=t.data;
 if(d===6)return `На 2 и 3: ${n%2===0?'да':'нет'} и ${n%3===0?'да':'нет'}.`;
 return mathSigns(priznaki(n).priznaki.find(q=>q.delitel===String(d)).poyasnenie);
}
function divisionSheet(answer=false){
 const p=startSheet(answer?'Делимость: ответы':'Делимость и делители',answer?'Сверь не только ответ, но и почему число делится.':'Ответь и объясни. В конце найди простое число и делители.');
 PRINT_TASKS.divisibility.forEach((t,i)=>{
  const x=12+(i%2)*95,y=36+Math.floor(i/2)*40,w=91;
  box(p,x,y,w,38.5,'none',C.line);
  tx(p,(i+1)+')',x+3,y+7,5,true);
  paragraph(p,t.question,x+15,y+7,w-18,5,true);
  if(answer){
   const desc=t.tip==='priznak'?explainPriznak(t):t.tip==='prostoe'?'Не делится на 2, 3, 5 или 7.':'Пары: 1 · 42; 2 · 21; 3 · 14; 6 · 7.';
   const yy=paragraph(p,desc,x+3,y+15,w-6,4.4,false,C.muted,5.2);
   paragraph(p,t.answer,x+3,Math.max(yy+1,y+28),w-6,5.5,true,C.answer,6);
  }else{
   seg(p,`M${x+3} ${y+23}H${x+w-3} M${x+3} ${y+33}H${x+w-3}`);
  }
 });
 return p;
}
function factorsSheet(answer=false){
 const p=startSheet(answer?'Простые множители: ответы':'Простые множители',answer?'Сравни столбики. Проверь произведение множителей.':'Разложи столбиком, затем запиши произведение.');
 PRINT_TASKS.factor.forEach((t,i)=>{
  const x=12+(i%2)*95,y=36+Math.floor(i/2)*60,w=91,n=t.data.n;
  box(p,x,y,w,58,'none',C.line);
  tx(p,(i+1)+')',x+3,y+7,5.7,true);
  tx(p,t.question,x+15,y+7,5.7,true);
  if(answer){
   const f=prostyeMnozhiteli(n),r=[...f.stolbik,['1','']];
   r.forEach(([a,b],j)=>{const yy=y+15+j*5.5;tx(p,a,x+24,yy,5.5,true,C.ink,true);if(b)tx(p,b,x+43,yy,5.5,false,C.ink,true)});
   seg(p,`M${x+34} ${y+9.5}v${r.length*5.5}`,C.ink,.35);
   tx(p,n+' = '+f.zapis,x+3,y+54,6.2,true,C.answer);
  }else{
   graph(p,x+3,y+11,85,35);seg(p,`M${x+3} ${y+53}H${x+w-3}`);
  }
 });
 return p;
}
function gcdSheet(answer=false){
 const p=startSheet(answer?'НОД и НОК: ответы':'НОД и НОК',answer?'Сверь разложения, выбранные множители и результат.':'Разложи числа, выбери множители и запиши ответ.');
 PRINT_TASKS.gcdlcm.forEach((t,i)=>{
  const x=12+(i%2)*95,y=36+Math.floor(i/2)*60,w=91;
  box(p,x,y,w,58,'none',C.line);
  tx(p,(i+1)+')',x+3,y+7,5.8,true);
  tx(p,t.question,x+15,y+7,5.8,true);
  if(answer){
   const ns=t.data.values;
   ns.forEach((n,j)=>tx(p,n+' = '+prostyeMnozhiteli(n).zapis,x+3,y+17+j*7,5.4));
   const f=(t.tip==='nod'?nod:nok)(ns,'mnozhiteli');
   const line=f.shagi.find(s=>s.chto==='Выберите множители').stroki[0].join('');
   paragraph(p,line,x+3,y+50,w-6,5.8,true,C.answer,6);
  }else{
   graph(p,x+3,y+11,85,35);seg(p,`M${x+3} ${y+53}H${x+w-3}`);
  }
 });
 return p;
}
export const PRINT_NABORY=['primes','primes-bw','memo','memo-bw','divisibility','factor','gcdlcm'];
export function gotovyeListyNodNok(vid){
 switch(vid){
  case 'primes':return [primesPoster(true)];
  case 'primes-bw':return [primesPoster(false)];
  case 'memo':return [methodMemo(true)];
  case 'memo-bw':return [methodMemo(false)];
  case 'divisibility':return [divisionSheet(),divisionSheet(true)];
  case 'factor':return [factorsSheet(),factorsSheet(true)];
  case 'gcdlcm':return [gcdSheet(),gcdSheet(true)];
  default:throw Error('Неизвестный готовый лист.');
 }
}
