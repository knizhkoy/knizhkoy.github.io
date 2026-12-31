import {paths,BY_ID} from '../../site/js/engine/detig-slova.js';
import {task} from '../../site/js/engine/detig.js';
import {T,levo,liniya,pole,listy,OTV} from './chasti-lista.mjs';
import {dva,nabor} from './shkola-listy.mjs';
const BLACK='#222';
const picture=(x,y,s,id,mode='bw')=>paths(typeof id==='string'?{id}:id,mode).map(({d,fill})=>({d,m:[x,y,s/100],fill,stroke:BLACK,lw:.75}));
const circle=(cx,cy,r)=>({d:`M${cx-r} ${cy}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`,m:[0,0,1],stroke:OTV,lw:1.1,fill:'none'});
const ring=(x,y,w,h)=>({d:`M${x} ${y}h${w}v${h}h${-w}Z`,m:[0,0,1],stroke:OTV,lw:1.05,fill:'none'});
const title=(name,sub,o)=>[T(o?name+': ответы':name,105,18,7),T(o?'Сравни с заданием.':sub,105,26,4.4)];
const footer=(o)=>[T(o?'Ответы отмечены рамкой или номером.':'Готово? Сделай паузу и потянись.',105,279,4.5)];
const pairIds=['squirrel','plane','apple','mitten','hammer','crab','mitten','apple','crab','hammer','plane','squirrel'];
const pairs=o=>[...title('Найди пары','Вырежи карточки по линиям и собери пары.',o),...pairIds.flatMap((id,i)=>{
 const x=15+i%3*60,y=34+Math.floor(i/3)*59;
 const j=pairIds.findIndex((a,k)=>a===id&&k!==i);
 return [pole(x,y,60,59,'none',.3),...picture(x+9,y+5,42,id),T(o?`${i+1} и ${j+1}`:`${i+1}`,x+30,y+54,4.8,o?{c:OTV}:{})];
}),...footer(o)];
const shadows=Array.from({length:5},(_,i)=>task('shadow',1291+i,1,4,i));
const shadowsSheet=o=>[...title('Чья тень?','Обведи тень, которая подходит к рисунку.',o),...shadows.flatMap((q,i)=>{
 const y=33+47*i;
 const a=[levo(String(i+1),12,y+9,4.6),...picture(23,y+3,33,q.target.id),liniya(60,y+6,60,y+38,.3)];
 q.choices.forEach((x,k)=>{const X=68+43*k;a.push(...picture(X,y+3,33,x,'shadow'));if(o&&x.key===q.answer)a.push(ring(X-1,y+2,35,35));});
 if(i<4)a.push(liniya(12,y+43,198,y+43,.25,'#888'));return a;
}),...footer(o)];
const sequences=Array.from({length:4},(_,i)=>task('row',459+i,i<2?1:3,4,i));
const rowsSheet=o=>[...title('Продолжи ряд','Найди фигуру для пустой клетки.',o),...sequences.flatMap((q,i)=>{
 const y=33+60*i, a=[levo(String(i+1),12,y+9,4.6)];
 q.sequence.forEach((x,k)=>a.push(...picture(22+18*k,y,17,x)));
 a.push(pole(22+18*q.sequence.length,y+1,16,16,'none',.4));
 q.choices.forEach((x,k)=>{const X=60+34*k;a.push(pole(X,y+22,27,27,'none',.25),...picture(X+4,y+26,19,x));if(o&&x.key===q.answer)a.push(ring(X+1,y+23,25,25));});
 if(i<3)a.push(liniya(12,y+56,198,y+56,.25,'#888'));return a;
}),...footer(o)];
const oddQuestions=Array.from({length:5},(_,i)=>task('odd',302+i,1,3,i));
const oddSheet=o=>[...title('Кто лишний?','В каждой строке обведи лишний предмет.',o),...oddQuestions.flatMap((q,i)=>{
 const y=32+47*i,a=[levo(String(i+1),12,y+8,4.6),levo(q.prompt,23,y+7,4.5)];
 q.choices.forEach((x,k)=>{const X=26+43*k;a.push(...picture(X,y+11,31,x));if(o&&x.key===q.answer)a.push(ring(X-1,y+10,33,33));});
 if(i<4)a.push(liniya(12,y+45,198,y+45,.25,'#888'));return a;
}),...footer(o)];
const sizeQuestions=Array.from({length:5},(_,i)=>task('size',707+i,4,3,i));
const sizeSheet=o=>[...title('Сравни размеры','Обведи картинку нужного размера.',o),...sizeQuestions.flatMap((q,i)=>{
 const y=31+47*i,a=[levo(String(i+1),12,y+8,4.6),levo(q.prompt,24,y+7,4.5)];
 q.choices.forEach((x,k)=>{const X=39+51*k,s=[16,25,34][x.size];a.push(...picture(X+(36-s)/2,y+10+(34-s)/2,s,x));if(o&&x.key===q.answer)a.push(ring(X,y+9,36,36));});
 if(i<4)a.push(liniya(12,y+45,198,y+45,.25,'#888'));return a;
}),...footer(o)];
const countQuestions=[];
for(let n=1;n<=10;n++){
 let i=1;while(true){const q=task('count',8033+i+n*100,5,6,n);if(q.quantity===n&&!countQuestions.some(k=>k.items[0].id===q.items[0].id)){countQuestions.push(q);break;}i++;}
}
// Порядок не совпадает с числом: ребёнок считает, а не угадывает по номеру.
const ordered=[countQuestions[3],countQuestions[0],countQuestions[7],countQuestions[1],countQuestions[5],countQuestions[9],countQuestions[4],countQuestions[8],countQuestions[2],countQuestions[6]];
const countSheet=o=>[...title('Сосчитай','Сосчитай картинки и запиши число в квадрат.',o),...ordered.flatMap((q,i)=>{
 const y=31+24*i,a=[levo(String(i+1),12,y+13,4.6)];
 q.items.forEach((x,k)=>a.push(...picture(25+k*14,y+3,13,x)));
 a.push(pole(178,y+1,18,20,'none',.5));
 if(o)a.push(T(q.quantity,187,y+15,8,{c:OTV}));
 return a;
}),...footer(o)];
const L=[
 {id:'pary',n:'Карточки для игры «Найди пару»',alt:'Двенадцать контурных карточек, шесть пар',t:'Пары для вырезания',listy:dva(pairs)},
 {id:'teni',n:'Чья тень: задания для детей',alt:'Пять картинок и по три силуэта',t:'Подбери тень',listy:dva(shadowsSheet)},
 {id:'ryad',n:'Продолжи ряд из фигур',alt:'Четыре ряда и варианты продолжения',t:'Ряды фигур',listy:dva(rowsSheet)},
 {id:'lishniy',n:'Кто лишний: логика для детей',alt:'Пять групп предметов с одним лишним',t:'Найди лишнего',listy:dva(oddSheet)},
 {id:'razmery',n:'Большой, средний, маленький',alt:'Пять троек картинок разного размера',t:'Сравни размеры',listy:dva(sizeSheet)},
 {id:'schet',n:'Сосчитай предметы до десяти',alt:'Десять групп предметов и квадраты для чисел',t:'Счёт до 10',listy:dva(countSheet)}
];
export const NABORY={detig:nabor('igry-dlya-detey-onlayn',L,[0,1,5,'#215b68'],['Игры для детей','логика и внимание','<path d="M28 28H52V52H28ZM68 28H92V52H68Z" fill="#ffcf59" stroke="#20374c" stroke-width="2"/><circle cx="40" cy="40" r="8" fill="#fff" stroke="#20374c" stroke-width="2"/><circle cx="80" cy="40" r="8" fill="#fff" stroke="#20374c" stroke-width="2"/><path d="M52 64H68" stroke="#20374c" stroke-width="3"/>'])};
