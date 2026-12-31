// Арифметика и задачи на величины. Все числа и ключи создаются из номера листа.
export const MAT={
 1:[['chisla','Числа от 1 до 10','count'],['chislo5','Число 5','five'],['chislo6','Число 6','six'],['slozhenie','Сложение и вычитание','add'],['sravnenie','Сравнение чисел','compare'],['zadachi','Задачи на сложение и вычитание','add']],
 2:[['slozhenie','Сложение и вычитание до 100','add'],['umnozhenie','Умножение и деление','mult'],['zadachi','Задачи на действия','story'],['dlina','Длина: дм и см','length'],['perimetr','Периметр прямоугольника','perim'],['razryady','Десятки и единицы','place'],['chetvert3','Повторение за 3-ю четверть','quarter']],
 3:[['umnozhenie','Умножение и деление','mult'],['ploshchad','Площадь прямоугольника','area'],['doli','Доли числа','fraction'],['zadachi','Задачи в два действия','two'],['edinicy','Длина: м и см','length'],['chisla','Числа до 1 000','add']],
 4:[['chisla','Многозначные числа','add'],['umnozhenie','Умножение и деление столбиком','mult'],['zadachi','Задачи в несколько действий','two'],['dvizhenie','Скорость, время, расстояние','distance'],['doli','Доли и части числа','fraction'],['ploshchad','Площадь прямоугольника','area']]
};
export const TIPY=['Впиши','Соедини','Лишнее','Исправь','Таблица','Задача'];
const num=n=>String(n);
const word=(n,s)=>{const v=n%100,k=n%10;return s[v>=11&&v<=14?2:k===1?0:k>=2&&k<=4?1:2];};
const be=n=>n%10===1&&n%100!==11?'был':'было';
const cubes=n=>n+' '+word(n,['кубик','кубика','кубиков']);
const apples=n=>n+' '+word(n,['яблоко','яблока','яблок']);
export function rngFrom(seed){let x=Number(seed)>>>0;return ()=>{x=(Math.imul(1664525,x)+1013904223)>>>0;return x/4294967296;};}
const rand=(r,a,b)=>a+Math.floor(r()*(b-a+1));
/** Виды заданий на листе: по одному каждого, сверх шести – ещё исправление и задача. */
export function nabratVidy(count,r){const t=shuffled(TIPY,r).slice(0,Math.min(count,6));if(!t.includes('Задача'))t[t.length-1]='Задача';if(!t.includes('Впиши'))t[0==t.indexOf('Задача')?1:0]='Впиши';if(count>6)t.push(...['Исправь','Задача'].slice(0,count-6));return t;}
const choose=(r,a)=>a[rand(r,0,a.length-1)];
export function shuffled(a,r){const b=[...a];for(let i=b.length-1;i>0;i--){const j=rand(r,0,i);[b[i],b[j]]=[b[j],b[i]];}return b;}
export function calc(e){
 const {op,a,b,c}=e;
 switch(op){case 'add':return a+b;case 'sub':return a-b;case 'mul':return a*b;case 'div':return a/b;case 'perim':return 2*(a+b);case 'area':return a*b;case 'frac':return a/b*c;case 'length':return a*b+c;case 'place':return a*10+b;case 'dist':return a*b;case 'two':return a*b+c;case 'cmp':return a===b?'=':a>b?'>':'<';default:throw Error('Неизвестное действие');}
}
const unit=e=>({perim:'см',area:'кв. см',length:'см',dist:'км'})[e.op]||'';
export const result=e=>String(calc(e))+(unit(e)?' '+unit(e):'');
function expression(e){const {op,a,b,c}=e;switch(op){case 'add':return a+' + '+b;case 'sub':return a+' − '+b;case 'mul':return a+' · '+b;case 'div':return a+' : '+b;case 'perim':return 'Периметр: '+a+' см и '+b+' см';case 'area':return 'Площадь: '+a+' см и '+b+' см';case 'frac':return c+'/'+b+' от '+a;case 'length':return a+' '+(b===10?'дм':'м')+(c?' '+c+' см':'')+' в см';case 'place':return a+' дес. '+b+' ед.';case 'dist':return a+' км/ч, '+b+' ч';case 'two':return a+' · '+b+' + '+c;case 'cmp':return a+' и '+b;default:throw Error('Нет записи');}}
function wordProblem(e){
 const {op,a,b,c}=e;
 switch(op){
 case 'add':return (a+b>100?'На складе ':'В коробке ')+be(a)+' '+cubes(a)+(a+b>100?'. Привезли ещё ':'. Коля добавил ещё ')+cubes(b)+'. Сколько кубиков стало?';
 case 'sub':return (a>100?'На складе ':'В коробке ')+be(a)+' '+cubes(a)+(a>100?'. Увезли ':'. Лена взяла ')+cubes(b)+'. Сколько кубиков осталось?';
 case 'mul':return 'Полок: '+a+'. На каждой по '+cubes(b)+'. Сколько кубиков на всех полках?';
 case 'div':return 'Петя разложил '+cubes(a)+' поровну по коробкам. Всего коробок: '+b+'. Сколько кубиков в каждой?';
 case 'perim':return 'Длина прямоугольника '+a+' см, ширина '+b+' см. Найди периметр.';
 case 'area':return 'Длина прямоугольника '+a+' см, ширина '+b+' см. Найди площадь.';
 case 'frac':return 'У Оли '+apples(a)+'. Она взяла '+c+'/'+b+' всех яблок. Сколько яблок взяла Оля?';
 case 'length':return 'Длина ленты '+a+' '+(b===10?'дм':'м')+(c?' '+c+' см':'')+'. Вырази длину в сантиметрах.';
 case 'place':return 'Миша записал число: '+a+' дес. и '+b+' ед. Какое число записал Миша?';
 case 'dist':return 'Автобус ехал '+b+' ч со скоростью '+a+' км/ч. Какое расстояние он проехал?';
 case 'two':return 'Всего '+a+' коробок, в каждой по '+cubes(b)+'. Ещё '+cubes(c)+' лежат на столе. Сколько всего кубиков?';
 case 'cmp':return 'На первой полке '+cubes(a)+', на второй '+cubes(b)+'. Поставь между числами нужный знак: <, > или =.';
 default:throw Error('Нет задачи');
 }
}
function nextExp(g,kind,d,r){
 if(kind==='quarter')return nextExp(g,choose(r,['add','mult']),d,r);
 let a,b,c=1,op;
 if(kind==='five'||kind==='six'){
  const k=kind==='five'?5:6,target=choose(r,[k,k,k,k-1,k+1]);op=choose(r,d===0?['add','add','sub']:d===2?['add','sub','sub']:['add','sub']);if(op==='add'){a=rand(r,1,target-1);b=target-a;}else{b=rand(r,1,10-target);a=target+b;}
 }else if(kind==='count'||kind==='add'||kind==='story'){
  const limit=g===1?(kind==='count'?10:[10,20,20][d]):g===2?[30,100,100][d]:g===3?[120,1000,1000][d]:[10000,100000,1000000][d];
  const lower=g<=2?1:g===3?10:100;op=choose(r,['add','sub']);
  // generate equal-answer families deliberately, retain random operands
  const top=kind==='count'?(d===0?5:d===1?8:10):Math.max(lower,Math.floor(limit*.7));const target=rand(r,kind==='count'?1:g<=2?2:lower,top);if(target===1)op='sub';
  if(op==='add'){a=rand(r,1,target-1);b=target-a;}else{b=rand(r,1,limit-target);a=target+b;}
 }else if(kind==='compare'){
  op='cmp';a=rand(r,1,d===2?20:10);b=r()<.33?a:rand(r,1,d===2?20:10);
 }else if(kind==='mult'){
  op=choose(r,d===2?['mul','div','div']:['mul','div']);const m=g===4?rand(r,11,[49,199,999][d]):g===3?rand(r,2,[9,20,99][d]):rand(r,2,d===0?5:9),n=g===4?rand(r,2,d===2?19:9):rand(r,2,d===0&&g===2?5:9);
  a=op==='mul'?m:m*n;b=op==='mul'?n:n;
 }else if(kind==='perim'||kind==='area'){
  op=kind;a=rand(r,2,g===4?[15,30,90][d]:d===0?9:12);b=rand(r,2,a);
 }else if(kind==='fraction'){
  op='frac';b=rand(r,2,d===0?4:9);c=g===3?1:rand(r,1,b-1);a=b*rand(r,2,g===4?24:12);
 }else if(kind==='length'){
  op='length';a=rand(r,1,d===0?5:9);b=g===2?10:100;c=r()<.25?0:rand(r,1,d===0?Math.floor(b/3):b-1);
 }else if(kind==='place'){
  op='place';a=rand(r,1,d===0?5:9);b=rand(r,0,9);
 }else if(kind==='distance'){
  op='dist';a=rand(r,2,d===0?9:18)*5;b=rand(r,2,d===2?12:6);
 }else if(kind==='two'){
  op='two';a=rand(r,2,d===0?5:9);b=rand(r,2,g===4?[15,30,80][d]:9);c=rand(r,1,g===4?30:9);
 }else throw Error('Нет темы');
 return {op,a,b,c};
}
// Для таблиц и «лишнего» выбираем из случайного пула, при необходимости
// создаём равные результаты с разным представлением.
export function mathCards(g,id,d,count,r){
 const topic=MAT[g].find(x=>x[0]===id);if(!topic)throw Error('Тема не найдена');const kind=topic[2];
 const pool=new Map();for(let i=0;i<400;i++){const x=nextExp(g,kind,d,r);pool.set(expression(x),x);if(pool.size>=110)break;}
 // Place and length have one expression per answer. For «Лишнее» there
 // are distinct representations of a number: use comparison-of-property below.
 const available=shuffled([...pool.values()],r),used=new Set();
 const pick=(pred=()=>true)=>{const good=e=>!used.has(expression(e))&&pred(e);const target=kind==='five'?5:kind==='six'?6:null;const x=(target&&available.find(e=>good(e)&&calc(e)===target))||available.find(good);if(!x)throw Error('Не хватает разных выражений');used.add(expression(x));return x;};
 const takeDistinct=n=>{const a=[];for(let j=0;j<n;j++)a.push(pick(x=>!a.some(y=>result(y)===result(x))));return a;};
 const get=(type)=>{
  if(type==='Впиши'){
   if(kind==='five'||kind==='six'){
     const k=kind==='five'?5:6,e=pick(x=>x.op==='add'&&calc(x)===k);return {type,prompt:'Дополни до '+k+': '+e.a+' + __ = '+k+'.',answer:String(e.b),data:{kind:'missing',exprs:[e]}};
   }
   if(kind!=='count'){
    // столбик однотипных записей: сколько хватает разных, но не больше шести-восьми
    const es=[];const nado=/^(?:five|six)$/u.test(kind)?4:g===1||/^(?:perim|area|two|distance|length)$/u.test(kind)?6:kind==='fraction'?9:8;for(let j=0;j<nado;j++){if(available.filter(x=>!used.has(expression(x))).length<14&&es.length>=4)break;es.push(pick());}
    const zapis=kind==='compare'?es.map(e=>e.a+' __ '+e.b):es.map(e=>expression(e).replace(/^(?:Периметр|Площадь): /u,''));
    return {type,prompt:kind==='compare'?'Поставь знак <, > или =.':kind==='perim'?'Найди периметр прямоугольников.':kind==='area'?'Найди площадь прямоугольников.':kind==='fraction'?'Найди долю числа.':kind==='distance'?'Найди расстояние.':kind==='length'?'Вырази в сантиметрах.':kind==='place'?'Запиши числа.':'Вычисли.',primery:zapis,answer:es.map((e,j)=>(j+1)+') '+result(e)).join('; '),data:{kind:'column',exprs:es}};
   }
   const e=pick(),v=result(e);
   if(kind==='count')return {type,prompt:'Посчитай кружки. Впиши число.',dots:calc(e),answer:v,data:{kind:'single',exprs:[e]}};
  }
  if(type==='Соедини'){
   const es=takeDistinct(g===1?2:3),rot=rand(r,1,es.length-1),vs=es.map(result),right=vs.map((_,j)=>vs[(j+rot)%vs.length]);
   return {type,prompt:kind==='compare'?'Соедини пару чисел и знак сравнения.':'Соедини запись и её ответ.',grid:es.map((e,j)=>[expression(e),right[j]]),answer:es.map((e,j)=>(j+1)+' – '+vs[j]).join('; '),data:{kind:'match',exprs:es,right}};
  }
  if(type==='Таблица'){
   const es=takeDistinct(g===1?2:3);return {type,prompt:'Заполни пустые клетки таблицы.',table:[[kind==='compare'?'Пара чисел':'Запись',kind==='compare'?'Знак':'Ответ'],...es.map(e=>[expression(e),''])],answer:es.map(result).join('; '),data:{kind:'table',exprs:es}};
  }
  if(type==='Исправь'){
   const e=pick(),v=calc(e),wrong=typeof v==='number'?String(v+1)+(unit(e)?' '+unit(e):''):v==='='?'<':'=';
   return {type,prompt:kind==='compare'?'Исправь неверный знак: '+e.a+' '+wrong+' '+e.b+'.':'Исправь неверный ответ: '+expression(e)+' ('+wrong+').',answer:result(e),data:{kind:'fix',exprs:[e],wrong}};
  }
  if(type==='Задача'){
   const e=pick();return {type,prompt:wordProblem(e),answer:result(e),data:{kind:'story',exprs:[e]}};
  }
  // Find two different expressions with equal result and a third with a
  // different result. For one-to-one conversions and place values compare
  // parity instead, an unambiguous grade-appropriate property.
  let pair;
  for(const e of available){
   if(used.has(expression(e)))continue;
   const q=available.find(x=>expression(x)!==expression(e)&&!used.has(expression(x))&&result(x)===result(e));
   if(q){pair=[e,q];break;}
  }
  if(pair){
   for(const e of pair)used.add(expression(e));
   const odd=pick(x=>result(x)!==result(pair[0]));const es=shuffled([...pair,odd],r),index=es.indexOf(odd);
   return {type,prompt:(kind==='compare'?'Вычеркни пару, знак которой отличается от двух других: ':'Вычеркни запись, ответ которой отличается от двух других: ')+es.map(e=>expression(e).replace(/ /gu,'\u00a0')).join('; ')+'.',answer:expression(odd),data:{kind:'odd',exprs:es,index,property:'result'}};
  }
  // One-to-one conversions and decimal place values: compare different
  // numeric results and single out the largest.
  const es=takeDistinct(3),vals=es.map(calc);const index=vals.indexOf(Math.max(...vals)),odd=es[index];
  return {type,prompt:'Вычеркни запись с наибольшим ответом: '+es.map(e=>expression(e).replace(/ /gu,'\u00a0')).join('; ')+'.',answer:expression(odd),data:{kind:'odd',exprs:es,index,property:'maximum'}};
 };
 const types=nabratVidy(count,r);
 // Build complex cards first, leaving room for individual expressions.
 const cards=types.map(get);
 return cards.map((card,i)=>({...card,id:id+'-'+i}));
}
