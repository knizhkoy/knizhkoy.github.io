import {fromFEN,IMENA,PRAVILA,lessonMoves,sq,name} from '../../site/js/engine/shahm.js';
import {pieceParts} from '../../site/js/engine/shahm-risunki.js';
import {MATES} from '../../site/js/engine/shahm-slova.js';
import {T,levo,liniya,pole,zagolovok,abzac,listy,OTV,tablica} from './chasti-lista.mjs';
import {dva,nabor} from './shkola-listy.mjs';
const FILES='abcdefgh';
const grid=(b,x,y,k,{coords=true,targets=[]}={})=>{
 const out=[];for(let r=0;r<8;r++)for(let c=0;c<8;c++){const i=(7-r)*8+c;out.push(pole(x+c*k,y+r*k,k,k,(c+7-r)%2?'#fffdfa':'#caad88',.16));const v=b[i];if(v)out.push(...pieceParts(v,x+c*k+.03*k,y+r*k+.03*k,.94*k));}
 for(const m of targets){const xx=x+(m.to%8+.5)*k,yy=y+(7-(m.to>>3)+.5)*k,rr=k*(m.take?.3:.13);out.push({d:`M${xx-rr} ${yy}a${rr} ${rr} 0 1 0 ${rr*2} 0a${rr} ${rr} 0 1 0 ${-rr*2} 0Z`,m:[0,0,1],fill:m.take?'none':'#136648',stroke:m.take?'#b30062':'#136648',lw:.35});}
 if(coords){const fs=k<8?4.2:5;for(let i=0;i<8;i++){out.push(T(FILES[i],x+(i+.5)*k,y+8*k+fs+1,fs),T(8-i,x-4,y+(i+.5)*k+fs*.35,fs));}}
 return out;
};
function bigBoard(){
 return [...zagolovok('Шахматная доска','Расположи перед собой белым углом вправо.'),...grid(Array(64).fill(null),17,38,22),
 T('Белые',105,236,5.7),T('Чёрные располагаются с другой стороны.',105,251,5),T('Белые ходят первыми.',105,264,5),T('Поставь фигуры и сыграй партию.',105,279,5.3)];
}
const PIECES=['R','N','B','Q','K','B','N','R',...Array(8).fill('P')];
function cut(c){
 const out=[...zagolovok(c==='w'?'Белые фигуры для вырезания':'Чёрные фигуры для вырезания','Вырежи по контуру. Согни нижнюю подставку.')];
 PIECES.forEach((v,i)=>{const x=17+(i%4)*45,y=34+Math.floor(i/4)*60,t=c==='w'?v:v.toLowerCase();out.push(pole(x,y,41,52,'none',.35),...pieceParts(t,x+3,y+2,35),liniya(x,y+40,x+41,y+40,.4,'#888'),T(IMENA[v],x+20.5,y+48,4.9));});
 out.push(T('Сгиб – по линии под фигурой.',105,278,5.1));return out;
}
function memo(){
 const types=['K','Q','R','B','N','P'], short={K:'Одна клетка в любую сторону',Q:'Прямые линии и диагонали',R:'Вертикаль и горизонталь',B:'По диагонали',N:'Две клетки и одна поперёк',P:'Прямо, берёт по диагонали'};
 const out=[...zagolovok('Как ходят шахматные фигуры','Зелёные точки – ход, красные круги – взятие.')];
 types.forEach((t,i)=>{const x=15+(i%2)*96,y=34+Math.floor(i/2)*82,at=sq(t==='P'?'e2':'d4'),b=Array(64).fill(null);b[at]=t;
 out.push(T(IMENA[t][0].toUpperCase()+IMENA[t].slice(1),x+42,y+6,5.5),...grid(b,x+15,y+10,6.7,{coords:false,targets:lessonMoves(t,at)}),...abzac(short[t],x,y+69,87,4.5).chasti);});
 return out;
}
function setup(ans){
 return [...zagolovok(ans?'Расстановка фигур: ответ':'Расставь шахматные фигуры',ans?'Сравни свою доску с начальной позицией.':'Поставь или нарисуй фигуры перед началом партии.'),...grid(ans?fromFEN().b:Array(64).fill(null),25,38,20),
 T('Ферзь стоит на поле своего цвета.',105,219,5.5),T('Пешки белых – на второй горизонтали.',105,238,5),T('Пешки чёрных – на седьмой горизонтали.',105,250,5),T(ans?'Белый ферзь – d1, чёрный – d8.':'Подпиши поля белого и чёрного ферзей.',105,265,5.1),
 levo(ans?'Ответ: d1 и d8.':'Белый: __________ Чёрный: __________',16,280,5.5,ans?{c:OTV}:{})];
}
const PUZZLES=[MATES.slice(0,8),MATES.slice(16,24)];
function mates(level,answer){
 return [...zagolovok('Мат в один ход: уровень '+level+(answer?' – ответы':''),answer?'Сравни записанные ходы с ответами.':'Ход белых. Найди единственный матующий ход.'),
 ...PUZZLES[level-1].flatMap((z,i)=>{const x=30+(i%2)*94,y=34+Math.floor(i/2)*62;return [T(i+1,x-12,y+5,5.2),...grid(fromFEN(z.fen).b,x,y,5.7),...(answer?[T(z.san,x+22.8,y+58,5,{c:OTV})]:[liniya(x,y+58,x+45.6,y+58,.35)])];})];
}
function record(){
 const out=[...zagolovok('Бланк записи шахматной партии','Запиши ходы белых и чёрных.'),levo('Белые: ______________________',15,38,5),levo('Чёрные: _____________________',108,38,5),levo('Дата: ____________________',15,50,5)];
 for(let k=0;k<2;k++){const t=tablica(12+k*96,60,[12,39,39],10.5,[['№','Белые','Чёрные'],...Array.from({length:20},(_,i)=>[String(i+1+k*20),'',''])],{size:5,shapka:9,shs:4.5,levyy:[]});out.push(...t.chasti);}
 return [...out,levo('Итог: ________________________',15,285,5.2)];
}
const list=[
 {id:'doska',n:'Шахматная доска А4',alt:'большая доска, буквы и цифры',t:'Доска для печати',listy:listy(bigBoard)},
 {id:'figury',n:'Шахматные фигуры для вырезания',alt:'два листа, белые и чёрные с подставками',t:'32 фигуры для вырезания',listy:listy(()=>cut('w'),()=>cut('b'))},
 {id:'hody',n:'Как ходят шахматные фигуры',alt:'шесть схем ходов на доске',t:'Памятка по ходам',listy:listy(memo)},
 {id:'rasstanovka',n:'Начальная расстановка фигур',alt:'пустая доска для расстановки и отдельный ответ',t:'Расставь фигуры',listy:dva(setup)},
 {id:'mat',n:'Мат в один ход: два уровня',alt:'по восемь задач на двух уровнях, листы ответов',t:'16 задач на мат с ответами',listy:listy(()=>mates(1,false),()=>mates(1,true),()=>mates(2,false),()=>mates(2,true))},
 {id:'partiya',n:'Бланк записи шахматной партии',alt:'таблица на сорок ходов белых и чёрных',t:'Запись партии на 40 ходов',listy:listy(record)}
];
export const NABORY={shahm:nabor('shahmaty',list,[0,2,4,'#4e7375'],['Шахматы','доска, фигуры, мат',pieceParts('N',33,16,54).map(q=>`<path d="${q.d}" transform="translate(${q.m[0]} ${q.m[1]}) scale(${q.m[2]})" fill="${q.fill}" stroke="${q.stroke}" stroke-width="1.35"/>`).join('')])};
