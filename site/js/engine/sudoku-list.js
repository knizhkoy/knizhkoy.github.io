/**
 * sudoku-list.js – чистый генератор листов А4 для vSvg() и listyPdf().
 * Результат {listy,zadaniya,listovZadaniy,listovOtvetov}.
 * listy – массив листов, лист – массив частей формата list.js:
 * {d,m:[x,y,масштаб],stroke,fill,lw} либо {t,x,y,size,c,sleva,zhirno}.
 * Первые listovZadaniy листов – задания, последние listovOtvetov – ответы.
 * zadaniya – [{nomer,zadanie,otvet,uroven,podskazok}].
 * Настройки: razmer 4/6/9, uroven – четыре уровня sudoku.js,
 * skolko – число задач (1..60), na – 1/2/4/6 задач на лист,
 * figury – boolean, только для 4×4 (по умолчанию false).
 * Фигуры: 1 круг, 2 квадрат, 3 треугольник, 4 звезда.
 * Передавайте одинаковую начальную функцию rnd для одинакового предпросмотра.
 * Первые листы совпадут даже при другом общем числе задач.
 */
import {sozdat} from './sudoku.js';
const INK='#222222',GRAY='#666666';
const mm=x=>Number(x.toFixed(4));
const text=(t,x,y,size=4.4,sleva=false,zhirno=false,c=INK)=>({t,x:mm(x),y:mm(y),size:mm(size),c,sleva,zhirno});
const path=(d,lw=0.3,stroke=INK,fill='none',m=[0,0,1])=>({d,m,stroke,fill,lw});
const line=(x,y,x2,y2,lw=0.35,c=INK)=>path('M'+mm(x)+' '+mm(y)+'L'+mm(x2)+' '+mm(y2),lw,c);
const rect=(x,y,w,h,lw=.3,c=INK)=>path('M'+mm(x)+' '+mm(y)+'H'+mm(x+w)+'V'+mm(y+h)+'H'+mm(x)+'Z',lw,c);
const fail=t=>{throw Error(t);};
function value(rnd) {const x=rnd();if(typeof x!=='number'||!Number.isFinite(x)||x<0||x>1)fail('Функция rnd должна возвращать число от 0 до 1.');return x;}
const draw=(rnd,n)=>Math.min(n-1,Math.floor(value(rnd)*n));
function shuffle(a,rnd){for(let i=a.length-1;i>0;i--){const j=draw(rnd,i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
// После повторов постоянного rnd используем детерминированное смешивание его
// значения с номером попытки. Это сохраняет воспроизводимость и ограничивает цикл.
function altered(rnd,id,k){
  let n=(Math.floor(value(rnd)*0xffffffff)^(Math.imul(id,2654435761))^Math.imul(k,1013904223))>>>0;
  if(n===0)n=0x12345678;
  return ()=>{n^=n<<13;n^=n>>>17;n^=n<<5;return (n>>>0)/4294967296;};
}
function symbol(d,x,y,s,lw) {
  let q;
  if(d===1) q='M-0.5 0C-0.5 -0.6667 0.5 -0.6667 0.5 0C0.5 0.6667 -0.5 0.6667 -0.5 0Z';
  else if(d===2) q='M-0.5 -0.5H0.5V0.5H-0.5Z';
  else if(d===3) q='M0 -0.51L0.51 0.45H-0.51Z';
  else if(d===4) {
    const points=Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,r=i%2?0.22:0.52;return mm(r*Math.cos(a))+' '+mm(r*Math.sin(a));});
    q='M'+points.join('L')+'Z';
  }else fail('Неизвестная фигура.');
  return path(q,lw,INK,'none',[mm(x),mm(y),mm(s)]);
}
function grid(setka,x,y,w,figury,answer) {
  const n=setka.length,c=w/n,h=n===6?2:Math.sqrt(n),b=n===6?3:h;
  const out=[];
  // Сначала внутренние линии, затем рамка: границы блоков заметнее.
  for(let i=1;i<n;i++){
    out.push(line(x+i*c,y,x+i*c,y+w,i%b===0?.65:.23));
    out.push(line(x,y+i*c,x+w,y+i*c,i%h===0?.65:.23));
  }
  out.push(rect(x,y,w,w,.65));
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const d=setka[j][i];if(!d)continue;
    const xx=x+(i+.5)*c,yy=y+(j+.5)*c;
    if(figury)out.push(symbol(d,xx,yy,c*.66,Math.max(.25,Math.min(.5,c*.045))));
    else {const f=Math.min(answer?4.6:8,c*.64);out.push(text(String(d),xx,yy+f*.31,f));}
  }
  return out;
}
function dashedRect(x,y,w) {
  const out=[];const m=Math.ceil(w/2.5);
  for(let i=0;i<m;i++){const a=i*w/m,b=(i+.64)*w/m;
    out.push(line(x+a,y,x+b,y,.22,GRAY),line(x+a,y+w,x+b,y+w,.22,GRAY),
      line(x,y+a,x,y+b,.22,GRAY),line(x+w,y+a,x+w,y+b,.22,GRAY));}
  return out;
}
function cutParts(figs,x,y,slot,cols) {
  const out=[];figs.forEach((d,i)=>{
    const xx=x+(i%cols)*slot,yy=y+Math.floor(i/cols)*slot;
    out.push(...dashedRect(xx,yy,slot),symbol(d,xx+slot*.5,yy+slot*.5,slot*.64,.32));
  });
  return out;
}
function header(razmer,uroven,figury,answer) {
  const out=[text(answer?'Судоку '+razmer+'×'+razmer+': ответы':'Судоку '+razmer+'×'+razmer,105,18,7.2),
    text(answer?'Сверьте номера заданий.':figury?'Вырежьте и приклейте фигуры.':'Заполните пустые клетки.',105,26,4.1,false,false,GRAY)];
  if(!answer){
    out.push(text('Имя',12,35,4.2,true),line(25,35.6,122,35.6,.3,GRAY),text('Уровень: '+uroven,130,35,4.1,true));
  }
  return out;
}
const chunk=(a,k)=>Array.from({length:Math.ceil(a.length/k)},(_,i)=>a.slice(i*k,(i+1)*k));
const layouts={1:[1,1],2:[1,2],4:[2,2],6:[2,3]};
function taskSheet(group,n,level,na,figury) {
  const out=header(n,level,figury,false);
  const [cols,rows]=layouts[na],gap=6, x0=11,y0=43;
  const W=188,H=242,cw=(W-gap*(cols-1))/cols,ch=(H-gap*(rows-1))/rows;
  group.forEach((p,i)=>{
    const x=x0+(i%cols)*(cw+gap),y=y0+Math.floor(i/cols)*(ch+gap);
    out.push(text('№ '+p.nomer,x+2,y+5,4.1,true,true));
    if(!figury){
      const w=Math.min(cw-4,ch-10,na===1?155:Infinity);
      out.push(...grid(p.zadanie,x+(cw-w)/2,y+8,w,false,false));
    }else{
      // Полоска относится только к этому номеру; размер каждой вырезаемой
      // карточки меньше клетки, так что она помещается при вклеивании.
      const w=cols===1?Math.min(100,ch-11,cw-75):Math.min(48,ch-11,cw-39);
      const slot=Math.min(w/4-0.6,cols===1?22:10.5);
      const cutCols=3,stripW=cutCols*slot;
      const total=w+5+stripW;
      const gx=x+(cw-total)/2,gy=y+9,sx=gx+w+5;
      out.push(...grid(p.zadanie,gx,gy,w,true,false));
      out.push(text('Вырежьте',sx+stripW/2,gy+3.4,3.4,false,true,GRAY));
      out.push(...cutParts(p.figures,sx,gy+6,slot,cutCols));
    }
  });
  return out;
}
function answerSheets(tasks,n,level,figury) {
  const each=n===9?9:12, cols=3,rows=each/cols;
  return chunk(tasks,each).map(group=>{
    const out=header(n,level,figury,true);
    const x0=11,y0=36,W=188,H=249,gap=5,cw=(W-gap*(cols-1))/cols,ch=(H-gap*(rows-1))/rows;
    group.forEach((p,i)=>{
      const x=x0+(i%cols)*(cw+gap),y=y0+Math.floor(i/cols)*(ch+gap);
      const w=Math.min(cw-4,ch-10,n===9?51:49);
      out.push(text('№ '+p.nomer,x+2,y+4.5,3.7,true,true));
      out.push(...grid(p.otvet,x+(cw-w)/2,y+7,w,figury,true));
    });
    return out;
  });
}
export function listySudoku(settings,rnd) {
  if(!settings||typeof settings!=='object')fail('Укажите настройки листов.');
  const {razmer,uroven,skolko,na,figury=false}=settings;
  if(![4,6,9].includes(razmer))fail('Выберите размер 4, 6 или 9.');
  if(!layouts[na]||typeof na!=='number')fail('Выберите 1, 2, 4 или 6 заданий на лист.');
  if(!Number.isInteger(skolko)||skolko<1||skolko>60)fail('Укажите от 1 до 60 заданий.');
  if(typeof figury!=='boolean'||figury&&razmer!==4)fail('Фигуры доступны только в судоку 4×4.');
  if(typeof rnd!=='function')fail('Передайте функцию случайных чисел rnd.');
  const tasks=[],seen=new Set();
  for(let i=0;i<skolko;i++){
    let p,key;
    for(let k=0;k<100;k++){
      const random=k<3?rnd:altered(rnd,i+1,k);
      p=sozdat(razmer,uroven,random);key=p.zadanie.flat().join('');
      if(!seen.has(key))break;
    }
    if(seen.has(key))fail('Не удалось создать разные задания. Попробуйте ещё раз.');
    seen.add(key);
    const figures=[];
    if(figury)for(let y=0;y<razmer;y++)for(let x=0;x<razmer;x++)if(p.zadanie[y][x]===0)figures.push(p.otvet[y][x]);
    shuffle(figures,rnd);
    tasks.push({nomer:i+1,...p,figures});
  }
  const level=tasks[0].uroven;
  const zad=chunk(tasks,na).map(g=>taskSheet(g,razmer,level,na,figury));
  const ans=answerSheets(tasks,razmer,level,figury);
  return {listy:[...zad,...ans],zadaniya:tasks,listovZadaniy:zad.length,listovOtvetov:ans.length};
}

