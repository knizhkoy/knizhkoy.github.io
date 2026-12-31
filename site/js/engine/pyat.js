// Пятнашки. Состояние – массив целых чисел, 0 обозначает пустую клетку.
const validDims=(w,h)=>Number.isInteger(w)&&Number.isInteger(h)&&w>=3&&w<=6&&h>=3&&h<=6;
const checkDims=(w,h)=>{if(!validDims(w,h))throw Error('Размер поля должен быть от 3 до 6 клеток.');};
export function goal(w,h,order='normal'){
 checkDims(w,h);const pos=[];
 if(order==='normal'){for(let i=0;i<w*h;i++)pos.push(i);}
 else if(order==='snake'){for(let y=0;y<h;y++)for(let x=0;x<w;x++)pos.push(y*w+(y%2?w-1-x:x));}
 else if(order==='spiral'){
  let l=0,r=w-1,t=0,b=h-1;
  while(l<=r&&t<=b){
   for(let x=l;x<=r;x++)pos.push(t*w+x);t++;
   for(let y=t;y<=b;y++)pos.push(y*w+r);r--;
   if(t<=b){for(let x=r;x>=l;x--)pos.push(b*w+x);b--;}
   if(l<=r){for(let y=b;y>=t;y--)pos.push(y*w+l);l++;}
  }
 }else throw Error('Неизвестный порядок фишек.');
 const a=Array(w*h);pos.forEach((p,i)=>a[p]=i===pos.length-1?0:i+1);return a;
}
export function validBoard(a,w,h){
 return validDims(w,h)&&Array.isArray(a)&&a.length===w*h&&a.every(x=>Number.isInteger(x)&&x>=0&&x<a.length)&&new Set(a).size===a.length;
}
const eq=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
export const won=eq;
function check(a,w,h){if(!validBoard(a,w,h))throw Error('Каждое число и пустая клетка должны встретиться ровно один раз.');}
export function parity(a,w,h,target=goal(w,h)){
 check(a,w,h);check(target,w,h);
 const rank=new Map(target.filter(x=>x!==0).map((n,i)=>[n,i]));
 const p=a.filter(x=>x!==0).map(x=>rank.get(x));let inversions=0;
 for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++)if(p[i]>p[j])inversions++;
 const row=h-Math.floor(a.indexOf(0)/w),goalRow=h-Math.floor(target.indexOf(0)/w);
 return {inversions,row,goalRow,solvable:w%2===1?inversions%2===0:(inversions+row-goalRow)%2===0};
}
export const solvable=(a,w,h,t=goal(w,h))=>parity(a,w,h,t).solvable;
function rng(seed){
 let s=Number(seed)>>>0;
 return ()=>{s=(s+0x6d2b79f5)>>>0;let z=s;z=Math.imul(z^(z>>>15),z|1);z^=z+Math.imul(z^(z>>>7),z|61);return ((z^(z>>>14))>>>0)/4294967296;};
}
export function shuffle(w,h,seed,order='normal'){
 const target=goal(w,h,order),a=target.slice(),r=rng(seed);
 for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
 if(!solvable(a,w,h,target)){const i=a.findIndex(x=>x!==0),j=a.findIndex((x,k)=>k!==i&&x!==0);[a[i],a[j]]=[a[j],a[i]];}
 if(eq(a,target)){const z=a.indexOf(0),p=neighbors(z,w,h)[0];[a[z],a[p]]=[a[p],a[z]];}
 return a;
}
export function neighbors(index,w,h){
 const x=index%w,y=Math.floor(index/w),out=[];
 if(x>0)out.push(index-1);if(x<w-1)out.push(index+1);if(y>0)out.push(index-w);if(y<h-1)out.push(index+w);return out;
}
export function move(a,w,h,index){
 check(a,w,h);const b=a.slice(),steps=[];if(!Number.isInteger(index)||index<0||index>=a.length)return {board:b,steps};
 let z=b.indexOf(0);
 if(z===index)return {board:b,steps};
 const d=Math.floor(index/w)===Math.floor(z/w)?Math.sign(index-z):index%w===z%w?Math.sign(index-z)*w:0;
 if(!d)return {board:b,steps};
 while(z!==index){const p=z+d;[b[z],b[p]]=[b[p],b[z]];steps.push(p);z=p;}
 return {board:b,steps};
}
// Таблица расстояний 3×3 строится обратным поиском в ширину, без готовых записей решений.
const smallCache=new Map(), P=Array.from({length:9},(_,i)=>9**i), N=Array.from({length:9},(_,i)=>neighbors(i,3,3));
const code=a=>a.reduce((q,x,i)=>q+x*P[i],0);
function canonical(z){let n=1;return Array.from({length:9},(_,i)=>i===z?0:n++);}
function distances(z){
 if(smallCache.has(z))return smallCache.get(z);
 const end=canonical(z),k=code(end),map=new Map([[k,0]]),queue=new Int32Array(181440),gaps=new Uint8Array(181440);
 let read=0,write=1;queue[0]=k;gaps[0]=z;
 while(read<write){
  const s=queue[read],b=gaps[read++],d=map.get(s);
  for(const i of N[b]){const v=Math.floor(s/P[i])%9,ns=s+v*(P[b]-P[i]);if(!map.has(ns)){map.set(ns,d+1);queue[write]=ns;gaps[write++]=i;}}
 }
 if(smallCache.size>=3)smallCache.clear();smallCache.set(z,map);return map;
}
function shortest(a,target){
 const z=target.indexOf(0),rename=new Map(target.map((x,i)=>[x,canonical(z)[i]]));
 const b=a.map(x=>rename.get(x)),D=distances(z),moves=[];
 let c=code(b),blank=b.indexOf(0),d=D.get(c);
 if(d===undefined)throw Error('Этот расклад не собирается.');
 while(d){
  let found=false;
  for(const i of N[blank]){const v=b[i],next=c+v*(P[blank]-P[i]);if(D.get(next)===d-1){[b[blank],b[i]]=[b[i],b[blank]];moves.push(i);blank=i;c=next;d--;found=true;break;}}
  if(!found)throw Error('Не удалось построить путь.');
 }
 return {moves,stages:moves.length?[{start:0,end:moves.length,title:'Кратчайший путь: каждый ход приближает к цели.'}]:[]};
}
// Поиск по абстрактным состояниям: пустая клетка и одна/две нужные фишки.
// Остальные свободные фишки взаимозаменяемы, закреплённые клетки не трогаем.
function abstractPath(board,w,h,locked,tiles,positions){
 const n=w*h,t=tiles.length,base=n**(t+1),ns=Array.from({length:n},(_,i)=>neighbors(i,w,h).filter(x=>!locked.has(x)));
 const enc=(b,p,q=0)=>b+n*p+(t===2?n*n*q:0);
 const dec=s=>[s%n,Math.floor(s/n)%n,Math.floor(s/(n*n))];
 const from=enc(board.indexOf(0),board.indexOf(tiles[0]),t===2?board.indexOf(tiles[1]):0);
 const prev=new Int32Array(base).fill(-2),by=new Uint8Array(base),q=new Int32Array(base);
 let i=0,j=1,end=-1;q[0]=from;prev[from]=-1;
 while(i<j){
  const s=q[i++],[b,p,r]=dec(s);
  if(p===positions[0]&&(t===1||r===positions[1])){end=s;break;}
  for(const x of ns[b]){
   const next=enc(x,x===p?b:p,t===2?(x===r?b:r):0);
   if(prev[next]!==-2)continue;prev[next]=s;by[next]=x;q[j++]=next;
  }
 }
 if(end<0)throw Error('Не удалось расставить фишки в слое.');
 const out=[];
 while(prev[end]!==-1){out.push(by[end]);end=prev[end];}
 return out.reverse();
}
function finalPath(board,w,h,locked,target){
 const free=Array.from({length:board.length},(_,i)=>i).filter(i=>!locked.has(i));
 const s=free.map(i=>board[i]),t=free.map(i=>target[i]),queue=[{a:s,steps:[]}],seen=new Set([s.join(',')]);
 for(let k=0;k<queue.length;k++){
  const {a,steps}=queue[k];if(eq(a,t))return steps;
  const z=a.indexOf(0);
  for(const p of neighbors(free[z],w,h).filter(i=>free.includes(i))){const j=free.indexOf(p),b=a.slice();[b[z],b[j]]=[b[j],b[z]];const key=b.join(',');if(!seen.has(key)){seen.add(key);queue.push({a:b,steps:[...steps,p]});}}
 }
 throw Error('Последние клетки не собираются.');
}
function layered(a,w,h,target){
 const b=a.slice(),t=target.slice(),back=[],moves=[],stages=[],locked=new Set();
 // Переносим пустую клетку цели в правый нижний угол; в конце обратим эти перемещения.
 let z=t.indexOf(0);
 while(z%w<w-1){back.push(z);[t[z],t[z+1]]=[t[z+1],t[z]];z++;}
 while(z<w*(h-1)){back.push(z);[t[z],t[z+w]]=[t[z+w],t[z]];z+=w;}
 const run=(path,title)=>{
  const start=moves.length;
  for(const i of path){const z=b.indexOf(0);if(!neighbors(z,w,h).includes(i))throw Error('Неверный шаг решения.');[b[z],b[i]]=[b[i],b[z]];moves.push(i);}
  if(path.length)stages.push({start,end:moves.length,title});
 };
 const place=(pos,title)=>{
  const tiles=pos.map(i=>t[i]);run(abstractPath(b,w,h,locked,tiles,pos),title);pos.forEach(i=>locked.add(i));
 };
 for(let y=0;y<h-2;y++){
  for(let x=0;x<w-2;x++){const i=y*w+x;place([i],'Строка '+(y+1)+': поставьте фишку '+t[i]+'.');}
  const p=y*w+w-2;place([p,p+1],'Строка '+(y+1)+': поставьте рядом последние две фишки '+t[p]+' и '+t[p+1]+'.');
 }
 for(let x=0;x<w-2;x++){
  const p=(h-2)*w+x;place([p,p+w],'Две нижние строки: соберите столбец '+(x+1)+' из фишек '+t[p]+' и '+t[p+w]+'.');
 }
 run(finalPath(b,w,h,locked,t),'Соберите последние четыре клетки.');
 run(back.reverse(),'Переместите пустую клетку на её место в выбранном порядке.');
 if(!eq(b,target))throw Error('Не удалось завершить решение.');
 return {moves,stages};
}
export function solve(a,w,h,target=goal(w,h)){
 check(a,w,h);check(target,w,h);if(!solvable(a,w,h,target))throw Error('Этот расклад не собирается: нарушена чётность.');
 if(eq(a,target))return {moves:[],stages:[]};
 return w===3&&h===3?shortest(a,target):layered(a,w,h,target);
}
export function training(){
 const target=goal(4,4),out=[],seen=new Set();
 for(let seed=1;out.length<10;seed++){
  const r=rng(seed),a=target.slice();let z=a.indexOf(0),last=-1;
  for(let k=0;k<21+seed%11;k++){
   const n=neighbors(z,4,4).filter(i=>i>=8&&i!==last),p=n[Math.floor(r()*n.length)];[a[z],a[p]]=[a[p],a[z]];last=z;z=p;
  }
  const k=a.join(',');if(!seen.has(k)&&!eq(a,target)){out.push(a);seen.add(k);}
 }
 return out;
}
// Сохранение партии: проверяем всю цепочку ходов, а не доверяем полям из хранилища.
export function newGame(w,h,seed,order='normal',custom=null){
 const target=goal(w,h,order),a=custom===null?shuffle(w,h,seed,order):custom.slice();
 check(a,w,h);if(!solvable(a,w,h,target))throw Error('Этот расклад не собирается.');
 return {v:1,w,h,seed:Number(seed)>>>0,order,custom:custom!==null,start:a.slice(),board:a,history:[],moves:0,elapsed:0,assisted:false};
}
export function play(s,index){
 const r=move(s.board,s.w,s.h,index);
 if(!r.steps.length||won(s.board,goal(s.w,s.h,s.order)))return s;
 return {...s,board:r.board,moves:s.moves+r.steps.length,history:[...s.history,{from:s.board.indexOf(0),to:index,n:r.steps.length}]};
}
export function undo(s){
 if(!s.history.length)return s;
 const h=s.history.at(-1),r=move(s.board,s.w,s.h,h.from);
 if(r.steps.length!==h.n)return s;
 return {...s,board:r.board,moves:s.moves-h.n,history:s.history.slice(0,-1)};
}
export function restore(s){
 try{
  if(!s||s.v!==1||!validDims(s.w,s.h)||!Number.isInteger(s.seed)||s.seed<0||s.seed>4294967295||typeof s.custom!=='boolean'||typeof s.assisted!=='boolean'||!Number.isFinite(s.elapsed)||s.elapsed<0||s.elapsed>Number.MAX_SAFE_INTEGER||!Array.isArray(s.history)||s.history.length>50000)return null;
  const target=goal(s.w,s.h,s.order);
  if(!validBoard(s.start,s.w,s.h)||!validBoard(s.board,s.w,s.h)||!solvable(s.start,s.w,s.h,target)||(!s.custom&&!eq(s.start,shuffle(s.w,s.h,s.seed,s.order))))return null;
  let a=s.start.slice(),n=0;
  for(const h of s.history){if(!h||h.from!==a.indexOf(0))return null;const r=move(a,s.w,s.h,h.to);if(!r.steps.length||r.steps.length!==h.n)return null;a=r.board;n+=h.n;}
  if(!eq(a,s.board)||s.moves!==n)return null;
  return {...s,start:s.start.slice(),board:s.board.slice(),history:s.history.map(x=>({...x}))};
 }catch(e){return null;}
}
