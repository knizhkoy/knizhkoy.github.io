import {UPR,PRAVILA} from '../../site/js/engine/neglag.js';
import {T,levo,liniya,listy,OTV,abzac,pole} from './chasti-lista.mjs';
import {dva,nabor} from './shkola-listy.mjs';
import {text} from './listy.mjs';

const head=(t,p)=>[T(t,105,20,7.4),T(p,105,29,4.6,{c:'#444444'})];
const poster=()=>[
 ...head('НЕ с глаголами','Запомни два случая слитного написания.'),
 levo('1. Обычно пишем раздельно',12,44,6.4,{zhirno:true,c:OTV}),
 levo('не читал, не писал, не рисовал',12,57,6.1),
 levo('Слово без НЕ существует.',12,69,5.2),
 levo('2. Без НЕ не употребляется',12,90,6.4,{zhirno:true,c:OTV}),
 levo('ненавидеть, негодовать, недоумевать',12,103,5.7),
 levo('нездоровиться, неволить, несдобровать',12,115,5.7),
 levo('Пиши слитно.',12,127,5.2),
 levo('3. НЕДО-: меньше, чем нужно',12,148,6.4,{zhirno:true,c:OTV}),
 levo('Недосолил суп – соли мало.',12,161,5.8),
 levo('Но: не досмотрел фильм до конца.',12,174,5.6),
 levo('4. НЕ с деепричастием',12,196,6.4,{zhirno:true,c:OTV}),
 levo('не читая, не заметив, но негодуя.',12,209,5.6),
 levo('Задай себе два вопроса:',12,231,6.2,{zhirno:true,c:OTV}),
 levo('Без НЕ слово не употребляется?',12,244,5.6),
 levo('НЕДО- означает «меньше, чем нужно»?',12,257,5.6),
 levo('Да – слитно. Нет – раздельно.',12,277,5.8,{zhirno:true})
];
const zad=(title,subtitle,ids,kind='skob')=>o=>{
 const out=head(title+(o?' – ответы':''),o?'Проверь написание.':subtitle),n=ids.length,h=240/n;
 ids.forEach((id,i)=>{
  const q=UPR[id],y=44+i*h;
  const s=kind==='wrong'?q.skob.replace(/\(не\)([а-яё]+)/,(_,w)=>q.otvet.startsWith('не ')?'не'+w:'не '+w):q.skob;
  const a=abzac((i+1)+'. '+s,12,y,186,5.1);
  out.push(...a.chasti);
  const line=y+h-8;
  if(o)out.push(levo(q.otvet,19,line-1,5.2,{c:OTV,zhirno:true}));
  else out.push(liniya(19,line,198,line,.3,'#888'));
 });
 return out;
};
const dict=o=>{
 const ids=[3,15,25,37,55,71,89,99],out=head(o?'Мини-диктант – ответы':'Мини-диктант',o?'Прочитай текст и подчеркни НЕ.':'Попроси взрослого прочитать лист ответов.');
 ids.forEach((id,i)=>{
  const y=42+i*31,q=UPR[id];
  out.push(levo((i+1)+'.',12,y,5.4));
  if(o)out.push(...abzac(q.text,21,y,177,5.3,{c:OTV,zhirno:true}).chasti);
  else out.push(liniya(21,y+5,198,y+5,.3,'#888'),liniya(21,y+15,198,y+15,.3,'#888'));
 });return out;
};
const level1=zad('Раскрой скобки: уровень 1','Запиши глаголы с НЕ правильно.',[0,1,2,4,5,6,8,9,10,12,14,17]);
const level2=zad('Раскрой скобки: уровень 2','Прочитай всё предложение и раскрой скобки.',[18,19,20,21,22,23,24,26,27,28,40,42]);
const exceptions=zad('Слова-исключения','Впиши слова. Помни: без НЕ их не употребляют.',[41,43,44,45,46,47,48,49,50,51,52,54]);
const nedo=zad('НЕДО- или НЕ ДО-','Определи смысл и запиши верно.',[60,61,62,63,64,65,66,67,68,69,70,72]);
const wrong=zad('Найди и исправь ошибку','Перепиши только слово с НЕ.',[29,30,31,32,33,34,53,56,57,58,73,74],'wrong');
export const LISTY=[
 {id:'pamyatka',n:'НЕ с глаголами – памятка',alt:'правило, два вопроса и исключения',t:'Памятка А4',listy:listy(poster)},
 {id:'skobki',n:'Раскрой скобки: два уровня',alt:'два уровня, 24 предложения с ключами',t:'Два уровня · 4 листа',listy:listy(()=>level1(false),()=>level1(true),()=>level2(false),()=>level2(true))},
 {id:'isklyucheniya',n:'Слова-исключения с НЕ',alt:'12 предложений и ответы',t:'Слитное написание · 2 листа',listy:dva(exceptions)},
 {id:'nedo',n:'НЕДО- и НЕ ДО-: упражнения',alt:'12 заданий на различие смыслов',t:'НЕДО- и НЕ ДО- · 2 листа',listy:dva(nedo)},
 {id:'oshibki',n:'Исправь ошибки в написании НЕ',alt:'12 предложений с ошибками и ответы',t:'Найди ошибку · 2 листа',listy:dva(wrong)},
 {id:'diktant',n:'Мини-диктант НЕ с глаголами',alt:'8 предложений для диктанта и ключ',t:'Мини-диктант · 2 листа',listy:dva(dict)}
];
export const PARTS=[poster(),level1(false),level1(true),level2(false),level2(true),exceptions(false),exceptions(true),nedo(false),nedo(true),wrong(false),wrong(true),dict(false),dict(true)];
export const NABORY={neglag:nabor('ne-s-glagolami',LISTY,[0,1,3,'#c2185b'],['НЕ с глаголами','правило и задания',text('НЕ',60,40,17)+text('читать',60,61,9)])};
