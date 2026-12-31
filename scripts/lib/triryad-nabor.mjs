import {listy,T,levo,liniya,pole,OTV} from './chasti-lista.mjs';
import {nabor} from './shkola-listy.mjs';
import {SHAPES} from '../../site/js/engine/triryad-vid.js';
import {COLORS} from '../../site/js/engine/triryad.js';
import {PUZZLES} from '../../site/js/engine/triryad-data.js';
const title=(a,b)=>[T(a,105,18,7.2),T(b,105,26,4.6)];
const shape=(v,x,y,w)=>({d:SHAPES[v],m:[x+1,y+1,(w-2)/100],fill:COLORS[v],stroke:'#263238',lw:.25});
function lattice(x,y,n,w,items=null,answer=null){
 const out=[pole(x,y,n*w,n*w,'#fff',.5)];
 for(let j=1;j<n;j++)out.push(liniya(x+j*w,y,x+j*w,y+n*w,.25,'#8895a0'),liniya(x,y+j*w,x+n*w,y+j*w,.25,'#8895a0'));
 if(items)items.forEach((v,i)=>out.push(shape(v,x+(i%n)*w,y+Math.floor(i/n)*w,w)));
 if(answer)for(const i of [answer.a,answer.b]){const a=x+(i%n)*w,b=y+Math.floor(i/n)*w;out.push(pole(a+.6,b+.6,w-1.2,w-1.2,'none',.85));out[out.length-1].stroke=OTV;}
 return out;
}
function field(){
 const out=title('Три в ряд – поле 8 × 8','Разложи 64 фишки так, чтобы троек не было.');
 out.push(...lattice(13,43,8,23));out.push(T('Меняй соседние фишки местами.',105,247,5.6),T('Убери ряд из трёх одинаковых фигур.',105,260,5.6),T('Сдвинь фишки вниз и заполни пустые клетки.',105,273,5.1));return out;
}
function tokens(){
 const out=title('Фишки для игры «Три в ряд»','Вырежи 64 квадрата по линиям.');
 const seq=Array.from({length:64},(_,i)=>i%6);
 out.push(...lattice(13,43,8,23,seq));out.push(T('Круг, квадрат, треугольник, звезда, капля, ромб.',105,247,4.8),T('Для маленького поля используй 36 фишек.',105,261,5.2),T('Остальные фишки оставь в запасе.',105,274,5.2));return out;
}
function smallField(){
 const out=title('Три в ряд – поле 6 × 6','Разложи 36 фишек. Остальные оставь в запасе.');
 out.push(...lattice(15,40,6,30));out.push(T('Найди три одинаковые фигуры в ряд.',105,239,5.8),T('Поменяй две соседние фишки.',105,254,5.8),T('Убери совпадение, затем заполни пустые клетки.',105,270,5.1));return out;
}
function puzzleSheet(n,part,key){
 const count=2,base=(n===6?0:20)+part*count, out=title('Найди лучший ход – '+n+' × '+n+(key?' (ответы)':''),key?'Рамки показывают две фигуры для обмена.':'Отметь две соседние фигуры. Считай первое исчезновение.');
 for(let j=0;j<count;j++){
  const q=PUZZLES[base+j],y=38+j*122,w=n===6?16:12;
  out.push(levo('Задача '+(base+j+1),12,y,5.3,{zhirno:true}),...lattice(57,y+5,n,w,q.board,key?q.answer:null));
  if(key)out.push(T('Исчезнет фигур: '+q.answer.removed+'.',105,y+109,5.3,{c:OTV,zhirno:true}));
  else{out.push(levo('Уберётся фигур:',42,y+109,5.3),liniya(104,y+111,156,y+111,.35));}
 }
 out.push(T(key?'Новые фигуры после падения не считаем.':'После падения новые фигуры не учитывай.',105,283,4.7));return out;
}
const kidsRows=[
 [0,3,0,1,0,2],[1,5,3,1,4,1],[2,2,4,0,2,3],[4,0,4,1,5,4],[5,2,0,5,3,5],[3,4,3,3,1,0],[0,1,2,2,5,2],[5,3,4,1,4,4],
 [3,2,0,3,5,3],[1,4,1,3,2,1],[0,4,5,4,3,4],[5,5,2,0,1,5],[2,1,2,4,2,0],[0,0,4,5,0,3],[4,3,5,3,3,0],[5,2,1,1,3,1]
];
function kids(part,key){
 const out=title('Найди три одинаковых'+(key?' – ответы':''),key?'Рамки показывают одинаковые фигуры.':'В каждом ряду обведи три одинаковые фигуры.');
 for(let j=0;j<8;j++){
  const row=kidsRows[part*8+j],y=34+j*30,color=row.find(v=>row.filter(z=>z===v).length===3);
  out.push(T(String(j+1),18,y+14,5.3));
  row.forEach((v,i)=>{const x=30+27*i;out.push(shape(v,x,y,22));if(key&&v===color){const a=pole(x-.2,y-.2,22.4,22.4,'none',.7);a.stroke=OTV;out.push(a);}});
 }
 out.push(T(key?'Три одинаковые фигуры в каждом ряду.':'Назови форму и цвет каждой тройки.',105,283,5));return out;
}
export const NABORY={triryad:nabor('tri-v-ryad',[
 {id:'pole',n:'Игровое поле и 64 фишки для вырезания',t:'Поля 8 × 8, 6 × 6 и фишки',alt:'два пустых поля и шесть видов цветных фигур',listy:listy(field,tokens,smallField)},
 {id:'naydi-hod',n:'Найди лучший ход: два уровня с ответами',t:'Восемь задач на поле с ответами',alt:'задачи на 6 на 6 и 8 на 8 с выделенными обменами',listy:listy(...[6,8].flatMap(n=>[false,true].flatMap(k=>[0,1].map(i=>()=>puzzleSheet(n,i,k)))))},
 {id:'tri-odinakovyh',n:'Три одинаковые фигуры для малышей',t:'16 рядов для поиска с ответами',alt:'ряды из шести фигур, три одинаковые в каждом ряду',listy:listy(...[0,1].flatMap(i=>[false,true].map(k=>()=>kids(i,k))))}
],[0,1,2,'#2475bb'],['Три в ряд','найди тройку','<circle cx="30" cy="30" r="13" fill="#ca3047" stroke="#222"/><rect x="53" y="17" width="26" height="26" fill="#2475bb" stroke="#222"/><path d="M48 50l16 27H32Z" fill="#208045" stroke="#222"/><circle cx="90" cy="64" r="13" fill="#ca3047" stroke="#222"/>'])};
