import {fmt,MONTHS} from './zarpl.js';
import {shirina} from './shirina.js';
const T=(t,y,size=4.4,bold=false)=>({t,x:12,y,size,sleva:true,zhirno:bold});
export function annualPdfParts(r,year){
 return [0,4,8].map((start,i)=>{
  const a=[T('Расчёт зарплаты за '+year+' год',19,6.2,true),T(MONTHS[start]+' – '+MONTHS[start+3].toLowerCase(),28,4.6,true)];let y=40;
  const line=(t,b=false)=>{let row='';for(const word of t.split(' ')){const next=(row+' '+word).trim();if(row&&shirina(next,4.4,b)*1.08>180){a.push(T(row,y,4.4,b));y+=6.5;row=word;}else row=next;}if(row){a.push(T(row,y,4.4,b));y+=6.5;}};
  for(const row of r.rows.slice(start,start+4)){
   line(MONTHS[row.month-1]+(row.active?'':' – нет начислений'),true);
   line('Начислено '+fmt(row.gross)+' руб.   НДФЛ '+fmt(row.tax)+' руб.');
   line('На руки '+fmt(row.net)+' руб.   Вычет '+fmt(row.deduction)+' руб.');y+=6;
  }
  if(i===2){line('Итого за год',true);line('Начислено '+fmt(r.total)+' руб.');line('НДФЛ '+fmt(r.tax)+' руб.');line('На руки '+fmt(r.net)+' руб.');}
  a.push(T('Справочный расчёт. Сверьте его с расчётным листком.',278,4.2));
  if(y>271)throw Error('Не помещается годовой расчёт.');
  return a;
 });
}
