// Card numbers 0..51, rank 0=2, rank 12=ace; each suit contains 13 ranks.
export const SUITS=['черви','бубны','трефы','пики'],RANK=['2','3','4','5','6','7','8','9','10','В','Д','К','Т'];
export const rank=c=>c%13,suit=c=>Math.floor(c/13),card=(s,r)=>13*s+r;
const RANKI={В:'валет',Д:'дама',К:'король',Т:'туз'},MASTI=['червей','бубен','треф','пик'];
export const name=c=>(RANKI[RANK[rank(c)]]??RANK[rank(c)])+' '+MASTI[suit(c)];
export const pack=n=>Array.from({length:52},(_,i)=>i).filter(c=>rank(c)>=13-n/4);
export const beats=(a,b,trump)=>(suit(a)===suit(b)&&rank(b)>rank(a))||(suit(a)!==trump&&suit(b)===trump);
export const DEF={firstFive:true,neighbors:false,lowTrump:true,drawAllowed:true};
export function random(seed){let a=seed>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=Math.imul(a^(a>>>15),1|a);t^=t+Math.imul(t^(t>>>7),61|t);return (t^(t>>>14))>>>0;};}
export const sortHand=(h,t)=>h.slice().sort((a,b)=>Number(suit(a)===t)-Number(suit(b)===t)||suit(a)-suit(b)||rank(a)-rank(b));
const order=(p,n)=>Array.from({length:n},(_,i)=>(p+i)%n);
const next=(s,p,eligible)=>order((p+1)%s.hands.length,s.hands.length).find(i=>i!==p&&eligible(i));
const live=(s,p)=>s.hands[p].length>0||s.stock.length>0;
function eligible(s,a,d){
 const active=order(a,s.hands.length).filter(p=>p!==d&&live(s,p));
 if(!s.rules.neighbors)return active;
 const left=next(s,d,p=>live(s,p)),right=order(d,s.hands.length).reverse().find(p=>p!==d&&live(s,p));
 return active.filter(p=>p===a||p===left||p===right);
}
const capFor=(s,d)=>Math.min(s.first&&s.rules.firstFive?5:6,s.hands[d].length);
function begin(s,a,d){s.attacker=a;s.defender=d;s.actor=a;s.phase='attack';s.cap=capFor(s,d);s.eligible=eligible(s,a,d);s.passes=[];s.table=[];return s;}
export function start(seed,n=36,players=2,variant='throw',rules={}){
 if(!Number.isInteger(seed)||seed<1||seed>4294967295||![24,36,52].includes(n)||![2,3,4].includes(players)||!['throw','transfer'].includes(variant))throw Error('Неверные настройки партии.');
 const R=random(seed),stock=pack(n);for(let i=stock.length-1;i>0;i--){const j=Math.floor(R()/4294967296*(i+1));[stock[i],stock[j]]=[stock[j],stock[i]];}
 const hands=Array.from({length:players},()=>[]);for(let j=0;j<6;j++)for(let i=0;i<players;i++)hands[i].push(stock.pop());
 // With 24 cards / four players the last dealt card determines trump and is publicly shown.
 const trumpCard=stock[0]??hands[players-1][5],trump=suit(trumpCard),ru={...DEF,...rules};
 const s={seed,n,variant,rules:ru,hands,stock,trumpCard,trump,discard:[],table:[],first:true,round:1,attacker:0,defender:1,actor:0,phase:'attack',cap:0,eligible:[],passes:[],loser:null,draw:false,last:null};
 let a=0;if(ru.lowTrump){let lo=13;for(let i=0;i<players;i++)for(const c of hands[i])if(suit(c)===trump&&rank(c)<lo){lo=rank(c);a=i;}}
 s.hands=s.hands.map(h=>sortHand(h,trump));return begin(s,a,(a+1)%players);
}
function transferTarget(s){return next(s,s.defender,p=>s.hands[p].length>0);}
function possibleThrow(s,c){return !s.table.length||s.table.some(q=>rank(q.a)===rank(c)||q.b!==null&&rank(q.b)===rank(c));}
export function legal(s){
 if(s.phase==='over')return [];
 const h=s.hands[s.actor],out=[];
 if(s.phase==='defend'){
  const q=s.table.findIndex(x=>x.b===null);
  for(const c of h)if(beats(s.table[q].a,c,s.trump))out.push({t:'beat',c,i:q});
  if(s.variant==='transfer'&&s.table.every(x=>x.b===null&&rank(x.a)===rank(s.table[0].a))){
   const d=transferTarget(s);if(d!==undefined&&capFor(s,d)>=s.table.length+1)for(const c of h)if(rank(c)===rank(s.table[0].a))out.push({t:'transfer',c});
  }
  out.push({t:'take'});return out;
 }
 if(s.table.length<s.cap)for(const c of h)if(possibleThrow(s,c))out.push({t:'throw',c});
 if(s.table.length)out.push({t:'pass'});
 return out;
}
export const same=(a,b)=>!!a&&!!b&&a.t===b.t&&a.c===b.c&&a.i===b.i;
function clone(s){return {...s,rules:{...s.rules},hands:s.hands.map(h=>h.slice()),stock:s.stock.slice(),discard:s.discard.slice(),table:s.table.map(x=>({...x})),eligible:s.eligible.slice(),passes:s.passes.slice()};}
function end(s,take){
 const {attacker:a,defender:d}=s,all=s.table.flatMap(q=>q.b===null?[q.a]:[q.a,q.b]);
 if(take)s.hands[d].push(...all);else s.discard.push(...all);
 const rest=order(a,s.hands.length).filter(p=>p!==d);
 for(const p of [...rest,d])while(s.stock.length&&s.hands[p].length<6)s.hands[p].push(s.stock.pop());
 s.hands=s.hands.map(h=>sortHand(h,s.trump));s.first=false;s.round++;s.table=[];s.passes=[];
 const active=s.hands.map((h,i)=>h.length?i:-1).filter(i=>i>=0);
 if(!s.stock.length&&active.length<=1){s.phase='over';s.actor=null;s.loser=active[0]??(s.rules.drawAllowed?null:d);s.draw=s.loser===null;return s;}
 const a2=take?next(s,d,p=>live(s,p)):live(s,d)?d:next(s,d,p=>live(s,p));
 const d2=next(s,a2,p=>live(s,p));return begin(s,a2,d2);
}
function attackPhase(s,take=false){
 s.phase=take?'take':'attack';s.passes=[];s.actor=s.eligible[0];
 if(s.table.length>=s.cap||!s.eligible.length)return end(s,take);
 return s;
}
export function step(state,m){
 if(!legal(state).some(q=>same(q,m)))throw Error('Такой ход невозможен.');
 let s=clone(state),p=s.actor;
 s.last={p,t:m.t,...(m.c===undefined?{}:{c:m.c})};
 if(m.c!==undefined)s.hands[p].splice(s.hands[p].indexOf(m.c),1);
 if(m.t==='throw'){
  s.table.push({a:m.c,b:null,by:p});
  if(s.phase==='take'){if(s.table.length>=s.cap)return end(s,true);s.passes=[];s.actor=s.eligible[0];return s;}
  s.phase='defend';s.actor=s.defender;return s;
 }
 if(m.t==='beat'){
  s.table[m.i].b=m.c;
  if(s.table.every(q=>q.b!==null))return attackPhase(s);
  return s;
 }
 if(m.t==='transfer'){
  const d=transferTarget(s);s.table.push({a:m.c,b:null,by:p});s.attacker=p;s.defender=d;s.actor=d;s.phase='defend';s.cap=capFor(s,d);s.eligible=eligible(s,p,d);s.passes=[];return s;
 }
 if(m.t==='take')return attackPhase(s,true);
 if(m.t==='pass'){
  s.passes.push(p);const q=s.eligible.find(i=>!s.passes.includes(i));
  if(q===undefined)return end(s,s.phase==='take');s.actor=q;return s;
 }
 return s;
}
export function invariant(s){
 if(!s||![24,36,52].includes(s.n)||!['throw','transfer'].includes(s.variant)||!['attack','defend','take','over'].includes(s.phase)||![2,3,4].includes(s.hands.length))return false;
 const all=[...s.hands.flat(),...s.stock,...s.discard,...s.table.flatMap(q=>q.b===null?[q.a]:[q.a,q.b])],want=pack(s.n);
 if(all.length!==s.n||new Set(all).size!==s.n||!all.every(c=>want.includes(c))||!want.includes(s.trumpCard)||suit(s.trumpCard)!==s.trump)return false;
 if(s.stock.length&&s.stock[0]!==s.trumpCard)return false;
 if(s.phase==='over')return s.stock.length===0&&s.table.length===0&&s.actor===null;
 if(!Number.isInteger(s.actor)||s.actor<0||s.actor>=s.hands.length||s.attacker===s.defender||s.cap<1||s.cap>6||s.table.length>s.cap)return false;
 if(s.phase==='defend'&&(s.actor!==s.defender||!s.table.some(q=>q.b===null)))return false;
 if(s.phase==='attack'&&s.table.some(q=>q.b===null))return false;
 if((s.phase==='attack'||s.phase==='take')&&(!s.eligible.includes(s.actor)||s.passes.includes(s.actor)))return false;
 return legal(s).length>0;
}
// Bot gets only these public features and its own cards, never an opponent card or stock order.
export function view(s,p=s.actor){
 const knownTrump=s.stock.length?null:s.hands[p].includes(s.trumpCard)||s.discard.includes(s.trumpCard)||s.table.some(q=>q.a===s.trumpCard||q.b===s.trumpCard)?null:s.trumpCard;
 return {p,n:s.n,variant:s.variant,trump:s.trump,trumpCard:s.trumpCard,knownTrump,hand:s.hands[p].slice(),counts:s.hands.map(h=>h.length),stockCount:s.stock.length,discard:s.discard.slice(),table:s.table.map(q=>({...q})),phase:s.phase,attacker:s.attacker,defender:s.defender,round:s.round,cap:s.cap,legal:legal(s).map(m=>({...m}))};
}
// Public endgame positions: all unused cards are in discard, deck empty.
export function ending(hands,trump,variant='throw'){
 const n=36,all=hands.flat(),discard=pack(n).filter(c=>!all.includes(c)),trumpCard=pack(n).find(c=>suit(c)===trump);
 const s={seed:1,n,variant,rules:{...DEF},hands:hands.map(h=>sortHand(h,trump)),stock:[],trump,trumpCard,discard,table:[],first:false,round:10,attacker:0,defender:1,actor:0,phase:'attack',cap:0,eligible:[],passes:[],loser:null,draw:false,last:null};
 return begin(s,0,1);
}
