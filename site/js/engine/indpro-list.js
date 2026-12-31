import {shirina} from './shirina.js';
import {CHECKS} from './indpro.js';
const L=(t,x,y,size=4.6,o={})=>({t:String(t),x,y,size,sleva:true,...o});
const T=(t,x,y,size=5,o={})=>({t:String(t),x,y,size,...o});
const line=(x,y,X,Y)=>({d:'M'+x+' '+y+'L'+X+' '+Y,m:[0,0,1],stroke:'#777777',lw:.23});
const box=(x,y,w,h)=>({d:'M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',m:[0,0,1],fill:'#ffffff',stroke:'#777777',lw:.3});
const heading=(title,sub)=>[T(title,105,18,6.2,{zhirno:true}),T(sub,105,26,4.3)];
function fields(title,sub,labels,shag){
 const out=heading(title,sub);
 labels.forEach((label,i)=>{const y=39+i*shag;out.push(L(label,12,y,5,{zhirno:true}));for(let k=11;k<shag-3;k+=9)out.push(line(12,y+k,198,y+k));});return out;
}
export const workSheet=()=>fields('План индивидуального проекта','Запиши дела, сроки и результат работы.',['Тема и срок защиты','Вопрос, цель и задачи','Источники и материалы','Проверка и выполнение работы','Подготовка продукта и текста','Защита и исправления'],40);
export const introSheet=()=>fields('Введение к проекту','Заполни своими словами.',['Актуальность: почему тема важна','Цель: чего хочу достичь','Задачи: какие шаги предстоят','Объект: что изучаю','Предмет: какую сторону изучаю','Гипотеза или предположение','Методы: как буду проверять','Практическая польза'],30);
export const pollSheet=()=>{
 const out=heading('Анкета для опроса','Участие добровольное. Не записывай имена и личные сведения.');
 out.push(L('Тема и цель опроса',12,39,5,{zhirno:true}),line(12,49,198,49));
 for(let i=0;i<6;i++){const y=65+i*35;out.push(L('Вопрос '+(i+1),12,y,4.8,{zhirno:true}),line(12,y+9,198,y+9),box(12,y+14,5,5),line(21,y+19,97,y+19),box(103,y+14,5,5),line(112,y+19,198,y+19),line(12,y+28,198,y+28));}return out;
};
export const reviewSheet=()=>fields('Отзыв руководителя проекта','Бланк. Заполняет руководитель.',['Тема проекта, класс и учащийся','Самостоятельность и ход работы','Обоснование методов и качество результата','Сильные стороны работы','Что рекомендуется доработать','Дата, подпись руководителя'],40);
export const speechSheet=()=>fields('Речь для защиты проекта','Подготовь краткие заметки, а не текст для чтения.',['Тема и приветствие: 20 секунд','Вопрос и актуальность: 40 секунд','Цель и задачи: 40 секунд','Методы и ход работы: 60 секунд','Продукт и проверка: 80 секунд','Вывод и дальнейшие шаги: 60 секунд'],40);
export const checkSheet=()=>{
 const out=heading('Проверка оформления проекта','Отметь выполненное и сверь требования со своей школой.');
 CHECKS.forEach((t,i)=>{const y=37+i*10;out.push(box(12,y-4,5,5),L(t,21,y,4.5));});return out;
};
// Перенос длинных слов и адресов: без потери символов; запас 8 процентов.
export function wrap(text,w=167,size=4.5){
 const rows=[];
 for(const paragraph of String(text??'').replace(/\r/g,'').split('\n')){
  if(!paragraph.trim()){rows.push('');continue;}
  let row='';
  for(const word of paragraph.trim().split(/\s+/)){
   if(shirina((row?row+' ':'')+word,size)<=w){row=(row?row+' ':'')+word;continue;}
   if(row){rows.push(row);row='';}
   for(const ch of word){if(row&&shirina(row+ch,size)>w){rows.push(row);row='';}row+=ch;}
  }
  if(row)rows.push(row);
 }
 return rows;
}
export function textSheets(title,text){
 const rows=wrap(text),pages=[];const per=35;
 for(let i=0;i<Math.max(1,rows.length);i+=per){
  const out=heading(title,'Лист '+(Math.floor(i/per)+1)+' из '+Math.max(1,Math.ceil(rows.length/per)));
  rows.slice(i,i+per).forEach((t,j)=>{if(t)out.push(L(t,12,38+j*6.8,4.5));});pages.push(out);
 }
 return pages;
}
