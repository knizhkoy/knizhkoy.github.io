import { shirina } from './shirina.js';
export function materialyPdfParts(head, rows, notes) {
 const pages=[]; let out=[],y;
 const add=(text,size=4.4,bold=false)=>{
   let s='';
   for(const word of String(text).split(/\s+/)){
    const p=(s+' '+word).trim();
    if(s&&shirina(p,size,bold)*1.08>174){line(s,size,bold);s=word;}else s=p;
   }if(s)line(s,size,bold);
 };
 const newpage=()=>{out=[];pages.push(out);out.push({t:head,x:105,y:18,size:6,zhirno:true});y=31;};
 const line=(t,size,bold)=>{if(y>268)newpage();out.push({t,x:12,y,size,sleva:true,zhirno:bold});y+=size*1.55;};
 newpage();for(const row of rows)add(row);y+=5;for(const n of notes)add(n,4.4,true);
 return pages;
}
