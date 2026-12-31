// Shape codes 0..5, line powers 6..11 (horizontal), 12..17 (vertical), color powers 18..23.
export const NAMES=['круг','квадрат','треугольник','звезда','капля','ромб'];
export const COLORS=['#ca3047','#2475bb','#208045','#b66b04','#7549a8','#417b81'];
export const kind=v=>v%6, power=v=>Math.floor(v/6);
export function rng(seed){let a=seed>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=Math.imul(a^(a>>>15),1|a);t^=t+Math.imul(t^(t>>>7),61|t);return [(t^(t>>>14))>>>0,a];};}
function random(s,max){const [v,next]=rng(s.rng)();s.rng=next;return Math.floor(v/4294967296*max);}
export const adjacent=(a,b,n)=>Number.isInteger(a)&&Number.isInteger(b)&&a>=0&&b>=0&&a<n*n&&b<n*n&&Math.abs(Math.floor(a/n)-Math.floor(b/n))+Math.abs(a%n-b%n)===1;
export function runs(board,n){
 const out=[];
 for(let d=0;d<2;d++)for(let j=0;j<n;j++){let k=0;while(k<n){
  const index=q=>d? q*n+j :j*n+q;
  const a=index(k),c=board[a];let v=k+1;
  if(c>=0&&power(c)!==3)while(v<n&&board[index(v)]>=0&&power(board[index(v)])!==3&&kind(board[index(v)])===kind(c))v++;
  if(v-k>=3)out.push({dir:d,cells:Array.from({length:v-k},(_,i)=>index(k+i))});
  k=v;
 }}
 return out;
}
const swap=(board,a,b)=>{const c=board.slice();[c[a],c[b]]=[c[b],c[a]];return c;};
function groups(matches){const g=[];for(const m of matches){let x=[m],cells=new Set(m.cells);for(let i=g.length-1;i>=0;i--)if(g[i].some(r=>r.cells.some(c=>cells.has(c)))){for(const r of g[i])for(const c of r.cells)cells.add(c);x=x.concat(g[i]);g.splice(i,1);}g.push(x);}return g;}
// Plan a simultaneous first wave. Activated line/color powers extend the removal set recursively.
export function plan(board,n,a=-1,b=-1){
 const rs=runs(board,n),remove=new Set(),special=new Map(),colorTargets=new Map();
 if(a>=0&&b>=0&&(power(board[a])===3||power(board[b])===3)){
  for(const [x,y] of [[a,b],[b,a]])if(power(board[x])===3){remove.add(x);remove.add(y);colorTargets.set(x,power(board[y])===3?-1:kind(board[y]));}
 }else{
  for(const g of groups(rs)){
   const cells=new Set(g.flatMap(m=>m.cells));cells.forEach(c=>remove.add(c));
   const best=g.reduce((a,b)=>a.cells.length>=b.cells.length?a:b);
   if(best.cells.length>=4){
    const candidates=best.cells.filter(c=>power(board[c])===0);
    const p=[b,a,candidates[Math.floor(candidates.length/2)]].find(c=>candidates.includes(c));
    if(p!==undefined){special.set(p,kind(board[p])+6*(best.cells.length>=5?3:best.dir?2:1));remove.delete(p);}
   }
  }
 }
 let queue=[...remove],seen=new Set();
 for(let q=0;q<queue.length;q++){
  const i=queue[q];if(seen.has(i))continue;seen.add(i);
  const v=board[i],p=power(v);let add=[];
  if(p===1)add=Array.from({length:n},(_,j)=>Math.floor(i/n)*n+j);
  if(p===2)add=Array.from({length:n},(_,j)=>j*n+i%n);
  if(p===3){const target=colorTargets.get(i)??kind(v);add=board.map((v,j)=>target===-1||kind(v)===target?j:-1).filter(j=>j>=0);}
  for(const j of add){if(special.has(j))special.delete(j);if(!remove.has(j)){remove.add(j);queue.push(j);}}
 }
 return {remove:[...remove].sort((a,b)=>a-b),special:[...special]};
}
export function legal(board,n,a,b){
 if(!adjacent(a,b,n))return null;
 const x=swap(board,a,b),p=plan(x,n,a,b);
 return p.remove.length?{board:x,...p}:null;
}
export function options(board,n){const out=[];for(let a=0;a<board.length;a++)for(const b of [a+1,a+n]){if(!adjacent(a,b,n))continue;const v=legal(board,n,a,b);if(v)out.push({a,b,removed:v.remove.length});}return out;}
export function best(board,n){return options(board,n).sort((a,b)=>b.removed-a.removed||b.a-a.a||b.b-a.b)[0]??null;}
function populate(s){
 for(let trial=0;trial<2000;trial++){
  const b=[];
  for(let i=0;i<s.n*s.n;i++){
   const x=i%s.n,y=Math.floor(i/s.n),allowed=[0,1,2,3,4,5].filter(c=>!(x>=2&&kind(b[i-1])===c&&kind(b[i-2])===c)&&!(y>=2&&kind(b[i-s.n])===c&&kind(b[i-2*s.n])===c));
   b.push(allowed[random(s,allowed.length)]);
  }
  if(options(b,s.n).length){s.board=b;return;}
 }
 throw Error('Не удалось создать поле.');
}
export function start(seed,n=8){if(!Number.isInteger(seed)||seed<1||seed>4294967295||![6,8].includes(n))throw Error('Неверный номер партии или размер.');const s={seed,n,rng:seed,board:[],score:0,moves:0,cleared:0,shuffles:0};populate(s);return s;}
function refill(s,removed,special){
 const b=s.board,n=s.n;for(const i of removed)b[i]=-1;for(const [i,v] of special)b[i]=v;
 for(let col=0;col<n;col++){
  let dst=n-1;for(let row=n-1;row>=0;row--){const v=b[row*n+col];if(v>=0)b[dst--*n+col]=v;}
  while(dst>=0)b[dst--*n+col]=random(s,6);
 }
}
function reshuffle(s){
 const original=s.board.slice();
 for(let attempt=0;attempt<350;attempt++){
  const b=original.slice();for(let i=b.length-1;i>0;i--){const j=random(s,i+1);[b[i],b[j]]=[b[j],b[i]];}
  if(!runs(b,s.n).length&&options(b,s.n).length){s.board=b;s.shuffles++;return;}
 }
 populate(s);s.shuffles++;
}
export function move(state,a,b){
 const first=legal(state.board,state.n,a,b);if(!first)return {ok:false,state,waves:[],removed:0,gained:0,shuffled:false};
 const s={...state,board:first.board};s.moves++;const waves=[];let next=first;
 while(next.remove.length){
  if(waves.length>=300){populate(s);s.shuffles++;break;}
  const before=s.board.slice();const {remove,special}=next;
  s.cleared+=remove.length;s.score+=10*remove.length*(waves.length+1);
  refill(s,remove,special);waves.push({before,remove,special,after:s.board.slice()});next=plan(s.board,s.n);
 }
 let shuffled=s.shuffles!==state.shuffles;
 if(!options(s.board,s.n).length){reshuffle(s);shuffled=true;}
 return {ok:true,state:s,waves,removed:s.cleared-state.cleared,gained:s.score-state.score,shuffled};
}
export function valid(s){return !!s&&[6,8].includes(s.n)&&Number.isInteger(s.seed)&&s.seed>=1&&s.seed<=4294967295&&Number.isInteger(s.rng)&&s.rng>=0&&s.rng<=4294967295&&Array.isArray(s.board)&&s.board.length===s.n*s.n&&s.board.every(v=>Number.isInteger(v)&&v>=0&&v<24)&&['score','moves','cleared','shuffles'].every(k=>Number.isSafeInteger(s[k])&&s[k]>=0)&&!runs(s.board,s.n).length&&options(s.board,s.n).length>0;}
export function position(seed,n=6){const s=start(seed,n),m=options(s.board,n).sort((a,b)=>b.removed-a.removed);return m.length&&m[0].removed>(m[1]?.removed??0)?{seed,n,board:s.board,answer:m[0],second:m[1]?.removed??0}:null;}
// Rebuild a blocked stable field without changing score or move count.
export function ensureMove(state){if(options(state.board,state.n).length)return state;const s={...state,board:state.board.slice()};reshuffle(s);return s;}
