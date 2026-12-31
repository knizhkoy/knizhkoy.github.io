import {nabor,dva} from './shkola-listy.mjs';
import {listy,zagolovok,T,pole,levo,abzac,liniya,OTV} from './chasti-lista.mjs';
import {makeExercises,exact} from '../../site/js/engine/saper.js';
import {TIPS} from '../../site/js/engine/saper-ris.js';
const header=(t,p)=>zagolovok(t,p).map(v=>v.size===4?{...v,size:4.4}:v);
const kids=makeExercises(8,4,4,3,4,true,200),school=makeExercises(6,8,8,8,8,true);
const hedgehog=(x,y,k)=>({d:'M1 5L0 3 2 2 2 0 4 1 5 0 6 2 8 2 7 4 9 5 7 7 1 7Z M2 6Q4 2 7 4L9 5 8 6Z',m:[x,y,k],fill:'#a56f43',stroke:'#503b2d',lw:.3});
function grid(e,x,y,k,answers=false){
 const result=answers?exact(e.w,e.h,e.k,e.values,e.open,e.flags):null;
 return e.values.flatMap((v,i)=>{const a=x+(i%e.w)*k,b=y+Math.floor(i/e.w)*k,hidden=!e.open[i],safe=result?.safe.includes(i),hog=result?.hedges.includes(i);
 const rect=pole(a,b,k,k,hidden?(safe?'#e2f0e3':'#e6e9ed'):'#fff',.3);
 if(hog)return [rect,hedgehog(a+k*.14,b+k*.2,k*.075)];
 if(safe)return [rect,liniya(a+k*.25,b+k*.52,a+k*.44,b+k*.72,.6,OTV),liniya(a+k*.44,b+k*.72,a+k*.75,b+k*.30,.6,OTV)];
 return [rect,...(hidden?[]:[T(v,a+k/2,b+k/2+2,Math.min(6,k*.52))])];
 });
}
const kidSheet=(a,idx)=>o=>[...header(o?'Найди ёжиков: ответы':'Найди ёжиков','В каждом поле спрятались три ёжика. Число показывает их соседство.'),...a.flatMap((e,i)=>{const x=18+(i%2)*95,y=38+Math.floor(i/2)*116;return [levo('Поле '+(idx*4+i+1),x,y-3,4.8,{zhirno:true}),...grid(e,x,y,18,o),...abzac(o?'Ёжики отмечены рисунком, безопасные клетки галочкой.':'Отметь ёжиков, затем открой безопасные клетки.',x,y+83,72,4.5).chasti];}),T('Учитывай соседей по диагонали.',105,279,4.6)];
const schoolSheet=(a,idx)=>o=>[...header(o?'Сапёр 8 × 8: ответы':'Сапёр 8 × 8','На каждом поле 8 ёжиков. Найди их по соседним числам.'),...a.flatMap((e,i)=>{const x=65,y=37+i*120;return [levo('Поле '+(idx*2+i+1),12,y+6,5,{zhirno:true}),...grid(e,x,y,11,o),...abzac(o?'Ёжики отмечены рисунком.':'Закрась клетки с ёжиками.',12,y+18,48,4.5).chasti];}),T('Числа учитывают соседей по стороне и диагонали.',105,280,4.6)];
const letter={A:'А',B:'Б',C:'В',D:'Г',F:'Ф'};
function mini(t,x,y){const k=9;return [...t.before.flatMap((row,r)=>row.flatMap((v,c)=>[pole(x+c*k,y+r*k,k,k,typeof v==='number'?'#fff':'#e6e9ed',.3),T(letter[v]??v,x+c*k+k/2,y+r*k+6,5)])),...t.after.flatMap(([v,q],c)=>[pole(x+c*k,y+t.before.length*k+2,k,k,q==='s'?'#b8e4c1':'#fbd3a4',.3),T(letter[v],x+c*k+k/2,y+t.before.length*k+8,5)])];}
const memo=()=>[...header('Сапёр: семь приёмов','Зелёный – безопасная клетка, оранжевый – клетка с ёжиком.'),...TIPS.flatMap((t,i)=>{const y=34+i*35;return [...mini(t,12,y),levo(t.name,66,y+5,5.2,{zhirno:true}),...abzac(t.text,66,y+13,120,4.4,{shag:6.1}).chasti];}),T('Сначала рассуждай, потом открывай клетку.',105,280,4.5)];
const blank=(w,h,k)=>()=>{const size= Math.min(154/w,100/h),x=105-w*size/2;return [...header('Сапёр вдвоём '+w+' × '+h,'Каждый рисует ёжиков на своём поле и закрывает его от соперника.'),...['Моё поле','Поле соперника'].flatMap((t,i)=>{const y=38+i*122;return [levo(t,12,y+6,5.2,{zhirno:true}),...Array.from({length:w*h},(_,j)=>pole(x+(j%w)*size,y+Math.floor(j/w)*size,size,size,'none',.3)),levo('Ёжиков: '+k,12,y+17,4.5),levo('Ходов: ____',12,y+28,4.5)];}),T('Назови клетку. Соперник сообщит число соседних ёжиков.',105,280,4.6)];};
export const NABORY={saper:nabor('saper-onlayn',[
{id:'malyshi',n:'Найди ёжиков: поля 4 × 4',t:'Восемь маленьких полей и ответы',alt:'восемь полей 4 на 4 с единственным решением',listy:listy(()=>kidSheet(kids.slice(0,4),0)(false),()=>kidSheet(kids.slice(0,4),0)(true),()=>kidSheet(kids.slice(4,8),1)(false),()=>kidSheet(kids.slice(4,8),1)(true))},
{id:'zadachi',n:'Задачи Сапёра 8 × 8',t:'Шесть задач и ответы',alt:'поля 8 на 8 с восемью ёжиками',listy:listy(...[0,1,2].flatMap(i=>[()=>schoolSheet(school.slice(i*2,i*2+2),i)(false),()=>schoolSheet(school.slice(i*2,i*2+2),i)(true)]))},
{id:'pamyatka',n:'Памятка семи приёмов Сапёра',t:'Правила и семь схем',alt:'семь схем логических выводов',listy:listy(memo)},
{id:'vdvoem',n:'Сапёр вдвоём: пустые поля',t:'Поля 8 × 8 и 10 × 10',alt:'две сетки с местами для записей',listy:listy(blank(8,8,6),blank(10,10,12))}
],[0,1,2,'#537a71'],['Сапёр','логические задачи','<rect x="25" y="24" width="72" height="60" fill="#e6e9ed" stroke="#414c52"/><path d="M49 24V84M73 24V84M25 44H97M25 64H97" stroke="#414c52"/>'])};
