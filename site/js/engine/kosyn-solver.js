// Поиск с полной информацией. В список входят только партии с проверенным путём победы.
import {hody,applyKnown,vyigral,key,kolFound,rang,mast,top} from './kosyn.js';
const movesOf=(s)=>hody(s,{draw:false,foundationBack:true});
function safe(s,m){
 if(m.t!=='cf'&&m.t!=='wf')return false;
 const c=m.t==='cf'?top(s.cols[m.c]):top(s.waste),r=rang(c),su=mast(c);
 if(r<=2)return true;
 const other=su^1,op1=su<2?2:0,op2=op1+1;
 return s.found[op1]>=r-1&&s.found[op2]>=r-1&&s.found[other]>=r-2;
}
function close(s,path){
 while(!vyigral(s)){
  const m=movesOf(s).find(m=>safe(s,m));if(!m)break;
  path.push(m);s=applyKnown(s,m);
 }
 return s;
}
class Heap{
 constructor(){this.a=[];}
 push(x){const a=this.a;a.push(x);let i=a.length-1;while(i){const p=(i-1)>>1;if(a[p].score>=x.score)break;a[i]=a[p];i=p;}a[i]=x;}
 pop(){const a=this.a;if(!a.length)return null;const r=a[0],x=a.pop();if(a.length){let i=0;while(true){const l=i*2+1;if(l>=a.length)break;const j=l+1<a.length&&a[l+1].score>a[l].score?l+1:l;if(a[j].score<=x.score)break;a[i]=a[j];i=j;}a[i]=x;}return r;}
}
function rating(s,depth){
 const hidden=s.hidden.reduce((a,b)=>a+b,0);
 const found=kolFound(s),remaining=s.stock.length+s.waste.length;
 const empty=s.cols.filter(a=>!a.length).length;
 return found*8-hidden*15-remaining*1.25+empty*2-depth*.025;
}
function pathFor(node){const groups=[];while(node){groups.push(node.path);node=node.parent;}return groups.reverse().flat();}
export function solve(initial,{limit=10000,budget=Infinity,clock=()=>performance.now()}={}){
 const start=clock(),heap=new Heap(),seen=new Set();
 const first=[],root=close(initial,first);
 const rootNode={state:root,parent:null,path:first,depth:first.length,score:rating(root,first.length)};
 heap.push(rootNode);seen.add(key(root,true));let nodes=0,best=rootNode;
 function add(s,parent,path){
  s=close(s,path);
  const k=key(s,true);if(seen.has(k))return;
  seen.add(k);
  const depth=parent.depth+path.length,node={state:s,parent,path,depth,score:rating(s,depth)};
  if(node.score>best.score)best=node;
  heap.push(node);
 }
 while(heap.a.length&&nodes<limit){
  if((nodes&31)===0&&clock()-start>budget)break;
  const node=heap.pop(),s=node.state;nodes++;
  if(vyigral(s))return {won:true,moves:pathFor(node),nodes};
  for(const m of movesOf(s)){
   if(m.t==='wc'||m.t==='wf')continue;
   // Перестановка полностью открытой колонки с королём в пустой столбец не меняет положение.
   if(m.t==='cc'&&m.i===0&&!s.cols[m.to].length)continue;
   add(applyKnown(s,m),node,[m]);
  }
  // Доступные карты колоды: перебираются циклы сдачи, но узлом становятся
  // только позиции, где из сброса сделан ход. Порядок карт и перевороты сохранены.
  let d=s,draws=[];const cycle=new Set();
  while(true){
   const k=d.stock.join(',')+'/'+d.waste.join(',');
   if(cycle.has(k))break;cycle.add(k);
   if(d.waste.length)for(const m of movesOf(d))if(m.t==='wc'||m.t==='wf')add(applyKnown(d,m),node,[...draws,m]);
   if(!d.stock.length&&!d.waste.length)break;
   d=applyKnown(d,{t:'d'});draws.push({t:'d'});
  }
 }
 return {won:false,moves:pathFor(best),nodes};
}
