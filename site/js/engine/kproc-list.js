// Макет таблицы долей А4. Строки переносятся без обрезки.
import {shirina} from './shirina.js';
const T=(t,x,y,size=4.6,bold=false)=>({t:String(t),x,y,size,sleva:true,zhirno:bold});
const path=d=>({d,m:[0,0,1],stroke:'#222222',lw:.3});
const widths=[86,54,46];
function wrap(t,w,bold=false){const out=[];let s='';for(const c of String(t)){if(s&&shirina(s+c,4.6,bold)*1.08>w){out.push(s);s='';}s+=c;}out.push(s);return out;}
export function sharePages(rows){
 if(!Array.isArray(rows)||rows.length<1||rows.length>12)throw Error('Нужна таблица долей.');
 const pages=[];let sheet,y;
 function line(vals,bold=false){const cc=vals.map((t,i)=>wrap(t,widths[i]-6,bold));const H=Math.max(12,Math.max(...cc.map(a=>a.length))*7+3);let x=12;for(let i=0;i<cc.length;i++){sheet.push(path(`M${x} ${y}V${y+H}`));cc[i].forEach((t,j)=>{if(t)sheet.push(T(t,x+3,y+7+j*7,4.6,bold));});x+=widths[i];}sheet.push(path(`M198 ${y}V${y+H}`),path(`M12 ${y+H}H198`));y+=H;}
 function start(){sheet=[T('Доли в процентах',12,18,7,true),path('M12 28H198')];pages.push(sheet);y=28;line(['Название','Число','Доля'],true);}
 start();
 for(const row of rows){if(!Array.isArray(row)||row.length!==3)throw Error('Неверная строка.');const H=Math.max(12,Math.max(...row.map((t,i)=>wrap(t,widths[i]-6).length))*7+3);if(y+H>272)start();line(row);}
 if(y+16>283)start();sheet.push(T('Сумма долей = 100 %',12,y+9,5.4,true));return pages;
}
