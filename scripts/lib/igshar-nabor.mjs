import {nabor,dva} from './shkola-listy.mjs';
import {listy,zagolovok,pole,levo,T,abzac,liniya,OTV} from './chasti-lista.mjs';
import {exercises,winningMoves,road} from '../../site/js/engine/igshar.js';
import {PALETTE,patterns} from '../../site/js/engine/igshar-vid.js';
import {TIPS,WAVES} from '../../site/js/engine/igshar-tips.js';
const header=(t,p)=>zagolovok(t,p).map(v=>v.size===4?{...v,size:4.4}:v);
const circle=(x,y,r,fill,stroke='#33434c',lw=.32)=>({d:'M-1 0A1 1 0 1 0 1 0A1 1 0 1 0 -1 0Z',m:[x,y,r],fill,stroke,lw:lw/r});
function ball(v,x,y,r){return [circle(x,y,r,PALETTE[v]),{d:patterns[v],m:[x,y,r],fill:'none',stroke:v===4||v===7?'#163d3d':'#fff',lw:v===4?.19:.15}];}
function grid(a,n,x,y,k,route=[],from=-1,to=-1){
 const out=[];for(let i=0;i<n*n;i++){const X=x+i%n*k,Y=y+Math.floor(i/n)*k;out.push(pole(X,Y,k,k,route.includes(i)?'#e2f0e3':'#fff',.3));if(a[i])out.push(...ball(a[i],X+k/2,Y+k/2,k*.37));}
 if(route.length)for(let j=1;j<route.length;j++){const a=route[j-1],b=route[j];out.push(liniya(x+(a%n+.5)*k,y+(Math.floor(a/n)+.5)*k,x+(b%n+.5)*k,y+(Math.floor(b/n)+.5)*k,.8,OTV));}
 if(from>=0){out.push(circle(x+(from%n+.5)*k,y+(Math.floor(from/n)+.5)*k,k*.45,'none','#178b4f',.7));out.push(circle(x+(to%n+.5)*k,y+(Math.floor(to/n)+.5)*k,k*.4,'none','#1859b4',.7));}
 return out;
}
const paper=()=>[...header('Шарики: поле 9 × 9','Переноси шарики по свободным клеткам.'),...grid(Array(81).fill(0),9,15,34,20),levo('Очки: __________________',15,231,5.5),...abzac('Собери пять шариков одного цвета в ряд по горизонтали, вертикали или диагонали. Убери ряд. Если ряд не собран, достань три новых кружка из мешочка.',15,247,165,4.8,{shag:7}).chasti,T('Освободившиеся кружки возвращай в мешочек.',105,280,4.6)];
const tokens=()=>[...header('Шарики для вырезания','Семь цветов, семь разных узоров.'),...Array.from({length:84},(_,i)=>ball(Math.floor(i/12)+1,20+i%12*15.4,42+Math.floor(i/12)*34,6.4)).flat(),...Array.from({length:7},(_,i)=>T(['Красные','Синие','Зелёные','Жёлтые','Фиолетовые','Оранжевые','Бирюзовые'][i],105,42+i*34+12,4.8)),T('Вырежи кружки и сложи в мешочек.',105,280,4.7)];
const tasks=exercises(8,9,5,7,100);
const taskSheet=(a,i)=>o=>[...header(o?'Найди ход: ответы':'Найди ход','Один перенос собирает пять шариков в ряд.'),...a.flatMap((e,j)=>{const y=36+j*120,win=o?winningMoves(e.board,e.n,e.length)[0]:null;return [levo('Задача '+(i*2+j+1),12,y+6,5.4,{zhirno:true}),...grid(e.board,e.n,65,y,10,win?road(e.board,e.n,win.from,win.to):[],win?.from??-1,win?.to??-1),...abzac(o?'Зелёный круг: шарик. Синий: цель.':'Обведи шарик и отметь клетку назначения.',12,y+18,48,4.6).chasti];}),T('Учитывай только свободные клетки на пути.',105,280,4.6)];
const wave=o=>[...header(o?'Дорога волной: ответы':'Дорога волной','Н – начало, К – конец. Найди кратчайшую дорогу без диагоналей.'),...WAVES.flatMap((e,j)=>{const x=77,y=33+j*80,k=9,p=o?road(e.a,7,e.from,e.to):[];return [levo('Поле '+(j+1),12,y+6,5.2,{zhirno:true}),...e.a.flatMap((v,i)=>{const X=x+i%7*k,Y=y+Math.floor(i/7)*k,num=p.indexOf(i),label=i===e.from?'Н':i===e.to?'К':o&&num>=0?String(num):'';return [pole(X,Y,k,k,v===1?'#849ca8':num>=0?'#e2f0e3':'#fff',.3),...(label?[T(label,X+k/2,Y+6.2,4.8)]:[])];}),...abzac(o?'Длина: '+(p.length-1)+' переходов.':'Проставь числа волны и отметь путь.',12,y+18,60,4.5).chasti];}),T('По диагонали переходить нельзя.',105,280,4.6)];
const memo=()=>[...header('Шарики: семь приёмов','Цвет и узор обозначают один и тот же вид шарика.'),...TIPS.flatMap((t,i)=>{const y=32+i*35;return [...grid(t.board,t.n,12,y,4.3,t.path),levo(t.name,50,y+5,5.2,{zhirno:true}),...abzac(t.text,50,y+13,135,4.4,{shag:6.1}).chasti];}),T('Сначала найди ряд, затем переноси шарик.',105,280,4.6)];
export const NABORY={igshar:nabor('igra-shariki',[
{id:'pole',n:'Поле 9 × 9 и кружки для игры',t:'Поле и 84 кружка',alt:'пустая сетка и цветные кружки с узорами',listy:listy(paper,tokens)},
{id:'zadachi',n:'Шарики: найди выигрышный ход',t:'Восемь задач с ответами',alt:'восемь полей с единственным выигрышным переносом',listy:listy(...[0,1,2,3].flatMap(i=>[()=>taskSheet(tasks.slice(i*2,i*2+2),i)(false),()=>taskSheet(tasks.slice(i*2,i*2+2),i)(true)]))},
{id:'volna',n:'Дорога волной: задачи на поиск пути',t:'Три поля с ответами',alt:'три лабиринта с единственной дорогой',listy:dva(wave)},
{id:'pamyatka',n:'Семь приёмов игры в шарики',t:'Памятка с семью схемами',alt:'семь авторских схем расположения шариков',listy:listy(memo)}
],[0,1,2,'#537a71'],['Шарики','поле и логические задачи','<circle cx="40" cy="45" r="15" fill="#d84c49"/><circle cx="73" cy="45" r="15" fill="#3268c8"/><circle cx="56" cy="72" r="15" fill="#2c9b64"/>'])};
