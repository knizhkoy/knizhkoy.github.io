// Русские шашки: поле 64 клетки, 0 – пусто, 1/2 – белая простая/дамка, -1/-2 – чёрная.
const DIAG=[[-1,-1],[-1,1],[1,-1],[1,1]];
export const bel=1,cher=-1;
export const coord=(i)=>'abcdefgh'[i%8]+(8-Math.floor(i/8));
export function indeks(s){
 if(!/^[a-h][1-8]$/.test(s))throw Error('Поле от a1 до h8.');
 return (8-Number(s[1]))*8+'abcdefgh'.indexOf(s[0]);
}
const dark=i=>(Math.floor(i/8)+i%8)%2===1;
const step=(i,dr,dc)=>{const r=Math.floor(i/8)+dr,c=i%8+dc;return r<0||r>7||c<0||c>7?-1:r*8+c;};
const crown=(p,i)=>Math.abs(p)===1&&(p===1&&i<8||p===-1&&i>=56)?2*p:p;
export function nachalo(){
 return Array.from({length:64},(_,i)=>dark(i)?i<24?-1:i>=40?1:0:0);
}
export function poziciya(white=[],black=[]){
 const board=Array(64).fill(0);
 for(const [side,arr] of [[1,white],[-1,black]])for(const s of arr){
  if(typeof s!=='string')throw Error('Укажите поле шашки.');
  const king=s[0]==='K',i=indeks(king?s.substring(1):s);
  if(!dark(i)||board[i]||!king&&crown(side,i)!==side)throw Error('Шашка должна стоять на свободном тёмном поле; на последней линии нужна дамка.');
  board[i]=side*(king?2:1);
 }
 return board;
}
const enemy=(p,side)=>p*side<0;
// Побитые шашки остаются на месте до завершения всего хода.
// Они блокируют диагональ, повторно перескакивать их нельзя.
function jumps(b,i,p,marked){
 const side=Math.sign(p),out=[];
 for(const [dr,dc] of DIAG){
  let j=step(i,dr,dc);
  if(Math.abs(p)===1){
   if(j<0||!enemy(b[j],side)||marked.has(j))continue;
   const to=step(j,dr,dc);if(to>=0&&!b[to])out.push({to,cap:j});
  }else{
   while(j>=0&&!b[j])j=step(j,dr,dc);
   if(j<0||!enemy(b[j],side)||marked.has(j))continue;
   let to=step(j,dr,dc);
   while(to>=0&&!b[to]){out.push({to,cap:j});to=step(to,dr,dc);}
  }
 }
 return out;
}
export function hody(board,side){
 const caps=[];
 const b=board.slice(),marked=new Set();
 function search(i,p,path,taken){
  let all=jumps(b,i,p,marked);
  // Если за одной побитой шашкой есть поле, откуда бой продолжается,
  // остановка на другом поле за той же шашкой не заканчивает взятие.
  if(Math.abs(p)===2&&all.length>1){
   const nextOptions=all.map(j=>{
    b[i]=0;b[j.to]=p;marked.add(j.cap);
    const more=jumps(b,j.to,p,marked).length>0;
    marked.delete(j.cap);b[j.to]=0;b[i]=p;return {...j,more};
   });
   all=nextOptions.filter(j=>j.more||!nextOptions.some(q=>q.cap===j.cap&&q.more));
  }
  if(!all.length){
   if(taken.length)caps.push({path:[...path],caps:[...taken],piece:p});
   return;
  }
  for(const {to,cap} of all){
   const next=crown(p,to);b[i]=0;b[to]=next;marked.add(cap);
   path.push(to);taken.push(cap);search(to,next,path,taken);path.pop();taken.pop();
   marked.delete(cap);b[to]=0;b[i]=p;
  }
 }
 for(let i=0;i<64;i++)if(board[i]*side>0)search(i,board[i],[i],[]);
 if(caps.length)return caps;
 const out=[];
 for(let i=0;i<64;i++){
  const p=board[i];if(p*side<=0)continue;
  for(const [dr,dc] of DIAG){
   if(Math.abs(p)===1&&dr!==-side)continue;
   let to=step(i,dr,dc);
   while(to>=0&&!board[to]){
    out.push({path:[i,to],caps:[],piece:crown(p,to)});
    if(Math.abs(p)===1)break;
    to=step(to,dr,dc);
   }
  }
 }
 return out;
}
export const kod=(m)=>m.path.join(',');
export const zapis=(m)=>m.path.map(coord).join(m.caps.length?':':'–');
export function sdelat(board,m){
 const b=board.slice();
 b[m.path[0]]=0;
 for(const cap of m.caps)b[cap]=0;
 b[m.path[m.path.length-1]]=m.piece;
 return b;
}
// Предварительный вид цепочки: ранее взятые шашки остаются блокерами и видны на доске.
export function pokazHoda(board,m,count){
 const b=board.slice();let p=b[m.path[0]];
 b[m.path[0]]=0;
 for(let j=1;j<=count;j++)p=crown(p,m.path[j]);
 b[m.path[count]]=p;
 return {board:b,marked:m.caps.slice(0,count)};
}
export const key=(b,side)=>side+':'+b.map(x=>x+2).join('');
function material(b){
 const m={1:{n:0,k:0},'-1':{n:0,k:0}};
 b.forEach(p=>{if(p){const q=m[Math.sign(p)];q.n++;if(Math.abs(p)===2)q.k++;}});
 return m;
}
function soloKings(b,m){
 for(const s of [1,-1]){
  const a=m[s],c=m[-s];
  if(a.k>=3&&c.n===1&&c.k===1)return s;
 }
 return 0;
}
function roadEnd(b,m){
 for(const s of [1,-1]){
  if(m[s].n!==3||m[-s].n!==1||m[-s].k!==1)continue;
  const road=b.map((p,i)=>({p,i})).filter(({p,i})=>p&&(Math.floor(i/8)+i%8===7));
  if(road.length===1&&road[0].p===-2*s)return s;
 }
 return 0;
}
export function novaya(board=nachalo(),turn=1,giveaway=false){
 return {board:board.slice(),turn,giveaway,history:[],seen:[key(board,turn)],kingQuiet:0,noChange:0,strong:0,strongMoves:0,road:0,roadMoves:0,last:null,result:null};
}
export function rezultat(g){
 if(g.result)return g.result;
 const moves=hody(g.board,g.turn);
 if(!moves.length)return {winner:g.giveaway?g.turn:-g.turn,reason:g.giveaway?'У стороны нет ходов – она выиграла в поддавки.':'У стороны нет ходов.'};
 if(g.seen.filter(x=>x===key(g.board,g.turn)).length>=3)return {winner:0,reason:'Позиция повторилась три раза при той же очереди хода.'};
 const m=material(g.board),total=m[1].n+m[-1].n;
 if(g.giveaway)return g.kingQuiet>=30?{winner:0,reason:'По 15 ходов только дамками без взятий.'}:null;
 if(total>=4&&total<=5&&g.kingQuiet>=30)return {winner:0,reason:'По 15 ходов только дамками без взятий.'};
 if(total>=6&&total<=7&&g.kingQuiet>=50)return {winner:0,reason:'По 25 ходов только дамками без взятий.'};
 if(g.strongMoves>=15)return {winner:0,reason:'Сильнейшая сторона с тремя дамками не взяла одинокую дамку за 15 ходов.'};
 if(g.roadMoves>=5)return {winner:0,reason:'Сильнейшая сторона сделала 5 ходов без взятия одинокой дамки на большой дороге.'};
 if(m[1].k&&m[-1].k){
  const limit=total<=3?10:total<=5?60:total<=7?120:Infinity;
  if(g.noChange>=limit)return {winner:0,reason:'В малом окончании не менялось соотношение сил.'};
 }
 return null;
}
export function shag(g,move){
 if(rezultat(g))throw Error('Партия закончена.');
 const m=hody(g.board,g.turn).find(x=>kod(x)===kod(move));if(!m)throw Error('Так ходить нельзя.');
 const board=sdelat(g.board,m),side=g.turn,p=g.board[m.path[0]],cap=m.caps.length>0,promoted=Math.abs(m.piece)>Math.abs(p),change=cap||promoted;
 const before=material(g.board),after=material(board);
 const strongBefore=soloKings(g.board,before),strong=soloKings(board,after);
 const roadBefore=roadEnd(g.board,before),road=roadEnd(board,after);
 const prev={...g,history:[]};
 const next={...g,board,turn:-side,history:[...g.history,prev],seen:[...g.seen,key(board,-side)],last:m,
 kingQuiet:!cap&&Math.abs(p)===2?g.kingQuiet+1:0,noChange:change?0:g.noChange+1,
 strong,strongMoves:strong&&strong===strongBefore&&!change?g.strongMoves+(side===strong?1:0):0,
 road,roadMoves:road&&road===roadBefore&&!change?g.roadMoves+(side===road?1:0):0,result:null};
 next.result=rezultat(next);return next;
}
export function nazad(g,steps=1){
 const i=g.history.length-steps;if(i<0)return g;
 const prev=g.history[i];return {...prev,history:g.history.slice(0,i)};
}
export function perft(b,side,depth){
 if(!depth)return 1;
 return hody(b,side).reduce((n,m)=>n+perft(sdelat(b,m),-side,depth-1),0);
}
function evaluation(board,side,giveaway){
 let score=0;
 board.forEach((p,i)=>{
  if(!p)return;const r=Math.floor(i/8),c=i%8;
  const v=Math.abs(p)===2?320:100+4*(p>0?7-r:r);
  const center=3.5-Math.abs(c-3.5)+3.5-Math.abs(r-3.5);
  score+=Math.sign(p)*side*(v+center);
 });
 return giveaway?-score:score;
}
// Iterative deepening, alpha-beta. В браузере вызывается в отдельном worker.
export function luchshiyHod(board,side,depth=4,giveaway=false,budget=780,clock=()=>performance.now()){
 const all=hody(board,side);if(!all.length)return null;
 const until=clock()+budget,stop={};let nodes=0,best=all[0],done=0;
 function mini(b,s,d,alpha,beta){
  nodes++;if(clock()>=until)throw stop;
  const moves=hody(b,s);
  if(!moves.length)return (giveaway?1:-1)*(100000+d);
  if(d===0)return evaluation(b,s,giveaway);
  let val=-Infinity;
  for(const m of moves){
   const n=-mini(sdelat(b,m),-s,d-1,-beta,-alpha);
   if(n>val)val=n;if(n>alpha)alpha=n;if(alpha>=beta)break;
  }
  return val;
 }
 for(let d=1;d<=depth;d++){
  try{
   let local=best,val=-Infinity;
   const ordered=[best,...all.filter(m=>kod(m)!==kod(best))];
   for(const m of ordered){const x=-mini(sdelat(board,m),-side,d-1,-Infinity,-val);if(x>val){val=x;local=m;}}
   best=local;done=d;
  }catch(e){if(e!==stop)throw e;break;}
 }
 return {move:best,depth:done,nodes};
}
// Поиск вынужденной победы: все ответы соперника должны вести к победе.
// limit – число оставшихся полуходов, ход атакующей стороны первый.
export function mozhnoVyigrat(b,turn,attacker,limit,memo=new Map()){
 const k=key(b,turn)+'|'+attacker+'|'+limit;
 if(memo.has(k))return memo.get(k);
 const moves=hody(b,turn);
 if(!moves.length)return turn!==attacker;
 if(limit<=0)return false;
 const r=turn===attacker?moves.some(m=>mozhnoVyigrat(sdelat(b,m),-turn,attacker,limit-1,memo)):
 moves.every(m=>mozhnoVyigrat(sdelat(b,m),-turn,attacker,limit-1,memo));
 memo.set(k,r);return r;
}
export function resheniya(b,attacker,n){
 return hody(b,attacker).filter(m=>mozhnoVyigrat(sdelat(b,m),-attacker,attacker,2*n-2));
}
export function liniyaResheniya(b,attacker,n){
 let turn=attacker,remain=2*n-1,board=b;const out=[];
 while(remain>0){
  const moves=hody(board,turn);if(!moves.length)break;
  let m;
  if(turn===attacker){
   m=moves.find(x=>mozhnoVyigrat(sdelat(board,x),-turn,attacker,remain-1));
  }else{
   // Соперник выбирает ответ, отодвигающий победу как можно дальше.
   m=moves.reduce((best,x)=>{
    const distance=z=>{const next=sdelat(board,z);let d=0;while(d<remain&&!mozhnoVyigrat(next,attacker,attacker,d))d++;return d;};
    return !best||distance(x)>distance(best)?x:best;
   },null);
  }
  if(!m)break;out.push(m);board=sdelat(board,m);turn=-turn;remain--;
 }
 return out;
}
export function zashita(b,turn,attacker,n){
 const moves=hody(b,turn);
 function distance(m){const next=sdelat(b,m);for(let d=0;d<=2*n-1;d++)if(mozhnoVyigrat(next,attacker,attacker,d))return d;return Infinity;}
 return moves.reduce((best,m)=>!best||distance(m)>distance(best)?m:best,null);
}
