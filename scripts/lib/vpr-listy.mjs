import {PAGES,PLAN} from '../../site/js/engine/vpr-dannye.js';
import {esc,drawing,tableCells,pointsLabel,choices} from '../../site/js/engine/vpr.js';
import {shirina} from '../../site/js/engine/shirina.js';
import {stol,listok} from './stol.mjs';

// SVG можно собрать и проверить без библиотек для печати PDF.
const left=12, width=186, bottom=285;
const text=(s,x,y,size,cls='b',extra='')=>
  `<text class="${cls}" x="${x}" y="${y}" font-size="${size}"${extra}>${esc(s)}</text>`;
const rule=(x,end,y)=>`<path class="rule" d="M${x} ${y} H${end}"/>`;
const sheet=b=>`<svg class="sheet" width="210mm" height="297mm" viewBox="0 0 210 297"><rect width="210" height="297" fill="#fff"/>${b}${text('книжкой.рф',185,291,3.4,'s')}</svg>`;
const vpisat=(s,x,y,size,w)=>text(s,x,y,Math.min(size,w/shirina(s,1,true)));
const naStole=(x,y,w,angle,svg)=>listok(x,y,w,w*297/210,angle,
  `<g transform="translate(${-w/2} ${-w*297/420}) scale(${w/210})">${svg.replace(/^<svg[^>]*>|<\/svg>$/g,'')}</g>`);

function wrap(s,size,max,bold=false){
 const lines=[];
 for(const p of s.split('\n')){
  let line='';
  // Не оставляем на краю строки номер предложения, единицу измерения
  // или вторую координату точки отдельно от первой.
  const joined=p.trim().replace(/(\(\d+\)|\b\d+\)|\(\d+;) +/g,'$1\u00a0')
   .replace(/(\d) +(?=\d{3}\b|(?:см|км|руб|мл|м|л|г|кг|°C|мин|ч)(?![а-яё]))/g,'$1\u00a0');
  for(const word of joined.split(/ +/)){
   const next=line?line+' '+word:word;
   if(shirina(next,size,bold)<=max){line=next;continue;}
   if(shirina(word,size,bold)>max)throw Error('Не помещается в строку: '+word);
   lines.push(line.replaceAll('\u00a0',' '));
   line=word;
  }
  lines.push(line.replaceAll('\u00a0',' '));
 }
 return lines;
}

// Один проход для измерения и отрисовки. Все размеры в миллиметрах.
function block(){
 let y=0,svg='';
 function para(s,size=4.5,cls='l',color=false){
  const step=size+1.8;
  for(const row of wrap(s,size,width-2,cls.includes('b'))){
   svg+=text(row,left,y+size,size,cls,color?' style="fill:#c2185b"':'');
   y+=step;
  }
  y+=1.5;
 }
 function figure(t,key){
  const source=drawing(t,key);
  if(!source)return;
  const [,w,h]=source.match(/viewBox="0 0 (\d+) (\d+)"/).map(Number);
  const scale=t.id==='5'?.5:t.id==='10'?.4:t.id==='4'?.36:Math.min(144/w,80/h);
  const x=(210-w*scale)/2;
  svg+=source.replace('<svg ',`<svg x="${x}" y="${y}" width="${w*scale}" height="${h*scale}" `);
  y+=h*scale+2;
 }
 function table(t){
  const rows=tableCells(t);
  if(!rows.length)return;
  const cols=Math.max(...rows.map(row=>row.length));
  const first=cols===13?29:width/cols;
  const size=4.4,step=6;
  for(const row of rows){
   const cells=row.map(({value,span,header},i)=>{
    const w=i?span*(width-first)/(cols-1):first;
    const lines=wrap(value,size,w-1.2,header);
    return {lines,w,header};
   });
   const h=3+step*Math.max(...cells.map(c=>c.lines.length));
   let x=left;
   for(const {lines,w,header} of cells){
    svg+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${header?'#edf2f5':'white'}" stroke="#777" stroke-width=".3"/>`;
    const base=y+(h-step*(lines.length-1))/2+1.5;
    lines.forEach((line,k)=>svg+=text(line,x+w/2,base+step*k,size,header?'b':''));
    x+=w;
   }
   if(Math.abs(x-left-width)>.01)throw Error('Разная ширина строк таблицы');
   y+=h;
  }
  y+=3;
  if(t.legend)para(t.legend,4.4);
 }
 function options(t){
  const {intro,rows}=choices(t);
  para(intro);
  const widths=t.id==='3'?[24,54,54,54]:[77,33,33,43];
  for(const row of rows){
   let x=left,height=0;
   row.forEach((value,i)=>{
    const lines=wrap(value,4.5,widths[i]-2);
    lines.forEach((s,k)=>svg+=text(s,x,y+4.5+k*6.3,4.5,'l'));
    height=Math.max(height,lines.length*6.3);
    x+=widths[i];
   });
   y+=height+2;
  }
  // Пропуск в середине не сдвигает последующие ответы.
  rows.forEach((_,i)=>{
   const x=left+38*i;
   svg+=text('('+(i+1)+')',x,y+9,4.5,'l')+rule(x+8,x+34,y+10);
  });
  y+=14;
 }
 function lines(n,labels=[]){
  for(let k=0;k<n;k++){
   y+=10;
   let x=left;
   if(labels[k]){
    svg+=text(labels[k],left,y-1,4.6,'l');
    x+=Math.max(...labels.map(s=>shirina(s,4.6)))+5;
    if(x>120)throw Error('Длинная подпись анкеты');
   }
   svg+=rule(x,198,y);
  }
  y+=4;
 }
 return {para,figure,table,lines,options,finish:()=>({svg,h:y+2})};
}

