// Банк самостоятельных вопросов и расчёт генетических задач.
export const TEMY = [
 ['cell','Клетка'],['plant_structure','Растения: строение'],['plant_life','Растения: жизнь'],['micro','Грибы и бактерии'],
 ['invertebrates','Животные: беспозвоночные'],['vertebrates','Животные: позвоночные'],['movement','Человек: опора и движение'],['blood','Человек: кровь и дыхание'],
 ['nutrition','Человек: питание и обмен'],['nerves','Человек: нервы и чувства'],['genetics','Генетика'],['ecology','Экология и эволюция']
];
const loaders = {
 cell:()=>import('./testbio-cell.js'),plant_structure:()=>import('./testbio-plant_structure.js'),plant_life:()=>import('./testbio-plant_life.js'),micro:()=>import('./testbio-micro.js'),
 invertebrates:()=>import('./testbio-invertebrates.js'),vertebrates:()=>import('./testbio-vertebrates.js'),movement:()=>import('./testbio-movement.js'),blood:()=>import('./testbio-blood.js'),
 nutrition:()=>import('./testbio-nutrition.js'),nerves:()=>import('./testbio-nerves.js'),genetics:()=>import('./testbio-genetics.js'),ecology:()=>import('./testbio-ecology.js')
};
export const shuffle=(a,r=Math.random)=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;};
const alleles=g=>g.match(/Aa|AA|aa|Bb|BB|bb/g);
function splitGen(g){
 if(!/^(AA|Aa|aa)(BB|Bb|bb)?$/.test(g))throw new Error('Запишите генотип, например Аа или АаВв.');
 return alleles(g);
}
export function gamety(g){
 return splitGen(g).reduce((s,p)=>s.flatMap(x=>[...new Set(p)].map(y=>x+y)),['']);
}
export function crossing(g1,g2){
 const a=gamety(g1),b=gamety(g2);
 if(a[0].length!==b[0].length)throw new Error('У родителей должно быть одинаковое число генов.');
 const cells=a.flatMap(x=>b.map(y=>[...x].map((z,i)=>[z,y[i]].sort().join('')).join('')));
 const count=Object.create(null),phen=Object.create(null);
 for(const c of cells){count[c]=(count[c]||0)+1;const p=splitGen(c).map(t=>t[0]===t[0].toUpperCase()?'D':'R').join('');phen[p]=(phen[p]||0)+1;}
 return {a,b,cells,count,phen,total:cells.length};
}
const rus=g=>String(g).replace(/[AaBb]/g,c=>({A:'А',a:'а',B:'В',b:'в'})[c]);
const fraction=(n,d)=>{const gcd=(x,y)=>y?gcd(y,x%y):x;const g=gcd(n,d);return d/g===1?String(n/g):String(n/g)+'/'+String(d/g);};
export function genetic(a,b,target,phen=false){
 const r=crossing(a,b);const n=(phen?r.phen[target]:r.count[target])||0;
 return {...r,n,answer:fraction(n,r.total)};
}
const pairs=[
 ['Aa','Aa','aa',false],['Aa','aa','aa',false],['AA','aa','Aa',false],['AA','Aa','aa',false],
 ['Aa','Aa','D',true],['AaBb','AaBb','RR',true],['AaBb','AaBb','DD',true],['AaBb','aabb','DR',true],
 ['AABb','aaBb','AaBb',false],['AaBB','AaBb','aaBB',false]
];
export function genetics(){
 return pairs.map(([a,b,t,ph])=>{
  const r=genetic(a,b,t,ph),labels={D:'доминантным признаком',R:'рецессивным признаком',RR:'двумя рецессивными признаками',DD:'двумя доминантными признаками',DR:'первым доминантным и вторым рецессивным признаком'};
  const target=ph?'с '+labels[t]:'с генотипом '+rus(t);
  const conditions=a.length>2 ? (ph?' Гены независимы, доминирование полное.':' Гены наследуются независимо.') : (ph?' Доминирование полное.':'');
  const q='Скрещены '+rus(a)+' и '+rus(b)+'.'+conditions+' Какова доля потомков '+target+'?';
  const pool=a.length===2?['0','1','1/2','1/4','3/4']:['0','1','1/2','1/4','3/4','1/16','9/16','3/16','1/8','3/8'];
  const alternatives=pool.filter(x=>x!==r.answer);
  // Варианты составлены из долей, достижимых в других скрещиваниях.
  const bad=alternatives.sort((x,y)=>Math.abs(Number(x.split('/')[0])/Number(x.split('/')[1]||1)-r.n/r.total)-Math.abs(Number(y.split('/')[0])/Number(y.split('/')[1]||1)-r.n/r.total)).slice(0,3);
  return [q,r.answer,...bad,'Число сочетаний гамет: '+r.total+'. Подходящих: '+r.n+'. Доля = '+r.answer+'.'];
 });
}
function makeQuestion(row,tema,i){
 const t=TEMY.findIndex(x=>x[0]===tema),j=(i+t)%4;
 const [q,correct,...a]=row,exp=a.pop();a.splice(j,0,correct);
 return {id:tema+'-'+(i+1),tema,q,options:a,answer:j,exp};
}
export async function loadTopic(tema){
 if(!loaders[tema])throw new Error('Выберите тему.');
 const {default:rows}=await loaders[tema]();
 return (tema==='genetics'?[...rows,...genetics()]:rows).map((row,i)=>makeQuestion(row,tema,i));
}
export async function loadBank(tema){
 if(tema==='all')return (await Promise.all(TEMY.map(x=>loadTopic(x[0])))).flat();
 return loadTopic(tema);
}
export function takeQuestions(bank,n,r=Math.random){
 if(!Array.isArray(bank)||!Number.isInteger(n)||n<1||n>bank.length)throw new Error('Недостаточно вопросов.');
 return shuffle(bank,r).slice(0,n).map(x=>{const a=shuffle(x.options,r);return {...x,options:a,answer:a.indexOf(x.options[x.answer])};});
}
export function grade(correct,total){
 if(!total||!Number.isInteger(correct)||!Number.isInteger(total)||correct<0||correct>total)throw new Error('Проверьте число ответов.');
 const score=correct/total;
 return score>=.9?5:score>=.7?4:score>=.5?3:2;
}
export function review(questions,answers){
 if(!Array.isArray(questions)||!Array.isArray(answers))throw new Error('Не удалось проверить ответы.');
 const errors=questions.filter((x,i)=>answers[i]!==x.answer);const correct=questions.length-errors.length;
 return {correct,total:questions.length,errors,grade:questions.length?grade(correct,questions.length):null};
}
export const printGenotype=rus;
