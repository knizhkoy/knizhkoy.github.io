// Макет таблицы PDF в миллиметрах. Пагинация без обрезки строк.
import {shirina} from './shirina.js';
const T=(t,x,y,size=4.6,bold=false)=>({t:String(t),x,y,size,sleva:true,zhirno:bold});
const path=(d)=>({d,m:[0,0,1],stroke:'#222222',lw:.25});
function wrap(value,w,size=4.6,bold=false){
 const lines=[];let cur='';
 for(const ch of String(value)){
  if(cur&&shirina(cur+ch,size,bold)*1.08>w){lines.push(cur);cur='';}
  cur+=ch;
 }
 lines.push(cur);return lines;
}
export function tablePages(title,headers,rows,foot=''){
 const widths=headers[0]==='Круг'?[18,48,50,70]:[62,48,22,54];
 const pages=[];let sheet,y;
 const row=(values,bold=false)=>{
  const columns=values.map((v,i)=>wrap(v,widths[i]-6,4.6,bold));
  const H=Math.max(10,Math.max(...columns.map(x=>x.length))*6.5+3);
  let x=12;
  for(let i=0;i<columns.length;i++){
   sheet.push(path(`M${x} ${y}V${y+H}`));
   columns[i].forEach((t,j)=>{if(t)sheet.push(T(t,x+3,y+6.5+j*6.5,4.6,bold));});
   x+=widths[i];
  }
  sheet.push(path(`M198 ${y}V${y+H}`),path(`M12 ${y+H}H198`));y+=H;
 };
 const start=()=>{
  sheet=[T(title,12,18,6.4,true),path('M12 28H198')];pages.push(sheet);y=28;row(headers,true);
 };
 start();
 for(const r of rows){
  const H=Math.max(10,Math.max(...r.map((v,i)=>wrap(v,widths[i]-6).length))*6.5+3);
  if(y+H>274)start();row(r);
 }
 if(foot){const list=wrap(foot,174);if(y+list.length*7+8>282)start();list.forEach((t,i)=>sheet.push(T(t,12,y+8+i*7)));}
 return pages;
}
