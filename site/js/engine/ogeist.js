import {BANK_A} from './ogeist-a.js';
import {BANK_B} from './ogeist-b.js';
import {BANK_C} from './ogeist-c.js';
import {BANK_D} from './ogeist-d.js';
import {MAPS,ART,CULT,WORLD,CONTEXTS,DATES} from './ogeist-context.js';
import {shirina} from './shirina.js';
import {mapSvg,artSvg,diagramSvg} from './ogeist-svg.js';
export {MAPS,ART,CULT,WORLD,CONTEXTS,DATES};
export const BANK={...BANK_A,...BANK_B,...BANK_C,...BANK_D};
export const TASKS=Object.values(BANK).flat();
export const MINUTY=180,MAKS=35,CH1MAX=21;
export const POINTS=[0,2,1,1,2,1,1,2,1,1,1,1,1,2,1,1,1,1,2,2,2,3,2,3];
export const NOM_TIP=['','События и даты','Хронология','Исторический термин','Факты и деятели','Лишний термин','Тезисы и факты','Статистическая таблица','Карта: датировка','Карта: деятель или событие','Карта и текст','Изображение памятника','Логическая схема','Культура: два памятника','Культура: один памятник','Всеобщая история: деятель','Всеобщая история: факт','Всеобщая история: текст','Атрибуция текста','Поиск сведений в тексте','Контекстные знания','Две фактические ошибки','Сравнение','Историческая ситуация'];
export const PROVERENO='31.12.2026';
// Шкала 2026 года – для прежней работы на 37 баллов: верхние границы «2», «3», «4», «5».
export const OLD_SCALE=[10,20,29,37];
// На 2027 год шкалы нет. Ниже – наш тренировочный пересчёт на 35 баллов, не официальные пороги.
export const GOALS={3:Math.ceil(35*11/37),4:Math.ceil(35*21/37),5:Math.ceil(35*30/37)};
export function orientir(raw){const s=String(raw).trim();if(!/^\d+$/.test(s))return null;const n=Number(s);if(n<0||n>35)return null;return {mark:n>=GOALS[5]?5:n>=GOALS[4]?4:n>=GOALS[3]?3:2,percent:Math.round(n/35*100)};}
export const normOtvet=raw=>String(raw??'').toLowerCase().replace(/ё/g,'е').replace(/[\s.,;«»"’']+/g,'').replace(/[–\u2014−]/g,'-');
export function proverit(t,raw){
 if(t.part!==1)return null;const a=normOtvet(raw),b=normOtvet(t.answer);
 if(!a)return 0;
 if(t.kind==='word'||t.kind==='pairs')return [t.answer,...(t.aliases||[])].some(x=>normOtvet(x)===a)?t.maxPoints:0;
 if(!/^\d+$/.test(a))return 0;
 if(t.kind==='match'){
  if(a.length!==b.length||[...a].some(c=>+c<1||+c>t.labels.length))return 0;
  const d=[...a].filter((c,i)=>c!==b[i]).length;return d===0?t.maxPoints:d===1?1:0;
 }
 if(t.kind==='multi'){
  if([...a].some(c=>+c<1||+c>t.options.length))return 0;
  const rem=[...b];let extra=0;for(const c of a){const i=rem.indexOf(c);if(i<0)extra++;else rem.splice(i,1);}
  return Math.max(rem.length,extra)===0?2:Math.max(rem.length,extra)===1?1:0;
 }
 return a===b?t.maxPoints:0;
}
// Почему ответ не принят, хотя мысль верна: имена государей и век в бланке пишут буквами.
export function zamechanie(t,raw){
 const s=String(raw??'').trim();
 if(!s||t.kind!=='word'||/^\d+$/.test(t.answer)||proverit(t,s)||!/(^|[\s.])[IVXХ]+([\s.]|$)|\d/.test(s))return '';
 return t.n===8?'Век нужно записать словом, без цифр.':'Номер государя записывают словом: например, Иван Третий. Цифры и знаки I, V, X в таком ответе не засчитываются.';
}
export const manual=(t,v)=>t.part===2&&String(v).trim()!==''&&Number.isInteger(Number(v))&&Number(v)>=0&&Number(v)<=t.maxPoints?Number(v):null;
export function gotovyyVariant(i=0){const n=Number(i);if(!Number.isInteger(n)||n<0||n>7)throw Error('Номер варианта от 1 до 8');return {id:n+1,tasks:Array.from({length:23},(_,j)=>BANK[j+1][n])};}
function rnd(seed){let s=Number(seed)>>>0;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
export function sobratVariant(seed){
 const r=seed===undefined?Math.random:rnd(seed),pick=n=>Math.floor(r()*n);
 const map=pick(14),culture=pick(14),world=pick(14),text=pick(8);
 return {id:null,tasks:Array.from({length:23},(_,j)=>{const n=j+1;return BANK[n][n>=8&&n<=10?map:n>=13&&n<=14?culture:n>=15&&n<=17?world:n>=18&&n<=20?text:pick(BANK[n].length)];})};
}
export const zadacha=(n,i=0)=>BANK[n]?.[((i%BANK[n].length)+BANK[n].length)%BANK[n].length]||null;
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const letter=i=>'АБВГД'[i];
export const bally=n=>n%100>=11&&n%100<=14?'баллов':n%10===1?'балл':n%10>=2&&n%10<=4?'балла':'баллов';
export function vremya(s){s=Math.max(0,Math.floor(s));return [Math.floor(s/3600),Math.floor(s%3600/60),s%60].map(n=>String(n).padStart(2,'0')).join(':');}
export function planPodgotovki(goal,known,weeks){
 goal=Number(goal);weeks=Number(weeks);
 if(!Number.isInteger(goal)||goal<3||goal>5||!Number.isInteger(weeks)||weeks<1||weeks>12)return {ok:false,error:'Укажите отметку 3, 4 или 5 и срок от 1 до 12 недель.'};
 const have=[...new Set(known)].filter(n=>Number.isInteger(n)&&n>=1&&n<=23),base=have.reduce((s,n)=>s+POINTS[n],0),goalPoints=GOALS[goal],need=Math.max(0,goalPoints-base);
 // Сначала краткие задания, затем развёрнутые.
 const order=[1,2,3,4,5,12,7,8,9,10,11,13,14,15,16,17,6,18,19,20,21,22,23];
 const missing=order.filter(n=>!have.includes(n));let total=0;const focus=[];
 for(const n of missing){if(total>=need)break;focus.push({n,name:'№ '+n+'. '+NOM_TIP[n],gain:POINTS[n]});total+=POINTS[n];}
 const calendar=Array.from({length:weeks},(_,i)=>({week:i+1,tasks:[]}));
 focus.forEach((f,i)=>calendar[Math.min(weeks-1,Math.floor(i*weeks/Math.max(1,focus.length)))].tasks.push(f.name+' – до '+f.gain+' '+bally(f.gain)));
 calendar.forEach((w,i)=>{if(!w.tasks.length)w.tasks.push('Повторите трудные понятия и решите задания по выбранным номерам.');w.tasks.push(i===weeks-1?'Решите полный вариант за 180 минут и сверьте баллы.':'Разберите ошибки и повторите тему каждого неверного ответа.');});
 return {ok:true,goal,weeks,base,goalPoints,need,focus,calendar};
}
export function listPlana(plan){
 if(!plan.ok)throw Error('Нет плана');const pages=[];let pg,y;
 const start=()=>{pg=[{t:'Мой план подготовки к ОГЭ',x:105,y:18,size:6.4}];pages.push(pg);y=32;};
 function para(s,size=4.6,bold=false){
  let row='';const rows=[];for(const w of s.split(' ')){const q=(row+' '+w).trim();if(row&&shirina(q,size,bold)>168){rows.push(row);row=w;}else row=q;}if(row)rows.push(row);
  if(y+rows.length*size*1.45>273)start();
  rows.forEach(t=>{pg.push({t,x:14,y,size,sleva:true,zhirno:bold});y+=size*1.45;});y+=3;
 }
 start();para('Цель: «'+plan.goal+'» (ориентир, наш расчёт). Сейчас '+plan.base+' из 35 первичных.');para('Цель в первичных баллах: '+plan.goalPoints+'. Недостаёт: '+plan.need+'.');
 for(const w of plan.calendar){if(y>232)start();para('Неделя '+w.week,5.2,true);w.tasks.forEach(s=>para(s));}
 return pages;
}
export function sharedKey(t){return t.mapId||t.cultureId||t.worldId||t.contextId||'';}
const notka=k=>'<p class="hint">Рисунок схематичный. Приметы: '+esc(ART[k].note)+'.</p>';
export function sharedHtml(t){
 if(t.mapId)return '<p><b>Схема к заданиям 8–10. '+esc(MAPS[t.mapId].title)+'</b></p><div class="ogist-figure">'+mapSvg(MAPS[t.mapId])+'</div>';
 if(t.cultureId)return '<p><b>Памятники культуры к заданиям 13–14</b></p><ol class="ogist-culture">'+CULT[t.cultureId].map(r=>'<li>'+(r.image?'<div class="ogist-figure ogist-small">'+artSvg(r.image)+'</div>'+notka(r.image):esc(r.name))+'</li>').join('')+'</ol>';
 if(t.worldId)return '<p><b>Перечень событий к заданиям 15–17</b></p><ol>'+WORLD[t.worldId].map(r=>'<li>'+esc(r)+'</li>').join('')+'</ol>';
 if(t.contextId)return '<div class="ogist-context"><b>Текст к заданиям 18–20 (текст составлен для тренировки)</b><p>'+esc(CONTEXTS[t.contextId].text)+'</p></div>';
 return '';
}
// число для таблицы: запятая и пробел между разрядами
export const chislo=v=>typeof v!=='number'?String(v).replace(/(\d) (гг?\.)/g,'$1\u00a0$2'):(v>=10000?String(v).replace(/^(\d+)(\d{3})(?=\.|$)/,'$1\u00a0$2'):String(v)).replace('.',',');
const tableHtml=(rows,cap)=>'<div class="ogist-table"><table>'+(cap?'<caption>'+esc(cap)+' (данные округлены)</caption>':'')+'<thead><tr>'+rows[0].map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.slice(1).map(r=>'<tr>'+r.map(x=>'<td>'+esc(chislo(x))+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
export function uslovieHtml(t,withContext=true){
 let html=withContext?sharedHtml(t):'';
 html+=t.prompt.split('\n').map(s=>'<p>'+esc(s)+'</p>').join('');
 if(t.table)html+=tableHtml(t.table,t.tableTitle);
 if(t.diagram)html+='<div class="ogist-figure">'+diagramSvg(t.diagram)+'</div>';
 if(t.imageId)html+='<div class="ogist-figure ogist-small">'+artSvg(t.imageId)+'</div>'+notka(t.imageId);
 if(t.labels)html+='<div class="ogist-match"><div><b>'+(t.table?'Начала суждений':'События')+'</b>'+t.options.map((x,i)=>'<p>'+letter(i)+') '+esc(x)+'</p>').join('')+'</div><div><b>'+(t.table?'Завершения суждений':'Годы')+'</b><ol>'+t.labels.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol></div></div>';
 else if(t.options&&!t.cultureId)html+='<ol>'+t.options.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol>';
 return html;
}
export {mapSvg,artSvg,diagramSvg};
