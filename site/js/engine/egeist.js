import {BANK_A} from './egeist-a.js';
import {BANK_B} from './egeist-b.js';
import {BANK_C} from './egeist-c.js';
import {BANK_D} from './egeist-d.js';
import {MAPS,ART,POSTERS,VISUALS,CONTEXTS,DATES} from './egeist-context.js';
import {shirina} from './shirina.js';
import {mapSvg,artSvg,posterSvg} from './egeist-svg.js';
export {MAPS,ART,POSTERS,VISUALS,CONTEXTS,DATES,mapSvg,artSvg,posterSvg};
export const BANK={...BANK_A,...BANK_B,...BANK_C,...BANK_D};
export const TASKS=Object.values(BANK).flat();
export const MINUTY=210,MAKS=43,CH1MAX=20;
export const POINTS=[0,2,1,2,3,2,2,2,1,1,1,1,2,2,2,2,2,2,3,3,2,3,2];
export const NOM_TIP=['','События и годы','Хронология: Россия и мир','Процессы и факты','Таблица с пропусками','События и участники','Отрывок: верные суждения','Памятники культуры','Марка о Великой Отечественной войне','Схема: год события','Схема: название объекта','Схема и текст','Схема: верные суждения','Текст: кто, что, когда','Текст: ответы на вопросы','Текст и всеобщая история','Медаль: кто был у власти','Медаль: памятник и автор','Два текста о войне','Причины и последствия','Историческое понятие','Тезис и обоснования','Два аргумента'];
export const SOURCES={document:'https://doc.fipi.ru/ege/demoversii-specifikacii-kodifikatory/2027/is_11_2027.zip',fipi:'https://fipi.ru/ege/demoversii-specifikacii-kodifikatory',changes:'https://doc.fipi.ru/ege/demoversii-specifikacii-kodifikatory/2027/Izmeneniya_KIM_EGE_2027.pdf',scale:'https://obrnadzor.gov.ru/wp-content/uploads/2026/04/tabliczy-sootvetstviya-pervichnyh-i-testovyh-ballov-ege.pdf',minimum:'https://publication.pravo.gov.ru/document/0001202612160036',date:'31.12.2026'};
export const SCALE=[0,4,8,12,16,20,24,28,32,34,36,38,40,42,44,45,47,49,51,53,55,57,58,60,62,64,66,68,70,72,74,76,78,80,82,84,87,89,91,93,95,97,100];
export function testovyj(raw){const s=String(raw??'').trim();if(!/^\d+$/.test(s))return null;const n=Number(s);return n>=0&&n<=42?SCALE[n]:null;}
export function orientir(raw){const s=String(raw??'').trim();if(!/^\d+$/.test(s))return null;const n=Number(s);if(n<0||n>43)return null;return {percent:Math.round(n*100/43),test:SCALE[Math.round(n*42/43)]};}
export const normOtvet=raw=>String(raw??'').toLowerCase().replace(/ё/g,'е').replace(/[\s.,;«»"’']+/g,'').replace(/[–\u2014−]/g,'-');
export function proverit(t,raw){
 if(t.part!==1)return null;const a=normOtvet(raw),b=normOtvet(t.answer);if(!a)return 0;
 if(t.kind==='word')return [t.answer,...(t.aliases||[])].some(x=>normOtvet(x)===a)?1:0;
 if(!/^\d+$/.test(a))return 0;
 if(t.kind==='match'||t.kind==='table'){
  if(a.length!==b.length||[...a].some(c=>+c<1||+c>t.labels.length))return 0;
  const d=[...a].filter((c,i)=>c!==b[i]).length;
  return t.kind==='table'?(d===0?3:d===1?2:d<=3?1:0):(d===0?2:d===1?1:0);
 }
 if(t.kind==='multi'){
  if([...a].some(c=>+c<1||+c>t.options.length))return 0;
  const rem=[...b];let extra=0;for(const c of a){const i=rem.indexOf(c);if(i<0)extra++;else rem.splice(i,1);}
  const d=Math.max(rem.length,extra);return d===0?2:d===1?1:0;
 }
 return a===b?1:0;
}
export const manual=(t,v)=>t.part===2&&String(v).trim()!==''&&Number.isInteger(Number(v))&&Number(v)>=0&&Number(v)<=t.maxPoints?Number(v):null;
export function gotovyyVariant(i=0){const n=Number(i);if(!Number.isInteger(n)||n<0||n>7)throw Error('Номер варианта от 1 до 8');return {id:n+1,tasks:Array.from({length:22},(_,j)=>BANK[j+1][n])};}
function rnd(seed){let s=Number(seed)>>>0;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
export function sobratVariant(seed){
 const r=seed===undefined?Math.random:rnd(seed),pick=n=>Math.floor(r()*n);
 const map=pick(14),text=pick(8),visual=pick(8);
 return {id:null,tasks:Array.from({length:22},(_,j)=>{const n=j+1;return BANK[n][n>=9&&n<=12?map:n>=13&&n<=15?text:n>=16&&n<=17?visual:pick(BANK[n].length)];})};
}
export const zadacha=(n,i=0)=>BANK[n]?.[((i%BANK[n].length)+BANK[n].length)%BANK[n].length]||null;
export const esc=s=>String(s??'').replace(/ (гг?\.|вв?\.)(?=[\s,;:)»]|$)/g,'\u00a0$1').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const letter=i=>'АБВГД'[i];
// подписи двух столбцов в заданиях на соответствие
export const STOLBCY={1:['События','Годы'],3:['Процессы (явления, события)','Факты'],4:['','Пропущенные элементы'],5:['События (явления, процессы)','Участники'],7:['Памятники культуры','Характеристики']};
// год верный, но записан цифрами: на экзамене нужны слова
export const ciframi=(t,raw)=>!!t.year&&[String(t.year),String(t.year%100)].includes(normOtvet(raw));
export const bally=n=>n%100>=11&&n%100<=14?'баллов':n%10===1?'балл':n%10>=2&&n%10<=4?'балла':'баллов';
export function vremya(s){s=Math.max(0,Math.floor(s));return [Math.floor(s/3600),Math.floor(s%3600/60),s%60].map(n=>String(n).padStart(2,'0')).join(':');}
export function planPodgotovki(goal,known,weeks){
 goal=Number(goal);weeks=Number(weeks);
 if(!Number.isInteger(goal)||goal<1||goal>100||!Number.isInteger(weeks)||weeks<1||weeks>12)return {ok:false,error:'Укажите цель от 1 до 100 тестовых баллов и срок от 1 до 12 недель.'};
 const have=[...new Set(known)].filter(n=>Number.isInteger(n)&&n>=1&&n<=22),base=have.reduce((s,n)=>s+POINTS[n],0),goalPoints=Math.ceil(SCALE.findIndex(x=>x>=goal)*43/42),need=Math.max(0,goalPoints-base);
 // сначала даты и простые соответствия, потом развёрнутые ответы
 const order=[1,2,3,5,7,8,9,10,11,4,6,12,13,14,15,16,17,18,20,19,21,22];
 const missing=order.filter(n=>!have.includes(n));let total=0;const focus=[];
 for(const n of missing){if(total>=need)break;focus.push({n,name:'№ '+n+'. '+NOM_TIP[n],gain:POINTS[n]});total+=POINTS[n];}
 const calendar=Array.from({length:weeks},(_,i)=>({week:i+1,tasks:[]}));
 focus.forEach((f,i)=>calendar[Math.min(weeks-1,Math.floor(i*weeks/Math.max(1,focus.length)))].tasks.push(f.name+' – до '+f.gain+' '+bally(f.gain)));
 calendar.forEach((w,i)=>{if(!w.tasks.length)w.tasks.push('Повторите трудные даты и понятия, решите задания по выбранным номерам.');w.tasks.push(i===weeks-1?'Решите полный вариант за 210 минут и подсчитайте баллы.':'Разберите ошибки и решите эти номера ещё раз.');});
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
 start();para('Цель: '+plan.goal+' тестовых баллов (ориентир по шкале 2026 года). Сейчас '+plan.base+' из 43 первичных.');para('Цель в первичных баллах: '+plan.goalPoints+'. Не хватает: '+plan.need+'.');
 for(const w of plan.calendar){if(y>232)start();para('Неделя '+w.week,5.2,true);w.tasks.forEach(s=>para(s));}
 return pages;
}
export function sharedKey(t){return t.mapId||t.contextId||t.visualId||'';}
const legenda=m=>'<p>'+esc([m.legend&&'Точка в кружке – '+m.legend+'.',m.route&&'Сплошная стрелка – '+m.routeLegend+'.',m.dash&&'Пунктирная стрелка – '+m.dashLegend+'.','Цифрой '+m.points.find(p=>p[0]===m.ref)[3]+' обозначен город '+m.ref+'. Север вверху.'].filter(Boolean).join(' '))+'</p>';
export function sharedHtml(t){
 if(t.mapId)return '<p><b>Схема к заданиям 9–12. '+esc(MAPS[t.mapId].title)+'</b></p><div class="egist-figure">'+mapSvg(MAPS[t.mapId],false)+'</div>'+legenda(MAPS[t.mapId]);
 if(t.contextId)return '<div class="egist-context"><b>Текст к заданиям 13–15 (составлен для тренировки)</b><p>'+esc(CONTEXTS[t.contextId].text)+'</p></div>';
 if(t.visualId)return '<p><b>Учебный рисунок памятной медали к заданиям 16–17</b></p><div class="egist-figure egist-small">'+posterSvg(VISUALS[t.visualId],true)+'</div>';
 return '';
}
const tableHtml=rows=>'<div class="egist-table"><table><thead><tr>'+rows[0].map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.slice(1).map(r=>'<tr>'+r.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
export function uslovieHtml(t,withContext=true){
 let html=withContext?sharedHtml(t):'';
 html+=t.prompt.split('\n').map(s=>'<p>'+esc(s)+'</p>').join('');
 if(t.table)html+=tableHtml(t.table);
 if(t.posterId)html+='<div class="egist-figure egist-small">'+posterSvg(POSTERS[t.posterId])+'</div>';
 if(t.n===17)html+='<ol class="egist-art">'+VISUALS[t.visualId].icons.map(id=>'<li><div class="egist-figure egist-small">'+artSvg(id)+'</div><p>'+esc(ART[id].clue)+'</p></li>').join('')+'</ol>';
 if(t.labels)html+='<div class="egist-match">'+(t.options?'<div><b>'+STOLBCY[t.n][0]+'</b>'+t.options.map((x,i)=>'<p>'+letter(i)+') '+esc(x)+'</p>').join('')+'</div>':'')+'<div><b>'+STOLBCY[t.n][1]+'</b><ol>'+t.labels.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol></div></div>';
 else if(t.options)html+='<ol>'+t.options.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol>';
 return html;
}
