import {T,levo,liniya,pole,listy,OTV,zagolovok,tablica} from './chasti-lista.mjs';
import {nabor} from './shkola-listy.mjs';
import {shirina} from '../../site/js/engine/shirina.js';
import {abzacD,svgNaList,stranicy,shapkaVarianta,mestoOtveta} from './vpr-potok.mjs';
import {gotovyyVariant,NOM_TIP,POINTS,svgZadaniya,letter,bally,planPodgotovki,listPlana} from '../../site/js/engine/egeobs.js';
const X=14,W=182,S=4.5;
const krupno=list=>list.map(o=>o.t!==undefined&&o.size<4.4?{...o,size:4.4}:o);
const niz=t=>T(t,105,281,4.4,{c:'#555'});
const row=(s,size=S,bold=false,color='#222')=>[s,size,bold,color];
function block(rows,{answer=0,svg='',svgw=168}={}){
 return y=>{let q=y+3;const chasti=[];
  for(const [s,size,bold,c] of rows){
   const r=abzacD(s.trim(),X,q,W,size,{zhirno:bold,c,shag:size*1.37});chasti.push(...r.chasti);q=r.niz+.7;
  }
  if(svg){const r=svgNaList(svg,(210-svgw)/2,q,svgw);chasti.push(...r.chasti);q=r.niz+4;}
  if(answer>=0&&answer!==null){const m=mestoOtveta(X,q,196,answer);chasti.push(...m.chasti);q=m.niz+2;}
  return {chasti,niz:q};
 };
}
// Короткие варианты ставим в две колонки, чтобы лист не пустовал.
const korotkie=a=>a.every(x=>shirina(x,S,false)<=W/2-6);
function spisok(q,items){
 const chasti=[];
 if(korotkie(items)){
  const half=Math.ceil(items.length/2);
  items.forEach((x,i)=>chasti.push(levo(x,X+(i<half?0:W/2+4),q+(i%half)*S*1.37,S)));
  return {chasti,niz:q+half*S*1.37+.7};
 }
 for(const x of items){const r=abzacD(x,X,q,W,S,{shag:S*1.37});chasti.push(...r.chasti);q=r.niz+.7;}
 return {chasti,niz:q};
}
/** Задание: условие целиком, затем n строк для ответа (у части 1 – одно поле «Ответ»). */
function zad(t){
 return (y,n=0)=>{
  let q=y+3;const chasti=[];
  const text=(x,size=S,bold=false)=>{const r=abzacD(x.trim(),X,q,W,size,{zhirno:bold,shag:size*1.37});chasti.push(...r.chasti);q=r.niz+.7;};
  const add=r=>{chasti.push(...r.chasti);q=r.niz;};
  text('№ '+t.n+'. '+NOM_TIP[t.n]+' ('+t.maxPoints+' б.)',5,true);
  if(t.n===17){text('Текст к заданиям 17–20',5,true);t.context.split('\n').forEach(x=>text(x));}
  t.prompt.split('\n').forEach(x=>text(x));
  if(t.labels){
   add(spisok(q,t.options.map((x,i)=>letter(i)+') '+x)));
   text(t.labels.map((x,i)=>(i+1)+') '+x).join('     '),S,true);
  }else if(t.options)add(spisok(q,t.options.map((x,i)=>(i+1)+') '+x)));
  const svg=svgZadaniya(t);
  if(svg){const svgw=t.svgType==='market'?126:168;const r=svgNaList(svg,(210-svgw)/2,q,svgw);chasti.push(...r.chasti);q=r.niz+2;}
  if(t.part===1){chasti.push(levo('Ответ:',X,q+3,S),liniya(X+16,q+3.8,X+70,q+3.8,.25,'#555'));q+=5;}
  else{for(let i=0;i<n;i++){q+=8;chasti.push(liniya(X,q,196,q,.2,'#999'));}q+=2;}
  return {chasti,niz:q};
 };
}
const minStrok=t=>t.part===1?0:t.n===24||t.n===25?10:t.n>=19?5:4;
export function variantParts(i){
 const all=gotovyyVariant(i).tasks,sh=shapkaVarianta('ЕГЭ · Обществознание · Вариант '+(i+1),'210 минут · 25 заданий · 58 баллов');
 const NIZ=276,GAP=4,bl=all.map(zad),h=all.map((t,k)=>bl[k](0,minStrok(t)).niz);
 const verh=a=>a===0?sh(1,2).verh:sh(2,2).verh;
 // сначала – наименьшее число листов, потом – самые ровные остатки
 const best=Array(all.length+1).fill(null);best[all.length]={n:0,c:0};
 for(let a=all.length-1;a>=0;a--){
  let sum=-GAP;
  for(let b=a;b<all.length;b++){
   sum+=h[b]+GAP;const free=NIZ-verh(a)-sum;if(free<0)break;
   const rest=best[b+1];if(!rest)continue;
   const open=all.slice(a,b+1).some(t=>t.part===2),waste=open?free*.15:free;
   const v={n:rest.n+1,c:rest.c+waste*waste,end:b+1,free};
   if(!best[a]||v.n<best[a].n||v.n===best[a].n&&v.c<best[a].c)best[a]=v;
  }
  if(!best[a])throw Error('задание не помещается на лист: '+all[a].id);
 }
 const pages=[];
 for(let a=0;a<all.length;a=best[a].end){
  const {end,free}=best[a],idx=Array.from({length:end-a},(_,k)=>a+k),open=idx.filter(k=>all[k].part===2);
  const add=Object.fromEntries(open.map(k=>[k,0]));let ost=free;
  // свободное место части 2 отдаём под строки ответа
  for(let j=0;open.length&&ost>=8;j++,ost-=8)add[open[j%open.length]]++;
  const mezh=GAP+Math.min(open.length?3:22,ost/Math.max(1,idx.length-1));
  const num=pages.length+1,head=sh(num,2),page=[...head.chasti];let q=head.verh;
  for(const k of idx){const r=bl[k](q,minStrok(all[k])+(add[k]||0));page.push(...r.chasti);q=r.niz+mezh;}
  pages.push(page);
 }
 return pages.map((page,j,a)=>[...krupno(page),niz('Вариант '+(i+1)+' · лист '+(j+1)+' из '+a.length)]);
}
function answers(i){
 const all=gotovyyVariant(i).tasks;
 // краткие ответы – двумя колонками, чтобы ключ не расползался по листам
 const short=y=>{
  const chasti=[],head=block([row('Часть 1. Краткие ответы',5.4,true)],{answer:null})(y);chasti.push(...head.chasti);
  all.slice(0,16).forEach((t,k)=>chasti.push(levo('№ '+t.n+': '+t.answer+' ('+t.maxPoints+' '+bally(t.maxPoints)+')',k<8?X:X+92,head.niz+2+(k%8)*6.6,4.7,{zhirno:true,c:OTV})));
  return {chasti,niz:head.niz+2+8*6.6};
 };
 const blocks=[short,block([row('Оценивание части 1',5.2,true),row('№ 1, 3, 9, 12: 1 балл за точный ответ. № 6, 13, 15: 1 из 2 баллов за одну неверную позицию без лишних символов. В остальных заданиях на 2 балла допустима одна неверная или лишняя цифра либо одна пропущенная цифра. Порядок важен в соответствиях.')],{answer:null})];
 for(const t of all.slice(16)){
  blocks.push(block([row('№ '+t.n+'. Образец ответа ('+t.maxPoints+' '+bally(t.maxPoints)+')',5,true),...t.answer.split('\n').map(s=>row(s,S,false,OTV)),row('Критерии:',4.7,true),...t.criteria.map(s=>row(s))],{answer:null}));
 }
 return stranicy(shapkaVarianta('Ответы · Вариант '+(i+1),'Максимум 58 первичных баллов. Сравните ответ и критерии.'),blocks,{niz:276,mezh:4,bolshe:24}).map((p,j,a)=>[...krupno(p),niz('Ключ '+(i+1)+' · лист '+(j+1)+' из '+a.length)]);
}
const vparts=[0,1,2,3].flatMap(i=>variantParts(i));
const aparts=[0,1,2,3].flatMap(answers);
export function blank(){
 const out=zagolovok('Мои баллы по номерам','Запишите первичные баллы четырёх вариантов.');
 const rows=[['№','Макс.','В 1','В 2','В 3','В 4'],...Array.from({length:25},(_,i)=>[String(i+1),String(POINTS[i+1]),'','','','']),['Всего','58','','','','']];
 const tb=tablica(12,33,[23,23,35,35,35,35],8.4,rows,{size:4.5,shs:4.4,shapka:9});out.push(...tb.chasti);
 out.push(levo('Цель на следующий вариант: ______________________',14,270,4.6));return [...krupno(out),niz('Бланк · ЕГЭ по обществознанию')];
}
const rules=[
 ['Часть 1: ответы цифрами','№ 1: два исключения. В № 3, 6, 13, 15 запишите цифры в порядке букв. В выборе нескольких цифр порядок не важен.'],
 ['Диаграммы и графики','Сравнивайте доли по подписи группы. Изменение неценового фактора сдвигает кривую. В № 21 сначала найдите новое равновесие, затем объясните причину.'],
 ['№ 17–20: работа с текстом','Отвечайте на каждый вопрос № 17 по тексту. В № 18 назовите признаки и объясните связь. В № 19 приведите три развёрнутых примера, в № 20 – три различных суждения.'],
 ['№ 22–23: ситуация и Конституция','Разделите ситуацию на вопросы. Для № 23 найдите конкретное положение Конституции и изложите его смысл распространённым предложением.'],
 ['№ 24–25: план и обоснование','Не менее трёх содержательных пунктов плана с тремя подпунктами. В № 25 отдельно запишите обоснование, три названия и три соотнесённых развёрнутых примера.'],
 ['Баллы','Первая часть – 28, вторая – 30. Всего 58. 210 минут. Самостоятельно оцените развёрнутые ответы по критериям.']
];
function memo(){
 const blocks=rules.map(([a,b])=>block([row(a,5.1,true),row(b)],{answer:null}));
 return stranicy(shapkaVarianta('Памятка к ЕГЭ по обществознанию','Проверьте себя перед пробным экзаменом.'),blocks,{niz:275,mezh:6,bolshe:22}).map((p,j,a)=>[...krupno(p),niz('Памятка · лист '+(j+1)+' из '+a.length)]);
}
const weeks=[
 'Человек и общество: познание, деятельность, культура (№ 1–4).',
 'Экономика: рынок, издержки, деньги, безработица (№ 5–7).',
 'Социальные отношения: группы, мобильность, нормы, диаграммы (№ 8–9).',
 'Политика: власть, государство, выборы и гражданское общество (№ 10–11).',
 'Конституция и право: полномочия органов, права и обязанности (№ 12–16, 23).',
 'Текст, теория и примеры: № 17–20.',
 'Графики, ситуации и сложный план: № 21–22, 24–25.',
 'Полный вариант за 210 минут. Проверьте баллы и повторите ошибки.'
];
function planPaper(){
 const blocks=weeks.map((s,i)=>y=>{const r=block([row('Неделя '+(i+1),5,true),row(s)],{answer:null})(y);r.chasti.push(pole(42,y-1.5,6,6,'none',.35),levo('Выполнено',51,y+3,4.5),liniya(14,r.niz+7,196,r.niz+7,.25,'#888'));return {chasti:r.chasti,niz:r.niz+8};});
 return stranicy(shapkaVarianta('План подготовки на 8 недель','Отмечайте выполненные темы и записывайте трудности.'),blocks,{niz:275,mezh:4,bolshe:14}).map((p,i,a)=>[...krupno(p),niz('План · лист '+(i+1)+' из '+a.length)]);
}
const m=memo(),pl=planPaper();
const icon='<rect x="10" y="14" width="100" height="96" fill="#ffe27a" stroke="#222" stroke-width="2"/><text x="60" y="52" font-size="22" text-anchor="middle" fill="#222">ЕГЭ</text><text x="60" y="78" font-size="18" text-anchor="middle" fill="#b30062">2027</text>';
const entry=(id,n,t,alt,parts)=>({id,n,t,alt,listy:listy(...parts.map(x=>()=>x))});
export const ALL_PARTS=[...vparts,...aparts,blank(),...m,...pl];
export const NABORY={egeobs:nabor('ege-po-obshchestvoznaniyu',[
 entry('varianty','ЕГЭ по обществознанию: 4 варианта','4 варианта с заданиями','полные условия и место для ответов',vparts),
 entry('otvety','ЕГЭ по обществознанию: ответы','Ответы и баллы','ключи, образцы и критерии',aparts),
 entry('balli','ЕГЭ по обществознанию: мои баллы','Бланк «Мои баллы»','таблица четырёх вариантов',[blank()]),
 entry('pamyatka','ЕГЭ по обществознанию: памятка','Памятка по номерам','правила и критерии заданий',m),
 entry('plan','ЕГЭ по обществознанию: план','План на 8 недель','темы и отметки по неделям',pl)
],[0,1,2,'#b30062'],['ЕГЭ 2027','обществознание',icon])};
