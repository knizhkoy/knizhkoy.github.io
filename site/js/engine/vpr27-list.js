import {shirina} from './shirina.js';
import {CLASSES,DATES,CHECKED,ADVICE,info,duration,date,scales,rangeText,countdown,total} from './vpr27.js';
const L=(t,x,y,size=4.5,o={})=>({t:String(t),x,y,size,sleva:true,...o});
const T=(t,x,y,size=5,o={})=>({t:String(t),x,y,size,...o});
const line=(x,y,X,Y)=>({d:'M'+x+' '+y+'L'+X+' '+Y,m:[0,0,1],stroke:'#777777',lw:.24});
const box=(x,y,w,h)=>({d:'M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',m:[0,0,1],fill:'#ffffff',stroke:'#777777',lw:.25});
const title=(t,sub)=>[T(t,105,18,6.3,{zhirno:true}),T(sub,105,26,4.3)];
function wrap(t,w=166,size=4.4,bold=false){const rows=[];let row='';for(const word of String(t).split(' ')){if(row&&shirina(row+' '+word,size,bold)>w){rows.push(row);row=word;}else row+=(row?' ':'')+word;}if(row)rows.push(row);return rows;}
function block(t,x,y,size=4.4,w=166,bold=false){const rows=wrap(t,w,size,bold);return {parts:rows.map((t,i)=>L(t,x,y+i*6.1,size,{zhirno:bold})),end:y+rows.length*6.1};}
const short=n=>n.replace('Иностранный язык (английский, немецкий, французский)','иностранный язык').replace(' (базовая или углублённая)',' (баз. или угл.)');
const compact=r=>r.names.map(short).join(', ')+' ('+r.lessons+' ур.)';
export function scheduleSheet(){
 const out=title('ВПР 2027: сроки и предметы','Бумага: 19 апреля – 21 мая. Проверено '+CHECKED);
 const rows=CLASSES.map(c=>{const a=[c.grade+' класс: '+total(c.grade)+' работы', 'Для всех: '+c.required.map(compact).join('; '),...c.groups.map((r,i)=>'Один из группы '+(i+1)+': '+compact(r))];return a;});
 let y=37;
 rows.forEach((a,i)=>{out.push(L(a[0],12,y,4.8,{zhirno:true}));y+=6.3;a.slice(1).forEach(t=>{const b=block(t,12,y,4.2,169);out.push(...b.parts);y=b.end;});if(i<5)y+=11;});
 const notes=['Урок – не более 45 мин. Иностранный: английский, немецкий или французский.','Компьютер: отдельные предметы 5–8 классов, 19–28 апреля; резерв 29 апреля.','В 6, 7, 8, 10 классах есть исключения для школ – участников НСИ и МСИ.','Предметы назначает федеральный организатор. Точные даты сообщит школа.','Приказ Рособрнадзора от 28.04.2026 № 901.'];
 const start=Math.max(y+2,247);notes.forEach((t,i)=>{const a=block(t,12,start+i*6.3,4.2,169);out.push(...a.parts);});
 return out;
}
export function sixWeeks(){const out=title('План подготовки к ВПР','Запиши даты и темы. Отметь, что сделал.');for(let i=0;i<6;i++){const y=39+i*39;out.push(L('Неделя '+(i+1)+'     Даты:',12,y,5,{zhirno:true}),line(66,y+1,198,y+1),box(12,y+8,5,5),L(['Узнай формат и трудные темы','Повтори правила','Реши задания по темам','Разбери ошибки','Проверь себя по образцу','Повтори знакомое и отдохни'][i],21,y+12,4.5),line(12,y+22,198,y+22),line(12,y+31,198,y+31));}return out;}
export function memoSheet(){const out=title('Памятка перед ВПР','Проверь себя накануне и перед работой.');ADVICE.forEach((t,i)=>{const y=39+i*32;out.push(box(12,y-4,5,5),...block(t,21,y,5,157).parts,line(21,y+17,198,y+17));});return out;}
export function marksSheet(g){const rs=scales(g),out=title('Баллы ВПР: '+g+' класс','Рекомендации из проверенных копий описаний 2027 года.');
 const step=230/rs.length;
 rs.forEach((s,i)=>{const y=39+i*step;const label=[s.subject,s.level,s.course].filter(Boolean).join(', ');const a=block(label,12,y,4.3,170,true);out.push(...a.parts);out.push(L(s.ranges.map((r,j)=>(j+2)+': '+rangeText(r)).join('     '),15,a.end,4.3));});
 out.push(T('Неуказанные шкалы уточни в школе. Отметки в журнале – по её правилам.',105,278,4.2));return out;
}
function paged(titleText,subtitle,entries){const pages=[];let cur=title(titleText,subtitle),y=38,count=0;
 for(const [head,body] of entries){const h=block(head,12,0,4.7,166,true),b=block(body,12,0,4.4,166);const need=h.end+b.end+4;if(y+need>278&&count){pages.push(cur);cur=title(titleText,subtitle);y=38;count=0;}
 cur.push(...h.parts.map(p=>({...p,y:p.y+y})));y+=h.end;cur.push(...b.parts.map(p=>({...p,y:p.y+y})));y+=b.end+4;count++;}
 pages.push(cur);return pages;
}
export function mySheets(g,ref,schoolDate=''){
 const c=info(g),d=countdown(g,ref,schoolDate),entries=[];
 entries.push(['Когда',schoolDate?'Дата по школьному графику: '+date(schoolDate)+'.':'Бумага: 19 апреля – 21 мая 2027 года. Точный день сообщит школа.']);
 entries.push(['Отсчёт',d.status==='ahead'?'До '+(d.school?'выбранной даты':'начала федерального периода')+': '+d.days+' календарных дн.':d.status==='today'?'Выбранная дата или начало периода сегодня.':'Выбранная дата или начало периода уже прошли.']);
 c.required.forEach(r=>entries.push(['Обязательный предмет',r.names.join(', ')+'. '+duration(r.lessons)+'.']));
 c.groups.forEach((r,i)=>entries.push(['Один предмет из группы '+(i+1),r.names.join(', ')+'. '+duration(r.lessons)+'.']));
 if(c.computer.length)entries.push(['Компьютерный формат (если выбран школой)','19–28 апреля, резерв 29 апреля. '+c.computer.map(r=>r.names.join(' или ')+' – '+duration(r.lessons)).join('; ')+'.']);
 if(c.exception)entries.push(['Исключение','Уточните участие школы в НСИ или международных сопоставительных исследованиях.']);
 entries.push(['Источник','Приказ Рособрнадзора от 28.04.2026 № 901; письмо № 02-214 от 09.07.2026.']);
 return paged('Моя ВПР: '+g+' класс','Проверено '+CHECKED,entries);
}
export function prepSheets(g,rows,target){return paged('Подготовка к ВПР: '+g+' класс','Срок до '+date(target),rows.map(r=>[date(r.date)+' · '+r.weekday+' · '+r.subject,r.task]));}
