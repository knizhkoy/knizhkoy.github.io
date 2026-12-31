// Чистые функции: данные партии, одно задание, проверка ответа, уровень.
import {SLOVAR,BY_ID,SHAPES,COLORS,SILHOUETTE_IDS} from './detig-slova.js';
export const GAMES=Object.freeze([
 {id:'pair',name:'Найди пару',age:3,learn:'Зрительная память и внимание.'},
 {id:'odd',name:'Кто лишний',age:3,learn:'Группы предметов и общие признаки.'},
 {id:'sort',name:'Собери по цвету и форме',age:3,learn:'Сравнение по двум признакам.'},
 {id:'shadow',name:'Чья тень',age:4,learn:'Внимание к контуру и деталям.'},
 {id:'count',name:'Сосчитай и нажми число',age:3,learn:'Связь числа с количеством.'},
 {id:'row',name:'Продолжи ряд',age:4,learn:'Закономерности и порядок.'},
 {id:'home',name:'Кто где живёт',age:4,learn:'Места обитания зверей.'},
 {id:'size',name:'Большой, средний, маленький',age:3,learn:'Сравнение размеров.'},
 {id:'missing',name:'Чего не хватает',age:4,learn:'Кратковременная зрительная память.'},
 {id:'letters',name:'Найди букву и слог',age:6,learn:'Связь звука, буквы и слога.'}
]);
export const GAME_BY_ID=Object.freeze(Object.fromEntries(GAMES.map(g=>[g.id,g])));
export const GROUP_NAMES=Object.freeze({frukt:'фруктам и ягодам',odezhda:'одежде',transport:'транспорту',posuda:'посуде',instrument:'инструментам',forest:'лесным зверям',barn:'домашним животным',sea:'морским животным'});
const POOL=SLOVAR.filter(o=>o.group!=='place').map(o=>o.id);
const BASIC=['frukt','odezhda','transport','posuda','instrument','forest','barn','sea'];
const ANIMALS=['bear','fox','squirrel','wildBoar','hedgehog','cow','pig','sheep','goat','horse','chicken','shark','whale','octopus','jellyfish','seahorse','clownfish','starfish'];
const WORDS=[
 ['car','МА'],['bus','А'],['plane','СА'],['ship','КО'],['tractor','Т'],['scooter','СА'],['apple','Я'],['pear','Г'],['banana','БА'],['cherry','ВИ'],['pineapple','А'],['plum','С'],['boot','СА'],['shirt','ФУ'],['hat','Ш'],['mitten','ВА'],['dress','П'],['sock','НО'],['cap','КЕ'],['spoon','ЛО'],['fork','ВИ'],['plate','ТА'],['kettle','ЧА'],['jug','КУ'],['pot','КА'],['bottle','БУ'],['hammer','МО'],['saw','ПИ'],['shovel','ЛО'],['rake','Г'],['brush','К'],['broom','МЕ'],['fox','ЛИ'],['bear','МЕ'],['wolf','В'],['deer','О'],['hedgehog','Ё'],['owl','СО'],['elk','Л'],['dog','СО'],['cat','КО'],['cow','КО'],['pig','С'],['sheep','О'],['horse','ЛО'],['chicken','КУ'],['goat','КО'],['rooster','ПЕ'],['shark','А'],['whale','К'],['octopus','О'],['jellyfish','МЕ']
];
// На слог берём лишь слова с бесспорным открытым начальным слогом.
export const SYLLABLE_WORDS=Object.freeze([['car','МА'],['plane','СА'],['banana','БА'],['boot','СА'],['mitten','ВА'],['plate','ТА'],['bottle','БУ'],['hammer','МО'],['saw','ПИ'],['shovel','ЛО'],['fox','ЛИ'],['owl','СО'],['dog','СО'],['cow','КО'],['horse','ЛО'],['chicken','КУ'],['goat','КО'],['rooster','ПЕ'],['jellyfish','МЕ']].map(Object.freeze));
// Для букв важно узнаваемое название; исключены предметы с несколькими равноправными названиями.
export const LETTER_WORDS=Object.freeze(WORDS.filter(([id])=>!['car','bus','boot','hat','mitten','cap','tractor','ship','saw','brush','wildBoar','jellyfish','plate'].includes(id)).map(([id])=>Object.freeze([id,BY_ID[id].name[0].toUpperCase()])));
const LETTERS=Array.from('АБВГДЕЁЖЗИКЛМНОПРСТУФХЦЧШЩЭЮЯ');
const SYLLABLES=[...new Set(SYLLABLE_WORDS.map(x=>x[1]))];
export const MIN_LEVEL=1,MAX_LEVEL=5;
export function gamesFor(age){return GAMES.filter(g=>g.age<=age);}
export function random(seed){
 let a=Number(seed)>>>0;
 return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};
}
const pick=(a,r)=>a[Math.floor(r()*a.length)];
const shuffle=(a,r)=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;};
const sample=(a,n,r)=>shuffle(a,r).slice(0,n);
const image=id=>({id,kind:'image',key:id});
const form=(shape,color)=>({shape,color,kind:'shape',key:shape+'-'+color});
const number=n=>({kind:'number',value:n,key:String(n)});
const word=t=>({kind:'word',value:t,key:t});
const finish=(base,choices,answer,r)=>({...base,choices:shuffle(choices,r),answer});
export function task(game,seed,level=1,age=3,step=0){
 if(!GAME_BY_ID[game]||GAME_BY_ID[game].age>age)throw new Error('Выбери игру по возрасту.');
 level=Math.min(MAX_LEVEL,Math.max(MIN_LEVEL,Math.floor(level)||1));
 const r=random((Number(seed)>>>0)^Math.imul(step+1,0x9e3779b9)^Math.imul(level,0x85ebca6b)^Math.imul(GAMES.findIndex(g=>g.id===game)+1,0xc2b2ae35));
 const base={game,level,age};
 if(game==='pair'){
  const quantity=4*level;const ids=sample(POOL,quantity-1,r),target=pick(ids,r);
  return finish({...base,prompt:'Найди такую же картинку.',target:image(target)},ids.map(image),target,r);
 }
 if(game==='odd'){
  const group=pick(BASIC,r),other=pick(BASIC.filter(x=>x!==group),r);
  const pool=g=>SLOVAR.filter(x=>x.group===g).map(x=>x.id);
  const a=sample(pool(group),Math.min(4,level+2),r),b=pick(pool(other),r);
  return finish({...base,prompt:'Что не относится к '+GROUP_NAMES[group]+'?',group,target:image(pick(pool(group).filter(id=>!a.includes(id)),r))},[...a,b].map(image),b,r);
 }
 if(game==='sort'){
  const f=pick(SHAPES,r), c=Math.floor(r()*COLORS.length), f2=pick(SHAPES.filter(x=>x!==f),r),c2=pick(COLORS.map((_,i)=>i).filter(x=>x!==c),r),target=form(f,c);
  const a=[target,form(f,c2),form(f2,c),form(f2,c2)];
  if(level>=3)a.push(form(pick(SHAPES.filter(x=>x!==f&&x!==f2),r),c2));
  return finish({...base,prompt:'Найди такую же фигуру по цвету и форме.',target},a,target.key,r);
 }
 if(game==='shadow'){
  const ids=sample(SILHOUETTE_IDS,level<3?3:4,r),target=pick(ids,r);
  return finish({...base,prompt:'Чья это тень?',target:{...image(target),shadow:true}},ids.map(image),target,r);
 }
 if(game==='count'){
  const max=age<=4||level<=2?5:10,n=1+Math.floor(r()*max),id=pick(POOL,r);
  const options=sample(Array.from({length:max},(_,i)=>i+1).filter(x=>x!==n),Math.min(max-1,level<3?2:3),r);
  return finish({...base,prompt:'Сосчитай картинки и нажми число.',quantity:n,items:Array.from({length:n},()=>image(id)),max},[n,...options].map(number),String(n),r);
 }
 if(game==='row'){
  const ids=sample(SHAPES,level>=3?3:2,r);
  const color=Math.floor(r()*COLORS.length);
  const pattern=ids.map(x=>form(x,color));
  const n=pattern.length*2+Math.floor(r()*pattern.length);
  const need=pattern[n%pattern.length];
  const distract=sample(SHAPES.filter(x=>x!==need.shape),level>=3?3:2,r).map(x=>form(x,color));
  return finish({...base,prompt:'Продолжи ряд.',sequence:Array.from({length:n},(_,i)=>pattern[i%pattern.length]),pattern},[need,...distract],need.key,r);
 }
 if(game==='home'){
  const id=pick(ANIMALS,r),home=BY_ID[id].group;
  return finish({...base,prompt:'Где живёт это животное? Найди его дом.',target:image(id)},['forest','barn','sea'].map(image),home,r);
 }
 if(game==='size'){
  const id=pick(POOL,r),size=pick(level<=2?[0,2]:[0,1,2],r);
  const targetNames=['маленький','средний','большой'];
  // Одинаковая фигура в разных размерах; образец тоже даёт зрительную подсказку.
  const items=[0,1,2].map(s=>({...image(id),size:s,key:id+'-'+s}));
  return finish({...base,prompt:'Найди '+['самую маленькую картинку','среднюю по размеру картинку','самую большую картинку'][size]+'.',size,requested:targetNames[size]},items,id+'-'+size,r);
 }
 if(game==='missing'){
  const ids=sample(POOL,3+Math.min(level-1,3),r),gone=pick(ids,r);
  const choices=[gone,...sample(POOL.filter(id=>!ids.includes(id)),level<3?2:3,r)];
  return finish({...base,prompt:'Запомни картинки. Нажми «Готово».',items:ids.map(image),remaining:ids.filter(id=>id!==gone).map(image),memory:true,hiddenPrompt:'Какой картинки не хватает?'},choices.map(image),gone,r);
 }
 const useSyllable=level>=3&&(level===5||r()<0.65);
 const a=useSyllable?SYLLABLE_WORDS:LETTER_WORDS;
 const [id,answer]=pick(a,r);
 // Для ребёнка название произносится по кнопке, на рисунке нет написанного ответа.
 const options=sample((useSyllable?SYLLABLES:LETTERS).filter(x=>x!==answer),level<3?2:3,r);
 return finish({...base,prompt:useSyllable?'С какого слога начинается слово «'+BY_ID[id].name.toLowerCase()+'»?':'С какой буквы начинается слово «'+BY_ID[id].name.toLowerCase()+'»?',target:image(id),syllable:useSyllable},[answer,...options].map(word),answer,r);
}
export function newState(age=3,game='pair',seed=2027,level=1){
 if(![3,4,5,6].includes(age))age=3;
 if(!gamesFor(age).some(g=>g.id===game))game=gamesFor(age)[0].id;
 return {age,game,seed:Number(seed)>>>0,level:Math.min(MAX_LEVEL,Math.max(MIN_LEVEL,Math.floor(level)||1)),step:0,correct:0,miss:0,done:0,rest:false,hidden:false};
}
export function restore(raw){
 if(!raw||!Number.isInteger(raw.seed)||raw.seed<0||raw.seed>4294967295||![3,4,5,6].includes(raw.age)||!gamesFor(raw.age).some(g=>g.id===raw.game))return null;
 if(!Number.isInteger(raw.level)||raw.level<1||raw.level>5||!Number.isInteger(raw.step)||raw.step<0||raw.step>10000000||
 !Number.isInteger(raw.correct)||raw.correct<0||raw.correct>2||!Number.isInteger(raw.miss)||raw.miss<0||raw.miss>1||!Number.isInteger(raw.done)||raw.done<0||raw.done>5||
 typeof raw.rest!=='boolean'||typeof raw.hidden!=='boolean')return null;
 return {...newState(raw.age,raw.game,raw.seed,raw.level),step:raw.step,correct:raw.correct,miss:raw.miss,done:raw.done,rest:raw.rest,hidden:raw.hidden};
}
export function activeTask(state){return task(state.game,state.seed,state.level,state.age,state.step);}
export function answer(state,key){
 if(state.rest||(state.game==='missing'&&!state.hidden))return {state,accepted:false,correct:false};
 const q=activeTask(state);if(!q.choices.some(x=>x.key===key))return {state,accepted:false,correct:false};
 if(q.answer===key){
  const c=state.correct+1,done=state.done+1;
  return {accepted:true,correct:true,state:{...state,correct:c===3?0:c,miss:0,level:c===3?Math.min(MAX_LEVEL,state.level+1):state.level,step:state.step+1,done,rest:done===5,hidden:false}};
 }
 const miss=state.miss+1;
 // После двух промахов меняем задание и уменьшаем сложность, не показываем плохих оценок.
 return {accepted:true,correct:false,state:{...state,correct:0,miss:miss===2?0:miss,level:miss===2?Math.max(MIN_LEVEL,state.level-1):state.level,step:miss===2?state.step+1:state.step,hidden:miss===2?false:state.hidden}};
}
export function reveal(state){return state.game==='missing'&&!state.rest?{...state,hidden:true}:state;}
export function resume(state){return {...state,rest:false,done:0};}
export function changeGame(state,game,age=state.age){return newState(age,game,state.seed,state.level);}
