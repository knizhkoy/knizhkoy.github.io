import { MICRO,SINTAKSIS,NOM_TIP } from './ogerus-sintaksis.js';
import { N4,N5,N6,N7,N8,N9 } from './ogerus-yazyk.js';
import { STORIES,TEXT_TASKS } from './ogerus-teksty.js';
import { IZLOZHENIYA } from './ogerus-izlozheniya.js';
import { shirina } from './shirina.js';
export { MICRO,STORIES,IZLOZHENIYA,NOM_TIP };
export const ISTOCHNIKI={
 date:'31.12.2026',
 fipi:'https://fipi.ru/oge/demoversii-specifikacii-kodifikatory',
 demo:'https://doc.fipi.ru/oge/demoversii-specifikacii-kodifikatory/2027/ru_9_2027.zip',
 izmen:'https://doc.fipi.ru/oge/demoversii-specifikacii-kodifikatory/2027/Izmeneniya_KIM_OGE_2027.pdf',
 shkala2026:'https://doc.fipi.ru/oge/normativno-pravovye-dokumenty/04-44_18.02.2026.pdf'
};
export const MAX=38, MINUTY=235, MAX_IZL=6,MAX_SOCH=8,MAX_GRAM=13;
export const BANK=Array.from({length:14},()=>[]);
for(const t of [...SINTAKSIS,...N4,...N5,...N6,...N7,...N8,...N9,...TEXT_TASKS])BANK[t.n].push(t);
export const SENTENCE_GROUPS=[2,3],STORY_GROUPS=[10,11,12];
export const KRITERII=[
 ['ИК1','Микротемы',2,'Все основные микротемы переданы – 2; пропущена или добавлена одна – 1; больше одной – 0.'],
 ['ИК2','Сжатие второстепенной информации',2,'Приёмы сжатия применены во всех микротемах – 2; в двух – 1; в одной или ни в одной – 0.'],
 ['ИК3','Логика изложения',2,'Нет логических ошибок – 2; 1–2 – 1; от 3 – 0.'],
 ['СК1','Ответ на вопрос',1,'Есть верный ответ на вопрос темы – 1, нет – 0.'],
 ['СК2','Примеры с пояснениями',4,'Каждый подходящий пример из текста даёт 1 балл; его пояснение ещё 1. Два примера с пояснениями – 4.'],
 ['СК3','Логика сочинения',2,'Нет логических ошибок – 2; 1–2 – 1; от 3 – 0.'],
 ['СК4','Композиция',1,'Три части, без ошибок построения – 1. Иначе 0.'],
 ['ГК1','Орфография',3,'0 ошибок – 3; 1–2 – 2; 3–4 – 1; от 5 – 0.'],
 ['ГК2','Пунктуация',3,'0 ошибок – 3; 1–2 – 2; 3–4 – 1; от 5 – 0.'],
 ['ГК3','Грамматика',3,'0 ошибок – 3; 1–2 – 2; 3–4 – 1; от 5 – 0.'],
 ['ГК4','Речевые нормы',3,'0 ошибок – 3; 1–2 – 2; 3–4 – 1; от 5 – 0.'],
 ['ФК1','Фактическая точность',1,'Нет фактических ошибок – 1; есть хотя бы одна – 0.']
];
const word=s=>String(s??'').toLocaleLowerCase('ru').replace(/ё/g,'е').replace(/[\s,.;:!?«»"„“]+/gu,'').trim();
export function proverit(t,otvet){
 if(!t||!String(otvet??'').trim())return false;
 if(t.data.mode==='set'||t.data.mode==='order'){
  const clean=String(otvet).trim().replace(/[\s,.]+/g,'');
  if(!/^[1-9]+$/.test(clean)||new Set(clean).size!==clean.length)return false;
  return t.data.mode==='order'?clean===t.answer:[...clean].sort().join('')===[...t.answer].sort().join('');
 }
 const a=word(otvet);return (t.data.alternatives||[t.answer]).some(x=>word(x)===a);
}
const randInt=(n,f)=>Math.max(0,Math.min(n-1,Math.floor(f()*n)));
function variant(i,random=null){
 const p=n=>random?randInt(n,random):i%n;
 const iz=p(IZLOZHENIYA.length),mi=p(MICRO.length),story=p(STORIES.length);
 const tasks=Array.from({length:11},(_,j)=>{const n=j+2;return BANK[n][n<=3?mi:n>=10?story:p(BANK[n].length)]});
 return {id:random?'novyy':i+1,izl:IZLOZHENIYA[iz],micro:MICRO[mi],story:STORIES[story],tasks};
}
export function gotovyyVariant(i){if(!Number.isInteger(i)||i<0||i>=8)throw new Error('Выберите вариант от 1 до 8.');return variant(i);}
export function sobratVariant(rng=Math.random){return variant(0,rng);}
export function zadacha(n,i){if(n===1)return IZLOZHENIYA[i%IZLOZHENIYA.length];if(n===13)return STORIES[i%STORIES.length];return BANK[n]?.[i%BANK[n].length];}
export function kontekst(t){return t.n<=3?MICRO[t.data.micro-1].text:t.n>=10?STORIES[t.data.story-1].text:'';}
export function slova(s){
 // Слова с дефисом – одно; числа без букв не считаем. Инициалы с фамилией – одно.
 const a=String(s??'').replace(/(^|\s)[А-ЯЁ]\.\s*[А-ЯЁ]\.\s*([А-ЯЁ][а-яё]+)/gu,'$1$2')
 .replace(/(?:смотрите|см\.)\s+на\s+обороте/giu,'').replace(/^\s*(сочинение|изложение)\s*[:.]?\s*$/gimu,'');
 return a.trim().split(/\s+/u).filter(x=>/[А-Яа-яЁёA-Za-z]/u.test(x)).length;
}
const nat=(x,max=99999)=>{if(typeof x==='string'&&!/^\d+$/.test(x.trim()))return null;const y=Number(x);return x!==null&&x!==undefined&&Number.isInteger(y)&&y>=0&&y<=max?y:null};
const logic=n=>n===0?2:n<3?1:0,gram=n=>n===0?3:n<3?2:n<5?1:0;
export function ocenka(v={}){
 const constraints={words1:99999,words13:99999,ik1:2,ik2:2,ikErr:999,sk1:1,examples:2,explained:2,skErr:999,sk4:1,gk1:999,gk2:999,gk3:999,gk4:999,fk:999,short:11};
 const a={};for(const [k,max] of Object.entries(constraints)){const x=nat(v[k],max);if(x===null)return {ok:false,error:'Проверьте целые числа и допустимые границы.'};a[k]=x;}
 if(a.explained>a.examples)return {ok:false,error:'Пояснений не может быть больше, чем приведённых примеров.'};
 const good1=!!v.valid1&&a.words1>=70,good13=!!v.valid13&&a.words13>=70;
 const scores=[good1?a.ik1:0,good1?a.ik2:0,good1?logic(a.ikErr):0,good13?a.sk1:0,good13?a.examples+a.explained:0,good13?logic(a.skErr):0,good13?a.sk4:0];
 const totalWords=(good1?a.words1:0)+(good13?a.words13:0);
 const validGram=totalWords>=140;
 scores.push(...['gk1','gk2','gk3','gk4'].map(k=>validGram?gram(a[k]):0),validGram&&a.fk===0?1:0);
 const total1=scores.slice(0,3).reduce((s,n)=>s+n,0),total13=scores.slice(3,7).reduce((s,n)=>s+n,0),g=scores.slice(7).reduce((s,n)=>s+n,0);
 return {ok:true,total:total1+a.short+total13+g,total1,total13,short:a.short,grammar:g,grammarGK:scores.slice(7,11).reduce((s,n)=>s+n,0),totalWords,scores,validGram,good1,good13};
}
export const PRIMER={words1:80,words13:80,valid1:true,valid13:true,ik1:2,ik2:2,ikErr:1,sk1:1,examples:2,explained:1,skErr:1,sk4:1,gk1:1,gk2:1,gk3:0,gk4:2,fk:0,short:8};
export const SHKALA2026=[
 ['2','0–14',''],['3','15–25',''],['4','26–32','ГК1–ГК4 не менее 6; иначе 3'],['5','33–37','ГК1–ГК4 не менее 9; иначе 4']
];
export function grade2026(total,gk){if(nat(total,37)===null||nat(gk,12)===null||Number(gk)>Number(total))return null;return total<15?2:total<26?3:total<33?(gk>=6?4:3):gk>=9?5:4;}
export function ostatok(start,now=Date.now(),min=MINUTY){if(!Number.isFinite(start)||!Number.isFinite(now))return min*60;return Math.max(0,Math.min(min*60,Math.ceil((start+min*60000-now)/1000)));}
export function vremya(sec){sec=Math.max(0,Math.floor(sec)||0);return [Math.floor(sec/3600),Math.floor(sec/60)%60,sec%60].map(x=>String(x).padStart(2,'0')).join(':');}
export function planPodgotovki(goal,known,iz,soch,gramm,weeks){
 const g=Number(goal),w=nat(weeks,12),a=nat(iz,6),b=nat(soch,8),c=nat(gramm,13);
 if(![3,4,5].includes(g)||w===null||w<2||a===null||b===null||c===null)return {ok:false,error:'Выберите цель, от 2 до 12 недель и допустимые баллы.'};
 const got=[...new Set((known||[]).map(Number))].filter(n=>n>=2&&n<=12&&Number.isInteger(n));
 const missing=Array.from({length:11},(_,i)=>i+2).filter(n=>!got.includes(n));
 const goalPoints=Math.ceil(({3:15,4:26,5:33}[g])*38/37); // не официальная шкала
 const base=got.length+a+b+c,need=Math.max(0,goalPoints-base);
 const priority=[...missing.filter(n=>[8,9,12,2,3,6,7,4,5,10,11].includes(n)).sort((x,y)=>[8,9,12,2,3,6,7,4,5,10,11].indexOf(x)-[8,9,12,2,3,6,7,4,5,10,11].indexOf(y))];
 const focus=priority.map(n=>({name:`№ ${n}: ${NOM_TIP[n]}`,gain:1}));
 if(a<6)focus.push({name:'№ 1: изложение (микротемы, сжатие, логика)',gain:6-a});
 if(b<8)focus.push({name:'№ 13: сочинение (два примера с пояснениями)',gain:8-b});
 if(c<13)focus.push({name:'Грамотность: орфография, пунктуация, речь, факты',gain:13-c});
 const calendar=Array.from({length:w},(_,i)=>({week:i+1,tasks:[]}));
 const phases=focus.length?focus:[{name:'Закрепить результат полным вариантом',gain:0}];
 phases.forEach((x,i)=>calendar[Math.min(w-1,Math.floor(i*w/phases.length))].tasks.push(x.name));
 calendar.forEach((x,i)=>{if(!x.tasks.length)x.tasks.push('Решить незнакомый вариант, разобрать ошибки');if(i===w-1)x.tasks.push('Пройти полный вариант с таймером');});
 return {ok:true,base,goalPoints,need,focus,calendar,goal:g,weeks:w,grammarAdvice:g===5?'В 2026 для 5 требовалось не менее 9 за ГК1–ГК4.':g===4?'В 2026 для 4 требовалось не менее 6 за ГК1–ГК4.':''};
}
export function listPlana(plan){
 if(!plan.ok)throw new Error('Нет плана');const out=[];let pg,y;const start=()=>{pg=[{t:'Мой план подготовки к ОГЭ',x:105,y:18,size:6.4}];out.push(pg);y=31;};
 function line(t,size=4.6,bold=false){if(y>270)start();pg.push({t,x:14,y,size,sleva:true,zhirno:bold});y+=size*1.45;}
 function p(t,size=4.6,bold=false){let r='';for(const w of t.split(' ')){const q=r?r+' '+w:w;if(r&&shirina(q,size,bold)>168){line(r,size,bold);r=w;}else r=q;}if(r)line(r,size,bold);y+=3;}
 start();p(`Цель: отметка ${plan.goal}. Сейчас ориентир ${plan.base} из 38 баллов.`);p(`Тренировочная цель ${plan.goalPoints} баллов (наш расчёт, не шкала 2027).`);
 for(const x of plan.calendar){if(y>235)start();p('Неделя '+x.week,5.2,true);for(const t of x.tasks)p(t);pg.push({d:`M14 ${y}H194`,m:[0,0,1],stroke:'#888',lw:.25});y+=9;}
 return out;
}
