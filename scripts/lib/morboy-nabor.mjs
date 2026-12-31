import {BUKVY,FLOT,MAL,rasstanovka,seed,resheniya} from '../../site/js/engine/morboy.js';
import {GOLOVOLOMKI} from '../../site/js/engine/morboy-slova.js';
import {T,levo,liniya,pole,zagolovok,abzac,listy,OTV} from './chasti-lista.mjs';
import {dva,nabor} from './shkola-listy.mjs';
// Клетки остаются полностью свободными; буквы и цифры вне линий.
const grid=(x,y,n,d,{ships=[],rows=[],cols=[],water=[],given=[],size=4.4,coords=true}={})=>{
 const out=[],occupied=new Set(ships.flat());
 for(let r=0;r<n;r++)for(let c=0;c<n;c++){
  const i=r*n+c;
  if(occupied.has(i)||given.includes(i))out.push(pole(x+c*d,y+r*d,d,d,'#b9dfed'));
  if(water.includes(i))out.push(T('·',x+(c+.5)*d,y+(r+.5)*d+3.4,Math.max(size,12)));
 }
 for(let i=0;i<=n;i++){out.push(liniya(x+i*d,y,x+i*d,y+n*d,.28),liniya(x,y+i*d,x+n*d,y+i*d,.28));}
 for(let i=0;i<n;i++){
  if(coords)out.push(T(BUKVY[i],x+(i+.5)*d,y-2.2,size),T(i+1,x-4.5,y+(i+.65)*d,size));
  else {if(cols[i]!==''&&cols[i]!==undefined)out.push(T(cols[i],x+(i+.5)*d,y-3.2,6));if(rows[i]!==''&&rows[i]!==undefined)out.push(T(rows[i],x-5,y+(i+.65)*d,6));}
 }
 return out;
};
const two=()=>[...zagolovok('Морской бой: два поля','Поставь свои корабли. На чужом поле отмечай ходы.'),
 T('Своё поле',105,35,5.4),...grid(52.5,43,10,10.5),T('Чужое поле',105,161,5.4),...grid(52.5,169,10,10.5),
 T('4 клетки × 1; 3 × 2; 2 × 3; 1 × 4',105,282,4.6)];
const four=()=>[...zagolovok('Морской бой: четыре игры','На каждой паре полей сыграй одну партию.'),
 ...Array.from({length:4},(_,i)=>{
 const y=36+62*i;return [T('Игра '+(i+1),105,y-3,4.5),T('Своё',56,y+2,4.2),T('Чужое',150,y+2,4.2),...grid(33,y+9,10,4.6,{size:4.2}),...grid(127,y+9,10,4.6,{size:4.2})];
 }).flat()];
const mini=()=>[...zagolovok('Морской бой: поле 6 × 6','Пять кораблей: 3 клетки × 1; 2 × 2; 1 × 2.'),
 T('Своё поле',105,40,6),...grid(54,49,6,17),T('Чужое поле',105,164,6),...grid(54,173,6,17),
 T('Не ставь корабли вплотную, даже углами.',105,282,4.6)];
const memorial=()=>[
 ...zagolovok('Морской бой: памятка','Играй честно. Не показывай своё поле.'),
 ...abzac('1. Подпиши два поля: столбцы буквами, строки цифрами.',12,42,180,5.4).chasti,
 ...abzac('2. Поставь 10 кораблей: 1 на четыре клетки, 2 на три, 3 на две и 4 на одну.',12,70,180,5.4).chasti,
 ...Array.from({length:4},(_,i)=>{const len=4-i,y=96+i*12;return [T(len+(len===1?' клетка':' клетки'),35,y+5,4.6),...Array.from({length:len},(_,j)=>pole(62+j*7,y,7,7,'#b9dfed',.3)),levo('× '+(i+1),100,y+5,5)];}).flat(),
 ...abzac('3. Корабли не должны касаться друг друга ни сторонами, ни углами.',12,149,180,5.4).chasti,
 T('Верно',58,174,5),T('Неверно',151,174,5),
 ...grid(34,180,4,12,{ships:[[0,1],[8,12]],coords:false,rows:['','','',''],cols:['','','','']}),
 ...grid(127,180,4,12,{ships:[[0,1],[6,10]],coords:false,rows:['','','',''],cols:['','','','']}),
 ...abzac('4. Назови клетку. Мимо – точка и ход друга. Ранен или убит – крестик и ещё ход.',12,239,180,5).chasti,
 ...abzac('5. Побеждает тот, кто найдёт все корабли другого игрока.',12,268,180,5).chasti,
];
const cards=()=>[...zagolovok('Шесть расстановок','Разрежь по рамкам. Выбери карточку, не показывая другу.'),
 ...Array.from({length:6},(_,i)=>{
 const x=12+i%2*93,y=34+Math.floor(i/2)*82,ships=rasstanovka(FLOT,10,seed(i+19));
 return [pole(x,y,93,82,'none',.3),T('Расстановка '+(i+1),x+46.5,y+8,5),...grid(x+15,y+17,10,6,{ships,size:4.2})];
 }).flat()];
const puzzle=(q)=>(answer)=>{
 const solution=answer?resheniya(q)[0]:[];
 return [...zagolovok('Найди корабли: '+q.name.toLowerCase()+(answer?' – ответы':''),'Поле 6 × 6. У каждой строки и столбца число занятых клеток.'),
 ...abzac('Поставь один корабль на 3 клетки, два на 2 и два на 1. Корабли прямые и не касаются даже углами.',12,42,180,5.3).chasti,
 ...abzac('Точка показывает воду. Голубая клетка – часть корабля.',12,74,180,5.2).chasti,
 ...grid(39,109,6,22,{coords:false,rows:q.rows,cols:q.cols,ships:solution,water:q.water,given:q.ship}),
 T(answer?'Все числа совпали.':'Сверь число занятых клеток в каждой строке.',105,264,5),
 T(answer?'Решение единственное.':'Сверь столбцы и проверь расстояния между кораблями.',105,279,4.7)];
};
const e=(id,n,t,alt,listy)=>({id,n,t,alt,listy});
export const NABORY={morboy:nabor('morskoy-boy',[
 e('dva-polya','Морской бой: два больших поля','Два поля для одной игры','Две большие сетки 10 на 10',listy(two)),
 e('chetyre-igry','Морской бой: четыре игры','Четыре пары игровых полей','Восемь сеток с координатами',listy(four)),
 e('dlya-malyshey','Морской бой: для малышей','Два поля 6 на 6','Большие клетки для пяти кораблей',listy(mini)),
 e('pamyatka','Правила морского боя','Памятка с правилами','Состав флота и схемы соседства',listy(memorial)),
 e('rasstanovki','Морской бой: шесть расстановок','Карточки для разрезания','Шесть разных готовых флотов',listy(cards)),
 e('naydi-korabli','Найди корабли: три уровня','Головоломки с ответами','Три поля с числовыми подсказками',listy(...GOLOVOLOMKI.flatMap(q=>[()=>puzzle(q)(false),()=>puzzle(q)(true)])))
 ],[0,2,5,'#447d98'],['Морской бой','поля и головоломки','<path d="M24 54H96L84 68H36Z" fill="#b9dfed" stroke="#222"/><path d="M60 18V54H80Z" fill="#ffe27a" stroke="#222"/><path d="M54 21V54H29Z" fill="#fff" stroke="#222"/>'])};
