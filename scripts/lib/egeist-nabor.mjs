import {shirina} from '../../site/js/engine/shirina.js';
import {T,levo,liniya,pole,listy,OTV,zagolovok,tablica} from './chasti-lista.mjs';
import {nabor} from './shkola-listy.mjs';
import {abzacD,svgNaList,stranicy,prostorno,shapkaVarianta} from './vpr-potok.mjs';
import {gotovyyVariant,NOM_TIP,STOLBCY,POINTS,bally,MAPS,ART,POSTERS,VISUALS,CONTEXTS,sharedKey,mapSvg,artSvg,posterSvg} from '../../site/js/engine/egeist.js';
const nb=s=>String(s).replace(/ (гг?\.|вв?\.)(?=[\s,;:)»]|$)/g,'\u00a0$1');
const X=14,W=182,S=4.8,row=(s,size=S,bold=false,color='#222')=>({s:nb(s),size,bold,color});
const fig=(svg,w)=>({svg,w});
// мельче 4,4 мм на листах ничего нет; номер листа стоит в пределах поля печати
const krupno=page=>page.map(c=>c.t!==undefined&&c.size<4.4?{...c,size:4.4}:c);
const niz=t=>T(t,105,281,4.4,{c:'#777'});
const NIZ=274;
// answer: null – без места, 0 – строка «Ответ», n – линейки для развёрнутого ответа, [[подпись, n], …] – линейки по частям
function block(rows,{answer=null}={}){
 return y=>{let q=y+3;const chasti=[];
  for(const item of rows){
   if(item.gap){q+=item.gap;continue;}
   if(item.table){
    const cols=[44,90,46];let top=q-2;
    for(const [i,rr] of item.table.entries()){let x=X,bottom=top;const cells=[];rr.forEach((v,j)=>{const a=abzacD(v,x+2,top+5.4,cols[j]-4,S,{zhirno:i===0,shag:6.2});cells.push(...a.chasti);x+=cols[j];bottom=Math.max(bottom,a.niz-2.8);});chasti.push(pole(X,top,180,bottom-top,i===0?'#eee':'none',.25),...cells);let xx=X;for(const w of cols.slice(0,-1)){xx+=w;chasti.push(liniya(xx,top,xx,bottom,.25,'#555'));}top=bottom;}
    q=top+7;continue;
   }
   if(item.figs){let bottom=q;for(const [j,id] of item.figs.entries()){const x=X+j*92;chasti.push(levo(String(item.start+j)+')',x,q+2,S));const r=svgNaList(artSvg(id),x+6,q-2,72);const a=abzacD(ART[id].clue,x,r.niz+4,86,4.4,{shag:5.6});chasti.push(...r.chasti,...a.chasti);bottom=Math.max(bottom,a.niz);}q=bottom+1.5;continue;}
   if(item.cols){let bottom=q;for(const [j,rows] of item.cols.entries()){let z=q;for(const [i,s] of rows.entries()){const a=abzacD(nb(s),X+j*(item.w+4),z,item.w,S,{zhirno:item.head&&i===0,shag:6.2});chasti.push(...a.chasti);z=a.niz+.8;}bottom=Math.max(bottom,z);}q=bottom;continue;}
   if(item.svg){const r=svgNaList(item.svg,(210-item.w)/2,q-2,item.w);chasti.push(...r.chasti);q=r.niz+5;continue;}
   const r=abzacD(item.s.trim(),X,q,W,item.size,{zhirno:item.bold,c:item.color,shag:item.size*1.3});chasti.push(...r.chasti);q=r.niz+.8;
  }
  if(answer===0){chasti.push(levo('Ответ:',X,q+4,S),liniya(X+17,q+4.8,150,q+4.8,.25,'#555'));q+=8;}
  else if(Array.isArray(answer))for(const [s,n] of answer)for(let i=0;i<n;i++){q+=8;if(!i)chasti.push(levo(s,X,q-1,S));chasti.push(liniya(i?X:+(X+shirina(s,S)+2).toFixed(1),q,196,q,.2,'#888'));}
  else if(answer)for(let i=0;i<answer;i++){q+=i?8:5;chasti.push(liniya(X,q,196,q,.2,'#888'));}
  return {chasti,niz:q};
 };
}
function shared(t){
 if(t.mapId)return [row('Схема к заданиям 9–12. '+MAPS[t.mapId].title,5,true),fig(mapSvg(MAPS[t.mapId]),160)];
 if(t.contextId)return [row('Текст к заданиям 13–15 (составлен для тренировки)',5,true),row(CONTEXTS[t.contextId].text)];
 if(t.visualId)return [row('Учебный рисунок памятной медали к заданиям 16–17',5,true),fig(posterSvg(VISUALS[t.visualId],true),84)];
 return [];
}
// «Тезис», «Аргумент 1» стоят на листе у самих линеек
const PODPIS=/^(Тезис|Обоснование \d|Аргумент \d)\.$/;
function zad(t,strok,first){
 const rows=[...(first?[...shared(t),{gap:2}]:[]),row('№ '+t.n+'. '+NOM_TIP[t.n]+' ('+t.maxPoints+' '+bally(t.maxPoints)+')',5,true)];
 t.prompt.split('\n').filter(s=>!PODPIS.test(s)).forEach(s=>rows.push(row(s)));
 if(t.table)rows.push({table:t.table});
 if(t.posterId)rows.push(fig(posterSvg(POSTERS[t.posterId]),100));
 if(t.n===17){const v=VISUALS[t.visualId].icons;rows.push({figs:v.slice(0,2),start:1},{figs:v.slice(2),start:3});}
 if(t.labels){
  const [a,b]=STOLBCY[t.n];
  const ll=t.labels.map((s,i)=>(i+1)+') '+s);
  if(t.options)rows.push({cols:[[a+':',...t.options.map((s,i)=>'АБВГ'[i]+') '+s)],[b+':',...ll]],w:88,head:true});
  else rows.push(row(b+':',S,true),{cols:[ll.slice(0,5),ll.slice(5)],w:88});
 }else if(t.options)t.options.forEach((s,i)=>rows.push(row((i+1)+') '+s)));
 return block(rows,{answer:t.part===1?0:t.n===17?2:t.n===21?[['Тезис:',Math.max(2,strok-3)],['Обоснование 1:',strok],['Обоснование 2:',strok]]:t.n===22?[['Аргумент 1:',strok],['Аргумент 2:',strok]]:t.n===19?strok+2:strok});
}
const list=(name,i)=>(page,j,a)=>[...krupno(page),niz(name+' '+(i+1)+' · лист '+(j+1)+' из '+a.length)];
// если лист кончается линейками для ответа, свободный низ тоже занимаем линейками
const dopolnit=page=>{const c=page.at(-1),y=c?.stroke==='#888'?Number(/^M14 ([\d.]+)L196/.exec(c.d)?.[1]):NaN;return y?[...page,...Array.from({length:Math.max(0,Math.min(7,Math.floor((NIZ-y)/8)))},(_,i)=>liniya(X,+(y+8*(i+1)).toFixed(2),196,+(y+8*(i+1)).toFixed(2),.2,'#888'))]:page;};
export function variantParts(i,strok){
 const seen=new Set();
 const blocks=gotovyyVariant(i).tasks.map(t=>{const key=sharedKey(t),first=!!key&&!seen.has(key);if(key)seen.add(key);return zad(t,strok,first);});
 return stranicy(shapkaVarianta('ЕГЭ · История · Вариант '+(i+1),'210 минут · 22 задания · 43 балла. Составлено для тренировки по демоверсии 2027 года.'),blocks,{niz:NIZ,mezh:4,bolshe:20}).map(dopolnit).map(list('Вариант',i));
}
function answers(i){
 const all=gotovyyVariant(i).tasks,ch1=all.slice(0,12);
 const blocks=[block([row('Часть 1. Краткие ответы',5.2,true),...ch1.map(t=>row('№ '+t.n+': '+t.displayAnswer+' ('+t.maxPoints+' '+bally(t.maxPoints)+')',S,true,OTV))]),
  block([row('Часть 1. Как считать баллы',5.2,true),row('№ 1, 3, 5, 7: 2 балла за верный ответ, 1 балл, если неверна одна цифра. № 4: 3 балла за верный ответ, 2 – если неверна одна цифра, 1 – если две или три. № 6 и 12: 1 балл из 2, если одна цифра неверна, лишняя или пропущена. № 2, 8–11: 1 балл только за точный ответ.')])];
 for(const t of ch1)blocks.push(block([row('№ '+t.n+'. '+NOM_TIP[t.n]+'. Почему так',5,true),...t.steps.map(s=>row(s,S,false,OTV))]));
 for(const t of all.slice(12))blocks.push(block([row('№ '+t.n+'. Образец ответа ('+t.maxPoints+' '+bally(t.maxPoints)+')',5,true),...t.answer.split('\n').map(s=>row(s,S,false,OTV)),row('Критерии:',S,true),...t.criteria.map(s=>row(s))]));
 return stranicy(shapkaVarianta('Ответы · Вариант '+(i+1),'Всего 43 первичных балла. Сравните свой ответ с образцом и критериями.'),blocks,{niz:NIZ,mezh:4,bolshe:20}).map(list('Ответы к варианту',i));
}
const vparts=[0,1,2,3].flatMap(i=>prostorno(n=>variantParts(i,n),6,3));
const aparts=[0,1,2,3].flatMap(answers);
export function blank(){
 const out=zagolovok('Мои баллы по номерам','Запишите первичные баллы за четыре варианта.');
 const rows=[['№','Макс.','В 1','В 2','В 3','В 4'],...Array.from({length:22},(_,i)=>[String(i+1),String(POINTS[i+1]),'','','','']),['Всего','43','','','','']];
 out.push(...tablica(12,33,[23,23,35,35,35,35],9.2,rows,{size:4.8,shs:4.6,shapka:9}).chasti);
 out.push(levo('Цель на следующий вариант: ______________________',14,268,4.8));return [...krupno(out),niz('Бланк · ЕГЭ по истории')];
}
const rules=[
 ['Работа в 2027 году','22 задания, 210 минут, до 43 первичных баллов. № 1–12 дают 20 баллов, № 13–22 – 23 балла.'],
 ['№ 1–5 и 7: соответствия, порядок, таблица','Пишите цифры подряд, в порядке букв. В № 1, 3, 5, 7 одна ошибка стоит одного балла. В № 4 за верный ответ дают 3 балла, за одну ошибку – 2, за две или три – 1.'],
 ['№ 6 и 12: верные суждения','Проверяйте каждое суждение отдельно: и по тексту или схеме, и по знаниям. Порядок цифр не важен. Одна ошибка – 1 балл из 2.'],
 ['№ 8–11: слова, а не цифры','Год записывайте словами: «сорок пятом». Название города нужно такое, какое было во время событий: Ревель, а не Таллин.'],
 ['№ 13–15: текст','В № 13 помогают знания, в № 14 ответ есть в самом тексте. В № 15 спрашивают о всеобщей истории.'],
 ['№ 16–17: медаль','Год юбилея – это год события плюс число лет. Без верного имени в № 16 и верной цифры в № 17 баллов не будет.'],
 ['№ 18–20','В № 18 один ответ берут из текста, остальные – из знаний. В № 19 называйте конкретную причину и конкретное последствие. В № 20 вспомните смысл понятия.'],
 ['№ 21–22','В № 21 нужны тезис и два обоснования с фактами об обоих сравниваемых объектах. В № 22 – два аргумента с разными фактами. Проверяют только первый тезис и первые два аргумента.']
];
const memo=()=>stranicy(shapkaVarianta('Памятка к ЕГЭ по истории','Прочитайте перед пробным экзаменом.'),rules.map(([a,b])=>block([row(a,5.1,true),row(b)])),{niz:NIZ,mezh:5,bolshe:14}).map((p,j,a)=>[...krupno(p),niz('Памятка · лист '+(j+1)+' из '+a.length)]);
const weeks=[
 'Древняя Русь и русские земли в XII–XIII вв. Номера 1 и 2.',
 'Объединение земель, Иван IV, Смута, первые Романовы. Номера 3–5.',
 'Пётр I, дворцовые перевороты, Екатерина II. Номера 6 и 7.',
 'XIX век: войны, реформы, культура. Номера 13–15.',
 'Начало XX в., революции, СССР в 1920–1930-е гг. Номера 19 и 20.',
 'Великая Отечественная война. Номера 8 и 18, все схемы (9–12).',
 'СССР после войны, Россия с 1991 г. Номера 16, 17, 21, 22.',
 'Полный вариант за 210 минут. Подсчитайте баллы и повторите ошибки.'
];
function planPaper(){
 const blocks=weeks.map((s,i)=>y=>{const r=block([row('Неделя '+(i+1),5,true),row(s)])(y);r.chasti.push(pole(X,r.niz-1,6,6,'none',.35),levo('Сделано',X+9,r.niz+3.8,4.6),liniya(X+30,r.niz+4.8,196,r.niz+4.8,.25,'#888'));return {chasti:r.chasti,niz:r.niz+6};});
 return stranicy(shapkaVarianta('План подготовки на 8 недель','Отмечайте сделанное, на линии пишите, что повторить.'),blocks,{niz:NIZ,mezh:3,bolshe:12}).map((p,i,a)=>[...krupno(p),niz('План · лист '+(i+1)+' из '+a.length)]);
}
const m=memo(),pl=planPaper();
const icon='<rect x="10" y="14" width="100" height="96" fill="#ffe27a" stroke="#222" stroke-width="2"/><text x="60" y="52" font-size="22" text-anchor="middle" fill="#222">ЕГЭ</text><text x="60" y="78" font-size="18" text-anchor="middle" fill="#b30062">2027</text>';
const entry=(id,n,t,alt,parts)=>({id,n,t,alt,listy:listy(...parts.map(x=>()=>x))});
export const ALL_PARTS=[...vparts,...aparts,blank(),...m,...pl];
export const NABORY={egeist:nabor('ege-po-istorii',[
 entry('varianty','ЕГЭ по истории: 4 варианта','4 варианта с заданиями','задания, схемы и место для ответов',vparts),
 entry('otvety','ЕГЭ по истории: ответы','Ответы и баллы','ответы с пояснениями и критерии',aparts),
 entry('balli','ЕГЭ по истории: мои баллы','Бланк «Мои баллы»','таблица для четырёх вариантов',[blank()]),
 entry('pamyatka','ЕГЭ по истории: памятка','Памятка по номерам','как отвечать и за что дают баллы',m),
 entry('plan','ЕГЭ по истории: план','План на 8 недель','темы и номера по неделям',pl)
],[0,1,2,'#b30062'],['ЕГЭ 2027','история',icon])};
