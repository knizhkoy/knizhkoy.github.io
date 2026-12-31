// Шесть пасьянсов. Идентификаторы карт уникальны, от 0 до 51 или 103.
export const TYPES=['yukon','thieves','clock','calc','scorpion','accordion'];
export const NAMES={yukon:'Юкон',thieves:'Сорок разбойников',clock:'Часы',calc:'Калькуляция',scorpion:'Скорпион',accordion:'Аккордеон'};
export const RANKS=['','Т','2','3','4','5','6','7','8','9','10','В','Д','К'];
export const SUITS=['червы','бубны','трефы','пики'];
export const rank=c=>c%13+1,suit=c=>Math.floor(c%52/13),red=c=>suit(c)<2,top=a=>a.length?a[a.length-1]:null;
export const cardName=c=>RANKS[rank(c)]+', '+SUITS[suit(c)];
export const validSeed=n=>Number.isInteger(n)&&n>=1&&n<=4294967295;
export function rng(seed){let x=seed>>>0||1;return n=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)%n;};}
export function shuffle(n,seed){const a=Array.from({length:n},(_,i)=>i),r=rng(seed);for(let i=n-1;i>0;i--){const j=r(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
const match=(a,b)=>rank(a)===rank(b)||suit(a)===suit(b);
const ix=(i,n)=>Number.isInteger(i)&&i>=0&&i<n;
// Дополнительный диапазон номеров: специально подготовленные расклады, не случайная выборка.
export const preparedSeed=n=>n>=4000000000;
function preparedThieves(seed){
 const r=rng(seed),piles=Array.from({length:8},(_,i)=>Array.from({length:13},(_,j)=>i*13+j)),order=[];
 while(piles.some(a=>a.length)){const a=piles.filter(a=>a.length);order.push(a[r(a.length)].shift());}
 const choose=shuffle(104,seed^0x6ab35e17).slice(0,40).sort((a,b)=>a-b),sets=Array.from({length:10},()=>[]),remaining=[];
 for(let i=0;i<104;i++)if(choose.includes(i)){const avail=sets.filter(a=>a.length<4);avail[r(avail.length)].unshift(order[i]);}else remaining.push(order[i]);
 // Пары соседних карт в запасе иногда меняются местами: сброс даёт восстановить порядок.
 for(let i=0;i+1<remaining.length;i+=3)if(r(2)){[remaining[i],remaining[i+1]]=[remaining[i+1],remaining[i]];}
 return {cols:sets,stock:remaining};
}
export function calcRank(j,len){return ((j+1)*(len+1)-1)%13+1;}
function preparedCalc(seed){
 const r=rng(seed),d=shuffle(52,seed),home=Array.from({length:4},(_,i)=>[d.splice(d.findIndex(c=>rank(c)===i+1),1)[0]]),seq=home.map(a=>a.slice()),stock=[];
 while(stock.length<48){const opts=seq.flatMap((a,i)=>a.length<13?[i]:[]),j=opts[r(opts.length)],v=calcRank(j,seq[j].length),c=d.splice(d.findIndex(c=>rank(c)===v),1)[0];seq[j].push(c);stock.push(c);}
 for(let i=0;i+1<stock.length;i+=3)if(r(2))[stock[i],stock[i+1]]=[stock[i+1],stock[i]];
 return {home,stock};
}
function preparedAccordion(seed){
 const r=rng(seed),unused=shuffle(52,seed),row=[unused.pop()];
 while(unused.length){const candidates=[];row.forEach((v,i)=>unused.forEach((c,j)=>{if(match(c,v)){candidates.push([i,j,1]);if(i+2<row.length)candidates.push([i,j,3]);}}));
  const [i,j,d]=candidates[r(candidates.length)],c=unused.splice(j,1)[0],v=row[i];row[i]=c;row.splice(i+d,0,v);
 }return row;
}
// Конструктивный номер применяется только к трудным играм, остальные номера – обычная тасовка.
export function start(type,seed){
 if(!TYPES.includes(type)||!validSeed(seed))throw Error('Неверный пасьянс или номер.');
 const d=shuffle(type==='thieves'?104:52,seed),base={type,seed,moves:0};
 if(type==='clock'){const piles=Array.from({length:13},(_,i)=>d.filter((_,j)=>j%13===i));return {...base,piles,placed:Array.from({length:13},()=>[]),hand:piles[12].pop(),next:12};}
 if(type==='accordion'){const row=preparedSeed(seed)?preparedAccordion(seed):d;return {...base,piles:row.map(c=>[c])};}
 if(type==='calc'){let a;if(preparedSeed(seed))a=preparedCalc(seed);else a={home:Array.from({length:4},(_,i)=>[d.splice(d.findIndex(c=>rank(c)===i+1),1)[0]]),stock:d};return {...base,...a,cols:Array.from({length:4},()=>[])};}
 if(type==='thieves'){const a=preparedSeed(seed)?preparedThieves(seed):{cols:Array.from({length:10},()=>d.splice(0,4)),stock:d};return {...base,...a,waste:[],home:Array.from({length:8},()=>[]),down:Array(10).fill(0)};}
 if(type==='yukon'){
  const cols=Array.from({length:7},(_,i)=>d.splice(0,i===0?1:i+5)),down=cols.map((a,i)=>i===0?0:i);
  return {...base,cols,down,home:Array.from({length:4},()=>[]),stock:[]};
 }
 const cols=Array.from({length:7},()=>d.splice(0,7));return {...base,cols,down:[3,3,3,3,0,0,0],stock:d,home:[]};
}
function run(s,i){const a=s.cols[i];if(a.length!==13||s.down[i]!==0)return false;return a.every((c,j)=>rank(c)===13-j&&suit(c)===suit(a[0]));}
export function won(s){if(s.type==='clock')return s.placed.flat().length===52;if(s.type==='accordion')return s.piles.length===1;if(s.type==='scorpion')return s.cols.filter((a,i)=>run(s,i)).length===4;return s.home.every(a=>a.length===13);}
export function lost(s){return s.type==='clock'&&s.hand===null&&!won(s);}
const copy=s=>({...s,moves:s.moves+1,cols:s.cols?.map(a=>a.slice()),down:s.down?.slice(),home:s.home?.map(a=>a.slice()),stock:s.stock?.slice(),waste:s.waste?.slice()});
function canTable(s,src,c,i,d,j){
 let card,list;
 if(src==='c'){if(!ix(c,s.cols.length)||!ix(i,s.cols[c].length)||i<(s.down?.[c]||0)||s.type==='thieves'&&i!==s.cols[c].length-1)return false;if(s.type==='calc'&&i!==s.cols[c].length-1)return false;list=s.cols[c].slice(i);card=list[0];}
 else if(src==='w'&&s.type==='thieves'&&i===0&&c===0&&s.waste.length){card=top(s.waste);list=[card];}
 else if(src==='d'&&s.type==='calc'&&c===0&&i===0&&s.stock.length){card=s.stock[0];list=[card];}
 else return false;
 if(d==='h'){
  if(!s.home||!ix(j,s.home.length)||list.length!==1||s.home[j].length>=13||s.type==='scorpion')return false;
  if(s.type==='calc')return rank(card)===calcRank(j,s.home[j].length);
  return rank(card)===s.home[j].length+1&&suit(card)===j%4;
 }
 if(d!=='c'||!ix(j,s.cols.length)||src==='c'&&c===j)return false;
 if(s.type==='calc')return src==='d';
 const v=top(s.cols[j]);if(v===null)return s.type==='thieves'||rank(card)===13;
 return rank(v)===rank(card)+1&&(s.type==='yukon'?red(v)!==red(card):suit(v)===suit(card));
}
export function apply(s,a){
 if(!Array.isArray(a)||won(s)||lost(s))return null;
 if(s.type==='clock'){
  if(a.length!==1||a[0]!==rank(s.hand)-1)return null;const j=a[0],piles=s.piles.map(a=>a.slice()),placed=s.placed.map(a=>a.slice());placed[j].push(s.hand);return {...s,piles,placed,hand:piles[j].length?piles[j].pop():null,next:j,moves:s.moves+1};
 }
 if(s.type==='accordion'){
  if(a.length!==2)return null;const [i,j]=a;if(!ix(i,s.piles.length)||!ix(j,s.piles.length)||![1,3].includes(i-j)||!match(top(s.piles[i]),top(s.piles[j])))return null;
  const piles=s.piles.map(a=>a.slice());piles[j].push(...piles[i]);piles.splice(i,1);return {...s,piles,moves:s.moves+1};
 }
 if(a.length===1&&a[0]==='d'){
  if(!s.stock.length||!['thieves','scorpion'].includes(s.type))return null;const n=copy(s);
  if(s.type==='thieves')n.waste.push(n.stock.shift());else for(let i=0;i<3;i++)n.cols[i].push(n.stock.shift());return n;
 }
 if(a.length!==5||!canTable(s,...a))return null;
 const [src,c,i,d,j]=a,n=copy(s),list=src==='c'?n.cols[c].splice(i):src==='w'?[n.waste.pop()]:[n.stock.shift()];
 if(src==='c'&&n.down&&n.cols[c].length&&n.down[c]===n.cols[c].length)n.down[c]--;
 if(d==='h')n.home[j].push(...list);else n.cols[j].push(...list);return n;
}
export function moves(s){
 if(won(s)||lost(s))return [];
 if(s.type==='clock')return [[rank(s.hand)-1]];
 if(s.type==='accordion'){const a=[];for(let i=1;i<s.piles.length;i++)for(const j of [i-1,i-3])if(j>=0&&match(top(s.piles[i]),top(s.piles[j])))a.push([i,j]);return a;}
 const a=[],add=(src,c,i)=>{for(let j=0;j<s.home.length;j++)if(canTable(s,src,c,i,'h',j))a.push([src,c,i,'h',j]);for(let j=0;j<s.cols.length;j++)if(canTable(s,src,c,i,'c',j))a.push([src,c,i,'c',j]);};
 for(let c=0;c<s.cols.length;c++)for(let i=s.type==='thieves'||s.type==='calc'?s.cols[c].length-1:s.down[c];i>=0&&i<s.cols[c].length;i++)add('c',c,i);
 if(s.type==='calc'&&s.stock.length)add('d',0,0);
 if(s.type==='thieves'&&s.waste.length)add('w',0,0);
 if(s.stock.length&&['thieves','scorpion'].includes(s.type))a.push(['d']);return a;
}
export function cards(s){
 if(s.type==='clock')return [...s.piles.flat(),...s.placed.flat(),...(s.hand===null?[]:[s.hand])];
 if(s.type==='accordion')return s.piles.flat();
 return [...s.cols.flat(),...s.home.flat(),...s.stock,...(s.waste||[])];
}
export function validState(s){try{const a=cards(s),n=s.type==='thieves'?104:52;return a.length===n&&a.every(c=>ix(c,n))&&new Set(a).size===n;}catch{return false;}}
export function replay(t,seed,actions){try{let s=start(t,seed);if(!Array.isArray(actions))return null;for(const a of actions){s=apply(s,a);if(!s)return null;}return validState(s)?s:null;}catch{return null;}}
export function key(s){
 if(s.type==='clock')return s.next+'|'+s.placed.flat().length;
 if(s.type==='accordion')return s.piles.map(a=>top(a)).join(',');
 if(s.type==='calc')return s.home.map(a=>a.length).join(',')+'|'+s.stock.length+'|'+s.cols.map(a=>a.map(rank).join(',')).sort().join(';');
 const cols=s.cols.map((a,i)=>(s.down[i]||0)+':'+a.map(c=>c%52).join(','));
 return s.home.map(a=>a.length).join(',')+'|'+s.stock.length+'|'+(s.type==='scorpion'&&s.stock.length?cols.join(';'):cols.sort().join(';'))+'|'+(s.waste||[]).map(c=>c%52).join(',');
}
export function score(s){
 if(s.type==='accordion')return -s.piles.length;
 if(s.type==='clock')return s.placed.flat().length;
 if(s.type==='calc'){
  let e=s.home.reduce((n,a)=>n+a.length,0)*30-s.stock.length;
  for(const a of s.cols)for(let i=0;i<a.length;i++){const need=s.home.flatMap((h,j)=>h.length<13?[Array.from({length:13-h.length},(_,k)=>calcRank(j,h.length+k)).indexOf(rank(a[i]))]:[]).filter(x=>x>=0);if(need.length)e-=Math.max(0,a.length-i-1)*Math.max(0,5-Math.min(...need));}
  return e;
 }
 let e=s.home.reduce((n,a)=>n+a.length,0)*120-s.down.reduce((a,b)=>a+b,0)*70+s.cols.filter(a=>!a.length).length*18-s.stock.length*.2;
 for(let c=0;c<s.cols.length;c++){const a=s.cols[c];for(let i=s.down[c];i<a.length-1;i++){const v=a[i],w=a[i+1];if(rank(v)===rank(w)+1&&(s.type==='yukon'?red(v)!==red(w):suit(v)===suit(w)))e+=10;else e-=2;}if(s.type==='scorpion'&&run(s,c))e+=90;}
 if(s.waste)e-=s.waste.length*1.1;return e;
}
export function hint(s){
 const a=moves(s);if(!a.length)return null;const m=a.map(a=>({a,n:apply(s,a)})).filter(o=>o.n&&key(o.n)!==key(s)).sort((a,b)=>score(b.n)-score(a.n))[0]?.a??a[0];
 return {move:m,reason:s.type==='clock'?'Положите открытую карту на место её достоинства.':s.type==='accordion'?'Перенесите стопку на одну или три позиции влево: верхние карты совпадают по масти или достоинству.':m.length===1?'Откройте следующую карту запаса.':m[3]==='h'?'Эта карта подходит в дом по правилам пасьянса.':'Этот перенос допустим и может освободить полезные карты.'};
}
export function finish(s){
 if(s.type==='clock'){let n=s,a=[];while(!won(n)&&!lost(n)){const m=moves(n)[0];a.push(m);n=apply(n,m);}return won(n)?a:null;}
 if(s.type==='accordion'||s.type==='scorpion'){
  if(s.type==='accordion'&&s.piles.length>12||s.type==='scorpion'&&(s.stock.length||s.down.some(Boolean)))return null;
  const seen=new Set();let nodes=0;
  function search(n,depth=0){if(won(n))return [];if(depth>80||++nodes>2000)return null;const k=key(n);if(seen.has(k))return null;seen.add(k);
   const a=moves(n).map(m=>({m,n:apply(n,m)})).sort((a,b)=>score(b.n)-score(a.n));
   for(const o of a){if(nodes>2000)break;const path=search(o.n,depth+1);if(path)return [o.m,...path];}return null;}
  return search(s);
 }
 const a=[];let n=s;while(!won(n)){const m=moves(n).find(a=>a[3]==='h');if(!m)return null;n=apply(n,m);a.push(m);}return a;
}
export const emptyStats=()=>Object.fromEntries(TYPES.map(t=>[t,{started:0,won:0}]));
export const attempt=(t,seed)=>({type:t,seed,actions:[],elapsed:0,reported:false,state:start(t,seed)});
export function play(a,m){const n=apply(a.state,m);return n?{...a,actions:[...a.actions,m.slice()],state:n}:null;}
export function undo(a){if(!a.actions.length)return null;const actions=a.actions.slice(0,-1),state=replay(a.type,a.seed,actions);return state?{...a,actions,state}:null;}
export function serialize(s){return JSON.stringify({version:1,active:s.active,verified:s.verified,stats:s.stats,games:Object.fromEntries(TYPES.map(t=>{const {state,...a}=s.games[t];return [t,a];}))});}
export function deserialize(raw){try{const s=JSON.parse(raw);if(s.version!==1||!TYPES.includes(s.active)||typeof s.verified!=='boolean')return null;const games={};for(const t of TYPES){const a=s.games[t],n=s.stats[t];if(!a||a.type!==t||typeof a.reported!=='boolean'||!Number.isSafeInteger(a.elapsed)||a.elapsed<0||!n||!Number.isSafeInteger(n.started)||!Number.isSafeInteger(n.won)||n.started<0||n.won<0||n.won>n.started)return null;const state=replay(t,a.seed,a.actions);if(!state||won(state)&&!a.reported)return null;games[t]={...a,state};}return {...s,games};}catch{return null;}}
