import {shirina} from './shirina.js';
import {DATA,headline,month,MONTHS,CHECKED,date,select} from './izm27.js';
const L=(t,x,y,size=4.5,o={})=>({t:String(t),x,y,size,sleva:true,...o});
const T=(t,x,y,size=5,o={})=>({t:String(t),x,y,size,...o});
const line=(x,y,X,Y)=>({d:'M'+x+' '+y+'L'+X+' '+Y,m:[0,0,1],stroke:'#777777',lw:.25});
const box=(x,y,w,h)=>({d:'M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',m:[0,0,1],fill:'#ffffff',stroke:'#777777',lw:.3});
const title=(t,sub)=>[T(t,105,18,6.2,{zhirno:true}),T(sub,105,26,4.3)];
export function wrap(t,w=163,size=4.4,bold=false){
 const result=[];let row='';
 for(const word of String(t).split(/ +/)){const next=row?row+' '+word:word;if(row&&shirina(next,size,bold)>w){result.push(row);row=word;}else row=next;}
 if(row)result.push(row);return result;
}
function block(text,x,y,size=4.4,w=163,bold=false){const rows=wrap(text,w,size,bold);return {parts:rows.map((t,i)=>L(t,x,y+i*6.2,size,{zhirno:bold})),end:y+rows.length*6.2};}
const brief={
mrot:'МРОТ: 28 935 руб. за полную норму труда.',
pm:'Прожиточный минимум: 20 227 руб. на душу по России.',
sick:'Оплачиваемый больничный по уходу за ребёнком: годовой лимит увеличен на 30 дней.',
ip:'Взносы за себя: 61 154 руб.; максимум дополнительного 1% – 342 923 руб.',
patent:'Предельный доход для патента – 15 млн руб.',
deposit:'Отдельное страховое возмещение для определённых долгосрочных вкладов – до 2 млн руб.',
pensionfeb:'Индексация страховых пенсий. Итоговый процент ещё не утверждён.',
matcap:'Индексация маткапитала по фактической инфляции.',
utilities:'Новые региональные индексы коммунальных платежей.',
ndfl:'Единая шкала НДФЛ 13–22% для большинства доходов резидентов.'
};
export function mainSheet(){
 const out=title('Главные изменения 2027 года','Проверено '+CHECKED+'. Федеральные нормы.');
 headline().forEach((r,i)=>{const y=39+i*23.6;out.push(L(date(r.date)+'  '+r.title,12,y,4.8,{zhirno:true}));out.push(...block(brief[r.id],12,y+7.2,4.4).parts);if(i<9)out.push(line(12,y+16.6,198,y+16.6));});
 out.push(T('Уточняйте региональные условия и актуальные размеры выплат.',105,278,4.3));return out;
}
export function calendarSheet(from,to){
 const out=title('Календарь перемен 2027',(from===to?MONTHS[from-1]:MONTHS[from-1]+' – '+MONTHS[to-1].toLowerCase())+'. Проверено '+CHECKED);
 const rows=[];for(let n=from;n<=to;n++){rows.push([MONTHS[n-1],true]);const items=month(n);if(items.length)items.forEach(r=>rows.push([date(r.date)+'  '+r.title,false]));else rows.push(['В этом месяце нет событий в списке.',false]);}
 const gap=233/rows.length, start=39;
 rows.forEach(([t,b],i)=>{const y=start+i*gap;out.push(L(t,b?12:17,y,b?5:4.5,{zhirno:b}));});
 out.push(T('Список не заменяет проверку новых нормативных актов.',105,278,4.3));return out;
}
export function checklistSheet(){
 const out=title('Что мне сделать','2027 год. Запишите свои дела и отметьте выполненное.');
 const labels=['Зарплата и налоги','Пенсия','Пособия для семьи','Вклады и кредиты','Жильё и коммунальные услуги','Машина и дороги','Покупки и маркировка','Другие дела'];
 labels.forEach((t,i)=>{const y=39+i*30;out.push(box(12,y-4,5,5),L(t,21,y,5,{zhirno:true}),line(21,y+11,198,y+11),line(21,y+21,198,y+21));});return out;
}
function card(r){
 const parts=[];let y=0;
 for(const [t,b,sz] of [[date(r.date)+'  '+r.title,true,4.8],['Что стало: '+r.next,false,4.4],['Кого касается: '+r.who,false,4.4],['Что сделать: '+r.action,false,4.4],[r.act,false,4.2]]){
  const a=block(t,16,y,sz,160,b);parts.push(...a.parts);y=a.end+1.5;
 }
 return {parts,h:y+4};
}
export function personalSheets(tags){
 const cards=select(tags).map(card), groups=[];let current=[],height=0;
 for(const c of cards){if(current.length&&height+c.h>226){groups.push(current);current=[];height=0;}current.push(c);height+=c.h;}
 if(current.length)groups.push(current);
 if(!groups.length)return [[...title('Мой список изменений','Проверено '+CHECKED),L('Ничего не выбрано.',12,44,5)]];
 return groups.map((group,i)=>{const out=title('Мой список изменений 2027','Проверено '+CHECKED+'; лист '+(i+1)+' из '+groups.length);let y=38;
 const padding=group.length>1?Math.max(0,(225-group.reduce((sum,c)=>sum+c.h,0))/(group.length-1)):0;group.forEach(c=>{out.push(box(12,y-4,5,5));out.push(...c.parts.map(p=>({...p,x:p.x+5,y:p.y+y})));y+=c.h+padding;});return out;});
}
