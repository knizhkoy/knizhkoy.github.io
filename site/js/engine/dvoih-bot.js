import {move,legal,sides,xor,rng,winFour} from './dvoih.js';
const choose=(s,ms)=>ms[rng((s.seed+Math.imul(s.ply+1,7919))>>>0)()%ms.length];
function dots(s,ms,level){
 const scored=ms.map(e=>{let close=0,risk=0;for(let i=0;i<s.cells.length;i++)if(s.cells[i]<0){const a=sides(s.n,i);if(a.includes(e)){const n=a.filter(x=>s.edges[x]>=0).length;if(n===3)close++;if(n===2)risk++;}}return {e,close,risk};});
 const captures=scored.filter(q=>q.close>0);if(captures.length)return captures.sort((a,b)=>b.close-a.close)[0].e;
 const safe=scored.filter(q=>q.risk===0);if(safe.length)return choose(s,safe.map(x=>x.e));
 if(level==='normal')return choose(s,ms);
 // Estimate how many cells the opponent can take consecutively after each risky edge.
 let best=ms[0],min=Infinity;for(const e of ms){let t=move(s,e),p=t.turn,count=0;for(let k=0;k<t.cells.length&&t.winner===null&&t.turn===p;k++){let m=null;for(let i=0;i<t.cells.length;i++)if(t.cells[i]<0){const missing=sides(t.n,i).filter(x=>t.edges[x]<0);if(missing.length===1){m=missing[0];break;}}if(m===null)break;const previous=t.cells.filter(v=>v===p).length;t=move(t,m);count+=t.cells.filter(v=>v===p).length-previous;}if(count<min){min=count;best=e;}}
 return best;
}
function evaluate(b,p){let sum=0;for(let y=0;y<6;y++)for(let x=0;x<7;x++)for(const [dy,dx] of [[0,1],[1,0],[1,1],[1,-1]]){const yy=y+3*dy,xx=x+3*dx;if(yy>=6||yy<0||xx<0||xx>=7)continue;const a=Array.from({length:4},(_,i)=>b[(y+i*dy)*7+x+i*dx]);const c=a.filter(v=>v===p).length,d=a.filter(v=>v===1-p).length;if(!d)sum+=[0,1,5,22,5000][c];if(!c)sum-=[0,1,5,22,5000][d];}for(let y=0;y<6;y++){if(b[y*7+3]===p)sum+=3;if(b[y*7+3]===1-p)sum-=3;}return sum;}
function four(s,ms,level){
 const p=s.turn,ordered=[3,2,4,1,5,0,6].filter(c=>ms.includes(c));
 for(const c of ordered)if(move(s,c).winner===p)return c;
 if(level==='normal'){const t={...s,turn:1-p};for(const c of ordered)if(move(t,c).winner===1-p)return c;return ordered[0];}
 function search(t,depth,a,b){if(t.winner!==null)return t.winner===2?0:t.winner===p?100000+depth:-100000-depth;if(!depth)return evaluate(t.board,p);const mx=t.turn===p;let z=mx?-Infinity:Infinity;for(const c of [3,2,4,1,5,0,6])if(legal(t).includes(c)){const w=search(move(t,c),depth-1,a,b);if(mx){z=Math.max(z,w);a=Math.max(a,z);}else{z=Math.min(z,w);b=Math.min(b,z);}if(b<=a)break;}return z;}
 let best=ordered[0],v=-Infinity;for(const c of ordered){const value=search(move(s,c),4,-Infinity,Infinity);if(value>v){best=c;v=value;}}return best;
}
export function bot(s,level='normal'){const ms=legal(s);if(!ms.length)return null;if(level==='simple')return choose(s,ms);if(s.key==='dots')return dots(s,ms,level);if(s.key==='four')return four(s,ms,level);if(s.key==='nim'){
 const wins=ms.filter(m=>xor(s.heaps.map((n,i)=>i===m.i?n-m.n:n))===0);if(level==='strong'&&wins.length)return wins[0];if(level==='normal'&&wins.length&&s.ply%3!==1)return wins[0];return choose(s,ms);}return null;}
