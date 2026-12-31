import {allTypes,shuffle,rng,typeGroup} from '../../site/js/engine/madzh.js';
import {classicIcon,simpleIcon,classicName,iconSvg} from '../../site/js/engine/madzh-risunki.js';
import {T,levo,pole,liniya,listy,abzac,zagolovok,OTV} from './chasti-lista.mjs';
import {dva,nabor} from './shkola-listy.mjs';
// Рисунок масштабируется целиком; линии и заливки те же, что на игровом поле.
const draw=(parts,x,y,s)=>parts.map(p=>p.t?T(p.t,x+p.x*s,y+p.y*s,p.size*s,{c:p.c,zhirno:true}):({d:p.d,m:[x,y,s],fill:p.fill,stroke:p.stroke,lw:p.lw*s}));
const tile=(id,kind,x,y,w,h)=>[
 pole(x,y,w,h,'#fff9e9',.35),...draw(kind==='simple'?simpleIcon(typeGroup(id)):classicIcon(id),x+(w-Math.min(w-5,h-5))/2,y+(h-Math.min(w-5,h-5))/2,Math.min(w-5,h-5)/100)
];
function pairs(level,answers){
 const easy=level===1,n=easy?12:24,cols=easy?4:6,rows=easy?6:8,w=180/cols,h=240/rows;
 const types=shuffle(Array.from({length:36},(_,i)=>i),rng(easy?27:108)).slice(0,n);
 const cards=shuffle(types.flatMap((t,i)=>[{type:t,pair:i+1},{type:t,pair:i+1}]),rng(easy?123:456));
 const out=[...zagolovok('Найди пары: уровень '+level+(answers?' – ответы':''),'Отметь одинаковые рисунки одним номером')];
 cards.forEach((p,i)=>{
  const x=15+(i%cols)*w,y=35+Math.floor(i/cols)*h,s=Math.min(w-10,h-10)/100;
  out.push(pole(x+.7,y+.7,w-1.4,h-1.4,'#fff9e9',.3),...draw(simpleIcon(p.type),x+(w-s*100)/2,y+(h-s*100)/2,s));
  out.push(levo(String(i+1),x+2.5,y+5.7,4.2,{c:'#444'}));
  if(answers)out.push(T(String(p.pair),x+w-5,y+h-3,5.2,{c:OTV,zhirno:true}));
  else out.push(liniya(x+w-9,y+h-3,x+w-2.5,y+h-3,.25,'#888'));
 });
 out.push(levo(answers?'Одинаковые красные числа отмечают пары.':'Пронумеруй пары от 1 до '+n+'.',15,284,4.4));
 return out;
}
function cutSheet(kind,types,num,total){
 const cols=6,w=30,h=39;
 const out=[...zagolovok('Кости для вырезания: '+(kind==='classic'?'классические':'простые'),`Лист ${num} из ${total}. Вырежи по линиям.`)];
 types.forEach((t,i)=>out.push(...tile(t,kind,15+(i%cols)*w,36+Math.floor(i/cols)*h,w,h)));
 out.push(levo('Смешай вырезанные кости и разложи их рисунками вверх.',15,280,4.4));
 return out;
}
const classicCuts=Array.from({length:4},(_,i)=>()=>cutSheet('classic',allTypes.slice(i*36,(i+1)*36),i+1,4));
// Для простого комплекта 36 разных рисунков, по две копии каждой.
const simpleIDs=[...Array.from({length:34},(_,i)=>i),34,38];
const simpleCuts=[()=>cutSheet('simple',simpleIDs,1,2),()=>cutSheet('simple',simpleIDs,2,2)];
const memo=()=>{
 const out=[...zagolovok('Маджонг: правила','Сними все пары с поля')];
 const rules=[
 ['1. Найди свободную кость','Сверху ничего нет, а слева или справа есть свободное место.'],
 ['2. Выбери пару','Для кругов, палочек, чисел, сторон света и драконов ищи такой же знак. Любые два цветка подходят друг другу. Любые два сезона тоже подходят.'],
 ['3. Сними обе кости','Теперь могут открыться новые кости. Если оба бока закрыты или сверху есть другая кость, подожди.'],
 ['4. Если ходов нет','Верни ход назад или перемешай оставшиеся кости. В новой раздаче есть путь до конца.']
 ];
 rules.forEach(([t,b],i)=>{const y=34+i*37;out.push(pole(12,y,186,34,i%2?'#e8f3fb':'#fff3c9',.3),levo(t,18,y+10,5.4,{zhirno:true}),...abzac(b,18,y+19,172,4.5,{shag:5.6}).chasti);});
 // Три диаграммы, не пересекающие подписи.
 const diagrams=[{x:12,label:'Свободна',mode:0},{x:76,label:'Закрыты бока',mode:1},{x:140,label:'Закрыта сверху',mode:2}];
 diagrams.forEach(({x,label,mode})=>{
   const y=205,w=18,h=24;
   out.push(pole(x+20,y,w,h,'#fff9e9',.4),...draw(classicIcon(0),x+21,y+4,.16));
   if(mode!==2)out.push(pole(x+2,y,w,h,'#b6baad',.3));
   if(mode===1)out.push(pole(x+38,y,w,h,'#b6baad',.3));
   if(mode===0)out.push(liniya(x+40,y+12,x+55,y+12,.7,'#207645'),liniya(x+51,y+8,x+55,y+12,.7,'#207645'),liniya(x+55,y+12,x+51,y+16,.7,'#207645'));
   if(mode===2)out.push(pole(x+24,y-4,w,h,'#ffe27a',.4));
   out.push(T(label,x+29,241,4.6));
 });
 out.push(...abzac('Цветок не образует пару с сезоном. В простом наборе ищи одинаковые картинки. Попробуй 36 костей, затем более крупные раскладки.',12,264,172,4.6).chasti);
 return out;
};
const table=()=>{
 const out=[...zagolovok('Классические кости маджонга','Круги, палочки, числа, стороны света, драконы, цветы и сезоны')];
 const group=(title,types,y,cols=9)=>{
  out.push(levo(title,15,y,5,{zhirno:true}));
  const w=Math.min(25,180/cols),h=31;
  types.forEach((id,i)=>out.push(...tile(id,'classic',15+i*w,y+5,w,h)));
 };
 group('Круги',[0,1,2,3,4,5,6,7,8],34);
 group('Палочки',[9,10,11,12,13,14,15,16,17],77);
 group('Числа',[18,19,20,21,22,23,24,25,26],120);
 group('Стороны света и драконы',[27,28,29,30,31,32,33],163,7);
 group('Цветы и сезоны',[34,35,36,37,38,39,40,41],206,8);
 out.push(...abzac('Обычные знаки – только одинаковые. Любые два цветка образуют пару, как и любые два сезона.',15,260,172,4.5,{zhirno:true}).chasti);
 out.push(levo('В полной раскладке 144 кости.',15,282,4.4));
 return out;
};
const cards=[
 {id:'pary-1',n:'Маджонг: найди пары, уровень 1',alt:'двенадцать пар рисунков и ответы',t:'Найди 12 пар',listy:dva(o=>pairs(1,o))},
 {id:'pary-2',n:'Маджонг: найди пары, уровень 2',alt:'двадцать четыре пары рисунков и ответы',t:'Найди 24 пары',listy:dva(o=>pairs(2,o))},
 {id:'vyrezat',n:'Кости маджонга для вырезания',alt:'полный классический комплект и простые картинки',t:'Вырежи кости и играй',listy:listy(...classicCuts,...simpleCuts)},
 {id:'pamyatka',n:'Маджонг: правила и таблица костей',alt:'памятка с рисунками и таблица традиционных знаков',t:'Правила и таблица костей',listy:listy(memo,table)}
];
export const NABORY={madzh:nabor('madzhong',cards,[0,1,3,'#207645'],['Маджонг','найди одинаковые пары','<rect x="22" y="16" width="37" height="57" rx="4" fill="#fff9e9" stroke="#243441" stroke-width="2"/><rect x="61" y="16" width="37" height="57" rx="4" fill="#fff9e9" stroke="#243441" stroke-width="2"/><g transform="translate(25 29) scale(.31)">'+classicIcon(2).map(p=>`<path d="${p.d}" fill="${p.fill}" stroke="${p.stroke}" stroke-width="${p.lw}"/>`).join('')+'</g><g transform="translate(64 29) scale(.31)">'+classicIcon(2).map(p=>`<path d="${p.d}" fill="${p.fill}" stroke="${p.stroke}" stroke-width="${p.lw}"/>`).join('')+'</g>'])};
