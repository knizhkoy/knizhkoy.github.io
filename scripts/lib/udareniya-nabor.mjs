import {SLOVA,OSHIBKI,VARIANTY,GROUPS,BANK,normal,bezOtmeta,bezDubley,PLAN,PRACTICE} from '../../site/js/engine/udareniya.js';
import {shirina} from '../../site/js/engine/shirina.js';
import {T,levo,liniya,pole,listy,zagolovok,OTV} from './chasti-lista.mjs';
import {nabor,dva} from './shkola-listy.mjs';
import {text} from './listy.mjs';
const title=(n,s)=>[...zagolovok(n),T(s,105,27,4.4)];
const foot=t=>T(t,105,283,4.4,{c:'#555'});
const f=q=>SLOVA.find(x=>x.word===q);
const label=q=>q.word==='Отзыв'?' (книга)':q.word==='отзЫв'?' (посол)':q.word==='крУжева'?' (ед.)':q.word==='кружевА'?' (мн.)':'';
const mark=q=>q.word==='сверлИт'?'сверлИт / свЕрлит (Ф)':VARIANTY[normal(q.word)]?.join(' / ')??q.word;
const display=(q,blind)=>blind?bezOtmeta(q.word)+label(q)+(VARIANTY[normal(q.word)]?' (2)':''):mark(q)+label(q)+(q.source==='N'?' *':'');
const STREAM=GROUPS.flatMap(([g,n])=>[{heading:n},...SLOVA.filter(x=>x.group===g)]);
const STROK=Math.ceil((STREAM.length+3)/9);
// Девять столбцов на трёх листах; заголовок части речи не остаётся последней строкой столбца
const STOLBCY=(()=>{const r=[[]];for(const q of STREAM){if(r.at(-1).length===STROK||(q.heading&&r.at(-1).length>=STROK-1))r.push([]);r.at(-1).push(q);}if(r.length>9)throw Error('Словарь не помещается');return r;})();
const LAYOUT=[0,1,2].map(i=>STOLBCY.slice(i*3,i*3+3));
function dictionary(i,blind){
 const p=title((blind?'Список без ударений':'Словарь ударений')+' – '+(i+1)+' из 3',blind?'Подчеркни ударную гласную. (2) – две нормы.':'Заглавная гласная – ударная. * – дополнительное слово.');
 for(const [k,stolbec] of LAYOUT[i].entries())for(const [j,q] of stolbec.entries()){
  const x=12+k*63,y=38+j*6.2;
  if(q.heading)p.push(levo(q.heading,x,y,4.6,{zhirno:true,c:OTV}));
  else p.push(levo(display(q,blind),x,y,4.4));
 }
 if(!blind)p.push(T('(Ф): ФИПИ – сверлИт; кулинАрия – старшая норма (Грамота).',105,277,4.2,{c:'#555'}));
 p.push(foot(blind?'Сверь ударения по словарю: порядок слов одинаковый.':'ФИПИ 2026; * – нормативный словарь ИРЯ РАН 2025.'));
 return p;
}
const hard=OSHIBKI.map(([w])=>f(w));
function task(i,o){
 const p=title('Расставь ударения – '+(i+1)+(o?': ответы':''),o?'Верное ударение указано заглавной гласной.':'Подчеркни ударную гласную, затем перепиши слово.');
 PRACTICE[i].forEach((q,j)=>{
  const x=12+(j%2)*96,y=38+Math.floor(j/2)*16;
  p.push(levo(j+1+'. '+bezOtmeta(q.word),x,y+3,5.3));
  if(o)p.push(levo(q.word,x+10,y+12,5.2,{c:OTV,zhirno:true}));
  else p.push(liniya(x+9,y+13,x+87,y+13,.25,'#777'));
 });
 p.push(foot(o?'Слова с ошибкой прочитай вслух три раза.':'Проверь себя: ответы на следующем листе.'));
 return p;
}
function split(t,w,size){
 const rows=[''];for(const x of t){const q=(rows.at(-1)+' '+x).trim();if(rows.at(-1)&&shirina(q,size)>w)rows.push(x);else rows[rows.length-1]=q;}return rows;
}
function plan(i){
 const p=title('План ударений: дни '+(i*10+1)+'–'+(i*10+10),'Учи 10 слов в день. Повтори вчерашние ошибки.');
 for(let j=0;j<10;j++){
  const n=i*10+j,y=34+j*24.3,words=PLAN.slice(10*n,10*n+10).map((q,k)=>q.word+(k<9?',':''));
  p.push(pole(12,y,186,23,j%2?'#fff':'#fff3c9',.25),levo('День '+(n+1),15,y+6,4.4,{zhirno:true}),pole(15,y+10,4.8,4.8,'none',.3));
  const st=split(words,158,4.4);
  if(st.length>3)throw Error('Длинная строка плана, день '+(n+1));
  st.forEach((s,k)=>p.push(levo(s,38,y+6+k*6.8,4.4)));
 }
 p.push(foot('Отметь день галочкой, когда закончишь повторение.'));
 return p;
}
function cards(i){
 const p=title('Карточки ударений – '+(i+1)+' из 4','Вырежи карточки, согни по пунктиру, закрой ответ.');
 for(let j=0;j<15;j++){
  const q=hard[i*15+j],x=12+j%3*63,y=34+Math.floor(j/3)*49.3;
  p.push(pole(x,y,60,47,'none',.35),T('Слово',x+30,y+8,4.4),
   T(bezOtmeta(q.word),x+30,y+19,5.4),{d:Array.from({length:12},(_,k)=>`M${x+k*5} ${y+23.5}h3`).join(''),m:[0,0,1],stroke:'#888',lw:.25},
   T('Ответ',x+30,y+33,4.4),T(q.word,x+30,y+43,5.4,{c:OTV}));
 }
 p.push(foot('Произнеси слово правильно и проверь себя.'));
 return p;
}
const all=(fn,n)=>listy(...Array.from({length:n},(_,i)=>()=>fn(i)));
export const NABORY={udareniya:nabor('udareniya',[
 {id:'slovar',n:'Словарь ударений по частям речи',alt:'три листа с правильно отмеченными ударениями',t:'Словарь: 3 листа',listy:all(i=>dictionary(i,false),3)},
 {id:'bez-udareniy',n:'Список слов без ударений для самопроверки',alt:'три листа с теми же словами без ударных гласных',t:'Слепой список: 3 листа',listy:all(i=>dictionary(i,true),3)},
 {id:'rasstav-1',n:'Расставь ударения: набор 1',alt:'тридцать трудных слов и отдельный лист ответов',t:'Упражнение 1, с ответами',listy:dva(o=>task(0,o))},
 {id:'rasstav-2',n:'Расставь ударения: набор 2',alt:'тридцать новых трудных слов и отдельный ключ',t:'Упражнение 2, с ответами',listy:dva(o=>task(1,o))},
 {id:'rasstav-3',n:'Расставь ударения: набор 3',alt:'тридцать слов разных частей речи и ответы',t:'Упражнение 3, с ответами',listy:dva(o=>task(2,o))},
 {id:'plan',n:'План на 30 дней: по 10 ударений',alt:'триста слов по десять в день и отметки выполнения',t:'План на 30 дней: 3 листа',listy:all(plan,3)},
 {id:'kartochki',n:'Карточки с 60 трудными ударениями',alt:'шестьдесят карточек для вырезания и складывания',t:'Карточки: 4 листа',listy:all(cards,4)}
],[0,2,6,'#245da8'],['Ударения','словарь и тренажёр',text('звонИт',60,33,14,'b')+text('каталОг',60,56,13,'b')+text('красИвее',60,78,12,'b')])};
