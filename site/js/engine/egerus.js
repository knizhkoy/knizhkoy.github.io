import {bank,add,order} from './egerus-yazyk.js';
import './egerus-orf.js';
import './egerus-sint.js';
import {texts} from './egerus-teksty.js';
import {shirina} from './shirina.js';
export const ISTOCHNIKI={date:'31.12.2026',orfoepiya:'https://doc.fipi.ru/navigator-podgotovki/navigator-ege/2026/ru-1-fonetika.pdf',fipi:'https://fipi.ru/ege/demoversii-specifikacii-kodifikatory',demo:'https://doc.fipi.ru/ege/demoversii-specifikacii-kodifikatory/2027/ru_11_2027.zip',izmen:'https://doc.fipi.ru/ege/demoversii-specifikacii-kodifikatory/2027/Izmeneniya_KIM_EGE_2027.pdf',shkala2026:'https://obrnadzor.gov.ru/wp-content/uploads/2026/04/tabliczy-sootvetstviya-pervichnyh-i-testovyh-ballov-ege.pdf',vuz:'https://publication.pravo.gov.ru/document/0001202612160036',ped:'https://publication.pravo.gov.ru/document/0001202612280049'};
export const MAX=50,MINUTY=210;
export const SHKALA2026=[0,3,5,8,10,12,15,17,20,22,24,27,29,32,34,36,37,39,40,42,43,45,46,48,49,51,52,54,55,57,58,60,61,63,64,66,67,69,70,72,73,75,78,81,83,86,89,91,94,97,100];
export const NOM_TIP=['','Средства связи','Лексическое значение','Стилистический анализ','Ударение','Паронимы','Лексические нормы','Формы слов','Синтаксические нормы','Гласные в корне','Приставки','Суффиксы','Окончания и причастия','НЕ и НИ','Слитно, раздельно, через дефис','Н и НН','Однородные члены и ССП','Обособление','Вводные слова и обращения','Придаточные','Сложное предложение','Пунктуационный анализ','Средства выразительности','Содержание текста','Типы речи','Лексика текста','Связь предложений','Сочинение'];
export const KRITERII=[
['К1','Позиция автора',1,'1 – верная позиция по указанной проблеме; 0 – отсутствует или неверна. При 0 по К1 критерии К2 и К3 тоже 0.'],
['К2','Комментарий',3,'3 – два примера из текста с пояснением каждого, смысловая связь и её объяснение; 2 – два пояснённых примера без верной объяснённой связи; 1 – один пояснённый пример; 0 – нет такого примера.'],
['К3','Собственное отношение',2,'2 – сформулировано и обосновано, приведён пример-аргумент; 1 – сформулировано и обосновано без примера либо есть аргумент без заявленного отношения; 0 – формально, без обоснования или не по проблеме. Пример с концептуальной фактической ошибкой или нарушением этических норм не учитывают.'],
['К4','Фактическая точность',1,'1 – нет фактических ошибок; 0 – есть.'],
['К5','Логичность',2,'2 – 0 ошибок; 1 – 1–2 ошибки; 0 – 3 и более.'],
['К6','Этические нормы',1,'1 – нет этических ошибок; 0 – есть.'],
['К7','Орфография',3,'3 – 0 ошибок; 2 – 1–2; 1 – 3–4; 0 – 5 и более.'],
['К8','Пунктуация',3,'3 – 0 ошибок; 2 – 1–2; 1 – 3–4; 0 – 5 и более.'],
['К9','Грамматика',3,'3 – 0 ошибок; 2 – 1–2; 1 – 3–4; 0 – 5 и более.'],
['К10','Речевые нормы',3,'3 – 0 ошибок; 2 – 1–2; 1 – 3–4; 0 – 5 и более.']];
export const MAKS=Array.from({length:28},(_,i)=>i===0?0:i===27?22:i===8||i===22?2:1);
export const STORIES=texts;
// First block and second block share their own text, never the same one within a variant.
export function tekst(st,mask=false,numbered=true){
 const [n,[w]]=st.gap;
 return st.sentences.map((s,i)=>{
 if(mask&&i===n-1){const re=new RegExp('(^|[^А-Яа-яЁё])('+w+')(?=[^А-Яа-яЁё]|$)','iu');s=s.replace(re,'$1<…>');}
 return (numbered?'('+(i+1)+') ':'')+s;
 }).join('\n');
}
const dataTask=(n,i,p,a,h,steps,rule,options,mode)=>({id:'er-'+n+'-'+(i+1),n,type:n,part:n===27?2:1,maxPoints:MAKS[n],prompt:p,answer:String(a),displayAnswer:String(a),hint:h,steps,fakt:rule,mode,options,context:'',story:i});
function chooseRows(n,i,p,items,h,f){const a=order(items,i+41*n);const t=dataTask(n,i,p,a.map((x,j)=>x[1]?j+1:'').join(''),h,a.map((x,j)=>(j+1)+'. '+x[2]),f,a.map(x=>x[0]),'set');bank.push(t);}
const span=(a,b)=>a===b?'предложения '+a:'предложений '+a+'–'+b;
const refs=(st,r)=>String(r).split(', ').flatMap(x=>{const [a,b=a]=x.split('–').map(Number);return Array.from({length:b-a+1},(_,k)=>'('+(a+k)+') '+st.sentences[a+k-1]);}).join(' ');
const verdict=(b,s)=>(b?'Верно: ':'Неверно: ')+s;
for(let i=0;i<texts.length;i++){
 const st=texts[i];const [n,words,ask]=st.gap;
 const one=dataTask(1,i,'Самостоятельно подберите '+ask+' на месте пропуска в предложении '+n+' текста. Запишите это слово (сочетание слов).',words[0],'Прочитайте соседние предложения и определите, как связаны части высказывания.',[st.sentences[n-1],'Подходит: '+words.join('; ')+'.'],'Средства связи предложений и частей предложения.',[],'word');
 one.alt=words;one.displayAnswer=words.join('; ');bank.push(one);
 chooseRows(2,i,'Укажите варианты ответов, в которых лексическое значение слова соответствует его значению в данном тексте. Запишите номера ответов.',
  st.words.map(([k,w,,d,b])=>[w+' (предложение '+k+'). '+d,!!b,(b?'Значение подходит. ':'Значение не подходит. ')+'Контекст: '+st.sentences[k-1]]),'Найдите каждое слово в тексте и подставьте предложенное толкование.','Значение многозначного слова определяется контекстом.');
 chooseRows(3,i,'Укажите варианты ответов, в которых даны верные характеристики текста. Запишите номера ответов.',
  st.style.map(([x,b])=>[x,!!b,verdict(b,x)]),'Определите цель автора и проверьте каждую характеристику по тексту.','Функциональная стилистика: цель, стиль и средства речи.');
 const no=i%2===1;
 chooseRows(23,i,no?'Какие из высказываний НЕ соответствуют содержанию текста? Укажите номера ответов.':'Какие из высказываний соответствуют содержанию текста? Укажите номера ответов.',
  st.truth.map(([x,b,r])=>[x,no?!b:!!b,(b?'Соответствует тексту. ':'Не соответствует тексту. ')+refs(st,r)]),'Сверьте каждое высказывание не с догадкой, а с конкретным местом текста.','Понимание содержания текста.');
 chooseRows(24,i,'Какие из перечисленных утверждений являются верными? Укажите номера ответов.',
  st.types.map(([x,b])=>[x,!!b,verdict(b,x)]),'Различайте действия, признаки предметов и объяснение причин.','Типы речи и смысловые отношения между предложениями.');
 const [a,b,what,word]=st.lex;
 bank.push(dataTask(25,i,'Из '+span(a,b)+' выпишите '+what+'. Запишите слово в той форме, в которой оно употреблено в тексте.',word,'Перечитайте указанный фрагмент и сравните значения слов.',[refs(st,a===b?a:a+'–'+b),'Нужное слово: «'+word+'».'],'Лексическое значение слова.',[],'word'));
 const [l,r,method,link]=st.link;
 bank.push(dataTask(26,i,'Среди предложений '+l+'–'+r+' найдите такое, которое связано с предыдущим при помощи '+method+'. Запишите номер этого предложения.',link,'Найдите слово, которое отсылает к сказанному ранее, и сравните соседние предложения.',[refs(st,(link-1)+'–'+link),'Связь создаётся при помощи '+method+'.'],'Средства связи предложений в тексте.',[],'set'));
 if(st.essay){
 const prompt='Напишите сочинение-рассуждение по проблеме, поставленной в исходном тексте: «'+st.question+'» Сформулируйте позицию автора (рассказчика) по этой проблеме. Прокомментируйте, как она раскрывается в тексте: приведите два важных примера-иллюстрации, поясните каждый, укажите и поясните смысловую связь между ними. Сформулируйте и обоснуйте своё отношение к позиции автора и приведите пример-аргумент из читательского, историко-культурного или жизненного опыта. Не учитываются примеры из комиксов, аниме, манги, фанфиков, графических романов и компьютерных игр. Объём сочинения – не менее 150 слов.';
 const e=st.essay;
 const task=dataTask(27,i,prompt,st.position,'Сначала ответьте на вопрос из задания одним предложением, затем найдите в тексте два эпизода, которые это доказывают.',['Позиция автора: '+st.position,'Пример 1: '+e.ex1,'Пример 2: '+e.ex2,'Связь между примерами: '+e.link,'Своё отношение, обоснование и пример-аргумент; вывод и проверка речи.'],'Критерии К1–К10 по демоверсии ФИПИ 2027 года.',[],'essay');task.model=e.model.trim();task.displayAnswer=task.model;bank.push(task);
 }
}
export const BANK=Array.from({length:28},()=>[]);for(const t of bank){t.source=t.n===4?ISTOCHNIKI.orfoepiya:ISTOCHNIKI.demo;t.checked=ISTOCHNIKI.date;BANK[t.n].push(t);}
const clean=s=>String(s??'').toLowerCase().replace(/ё/g,'е').replace(/[\s,.]+/gu,'');
export function proverit(t,input){
 if(!t||t.n===27)return 0;
 const x=clean(input),a=clean(t.answer);
 if(!x)return 0;
 if(t.mode==='order'){
 if(!/^[1-9]+$/.test(x)||x.length>a.length)return 0;
 let miss=0;for(let i=0;i<a.length;i++)if(x[i]!==a[i])miss++;
 return miss===0?2:miss<=2?1:0;
 }
 if(t.n===26)return x===a?1:0;
 if(t.alt)return t.alt.some(v=>clean(v)===x)?t.maxPoints:0;
 if(t.mode==='set')return /^[1-9]+$/.test(x)&&[...x].sort().join('')===[...a].sort().join('')?1:0;
 return x===a?1:0;
}
function variant(i,rng){const pick=n=>rng?Math.min(n-1,Math.max(0,Math.floor(rng()*n))):i%n;
 const b=pick(BANK[27].length),a0=pick(STORIES.length),a=rng?(a0===b?(a0+1)%STORIES.length:a0):(i+8)%STORIES.length;
 const tasks=Array.from({length:26},(_,j)=>{const n=j+1;return BANK[n][n<=3?a:n>=23?b:pick(BANK[n].length)]});
 return {id:rng?'новый':i+1,tasks,first:STORIES[a],last:STORIES[b],essay:BANK[27][b]};
}
export const gotovyyVariant=i=>{if(!Number.isInteger(i)||i<0||i>=8)throw Error('Номер от 1 до 8');return variant(i,null)};
export const sobratVariant=(rng=Math.random)=>variant(0,rng);
export const zadacha=(n,i)=>BANK[n]?.[i%BANK[n].length];
export const slova=s=>String(s??'').trim().split(/\s+/u).filter(x=>/[А-Яа-яЁёA-Za-z]/u.test(x)).length;
export function ocenkaEssay(text,valid,points){
 const w=slova(text);if(!Array.isArray(points)||points.length!==10||points.some((x,i)=>!Number.isInteger(Number(x))||Number(x)<0||Number(x)>KRITERII[i][2]))return {ok:false,error:'Выберите баллы по каждому критерию.'};
 const p=points.map(Number);if(!valid||w<150)p.fill(0);if(!p[0]){p[1]=0;p[2]=0;}
 return {ok:true,words:w,points:p,total:p.reduce((a,b)=>a+b,0)};
}
export const testovyj=p=>Number.isInteger(Number(p))&&String(p).trim()!==''&&Number(p)>=0&&Number(p)<=50?SHKALA2026[Number(p)]:null;
export const vremya=sec=>[Math.floor(sec/3600),Math.floor(sec/60)%60,sec%60].map(x=>String(x).padStart(2,'0')).join(':');
export function planPodgotovki(goal,known,essay,weeks){
 const g=Number(goal),e=Number(essay),w=Number(weeks);if(!Number.isInteger(g)||g<1||g>100||!Number.isInteger(e)||e<0||e>22||!Number.isInteger(w)||w<2||w>12)return {ok:false,error:'Выберите цель от 1 до 100, баллы сочинения от 0 до 22 и срок от 2 до 12 недель.'};
 const got=[...new Set(known.map(Number))].filter(n=>n>=1&&n<=26&&Number.isInteger(n));
 const base=got.reduce((s,n)=>s+MAKS[n],e),goalPoints=SHKALA2026.findIndex(x=>x>=g);
 const missing=[4,7,9,10,11,12,13,14,15,16,17,18,19,20,21,8,22,5,6,1,2,3,23,24,25,26].filter(n=>!got.includes(n));
 const focus=missing.map(n=>({name:'№ '+n+'. '+NOM_TIP[n],gain:MAKS[n]}));if(e<22)focus.unshift({name:'№ 27. Сочинение: комментарий и грамотность',gain:22-e});
 const calendar=Array.from({length:w},(_,i)=>({week:i+1,tasks:[]}));
 const selected=[];let count=base;for(const f of focus){if(count>=goalPoints)break;selected.push(f);count+=f.gain;}
 if(!selected.length)selected.push({name:'Закрепить результат полными вариантами',gain:0});
 selected.forEach((f,i)=>calendar[Math.min(w-1,Math.floor(i*w/selected.length))].tasks.push(f.name));
 for(const c of calendar){if(!c.tasks.length)c.tasks.push('Повторить ошибки предыдущего варианта');if(c.week===w)c.tasks.push('Решить вариант за 210 минут');}
 return {ok:true,base,goal:g,goalPoints,need:Math.max(0,goalPoints-base),focus:selected,calendar};
}
export function listPlana(plan){
 if(!plan.ok)throw Error('Нет плана');const arr=[];let pg,y;const start=()=>{pg=[{t:'Мой план подготовки к ЕГЭ',x:105,y:18,size:6.2}];arr.push(pg);y=32;};
 function line(t,size=4.6,bold=false){if(y>270)start();pg.push({t,x:14,y,size,sleva:true,zhirno:bold});y+=size*1.45;}
 function para(t,size=4.6,bold=false){let r='';for(const w of t.split(' ')){const q=r?r+' '+w:w;if(r&&shirina(q,size,bold)>168){line(r,size,bold);r=w;}else r=q;}if(r)line(r,size,bold);y+=3;}
 start();para('Цель по шкале 2026 года, тестовые баллы: '+plan.goal+'. Сейчас '+plan.base+' из 50 первичных.');para('Цель в первичных: '+plan.goalPoints+'. Недостаёт: '+plan.need+'.');
 for(const c of plan.calendar){if(y>235)start();para('Неделя '+c.week,5.1,true);for(const t of c.tasks)para(t);pg.push({d:'M14 '+y+'H194',m:[0,0,1],stroke:'#888',lw:.25});y+=9;}
 return arr;
}
