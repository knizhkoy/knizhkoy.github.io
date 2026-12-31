import {shirina} from './shirina.js';
const T=(t,x,y,size,o={})=>({t:String(t),x,y,size,...o}),L=(d,fill='none',stroke='#222',lw=.25)=>({d,m:[0,0,1],fill,stroke,lw});
const rect=(x,y,w,h,fill)=>L('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',fill);
const OT='#b30062';
function wrap(s,w,z,bold=false){const a=[''];for(const q of s.split(' ')){const v=(a.at(-1)+' '+q).trim();if(a.at(-1)&&shirina(v,z,bold)*1.08>w)a.push(q);else a[a.length-1]=v;}return a;}
function entries(p,answer,z){const o=[];for(const d of [0,1]){o.push({h:true,d,t:d?'По вертикали':'По горизонтали'});for(const i of p.ordered){const w=p.words[i];if(w.d===d)o.push({h:false,d,t:w.num+'. '+(answer?w.answer.toLowerCase():w.clue+' ('+w.keys.length+')')});}}return o.map(q=>({...q,lines:wrap(q.t,88,z,q.h),height:q.h?z*1.55:wrap(q.t,88,z).length*z*1.25+.3}));}
function columns(p,answer,z){const a=entries(p,answer,z),sum=x=>x.reduce((s,q)=>s+q.height,0);let best=null;for(let i=2;i<a.length-1;i++){if(a[i-1].h)continue;const left=a.slice(0,i),right=a.slice(i);if(!right[0].h){const q={h:true,d:right[0].d,t:right[0].d?'По вертикали (прод.)':'По горизонтали (прод.)'};right.unshift({...q,lines:wrap(q.t,88,z,true),height:z*1.55});}const height=Math.max(sum(left),sum(right));if(!best||height<best.height)best={left,right,height};}return best;}
function drawGrid(out,p,y,width,answer,vision){const cell=width/p.size,x=(210-width)/2,num=vision?4.2:3.2;for(let i=0;i<p.cells.length;i++){const c=p.cells[i],xx=x+i%p.size*cell,yy=y+Math.floor(i/p.size)*cell;out.push(rect(xx,yy,cell,cell,c?'#fff':'#d6d6d6'));
 if(c?.num&&!answer)out.push(T(c.num,xx+.5,yy+num+.2,num,{sleva:true}));
 if(c&&answer)out.push(T(c.letter,xx+cell/2,yy+cell*.70,Math.max(4.2,Math.min(7.5,cell*.48)),{c:OT,zhirno:true}));}
}
export function listParts(p,answer=false,vision=false){
 const title='Кроссворд № '+p.id+(answer?' – ответы':''),out=[T(title,105,20,7.4),T(p.size+' × '+p.size+' · '+p.words.length+' слов'+(vision?' · крупный шрифт':''),105,29,4.5)];
 const z=vision?5.3:4.2,layout=columns(p,answer,z);
 // Use calculated clue space and keep the grid large. On answer sheets there is more room.
 let width=Math.min(vision?136:answer?135:120,Math.max(0,278-38-7-layout.height));
 if(width<p.size*(vision?8.8:answer?8.5:5.3))throw Error('Сетка и вопросы не помещаются на листе № '+p.id);
 drawGrid(out,p,36,width,answer,vision);
 for(const [j,arr] of [layout.left,layout.right].entries()){const x=14+94*j;let y=36+width+6+z;
  for(const q of arr){q.lines.forEach((s,i)=>out.push(T(s,x,y+i*z*1.25,z,{sleva:true,...(q.h?{zhirno:true,c:OT}:answer?{c:OT}:{})})));y+=q.height;}
 }
 // Fill the bottom on shorter answer sheets without crowding printed clues.
 const last=Math.max(...out.filter(q=>q.t).map(q=>q.y));if(last<268)out.push(T(answer?'Сверь буквы в пересечениях.':'Е и Ё считаются одной буквой.',105,280,4.5));
 return out;
}
export const raspechatat=p=>[listParts(p,false),listParts(p,true)];
