// Чистые функции выбора, проверки и тренировки.
import { WORKS, THEORY_COUNT } from './testlit-proizvedeniya.js';
export {WORKS};
export const GRADES=['all','5','6','7','8','9','10','11','theory'];
const LOAD={'5':()=>import('./testlit-5.js'),'6':()=>import('./testlit-6.js'),'7':()=>import('./testlit-7.js'),'8':()=>import('./testlit-8.js'),'9':()=>import('./testlit-9.js'),'10':()=>import('./testlit-10.js'),'11':()=>import('./testlit-11.js'),theory:()=>import('./testlit-theory.js')};
export function works(grade='all'){return grade==='all'?WORKS:WORKS.filter(w=>String(w.grade)===String(grade))}
export async function bank(grade='all',topic='all'){
 if(topic!=='all'){
   const w=WORKS.find(w=>w.id===topic);if(!w||grade!=='all'&&String(w.grade)!==String(grade))throw Error('Выберите произведение');return (await LOAD[String(w.grade)]()).VOPROSY.filter(q=>q.work===w.id);
 }
 if(grade==='all') return (await Promise.all(Object.values(LOAD).map(f=>f()))).flatMap(m=>m.VOPROSY);
 if(!LOAD[grade])throw Error('Выберите класс');return (await LOAD[grade]()).VOPROSY;
}
export const letters=['А','Б','В','Г'];
export function shuffle(a,rng=Math.random){const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b}
export function select(pool,count,rng){return shuffle(pool,rng).slice(0,Math.max(0,Math.min(pool.length,Math.trunc(count)||0)))}
export function variants(pool,count,num,rng=Math.random){
 if(!Number.isInteger(count)||count<1||count>pool.length||!Number.isInteger(num)||num<1||num>4)throw Error('Выберите число вопросов и вариантов');
 const seq=shuffle(pool,rng);return Array.from({length:num},(_,i)=>shuffle(Array.from({length:count},(_,j)=>seq[(i*count+j)%seq.length]),rng));
}
export function mark(correct,total){
 if(!Number.isInteger(correct)||!Number.isInteger(total)||correct<0||correct>total||total<1)return null;
 if(correct*100>=total*90)return 5;if(correct*100>=total*70)return 4;if(correct*100>=total*50)return 3;return 2;
}
export const right=(q,i)=>q.correct===i;
export function result(qs,answers){const bad=qs.filter((q,i)=>!right(q,answers[i]));return {correct:qs.length-bad.length,total:qs.length,bad,mark:mark(qs.length-bad.length,qs.length)}}
export const seconds=(end,now)=>Math.max(0,Math.ceil((end-now)/1000));
export function titleBy(id){return WORKS.find(w=>w.id===id)?.title||'Теория литературы'}
export function counts(grade,topic){return topic!=='all'?(WORKS.find(w=>w.id===topic)?.count||0):grade==='theory'?THEORY_COUNT:works(grade).reduce((a,b)=>a+b.count,0)+(grade==='all'?THEORY_COUNT:0)}
export async function cards(){return (await import('./testlit-kartochki.js')).KARTOCHKI}