function exercise(d,v,t,key){
 const b=block();
 if(!key&&v.reading&&t.id==='7'){
  b.para('Текст к заданиям 7–14',5,'b l');
  b.para(v.reading);
 }
 b.para('Задание '+t.id+' ('+pointsLabel(t.points)+')',5,'b l');
 if(key){
  if(t.adult){
   b.para(t.sequence?'Прочитайте текст дважды с паузой.':'Текст диктанта для взрослого',4.6,'b l');
   b.para(t.adult);
  }
  b.para(t.answer,4.6,'b l',true);
  if(t.id==='10'&&t.layout)b.figure(t,true);
  b.para(t.criteria,4.4);
 }else if(t.sequence){
  b.options(t);
 }else{
  if(d.subject==='Математика'&&t.auto&&t.id!=='4'){
   const [intro,expression]=t.prompt.split('\n');
   b.para(intro);
   b.para(expression,7);
  }else b.para(t.prompt);
  b.figure(t,false);
  b.table(t);
  if(t.fields)b.lines(t.fields.length,t.fields);
  else if(v.reading)b.lines([18,3,4,1,1,1,2,3,2,2,1,2,1,2,6][+t.id-1]);
  else if(['2.2','7.1'].includes(t.id))b.lines(1);
  else if(['5','6'].includes(t.id)&&d.subject==='Математика')b.lines(2);
  else if(t.id!=='10')b.lines(t.auto||t.autoSet?1:t.points===3?5:t.points===2?3:t.id==='7.2'?3:1);
 }
 return b.finish();
}

function fill(svg,y,label){
 if(y<260){
  svg+=text(label,left,y+5,4.4,'s l');
  y+=7;
 }
 // Последние 4 мм блока – отступ после последней строки.
 if(y>276&&y<280)y-=4;
 const n=Math.floor((bottom-y)/9);
 for(let i=1;i<=n;i++)svg+=rule(left,198,y+(bottom-y)*i/n);
 return sheet(svg);
}

