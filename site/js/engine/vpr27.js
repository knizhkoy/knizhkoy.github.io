import {CLASSES,DATES,SOURCES,CHECKED,FACTS,MATH_TOPICS,RU_TOPICS,ADVICE} from './vpr27-slova.js';
import {SCALES} from './vpr27-shkaly.js';
export {CLASSES,DATES,SOURCES,CHECKED,FACTS,SCALES,ADVICE};
const DAY=86400000;
export const grades=CLASSES.map(r=>r.grade);
export const info=g=>CLASSES.find(r=>r.grade===Number(g))||null;
export const asDay=s=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(s))throw Error('Укажите дату.');const v=Date.parse(s+'T00:00:00Z');if(!Number.isFinite(v)||new Date(v).toISOString().slice(0,10)!==s)throw Error('Укажите настоящую дату.');return v/DAY;};
export const iso=d=>new Date(d*DAY).toISOString().slice(0,10);
export const date=s=>s.split('-').reverse().join('.');
export const today=()=>{const t=new Date();return [t.getFullYear(),String(t.getMonth()+1).padStart(2,'0'),String(t.getDate()).padStart(2,'0')].join('-');};
export const weekday=s=>['Вс','Пн','Вт','Ср','Чт','Пт','Сб'][new Date(asDay(s)*DAY).getUTCDay()];
export const duration=n=>n===1?'1 урок, до 45 мин':'2 урока, до 45 мин каждый';
export const total=g=>{const c=info(g);return c?c.required.length+c.groups.length:0;};
export function countdown(g,reference,schoolDate=''){
 if(!info(g))throw Error('Выберите класс, который участвует в ВПР.');
 const now=asDay(reference),start=asDay(DATES.paper.start),end=asDay(DATES.paper.end),target=schoolDate?asDay(schoolDate):start;
 if(schoolDate&&(target<start||target>end))throw Error('Дата школы должна быть с 19 апреля по 21 мая 2027 года.');
 return {target:iso(target),days:Math.max(0,target-now),status:now>target?'passed':now===target?'today':'ahead',school:!!schoolDate,period:now<start?'before':now>end?'after':'during'};
}
export const scales=g=>SCALES.filter(s=>s.grade===Number(g));
export const scaleById=id=>SCALES.find(s=>s.id===id)||null;
const number=v=>{if(!/^\d+$/.test(String(v).trim()))throw Error('Введите целое неотрицательное число баллов.');const n=Number(v);if(!Number.isSafeInteger(n))throw Error('Слишком большое число.');return n;};
export function makeScale(max,a,b,c){const m=number(max),x=number(a),y=number(b),z=number(c);if(!(m>=3&&0<x&&x<y&&y<z&&z<=m))throw Error('Границы должны идти по возрастанию и не превышать максимум.');return [[0,x-1],[x,y-1],[y,z-1],[z,m]];}
export function mark(ranges,value){if(!ranges)throw Error('Шкала не подтверждена. Введите школьную шкалу.');const v=number(value),i=ranges.findIndex(([a,b])=>v>=a&&v<=b);if(i<0)throw Error('Балл не входит в шкалу: от 0 до '+ranges[3][1]+'.');return {grade:i+2,next:i===3?null:ranges[i+1][0]-v,max:ranges[3][1]};}
export const rangeText=r=>r[0]===r[1]?String(r[0]):r[0]+'–'+r[1];
export function subjectOptions(g){const c=info(g);if(!c)return [];
 const names=[...c.required,...c.groups].flatMap(r=>r.names).flatMap(n=>n=== 'Иностранный язык (английский, немецкий, французский)'?['Английский язык','Немецкий язык','Французский язык']:n=== 'Математика (базовая или углублённая)'?['Математика · базовый','Математика · углублённый']:n==='Физика (базовая или углублённая)'?['Физика · базовый','Физика · углублённый']:[n]);
 return names.flatMap(n=>{const matched=scales(g).filter(s=>[s.subject,s.level].filter(Boolean).join(' · ')===n);return matched.length?matched.map(s=>({id:s.id,label:s.label,scale:s})): [{id:'missing:'+n,label:n,scale:null}];});
}
export function prep(g,target,perWeek,reference){
 const c=info(g);if(!c)throw Error('Выберите класс.');
 const end=asDay(target),now=asDay(reference),n=Number(perWeek);
 if(end<asDay(DATES.paper.start)||end>asDay(DATES.paper.end))throw Error('Выберите дату в периоде ВПР: 19 апреля – 21 мая 2027 года.');
 if(!Number.isInteger(n)||n<1||n>7)throw Error('Выберите от 1 до 7 дней в неделю.');
 if(now>=end)return [];
 const start=Math.max(now,end-42),rows=[];
 const labels=[['Проверка и повторение','Реши несколько заданий без подсказок; отметь трудные темы.'],['Повторение правил','Повтори правило и выполни новое задание.'],['Задания по теме','Реши задачу; запиши ход мысли.'],['Разбор ошибок','Исправь ошибки и повтори похожее задание.'],['Пробная работа','Выполни часть образца без подсказок; проверь по критериям.'],['Лёгкое повторение','Повтори знакомые правила, уточни расписание, отдохни.']];
 for(let base=start;base<end;base+=7){const span=Math.min(7,end-base),week=Math.floor((base-start)/7),phase=Math.floor((base-(end-42))/7),idx=Math.max(0,Math.min(5,phase));const k=Math.min(span,n);
  for(let j=0;j<k;j++){const d=base+Math.floor(j*span/k),r=(rows.length)%3;const subject=r===0?'Русский язык':r===1?'Математика':'Дополнительный предмет';const topics=r===0?RU_TOPICS[g]:r===1?MATH_TOPICS[g]:['Уточни назначенный предмет, прочитай описание','Повтори тему по этому предмету','Реши задание и проверь ответ'];rows.push({date:iso(d),weekday:weekday(iso(d)),week:week+1,subject,task:topics[idx%3]+'. '+labels[idx][1]});}
 }
 return rows;
}
function fold(s){const e=new TextEncoder();let out='',line='';for(const c of s){if(e.encode(line+c).length>75){out+=line+'\r\n';line=' ';}line+=c;}return out+line;}
const icsEsc=s=>String(s).replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,');
export function ics(rows,stamp=new Date()){
 const dt=stamp.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z'),lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//VPR 2027//RU','CALSCALE:GREGORIAN'];
 rows.forEach((r,i)=>lines.push('BEGIN:VEVENT','UID:vpr27-'+r.date+'-'+i+'@local','DTSTAMP:'+dt,'DTSTART;VALUE=DATE:'+r.date.replace(/-/g,''),'DTEND;VALUE=DATE:'+iso(asDay(r.date)+1).replace(/-/g,''),'SUMMARY:'+icsEsc('Подготовка к ВПР: '+r.subject),'DESCRIPTION:'+icsEsc(r.task),'END:VEVENT'));
 lines.push('END:VCALENDAR');return lines.map(fold).join('\r\n')+'\r\n';
}
