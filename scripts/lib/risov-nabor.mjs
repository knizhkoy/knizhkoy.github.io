import {T,levo,liniya,pole,listy,OTV,abzac} from './chasti-lista.mjs';
import {dva,nabor} from './shkola-listy.mjs';
import {STARTERS} from '../../site/js/engine/risov-slova.js';
const P=(d,m=[0,0,1],stroke='#333',lw=.65,fill='none')=>({d,m,stroke,lw,fill});
const title=(t,s)=>[T(t,105,18,7),T(s,105,26,4.4)];
const дорисуй=i=>()=>[...title('Дорисуй картинку: лист '+(i+1),'Придумай, чем станет каждая линия.'),...Array.from({length:3},(_,j)=>{
 const y=34+j*82;return [pole(12,y,186,76,'none',.4),levo(String(i*3+j+1)+'.',16,y+7,4.8),P(STARTERS[i*3+j],[78,y+5,.64],'#555',.85)];
}).flat(),T('Дай каждой картинке своё название.',105,280,4.6)];
const patterns=[
['M0 18Q10 0 20 18T40 18T60 18','Дуги'],
['M8 16a7 7 0 1 0 14 0a7 7 0 1 0 -14 0 M33 16a10 10 0 1 0 20 0a10 10 0 1 0 -20 0','Круги'],
['M0 16Q8 3 16 16T32 16T48 16T64 16','Волны'],
['M3 3L3 28M12 3V28M21 3V28M30 3V28M39 3V28M48 3V28M57 3V28','Ровные линии'],
['M32 16q0 -5 5 -5q8 0 8 8q0 12 -12 12q-16 0 -16 -16q0 -13 13 -13','Спираль']
];
function ruka(){return [...title('Упражнения для руки','Обведи образец. Повтори линии справа.'),...patterns.flatMap(([d,n],i)=>{const y=35+i*48;return [levo((i+1)+'. '+n,14,y+5,4.5),pole(12,y+10,88,34,'none',.35),pole(110,y+10,88,34,'none',.35),P(d,[27,y+12,1],'#a6a6a6',.8)];}),T('Двигай рукой плавно и не спеши.',105,280,4.6)];}
function colorWheel(){const cx=105,cy=114,r=75,xy=a=>[cx+r*Math.cos(a),cy+r*Math.sin(a)],labels=['Жёлтый','Оранжевый','Красный','Фиолетовый','Синий','Зелёный'];
return [...title('Цветовой круг','Раскрась части по номерам.'),...Array.from({length:6},(_,i)=>{const a=Math.PI*(-.5+i/3),b=a+Math.PI/3;const [x,y]=xy(a),[u,v]=xy(b);const t=(a+b)/2;return [P('M'+cx+' '+cy+'L'+x+' '+y+'A'+r+' '+r+' 0 0 1 '+u+' '+v+'Z',[0,0,1],'#333',.65),T(i+1,cx+r*.64*Math.cos(t),cy+r*.64*Math.sin(t)+2.4,7)];}).flat(),...labels.flatMap((n,i)=>{const x=14+i%2*95,y=204+Math.floor(i/2)*18;return [levo((i+1)+'. '+n,x,y,5),pole(x+62,y-7,22,11,'none',.4)];}),
...abzac('Смешай красный с жёлтым, жёлтый с синим, синий с красным. Сравни с цветами круга.',14,260,157,4.6).chasti,T('Попробуй разные оттенки.',105,280,4.6)];}
const SHAPES=[
[[6,1],[4,2],[3,4],[1,3],[1,6],[3,7],[4,5],[6,6]],
[[6,1],[4,2],[4,3],[2,3],[2,5],[4,5],[4,7],[6,8]]
];
const grids=(answer)=>[...title(answer?'Симметрия по клеткам: ответы':'Симметрия по клеткам',answer?'Вторая половина отражена относительно оси.':'Дорисуй вторую половину каждой фигуры.'),...SHAPES.flatMap((pts,i)=>{
 const x=36,y=35+i*119,k=11.5,c=105;const path=(reflect)=>'M'+pts.map(([a,b])=>[(reflect?12-a:a)*k+x,b*k+y].join(' ')).join('L');
 return [...Array.from({length:13},(_,j)=>liniya(x+j*k,y,x+j*k,y+9*k,.18,'#9eb1bf')),...Array.from({length:10},(_,j)=>liniya(x,y+j*k,x+12*k,y+j*k,.18,'#9eb1bf')),liniya(c,y,c,y+9*k,.7,'#333'),P(path(false),[0,0,1],'#222',1.1),...(answer?[P(path(true),[0,0,1],OTV,1.1)]:[]),T(i===0?'Узор с острыми лепестками':'Узор со ступеньками',105,y+111,4.4)];
}),T(answer?'Сравни свои линии с ответом.':'Проверь: на обеих половинах одинаковое число клеток.',105,280,4.6)];
const LIST=[
{id:'dorisuy',n:'Дорисуй картинку: восемь листов',alt:'двадцать четыре незаконченные линии для свободного рисунка',t:'Дорисуй: 24 линии на восьми листах',listy:listy(...Array.from({length:8},(_,i)=>дорисуй(i)))},
{id:'ruka',n:'Упражнения для руки: линии и фигуры',alt:'пять образцов плавных линий и место для повторения',t:'Пять упражнений для руки',listy:listy(ruka)},
{id:'cveta',n:'Цветовой круг для раскрашивания',alt:'шесть пустых секторов круга с номерами и названиями цветов',t:'Раскрась цветовой круг',listy:listy(colorWheel)},
{id:'simmetriya',n:'Симметричные рисунки по клеткам и ответы',alt:'две половины геометрических узоров и отдельный лист ответов',t:'Дорисуй по клеткам, с ответами',listy:dva(grids)}
];
export const NABORY={risov:nabor('risovalka-onlayn',LIST,[0,1,3,'#216d93'],['Рисуем на бумаге','линии и симметрия','<path d="M16 73Q48 3 80 73M54 70L87 21L96 28L63 77L54 70Z" fill="none" stroke="#216d93" stroke-width="3" stroke-linecap="round"/>'])};
