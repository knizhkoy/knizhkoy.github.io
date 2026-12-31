// Шахматы: a1 = 0, h8 = 63, заглавные буквы – белые, строчные – чёрные.
export const START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
export const FILES='abcdefgh';
export const IMENA={K:'король',Q:'ферзь',R:'ладья',B:'слон',N:'конь',P:'пешка'};
export const PRAVILA={K:'Король ходит на одну клетку в любую сторону, но не под шах.',Q:'Ферзь ходит на любое число клеток по вертикали, горизонтали или диагонали.',R:'Ладья ходит на любое число клеток по вертикали или горизонтали.',B:'Слон ходит на любое число клеток по диагонали.',N:'Конь ходит буквой Г: две клетки в одну сторону и одну поперёк. Он может перепрыгивать фигуры.',P:'Пешка ходит прямо на одну клетку, с начального места – на одну или две. Берёт по диагонали вперёд на одну клетку.'};
export const COST={P:1,N:3,B:3,R:5,Q:9,K:0};
export const color=p=>p?p===p.toUpperCase()?'w':'b':null;
export const other=c=>c==='w'?'b':'w';
export const sq=s=>typeof s==='string'&&/^[a-h][1-8]$/.test(s)?FILES.indexOf(s[0])+(Number(s[1])-1)*8:-1;
export const name=i=>FILES[i&7]+(1+(i>>3));
const x=i=>i&7,y=i=>i>>3, inside=(a,b)=>a>=0&&a<8&&b>=0&&b<8;
const N=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]], O=[[1,0],[-1,0],[0,1],[0,-1]],D=[[1,1],[1,-1],[-1,1],[-1,-1]],A=[...O,...D];
const piece=(c,t)=>c==='w'?t:t.toLowerCase();
export function fromFEN(fen=START){
 const [placement,turn,castle,ep,half='0',full='1']=fen.trim().split(/\s+/),rows=placement.split('/');
 if(rows.length!==8||!['w','b'].includes(turn))throw Error('Неверная позиция.');
 const b=Array(64).fill(null);
 rows.forEach((row,r)=>{let i=0;for(const c of row){if(/[1-8]/.test(c))i+=+c;else if(/[kqrbnpKQRBNP]/.test(c)&&i<8)b[(7-r)*8+i++]=c;else throw Error('Неверная фигура.');}if(i!==8)throw Error('Неверная строка доски.');});
 if(b.filter(v=>v==='K').length!==1||b.filter(v=>v==='k').length!==1)throw Error('Нужны два короля.');
 return {b,turn,castle:castle==='-'?'':castle,ep:ep==='-'?-1:sq(ep),half:+half,full:+full};
}
export function toFEN(p){
 const rows=[];for(let r=7;r>=0;r--){let s='',n=0;for(let f=0;f<8;f++){const v=p.b[r*8+f];if(!v)n++;else{if(n)s+=n;n=0;s+=v;}}if(n)s+=n;rows.push(s);}
 return rows.join('/')+' '+p.turn+' '+(p.castle||'-')+' '+(p.ep<0?'-':name(p.ep))+' '+p.half+' '+p.full;
}
export function attacked(p,at,by){
 if(at<0)return false;const a=x(at),b=y(at);
 const t=piece(by,'P'),d=by==='w'?1:-1;
 for(const dx of [-1,1])if(inside(a+dx,b-d)&&p.b[(b-d)*8+a+dx]===t)return true;
 for(const [dx,dy] of N)if(inside(a+dx,b+dy)&&p.b[(b+dy)*8+a+dx]===piece(by,'N'))return true;
 for(const [dx,dy] of A){let cx=a+dx,cy=b+dy,k=1;while(inside(cx,cy)){
  const v=p.b[cy*8+cx];if(v){if(color(v)===by){const u=v.toUpperCase();if(u==='Q'||(u==='K'&&k===1)||(dx&&dy?u==='B':u==='R'))return true;}break;}cx+=dx;cy+=dy;k++;
 }}return false;
}
export const inCheck=(p,c=p.turn)=>attacked(p,p.b.indexOf(piece(c,'K')),other(c));
function pseudo(p,only=-1){
 const out=[], c=p.turn, enemy=other(c);
 const add=(from,to,extra={})=>{if(p.b[to]?.toUpperCase()==='K')return;if(extra.promotion){for(const promote of ['Q','R','B','N'])out.push({from,to,promote});}else out.push({from,to,...extra});};
 for(let i=0;i<64;i++){const v=p.b[i];if(!v||color(v)!==c||(only>=0&&only!==i))continue;const t=v.toUpperCase(),a=x(i),b=y(i);
  if(t==='P'){
   const d=c==='w'?1:-1, r=b+d,last=r===0||r===7;
   if(inside(a,r)&&!p.b[r*8+a]){add(i,r*8+a,{promotion:last});if(b===(c==='w'?1:6)&&!p.b[(b+2*d)*8+a])add(i,(b+2*d)*8+a,{double:true});}
   for(const dx of [-1,1])if(inside(a+dx,r)){
    const j=r*8+a+dx;if(color(p.b[j])===enemy)add(i,j,{promotion:last});
    else if(j===p.ep&&!p.b[j]&&p.b[b*8+a+dx]===piece(enemy,'P'))add(i,j,{ep:true});
   }continue;
  }
  for(const [dx,dy] of (t==='N'?N:t==='B'?D:t==='R'?O:A)){
   let ax=a+dx,by=b+dy;while(inside(ax,by)){const j=by*8+ax;const v2=p.b[j];if(color(v2)===c)break;add(i,j);if(v2||t==='K'||t==='N')break;ax+=dx;by+=dy;}
  }
  if(t==='K'&&i===(c==='w'?4:60)&&!inCheck(p,c)){
   const r=c==='w'?0:56;
   for(const side of ['K','Q']){
    const right=piece(c,side),rook=r+(side==='K'?7:0),middle=r+(side==='K'?5:3),to=r+(side==='K'?6:2);
    if(p.castle.includes(right)&&p.b[rook]===piece(c,'R')&&!p.b[middle]&&!p.b[to]&&(side==='K'||!p.b[r+1])&&!attacked(p,middle,enemy)&&!attacked(p,to,enemy))add(i,to,{castle:side});
   }
  }
 }
 return out;
}
// Быстрое внутреннее применение уже проверенного хода (не меняет исходное состояние).
export function apply(p,m){
 const b=p.b.slice(),v=b[m.from],t=v.toUpperCase(),c=p.turn, captured=b[m.to];b[m.from]=null;b[m.to]=m.promote?piece(c,m.promote):v;
 if(m.ep)b[m.to+(c==='w'?-8:8)]=null;
 if(m.castle){const r=c==='w'?0:56;b[r+(m.castle==='K'?7:0)]=null;b[r+(m.castle==='K'?5:3)]=piece(c,'R');}
 let castle=p.castle;
 if(t==='K')castle=castle.replace(piece(c,'K'),'').replace(piece(c,'Q'),'');
 const home={0:'Q',7:'K',56:'q',63:'k'};
 if(t==='R'&&home[m.from])castle=castle.replace(home[m.from],'');
 if(captured?.toUpperCase()==='R'&&home[m.to])castle=castle.replace(home[m.to],'');
 return {b,turn:other(c),castle,ep:m.double?(m.from+m.to)/2:-1,half:t==='P'||captured||m.ep?0:p.half+1,full:p.full+(c==='b'?1:0)};
}
export const legalMoves=(p,from=-1)=>pseudo(p,from).filter(m=>!inCheck(apply(p,m),p.turn));
export function move(p,from,to,promote){
 const m=legalMoves(p,from).find(m=>m.to===to&&m.promote===promote);
 if(!m)throw Error('Этот ход невозможен.');return apply(p,m);
}
export function perft(p,d){if(d===0)return 1;const a=legalMoves(p);if(d===1)return a.length;return a.reduce((n,m)=>n+perft(apply(p,m),d-1),0);}
export function positionKey(p){
 const f=toFEN(p).split(' ');if(p.ep>=0&&!legalMoves(p).some(m=>m.ep))f[3]='-';return f.slice(0,4).join(' ');
}
export function deadMaterial(p){
 const non=p.b.map((v,i)=>[v,i]).filter(([v])=>v&&v.toUpperCase()!=='K');
 return non.length===0||non.length===1&&'BN'.includes(non[0][0].toUpperCase())||non.length>0&&non.every(([v,i])=>v.toUpperCase()==='B'&&(x(i)+y(i))%2===(x(non[0][1])+y(non[0][1]))%2);
}
export function status(p,history=[]){
 const moves=legalMoves(p),check=inCheck(p);
 if(!moves.length)return {kind:check?'mate':'stalemate',check,moves,winner:check?other(p.turn):null};
 if(deadMaterial(p))return {kind:'material',check,moves};
 const key=positionKey(p),repeat=history.length?history.filter(k=>k===key).length:1;
 if(repeat>=5)return {kind:'five',check,moves};
 if(p.half>=150)return {kind:'seventyfive',check,moves};
 return {kind:'play',check,moves,claim:repeat>=3?'three':p.half>=100?'fifty':null};
}
export function claimForMove(p,m,history){
 const a=apply(p,m),key=positionKey(a);
 if(a.half>=100)return 'fifty';if(history.filter(k=>k===key).length>=2)return 'three';return null;
}
const NOT={K:'Кр',Q:'Ф',R:'Л',B:'С',N:'К',P:''};
export function notation(p,m){
 const v=p.b[m.from],t=v.toUpperCase(),cap=Boolean(p.b[m.to]||m.ep),after=apply(p,m);let s;
 if(m.castle)s=m.castle==='K'?'0-0':'0-0-0';
 else{let dis='';if(t==='P'&&cap)dis=FILES[x(m.from)];
  else if(t!=='P'){const amb=legalMoves(p).filter(a=>a.from!==m.from&&a.to===m.to&&p.b[a.from]===v);if(amb.length){if(!amb.some(a=>x(a.from)===x(m.from)))dis=FILES[x(m.from)];else if(!amb.some(a=>y(a.from)===y(m.from)))dis=String(1+y(m.from));else dis=name(m.from);}}
  s=NOT[t]+dis+(cap?'×':'')+name(m.to)+(m.promote?'='+NOT[m.promote]:'');
 }
 if(inCheck(after))s+=legalMoves(after).length?'+':'#';return s;
}
export function lessonMoves(t,at,c='w',target=-1){
 if(!IMENA[t]||!Number.isInteger(at)||at<0||at>=64)return [];
 const b=Array(64).fill(null),a=x(at),r=y(at),result=[];
 if(target===at)target=-1;
 if(t==='P'&&target<0){const d=c==='w'?1:-1;if(inside(a,r+d)){result.push({to:(r+d)*8+a,take:false});if(r===(c==='w'?1:6))result.push({to:(r+2*d)*8+a,take:false});for(const z of [-1,1])if(inside(a+z,r+d))result.push({to:(r+d)*8+a+z,take:true});}return result;}
 b[at]=piece(c,t);if(target>=0&&target<64)b[target]=piece(other(c),'N');
 const p={b,turn:c,castle:'',ep:-1},moves=t==='K'?legalMoves(p,at):pseudo(p,at);
 return [...new Map(moves.map(m=>[m.to,{to:m.to,take:Boolean(b[m.to])}])).values()];
}
const VALUES={P:100,N:320,B:330,R:500,Q:900,K:0};
function evaluate(p){let sum=0;p.b.forEach((v,i)=>{if(!v)return;const t=v.toUpperCase(),c=color(v),dist=Math.abs(x(i)-3.5)+Math.abs(y(i)-3.5);let n=VALUES[t];if(t==='N'||t==='B')n+=Math.round((7-dist)*4);if(t==='P')n+=(c==='w'?y(i):7-y(i))*5;sum+=(c==='w'?1:-1)*n;});return (p.turn==='w'?1:-1)*sum;}
const ranked=(p,m)=> (p.b[m.to]?VALUES[p.b[m.to].toUpperCase()]:m.ep?100:0)*10+(m.promote?VALUES[m.promote]:0);
function negamax(p,d,alpha,beta,limit,ply){
 if(Date.now()>=limit)throw Error('time');
 const m=legalMoves(p);if(!m.length)return inCheck(p)?-100000+ply:0;if(deadMaterial(p)||p.half>=150)return 0;
 if(d===0)return evaluate(p);let best=-Infinity;
 m.sort((a,b)=>ranked(p,b)-ranked(p,a));for(const x of m){const v=-negamax(apply(p,x),d-1,-beta,-alpha,limit,ply+1);best=Math.max(best,v);alpha=Math.max(alpha,v);if(alpha>=beta)break;}return best;
}
// Оценка одного корневого хода. В интерфейсе каждый ход перебирается отдельным setTimeout.
export function scoreMove(p,m,depth,deadline){return -negamax(apply(p,m),Math.max(0,depth-1),-Infinity,Infinity,deadline,1);}
export function computer(p,level=2,{now=Date.now,random=Math.random}={}){
 const a=legalMoves(p);if(!a.length)return null;if(level===1)return a[Math.floor(random()*a.length)];
 const limit=now()+550;let best=a[0],v=-Infinity;for(const m of a){try{const r=scoreMove(p,m,level,limit);if(r>v){v=r;best=m;}}catch{break;}}return best;
}
export const matingMoves=p=>legalMoves(p).filter(m=>{const n=apply(p,m);return inCheck(n)&&!legalMoves(n).length;});