export function buildPages(d,v,j,key){
 const pages=[];
 let svg='',y,readingPage;
 function next(id){
  if(svg)pages.push(fill(svg,y,key?'Заметки при проверке':'Черновик'));
  const part=v.reading?' · часть '+(+id<=3?1:2):'';
  const ref=!key&&readingPage&&+id>=8&&+id<=14?' · текст на листе '+readingPage:'';
  const heading=(key?'Ответы и критерии к варианту ':'Тренировочный вариант ')+(j+1)+part+ref;
  svg=text(d.subject+' · 4 класс',105,17,7.3)+text(heading+' · лист '+(pages.length+1),105,25,4.6,'s');
  y=30;
  if(!key&&!pages.length){
   svg+=text('Имя',left,36,4.6,'l')+rule(24,136,37)+text('Дата',141,36,4.6,'l')+rule(155,198,37);
   y=42;
  }
 }
 next('1');
 // Сохраняем условие и зависимые подпункты на одном листе.
 const groups=[];
 for(const t of v.tasks){
  if(t.id.includes('.')&&!t.id.endsWith('.1'))groups.at(-1).push(t);
  else groups.push([t]);
 }
 for(const group of groups){
  const blocks=group.map(t=>exercise(d,v,t,key));
  const height=blocks.reduce((sum,b)=>sum+b.h,0);
  const id=group[0].id;
  // Ключ по окружающему миру делим на три близких по объёму раздела.
  const section=key&&d.subject==='Окружающий мир'&&(id==='5'||id==='8.1');
  if(y>30&&(y+height>bottom||v.reading&&id==='4'||section))next(id);
  if(v.reading&&id==='7')readingPage=pages.length+1;
  if(y+height>bottom)throw Error([d.subject,j+1,group[0].id,height].join(' '));
  blocks.forEach(({svg:body,h},k)=>{
   svg+=`<g data-task="${group[k].id}" transform="translate(0 ${y})" data-height="${h}">${body}</g>`;
   y+=h;
  });
 }
 pages.push(fill(svg,y,key?'Заметки при проверке':'Черновик'));
 return pages;
}

const scale=d=>d.scale.map((x,i)=>(i?d.scale[i-1]+1:0)+'–'+x+' → «'+(i+2)+'»').join('   ·   ');
function notes(title,rows){
 let svg=text(title,105,17,7);
 let y=28;
 for(const s of rows){
  for(const line of wrap(s,5,183)){
   svg+=text(line,left,y+5,5,'l');
   y+=7;
  }
  y+=7;
 }
 if(y>bottom)throw Error(title);
 return [fill(svg,y,'Заметки')];
}
function memo(d){
 return notes(d.subject+' · Подготовка к ВПР',[
  '4 класс · 2027 год · '+d.max+' баллов · '+(d.minutes===90?'Два дня по 45 минут':'45 минут'),
  scale(d),'Распечатайте вариант для ребёнка. Ответы и критерии оставьте у себя.',
  ...PLAN.map((s,i)=>(i+1)+') '+s)
 ]);
}
function overview(kind){
 return kind==='plan'?notes('Шесть недель до ВПР',PLAN.map((s,i)=>(i+1)+') '+s)):
  notes('ВПР 2027 · Предметы и баллы',[
   'Период проведения – с 19 апреля по 21 мая. Точные даты сообщает школа.',
   'Русский язык и математика обязательны. Третий предмет определяют случайным выбором.',
   ...Object.values(PAGES).map(d=>d.subject+' · '+d.max+' баллов\n'+scale(d)),
   'Третьим предметом может быть также литературное чтение или другой иностранный язык.'
  ]);
}
export function bundle(id){const d=PAGES[id];const LISTY=d?d.variants.flatMap((v,j)=>[false,true].map(key=>({id:id+'-'+(key?'otvety':'variant')+'-'+(j+1),r:'listy',n:d.subject+' – '+(key?'ответы':'вариант')+' '+(j+1),t:(key?'Ответы к варианту ':'Вариант ')+(j+1),alt:'отдельные листы А4',listy:()=>buildPages(d,v,j,key)}))).concat([{id:id+'-pamyatka',r:'listy',n:d.subject+' – памятка',t:'Памятка',alt:'лист А4',listy:()=>memo(d)}]):['plan','ball'].map(k=>({id:id+'-'+k,r:'listy',n:k==='plan'?'План подготовки на шесть недель':'Предметы и баллы',t:k==='plan'?'План на шесть недель':'Предметы и баллы',alt:'лист А4',listy:()=>overview(k)}));
 const a=LISTY[0].listy()[0],c=LISTY[1].listy()[0];return {LISTY,svgGlavnaya:()=>stol(naStole(150,200,220,-6,a)+naStole(395,200,220,5,c)),svgKarty:()=>'<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="10" y="9" width="100" height="102" rx="3" fill="white" stroke="#222"/>'+vpisat('ВПР 2027',60,38,15,96)+vpisat(d?d.subject:'4 класс',60,62,9,92)+text('Варианты и ответы',60,83,7,'s')+'</svg>'};}
