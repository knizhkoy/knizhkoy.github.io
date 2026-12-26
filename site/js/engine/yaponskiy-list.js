// Японские кроссворды: листы А4 для vSvg и listyPdf. Координаты в мм.
import { KARTINKI, cifry, reshit } from './yaponskiy.js';

const INK='#222222', GRAY='#555555';
const W=210, LEFT=10.5, RIGHT=199.5;
const round=x=>Math.round(x*1000)/1000;
const part=(d,o)=>({d,m:[0,0,1],...o});
const word=(t,x,y,size,c=INK)=>({t:String(t),x:round(x),y:round(y),size,c});
const path=(x1,y1,x2,y2)=>'M'+round(x1)+' '+round(y1)+'L'+round(x2)+' '+round(y2);
const box=(x,y,w,h)=>'M'+round(x)+' '+round(y)+'H'+round(x+w)+'V'+round(y+h)+'H'+round(x)+'Z';
const line=(d,lw,stroke=INK)=>part(d,{stroke,lw});
const slots=clues=>Math.max(1,...clues.map(a=>a.length));
const labelClue=cl=>cl.length?cl:[0];
const fail=msg=>{throw new Error(msg);};

function page(puzzle,index,answer,mode) {
  // Получаем подсказки непосредственно из рисунка, не из стороннего ввода.
  const {kartinka}=puzzle;
  const {stroki,stolbcy}=cifry(kartinka);
  const h=stroki.length,w=stolbcy.length,leftSlots=slots(stroki),topSlots=slots(stolbcy);
  const n=Math.max(w,h);
  const cap=n<=5?22:n<=10?14:n<=15?10.5:8;
  // На каждой подсказке – целая клетка. Даже 10 групп в ряду 20×20
  // не приводят к столкновению чисел. С учётом обводки поля остаются >10 мм.
  const yTop=50,yLimit=283.5;
  const cell=Math.min(cap,(RIGHT-LEFT)/(w+leftSlots),(yLimit-yTop)/(h+topSlots));
  // Высота цифр PT Sans Bold не меньше 0,729 em. 4,45 мм
  // обеспечивают 3,24 мм фактической высоты даже в самой плотной сетке.
  const size=n>15?round(Math.max(4.45,Math.min(4.7,(cell-.1)/1.4))):5.9;
  const totalW=cell*(w+leftSlots), totalH=cell*(h+topSlots);
  const x0=(W-totalW)/2,y0=yTop+(yLimit-yTop-totalH)/2;
  const x=x0+leftSlots*cell,y=y0+topSlots*cell;
  const xEnd=x+w*cell,yEnd=y+h*cell;
  const title=(answer?'Ответ: ':'')+'Японский кроссворд '+w+'×'+h;
  const out=[word(title,105,21,7),word('Задание '+(index+1),105,31,5.9,GRAY)];
  if(mode==='many') out.push(word(answer?'Один из подходящих рисунков':'Возможно больше одного решения',105,41,4.3,GRAY));
  else if(mode==='unknown') out.push(word(answer?'Образец: единственность не проверена':'Единственность решения не проверена',105,41,4.3,GRAY));
  else out.push(word(answer?(puzzle.nazvanie?'Рисунок: '+puzzle.nazvanie:'Сверьте заполненные клетки'):'Закрасьте клетки по числам',105,41,4.3,GRAY));
  // Полоски подсказок; пустой угол не относится к полю.
  out.push(part(box(x0,y,leftSlots*cell,h*cell),{fill:'#f5f5f5'}));
  out.push(part(box(x,y0,w*cell,topSlots*cell),{fill:'#f5f5f5'}));
  // Ответ печатаем по исходной матрице. Она всегда удовлетворяет подсказкам.
  if(answer) for(let r=0;r<h;r++)for(let c=0;c<w;c++){
    const v=kartinka[r][c];
    if(v===1||v===true||v==='1'||v==='#')out.push(part(box(x+c*cell,y+r*cell,cell,cell),{fill:INK}));
  }
  // Через пять клеток – толстая линия. Подсказки отделены от игрового поля.
  for(let r=0;r<=h;r++){
    const yy=y+r*cell,thick=r%5===0||r===h;
    out.push(line(path(x0,yy,x,yy),thick?.55:.18,'#666666'));
    out.push(line(path(x,yy,xEnd,yy),thick?.65:.25));
  }
  for(let c=0;c<=w;c++){
    const xx=x+c*cell,thick=c%5===0||c===w;
    out.push(line(path(xx,y0,xx,y),thick?.55:.18,'#666666'));
    out.push(line(path(xx,y,xx,yEnd),thick?.65:.25));
  }
  out.push(line(path(x0,y,x0,yEnd),.35,'#666666'));
  out.push(line(path(x,y0,xEnd,y0),.35,'#666666'));
  // Подсказки строк начинаются с левого блока, столбцов – с верхнего.
  // Последняя цифра каждого ряда находится рядом с полем.
  for(let r=0;r<h;r++){
    const a=labelClue(stroki[r]);
    a.forEach((n,i)=>out.push(word(n,x-(a.length-i-.5)*cell,y+(r+.5)*cell+size*.35,size)));
  }
  for(let c=0;c<w;c++){
    const a=labelClue(stolbcy[c]);
    a.forEach((n,i)=>out.push(word(n,x+(c+.5)*cell,y-(a.length-i-.5)*cell+size*.35,size)));
  }
  return out;
}

/**
 * nomera – номера с 0 в общем массиве KARTINKI, в нужном порядке.
 * razmer: 5, 10, 15 или 20. Ответы, если нужны, на отдельных листах в конце.
 * Результат – массив страниц, каждая представляет массив частей листа.
 */
export function listyYaponskiy({razmer,nomera,otvety=false}={}){
  razmer=Number(razmer);
  if(![5,10,15,20].includes(razmer))fail('Выберите размер 5×5, 10×10, 15×15 или 20×20.');
  if(!Array.isArray(nomera)||!nomera.length)fail('Выберите хотя бы один рисунок.');
  if(new Set(nomera).size!==nomera.length)fail('Каждый рисунок должен встречаться один раз.');
  const puzzles=nomera.map(i=>{
    if(!Number.isInteger(i)||i<0||i>=KARTINKI.length||KARTINKI[i].razmer!==razmer)
      fail('Номер рисунка не подходит к выбранному размеру.');
    return KARTINKI[i];
  });
  const blank=puzzles.map((p,i)=>page(p,i,false,'one'));
  return otvety?[...blank,...puzzles.map((p,i)=>page(p,i,true,'one'))]:blank;
}

/**
 * Собственный рисунок (матрица 0/1, в том числе пустой рисунок).
 * Если головоломка неоднозначна, лист ответа подписан как образец;
 * при лимите поиска неизвестность также явно отмечается.
 */
export function listySvoj({kartinka,otvety=false}={}){
  const {stroki,stolbcy}=cifry(kartinka);
  const result=reshit(stroki,stolbcy);
  const mode=result.odnoReshenie===true?'one':result.status==='neskolko'?'many':'unknown';
  const puzzle={kartinka};
  const blank=[page(puzzle,0,false,mode)];
  return otvety?[...blank,page(puzzle,0,true,mode)]:blank;
}
export const listySvojYaponskiy=listySvoj;

