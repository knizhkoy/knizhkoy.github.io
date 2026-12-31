import {UPR} from '../../site/js/engine/tsya.js';
import {T,levo,liniya,listy,OTV,abzac,pole} from './chasti-lista.mjs';
import {dva,nabor} from './shkola-listy.mjs';
import {text} from './listy.mjs';
const head=(t,p)=>[T(t,105,20,7.4),T(p,105,29,4.6,{c:'#444444'})];
const poster=()=>[
 ...head('-Тся и -ться','Задай вопрос к глаголу.'),
 levo('1. В вопросе нет мягкого знака',12,44,6.4,{zhirno:true,c:OTV}),
 levo('Что делает? учится',12,59,7.2),
 levo('Что делают? учатся',12,73,7.2),
 levo('Что сделает? научится',12,87,6.5),
 levo('Пиши -тся.',12,101,6.3,{zhirno:true}),
 levo('2. В вопросе есть мягкий знак',12,120,6.4,{zhirno:true,c:OTV}),
 levo('Что делать? учиться',12,135,7.2),
 levo('Что сделать? научиться',12,149,7.0),
 levo('Пиши -ться.',12,163,6.3,{zhirno:true}),
 levo('Слова-подсказки: надо, хочет, может, стал.',12,182,5.4,{zhirno:true}),
 levo('Может (что сделать?) измениться.',12,194,5.5),
 levo('Безличные формы: хочется, спится.',12,211,5.5,{zhirno:true}),
 levo('В них пишем -тся.',12,223,5.5),
 levo('Беречься – бережётся. Стричься – стрижётся.',12,240,5.3),
 levo('На слух -тся и -ться звучат похоже: [ца].',12,254,5.5),
 levo('Проверь написание вопросом!',12,277,6.3,{zhirno:true,c:OTV})
];
const gap=q=>q.full.replace(q.word,q.word.replace(/т(?:ь)?ся$/,'т__ся'));
const zad=(title,subtitle,ids,question=false)=>o=>{
 const out=head(title+(o?' – ответы':''),o?'Проверь свои ответы.':subtitle),h=238/ids.length;
 ids.forEach((id,i)=>{
  const q=UPR[id],y=44+i*h;
  const s=question?q.full.replace(q.word,'['+q.word+']'):gap(q);
  out.push(...abzac((i+1)+'. '+s,12,y,186,5.1).chasti);
  const line=y+h-8;
  if(o)out.push(levo(question?q.question:q.word,18,y+8.5,5.2,{zhirno:true,c:OTV}));else out.push(liniya(19,line,198,line,.3,'#888'));
 });return out;
};
const lev1=zad('Вставь ь: уровень 1','Впиши мягкий знак, где он нужен.',[0,1,2,3,4,5,6,7,8,9]);
const lev2=zad('Вставь ь: уровень 2','Впиши мягкий знак, где он нужен.',[60,61,62,63,64,65,73,74,75,76]);
const ask=zad('Задай вопрос','Задай вопрос к глаголу в скобках.',[12,16,17,18,19,20,21,22,23,24],true);
const stories=[
 {n:'Перед уроками',bad:'Утром Коля умываеться. Он начинает собиратся в школу. Коля не хочет торопится. В школе он учиться и радуется встрече с друзьями.',good:'Утром Коля умывается. Он начинает собираться в школу. Коля не хочет торопиться. В школе он учится и радуется встрече с друзьями.',otv:'умывается, собираться, торопиться, учится'},
 {n:'На катке',bad:'В выходной Лена хочет покататся на коньках. Она одеваеться тепло. На катке Лена старается не отвлекатся. Её подруга улыбается. Девочки договоряться встретится ещё раз.',good:'В выходной Лена хочет покататься на коньках. Она одевается тепло. На катке Лена старается не отвлекаться. Её подруга улыбается. Девочки договорятся встретиться ещё раз.',otv:'покататься, одевается, отвлекаться, договорятся, встретиться'}
];
const textErrors=o=>{
 const out=head(o?'Найди ошибки в тексте – ответы':'Найди ошибки в тексте',o?'Сверь исправленные глаголы.':'Найди и исправь 9 ошибок в двух текстах.');
 stories.forEach((s,i)=>{
  const y=42+i*119;out.push(levo(s.n,12,y,5.7,{zhirno:true}));
  out.push(...abzac(o?s.good:s.bad,12,y+12,186,5.2,{shag:8}).chasti);
  if(o){out.push(levo('Исправленные глаголы:',12,y+70,4.8,{zhirno:true}),...abzac(s.otv,15,y+81,183,5.2,{c:OTV,zhirno:true,shag:9}).chasti);}
  else for(let j=0;j<5;j++)out.push(liniya(12,y+64+j*10,198,y+64+j*10,.3,'#888'));
 });
 out.push(levo(o?'Проверь вопрос к каждому глаголу.':'Задай вопрос к каждому исправленному глаголу.',12,279,4.6,{zhirno:true}));return out;
};
const cards=o=>{
 const out=head(o?'Карточки – ответы':'Карточки для разрезания',o?'Сверь ответы на карточках.':'Разрежь по линиям и вставь мягкий знак.');
 const ids=[32,33,34,36,37,39,40,42,43,45,47,49],x=12,y=36,w=93,h=41;
 for(let i=0;i<=6;i++)out.push(liniya(x,y+i*h,198,y+i*h,.3,'#777'));for(let i=0;i<=2;i++)out.push(liniya(x+i*w,y,x+i*w,282,.3,'#777'));
 ids.forEach((id,i)=>{
  const q=UPR[id],cx=x+i%2*w,cy=y+Math.floor(i/2)*h;out.push(levo(String(i+1)+'.',cx+4,cy+7,4.6,{zhirno:true}),...abzac(gap(q),cx+4,cy+15,w-8,4.6,{shag:6.5}).chasti);
  if(o){out.push(levo(q.word,cx+4,cy+30,5.0,{zhirno:true,c:OTV}),levo(q.question,cx+4,cy+37,4.4,{c:OTV}));}
  else out.push(liniya(cx+4,cy+32,cx+w-4,cy+32,.3,'#888'));
 });return out;
};
const mini=o=>{
 const out=head(o?'Мини-проверочная – ответы':'Мини-проверочная','Выполни восемь заданий.');
 const a=[[26,'forma'],[27,'vopros'],[28,'oshibka'],[29,'forma'],[77,'vopros'],[78,'oshibka'],[119,'forma'],[133,'vopros']];
 a.forEach(([id,kind],i)=>{
  const q=UPR[id],y=42+i*31,task=kind==='forma'?'Вставь ь, если нужен.':kind==='vopros'?'Задай вопрос к глаголу.':'Исправь ошибку.';
  const s=kind==='forma'?gap(q):kind==='vopros'?q.full.replace(q.word,'['+q.word+']'):q.full.replace(q.word,q.wrong);
  out.push(levo((i+1)+'. '+task,12,y,4.8,{zhirno:true}),...abzac(s,12,y+7,186,5.0).chasti);
  if(o)out.push(levo(kind==='vopros'?q.question:q.word,16,y+18,5.3,{c:OTV,zhirno:true}));else out.push(liniya(16,y+20,198,y+20,.3,'#888'));
 });return out;
};
export const LISTY=[
 {id:'pamyatka',n:'-Тся и -ться – памятка',alt:'вопросы, слова-подсказки и безличные глаголы',t:'Памятка А4',listy:listy(poster)},
 {id:'vstav',n:'Вставь мягкий знак: два уровня',alt:'20 предложений двух уровней с ключами',t:'Два уровня · 4 листа',listy:listy(()=>lev1(false),()=>lev1(true),()=>lev2(false),()=>lev2(true))},
 {id:'vopros',n:'Задай вопрос к глаголу',alt:'10 предложений с выделенной формой и ключ',t:'Вопросы · 2 листа',listy:dva(ask)},
 {id:'oshibki',n:'Найди ошибки в двух текстах',alt:'два небольших текста с девятью ошибками',t:'Исправь текст · 2 листа',listy:dva(textErrors)},
 {id:'kartochki',n:'Карточки -тся и -ться',alt:'12 карточек для разрезания и ответы',t:'Карточки · 2 листа',listy:dva(cards)},
 {id:'proverka',n:'Мини-проверочная -тся и -ться',alt:'8 разных заданий с ответами',t:'Мини-проверочная · 2 листа',listy:dva(mini)}
];
export const PARTS=[poster(),lev1(false),lev1(true),lev2(false),lev2(true),ask(false),ask(true),textErrors(false),textErrors(true),cards(false),cards(true),mini(false),mini(true)];
export const NABORY={tsya:nabor('tsya-i-tsya',LISTY,[0,1,4,'#c2185b'],['-Тся и -ться','задай вопрос',text('учится',60,41,11)+text('учиться',60,58,11)])};
