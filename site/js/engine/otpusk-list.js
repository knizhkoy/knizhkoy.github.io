import {fmt,ru,MES} from './otpusk.js';
const T=(t,x,y,size,o={})=>({t,x,y,size,...o}),L=y=>({d:'M14 '+y+'L196 '+y,m:[0,0,1],stroke:'#888',lw:.25});
export function raschetListy(r){const p=[T('Расчёт отпускных',105,20,7.4),T(ru(r.start)+' – '+ru(r.last)+' · '+r.days+' оплачиваемых дней',105,30,4.6)];
 const rows=[['Месяц','Заработок, руб.','Искл. дни','Расч. дни'],...r.detail.map(x=>[MES[x.month-1]+' '+x.year,fmt(x.indexed),String(x.excluded),fmt(x.norm)])],xs=[38,95,143,177],h=Math.min(22,Math.floor(169/rows.length));
 rows.forEach((a,i)=>{const y=46+i*h;a.forEach((s,j)=>p.push(T(s,xs[j],y,4.4)));p.push(L(y+3));});
 const begin=46+rows.length*h+4,items=[['Учтённый заработок',fmt(r.earned)+' руб.'],['Расчётные дни',fmt(r.norm)],['Средний дневной заработок',fmt(r.avg)+' руб.'],['Начислено',fmt(r.gross)+' руб.'],['НДФЛ',fmt(r.tax)+' руб.'],['На руки',fmt(r.net)+' руб.']];
 // Итоги отдельно, чтобы 12 месяцев не теснились.
 const q=[T('Итоги расчёта отпускных',105,20,7.4),T('Расчёт примерный',105,30,4.6)];
 items.forEach(([a,b],i)=>{const y=48+i*30;q.push(T(a,14,y,5,{sleva:true}),T(b,14,y+11,6,{sleva:true,c:'#b30062'}),L(y+15));});
 q.push(T('Последняя дата выплаты: '+(r.pay?ru(r.pay):'уточнить'),14,242,4.5,{sleva:true}),T('Выход на работу: '+(r.next?ru(r.next):'уточнить график'),14,253,4.5,{sleva:true}),T('Налоговый год: '+r.taxYear,14,264,4.5,{sleva:true}),T('Точный расчёт делает бухгалтерия.',105,278,4.5));
 p.push(T('Годовая премия: '+fmt(r.annual)+' руб.',14,begin,4.6,{sleva:true}),T('Месячные суммы указаны с учтёнными премиями.',14,begin+12,4.5,{sleva:true}),T('Расчётные дни показаны с округлением.',14,277,4.5,{sleva:true}));
 return [p,q];}
