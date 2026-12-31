import {T,levo,liniya,pole,listy,OTV,zagolovok,tablica} from './chasti-lista.mjs';
import {nabor} from './shkola-listy.mjs';
import {abzacD,svgNaList,stranicy,prostorno,shapkaVarianta,podval} from './vpr-potok.mjs';
import {gotovyyVariant,NOM_TIP,POINTS,bally,MAPS,ART,CULT,WORLD,CONTEXTS,sharedKey,mapSvg,artSvg,diagramSvg,chislo} from '../../site/js/engine/ogeist.js';
const X=14,W=180,S=4.8,row=(s,size=S,bold=false,color='#222')=>({s:String(s),size,bold,color});
const fig=(svg,w)=>({svg,w});
// ширина столбцов таблицы № 7 по их числу
const SHIRINY={2:[92,80],3:[72,54,54],4:[45,45,45,45]};
function tablicaNaListe(rows,y){
 const cols=SHIRINY[rows[0].length],w=cols.reduce((a,b)=>a+b),out=[];let top=y;
 rows.forEach((rr,i)=>{let x=X,bottom=top;const cells=[];rr.forEach((v,j)=>{const a=abzacD(chislo(v).replace(/\u00a0/g,' '),x+2,top+5.6,cols[j]-4,S,{zhirno:i===0,shag:6.2});cells.push(...a.chasti);x+=cols[j];bottom=Math.max(bottom,a.niz-2.6);});out.push(pole(X,top,w,bottom-top,i===0?'#eee':'none',.25),...cells);let xx=X;for(const q of cols.slice(0,-1)){xx+=q;out.push(liniya(xx,top,xx,bottom,.25,'#555'));}top=bottom;});
 return {chasti:out,niz:top};
}
// answer: null – без места, 0 – строка «Ответ», n – линейки для развёрнутого ответа
function block(rows,{answer=null}={}){
 return y=>{let q=y+3;const chasti=[];
  for(const item of rows){
   if(item.gap){q+=item.gap;continue;}
   if(item.table){const r=tablicaNaListe(item.table,q-2);chasti.push(...r.chasti);q=r.niz+7;continue;}
   if(item.svg){const r=svgNaList(item.svg,(210-item.w)/2,q-2,item.w);chasti.push(...r.chasti);q=r.niz+5;continue;}
   const r=abzacD(item.s.trim(),X,q,W,item.size,{zhirno:item.bold,c:item.color,shag:item.size*1.38});chasti.push(...r.chasti);q=r.niz+.8;
  }
  if(answer===0){chasti.push(levo('Ответ:',X,q+5,S),liniya(X+17,q+5.8,150,q+5.8,.25,'#555'));q+=9;}
  else if(answer)for(let i=0;i<answer;i++){q+=i?8:4;chasti.push(liniya(X,q,196,q,.2,'#888'));}
  return {chasti,niz:q};
 };
}
// под общей картой, перечнем или текстом задания стоят на том же листе
const vmeste=L=>y=>{const chasti=[];let q=y;L.forEach((b,i)=>{const r=b(q+(i?4:0));chasti.push(...r.chasti);q=r.niz;});return {chasti,niz:q};};
const GRUPPY=[[8,9,10],[13,14],[15,16,17],[18,19,20]];
const primety=k=>row('Рисунок схематичный. Приметы: '+ART[k].note+'.',4.4);
function shared(t){
 if(t.mapId){const m=MAPS[t.mapId];return [row('Схема к заданиям 8–10. '+m.title,5,true),fig(mapSvg(m),160)];}
 if(t.cultureId)return [row('Памятники культуры к заданиям 13–14',5,true),...CULT[t.cultureId].flatMap((r,i)=>r.image?[row((i+1)+') памятник на рисунке:'),fig(artSvg(r.image),80),primety(r.image)]:[row((i+1)+') '+r.name)])];
 if(t.worldId)return [row('Перечень событий (процессов) к заданиям 15–17',5,true),...WORLD[t.worldId].map((s,i)=>row((i+1)+') '+s))];
 if(t.contextId)return [row('Текст к заданиям 18–20 (составлен для тренировки)',5,true),row(CONTEXTS[t.contextId].text)];
 return [];
}
function zad(t,strok,first){
 const rows=[...(first?[...shared(t),{gap:3}]:[]),row('№ '+t.n+'. '+NOM_TIP[t.n]+' ('+t.maxPoints+' '+bally(t.maxPoints)+')',5,true)];
 t.prompt.split('\n').forEach(s=>rows.push(row(s)));
 if(t.table){rows.push(row(t.tableTitle+' (данные округлены)',S,true));rows.push({table:t.table});}
 if(t.diagram)rows.push(fig(diagramSvg(t.diagram),155));
 if(t.imageId)rows.push(fig(artSvg(t.imageId),100),primety(t.imageId));
 if(t.labels){
  rows.push(row(t.table?'Начала суждений:':'События:',S,true));
  t.options.forEach((s,i)=>rows.push(row('АБВ'[i]+') '+s)));
  rows.push(row(t.table?'Завершения суждений:':'Годы:',S,true));
  if(t.table)t.labels.forEach((s,i)=>rows.push(row((i+1)+') '+s)));else rows.push(row(t.labels.map((s,i)=>(i+1)+') '+s).join(';  ')));
 }else if(t.options&&!t.cultureId)t.options.forEach((s,i)=>rows.push(row((i+1)+') '+s)));
 return block(rows,{answer:t.part===1?0:Math.max(3,strok+(t.n===21?1:t.n<20?-1:0))});
}
const krupnee=c=>c.t!==undefined&&c.size<4.2?{...c,size:4.2}:c;
const nomera=(name,i)=>(page,j,a)=>[...page.map(krupnee),podval(name+' '+(i+1)+' · лист '+(j+1)+' из '+a.length)];
export function variantParts(i,strok){
 const seen=new Set();
 const po=gotovyyVariant(i).tasks.map(t=>{const key=sharedKey(t),first=!!key&&!seen.has(key);if(key)seen.add(key);return zad(t,strok,first);});
 const blocks=[];for(let n=1;n<=23;n++){const g=GRUPPY.find(x=>x[0]===n);blocks.push(g?vmeste(g.map(k=>po[k-1])):po[n-1]);if(g)n+=g.length-1;}
 return stranicy(shapkaVarianta('ОГЭ · История · Вариант '+(i+1),'180 минут · 23 задания · 35 баллов. Составлено для тренировки по демоверсии 2027 года.'),blocks,{niz:278,mezh:4,bolshe:20}).map(nomera('Вариант',i));
}
const PO_STROKAM=[1,2,4,5,6,7,13];
// шапка без строки «Имя» – для ответов и памятки
const shapkaBez=(nazv,pod)=>(n,vsego)=>({chasti:zagolovok(n>1?nazv+' · лист '+n:nazv,n===1?pod:'Продолжение'),verh:36});
export function answers(i){
 const all=gotovyyVariant(i).tasks,cr=t=>row(t.criteria.join(' '));
 const blocks=[block([row('Как считать баллы за № 1–17',5,true),row('№ 1 и 7: 2 балла за верный ответ, 1 балл – если неверна одна цифра. Лишние цифры – 0 баллов. № 4 и 13: порядок цифр любой; 1 балл – если одна цифра неверна, лишняя или пропущена. Остальные номера: 1 балл за верный ответ.')])];
 for(const t of all.slice(0,17))blocks.push(block([row('№ '+t.n+'. Ответ: '+t.displayAnswer+(t.kind==='pairs'?' или '+t.aliases[0]:'')+' ('+t.maxPoints+' '+bally(t.maxPoints)+')',S,true,OTV),...(PO_STROKAM.includes(t.n)?t.steps:[(t.kind==='word'&&t.steps.length>1?t.steps.slice(0,-1):t.steps).join(' ')]).map(s=>row(s))]));
 for(const t of all.slice(17)){
  blocks.push(block([row('№ '+t.n+'. Образец ответа ('+t.maxPoints+' '+bally(t.maxPoints)+')',S,true,OTV),...t.answer.split('\n').map(s=>row(s))]));
  if(t.n===18)blocks.push(block([row('Критерии № 18, 19 и 20 (одинаковые)',S,true),cr(t)]));
  if(t.n>20)blocks.push(block([row('Критерии № '+t.n,S,true),cr(t)]));
 }
 return stranicy(shapkaBez('Ответы · Вариант '+(i+1),'Максимум 35 первичных баллов. Развёрнутые ответы сверяйте по смыслу.'),blocks,{niz:278,mezh:4,bolshe:16}).map(nomera('Ответы к варианту',i));
}
const vparts=[0,1,2,3].flatMap(i=>prostorno(n=>variantParts(i,n),7,3));
const aparts=[0,1,2,3].flatMap(answers);
export function blank(){
 const out=zagolovok('Мои баллы по номерам','Запишите первичные баллы четырёх вариантов.');
 const rows=[['№','Макс.','В 1','В 2','В 3','В 4'],...Array.from({length:23},(_,i)=>[String(i+1),String(POINTS[i+1]),'','','','']),['Всего','35','','','','']];
 const tb=tablica(12,33,[23,23,35,35,35,35],9.1,rows,{size:4.8,shs:4.4,shapka:9});out.push(...tb.chasti);
 out.push(levo('Цель на следующий вариант: ______________________',14,273,4.8));return [...out.map(krupnee),podval('Бланк · ОГЭ по истории')];
}
const rules=[
 ['Из чего состоит работа 2027 года','23 задания, 35 баллов, 180 минут. № 1–17 – краткий ответ (21 балл), № 18–23 – развёрнутый (14 баллов). История России – с древнейших времён до 1914 г., есть и всеобщая история.'],
 ['№ 1, 2, 3 и 5: даты и термины','В № 2 записывайте цифры от раннего события к позднему. В № 3 нужен термин, в № 5 – номер одного лишнего термина.'],
 ['№ 6 и 7: тезисы и таблица','В № 6 порядок такой: тезис, его факт, другой тезис, его факт. В № 7 прочитайте заголовки столбцов, затем сравнивайте числа.'],
 ['№ 8–14: схема, памятники, логическая схема','Начните с легенды и подписанного объекта. Век и имя государя пишите словами: восемнадцатый, Иван Третий. Памятник определяйте по приметам: шатёр, шпиль, число глав, колоннада.'],
 ['№ 15–17: всеобщая история','Сначала определите страну и век, потом выбирайте событие из списка. Каждый раз записывайте один номер.'],
 ['№ 18–20: исторический текст','В № 18 назовите то, о чём спрашивают: год, правителя, событие. В № 19 ответ есть в тексте. В № 20 нужны ваши знания: повторять текст нельзя.'],
 ['№ 21–23: ошибки, сравнение, ситуация','В № 21 выпишите ошибочное положение и рядом – верное. В № 22 сравнивайте по одному признаку. В № 23 ответьте на все три вопроса.'],
 ['Отметка','Шкала 2026 года рассчитана на прежнюю работу в 37 баллов: 0–10 – «2», 11–20 – «3», 21–29 – «4», 30–37 – «5». Шкала на 2027 год пока не опубликована.']
];
const podpis=(name,j,n)=>podval(n>1?name+' · лист '+(j+1)+' из '+n:name+' · ОГЭ по истории');
function memo(){return stranicy(shapkaBez('Памятка к ОГЭ по истории','Что проверить перед тем, как сдать работу.'),rules.map(([a,b])=>block([row(a,5,true),row(b)])),{niz:278,mezh:5,bolshe:18}).map((p,j,a)=>[...p.map(krupnee),podpis('Памятка',j,a.length)]);}
const weeks=['Древняя Русь: князья, крещение, раздробленность. № 1, 2, 3.','Русские земли XIII–XV вв.: Орда, Москва, объединение. № 4, 5, 6.','Россия XVI–XVII вв.: реформы, Смута, первые Романовы. № 8, 9, 10.','Россия XVIII в.: Пётр I, дворцовые перевороты, Екатерина II. № 7, 12.','Россия первой половины XIX в.: реформы, войны, декабристы. № 18, 19, 20.','Россия 1861–1914 гг.: реформы, промышленность, революция. № 21, 22, 23.','Всеобщая история и культура. № 11, 13–17.','Полный вариант за 180 минут, затем разбор ошибок по критериям.'];
function planPaper(){const blocks=weeks.map((s,i)=>y=>{const r=block([row('Неделя '+(i+1),5,true),row(s)])(y);r.chasti.push(pole(14,r.niz,6,6,'none',.35),levo('Выполнено. Повторить:',23,r.niz+5,4.8),liniya(76,r.niz+6,196,r.niz+6,.25,'#888'));return {chasti:r.chasti,niz:r.niz+8};});return stranicy(shapkaVarianta('План подготовки на 8 недель','Отмечайте пройденные темы и записывайте, что повторить.'),blocks,{niz:278,mezh:5,bolshe:18}).map((p,i,a)=>[...p,podpis('План',i,a.length)]);}
const m=memo(),pl=planPaper().map(p=>p.map(c=>c.y===286?c:krupnee(c)));
const icon='<rect x="10" y="14" width="100" height="96" fill="#ffe27a" stroke="#222" stroke-width="2"/><text x="60" y="52" font-size="22" text-anchor="middle" fill="#222">ОГЭ</text><text x="60" y="78" font-size="18" text-anchor="middle" fill="#b30062">2027</text>';
const entry=(id,n,t,alt,parts)=>({id,n,t,alt,listy:listy(...parts.map(x=>()=>x))});
export const ALL_PARTS=[...vparts,...aparts,blank(),...m,...pl];
export const NABORY={ogeist:nabor('oge-po-istorii',[
 entry('varianty','ОГЭ по истории: 4 варианта','4 варианта с заданиями','полные условия, карты и место для ответов',vparts),
 entry('otvety','ОГЭ по истории: ответы','Ответы и баллы','ответы с пояснениями, образцы и критерии',aparts),
 entry('balli','ОГЭ по истории: мои баллы','Бланк «Мои баллы»','таблица четырёх вариантов',[blank()]),
 entry('pamyatka','ОГЭ по истории: памятка','Памятка по номерам','правила и критерии заданий',m),
 entry('plan','ОГЭ по истории: план','План на 8 недель','темы и отметки по неделям',pl)
],[0,1,2,'#b30062'],['ОГЭ 2027','история',icon])};
