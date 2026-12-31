import {T,levo,liniya,pole,listy,OTV,tablica} from './chasti-lista.mjs';
import {nabor} from './shkola-listy.mjs';
import {abzacD,stranicy,prostorno} from './vpr-potok.mjs';
import {gotovyyVariant,NOM_TIP,NUMBER,POINTS,BLOCKS,bally} from '../../site/js/engine/ogeang.js';
const X=14,W=182,S=4.6;
// свои шапка, подвал и место для ответа: в общих кусках кегль меньше 4,6
const zagolovok=(t,pod)=>[T(t,105,18,t.length>34?6.4:7.4),...(pod?[T(pod,105,25.5,S,{c:'#444'})]:[])];
const shapkaVarianta=(nazv,pod)=>(n,vsego)=>{const c=zagolovok(n>1?nazv+' · лист '+n:nazv,n===1?pod:'Продолжение');if(n>1)return {chasti:c,verh:36};return {chasti:[...c,levo('Имя',14,35,S),liniya(26,36,122,36,.3,'#222'),levo('Дата',130,35,S),liniya(143,36,196,36,.3,'#222')],verh:47};};
const podval=t=>T(t,105,280.5,S,{c:'#777'});
const mestoOtveta=(x,y,x2,strok)=>{const chasti=[];let q=y+5;for(let i=0;i<strok;i++){chasti.push(liniya(x,q+1,x2,q+1,.2,'#999'));q+=7.5;}chasti.push(levo('Ответ:',x,q,S),liniya(x+17,q+.8,x+90,q+.8,.25,'#555'));return {chasti,niz:q+2};};
const row=(s,size=S,bold=false,color='#222')=>[s,size,bold,color];
function block(rows,{answer=null,inter=1.38,posle=.8}={}){
 const f=y=>{let q=y+3;const chasti=[];
  for(const [s,size,bold,c] of rows){
   const r=abzacD(s.replace(/• /g,'- ').trim(),X,q,W,size,{zhirno:bold,c,shag:size*inter});chasti.push(...r.chasti);q=r.niz+posle;
  }
  if(answer!==null){const m=mestoOtveta(X,q,196,answer);chasti.push(...m.chasti);q=m.niz+3;}
  return {chasti,niz:q};
 };
 f.rows=rows;return f;
}
// подбираем интервалы: сначала меньше листов, потом полнее последний
function rovno(shapka,bloki){
 let best=null;
 for(const inter of [1.22,1.26,1.3,1.36,1.42,1.5])for(const mezh of [2.5,4,6,8]){
  const p=potok(shapka,bloki,{mezh,PLOTNO:{inter,posle:.3}}),niz=Math.max(...p.at(-1).filter(c=>c.t!==undefined).map(c=>c.y));
  const ball=Math.min(niz,190)-p.length*40;
  if(!best||ball>best.ball)best={p,ball};
 }
 return best.p;
}
// ключи и тексты помощнику текут по строкам: листы заполняются до конца, заголовок не отрывается от текста
function potok(shapka,bloki,{niz=277,mezh=2.5,PLOTNO={inter:1.22,posle:.3}}={}){
 const pages=[];let pg,y;
 const novaya=()=>{const h=shapka(pages.length+1,0);pg=[...h.chasti];pages.push(pg);y=h.verh;};
 novaya();
 for(const b of bloki){
  const rows=b.rows;
  for(let i=0;i<rows.length;i++){
   const nuzhno=block(i===0?rows.slice(0,3):[rows[i]],PLOTNO)(y).niz;
   if(nuzhno>niz)novaya();
   const r=block([rows[i]],PLOTNO)(y);pg.push(...r.chasti);y=r.niz-3;
  }
  y+=mezh+3;
 }
 return pages;
}
const contextRows=t=>{const d=BLOCKS[t.group];if(!d||d.kind==='listen')return [];return [row(d.title,5,true),...d.content.split('\n').filter(Boolean).map(s=>row(s))];};
function task(t,strok,first){
 const rows=[row('№ '+NUMBER(t.n)+'. '+NOM_TIP[t.n]+' ('+t.maxPoints+' б.)',5,true)];
 if(first)rows.push(...contextRows(t));
 if(t.n===1||t.n===5||t.n===6)rows.push(row('Помощник читает текст дважды. Текст находится в отдельном наборе ответов.'));
 if(t.n===37)rows.push(row('Помощник читает шесть вопросов по одному. На каждый ответ 40 секунд.'));
 t.prompt.split('\n').filter(Boolean).forEach(s=>rows.push(row(s)));
 if(t.options)t.options.forEach((s,i)=>rows.push(row((i+1)+') '+s)));
 return block(rows,{answer:t.part===1?0:t.n===35?Math.max(13,strok+8):t.n===38?Math.max(4,strok):null});
}
export function variantParts(i,strok){
 const a=gotovyyVariant(i).tasks;let prev=null;const blocks=a.map(t=>{let first=!!t.group&&prev!==t.group;prev=t.group;return task(t,strok,first);});
 return stranicy(shapkaVarianta('ОГЭ · Английский · Вариант '+(i+1),'120 минут письменно, 15 минут устно. Максимум 68 баллов.'),blocks,{niz:278,mezh:5,bolshe:22}).map((p,j,a)=>[...p,podval('Вариант '+(i+1)+' · лист '+(j+1)+' из '+a.length)]);
}
function answers(i){
 const tasks=gotovyyVariant(i).tasks,out=[],seen=new Set();
 // Listener script pages separate from question pages, with actual audio prompts.
 for(const t of tasks.filter(t=>t.n<=11||t.n===37)){
  if(seen.has(t.group))continue;seen.add(t.group);
  const d=BLOCKS[t.group],range=t.n===6?'6–11':NUMBER(t.n);
  const rows=[row('Текст для чтения вслух · № '+range,5,true),row(d.title,4.8,true),...d.content.split('\n').filter(Boolean).map(s=>row(s))];
  out.push(block(rows));
 }
 // short keys in compact groups; exact strings and accepted alternative spellings.
 for(let first=1;first<=34;first+=8){
  const rows=[row('Краткие ответы '+first+'–'+Math.min(34,first+7),5.2,true)];
  tasks.slice(first-1,Math.min(34,first+7)).forEach(t=>{
   const a=(t.accepted||[t.answer]).join(' / ');
   rows.push(row('№ '+t.n+'. '+a+' ('+t.maxPoints+' '+bally(t.maxPoints)+')',4.6,false,OTV));
  });
  out.push(block(rows));
 }
 out.push(block([row('Как начисляются баллы',5,true),row('Задания 1–4, 6–11, 13–34 – по 1 баллу за правильный ответ. № 5 и 12 – по одному баллу за верную цифру на своём месте; лишние символы обнуляют весь ответ. Порядок в соответствиях важен.')]));
 for(const t of tasks.slice(34)){
  const rows=[row('№ '+NUMBER(t.n)+'. Образец и критерии (до '+t.maxPoints+' '+bally(t.maxPoints)+')',5,true)];
  if(t.n!==36)rows.push(...t.answer.split('\n').filter(Boolean).map(s=>row(s,S,false,OTV)));
  else rows.push(row('Прочитайте весь текст на листе варианта, соблюдая произношение и интонацию.'));
  rows.push(...t.criteria.map(c=>row(c)));
  out.push(block(rows));
 }
 return rovno((n)=>shapkaVarianta('Ответы · Вариант '+(i+1),'Тексты для помощника, ключи и критерии. Максимум 68 баллов.')(n,n),out).map((p,j,a)=>[...p,podval('Ключ '+(i+1)+' · лист '+(j+1)+' из '+a.length)]);
}
const vparts=[0,1,2,3].flatMap(i=>prostorno(n=>variantParts(i,n),5,2));
const aparts=[0,1,2,3].flatMap(answers);
function blank(first,last){
 const out=zagolovok('Мои баллы по номерам','Запишите баллы четырёх вариантов: от '+NUMBER(first)+' до '+NUMBER(last)+'.');
 const rows=[['№','Макс.','В 1','В 2','В 3','В 4']];
 for(let n=first;n<=last;n++)rows.push([NUMBER(n),String(POINTS[n]),'','','','']);
 if(last===38)rows.push(['Всего','68','','','','']);
 const tb=tablica(12,33,[23,23,35,35,35,35],10.6,rows,{size:4.6,shs:4.6,shapka:9});out.push(...tb.chasti);
 const y=tb.niz+9;
 out.push(levo(last===38?'Цель на следующий вариант: ___________________':'Мои трудные номера: _________________________',14,y,4.6));
 if(last===38)out.push(levo('Отметка по шкале 2026 года: 0–28: 2; 29–45: 3; 46–57: 4; 58–68: 5.',14,y+9,S));
 return [...out,podval('Бланк · ОГЭ по английскому')];
}
const memoRows=[
 ['Аудирование (1–11)','Сначала прочитайте вопрос и варианты. Слушайте дважды. В № 5 запишите 5 цифр по порядку A–E. В № 6–11 впишите одно слово без артикля; числа запишите буквами.'],
 ['Чтение (12–19)','В № 12 сопоставьте шесть текстов и семь вопросов, один лишний. True – сказано так же, False – сказано обратное, Not stated – сведений нет.'],
 ['Грамматика (20–28)','Определите время действия, число, степень сравнения, залог или форму местоимения. Учитывайте весь текст.'],
 ['Словообразование (29–34)','Определите часть речи по месту пропуска. Например, help – helpful; kind – kindness; careful – carefully. Проверьте отрицательную приставку.'],
 ['Письмо (35)','100–120 слов, три полных ответа, обращение, благодарность, надежда на контакт, завершающая фраза, подпись. Менее 90 слов – 0; больше 132 – проверяются первые 120.'],
 ['Устная часть','У1: подготовка 1,5 минуты, чтение до 2 минут. У2: шесть полных ответов по 40 секунд. У3: подготовка 1,5 минуты, монолог до 2 минут, 10–12 фраз. Вступление, четыре аспекта, вывод.'],
 ['Баллы','53 за письменную часть, 15 за устную, 68 всего. 120 и 15 минут.']
];
const memo=stranicy(shapkaVarianta('Памятка к ОГЭ по английскому','Проверьте правила перед пробным экзаменом.'),memoRows.map(([a,b])=>block([row(a,5.1,true),row(b)])),{niz:278,mezh:5,bolshe:21}).map((p,i,a)=>[...p,podval('Памятка · лист '+(i+1)+' из '+a.length)]);
const weeks=[
 'Аудирование 1–4: слушайте вопрос и итог решения, не путайте первый и последний варианты.',
 'Аудирование 5–11: основное содержание, соответствия, запрашиваемая информация.',
 'Чтение 12–19: вопросы к текстам и True, False, Not stated.',
 'Грамматика 20–28: времена, залог, местоимения, степени сравнения, число.',
 'Словообразование 29–34: приставки и суффиксы, части речи.',
 'Письмо 35: три вопроса, этикет, 100–120 слов. Проверьте по критериям.',
 'Устная часть: чтение, шесть ответов и монолог по четырём аспектам.',
 'Полный пробный вариант: 120 минут письменно и 15 устно. Проверьте ответы и повторите ошибки.'
];
const plan=stranicy(shapkaVarianta('План подготовки на 8 недель','Отмечайте выполненные темы, записывайте трудности.'),weeks.map((s,i)=>y=>{const r=block([row('Неделя '+(i+1),5,true),row(s)])(y);r.chasti.push(pole(14,r.niz+1,6,6,'none',.35),levo('Выполнено',23,r.niz+6,S),liniya(59,r.niz+7,196,r.niz+7,.25,'#888'));return {chasti:r.chasti,niz:r.niz+10};}),{niz:278,mezh:5,bolshe:18}).map((p,i,a)=>[...p,podval('План · лист '+(i+1)+' из '+a.length)]);
const bp=[blank(1,19),blank(20,38)];
export const ALL_PARTS=[...vparts,...aparts,...bp,...memo,...plan];
const icon='<rect x="10" y="14" width="100" height="96" fill="#ffe27a" stroke="#222" stroke-width="2"/><text x="60" y="52" font-size="22" text-anchor="middle" fill="#222">ОГЭ</text><text x="60" y="78" font-size="18" text-anchor="middle" fill="#b30062">2027</text>';
const entry=(id,n,t,alt,parts)=>({id,n,t,alt,listy:listy(...parts.map(x=>()=>x))});
export const NABORY={ogeang:nabor('oge-po-angliyskomu',[
 entry('varianty','ОГЭ по английскому: 4 варианта','4 варианта с заданиями','полные условия и место для ответов',vparts),
 entry('otvety','ОГЭ по английскому: ответы','Тексты помощнику и ответы','скрипты, ключи и критерии',aparts),
 entry('balli','ОГЭ по английскому: мои баллы','Бланк «Мои баллы»','баллы устной и письменной частей',bp),
 entry('pamyatka','ОГЭ по английскому: памятка','Памятка по номерам','правила и объём ответов',memo),
 entry('plan','ОГЭ по английскому: план','План на 8 недель','темы и отметки по неделям',plan)
],[0,1,2,'#b30062'],['ОГЭ 2027','английский',icon])};
