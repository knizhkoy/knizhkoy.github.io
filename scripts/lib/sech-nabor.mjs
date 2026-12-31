import {R,ZADACHI,opis} from '../../site/js/engine/sech-zadachi.js';
import {TELA} from '../../site/js/engine/sech.js';
import {risunok} from '../../site/js/engine/sech-risunok.js';
import {T,levo,liniya,listy,OTV} from './chasti-lista.mjs';
import {nabor} from './shkola-listy.mjs';
import {text} from './listy.mjs';
const head=(t,p)=>[T(t,105,20,7.4),T(p,105,29,4.6,{c:'#444444'})];
const DIAGRAMS=[];
const diagram=(id,box,o)=>{const d=risunok(R[id],{box,reshenie:o,aux:false,size:4.6});DIAGRAMS.push({id,box,o,...d});return d.parts;};
const poster=()=>[
 ...head('Построение сечений','Три точки не на одной прямой задают плоскость.'),
 levo('1. Две точки в одной грани – проведи прямую.',12,43,5.4,{zhirno:true}),
 levo('2. Продли след до прямой общего ребра.',12,55,5.4,{zhirno:true}),
 levo('3. Через две общие точки построй новый след.',12,67,5.4,{zhirno:true}),
 levo('4. Следы на параллельных гранях параллельны.',12,79,5.4,{zhirno:true}),
 ...diagram(4,[12,88,186,111],true),
 levo('5. Отметь только точки на самих рёбрах.',12,213,5.4,{zhirno:true}),
 levo('6. Соедини соседние вершины по граням.',12,225,5.4,{zhirno:true}),
 levo('Проверь: контур замкнут?',12,239,5.8,{zhirno:true,c:OTV}),
 levo('Невидимые линии показывай пунктиром.',12,252,5.4),
 levo('Вспомогательные точки за рёбрами – не вершины.',12,264,4.8),
 levo('В кубе возможно до шести сторон сечения.',12,278,5.3,{zhirno:true})
];
const groups=[['kub','Куб',[0,1,2,3,4,5]],['par','Параллелепипед',[6,7,8,9]],['tetra','Тетраэдр',[10,11,12,18]],['piramida','Пирамида',[14,15,17,19]]];
const page=(n,ids,o)=>()=>{
 const out=head(o?n+' – ответы':n+' – сечения',o?'Розовым цветом выделено сечение.':'Построй сечение. Доля отсчитана от первой буквы ребра.');
 ids.forEach((id,i)=>{
  const y=39+i*126;out.push(levo((id+1)+'. '+opis(ZADACHI[id]),12,y,4.6,{zhirno:true}),...diagram(id,[12,y+5,186,103],o));
  if(o)out.push(levo(R[id].klass,12,y+113,5.3,{zhirno:true,c:OTV}));
  else out.push(levo('Вид сечения:',12,y+113,4.6),liniya(43,y+114,198,y+114,.3,'#888'));
 });return out;
};
const split=a=>Array.from({length:a.length/2},(_,i)=>a.slice(i*2,i*2+2));
const blanks=groups.map(([id,n,ids])=>({id,n:'Построение сечений: '+n.toLowerCase(),alt:n+': '+ids.length+' заготовки с тремя точками',t:n+' · '+ids.length+' чертежей',listy:listy(...split(ids).map(g=>page(n,g,false)))}));
const answers=groups.flatMap(([id,n,ids])=>split(ids).map(g=>page(n,g,true)));
export const LISTY=[{id:'pamyatka',n:'Построение сечений – памятка',alt:'правила построения и сечение куба',t:'Памятка А4',listy:listy(poster)},...blanks,{id:'otvety',n:'Ответы: построенные сечения',alt:'построения ко всем 18 чертежам',t:'Все ответы · 9 листов',listy:listy(...answers)}];
export const PARTS=[poster(),...groups.flatMap(([id,n,ids])=>split(ids).map(g=>page(n,g,false)())),...answers.map(f=>f())];
export {DIAGRAMS};
export const NABORY={sech:nabor('postroenie-secheniy',LISTY,[0,1,5,'#c2185b'],['Сечения','построения и чертежи',text('M, N, K',60,40,11)+text('3 точки',60,59,8)])};
