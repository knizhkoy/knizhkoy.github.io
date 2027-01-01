import {SUBJECTS,TOPICS,FORMULAS,PROGRESSIONS,random,shuffle,grade} from './test9-meta.js';
import {calculate,atoms,balanceEquation,verifyQuestion} from './test9-calc.js';
export {SUBJECTS,TOPICS,FORMULAS,PROGRESSIONS,random,shuffle,grade,calculate,atoms,balanceEquation,verifyQuestion};
export const LETTERS=['А','Б','В','Г'];
const modules=[()=>import('./test9-q0.js'),()=>import('./test9-q1.js'),()=>import('./test9-q2.js'),()=>import('./test9-q3.js'),()=>import('./test9-q4.js'),()=>import('./test9-q5.js'),()=>import('./test9-q6.js'),()=>import('./test9-q7.js'),()=>import('./test9-q8.js')];
const cache=new Map();
async function subject(i){if(cache.has(i))return cache.get(i);const a=(await modules[i]()).QUESTIONS.map(verifyQuestion);cache.set(i,a);return a;}
export async function loadQuestions(s='0',topic='all'){
 if(s==='all')return (await Promise.all(modules.map((_,i)=>subject(i)))).flat();
 const i=Number(s);if(!Number.isInteger(i)||i<0||i>=modules.length)throw Error('Выберите предмет.');
 const a=await subject(i);return topic==='all'?a:a.filter(q=>q.topic===topic);
}
export function selectQuestions(pool,count=10,seed=1){if(![10,20].includes(count))throw Error('Выберите число вопросов.');if(pool.length<count)throw Error('В этой теме меньше '+count+' вопросов. Выберите 10 или «Всё вместе».');return shuffle(pool,seed).slice(0,count);}
export function answerQuestion(q,choice){if(!q||!Number.isInteger(choice)||choice<0||choice>3)throw Error('Выберите один вариант.');return choice===q.correct;}
export function result(questions,choices){if(questions.length!==choices.length)throw Error('Проверьте число ответов.');const wrong=questions.filter((q,i)=>choices[i]!==q.correct);const correct=questions.length-wrong.length;return {correct,total:questions.length,wrong,grade:questions.length?grade(correct,questions.length):null};}
export function variants(pool,count=10,number=1,seed=1){
 if(![10,20].includes(count)||!Number.isInteger(number)||number<1||number>4)throw Error('Выберите от 1 до 4 вариантов и 10 или 20 вопросов.');
 if(pool.length<count)throw Error('Недостаточно вопросов: выберите 10 или все темы.');
 const rand=random(seed),v=[];let remaining=shuffle(pool,rand);
 for(let i=0;i<number;i++){let current=[],ids=new Set();while(current.length<count){if(!remaining.length)remaining=shuffle(pool,rand).filter(q=>!ids.has(q.id));const q=remaining.shift();if(ids.has(q.id))continue;current.push(q);ids.add(q.id);}v.push(current);}
 return {variants:v,repeated:count*number>pool.length};
}
