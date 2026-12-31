import {coord,nachalo,poziciya} from '../../site/js/engine/shashk.js';
import {ZADACHI} from '../../site/js/engine/shashk-zadachi.js';
import {abzac,levo,liniya,listy,OTV,pole,T,tablica,zagolovok} from './chasti-lista.mjs';
import {nabor} from './shkola-listy.mjs';
const heading=(title,pod)=>zagolovok(title,pod).map(q=>q.size===4?{...q,size:4.3}:q);
const DARK='#b89c7a',LIGHT='#fff9ec';
const circle=(x,y,r,fill,stroke='#222222',lw=0.35)=>({d:`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 -${2*r} 0Z`,m:[0,0,1],fill,stroke,lw});
function figure(x,y,r,p){
 const fill=p>0?'#ffffff':'#302b29',ring=p>0?'#333333':'#eeeeee';
 return [circle(x,y,r,fill),circle(x,y,r*.76,fill,ring,0.25),...(Math.abs(p)===2?[circle(x,y,r*.42,fill,ring,0.55)]:[])];
}
function board(b,x,y,k,{labels=true}={}){
 const parts=[];
 for(let i=0;i<64;i++){
  const c=i%8,r=Math.floor(i/8),xx=x+c*k,yy=y+r*k;
  parts.push(pole(xx,yy,k,k,(r+c)%2?DARK:LIGHT,0.15));
  if(b[i])parts.push(...figure(xx+k/2,yy+k/2,k*.37,b[i]));
 }
 if(labels){
  const size=k>=15?5.2:4.3;
  for(let i=0;i<8;i++){
   parts.push(T(String(8-i),x-4.1,y+(i+.5)*k+size*.34,size),T('abcdefgh'[i],x+(i+.5)*k,y+8*k+size*1.15,size));
  }
 }
 return parts;
}
const doska=()=>[
 ...heading('Доска для русских шашек','8 × 8 клеток. Печатай в масштабе 100 %.'),
 ...board(Array(64).fill(0),20,42,22),
 levo('Тёмное поле a1 – снизу слева со стороны белых.',12,238,4.7),
 levo('Поставь по 12 шашек на тёмные клетки трёх крайних рядов.',12,251,4.7),
 levo('Два средних ряда оставь пустыми. Белые ходят первыми.',12,264,4.7),
 levo('Клетка 22 × 22 мм. Шашки для этой доски – на другом листе.',12,280,4.3)
];
const pieces=()=>{
 const out=heading('Шашки для вырезания','24 простые шашки и 8 дамок (по 4 каждого цвета)');
 out.push(T('Белые',58.5,37,5.4),T('Чёрные',151.5,37,5.4));
 for(let i=0;i<24;i++){
  const row=Math.floor(i/6),col=i%6,p=col<3?1:-1;
  out.push(...figure(27.5+31*col,53+33*row,9,p));
 }
 out.push(liniya(12,169,198,169,.25,'#999999'),T('Дополнительные дамки',105,181,5.6));
 for(let i=0;i<8;i++){
  const row=Math.floor(i/4),col=i%4,x=[43,74,136,167][col];
  out.push(...figure(x,199+35*row,9,col<2?2:-2));
 }
 out.push(levo('Попроси взрослого вырезать шашки по внешнему кругу.',12,267,4.5),levo('Круги с двойным внутренним кольцом обозначают дамки.',12,280,4.3));
 return out;
};
const memo=()=>{
 const out=heading('Русские шашки: памятка','Повтори правила перед игрой');
 const sections=[
 ['1. Расстановка','Поставь по 12 шашек на тёмные клетки трёх крайних рядов. Первыми ходят белые.',nachalo()],
 ['2. Простой ход и бой','Простая ходит вперёд по диагонали на одно поле. Бьёт и вперёд, и назад. На рисунке белая берёт назад d4:b2. Бить обязательно.',poziciya(['d4'],['c3'])],
 ['3. Дамка и превращение','Дамка ходит по свободной диагонали на любое расстояние. Простая на последней линии становится дамкой. На рисунке белая бьёт b6:d8, затем дамкой – d8:g5.',poziciya(['b6'],['c7','f6'])],
 ['4. Продолжение и конец','Выбери любой полный бой. Побитые шашки снимай после всего хода. Если соперник остался без ходов, ты победил. Повторилась позиция трижды при том же ходе – ничья.',poziciya(['Kd4'],['c3','e5'])]
 ];
 sections.forEach(([name,txt,b],i)=>{
  const y=36+i*59;
  out.push(levo(name,12,y+2,5.5,{zhirno:true,c:OTV}),...abzac(txt,12,y+11,124,4.5).chasti,...board(b,145,y,6));
  if(i<3)out.push(liniya(12,y+55,198,y+55,.25,'#aaaaaa'));
 });
 out.push(levo('При длинном бое нельзя перепрыгивать одну шашку дважды.',12,280,4.3));return out;
};
const record=()=>{
 const out=heading('Бланк записи партии в шашки','Тихий ход: c3–d4. Взятие: c3:e5.');
 out.push(levo('Белые',12,35,4.7),liniya(28,36,94,36,.25,'#888888'),levo('Чёрные',112,35,4.7),liniya(132,36,198,36,.25,'#888888'));
 for(let k=0;k<2;k++){
  const data=[['№','Белые','Чёрные'],...Array.from({length:20},(_,i)=>[i+1+k*20,'',''])];
  out.push(...tablica(k===0?12:112,44,[12,37,37],10.7,data,{size:4.7,shs:4.3,shapka:10,levyy:[],polosy:false}).chasti);
 }
 out.push(levo('Результат',12,280,4.7),liniya(33,281,90,281,.25,'#888888'),levo('Дата',112,280,4.7),liniya(123,281,198,281,.25,'#888888'));return out;
};
function taskPage(level,page,o){
 const group=ZADACHI.slice((level-1)*15+(page-1)*3,(level-1)*15+page*3);
 const out=heading('Найди удар. Уровень '+level+', лист '+page+(o?' – ответы':''),o?'Один вариант победы при каждом ответе соперника':'Найди выигрыш. Запиши ход и продолжение.');
 group.forEach((z,i)=>{
  const y=36+i*80,b=poziciya(z.w,z.b);
  out.push(...board(b,19,y,8));
  const prompt='№ '+z.id+'. Ход '+(z.side===1?'белых':'чёрных')+'. Выигрыш за '+z.n+' '+(z.n===1?'ход':'хода')+'.';
  const a=abzac(prompt,96,y+8,98,4.8,{zhirno:true});out.push(...a.chasti);
  if(o){
   let yy=a.niz+3;
   for(let j=0;j<z.answer.length;j+=2){
    const t=(Math.floor(j/2)+1)+'. '+z.answer[j]+(z.answer[j+1]?'   '+z.answer[j+1]:'');
    const ans=abzac(t,96,yy,99,4.7,{c:OTV,zhirno:true});out.push(...ans.chasti);yy=ans.niz+3;
   }
   out.push(levo('Соперник не может сходить.',96,yy+2,4.3,{c:OTV}));
  }else {
   out.push(levo('Запиши решение:',96,a.niz+3,4.3));
   const start=a.niz+10;
   for(let k=0;k<Math.max(2,z.n);k++)out.push(liniya(96,start+k*11,198,start+k*11,.25,'#888888'));
  }
 });
 out.push(levo(o?'Сверь первый ход. У соперника могут быть другие ответы.':'Проверь, что твой первый ход выигрывает при любом ответе.',12,280,4.3));
 return out;
}
const sheets=[];
for(let l=1;l<=2;l++)for(const answers of [false,true])for(let p=1;p<=5;p++)sheets.push(()=>taskPage(l,p,answers));
export const NABORY={shashk:nabor('shashki',[
 {id:'doska',n:'Шашечная доска 8 × 8 с обозначением полей',alt:'64 клетки с буквами и числами, размер поля 22 мм',t:'Доска для печати',listy:listy(doska)},
 {id:'shashki',n:'Шашки для вырезания и дамки',alt:'двенадцать белых и двенадцать чёрных простых, восемь дамок',t:'24 шашки и 8 дамок',listy:listy(pieces)},
 {id:'pamyatka',n:'Правила русских шашек: памятка',alt:'ход простой, обязательное взятие, превращение и турецкий удар',t:'Краткие правила с досками',listy:listy(memo)},
 {id:'naydi-udar',n:'Найди удар: два уровня и решения',alt:'тридцать позиций с ходом белых и чёрных, решения отдельно',t:'30 задач с ответами',listy:listy(...sheets)},
 {id:'blank',n:'Бланк записи партии в русские шашки',alt:'таблица для сорока ходов белых и чёрных, имя и результат',t:'Запись 40 ходов',listy:listy(record)}
],[0,1,2,'#755739'],['Русские шашки','доска и шашки','<rect x="23" y="15" width="74" height="64" fill="#f4e4cb" stroke="#222" stroke-width="1.2"/><path d="M23 15h18v16H23zm36 0h18v16H59zm-18 16h18v16H41zm36 0h20v16H77zm-54 16h18v16H23zm36 0h18v16H59zm-18 16h18v16H41zm36 0h20v16H77z" fill="#b89c7a"/><circle cx="32" cy="23" r="7" fill="#302b29" stroke="#222"/><circle cx="86" cy="71" r="7" fill="#fff" stroke="#222"/><circle cx="68" cy="55" r="7" fill="#fff" stroke="#222"/>'])};
