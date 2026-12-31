export const KEYS=['dots','four','nim','word','race'];
export const NAMES=['Точки и квадраты','Четыре в ряд','Ним','Угадай слово','Кто быстрее'];
export const ALPHABET='АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ'.split('');
export function rng(seed){let a=seed>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=Math.imul(a^(a>>>15),1|a);t^=t+Math.imul(t^(t>>>7),61|t);return (t^(t>>>14))>>>0;};}
export const seedOK=s=>Number.isInteger(s)&&s>=1&&s<=4294967295;
export const wordOK=w=>typeof w==='string'&&/^[А-ЯЁ]{2,20}$/.test(w);
export function sides(n,i){const r=Math.floor(i/n),c=i%n;return [r*n+c,(r+1)*n+c,n*(n+1)+r*(n+1)+c,n*(n+1)+r*(n+1)+c+1];}
export const xor=heaps=>heaps.reduce((a,b)=>a^b,0);
export function first(key,seed,starter=0,opts={}){
 if(!KEYS.includes(key)||!seedOK(seed)||![0,1].includes(starter))throw Error('Неверный номер или вид игры.');
 const base={key,seed,starter,turn:starter,winner:null,ply:0},R=rng(seed);
 if(key==='dots'){const n=opts.n??3;if(![3,5,7].includes(n))throw Error('Неверный размер поля.');return {...base,n,edges:Array(2*n*(n+1)).fill(-1),cells:Array(n*n).fill(-1)};}
 if(key==='four')return {...base,board:Array(42).fill(-1),last:-1};
 if(key==='nim'){const n=opts.heaps??3;if(![3,4,5].includes(n))throw Error('Неверное число кучек.');return {...base,heaps:Array.from({length:n},()=>2+R()%8)};}
 if(key==='word')return {...base,setter:starter,turn:1-starter,word:'',guess:[],miss:0};
 return {...base,phase:'ready',delay:1800+R()%3401,time:null,early:false};
}
export const points=s=>[s.cells.filter(v=>v===0).length,s.cells.filter(v=>v===1).length];
export function winFour(b,i){
 if(i<0||i>=42||b[i]<0)return false;const y=Math.floor(i/7),x=i%7,c=b[i];
 for(const [dy,dx] of [[0,1],[1,0],[1,1],[1,-1]]){let len=1;for(const d of [-1,1])for(let k=1;k<4;k++){const a=y+d*k*dy,z=x+d*k*dx;if(a<0||a>=6||z<0||z>=7||b[a*7+z]!==c)break;len++;}if(len>=4)return true;}
 return false;
}
export function legal(s){
 if(s.winner!==null)return [];
 if(s.key==='dots')return s.edges.map((v,i)=>v<0?i:-1).filter(i=>i>=0);
 if(s.key==='four')return Array.from({length:7},(_,i)=>i).filter(i=>s.board[i]<0);
 if(s.key==='nim')return s.heaps.flatMap((n,i)=>Array.from({length:n},(_,k)=>({i,n:k+1})));
 if(s.key==='word')return s.word?ALPHABET.filter(c=>!s.guess.includes(c)):[];
 return s.phase==='wait'||s.phase==='go'?[0,1]:[];
}
export function move(s,m){
 if(s.winner!==null)throw Error('Партия уже закончена.');
 if(s.key==='dots'){
  if(!Number.isInteger(m)||m<0||m>=s.edges.length||s.edges[m]!==-1)throw Error('Эта сторона уже занята.');
  const edges=s.edges.slice(),cells=s.cells.slice();edges[m]=s.turn;let n=0;
  for(let i=0;i<cells.length;i++)if(cells[i]===-1&&sides(s.n,i).every(e=>edges[e]>=0)){cells[i]=s.turn;n++;}
  let winner=null;if(cells.every(v=>v>=0)){const [a,b]=points({cells});winner=a===b?2:a>b?0:1;}
  return {...s,edges,cells,turn:n?s.turn:1-s.turn,winner,ply:s.ply+1};
 }
 if(s.key==='four'){
  if(!legal(s).includes(m))throw Error('Этот столбец заполнен.');
  const board=s.board.slice();let i=35+m;while(board[i]!==-1)i-=7;board[i]=s.turn;
  return {...s,board,last:i,turn:1-s.turn,winner:winFour(board,i)?s.turn:board.every(v=>v>=0)?2:null,ply:s.ply+1};
 }
 if(s.key==='nim'){
  if(!m||!Number.isInteger(m.i)||!Number.isInteger(m.n)||m.i<0||m.i>=s.heaps.length||m.n<1||m.n>s.heaps[m.i])throw Error('Возьмите хотя бы один камешек из одной кучки.');
  const heaps=s.heaps.slice();heaps[m.i]-=m.n;
  return {...s,heaps,turn:1-s.turn,winner:heaps.every(v=>v===0)?s.turn:null,ply:s.ply+1};
 }
 if(s.key==='word'){
  if(!s.word){const w=String(m).trim().toUpperCase();if(!wordOK(w))throw Error('Введите одно слово из 2–20 русских букв.');return {...s,word:w};}
  if(!legal(s).includes(m))throw Error('Эту букву уже открывали.');
  const guess=s.guess.concat(m),miss=s.miss+Number(!s.word.includes(m)),won=[...s.word].every(c=>guess.includes(c));
  return {...s,guess,miss,winner:won?s.turn:miss>=6?s.setter:null,ply:s.ply+1};
 }
 throw Error('Для игры на реакцию используйте отдельный сигнал.');
}
export function raceStart(s){if(s.key!=='race'||s.phase!=='ready'||s.winner!==null)throw Error('Сначала начните новый раунд.');return {...s,phase:'wait'};}
export function raceSignal(s){if(s.key!=='race'||s.phase!=='wait')return s;return {...s,phase:'go'};}
export function racePress(s,p,ms=0){
 if(s.key!=='race'||!legal(s).includes(p))return s;
 const early=s.phase==='wait';return {...s,phase:'over',winner:early?1-p:p,early,time:early?null:Math.max(0,Math.round(ms)),ply:1};
}
export function racePause(s){return s.key==='race'&&['wait','go'].includes(s.phase)?{...s,phase:'ready'}:s;}
export function valid(s){
 if(!s||!KEYS.includes(s.key)||!seedOK(s.seed)||![0,1].includes(s.starter)||![0,1].includes(s.turn)||![null,0,1,2].includes(s.winner)||!Number.isInteger(s.ply)||s.ply<0)return false;
 if(s.key==='dots')return [3,5,7].includes(s.n)&&s.edges.length===2*s.n*(s.n+1)&&s.cells.length===s.n*s.n&&[...s.edges,...s.cells].every(v=>[-1,0,1].includes(v))&&s.edges.filter(v=>v>=0).length===s.ply&&s.cells.every((v,i)=>(v>=0)===sides(s.n,i).every(e=>s.edges[e]>=0))&&((s.winner!==null)===s.cells.every(v=>v>=0));
 if(s.key==='four'){if(s.board.length!==42||!s.board.every(v=>[-1,0,1].includes(v))||s.board.filter(v=>v>=0).length!==s.ply)return false;for(let i=0;i<35;i++)if(s.board[i]>=0&&s.board[i+7]===-1)return false;return s.winner===null?!s.board.every(v=>v>=0)&&!winFour(s.board,s.last):s.winner===2?s.board.every(v=>v>=0)&&!winFour(s.board,s.last):s.board[s.last]===s.winner&&winFour(s.board,s.last);}
 if(s.key==='nim')return [3,4,5].includes(s.heaps.length)&&s.heaps.every(n=>Number.isInteger(n)&&n>=0&&n<=9)&&((s.winner!==null)===s.heaps.every(n=>n===0));
 if(s.key==='word')return [0,1].includes(s.setter)&&s.turn===1-s.setter&&(s.word===''||wordOK(s.word))&&Array.isArray(s.guess)&&s.guess.every(c=>ALPHABET.includes(c))&&new Set(s.guess).size===s.guess.length&&s.miss===s.guess.filter(c=>!s.word.includes(c)).length&&s.miss<=6;
 return ['ready','wait','go','over'].includes(s.phase)&&Number.isInteger(s.delay)&&s.delay>=1800&&s.delay<=5200&&(s.phase==='over')===(s.winner!==null);
}
