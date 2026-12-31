// Пасьянс «Паук»: 104 разные карты (id 0–103). Состояние не меняется при ходе.
export const LEVELS=[1,2,4];
export const RANKS=['','Т','2','3','4','5','6','7','8','9','10','В','Д','К'];
export const SUIT_NAMES=['пики','червы','трефы','бубны'];
export const rank=id=>id%13+1;
export const suit=(id,level)=>Math.floor(id/13)%level;
export const validSeed=n=>Number.isInteger(n)&&n>=1&&n<=4294967295;
export function rng(seed){let x=seed>>>0;return n=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)%n;};}
export function startGame(seed,level=1){
 if(!validSeed(seed)||!LEVELS.includes(level))throw Error('Неверный номер или число мастей.');
 const random=rng(seed),a=Array.from({length:104},(_,i)=>i);
 for(let i=103;i>0;i--){const j=random(i+1);[a[i],a[j]]=[a[j],a[i]];}
 const columns=Array.from({length:10},(_,i)=>{const cards=a.splice(0,i<4?6:5);return {cards,hidden:cards.length-1};});
 return {seed,level,columns,stock:a,completed:[],moves:0};
}
function copy(s){return {...s,columns:s.columns.map(c=>({cards:c.cards.slice(),hidden:c.hidden})),stock:s.stock.slice(),completed:s.completed.map(a=>a.slice())};}
export function isRun(s,col,index){
 const c=s.columns[col];if(!c||!Number.isInteger(index)||index<c.hidden||index>=c.cards.length)return false;
 for(let i=index;i<c.cards.length-1;i++)if(rank(c.cards[i])!==rank(c.cards[i+1])+1||suit(c.cards[i],s.level)!==suit(c.cards[i+1],s.level))return false;return true;
}
export function canMove(s,from,index,to){
 if(!Number.isInteger(from)||!Number.isInteger(to)||from===to||from<0||from>=10||to<0||to>=10||!isRun(s,from,index)||s.completed.length===8)return false;
 const dst=s.columns[to].cards;return !dst.length||rank(dst[dst.length-1])===rank(s.columns[from].cards[index])+1;
}
function reveal(c){if(c.cards.length&&c.hidden>=c.cards.length)c.hidden=c.cards.length-1;if(!c.cards.length)c.hidden=0;}
function sweep(s){
 for(const c of s.columns){
  while(c.cards.length-c.hidden>=13){
   const i=c.cards.length-13,a=c.cards.slice(i),m=suit(a[0],s.level);
   if(!a.every((id,j)=>rank(id)===13-j&&suit(id,s.level)===m))break;
   s.completed.push(c.cards.splice(i,13));reveal(c);
  }
 }
}
export function move(s,from,index,to){
 if(!canMove(s,from,index,to))return null;
 const n=copy(s),a=n.columns[from],b=n.columns[to];b.cards.push(...a.cards.splice(index));reveal(a);n.moves++;sweep(n);return n;
}
export const canDeal=s=>s.stock.length>=10&&s.columns.every(c=>c.cards.length>0)&&s.completed.length<8;
export function deal(s){
 if(!canDeal(s))return null;
 const n=copy(s);for(let i=0;i<10;i++)n.columns[i].cards.push(n.stock.shift());n.moves++;sweep(n);return n;
}
export function applyAction(s,a){if(!Array.isArray(a))return null;if(a.length===1&&a[0]==='d')return deal(s);if(a.length===3)return move(s,a[0],a[1],a[2]);return null;}
export function possibleMoves(s){
 const out=[];for(let from=0;from<10;from++){
  const c=s.columns[from];for(let i=c.cards.length-1;i>=c.hidden;i--){if(!isRun(s,from,i))break;for(let to=0;to<10;to++)if(canMove(s,from,i,to))out.push([from,i,to]);}
 }return out;
}
export function cardCount(s){return s.stock.length+s.columns.reduce((a,c)=>a+c.cards.length,0)+s.completed.reduce((a,c)=>a+c.length,0);}
export function validState(s){
 if(!s||!validSeed(s.seed)||!LEVELS.includes(s.level)||!Number.isInteger(s.moves)||s.moves<0||!Array.isArray(s.columns)||s.columns.length!==10||!Array.isArray(s.stock)||s.stock.length%10||s.stock.length>50||!Array.isArray(s.completed)||s.completed.length>8)return false;
 const all=[...s.stock];for(const c of s.columns){if(!c||!Array.isArray(c.cards)||!Number.isInteger(c.hidden)||c.hidden<0||c.hidden>Math.max(0,c.cards.length-1))return false;all.push(...c.cards);}
 for(const a of s.completed){if(!Array.isArray(a)||a.length!==13||!a.every((v,i)=>rank(v)===13-i&&suit(v,s.level)===suit(a[0],s.level)))return false;all.push(...a);}
 return all.length===104&&all.every(v=>Number.isInteger(v)&&v>=0&&v<104)&&new Set(all).size===104;
}
export function replay(seed,level,actions){
 if(!Array.isArray(actions))return null;let s;try{s=startGame(seed,level);}catch{return null;}
 for(const a of actions){s=applyAction(s,a);if(!s)return null;}return validState(s)?s:null;
}
export function score(s){
 let v=s.completed.length*1550;for(const c of s.columns){v-=c.hidden*80;if(!c.cards.length){v+=95;continue;}let contiguous=1;
 for(let i=c.hidden;i<c.cards.length-1;i++){
  const a=c.cards[i],b=c.cards[i+1];if(rank(a)===rank(b)+1){v+=suit(a,s.level)===suit(b,s.level)?25:6;}else v-=4;
 }
 for(let i=c.cards.length-2;i>=c.hidden;i--){const a=c.cards[i],b=c.cards[i+1];if(rank(a)!==rank(b)+1||suit(a,s.level)!==suit(b,s.level))break;contiguous++;}
 v+=contiguous*contiguous*1.3;
 }
 return v;
}
// Эквивалентность для поиска: в столбцах одинаковые масть и ранг взаимозаменяемы.
export function searchKey(s){return s.stock.length+'|'+s.completed.length+'|'+s.columns.map(c=>c.hidden+':'+c.cards.map(v=>rank(v)+13*suit(v,s.level)).join(',')).sort().join('|');}
export function hint(s){
 const a=possibleMoves(s);if(!a.length)return canDeal(s)?['d']:null;
 const base=score(s), choices=a.map(m=>({m,n:move(s,...m)})).filter(z=>searchKey(z.n)!==searchKey(s)).sort((u,v)=>score(v.n)-score(u.n));
 if(choices.length&&score(choices[0].n)>base)return choices[0].m;
 return canDeal(s)?['d']:choices[0]?.m??a[0];
}
export const EMPTY_STATS=()=>({'1':{started:0,won:0},'2':{started:0,won:0},'4':{started:0,won:0}});
// Один атомарный объект: журнал ходов, статистика и параметры. Проверка при чтении.
export function newSession(seed,level,stats=EMPTY_STATS(),prefs={large:false,four:false}){
 const state=startGame(seed,level),counts=Object.fromEntries(LEVELS.map(l=>[l,{...stats[l]}]));counts[level].started++;
 return {version:1,seed,level,actions:[],elapsed:0,wonReported:false,stats:counts,prefs:{large:Boolean(prefs.large),four:Boolean(prefs.four)},state};
}
export function commit(s,a){
 const n=applyAction(s.state,a);if(!n)return null;
 const r={...s,actions:[...s.actions,a.slice()],state:n};
 if(n.completed.length===8&&!r.wonReported){r.wonReported=true;r.stats={...r.stats,[r.level]:{...r.stats[r.level],won:r.stats[r.level].won+1}};}return r;
}
export function undoSession(s){if(!s.actions.length)return null;const a=s.actions.slice(0,-1),state=replay(s.seed,s.level,a);return state?{...s,actions:a,state}:null;}
export function writeSession(s){const {state,...rest}=s;return JSON.stringify(rest);}
export function readSession(text){
 try{
  const s=JSON.parse(text);if(!s||s.version!==1||!validSeed(s.seed)||!LEVELS.includes(s.level)||!Array.isArray(s.actions)||!Number.isSafeInteger(s.elapsed)||s.elapsed<0||typeof s.wonReported!=='boolean'||!s.stats||!s.prefs||typeof s.prefs.large!=='boolean'||typeof s.prefs.four!=='boolean')return null;
  for(const l of LEVELS){const n=s.stats[l];if(!n||!Number.isSafeInteger(n.started)||!Number.isSafeInteger(n.won)||n.started<0||n.won<0||n.won>n.started)return null;}
  if(s.stats[s.level].started<1)return null;
  const state=replay(s.seed,s.level,s.actions);if(!state||state.completed.length===8&&!s.wonReported)return null;
  return {...s,state};
 }catch{return null;}
}
