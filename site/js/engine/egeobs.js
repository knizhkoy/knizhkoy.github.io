import {CH1A} from './egeobs-ch1a.js';
import {CH1B} from './egeobs-ch1b.js';
import {CH2A} from './egeobs-ch2a.js';
import {CH2B} from './egeobs-ch2b.js';
import {shirina} from './shirina.js';
export const BANK={...CH1A,...CH1B,...CH2A,...CH2B};
export const TASKS=Object.values(BANK).flat();
export const MINUTY=210, MAKS=58, CH1MAX=28;
export const POINTS=[0,1,2,1,2,2,2,2,2,1,2,2,1,2,2,2,2,2,2,3,3,3,4,3,4,6];
export const NOM_TIP=['','Два исключения','Человек и общество','Соответствие понятий','Человек и общество: ситуация','Экономика','Экономика: соответствие','Экономика: ситуация','Социальные отношения','Диаграмма опроса','Политика','Политика: ситуация','Конституционные права и обязанности','Полномочия и ведение','Право','Право: соответствие','Право: ситуация','Информация из текста','Понятие и объяснение','Три примера','Три суждения','Спрос и предложение','Задача-ситуация','Конституция РФ','Сложный план','Обоснование и примеры'];
export const SOURCES={
 fipi:'https://fipi.ru/ege/demoversii-specifikacii-kodifikatory',
 document:'https://doc.fipi.ru/ege/demoversii-specifikacii-kodifikatory/2027/ob_11_2027.zip',
 changes:'https://doc.fipi.ru/ege/demoversii-specifikacii-kodifikatory/2027/Izmeneniya_KIM_EGE_2027.pdf',
 scale:'https://obrnadzor.gov.ru/wp-content/uploads/2026/04/tabliczy-sootvetstviya-pervichnyh-i-testovyh-ballov-ege.pdf',
 minimum:'https://publication.pravo.gov.ru/document/0001202612160036',
 constitution:'https://www.minjust.gov.ru/ru/documents/8011/',
 gc:'https://11.rosguard.gov.ru/uploads/2025/07/5_grazhdanskijj_kodeks_rossijjskojj_federacii_chast_pervaya.pdf',
 tc:'https://mchs.gov.ru/uploads/document/2026-01-14/506f16e41342be54537ba16886ab2084.pdf',
 date:'31.12.2026'
};
export const SCALE=[...Array.from({length:22},(_,i)=>2*i),44,45,47,48,49,51,52,53,55,56,57,59,60,62,63,64,66,67,68,70,71,72,73,75,77,79,81,83,85,86,88,90,92,94,96,98,100];
export function testovyj(v){const s=String(v).trim();if(!/^\d+$/.test(s))return null;const n=Number(s);return n>=0&&n<=MAKS?SCALE[n]:null;}
export const normOtvet=raw=>String(raw??'').toLowerCase().replace(/ё/g,'е').replace(/[\s.,;]+/g,'');
export function proverit(t,raw){
 if(t.part!==1)return null;
 const a=normOtvet(raw),b=t.answer;
 if(!a||!/^\d+$/.test(a))return 0;
 const max=t.kind==='match'?t.labels.length:t.options.length;
 if([...a].some(c=>Number(c)<1||Number(c)>max))return 0;
 if(t.kind==='match'){
  if(a.length!==b.length)return 0;
  if(a===b)return t.maxPoints;
  const d=[...a].filter((c,i)=>c!==b[i]).length;
  return t.maxPoints===2&&d===1?1:0;
 }
 if(new Set(a).size!==a.length)return 0;
 const A=new Set(a),B=new Set(b),extra=[...A].filter(c=>!B.has(c)).length,missing=[...B].filter(c=>!A.has(c)).length;
 if(!extra&&!missing)return t.maxPoints;
 return t.maxPoints===2&&((extra===1&&missing<=1)||(extra===0&&missing===1))?1:0;
}
export const manual=(t,v)=>t.part===2&&String(v).trim()!==''&&Number.isInteger(Number(v))&&Number(v)>=0&&Number(v)<=t.maxPoints?Number(v):null;
export function gotovyyVariant(i=0){const n=Number(i);if(!Number.isInteger(n)||n<0||n>7)throw Error('Номер варианта от 1 до 8');return {id:n+1,tasks:Array.from({length:25},(_,j)=>BANK[j+1][n])};}
function rnd(seed){let s=Number(seed)>>>0;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
export function sobratVariant(seed){
 const r=seed===undefined?Math.random:rnd(seed),pick=n=>Math.floor(r()*n);
 const text=pick(8),plan=pick(8);
 return {id:null,tasks:Array.from({length:25},(_,j)=>{
  const n=j+1;return BANK[n][n>=17&&n<=20?text:n>=24?plan:pick(BANK[n].length)];
 })};
}
export const zadacha=(n,i=0)=>BANK[n]?.[((i%BANK[n].length)+BANK[n].length)%BANK[n].length]||null;
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const letter=i=>'АБВГД'[i];
export const bally=n=>n%100>=11&&n%100<=14?'баллов':n%10===1?'балл':n%10>=2&&n%10<=4?'балла':'баллов';
export function vremya(s){s=Math.max(0,Math.floor(s));return [Math.floor(s/3600),Math.floor(s%3600/60),s%60].map(n=>String(n).padStart(2,'0')).join(':');}
const line=(x1,y1,x2,y2,dash=false)=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="#222" stroke-width="1.5"'+(dash?' stroke-dasharray="5 4"':'')+'/>';
const text=(s,x,y,fs=14,align='start')=>'<text x="'+x+'" y="'+y+'" font-size="'+fs+'" text-anchor="'+align+'" fill="#222">'+esc(s)+'</text>';
const svg=(w,h,body)=>'<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="График, условные данные" xmlns="http://www.w3.org/2000/svg">'+body+'</svg>';
export function svgZadaniya(t){
 if(t.svgType==='bars'){
  const {names,values}=t.data;let s=text('Условные данные, %',240,18,15,'middle');
  s+='<rect x="152" y="27" width="14" height="10" fill="#444"/>'+text('группа 1',170,37,14)+'<rect x="280" y="27" width="14" height="10" fill="#bbb"/>'+text('группа 2',298,37,14);
  const X=v=>152+v*2.88;
  for(let k=0;k<=100;k+=20){s+='<line x1="'+X(k)+'" y1="50" x2="'+X(k)+'" y2="244" stroke="#ccc" stroke-width="1"/>'+text(String(k),X(k),260,14,'middle');}
  names.forEach((n,i)=>{
   const y=55+i*47;s+=text(n,144,y+17,14,'end');
   values.forEach((r,g)=>{const v=r[i],Y=y+g*18;s+='<rect x="152" y="'+Y+'" width="'+(v*2.88)+'" height="13" fill="'+(g?'#bbb':'#444')+'"/>'+text(String(v),X(v)+4,Y+11,13);});
  });
  return svg(475,269,s);
 }
 if(t.svgType==='market'){
  const {curve,shift}=t.data;let s=line(28,158,335,158)+line(28,158,28,12)+text('Q',340,164,15)+text('P',16,12,15);
  for(const c of ['S','D']){
   const y1=c==='S'?137:28,y2=c==='S'?28:137;
   s+=line(72,y1,264,y2);
   s+=text(c,271,c==='S'?24:149,15);
   if(c===curve){
    const k=shift*40;
    s+=line(72+k,y1,264+k,y2,true);
    s+=text(c+'1',264+k+7,c==='S'?24:149,15);
   }
  }
  s+=text('Условные данные',181,181,13,'middle');
  return svg(365,190,s);
 }
 return '';
}
export function uslovieHtml(t,withText=true){
 let html=(withText&&t.context?'<div class="egobs-context"><b>Текст к заданию (составлен для тренировки)</b>'+t.context.split('\n').map(s=>'<p>'+esc(s)+'</p>').join('')+'</div>':'')+t.prompt.split('\n').map(s=>'<p>'+esc(s)+'</p>').join('');
 if(t.labels)html+='<div class="egobs-match"><div><b>Примеры</b><ol type="А">'+t.options.map((s,i)=>'<li>'+letter(i)+') '+esc(s)+'</li>').join('')+'</ol></div><div><b>Категории</b><ol>'+t.labels.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol></div></div>';
 else if(t.options)html+='<ol>'+t.options.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol>';
 if(t.svgType)html+='<div class="egobs-figure">'+svgZadaniya(t)+'</div>';
 return html;
}
export function planPodgotovki(goal,known,weeks){
 goal=Number(goal);weeks=Number(weeks);
 if(!Number.isInteger(goal)||goal<1||goal>100||!Number.isInteger(weeks)||weeks<1||weeks>12)return {ok:false,error:'Укажите цель от 1 до 100 тестовых баллов и срок от 1 до 12 недель.'};
 const have=[...new Set(known)].filter(n=>Number.isInteger(n)&&n>=1&&n<=25),base=have.reduce((s,n)=>s+POINTS[n],0),goalPoints=SCALE.findIndex(n=>n>=goal),need=Math.max(0,goalPoints-base);
 // Prerequisites and economical points first, followed by open tasks.
 const order=[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,21,18,19,20,22,23,24,25];
 const missing=order.filter(n=>!have.includes(n));let total=0;const focus=[];
 for(const n of missing){if(total>=need)break;focus.push({n,name:'№ '+n+'. '+NOM_TIP[n],gain:POINTS[n]});total+=POINTS[n];}
 const calendar=Array.from({length:weeks},(_,i)=>({week:i+1,tasks:[]}));
 focus.forEach((f,i)=>calendar[Math.min(weeks-1,Math.floor(i*weeks/Math.max(1,focus.length)))].tasks.push(f.name+' – до '+f.gain+' '+(f.gain%10===1&&f.gain%100!==11?'балла':'баллов')));
 calendar.forEach((w,i)=>{if(!w.tasks.length)w.tasks.push('Повторите трудные понятия и решите задания по выбранным номерам.');w.tasks.push(i===weeks-1?'Решите полный вариант за 210 минут и сверьте баллы.':'Проверьте ошибки и повторите правило для каждого неверного ответа.');});
 return {ok:true,goal,weeks,base,goalPoints,need,focus,calendar};
}
export function listPlana(plan){
 if(!plan.ok)throw Error('Нет плана');const pages=[];let pg,y;
 const start=()=>{pg=[{t:'Мой план подготовки к ЕГЭ',x:105,y:18,size:6.4}];pages.push(pg);y=32;};
 function para(s,size=4.6,bold=false){
  let row='';const rows=[];for(const w of s.split(' ')){const q=(row+' '+w).trim();if(row&&shirina(q,size,bold)>168){rows.push(row);row=w;}else row=q;}if(row)rows.push(row);
  if(y+rows.length*size*1.45>273)start();
  rows.forEach(t=>{pg.push({t,x:14,y,size,sleva:true,zhirno:bold});y+=size*1.45;});y+=3;
 }
 start();para('Цель: '+plan.goal+' тестовых баллов по шкале 2026 года. Сейчас '+plan.base+' из 58 первичных.');para('Цель в первичных баллах: '+plan.goalPoints+'. Недостаёт: '+plan.need+'.');
 for(const w of plan.calendar){if(y>232)start();para('Неделя '+w.week,5.2,true);w.tasks.forEach(s=>para(s));}
 return pages;
}
