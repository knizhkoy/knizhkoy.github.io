import {TOPICS,FORMULAS,fmt,nb,random,shuffle,grade} from './testfiz-meta.js';
import {calc,practice,acceptNumber,RULES} from './testfiz-calc.js';
export {TOPICS,FORMULAS,fmt,nb,random,shuffle,grade,calc,practice,acceptNumber,RULES};
export const LETTERS=['А','Б','В','Г'];
const modules=[
 ()=>import('./testfiz-q0.js'),()=>import('./testfiz-q1.js'),()=>import('./testfiz-q2.js'),()=>import('./testfiz-q3.js'),()=>import('./testfiz-q4.js'),()=>import('./testfiz-q5.js'),()=>import('./testfiz-q6.js'),()=>import('./testfiz-q7.js'),()=>import('./testfiz-q8.js'),()=>import('./testfiz-q9.js'),()=>import('./testfiz-q10.js'),()=>import('./testfiz-q11.js')
];
export async function loadQuestions(topic='all',klass='all'){
 let a;if(topic==='all')a=(await Promise.all(modules.map(f=>f()))).flatMap(m=>m.QUESTIONS);
 else{const i=Number(topic);if(!Number.isInteger(i)||i<0||i>=modules.length)throw Error('Выберите тему.');a=(await modules[i]()).QUESTIONS;}
 if(klass!=='all'){const k=Number(klass);if(![7,8,9,10,11].includes(k))throw Error('Выберите класс.');a=a.filter(q=>q.grade<=k);}
 return a.map(q=>{if(!q.meta)return q;const {topic,rule,seed,j}=q.meta,r=calc(topic,rule,seed,j);const options=[...q.options];options[q.correct]=r.answer;if(new Set(options).size!==4)throw Error('Повтор вариантов в расчёте.');return {...q,options,explain:r.explain};});
}
export function selectQuestions(pool,count=10,seed=1){if(![10,20,30].includes(count))throw Error('Выберите число вопросов.');if(pool.length<count)throw Error('Для этой темы и класса вопросов не хватает. Выберите «Все классы» или 10 вопросов.');return shuffle(pool,seed).slice(0,count);}
export function answerQuestion(q,choice){if(!q||!Number.isInteger(choice)||choice<0||choice>3)throw Error('Выберите один вариант.');return choice===q.correct;}
export function result(questions,choices){if(questions.length!==choices.length||!questions.length)throw Error('Проверьте число ответов.');const wrong=questions.filter((q,i)=>choices[i]!==q.correct);const correct=questions.length-wrong.length;return {correct,total:questions.length,wrong,grade:grade(correct,questions.length)};}
export function variants(pool,count=10,number=1,seed=1){
 if(![10,20].includes(count)||!Number.isInteger(number)||number<1||number>4)throw Error('Выберите от 1 до 4 вариантов и 10 или 20 вопросов.');
 if(pool.length<count)throw Error('Для этой темы и класса вопросов не хватает. Выберите «Все классы» или 10 вопросов.');
 const rand=random(seed),v=[];let remaining=shuffle(pool,rand),usedAll=new Set();
 for(let i=0;i<number;i++){
  let current=[],ids=new Set();
  while(current.length<count){
   if(!remaining.length){remaining=shuffle(pool,rand).filter(q=>!ids.has(q.id));usedAll.clear();}
   const q=remaining.shift();
   if(!q||ids.has(q.id))continue;
   current.push(q);ids.add(q.id);usedAll.add(q.id);
  }
  v.push(current);
 }
 return {variants:v,repeated:count*number>pool.length};
}
