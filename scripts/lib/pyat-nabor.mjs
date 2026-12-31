import { shirina } from '../../site/js/engine/shirina.js';
import { T, levo, liniya, pole, abzac, zagolovok as header, listy, OTV } from './chasti-lista.mjs';
import { dva,nabor } from './shkola-listy.mjs';
const zagolovok=(...args)=>header(...args).map(q=>({...q,size:Math.max(q.size,4.2)}));
const goal=(n)=>Array.from({length:n*n},(_,i)=>(i+1)%(n*n));
const key=b=>b.join(',');
const same=(a,b)=>key(a)===key(b);
function neigh(b,n){
 const z=b.indexOf(0),out=[];
 for(const [dr,dc] of [[-1,0],[0,-1],[0,1],[1,0]]){
  const r=Math.floor(z/n)+dr,c=z%n+dc;
  if(r<0||r>=n||c<0||c>=n)continue;
  const j=r*n+c,a=b.slice();a[z]=a[j];a[j]=0;out.push([a,b[j]]);
 }return out;
}
function inversions(b){let k=0;for(let i=0;i<b.length;i++)for(let j=i+1;j<b.length;j++)if(b[i]&&b[j]&&b[i]>b[j])k++;return k}
function parity(b,n){return n%2?inversions(b)%2===0:(inversions(b)+n-Math.floor(b.indexOf(0)/n))%2===1}
const text=(v,x,y,s=4.4,o={})=>{if(x+shirina(v,s,o.zhirno)*1.08>198)throw Error('Строка '+v);return levo(v,x,y,s,o)};
function board(b,n,x,y,c,{fixed=[],cut=false,empty=false}={}){
 const out=[];
 for(let i=0;i<n*n;i++){
  const X=x+i%n*c,Y=y+Math.floor(i/n)*c,v=b[i],mark=fixed.includes(i);
  out.push(pole(X,Y,c,c,empty?'#fff':(v===0||v===null)?'#f0f0f0':mark?'#d9f2dd':'#fff3c9',0.35));
  if(!empty&&v!==0&&v!==null)out.push(T(String(v),X+c/2,Y+c/2+2.5,Math.min(9,c*0.52),{zhirno:true}));
 }
 return out;
}
function cutSheet(){
 const out=zagolovok('Пятнашки: поле и фишки','Распечатай и наклей лист на картон.');
 out.push(...board(goal(4),4,55,31,25,{empty:true}),text('Это поле. Фишки двигай по нему, одну клетку оставь пустой.',12,140));
 out.push(...board(goal(4),4,55,153,25,{cut:true}),text('Вырежи 15 цветных фишек. Серый квадрат не нужен.',12,266),
 text('Пользуйся ножницами с разрешения взрослого.',12,278));
 return out;
}
const STAGES=[
 [[0,1],'1. Поставь 1 и 2','Двигай их по одной. Не трогай уже занятые места.'],
 [[0,1,2,3],'2. Поставь 3 и 4','3 справа, 4 под ней, пустая клетка слева от 3. Сдвинь 3 влево, 4 вверх.'],
 [[0,1,2,3,4,5],'3. Поставь 5 и 6','Первый ряд не трогай. Двигай фишки по одной.'],
 [[0,1,2,3,4,5,6,7],'4. Поставь 7 и 8','7 справа, 8 под ней, пустая клетка слева от 7. Сдвинь 7 влево, 8 вверх.'],
 [[0,1,2,3,4,5,6,7,8,9,12,13],'5. Поставь 9, 13 и 10, 14','9 снизу, 13 справа, пустая клетка над 9. Сдвинь 9 вверх, 13 влево. Так же 10 и 14.'],
 [Array.from({length:16},(_,i)=>i),'6. Собери угол 2 × 2','Вращай оставшиеся три фишки вокруг пустой клетки.']
];
function guide(){
 const out=zagolovok('Пятнашки: шесть шагов','Зелёные клетки уже собраны. Серые ещё свободны.');
 STAGES.forEach(([fixed,title,desc],i)=>{
  const x=12+(i%2)*96,y=33+Math.floor(i/2)*79;
  const b=goal(4).map((v,j)=>fixed.includes(j)?v:null);
  out.push(text(title,x,y+5,4.6,{zhirno:true}),...board(b,4,x+3,y+10,10,{fixed}));
  const a=abzac(desc,x,y+56,81,4.2);
  if(a.niz>y+75)throw Error('Подпись шага не помещается');
  out.push(...a.chasti);
 });
 out.push(text('Последние две фишки удобно ставить из Г-образного положения.',12,279));
 return out;
}
const PB=[
 [1,2,3,4,5,6,7,8,9,10,11,12,13,15,14,0],
 [1,2,3,4,5,6,7,8,9,10,0,12,13,14,11,15],
 [1,2,3,4,5,7,6,8,9,10,11,12,13,14,15,0],
 [1,2,3,4,5,6,7,8,9,10,11,0,13,14,15,12],
 [1,2,3,4,5,6,7,8,9,11,10,12,13,14,0,15],
 [1,2,3,4,5,6,7,8,9,0,10,12,13,14,11,15]
];
function paritySheet(answers){
 const out=zagolovok(answers?'Решается ли? Ответы':'Решается ли расклад?',answers?'I – число инверсий; R – ряд пустой клетки снизу.':'Сосчитай инверсии I и номер ряда R снизу. Нужна нечётная сумма.');
 PB.forEach((b,i)=>{
 const x=12+i%2*96,y=34+Math.floor(i/2)*78;
 out.push(text((i+1)+')',x,y+4,4.7),...board(b,4,x+9,y+7,10.5));
 if(answers){out.push(text('I = '+inversions(b)+'; R = '+(4-Math.floor(b.indexOf(0)/4)),x,y+57,4.4),text(parity(b,4)?'Решается':'Не решается',x,y+64,4.7,{c:OTV,zhirno:true}));}
 else out.push(text('I = ____  R = ____',x,y+57,4.4),text('Ответ: ______________',x,y+66,4.4));
 });
 out.push(text('Пустую клетку при подсчёте инверсий не учитывай.',12,277));
 return out;
}
// Обход в ширину от цели; число кратчайших путей к цели ограничиваем двумя.
// Задания выбираются на лету. Печатный ответ получается вторым проходом
// по уровням, без готовых строк ответов.
function tasks(){
 const g=goal(3),q=[g],D=new Map([[key(g),{d:0,c:1}]]);
 for(let h=0;h<q.length;h++){
  const b=q[h],u=D.get(key(b));if(u.d>=10)continue;
  for(const [a] of neigh(b,3)){const k=key(a),v=D.get(k);
   if(!v){D.set(k,{d:u.d+1,c:u.c});q.push(a)}
   else if(v.d===u.d+1)v.c=Math.min(2,v.c+u.c);
  }
 }
 const result=[];
 for(let depth=3;depth<=10;depth++){
  const list=q.filter(b=>{const v=D.get(key(b));return v.d===depth&&v.c===1});
  if(!list.length)throw Error('Нет однозначного задания');
  const b=list[(depth*13)%list.length];let a=b.slice();const path=[];
  while(!same(a,g)){const d=D.get(key(a)).d,options=neigh(a,3).filter(([v])=>D.get(key(v))?.d===d-1);
   if(options.length!==1)throw Error('Несколько кратчайших путей');
   path.push(options[0][1]);a=options[0][0];
  }
  if(path.length!==depth||!parity(b,3))throw Error('Неверное задание');
  result.push({b,depth,path});
 }
 return result;
}
const hody=n=>n%10===1&&n%100!==11?'ход':n%10>=2&&n%10<=4&&!(n%100>=12&&n%100<=14)?'хода':'ходов';
function movesSheet(answers){
 const out=zagolovok(answers?'Собери за N ходов: ответы':'Собери за N ходов',answers?'Числа показывают, какие фишки сдвигать по очереди.':'Запиши числа фишек, которые будешь двигать. Ход – одна фишка.');
 tasks().forEach(({b,depth,path},i)=>{
  const x=12+i%2*96,y=33+Math.floor(i/2)*61;
  out.push(text((i+1)+') '+depth+' '+hody(depth),x,y+5,4.7,{zhirno:true}),...board(b,3,x+12,y+8,12));
  if(answers)out.push(text(path.join(', '),x,y+54,4.4,{c:OTV,zhirno:true}));
  else out.push(liniya(x,y+53,x+84,y+53,0.2,'#999'));
 });
 return out;
}
export const NABORY={pyat:nabor('pyatnashki',[
 {id:'vyrezat',n:'Пятнашки: поле и 15 фишек для вырезания',alt:'игровое поле 4 на 4 и 15 квадратных фишек',t:'Поле и фишки для вырезания',listy:listy(cutSheet)},
 {id:'shest-shagov',n:'Как собрать пятнашки: шесть шагов',alt:'шесть последовательных схем сборки рядов и столбцов',t:'Памятка: шесть шагов сборки',listy:listy(guide)},
 {id:'reshaetsya',n:'Пятнашки: проверка решаемости с ответами',alt:'шесть раскладов 4 на 4, инверсии и чётность',t:'Решается ли расклад? С ответами',listy:dva(paritySheet)},
 {id:'za-hody',n:'Пятнашки 3 на 3: задачи на число ходов',alt:'восемь однозначных головоломок от трёх до десяти ходов',t:'Поле 3 × 3: собери за N ходов',listy:dva(movesSheet)}
],[0,1,3,'#2a5db0'],['Пятнашки','поле и фишки','<rect x="30" y="23" width="60" height="60" rx="3" fill="#fff3c9" stroke="#222"/><path d="M50 23v60m20-60v60M30 43h60M30 63h60" stroke="#222"/><text x="40" y="38" text-anchor="middle" font-size="12">1</text><text x="60" y="38" text-anchor="middle" font-size="12">2</text><text x="80" y="38" text-anchor="middle" font-size="12">3</text>'])};
