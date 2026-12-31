import {shirina} from './shirina.js';
import {CHECKED,TITLES,STAGES,SOURCES,schedule,date,minsText,daysText} from './rasoge.js';
const L=(t,x,y,size=4.5,o={})=>({t:String(t),x,y,size,sleva:true,...o});
const T=(t,x,y,size=5,o={})=>({t:String(t),x,y,size,...o});
const line=(x,y,X,Y)=>({d:'M'+x+' '+y+'L'+X+' '+Y,m:[0,0,1],stroke:'#777777',lw:.25});
const box=(x,y,w,h)=>({d:'M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',m:[0,0,1],fill:'#ffffff',stroke:'#777777',lw:.25});
const title=(t,sub)=>[T(t,105,17,6.3,{zhirno:true}),T(sub,105,25,4.2)];
function wrap(t,w,size,bold=false){const rows=[];let row='';for(const word of String(t).split(' ')){if(row&&shirina(row+' '+word,size,bold)*1.08>w){rows.push(row);row=word;}else row+=(row?' ':'')+word;}if(row)rows.push(row);return rows;}
function block(t,x,y,size=4.2,w=182,bold=false,step=5.4){const rows=wrap(t,w,size,bold);return {parts:rows.map((t,i)=>L(t,x,y+i*step,size,{zhirno:bold})),height:rows.length*step};}
const short=s=>s.replaceAll('Математика (база), Математика (профиль)','Математика (оба уровня)').replaceAll('Иностранные языки (письменно)','ин. языки (письм.)').replaceAll('Иностранные языки (устно)','ин. языки (устно)').replace('все предметы, кроме русского языка и математики','все предметы, кроме рус. яз. и мат.').replace('Математика (база)','Математика (база)').replace('Обществознание','Обществозн.').replace('Информатика','Информ.');
// Одна страница на вид экзамена, все периоды. Две узкие колонки, даты каждой группы расположены подряд.
export function scheduleSheet(kind){
 const src=SOURCES[kind],out=title(TITLES[kind]+' 2027: расписание','Приказ № '+src.num+' от 17.11.2026. Начало в 10:00.');
 const heads=kind==='oge'?['early','earlyReserve','main','reserve','september','septReserve']:['early','earlyReserve','main','reserve','retake','september','septReserve'];
 let sections=[];
 for(const key of heads){const rows=schedule(kind,key);if(!rows.length)continue;sections.push({key,rows});}
 const groups=kind==='oge'?[sections.slice(0,4),sections.slice(4)]:[sections.slice(0,3),sections.slice(3)];
 const groups2=kind==='oge'?[sections.slice(0,2),sections.slice(2)]:groups;
 // Досрочный период в первой колонке, основные и осенние даты распределены по двум колонкам.
 const actual=kind==='oge'?[sections.slice(0,3),sections.slice(3)]:groups2;
 const cols=actual.map((ss,i)=>{let parts=[],y=0;for(const sec of ss){
  const head=({early:'Досрочно',earlyReserve:'Резерв (досрочно)',main:'Основной период',reserve:'Резерв (основной)',retake:'Пересдача в июле',september:'Сентябрь',septReserve:'Резерв (сентябрь)'})[sec.key];
  parts.push({t:head,y,size:4.5,zhirno:true});y+=6.2;
  for(const r of sec.rows){const s=short(r.label);const lines=wrap(date(r.date).substring(0,5)+' '+r.day+'  '+s,87,4.2);for(const t of lines){parts.push({t,y,size:4.2});y+=5.1;}y+=.8;}
  y+=3;
 }return {parts,y};});
 const top=35, maxH=Math.max(...cols.map(c=>c.y));
 if(maxH>227){ // Более плотные колонки используют сокращённые записи предметов.
  throw Error('Расписание не помещается: '+kind+' '+maxH);
 }
 for(let i=0;i<2;i++){const c=cols[i],factor=Math.min(1.7,230/c.y);
 for(const p of c.parts)out.push(L(p.t,12+i*94,top+p.y*factor,p.size,{zhirno:!!p.zhirno}));}
 out.push(T('Рус. яз. – русский язык; мат. – математика; ин. языки – иностранные языки.',105,270,4.2));
 out.push(T('Дату, часть экзамена и пункт проведения уточни в школе.',105,278,4.2));return out;
}
export function blankSheet(){
 const out=title('Мои экзамены','Запиши назначенную дату, предмет, время и резерв.');
 const xx=[12,43,112,155,198];const y0=37,step=21;
 for(let i=0;i<5;i++)out.push(line(xx[i],y0,xx[i],y0+11*step));
 for(let i=0;i<=11;i++)out.push(line(12,y0+i*step,198,y0+i*step));
 for(const [t,x] of [['Дата',27.5],['Предмет',77.5],['Начало',133.5],['Резерв',176.5]])out.push(T(t,x,y0+12,4.6,{zhirno:true}));
 out.push(T('Сверь даты с уведомлением школы.',105,278,4.2));return out;
}
export const MEMO=['Уточни место и дату экзамена у учителя. Проверь дорогу заранее.','Приготовь документ, удостоверяющий личность, и две чёрные ручки.','Проверь, какие предметные принадлежности разрешены.','Не бери шпаргалки, телефон и другие запрещённые вещи в аудиторию.','Накануне повтори знакомое. Отдохни и выспись.','Выйди заранее, чтобы не опоздать.','На экзамене читай условие полностью. Следи за временем.','Перед сдачей проверь бланки, ответы и единицы измерения.'];
export function memoSheet(){const out=title('Накануне экзамена','Отметь всё, что уже сделал.');MEMO.forEach((t,i)=>{const y=42+i*32;out.push(box(12,y-4.2,5,5),...block(t,21,y,4.9,177,false,6.4).parts,line(21,y+17,198,y+17));});return out;}
function pages(titleText,subtitle,entries){const all=[];let page=title(titleText,subtitle),y=38,count=0;
 for(const [h,b] of entries){const head=block(h,12,0,4.8,182,true,6.4),body=block(b,12,0,4.3,182,false,5.6),need=head.height+body.height+4;
 if(y+need>279&&count){all.push(page);page=title(titleText,subtitle);y=38;count=0;}
 page.push(...head.parts.map(p=>({...p,y:y+p.y})));y+=head.height;page.push(...body.parts.map(p=>({...p,y:y+p.y})));y+=body.height+4;count++;
 }all.push(page);return all;
}
export function mySheets(exam){const rows=exam.rows.map(r=>[date(r.date)+' '+r.weekday+' – '+r.name,minsText(r.mins)+'. '+daysText(r.days)+'.'+(r.tentative?' Уточни дату.':'')+(r.reserve.length?' Резерв: '+r.reserve.map(date).join(', ')+'.':'')+(r.take?' Можно: '+r.take+'.':'')+(r.given?' В пункте: '+r.given+'.':'')+(r.comment?' '+r.comment:'')]);if(exam.conflicts.length)rows.unshift(['Внимание','Совпадают даты: '+exam.conflicts.map(date).join(', ')+'. Уточни назначение в школе.']);if(exam.missing.length)rows.push(['Нет дат в периоде',exam.missing.join(', ')+'.']);return pages('Мои экзамены '+TITLES[exam.kind],STAGES[exam.stage]+'; проверено '+CHECKED,rows);}
export function planSheets(p){return pages('План подготовки','До '+date(p.target),p.rows.map(r=>[date(r.date)+' '+r.day+' – '+r.subject,r.task]));}
