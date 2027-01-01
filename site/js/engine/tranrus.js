import {TOPICS} from './tranrus-meta.js';
export {TOPICS};
const modules=[
 ()=>import('./tranrus-glas.js'),()=>import('./tranrus-cher.js'),()=>import('./tranrus-par.js'),()=>import('./tranrus-neproiz.js'),()=>import('./tranrus-zhi.js'),()=>import('./tranrus-div.js'),()=>import('./tranrus-shyp.js'),()=>import('./tranrus-pref.js'),()=>import('./tranrus-prepri.js'),()=>import('./tranrus-ozh.js'),()=>import('./tranrus-nn.js'),()=>import('./tranrus-ne.js'),()=>import('./tranrus-tsya.js'),()=>import('./tranrus-verb.js'),()=>import('./tranrus-noun.js'),()=>import('./tranrus-adj.js'),()=>import('./tranrus-join.js'),()=>import('./tranrus-dictlow.js'),()=>import('./tranrus-dicthigh.js'),()=>import('./tranrus-odno.js'),()=>import('./tranrus-slozh.js'),()=>import('./tranrus-obr.js')
];
const cache=new Map();
export const allowed=grade=>TOPICS.filter(t=>t.grade<=Number(grade));
export function random(seed){let x=(Number(seed)>>>0)||1;return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};}
export function shuffle(a,rng){const b=[...a],r=typeof rng==='function'?rng:random(rng);for(let i=b.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;}
async function loadOne(id){if(cache.has(id))return cache.get(id);const i=TOPICS.findIndex(t=>t.id===id);if(i<0)throw Error('Выберите тему.');const a=(await modules[i]()).ITEMS;cache.set(id,a);return a;}
export async function pool(grade=9,topics='all'){
 if(!Number.isInteger(Number(grade))||grade<1||grade>9)throw Error('Выберите класс.');
 const allowedIds=allowed(grade).map(t=>t.id),ids=topics==='all'?allowedIds:Array.isArray(topics)?[...new Set(topics)]:[topics];
 if(!ids.length||ids.some(id=>!allowedIds.includes(id)))throw Error('Выберите изученные темы.');
 return (await Promise.all(ids.map(loadOne))).flat().filter(q=>q.grade<=Number(grade));
}
export function options(q,seed){return shuffle(q.options,seed);}
export function label(q,value){if(q.topic==='join')return value==='-'?'Через дефис':value===' '?'Раздельно':'Слитно';if(q.topic==='ne')return value==='не '?'НЕ раздельно':'НЕ слитно';return value===''?'Без буквы':value.toUpperCase();}
export function check(q,value){
 if(q.kind==='letters')return {valid:q.options.includes(value),correct:value===q.answer};
 if(!Array.isArray(value)||value.some(n=>!Number.isInteger(n)||n<0||n>=q.words.length-1)||new Set(value).size!==value.length)return {valid:false,correct:false};
 const a=[...value].sort((x,y)=>x-y);return {valid:true,correct:a.length===q.answer.length&&a.every((x,i)=>x===q.answer[i])};
}
export function dateKey(d=new Date()){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
export function tomorrow(date){const d=new Date(date+'T12:00:00');d.setDate(d.getDate()+1);return dateKey(d);}
export function progressStep(progress,q,correct,day=dateKey(),count=true){
 const p=progress[q.topic]||{done:0,right:0,weak:{}},weak={...p.weak};
 if(!correct)weak[q.id]={due:tomorrow(day),last:day};
 else if(weak[q.id]?.due<=day&&weak[q.id]?.last!==day)delete weak[q.id];
 return {...progress,[q.topic]:{done:p.done+(count?1:0),right:p.right+(count&&correct?1:0),weak}};
}
export function dueItems(items,progress,day=dateKey()){return items.filter(q=>{const r=progress[q.topic]?.weak?.[q.id];return r&&r.due<=day;});}
export function makeSeries(items,progress,day=dateKey(),seed=1,count=10){
 if(items.length<count)throw Error('Мало заданий. Выберите все изученные темы.');
 const due=shuffle(dueItems(items,progress,day),seed),ids=new Set(due.map(q=>q.id)),rest=shuffle(items.filter(q=>!ids.has(q.id)),seed+1);
 return [...due,...rest].slice(0,count);
}
export function session(main,items,seed=1){
 const r=random(seed),queue=main.map((q,i)=>({q,type:'main',number:i+1})),pending=[],seen=new Set(main.map(q=>q.id));let step=0,count=0,right=0,active=null,finished=false;
 function next(){
  if(active||finished)return active;
  const ix=pending.findIndex(x=>x.due<=step+1);if(ix>=0){active=pending.splice(ix,1)[0];return active;}
  if(queue.length){active=queue.shift();return active;}
  if(pending.length){let a=items.filter(q=>!seen.has(q.id));if(!a.length)a=items.filter(q=>!pending.some(x=>x.q.id===q.id));if(!a.length)a=items;const q=a[Math.floor(r()*a.length)];seen.add(q.id);active={q,type:'bridge'};return active;}
  finished=true;return null;
 }
 function answer(value){
  if(!active||finished)return null;const res=check(active.q,value);if(!res.valid)return null;
  step++;if(active.type==='main'){count++;if(res.correct)right++;}
  if(!res.correct)pending.push({q:active.q,type:'retry',number:active.number,due:step+4});
  const result={...active,correct:res.correct,step,count,right};active=null;return result;
 }
 return {next,answer,stop(){active=null;finished=true;},summary:()=>({step,count,right,total:main.length,finished,pending:pending.length})};
}
/** На месте пропуска: в теме «НЕ с частями речи» показываем «(не)знал»; длина черты зависит от самого длинного варианта, а не от ответа. */
export const gapText=q=>q.topic==='ne'?'(не)':'_'.repeat(Math.max(3,2*Math.max(...q.options.map(x=>x.length))));
export function printSelection(items,seed,count=15){if(items.length<count)throw Error('Недостаточно заданий для листа.');return shuffle(items,seed).slice(0,count);}
