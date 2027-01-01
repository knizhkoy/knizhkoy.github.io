import {shirina} from './shirina.js';
import {THEMES,printTasks,mixedTasks} from './tranmat.js';
const INK='#254c72',GREY='#6a737b',OTV='#b30062';
const text=(t,x,y,size=5,o={})=>({t:String(t),x,y,size,sleva:true,...o});
const line=(x,y,x2,y2,c=GREY,lw=.25)=>({d:'M'+x+' '+y+'L'+x2+' '+y2,m:[0,0,1],stroke:c,lw});
const width=(t,s,b=false)=>shirina(t,s,b)*1.08;
function compact(q){
 if(q.id==='distance')return q.short.replace(/, км| км\/ч| ч/g,'').replace('; s','; s=?');
 if(q.id==='speed')return q.short.replace(/, км\/ч| км\/ч| км| ч/g,'').replace('; v','; v=?');
 if(q.id==='duration')return q.short.replace(/, ч| км\/ч| км/g,'').replace('; t','; t=?');
 return q.short.replace(/ = \?$/,' =');
}
function wrap(s,w,size,b=false){let lines=[],row='';for(const word of String(s).split(' ')){const x=row?row+' '+word:word;if(width(x,size,b)>w&&row){lines.push(row);row=word;}else row=x;}if(row)lines.push(row);if(lines.some(x=>width(x,size,b)>w))throw Error('Длинная строка листа: '+s);return lines;}
export function exercisePage(questions,label,variant=1,answers=false){
 const n=questions.length;if(![20,40,60].includes(n))throw Error('На листе должно быть 20, 40 или 60 примеров.');
 const cols=n===60?3:2,rows=n/cols,cw=182/cols,x0=14,y0=46,step=224/rows;
 const out=[text('Математика · '+questions[0].grade+' класс'+(answers?' · ответы':''),14,17,6.2,{zhirno:true,c:INK})];
 const heading=wrap(label+' · вариант '+variant,176,4.8,true);heading.forEach((s,i)=>out.push(text(s,14,25+i*5.8,4.8,{zhirno:true})));
 if(heading.length>2)throw Error('Длинный заголовок.');
 const special=questions.some(q=>['distance','speed','duration'].includes(q.id)),coords=questions.some(q=>q.id==='coords'),guide=answers?'Сверь ответы по номерам.':special?'В задачах: s – км, v – км/ч, t – ч.':coords?'«Симм. Ox» – точка, симметричная относительно оси Ox; Oy – относительно оси Oy; O – начала координат.':questions.some(q=>q.kind==='compare')?'Реши примеры. Между числами вместо «?» поставь знак <, > или =.':'Реши примеры и запиши ответы.';
 out.push(text(guide,14,37,4.4,{c:GREY}));
 for(let col=1;col<cols;col++)out.push(line(x0+col*cw-1,40,x0+col*cw-1,270,'#c8d2dc',.2));
 for(const [i,q] of questions.entries()){
  const col=Math.floor(i/rows),row=i%rows,x=x0+col*cw,y=y0+row*step,limit=cw-5;
  let s=n===20?5.3:n===40?4.7:4.2;
  const content=(i+1)+'. '+(answers?q.displayAnswer:compact(q));while(s>4.2&&width(content,s,answers)>limit)s=Math.max(4.2,s-.2);
  if(width(content,s,answers)>limit)throw Error('Пример не помещается: '+content);
  out.push(text(content,x,y,s,{zhirno:answers,c:answers?OTV:'#222222'}));
  if(!answers)out.push(line(x+2,y+(n===20?7:4.1),x+limit,y+(n===20?7:4.1),GREY,.2));
 }
 out.push(text(answers?'Отметь примеры, которые нужно повторить.':'Проверь знак действия, числа и единицы.',14,278,4.2,{c:GREY}));
 return out;
}
export function pagesFor(id,count,number,seed){
 const a=printTasks(id,count,number,seed),name=THEMES.find(q=>q.id===id).name;
 return {...a,pages:[...a.variants.map((v,i)=>exercisePage(v,name,i+1)),...a.variants.map((v,i)=>exercisePage(v,name,i+1,true))]};
}
export function gradePages(k,variant=1){const q=mixedTasks(k,20,2027+k+(variant-1)*97);return [exercisePage(q,'Разные темы',variant),exercisePage(q,'Разные темы',variant,true)];}
