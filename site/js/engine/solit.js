// Четыре пасьянса: все состояния неизменяемы, идентификаторы карт 0–51.
export const TYPES=['free','pyramid','golf','peaks'];
export const NAMES={free:'Свободная ячейка',pyramid:'Пирамида',golf:'Гольф',peaks:'Три вершины'};
export const RANKS=['','Т','2','3','4','5','6','7','8','9','10','В','Д','К'];
export const SUITS=['червы','бубны','трефы','пики'];
export const rank=x=>x%13+1,suit=x=>Math.floor(x/13),red=x=>suit(x)<2;
export const cardName=x=>RANKS[rank(x)]+', '+SUITS[suit(x)];
export const validSeed=n=>Number.isInteger(n)&&n>=1&&n<=4294967295;
export function rng(seed){let x=seed>>>0;return n=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)%n;};}
function deck(seed){const a=Array.from({length:52},(_,i)=>i),r=rng(seed);for(let i=51;i>0;i--){const j=r(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
// Индексы пирамиды: семь рядов (1, 2, …, 7); три вершины: 3, 6, 9, 10.
export const PYRAMID_COVERS=Array.from({length:28},(_,i)=>{let r=0;while((r+1)*(r+2)/2<=i)r++;return r===6?[]:[i+r+1,i+r+2];});
export const PEAKS_COVERS=Array.from({length:28},(_,i)=>{
 if(i<3)return [3+2*i,4+2*i];
 if(i<9){const j=i-3;return [9+Math.floor(j/2)*3+j%2,10+Math.floor(j/2)*3+j%2];}
 if(i<18)return [18+i-9,19+i-9];return [];
});
export function start(type,seed){
 if(!TYPES.includes(type)||!validSeed(seed))throw Error('Неверный пасьянс или номер.');
 const a=deck(seed),base={type,seed,moves:0};
 if(type==='free'){const cols=Array.from({length:8},()=>[]);a.forEach((v,i)=>cols[i%8].push(v));return {...base,cols,cells:Array(4).fill(null),home:[0,0,0,0]};}
 if(type==='golf')return {...base,cols:Array.from({length:7},()=>a.splice(0,5)),stock:a.slice(1),waste:[a[0]]};
 const table=a.splice(0,28);return type==='pyramid'?{...base,table,stock:a,waste:[],removed:[],pass:1}:{...base,table,stock:a.slice(1),waste:[a[0]]};
}
export const top=a=>a.length?a[a.length-1]:null;
const index=(n,len)=>Number.isInteger(n)&&n>=0&&n<len;
export function freeRun(s,c,i){
 if(s.type!=='free'||!index(c,8)||!index(i,s.cols[c].length))return false;
 const a=s.cols[c];for(let j=i;j<a.length-1;j++)if(rank(a[j])!==rank(a[j+1])+1||red(a[j])===red(a[j+1]))return false;return true;
}
export function maxTransfer(s,to){const f=s.cells.filter(c=>c===null).length,e=s.cols.filter((a,i)=>!a.length&&i!==to).length;return (f+1)*2**e;}
export function canFree(s,a){
 if(!Array.isArray(a)||a.length!==5)return false;const [t,c,i,d,j]=a;let list;
 if(t==='c'){if(!freeRun(s,c,i))return false;list=s.cols[c].slice(i);}
 else if(t==='x'){if(!index(c,4)||i!==0||s.cells[c]===null)return false;list=[s.cells[c]];}else return false;
 if(d==='c'){if(!index(j,8)||t==='c'&&j===c)return false;const z=top(s.cols[j]);return list.length<=maxTransfer(s,j)&&(z===null||rank(z)===rank(list[0])+1&&red(z)!==red(list[0]));}
 if(d==='x')return index(j,4)&&!(t==='x'&&c===j)&&list.length===1&&s.cells[j]===null;
 if(d==='h')return index(j,4)&&list.length===1&&suit(list[0])===j&&rank(list[0])===s.home[j]+1;
 return false;
}
function freeMove(s,a){if(!canFree(s,a))return null;const [t,c,i,d,j]=a,n={...s,cols:s.cols.map(a=>a.slice()),cells:s.cells.slice(),home:s.home.slice(),moves:s.moves+1},list=t==='c'?n.cols[c].splice(i):[n.cells[c]];if(t==='x')n.cells[c]=null;if(d==='c')n.cols[j].push(...list);else if(d==='x')n.cells[j]=list[0];else n.home[j]++;return n;}
export function exposed(s,i){const covers=s.type==='pyramid'?PYRAMID_COVERS:PEAKS_COVERS;return index(i,s.table.length)&&s.table[i]!==null&&covers[i].every(j=>s.table[j]===null);}
function pyrCard(s,i){return i===28?top(s.waste):exposed(s,i)?s.table[i]:null;}
function pyramid(s,a){
 const n={...s,table:s.table.slice(),stock:s.stock.slice(),waste:s.waste.slice(),removed:s.removed.slice(),moves:s.moves+1};
 if(a.length===1&&a[0]==='d'){
  if(n.stock.length)n.waste.push(n.stock.shift());else if(n.waste.length&&n.pass<3){n.stock=n.waste.slice();n.waste=[];n.pass++;}else return null;return n;
 }
 if(a.length<1||a.length>2||a.some(i=>!Number.isInteger(i)||i<0||i>28)||new Set(a).size!==a.length)return null;
 const v=a.map(i=>pyrCard(s,i));if(v.some(x=>x===null))return null;
 if(a.length===1?rank(v[0])!==13:rank(v[0])+rank(v[1])!==13)return null;
 a.forEach((i,j)=>{if(i===28)n.waste.pop();else n.table[i]=null;n.removed.push(v[j]);});return n;
}
export function adjacent(a,b,wrap=false){return Math.abs(rank(a)-rank(b))===1||wrap&&Math.abs(rank(a)-rank(b))===12;}
export function won(s){return s.type==='free'?s.home.every(v=>v===13):s.type==='golf'?s.cols.every(a=>!a.length):s.table.every(v=>v===null);}
export function apply(s,a){
 if(!Array.isArray(a)||won(s))return null;
 if(s.type==='free')return freeMove(s,a);
 if(s.type==='pyramid')return pyramid(s,a);
 if(a.length!==1)return null;
 const n={...s,stock:s.stock.slice(),waste:s.waste.slice(),moves:s.moves+1};
 if(a[0]==='d'){if(!s.stock.length)return null;n.waste.push(n.stock.shift());return n;}
 if(s.type==='golf'){const i=a[0];if(!index(i,7)||!s.cols[i].length||!adjacent(top(s.cols[i]),top(s.waste)))return null;n.cols=s.cols.map(a=>a.slice());n.waste.push(n.cols[i].pop());return n;}
 if(s.type==='peaks'){const i=a[0];if(!exposed(s,i)||!adjacent(s.table[i],top(s.waste),true))return null;n.table=s.table.slice();n.waste.push(n.table[i]);n.table[i]=null;return n;}
 return null;
}
export function moves(s){
 if(won(s))return [];
 const a=[];
 if(s.type==='free'){
  const emptyCell=s.cells.indexOf(null);
  for(let c=0;c<8;c++)for(let i=s.cols[c].length-1;i>=0;i--){if(!freeRun(s,c,i))break;const v=s.cols[c][i],m=['c',c,i];
   if(i===s.cols[c].length-1){if(rank(v)===s.home[suit(v)]+1)a.push([...m,'h',suit(v)]);if(emptyCell>=0)a.push([...m,'x',emptyCell]);}
   for(let j=0;j<8;j++)if(canFree(s,[...m,'c',j]))a.push([...m,'c',j]);
  }
  for(let c=0;c<4;c++){const v=s.cells[c];if(v===null)continue;const m=['x',c,0];if(rank(v)===s.home[suit(v)]+1)a.push([...m,'h',suit(v)]);for(let j=0;j<8;j++)if(canFree(s,[...m,'c',j]))a.push([...m,'c',j]);}
  return a;
 }
 if(s.type==='pyramid'){
  const ids=Array.from({length:28},(_,i)=>i).filter(i=>exposed(s,i));if(s.waste.length)ids.push(28);
  ids.forEach((i,j)=>{const r=rank(pyrCard(s,i));if(r===13)a.push([i]);else for(let k=j+1;k<ids.length;k++)if(r+rank(pyrCard(s,ids[k]))===13)a.push([i,ids[k]]);});
  if(s.stock.length||s.waste.length&&s.pass<3)a.push(['d']);return a;
 }
 if(s.type==='golf')s.cols.forEach((c,i)=>{if(c.length&&adjacent(top(c),top(s.waste)))a.push([i]);});
 else s.table.forEach((v,i)=>{if(exposed(s,i)&&adjacent(v,top(s.waste),true))a.push([i]);});
 if(s.stock.length)a.push(['d']);return a;
}
export function cards(s){
 if(s.type==='free')return [...s.cols.flat(),...s.cells.filter(c=>c!==null),...s.home.flatMap((n,j)=>Array.from({length:n},(_,i)=>j*13+i))];
 if(s.type==='golf')return [...s.cols.flat(),...s.stock,...s.waste];
 return [...s.table.filter(c=>c!==null),...s.stock,...s.waste,...(s.removed||[])];
}
export function validState(s){try{if(!s||!TYPES.includes(s.type)||!validSeed(s.seed)||!Number.isSafeInteger(s.moves)||s.moves<0)return false;const a=cards(s);return a.length===52&&a.every(c=>Number.isInteger(c)&&c>=0&&c<52)&&new Set(a).size===52;}catch{return false;}}
export function replay(type,seed,actions){let s;try{s=start(type,seed);}catch{return null;}if(!Array.isArray(actions))return null;for(const a of actions){s=apply(s,a);if(!s)return null;}return validState(s)?s:null;}
export function finish(s){if(s.type!=='free')return null;const a=[];let n=s;while(!won(n)){const m=moves(n).find(a=>a[3]==='h');if(!m)return null;n=apply(n,m);a.push(m);}return a;}
export const key=s=>{if(s.type==='free')return s.home.join(',')+'|'+s.cells.filter(x=>x!==null).sort((a,b)=>a-b).join(',')+'|'+s.cols.map(c=>c.join(',')).sort().join(';');
 if(s.type==='pyramid')return s.table.map(c=>c===null?'0':'1').join('')+'|'+s.pass+'|'+s.stock.join(',')+'|'+s.waste.join(',');
 if(s.type==='golf')return s.cols.map(c=>c.length).join(',')+'|'+s.stock.length+'|'+rank(top(s.waste));
 return s.table.map(c=>c===null?'0':'1').join('')+'|'+s.stock.length+'|'+rank(top(s.waste));};
export function evaluate(s){
 if(s.type==='free'){
  let v=s.home.reduce((a,b)=>a+b,0)*90+s.cells.filter(a=>a===null).length*15+s.cols.filter(a=>!a.length).length*28;
  for(const a of s.cols){for(let i=0;i<a.length-1;i++)if(rank(a[i])===rank(a[i+1])+1&&red(a[i])!==red(a[i+1]))v+=7;else v-=2;const low=a.findIndex(c=>rank(c)===s.home[suit(c)]+1);if(low>=0)v-=3*(a.length-low-1);}return v;
 }
 const left=s.type==='golf'?s.cols.reduce((n,a)=>n+a.length,0):s.table.filter(c=>c!==null).length;
 const avail=s.type==='golf'?s.cols.filter(a=>a.length).length:s.table.filter((v,i)=>exposed(s,i)).length;
 return -left*60+avail*5+s.stock.length*2+(s.type==='pyramid'?(3-s.pass)*3:0);
}
export function hint(s){const a=moves(s);if(!a.length)return null;const base=key(s);return a.map(m=>({m,n:apply(s,m)})).filter(o=>key(o.n)!==base).sort((a,b)=>evaluate(b.n)-evaluate(a.n))[0]?.m??a[0];}
export const emptyStats=()=>Object.fromEntries(TYPES.map(t=>[t,{started:0,won:0}]));
export function createAttempt(type,seed){return {type,seed,actions:[],elapsed:0,reported:false,state:start(type,seed)};}
export function play(attempt,a){const n=apply(attempt.state,a);return n?{...attempt,state:n,actions:[...attempt.actions,a.slice()]}:null;}
export function undo(attempt){if(!attempt.actions.length)return null;const actions=attempt.actions.slice(0,-1),state=replay(attempt.type,attempt.seed,actions);return state?{...attempt,actions,state}:null;}
export function serialize(s){
 const games={};for(const [k,a] of Object.entries(s.games)){const {state,...p}=a;games[k]=p;}
 return JSON.stringify({version:1,active:s.active,games,stats:s.stats,verified:s.verified});
}
export function deserialize(raw){
 try{const s=JSON.parse(raw);if(!s||s.version!==1||!TYPES.includes(s.active)||!s.games||!s.stats||typeof s.verified!=='boolean')return null;
 const games={};for(const t of TYPES){const a=s.games[t],n=s.stats[t];if(!a||a.type!==t||typeof a.reported!=='boolean'||!Number.isSafeInteger(a.elapsed)||a.elapsed<0||!n||!Number.isSafeInteger(n.started)||!Number.isSafeInteger(n.won)||n.started<0||n.won<0||n.won>n.started)return null;const state=replay(t,a.seed,a.actions);if(!state||won(state)&&!a.reported||n.started===0&&(a.actions.length||a.elapsed||a.reported)||t===s.active&&n.started===0)return null;games[t]={...a,state};}
 return {...s,games};
 }catch{return null;}
}
