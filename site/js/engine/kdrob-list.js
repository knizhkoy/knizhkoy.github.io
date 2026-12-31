// Расчёт макета PDF, без потери цифр.
import {shirina} from './shirina.js';
const S=4.6,W=169,h=6.8;
const text=(t,x,y,size=S,bold=false)=>({t:String(t),x,y,size,sleva:true,zhirno:bold});
const line=(x1,y,x2)=>({d:`M${x1} ${y}H${x2}`,m:[0,0,1],stroke:'#222222',lw:.35});
function wrap(value,width=W,size=S,bold=false){
 const lines=[];let cur='';
 for(const word of String(value).replace(/\u00a0/g,' ').split(/(\s+)/).filter(Boolean)){
  if(shirina(cur+word,size,bold)<=width){cur+=word;continue;}
  if(cur.trim()){lines.push(cur.trimEnd());cur='';}
  if(!word.trim())continue;
  for(const c of word){if(cur&&shirina(cur+c,size,bold)>width){lines.push(cur);cur='';}cur+=c;}
 }
 if(cur.trim())lines.push(cur.trimEnd());return lines;
}
function atom(q){
 if(typeof q==='string')return wrap(q.trim(),(W-2)/1.08).map(t=>({w:shirina(t,S)*1.08+2,h:7,paint:(x,y)=>[text(t,x,y+5)]}));
 const top=wrap(q.c,(W-4)/1.08),bottom=wrap(q.z,(W-4)/1.08),w=Math.max(...top.concat(bottom).map(t=>shirina(t,S)*1.08))+4;
 return [...(q.w?atom(q.w):[]),{w,h:(top.length+bottom.length)*h+3,paint:(x,y)=>{
  const out=top.map((t,i)=>text(t,x+(w-shirina(t,S)*1.08)/2,y+5+i*h));
  const yy=y+top.length*h;out.push(line(x+1,yy,x+w-1));
  out.push(...bottom.map((t,i)=>text(t,x+(w-shirina(t,S)*1.08)/2,yy+6+i*h)));return out;
 }}];
}
function rows(qs){
 const out=[];let rr=[],w=0;
 for(const a of qs.flatMap(atom)){if(rr.length&&w+a.w>W){out.push(rr);rr=[];w=0;}rr.push(a);w+=a.w;}
 if(rr.length)out.push(rr);return out;
}
export function documentPages(report){
 const pages=[];let list=[],y=0;
 const start=()=>{list=[text('Решение дробей',12,18,6.6,true)];pages.push(list);y=29;};
 start();
 function space(k){if(y+k>280)start();}
 function words(s,size=S,bold=false){for(const t of wrap(s,W,size,bold)){space(size+3);list.push(text(t,12,y+size,size,bold));y+=size+2.8;}}
 function formula(qs){for(const row of rows(qs)){const H=Math.max(...row.map(a=>a.h));if(H>240)throw new Error('Слишком длинная строка решения.');space(H+2);let x=12;for(const a of row){list.push(...a.paint(x,y+(H-a.h)/2));x+=a.w;}y+=H+2;}}
 words(report.title,5.6,true);words('Ввод: '+report.expr);
 for(const r of report.rows){words(r.label,4.8,true);formula(r.line);}
 for(const s of report.steps){space(12);words(s.title,5,true);for(const row of s.lines)formula(row);words(s.note);y+=3;}
 return pages;
}
