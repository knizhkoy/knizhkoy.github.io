import {CHECKED,SOURCES,STAGES,TITLES,NAMES,SCHEDULE,DURATIONS,ADMISSIONS,FACTS,TOPICS,GVE_ORAL,GVE_ORAL_GEAR,PAST_EGE} from './rasoge-slova.js';
export {CHECKED,SOURCES,STAGES,TITLES,NAMES,SCHEDULE,DURATIONS,ADMISSIONS,FACTS,GVE_ORAL,GVE_ORAL_GEAR,PAST_EGE};
const day=86400000;
export function asDay(s){if(!/^\d{4}-\d{2}-\d{2}$/.test(s))throw Error('Укажите дату.');const t=Date.parse(s+'T00:00:00Z');if(!Number.isFinite(t)||new Date(t).toISOString().slice(0,10)!==s)throw Error('Укажите настоящую дату.');return t/day;}
export const iso=n=>new Date(n*day).toISOString().slice(0,10);
export const date=s=>s.split('-').reverse().join('.');
export const weekday=s=>['Вс','Пн','Вт','Ср','Чт','Пт','Сб'][new Date(asDay(s)*day).getUTCDay()];
export const today=()=>{const t=new Date();return [t.getFullYear(),String(t.getMonth()+1).padStart(2,'0'),String(t.getDate()).padStart(2,'0')].join('-');};
export const distance=(d,ref)=>asDay(d)-asDay(ref);
export function daysText(d){const n=Math.abs(d),word=n%10===1&&n%100!==11?'день':n%10>=2&&n%10<=4&&!(n%100>=12&&n%100<=14)?'дня':'дней';return d===0?'Сегодня':d>0?'Осталось '+n+' '+word:'Прошло '+n+' '+word;}
export const schedule=(kind,stage)=>SCHEDULE.filter(r=>r.kind===kind&&(!stage||r.stage===stage)).sort((a,b)=>a.date.localeCompare(b.date));
export const datesFor=(kind,stage,code)=>schedule(kind,stage).filter(r=>r.codes.includes(code)).map(r=>r.date);
export const duration=(kind,c,lang='other')=>{const x=DURATIONS.find(d=>d.kind===kind&&d.code===c);if(!x)throw Error('Выберите предмет.');return {...x,mins:kind==='ege'&&lang==='chinese'?(c==='written'?180:c==='oral'?14:x.mins):x.mins};};
export const minsText=m=>Array.isArray(m)?m.map((v,i)=>v+' мин '+(i?'устно':'письменно')).join(', '):m+' мин';
export const choices=k=>DURATIONS.filter(d=>d.kind===k&&d.code!=='oral').map(d=>({code:d.code,label:d.code==='written'||d.code==='lang'?'Иностранный язык':NAMES[d.code]}));
const reserveOf={early:'earlyReserve',main:'reserve',september:'septReserve',reserve:'reserve'};
export const LANGUAGE_OPTIONS=[['english','Английский'],['german','Немецкий'],['french','Французский'],['spanish','Испанский'],['chinese','Китайский']];
function partName(code,lang){if(['lang','written','oral'].includes(code)){const n=LANGUAGE_OPTIONS.find(x=>x[0]===lang)?.[1]||'Иностранный';return n+' язык'+(code==='written'?' (письменно)':code==='oral'?' (устно)':'');}return NAMES[code];}
export function exams(kind,stage,selected,assigned={},lang='english',ref=today()){
 if(!['oge','ege'].includes(kind)||!['main','early','september','reserve'].includes(stage))throw Error('Выберите экзамен и период.');
 const all=choices(kind).map(x=>x.code),codes=[...new Set(selected)];
 if(!codes.length)throw Error('Отметьте хотя бы один предмет.');
 if(codes.some(c=>!all.includes(c)))throw Error('Выберите предметы из списка.');
 if(codes.includes('base')&&codes.includes('prof'))throw Error('Выберите один уровень математики.');
 if(kind==='oge'&&lang==='chinese')throw Error('Китайского языка в перечне ОГЭ нет.');
 const parts=codes.flatMap(c=>kind==='ege'&&c==='written'?['written','oral']:[c]);
 const rows=[],missing=[];
 for(const c of parts){const available=datesFor(kind,stage,c);if(!available.length){missing.push(partName(c,lang));continue;}
  const chosen=available.includes(assigned[c])?assigned[c]:available[0];
  const r=duration(kind,c,lang);
  rows.push({code:c,name:partName(c,lang),date:chosen,available,reserve:reserveOf[stage]?datesFor(kind,reserveOf[stage],c).filter(d=>d!==chosen):[],weekday:weekday(chosen),days:distance(chosen,ref),tentative:available.length>1&&!available.includes(assigned[c]),mins:r.mins,take:r.take,given:r.given,comment:r.comment});
 }
 rows.sort((a,b)=>a.date.localeCompare(b.date)||a.name.localeCompare(b.name,'ru'));
 const overlaps=rows.filter((r,i)=>rows.some((s,j)=>i!==j&&s.date===r.date)).map(r=>r.date);
 return {kind,stage,rows,missing,conflicts:[...new Set(overlaps)],ref};
}
export function plan(exam,frequency,ref=today()){
 const n=Number(frequency);if(!Number.isInteger(n)||n<1||n>7)throw Error('Выберите от 1 до 7 дней в неделю.');
 if(!exam.rows.length)throw Error('Нет дат для выбранных предметов.');
 if(exam.missing?.length||exam.conflicts?.length)throw Error('Сначала уточните даты и устраните совпадения в списке экзаменов.');
 if(exam.rows.some(r=>r.tentative))throw Error('Сначала выберите назначенные школой даты из списка.');
 const start=asDay(ref),end=asDay(exam.rows[0].date);if(start>=end)return {target:exam.rows[0].date,rows:[]};
 const unique=exam.rows.filter((r,i,a)=>a.findIndex(x=>x.code===r.code)===i);
 const rows=[];let k=0;
 for(let b=start;b<end;b+=7){const span=Math.min(7,end-b),count=Math.min(span,n);
 for(let i=0;i<count;i++){const t=b+Math.floor(i*span/count),r=unique[k%unique.length],topics=TOPICS[r.code]||['задания'],phase=Math.floor(k/unique.length),topic=topics[phase%topics.length];
 const task=end-t<=7?'Лёгкое повторение: '+topic+'. Проверь ответы и отдохни.':phase%3===0?'Повтори: '+topic+'. Реши задания по теме.':phase%3===1?'Разбери ошибки: '+topic+'. Повтори похожие задания.':'Проверь себя: '+topic+'. Выполни часть пробной работы.';
 rows.push({date:iso(t),day:weekday(iso(t)),subject:r.name,task});k++;}
 }
 return {target:exam.rows[0].date,rows};
}
const escI=s=>s.replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,');
const fold=s=>{const enc=new TextEncoder();let out='',line='';for(const c of s){if(enc.encode(line+c).length>75){out+=line+'\r\n';line=' ';}line+=c;}return out+line;};
export function ics(exam,stamp=new Date()){
 if(exam.conflicts.length||exam.missing.length||exam.rows.some(r=>r.tentative))throw Error('Уточните даты экзаменов перед скачиванием календаря.');
 if(!exam.rows.length)throw Error('Отметьте предметы.');
 const ts=stamp.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z'),lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Exam schedule 2027//RU','CALSCALE:GREGORIAN'];
 for(const r of exam.rows)lines.push('BEGIN:VEVENT','UID:rasoge-'+exam.kind+'-'+r.code+'-'+r.date+'@local','DTSTAMP:'+ts,'DTSTART;VALUE=DATE:'+r.date.replace(/-/g,''),'DTEND;VALUE=DATE:'+iso(asDay(r.date)+1).replace(/-/g,''),'SUMMARY:'+escI(TITLES[exam.kind]+': '+r.name),'DESCRIPTION:'+escI('Начало 10:00 по местному времени. '+minsText(r.mins)+'. Проверьте назначение школы. '+(r.comment||'')),'END:VEVENT');
 lines.push('END:VCALENDAR');return lines.map(fold).join('\r\n')+'\r\n';
}
export const CASES={sick:'Болезнь или другая уважительная причина',one:'Не сдан один предмет',two:'Не сданы два предмета',again:'Не сдан повторно в резервный день',wish:'Хочу улучшить результат ЕГЭ'};
const groupOf=c=>(c==='base'||c==='prof')?'math':c==='written'||c==='oral'?'lang':c;
export function transfer(kind,stage,why,codes,onlyRequired=false,ref=today()){
 if(!['oge','ege'].includes(kind)||!['early','main','september'].includes(stage)||!Object.prototype.hasOwnProperty.call(CASES,why))throw Error('Выберите ситуацию.');
 const valid=choices(kind).map(c=>c.code);
 if(codes.some(c=>!valid.includes(c)||!c)||new Set(codes.map(groupOf)).size!==codes.length)throw Error('Выберите разные предметы.');
 if(codes.length!==(why==='two'?2:1))throw Error('Укажите '+(why==='two'?'два предмета.':'один предмет.'));
 const mandatory=c=>['ru','math','base','prof'].includes(c);
 if(kind==='oge'&&onlyRequired&&codes.some(c=>!mandatory(c)))throw Error('Укажите обязательные предметы.');
 const results=[];let advice='';
 const add=(c,stage1,sub=c)=>{const parts=kind==='ege'&&sub==='written'?['written','oral']:[sub];
 for(const part of parts){const dates=datesFor(kind,stage1,part);if(dates.length)results.push({name:NAMES[part],stage:stage1,dates:dates.map(d=>({date:d,days:distance(d,ref)}))});
 }};
 const r=reserveOf[stage];
 const sep=c=>{const sub=kind==='ege'&&['prof','base'].includes(c)?'base':c;add(c,'september',sub);add(c,'septReserve',sub);};
 if(why==='sick'){advice='Сообщите в школу, подтвердите причину документами. Дату резерва назначает ГЭК. Если пропускалась только часть иностранного языка, уточните, какую часть сдавать.';codes.forEach(c=>add(c,r));}
 else if(kind==='oge'){
 if(why==='wish')throw Error('Июльская пересдача по желанию предусмотрена для ЕГЭ, а не ОГЭ.');
 const toSep=why==='again'||(why==='two'&&onlyRequired);
 if(toSep&&stage==='september')advice='После неудачи в резервные сроки дополнительного периода повторная ГИА возможна в следующем году. Уточните решение ГЭК.';
 else if(toSep){advice='При повторной неудаче в резерве или при двух несданных обязательных предметах (если сдаёте только два): дополнительный период в сентябре, по решению ГЭК. Заявление подайте не позднее чем за две недели до начала периода.';codes.forEach(sep);}
 else {advice='При сдаче четырёх предметов можно повторить один или два несданных экзамена в резервные дни этого периода. При сдаче только обязательных – один несданный предмет. Допуск подтверждает ГЭК.';codes.forEach(c=>add(c,r));}
 }else{
 const failed=codes.filter(mandatory),elective=codes.filter(c=>!mandatory(c));
 if(why==='wish'){if(stage==='september')throw Error('Июльские дни пересдачи уже прошли для дополнительного периода.');advice='Выпускник текущего года может один раз пересдать один предмет в июле. Первичный результат аннулируется. Заявление в ГЭК не раньше чем за шесть и не позже чем за два рабочих дня. Для математики можно изменить уровень.';codes.forEach(c=>add(c,'retake')); }
 else{if(failed.length===2||(why==='again'&&failed.length)){if(stage==='september')advice='Если обязательный экзамен снова не сдан в резерв сентябрьского периода, повторная ГИА возможна в следующем году.';else{advice='При двух несданных обязательных предметах или повторной неудаче по одному из них предусмотрен сентябрь: русский язык и базовая математика. Допуск по решению ГЭК.';failed.forEach(sep);}}
 else if(failed.length===1){advice='Один несданный обязательный предмет можно повторить в резервный срок этого периода по решению ГЭК. При пересдаче математики можно поменять уровень.';failed.forEach(c=>add(c,r));}
 if(elective.length){advice+=(advice?' ':'')+'По предметам по выбору резерв только из-за низкого балла не предоставляется. В июле выпускник текущего года может выбрать один предмет для пересдачи; остальные – в следующем году. Первый результат выбранного предмета аннулируется. При нескольких предметах ниже указаны альтернативы, а не несколько пересдач.';if(stage!=='september'&&why!=='again')elective.forEach(c=>add(c,'retake'));}
 }
 }
 return {advice,results,source:kind==='oge'?SOURCES.gia9.result:SOURCES.gia11.result};
}
