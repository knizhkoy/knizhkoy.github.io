import {start,apply,moves,won,key,evaluate,rank,suit,red,top} from '../site/js/engine/solit.js';
class Heap{
 constructor(){this.a=[];}
 push(o){const a=this.a;a.push(o);let i=a.length-1;while(i){let p=(i-1)>>1;if(a[p].v>=o.v)break;a[i]=a[p];i=p;}a[i]=o;}
 pop(){const a=this.a;if(!a.length)return null;const out=a[0],v=a.pop();if(a.length){let i=0;while(i*2+1<a.length){let j=i*2+1;if(j+1<a.length&&a[j+1].v>a[j].v)j++;if(a[j].v<=v.v)break;a[i]=a[j];i=j;}a[i]=v;}return out;}
}
const safe=(s,m)=>{if(m[3]!=='h')return false;const c=m[0]==='c'?s.cols[m[1]][m[2]]:s.cells[m[1]],r=rank(c);return r<=2||s.home.every((n,j)=>j===suit(c)||red(c)===(j<2)||n>=r-1);};
function close(s){const a=[];while(!won(s)){const m=moves(s).find(m=>safe(s,m));if(!m)break;s=apply(s,m);a.push(m);}return {s,a};}
function freeSolve(seed,limit){
 const f=close(start('free',seed)),h=new Heap(),seen=new Set(),root={s:f.s,a:f.a,p:null,depth:f.a.length,v:0};root.v=evaluate(root.s);h.push(root);seen.add(key(root.s));let n=0;
 while(h.a.length&&n++<limit){const u=h.pop();if(won(u.s)){const a=[];let p=u;while(p){a.push(p.a);p=p.p;}return a.reverse().flat(1);}
  const firstEmpty=u.s.cols.findIndex(a=>!a.length);
  for(const m of moves(u.s)){
   if(m[3]==='c'&&!u.s.cols[m[4]].length&&(m[4]!==firstEmpty||m[0]==='c'&&m[2]===0))continue;
   const x=apply(u.s,m),f=close(x),k=key(f.s);if(seen.has(k))continue;seen.add(k);const a=[m,...f.a],depth=u.depth+a.length;
   h.push({s:f.s,a,p:u,depth,v:evaluate(f.s)-depth*.35});
  }
 }return null;
}
function dfsSolve(type,seed,max){
 const seen=new Set(),path=[];let count=0;
 function visit(s){
  if(won(s))return true;if(++count>max)return false;const k=key(s);if(seen.has(k))return false;seen.add(k);
  const a=moves(s).map(m=>({m,n:apply(s,m)})).sort((a,b)=>evaluate(b.n)-evaluate(a.n));
  for(const o of a){path.push(o.m);if(visit(o.n))return true;path.pop();if(count>max)break;}return false;
 }
 return visit(start(type,seed))?path:null;
}
// Компактный независимый поиск для «Гольфа»: 3 бита на высоту столбца,
// индекс запаса и значение верхней карты. Нет копирования массивов на каждом шаге.
function golfSolve(seed,limit=500000){
 const s=start('golf',seed),cols=s.cols.map(a=>a.map(rank)),stock=s.stock.map(rank),seen=new Set(),path=[];let count=0;
 const initial=cols.reduce((n,a,i)=>n+(a.length<<(3*i)),0);
 function visit(code,at,r){
  if(!code)return true;if(++count>limit)return false;
  const k=code+at*2097152+r*67108864;if(seen.has(k))return false;seen.add(k);
  for(let i=0;i<7;i++){const n=(code>>>(3*i))&7;if(n&&Math.abs(cols[i][n-1]-r)===1){path.push([i]);if(visit(code-(1<<(3*i)),at,cols[i][n-1]))return true;path.pop();}}
  if(at<stock.length){path.push(['d']);if(visit(code,at+1,stock[at]))return true;path.pop();}
  return false;
 }
 return visit(initial,0,rank(top(s.waste)))?path:null;
}
export const solve=(type,seed,limit=type==='free'?3500:40000)=>type==='free'?freeSolve(seed,limit):type==='golf'?golfSolve(seed,500000):dfsSolve(type,seed,limit);
if(process.argv[2]){
 const type=process.argv[2],part=Number(process.argv[3]??0),step=Number(process.argv[4]??1),wanted=Number(process.argv[5]??300);let n=0,tries=0;
 for(let seed=part+1;n<wanted;seed+=step){tries++;const a=solve(type,seed);if(a){process.stdout.write(JSON.stringify([seed,a])+'\n');n++;}if(tries%100===0)console.error(type,part,tries,n);}
 console.error('DONE',type,part,tries,n);
}
