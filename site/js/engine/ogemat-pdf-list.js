import {shirina} from './shirina.js';
const T=(t,x,y,size=4.5,o={})=>({t:String(t),x,y,size,sleva:true,...o});
function wrap(t,w=182,size=4.4){const rows=[];let line='';for(const s of t.split(' ')){if(line&&shirina(line+' '+s,size,false)*1.08>w){rows.push(line);line=s;}else line+=(line?' ':'')+s;}if(line)rows.push(line);return rows;}
const head=p=>[{t:'План подготовки к ОГЭ',x:105,y:18,size:6.3,zhirno:true},{t:'Цель: '+p.celOtmetka+'; по шкале 2026 года',x:105,y:26,size:4.3}];
export function planSheets(p){
 let page=head(p),y=38,all=[];
 const opening='Отмечено '+p.estBallov+' баллов; план добавляет '+p.dobavitBallov+'. Цель – '+p.nuzhnoBallov+' баллов, не менее 2 по геометрии.';
 for(const line of wrap(opening)) {page.push(T(line,12,y,4.4));y+=6.3;}
 y+=4;
 for(const w of p.kalendar){const rows=wrap(w.temy.length?w.temy.map(z=>'№'+z.n+' '+z.short).join(', '):'Повторение и пробный вариант');
 if(y+rows.length*6.3+10>278){all.push(page);page=head(p);y=38;}
 page.push(T('Неделя '+w.nedelya,12,y,4.7,{zhirno:true}));y+=6.5;
 for(const r of rows){page.push(T(r,12,y,4.4));y+=6.3;}y+=3;
 }
 all.push(page);return all;
}
