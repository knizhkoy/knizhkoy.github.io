// Генератор сеток заранее, а не в браузере. Соблюдает границы слов и стрелок.
import {DIRECTIONS,normalize,wordCells,inspect,seeded} from '../site/js/engine/skanv.js';
export function makeGrid(w,h,id,dictionary){
 const random=seeded(id*7919+w*17+h),cells=Array(w*h).fill(null),used=new Set(),words=[];
 const inside=(x,y)=>x>=0&&x<w&&y>=0&&y<h;
 const pos=(x,y)=>inside(x,y)?y*w+x:-1;
 const byLen=new Map(),idx=new Map();
 for(const e of dictionary){const s=normalize(e[0]);if(s.length<2||s.length>12)continue;const row=[s,e[1],e[2]];if(!byLen.has(s.length))byLen.set(s.length,[]);byLen.get(s.length).push(row);for(let i=0;i<s.length;i++){const k=s.length+':'+i+':'+s[i];if(!idx.has(k))idx.set(k,[]);idx.get(k).push(row);}}
 const letter=c=>c&&c.type==='letter';
 const blocked=c=>c&&(c.type==='q'||c.type==='block');
 function candidates(){
  const out=[];
  for(let q=0;q<cells.length;q++){
   if(cells[q]&&cells[q].type!=='block')continue;
   for(const [dir,d] of Object.entries(DIRECTIONS)){
    const dirBit=d.dx?1:2,qx=q%w,qy=Math.floor(q/w),x=qx+d.sx,y=qy+d.sy,first=pos(x,y);if(first<0)continue;
    const pre=pos(x-d.dx,y-d.dy);if(pre>=0&&pre!==q&&letter(cells[pre]))continue;
    const path=[],constraints=[];let newCells=0;
    for(let l=1;l<=12;l++){
     const a=x+(l-1)*d.dx,b=y+(l-1)*d.dy,i=pos(a,b);if(i<0||i===q||blocked(cells[i]))break;
     const c=cells[i];if(letter(c)){if(c.mask&dirBit)break;constraints.push([l-1,c.ch]);}
     else{const sides=d.dx?[pos(a,b-1),pos(a,b+1)]:[pos(a-1,b),pos(a+1,b)];if(sides.some(j=>j>=0&&letter(cells[j])))break;newCells++;}
     path.push(i);const end=pos(a+d.dx,b+d.dy);if(l<2||end>=0&&letter(cells[end])||!newCells)continue;
     let list=byLen.get(l);if(!list)continue;
     for(const [k,ch] of constraints){const v=idx.get(l+':'+k+':'+ch);if(!v){list=null;break;}if(v.length<list.length)list=v;}
     if(!list)continue;
     // Find an unused dictionary match by scanning from deterministic random index.
     const offset=random(list.length);let e=null;
     for(let k=0;k<list.length;k++){const v=list[(offset+k)%list.length];if(!used.has(v[0])&&constraints.every(([j,ch])=>v[0][j]===ch)){e=v;break;}}
     if(!e)continue;
     const value=newCells*.85+constraints.length*3.8-Math.abs(l-5)*.8+(cells[q]?.type==='block'?1.7:0)-(end>=0&&!cells[end]?0.55:0)-(pre>=0&&pre!==q&&!cells[pre]?0.55:0)+(dir.length===2?0.6:0)+random(100)/100;
     out.push({q,dir,dirBit,path:path.slice(),pre,end,e,value});
    }
   }
  }
  return out;
 }
 for(let n=0;n<w*h;n++){
  const a=candidates();if(!a.length)break;
  a.sort((a,b)=>b.value-a.value);const best=a[0],v=best.e;cells[best.q]={type:'q'};used.add(v[0]);
  for(const i of [best.pre,best.end])if(i>=0&&i!==best.q&&!cells[i])cells[i]={type:'block'};
  best.path.forEach((i,j)=>{if(cells[i]?.type==='letter')cells[i].mask|=best.dirBit;else cells[i]={type:'letter',ch:v[0][j],mask:best.dirBit};});
  words.push({q:best.q,dir:best.dir,answer:v[0],short:v[1],full:v[2]});
 }
 const letters=cells.map(c=>letter(c)?c.ch:'.').join(''),art=cells.flatMap((c,i)=>!c||c.type==='block'?[i]:[]);
 const grid={id,w,h,letters,art,words};const errors=inspect(grid).errors;if(errors.length)throw Error(errors.join('; '));return grid;
}
