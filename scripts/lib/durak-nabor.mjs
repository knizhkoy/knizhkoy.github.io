import {listy,T,levo,abzac,liniya,pole,OTV} from './chasti-lista.mjs';
import {nabor} from './shkola-listy.mjs';
import {RANK,SUITS,rank,suit,ending,name} from '../../site/js/engine/durak.js';
import {ZNAKI} from '../../site/js/engine/kosyn-vid.js';
import {PUZZLES} from '../../site/js/engine/durak-zadachi.js';
import {solve} from '../../site/js/engine/durak-solver.js';
const title=(a,b)=>[T(a,105,18,7.2),T(b,105,26,4.6)];
const color=s=>s<2?'#b11926':'#222';
const znak=(s,x,y,w)=>({d:ZNAKI[s],m:[x,y,w/100],fill:color(s)});
function card(c,x,y,w=20,h=29,answer=false){const s=suit(c),r=RANK[rank(c)],out=[pole(x,y,w,h,'#fff',answer?.8:.34),levo(r,x+2,y+7,5.7,{c:color(s),zhirno:true}),znak(s,x+11,y+2,6),znak(s,x+w/2-5,y+h/2-3,10)];if(answer)out[0].stroke=OTV;return out;}
function memo(){
 const out=title('Дурак: памятка','Правила подкидного и переводного');
 const sections=[
  ['Раздай карты','Игроков от двух до четырёх. Каждому по шесть карт. Козырь под колодой. Первым ходит тот, у кого младший козырь.'],
  ['Побей карту','Старшая карта той же масти бьёт младшую. Козырь бьёт любую другую масть. Козырь бьётся только старшим козырем.'],
  ['Подкинь или возьми','Подкидывай достоинства со стола. В первом бою до пяти карт, дальше до шести и не больше числа карт на руке отбивающегося в начале боя.'],
  ['Переведи','В переводном до первого отбоя можно положить карту того же достоинства и передать атаку по кругу. У нового игрока должно хватать карт.'],
  ['Добери карты','После боя добери до шести: сначала атакующий, остальные по кругу, отбивавшийся последним. Если взял карты, следующий игрок начинает атаку.'],
  ['Проверь старшинство','36 карт: 6, 7, 8, 9, 10, В, Д, К, Т. В колоде 24 карты начинай с девятки, в 52 – с двойки. Последний с картами проигрывает.']
 ];
 let y=38;for(const [h,t] of sections){out.push(levo(h,12,y,6.1,{zhirno:true,c:'#28517d'}));const a=abzac(t,12,y+9,172,5,{shag:7.1});out.push(...a.chasti);y+=41;}
 return out;
}
function tally(){
 const out=title('Таблица результатов','Запиши имена игроков и результаты партий.');
 const x=15,y=36,w=[22,39,39,39,39],total=w.reduce((a,b)=>a+b,0),h=14,rows=15;
 out.push(pole(x,y,total,h,'#f0e8c8',.4));let xx=x;w.forEach((v,i)=>{out.push(T(i===0?'Партия':'Игрок '+i,xx+v/2,y+9,4.7,{zhirno:true}));xx+=v;});
 for(let i=1;i<=rows;i++){out.push(T(i===1?'Имя':i===rows?'Итог':String(i-1),x+w[0]/2,y+i*h+9,5.1));out.push(liniya(x,y+i*h,x+total,y+i*h,.3));}
 out.push(liniya(x,y+(rows+1)*h,x+total,y+(rows+1)*h,.45));xx=x;for(const v of [...w,0]){out.push(liniya(xx,y,xx,y+(rows+1)*h,.34));xx+=v;}
 out.push(T('В – вышел, П – проиграл, Н – ничья.',105,277,5.1));return out;
}
function puzzlePage(part,key){
 const out=title('Найди выигрышный ход'+(key?' – ответы':''),key?'Выигрышная первая карта выделена рамкой.':'Козырь указан. Колода пуста. Отметь первый ход.');
 for(let j=0;j<3;j++){
  const i=part*3+j,q=PUZZLES[i],y=36+80*j,s=ending(q.hands,q.trump,q.variant),a=solve(s).winning[0].c;
  out.push(levo('Задача '+(i+1)+': '+(q.variant==='transfer'?'переводной':'подкидной'),12,y,5.3,{zhirno:true}),T('Козырь: '+SUITS[q.trump],162,y,4.8),znak(q.trump,123,y-5,5));
  out.push(levo('Твои карты',12,y+11,4.8),levo('Карты соперника',112,y+11,4.8));
  q.hands[0].forEach((c,k)=>out.push(...card(c,12+22*k,y+14,20,29,key&&c===a)));
  q.hands[1].forEach((c,k)=>out.push(...card(c,112+22*k,y+14)));
  if(key)out.push(levo('Первый ход: '+name(a)+'.',12,y+55,5.3,{c:OTV,zhirno:true}),levo('Дальше играй точно, чтобы выиграть.',12,y+64,4.5));
  else{out.push(levo('Первый ход:',12,y+55,5.3),liniya(53,y+56,142,y+56,.3));}
 }
 out.push(T(key?'Ответ найден перебором всех возможных ходов.':'Выбери карту, с которой можно выиграть.',105,283,4.7));return out;
}
export const NABORY={durak:nabor('igra-durak',[
 {id:'pamyatka',n:'Дурак: правила и старшинство карт',t:'Памятка крупным шрифтом',alt:'раздача, отбой, подкидывание, перевод, добор, старшинство',listy:listy(memo)},
 {id:'schet',n:'Таблица результатов для компании',t:'Бланк для записи партий',alt:'четыре игрока, поля для имён и учёта результатов',listy:listy(tally)},
 {id:'zadachi',n:'12 задач с открытыми картами и ответами',t:'Четыре листа задач с ответами',alt:'двенадцать концовок с указанным козырем и выигрышными ходами',listy:listy(...[false,true].flatMap(k=>[0,1,2,3].map(i=>()=>puzzlePage(i,k))))}
],[0,1,2,'#2c6597'],['Дурак','правила и задачи','<rect x="22" y="17" width="33" height="48" rx="3" fill="#fff" stroke="#333"/><rect x="63" y="25" width="33" height="48" rx="3" fill="#fff" stroke="#333"/><path d="M38 25l11 14-11 14-11-14Z" fill="#b11926"/><path d="M79 32c-8 11-14 12-12 19 3 7 10 5 12 0 2 5 9 7 12 0 2-7-4-8-12-19Z M77 48l-3 12h10l-3-12Z" fill="#222"/>'])};
