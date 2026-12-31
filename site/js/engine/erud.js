export const AREAS=Object.freeze({history:'История',geography:'География',nature:'Природа',science:'Наука и техника',literature:'Литература',art:'Искусство и музыка',russian:'Русский язык',cinema:'Кино и театр',sport:'Спорт',home:'Быт и кухня'});
export const LEVELS=['Все уровни','Лёгкий','Средний','Трудный'];
const LOAD={history:()=>import('./erud-bank-history.js'),geography:()=>import('./erud-bank-geography.js'),nature:()=>import('./erud-bank-nature.js'),science:()=>import('./erud-bank-science.js'),literature:()=>import('./erud-bank-literature.js'),art:()=>import('./erud-bank-art.js'),russian:()=>import('./erud-bank-russian.js'),cinema:()=>import('./erud-bank-cinema.js'),sport:()=>import('./erud-bank-sport.js'),home:()=>import('./erud-bank-home.js')};
export async function bank(area='all',level=0){
 if(area!=='all'&&!LOAD[area])throw Error('Выберите область.');
 if(![0,1,2,3].includes(Number(level)))throw Error('Выберите уровень.');
 const modules=await Promise.all((area==='all'?Object.values(LOAD):[LOAD[area]]).map(f=>f()));
 return modules.flatMap(m=>m.default).filter(q=>!Number(level)||q.level===Number(level));
}
export function rng(seed){let a=Number(seed)>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};}
export function shuffle(values,random=Math.random){let a=values.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
export function dayNumber(date=new Date()){return Math.floor(date.getTime()/86400000);}
export function remix(q,r){let a=shuffle(q.v.map((v,i)=>({v,i})),r);return {...q,v:a.map(o=>o.v),a:a.findIndex(o=>o.i===q.a)};}
export function selectQuestions(pool,n,seed=Date.now(),balance=true){
 if(!Number.isInteger(n)||n<1||n>pool.length)throw Error('В этой области недостаточно вопросов. Выберите меньше вопросов или все уровни.');
 let r=rng(seed),out=[];
 if(balance){
  const stacks=shuffle(Object.keys(AREAS),r).map(k=>shuffle(pool.filter(q=>q.area===k),r)).filter(a=>a.length);
  while(out.length<n){for(const s of stacks){if(s.length&&out.length<n)out.push(s.pop());}}
 }else out=shuffle(pool,r).slice(0,n);
 return shuffle(out,r).map(q=>remix(q,r));
}
export function variants(pool,n,count,seed=Date.now()){
 if(!Number.isInteger(count)||count<1||count>4||!Number.isInteger(n)||n<1||n>pool.length)throw Error('Выберите меньше вопросов или все уровни.');
 let r=rng(seed), remaining=shuffle(pool,r),out=[];
 for(let k=0;k<count;k++){
  let picked=remaining.splice(0,n),ids=new Set(picked.map(q=>q.id));
  if(picked.length<n){remaining=shuffle(pool.filter(q=>!ids.has(q.id)),r);picked.push(...remaining.splice(0,n-picked.length));}
  out.push(picked.map(q=>remix(q,r)));
 }return out;
}
export function score(qs,answers){
 let total=qs.length,right=0,area={},mistakes=[];
 qs.forEach((q,i)=>{let a=area[q.area]??={right:0,total:0};a.total++;if(answers[i]===q.a){right++;a.right++;}else mistakes.push(q);});
 let text=right===total?'Все ответы верны. Хорошая возможность попробовать другую область.':right*4>=3*total?'Много верных ответов. Можно разобрать оставшиеся вопросы.':right*2>=total?'Вы знаете немало. Посмотрите пояснения и попробуйте ещё раз.':'Узнайте ответы на новые вопросы и возвращайтесь к ним позже.';
 return {total,right,area,mistakes,text};
}
export function streak(previous,day){
 if(!previous||!Number.isInteger(previous.day)||!Number.isInteger(previous.n)||previous.n<1)return {day,n:1};
 if(previous.day===day)return {day,n:previous.n};
 return {day,n:previous.day===day-1?previous.n+1:1};
}
export function remaining(start,now=Date.now()){return Math.max(0,Math.ceil((start+60000-now)/1000));}
