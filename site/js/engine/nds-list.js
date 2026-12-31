// Лист расчёта для скачивания: 3 товара на страницу, размер A4.
import {summa} from './nds.js';
import {shirina} from './shirina.js';
const T=(t,x,y,size,o={})=>({t,x,y,size,...o});
const L=(y)=>({d:'M14 '+y+'L196 '+y,m:[0,0,1],stroke:'#888888',lw:0.3});
function wrap(t,w,size){const out=[];let s='';for(const c of t){if(shirina(s+c,size,true)>w){out.push(s);s=c;}else s+=c;}if(s)out.push(s);return out;}
export function raschetListy(r,mode){
 const pages=[];for(let k=0;k<r.lines.length;k+=3){
 const p=[T('Расчёт НДС',105,20,8),T(mode==='plus'?'Цены без НДС':'Цены с НДС',105,30,4.8),T('Лист '+(Math.floor(k/3)+1)+' из '+Math.ceil(r.lines.length/3),105,38,4.4)];
 r.lines.slice(k,k+3).forEach((row,i)=>{const y=48+i*62;const title=(k+i+1)+'. '+row.name;const lines=wrap(title,180,4.5);lines.slice(0,3).forEach((s,j)=>p.push(T(s,14,y+j*5.8,4.5,{sleva:true,zhirno:true})));
 p.push(T('Цена: '+summa(row.price)+' руб.; количество: '+row.qty,14,y+19,4.2,{sleva:true}));
 p.push(T('Ставка: '+row.rate+' %',14,y+25,4.2,{sleva:true}));
 for(const [j,label,key] of [[0,'Без НДС','net'],[1,'НДС','tax'],[2,'С НДС','gross']])p.push(T(label+': '+summa(row[key])+' руб.',14,y+32+j*6,4.5,{sleva:true}));
 p.push(L(y+48));});
 p.push(T('Итого по всем товарам, руб.',105,238,5.2));
 for(const [j,label,key] of [[0,'Без НДС','net'],[1,'НДС','tax'],[2,'С НДС','gross']])p.push(T(label+': '+summa(r[key]),14,248+j*8,4.6,{sleva:true,c:'#b30062'}));
 p.push(T('НДС округлён по каждой строке до копеек.',105,276,4.3));pages.push(p);}
 return pages;
}
