import {BA} from './ogeang-a.js';
import {BB} from './ogeang-b.js';
import {BC} from './ogeang-c.js';
import {BD} from './ogeang-d.js';
import {CLISTEN} from './ogeang-listen.js';
import {CREAD} from './ogeang-read.js';
import {CCLOZE} from './ogeang-cloze.js';
import {CORAL} from './ogeang-oral.js';
import {shirina} from './shirina.js';
export const BANK={...BA,...BB,...BC,...BD};
export const BLOCKS={...CLISTEN,...CREAD,...CCLOZE,...CORAL};
export const TASKS=Object.values(BANK).flat(), MAKS=68, WRITTEN=53, SHORT=43, MINUTY=120, USTMIN=15;
export const POINTS=Array.from({length:39},(_,n)=>n===0?0:({5:5,12:6,35:10,36:2,37:6,38:7}[n]||1));
export const NUMBER=n=>n<=35?String(n):'У'+(n-35);
export const NOM_TIP=Array.from({length:39},(_,n)=>n===0?'':n<=4?'Аудирование: выбор ответа':n===5?'Аудирование: соответствие':n<=11?'Аудирование: информация':n===12?'Чтение: соответствие':n<=19?'Чтение: True / False / Not stated':n<=28?'Грамматика':n<=34?'Словообразование':n===35?'Электронное письмо':n===36?'Чтение вслух':n===37?'Диалог-расспрос':'Монолог');
export const SOURCES={
 document:'ФИПИ: демоверсия, спецификация и кодификатор ОГЭ 2027 по английскому языку',
 scale:'Рекомендации Рособрнадзора от 25.02.2026 № 02-20 (шкала отметок 2026 года)',
 date:'31.12.2026'
};
export const SCALE=[28,45,57,68];
export function ocenka(v){const s=String(v).trim();if(!/^\d+$/.test(s))return null;const n=Number(s);return n<=MAKS?2+SCALE.findIndex(a=>n<=a):null;}
export const normOtvet=s=>String(s??'').trim().toLowerCase().replace(/ё/g,'е').replace(/[\s.,;’']/g,'');
export function proverit(t,value){
 if(t.part===2)return null;
 const u=normOtvet(value);
 if(t.kind==='match'){
  if(!u||!/^\d+$/.test(u)||u.length>t.answer.length)return 0;
  return [...u].reduce((sum,c,i)=>sum+(c===t.answer[i]?1:0),0);
 }
 return (t.accepted||[t.answer]).some(a=>normOtvet(a)===u)?1:0;
}
export function words(s){
 return String(s??'').replace(/(\d)\s(?=\d{3}(?!\d))/g,'$1').match(/[A-Za-zА-Яа-яЁё0-9]+(?:['’.-][A-Za-zА-Яа-яЁё0-9]+)*/g)||[];
}
export const countWords=s=>words(s).length;
export function first120(s){const source=String(s??'');const tokens=[...source.matchAll(/(?:\d+(?:[ \u00a0]\d{3})+|[A-Za-zА-Яа-яЁё0-9]+(?:['’.-][A-Za-zА-Яа-яЁё0-9]+)*)/g)];if(tokens.length<=120)return source;return source.slice(0,tokens[120].index).trimEnd();}
export const validScore=(v,max)=>String(v).trim()!==''&&Number.isInteger(Number(v))&&Number(v)>=0&&Number(v)<=max;
export function scoreOpen(t,values,raw=''){
 const limits=t.n===35?[3,2,3,2]:t.n===36?[2]:t.n===37?[1,1,1,1,1,1]:[3,2,2];
 if(values.length!==limits.length||values.some((v,i)=>!validScore(v,limits[i])))return {ok:false,error:'Укажите баллы всех критериев.'};
 const nums=values.map(Number),count=t.n===35?countWords(raw):null;
 const total=(t.n===35&&(count<90||nums[0]===0)||t.n===38&&nums[0]===0)?0:nums.reduce((s,x)=>s+x,0);
 return {ok:true,total,count,truncated:t.n===35&&count>132};
}
function rng(s){let x=Number(s)>>>0;return()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296);}
export function gotovyyVariant(i=0){if(!Number.isInteger(i)||i<0||i>7)throw Error('Номер варианта от 1 до 8');return {id:i+1,tasks:Array.from({length:38},(_,n)=>BANK[n+1][i])};}
export function sobratVariant(seed){
 const r=seed===undefined?Math.random:rng(seed),pick=n=>Math.floor(r()*n);
 const interview=pick(14),reading=pick(14),grammar=pick(14),lexis=pick(14);
 return {id:null,tasks:Array.from({length:38},(_,i)=>{const n=i+1,k=n>=6&&n<=11?interview:n>=13&&n<=19?reading:n>=20&&n<=28?grammar:n>=29&&n<=34?lexis:pick(BANK[n].length);return BANK[n][k];})};
}
export const zadacha=(n,i=0)=>BANK[n]?.[((i%BANK[n].length)+BANK[n].length)%BANK[n].length]||null;
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const para=s=>String(s).split('\n').filter(Boolean).map(t=>'<p lang="en">'+esc(t)+'</p>').join('');
export const bally=n=>n%100>=11&&n%100<=14?'баллов':n%10===1?'балл':n%10>=2&&n%10<=4?'балла':'баллов';
export const vremya=s=>[Math.floor(Math.max(0,s)/3600),Math.floor(Math.max(0,s)%3600/60),Math.max(0,s)%60].map(n=>String(n).padStart(2,'0')).join(':');
export function contextHtml(t){
 const d=BLOCKS[t.group];if(!d)return '';
 const text=para(d.content);
 if(d.kind==='listen')return '<details class="ogang-context"><summary>Текст для чтения вслух помощником (не открывайте до ответа)</summary><p class="hint">'+(t.n===37?'Помощник читает вопросы по одному. На каждый ответ 40 секунд.':'Помощник читает каждый текст дважды. На настоящем экзамене звучит аудиозапись.')+'</p>'+text+'</details>';
 return '<div class="ogang-context"><h4 lang="en">'+esc(d.title)+'</h4>'+text+'</div>';
}
export function uslovieHtml(t,withContext=true){
 let h=withContext?contextHtml(t):'';
 h+=para(t.prompt);
 if(t.options)h+='<ol lang="en">'+t.options.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol>';
 if(t.n===5)h+='<p class="hint">Ответ: пять цифр в порядке A, B, C, D, E.</p>';
 if(t.n===12)h+='<p class="hint">Ответ: шесть цифр в порядке A, B, C, D, E, F.</p>';
 return h;
}
export function planPodgotovki(goal,known,weeks){
 goal=Number(goal);weeks=Number(weeks);
 if(![3,4,5].includes(goal)||!Number.isInteger(weeks)||weeks<1||weeks>12)return {ok:false,error:'Выберите отметку и срок от 1 до 12 недель.'};
 const have=[...new Set(known)].filter(n=>Number.isInteger(n)&&n>=1&&n<=38);
 const base=have.reduce((s,n)=>s+POINTS[n],0),goalPoints=SCALE[goal-3]+1,need=Math.max(0,goalPoints-base);
 const order=[...Array.from({length:15},(_,i)=>i+20),...Array.from({length:7},(_,i)=>i+13),1,2,3,4,6,7,8,9,10,11,5,12,36,37,38,35];
 let total=0;const focus=[];
 for(const n of order){if(total>=need)break;if(have.includes(n))continue;focus.push({n,name:'№ '+NUMBER(n)+'. '+NOM_TIP[n],gain:POINTS[n]});total+=POINTS[n];}
 const calendar=Array.from({length:weeks},(_,i)=>({week:i+1,tasks:[]}));
 focus.forEach((f,i)=>calendar[Math.min(weeks-1,Math.floor(i*weeks/Math.max(1,focus.length)))].tasks.push(f.name+' – до '+f.gain+' '+bally(f.gain)));
 calendar.forEach((w,i)=>{if(!w.tasks.length)w.tasks.push('Повторите трудные правила и лексику.');w.tasks.push(i===weeks-1?'Решите письменную часть за 120 минут и устную за 15 минут.':'Сделайте разбор ошибок. Потренируйте письмо и говорение.');});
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
 start();para('Английский язык. Цель: отметка '+plan.goal+' по шкале 2026 года. Сейчас '+plan.base+' из 68 первичных баллов.');para('Цель: '+plan.goalPoints+' первичных баллов. Недостаёт: '+plan.need+'.');
 for(const w of plan.calendar){if(y>232)start();para('Неделя '+w.week,5.2,true);w.tasks.forEach(s=>para(s));}
 return pages;
}
