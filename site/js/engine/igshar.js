// Чистые правила двух игр. 0 – свободная клетка, 1–7 – цвета и узоры.
export const MODES={small:[7,4,5],normal:[9,5,7],calm:[9,5,7]};
export const COLORS=['','красный','синий','зелёный','жёлтый','фиолетовый','оранжевый','бирюзовый'];
export const validSeed=n=>Number.isInteger(n)&&n>=1&&n<=4294967295;
export function rng(seed){let x=seed>>>0||1;return n=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)%n;};}
function nextRandom(seed,n){let x=seed>>>0||1;x^=x<<13;x^=x>>>17;x^=x<<5;return [(x>>>0)%n,x>>>0];}
function draw(s,n){let [v,r]=nextRandom(s.random,n);s.random=r;return v;}
function colour(s){return 1+draw(s,s.colours);}
const inside=(n,x,y)=>x>=0&&y>=0&&x<n&&y<n;
export function adjacent(n,i){const x=i%n,y=Math.floor(i/n);return [[x-1,y],[x+1,y],[x,y-1],[x,y+1]].filter(([x,y])=>inside(n,x,y)).map(([x,y])=>y*n+x);}
export function road(board,n,from,to){
 if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||to<0||from>=board.length||to>=board.length||!board[from]||board[to])return null;
 const parents=Array(board.length).fill(-2),queue=[from];parents[from]=-1;
 for(let p=0;p<queue.length;p++){const i=queue[p];for(const j of adjacent(n,i))if(board[j]===0&&parents[j]===-2){parents[j]=i;if(j===to){const result=[to];let a=i;while(a!==-1){result.push(a);a=parents[a];}return result.reverse();}queue.push(j);}}return null;
}
// Только полные максимальные последовательности, пересечения считаются один раз.
export function lines(board,n,length){
 const marked=new Set(),dirs=[[1,0],[0,1],[1,1],[1,-1]];
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,v=board[i];if(!v)continue;
  for(const [dx,dy] of dirs){const a=x-dx,b=y-dy;if(inside(n,a,b)&&board[b*n+a]===v)continue;const run=[];let X=x,Y=y;while(inside(n,X,Y)&&board[Y*n+X]===v){run.push(Y*n+X);X+=dx;Y+=dy;}if(run.length>=length)run.forEach(j=>marked.add(j));}
 }return [...marked].sort((a,b)=>a-b);
}
function spawn(s,values){
 for(const v of values){const free=s.board.flatMap((c,i)=>c===0?[i]:[]);if(!free.length)break;s.board[free[draw(s,free.length)]]=v;}
}
export function begin(mode,seed){
 if(!Object.prototype.hasOwnProperty.call(MODES,mode)||!validSeed(seed))throw Error('Неверный номер или режим.');
 const [n,length,colours]=MODES[mode],s={mode,seed,random:seed,n,length,colours,board:Array(n*n).fill(0),next:[],score:0,moves:0,result:'playing'};
 if(mode==='calm'){const values=Array.from({length:colours*length},(_,i)=>Math.floor(i/length)+1);for(let i=values.length-1;i>0;i--){const j=draw(s,i+1);[values[i],values[j]]=[values[j],values[i]];}do{s.board.fill(0);spawn(s,values);}while(lines(s.board,n,length).length);}
 else {spawn(s,Array.from({length:3},()=>colour(s)));s.next=Array.from({length:3},()=>colour(s));}
 return s;
}
export function move(s,from,to){
 if(s.result!=='playing')return null;const path=road(s.board,s.n,from,to);if(!path)return null;
 const a={...s,board:s.board.slice(),next:s.next.slice(),moves:s.moves+1};a.board[to]=a.board[from];a.board[from]=0;let cleared=lines(a.board,a.n,a.length),freeTurn=cleared.length>0,added=0;
 if(!freeTurn&&a.mode!=='calm'){const before=a.board.filter(Boolean).length;spawn(a,a.next);added=a.board.filter(Boolean).length-before;a.next=Array.from({length:3},()=>colour(a));cleared=lines(a.board,a.n,a.length);}
 cleared.forEach(i=>a.board[i]=0);a.score+=cleared.length*10;
 if(!a.board.includes(0))a.result='lost';else if(a.mode==='calm'&&!a.board.some(Boolean))a.result='won';
 return {state:a,path,cleared,freeTurn,added};
}
export function winningMoves(board,n,length){
 const out=[];for(let from=0;from<board.length;from++)if(board[from])for(let to=0;to<board.length;to++)if(!board[to]){
  const a=board.slice();a[to]=a[from];a[from]=0;const hit=lines(a,n,length);if(hit.length&&road(board,n,from,to))out.push({from,to,count:hit.length});
 }return out;
}
export function hint(s){
 const win=winningMoves(s.board,s.n,s.length).sort((a,b)=>b.count-a.count)[0];
 if(win)return {...win,path:road(s.board,s.n,win.from,win.to),reason:'Этот ход сразу уберёт '+win.count+(win.count===4?' шарика':' шариков')+', образуя ряд или пересекающиеся ряды. Новые шарики не появятся.'};
 let best=null,bs=-Infinity;for(let from=0;from<s.board.length;from++)if(s.board[from])for(let to=0;to<s.board.length;to++)if(!s.board[to]){
  const path=road(s.board,s.n,from,to);if(!path)continue;const x=to%s.n,y=Math.floor(to/s.n),oldx=from%s.n,oldy=Math.floor(from/s.n);let val=0;
  for(let j=0;j<s.board.length;j++)if(j!==from&&s.board[j]===s.board[from]){const dx=Math.abs(j%s.n-x),dy=Math.abs(Math.floor(j/s.n)-y);if(dx===0||dy===0||dx===dy)val+=5-Math.min(4,Math.max(dx,dy));}
  val+=.2*(Math.abs(x-(s.n-1)/2)+Math.abs(y-(s.n-1)/2)-Math.abs(oldx-(s.n-1)/2)-Math.abs(oldy-(s.n-1)/2));if(val>bs){bs=val;best={from,to,path,reason:'Этот ход выбран по близости шариков одного цвета на общих линиях. Он не гарантирует ряд; проверьте следующий ход.'};}
 }return best;
}
export function create(mode,seed){return {state:begin(mode,seed),history:[],elapsed:0,reported:false};}
export function play(a,from,to){const r=move(a.state,from,to);return r?{...a,state:r.state,history:[...a.history,[from,to]],last:r}:null;}
export function undo(a){if(!a.history.length)return null;const history=a.history.slice(0,-1);let state=begin(a.state.mode,a.state.seed);for(const [f,t] of history)state=move(state,f,t).state;return {...a,state,history,last:null};}
// Стрелок: гексагональная сетка с чередованием 9 и 8 мест в ряду.
export const SHOOT_W=18,SHOOT_H=23.5,SHOOT_ROWS=12,DY=Math.sqrt(3);
const rowSize=(r,offset)=>((r+offset)%2===0?9:8);
export const cellKey=(r,c)=>r+','+c;
export function center(r,c,offset){return [1+2*c+(r+offset)%2,1+r*DY];}
export function hexNeighbors(rows,offset,r,c){
 const n=[];for(let a=r-1;a<=r+1;a++)if(a>=0&&a<rows.length)for(let b=Math.max(0,c-1);b<=Math.min(rowSize(a,offset)-1,c+1);b++)if(a!==r||b!==c){
  const [x,y]=center(r,c,offset),[X,Y]=center(a,b,offset);if(Math.hypot(x-X,y-Y)<2.01)n.push([a,b]);
 }return n;
}
function cluster(rows,offset,r,c,colour=null){const v=rows[r]?.[c];if(!v)return [];const queue=[[r,c]],seen=new Set([cellKey(r,c)]);for(let i=0;i<queue.length;i++){const [a,b]=queue[i];for(const [x,y] of hexNeighbors(rows,offset,a,b))if(rows[x][y]&&(colour===null||rows[x][y]===colour)&&!seen.has(cellKey(x,y))){seen.add(cellKey(x,y));queue.push([x,y]);}}return queue;}
export function hanging(rows,offset){const connected=new Set();for(let c=0;c<rows[0].length;c++)if(rows[0][c]&&!connected.has(cellKey(0,c)))cluster(rows,offset,0,c).forEach(([r,c])=>connected.add(cellKey(r,c)));return rows.flatMap((row,r)=>row.flatMap((v,c)=>v&&!connected.has(cellKey(r,c))?[[r,c]]:[]));}
function shooterColour(s){const colours=[...new Set(s.rows.flat().filter(Boolean))].sort((a,b)=>a-b);return colours.length?colours[draw(s,colours.length)]:1;}
export function beginShooter(seed){
 if(!validSeed(seed))throw Error('Неверный номер партии.');
 const s={mode:'shooter',seed,random:seed,offset:0,rows:Array.from({length:SHOOT_ROWS},(_,r)=>Array(rowSize(r,0)).fill(0)),colours:5,score:0,moves:0,result:'playing'};
 for(let r=0;r<4;r++)for(let c=0;c<s.rows[r].length;c++)s.rows[r][c]=colour(s);
 s.current=shooterColour(s);s.next=shooterColour(s);return s;
}
export const validAngle=a=>Number.isInteger(a)&&a>=-70&&a<=70;
// Угол от вертикали, отражение от боковых стен. Пересечение луча с окружностями, не дискретные скачки.
export function trajectory(s,angle){
 if(!validAngle(angle)||s.result!=='playing')return null;
 const rad=angle*Math.PI/180;let x=9,y=22.6,vx=Math.sin(rad),vy=-Math.cos(rad),points=[[x,y]],target=null,hit=null;
 const occupied=s.rows.flatMap((row,r)=>row.flatMap((v,c)=>v?[[r,c,...center(r,c,s.offset)]]:[]));
 for(let bounce=0;bounce<40;bounce++){
  let limit=(1-y)/vy,kind='top',wall=vx>0?(17-x)/vx:vx<0?(1-x)/vx:Infinity;
  if(wall<limit-1e-8){limit=wall;kind='wall';}
  for(const [r,c,X,Y] of occupied){const dx=x-X,dy=y-Y,b=dx*vx+dy*vy,C=dx*dx+dy*dy-4,D=b*b-C;if(D<-1e-8)continue;const t=-b-Math.sqrt(Math.max(0,D));if(t>=-1e-8&&t<limit-1e-8){limit=Math.max(0,t);kind='ball';hit=[r,c];}}
  x+=vx*limit;y+=vy*limit;points.push([x,y]);
  if(kind==='wall'){vx=-vx;continue;}
  let options=kind==='ball'?hexNeighbors(s.rows,s.offset,...hit):Array.from({length:s.rows[0].length},(_,c)=>[0,c]);
  options=options.filter(([r,c])=>!s.rows[r][c]).sort((a,b)=>{const A=center(...a,s.offset),B=center(...b,s.offset);return Math.hypot(A[0]-x,A[1]-y)-Math.hypot(B[0]-x,B[1]-y);});
  target=options[0]??null;break;
 }return {points,target,hit};
}
export function shoot(s,angle){
 const path=trajectory(s,angle);if(!path)return null;
 const a={...s,rows:s.rows.map(r=>r.slice()),moves:s.moves+1};
 if(!path.target){a.result='lost';return {state:a,path,popped:[],fallen:[],pushed:false};}
 const [r,c]=path.target;a.rows[r][c]=a.current;const group=cluster(a.rows,a.offset,r,c,a.current),popped=group.length>=3?group:[];popped.forEach(([x,y])=>a.rows[x][y]=0);
 const fallen=popped.length?hanging(a.rows,a.offset):[];fallen.forEach(([x,y])=>a.rows[x][y]=0);a.score+=popped.length*10+fallen.length*5;
 let pushed=false;if(!a.rows.some(row=>row.some(Boolean)))a.result='won';
 else if(a.moves%5===0){pushed=true;if(a.rows[SHOOT_ROWS-1].some(Boolean))a.result='lost';else{a.offset=1-a.offset;a.rows.pop();a.rows.unshift(Array.from({length:rowSize(0,a.offset)},()=>colour(a)));}}
 if(a.result==='playing'&&a.rows[SHOOT_ROWS-1].some(Boolean))a.result='lost';
 a.current=a.next;if(!a.rows.flat().includes(a.current))a.current=shooterColour(a);a.next=shooterColour(a);
 return {state:a,path,popped,fallen,pushed};
}
export function createShooter(seed){return {state:beginShooter(seed),history:[],elapsed:0,reported:false};}
export function playShooter(a,angle){const r=shoot(a.state,angle);return r?{...a,state:r.state,history:[...a.history,angle],last:r}:null;}
export function undoShooter(a){if(!a.history.length)return null;const history=a.history.slice(0,-1);let state=beginShooter(a.state.seed);for(const angle of history)state=shoot(state,angle).state;return {...a,state,history,last:null};}
export function shooterHint(s){let best=null;for(let angle=-70;angle<=70;angle+=2){const r=shoot(s,angle);if(r?.path.target){const score=r.popped.length*10+r.fallen.length*5+(r.state.result==='won'?10000:0)-(r.state.result==='lost'?10000:0);if(!best||score>best.score)best={angle,score,path:r.path,reason:r.popped.length?'Этот прицел соединит не меньше трёх одинаковых шариков.':'Этот прицел добавит шарик к полю. Попробуйте собрать группу одного цвета.'};}}return best;}
export function serialize(data){return JSON.stringify({version:1,active:data.active,records:data.records,games:Object.fromEntries(Object.entries(data.games).map(([k,a])=>[k,{seed:a.state.seed,history:a.history,elapsed:a.elapsed,reported:a.reported}]))});}
export function deserialize(raw){
 try{const a=JSON.parse(raw);if(a.version!==1||!['small','normal','calm','shooter'].includes(a.active)||!a.games||!a.records)return null;
 const games={},records={};for(const k of ['small','normal','calm','shooter']){const p=a.games[k],record=a.records[k];if(!p||!validSeed(p.seed)||!Array.isArray(p.history)||!Number.isSafeInteger(p.elapsed)||p.elapsed<0||typeof p.reported!=='boolean'||!Number.isSafeInteger(record)||record<0)return null;let g=k==='shooter'?createShooter(p.seed):create(k,p.seed);
 for(const m of p.history){g=k==='shooter'?playShooter(g,m):Array.isArray(m)&&m.length===2?play(g,...m):null;if(!g)return null;}games[k]={...g,elapsed:p.elapsed,reported:p.reported};records[k]=record;}
 return {version:1,active:a.active,records,games};
 }catch{return null;}
}
// Авторские позиции с одним выигрышным переносом: четыре шарика в ряду, пятый вне линии.
export function exercise(seed,n=7,length=4,colours=5){
 const r=rng(seed),board=Array(n*n).fill(0),d=[[1,0],[0,1],[1,1],[1,-1]][r(4)],x0=r(n-(d[0]?length-1:0)),y0=d[1]===-1?length-1+r(n-length+1):r(n-(d[1]?length-1:0)),row=Array.from({length},(_,j)=>(y0+j*d[1])*n+x0+j*d[0]),gap=row[r(length)],v=1+r(colours);
 row.forEach(i=>{if(i!==gap)board[i]=v;});const extras=board.flatMap((c,i)=>!c&&!row.includes(i)?[i]:[]),from=extras[r(extras.length)];board[from]=v;
 const free=board.flatMap((c,i)=>!c&&i!==gap?[i]:[]);for(let i=0;i<Math.min(5,free.length);i++){const j=i+r(free.length-i);[free[i],free[j]]=[free[j],free[i]];board[free[i]]=1+(v+r(colours-1))%colours;}
 return {seed,n,length,colours,board};
}
export function exercises(count=40,n=7,length=4,colours=5,from=1){
 const out=[],seen=new Set();for(let seed=from;out.length<count;seed++){const e=exercise(seed,n,length,colours),key=e.board.join('');if(!seen.has(key)&&!lines(e.board,n,length).length&&winningMoves(e.board,n,length).length===1){seen.add(key);out.push(e);}if(seed-from>10000)throw Error('Не удалось подобрать задачи');}return out;
}
