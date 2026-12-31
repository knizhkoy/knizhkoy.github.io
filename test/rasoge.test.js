import test from 'node:test';
import assert from 'node:assert/strict';
import {CHECKED,SOURCES,SCHEDULE,DURATIONS,GVE_ORAL,ADMISSIONS,schedule,datesFor,weekday,asDay,daysText,today,exams,plan,transfer,ics,duration} from '../site/js/engine/rasoge.js';
import {scheduleSheet,blankSheet,memoSheet,mySheets,planSheets} from '../site/js/engine/rasoge-list.js';
import {shirina} from '../site/js/engine/shirina.js';
const ref='2026-12-31';
const relevant=(k,s)=>schedule(k,s).map(r=>r.date.slice(5)).join(' ');
test('Даты, периоды, регистрация: подписанные приказы 787/2014, 786/2013, 788/2015',()=>{
 const expected={
 oge:['04-20 04-23 04-26 04-29','05-04 05-07 05-11 05-12 05-14','06-02 06-05 06-08 06-11 06-16 06-21','06-28 07-01 07-02 07-05','','09-02 09-06 09-09 09-13','09-20 09-21 09-22 09-23 09-24'],
 ege:['03-19 03-23 03-26 03-30 04-02 04-06 04-09','04-12 04-15 04-16 04-19','06-01 06-04 06-07 06-10 06-15 06-18 06-19','06-21 06-23 06-25 06-26','07-08 07-09','09-03 09-07','09-24'],
 gve9:['04-20 04-23 04-26 04-29','05-04 05-07 05-11 05-12 05-14','06-02 06-08 06-11 06-16','06-28 07-01 07-02 07-05','','09-02 09-06 09-09 09-13','09-20 09-21 09-22 09-23 09-24'],
 gve11:['03-23 03-26','04-12 04-15','06-04 06-07','06-21 06-23','','09-03 09-07','09-24']
 };
 for(const [k,rows] of Object.entries(expected))['early','earlyReserve','main','reserve','retake','september','septReserve'].forEach((s,i)=>assert.equal(relevant(k,s),rows[i],k+' '+s));
 assert.deepEqual([SOURCES.oge.regno,SOURCES.ege.regno,SOURCES.gve.regno],['89671','89672','89673']);assert.equal(SCHEDULE.length,92);
});
test('Каждый день недели из приказа, проверенный через независимый календарь',()=>{
 for(const r of SCHEDULE){const d=new Date(r.date+'T12:00:00Z');assert.equal(r.day,['Вс','Пн','Вт','Ср','Чт','Пт','Сб'][d.getUTCDay()]);assert.equal(weekday(r.date),r.day);assert.ok(r.checked===CHECKED&&r.source&&r.part);}
 assert.equal(new Set(SCHEDULE.map(r=>r.kind+':'+r.date)).size,SCHEDULE.length);
 assert.throws(()=>asDay('2027-02-29'));assert.throws(()=>asDay('2027-4-19'));
});
test('Предметы: основные даты, резерв и июль',()=>{
 const m={ru:'06-04',base:'06-07',prof:'06-07',history:'06-01',lit:'06-01',chem:'06-01',social:'06-10',phys:'06-10',geo:'06-15',bio:'06-15',written:'06-15',oral:'06-18 06-19',info:'06-18 06-19'};
 for(const [c,ds] of Object.entries(m))assert.equal(datesFor('ege','main',c).map(d=>d.slice(5)).join(' '),ds);
 assert.deepEqual(datesFor('ege','reserve','ru'),['2027-06-21','2027-06-25']);
 assert.deepEqual(datesFor('ege','reserve','prof'),['2027-06-23','2027-06-26']);
 assert.deepEqual(datesFor('ege','retake','written'),['2027-07-08']);assert.deepEqual(datesFor('ege','retake','oral'),['2027-07-09']);
 assert.deepEqual(datesFor('oge','main','math'),['2027-06-02']);assert.deepEqual(datesFor('oge','main','ru'),['2027-06-11']);
 for(const c of ['history','lit','chem','social','phys','bio','geo'])assert.equal(datesFor('oge','main',c).length,3);
 for(const c of ['info','lang'])assert.equal(datesFor('oge','main',c).length,4);
});
test('Продолжительность и разрешённые средства: все 37 записей',()=>{
 for(const [k,c,m] of [['oge','ru',235],['oge','math',235],['oge','lit',235],['oge','chem',180],['oge','history',180],['oge','social',180],['oge','phys',180],['oge','bio',150],['oge','geo',150],['oge','info',150],['ege','ru',210],['ege','lit',235],['ege','prof',235],['ege','base',180],['ege','history',210],['ege','social',210],['ege','bio',235],['ege','phys',235],['ege','chem',210],['ege','geo',180],['ege','info',235],['ege','written',190],['ege','oral',17],['gve9','math',235],['gve9','ru',235],['gve9','lit',180],['gve9','bio',180],['gve9','social',180],['gve9','info',150],['gve9','history',150],['gve9','chem',150],['gve9','phys',150],['gve9','geo',120],['gve9','lang',90],['gve11','math',235],['gve11','ru',235]])assert.equal(duration(k,c).mins,m,k+' '+c);
 assert.deepEqual(duration('oge','lang').mins,[120,15]);assert.equal(duration('ege','written','chinese').mins,180);assert.equal(duration('ege','oral','chinese').mins,14);
 assert.match(duration('ege','lit').given,/словарь/);assert.equal(duration('oge','math').take.includes('калькулятор'),false);assert.equal(DURATIONS.length,37);assert.equal(GVE_ORAL.length,13);
});
test('Выбор предметов, пересечения, назначенная дата, все части языка',()=>{
 let x=exams('ege','main',['lit','chem','ru'],{},'english',ref);assert.deepEqual(x.conflicts,['2027-06-01']);assert.equal(x.rows[0].days,152);
 x=exams('oge','main',['ru','math','geo','info'],{geo:'2027-06-16',info:'2027-06-05'},'english',ref);assert.equal(x.rows.length,4);assert.equal(x.conflicts.length,0);assert.ok(x.rows.every(r=>!r.tentative));
 x=exams('ege','main',['written','info'],{oral:'2027-06-18',info:'2027-06-19'},'chinese',ref);assert.equal(x.rows.length,3);assert.equal(x.rows.find(r=>r.code==='oral').mins,14);assert.equal(x.conflicts.length,0);
 assert.throws(()=>exams('ege','main',['base','prof'],{},'english',ref));assert.throws(()=>exams('oge','main',[],{},'english',ref));assert.equal(exams('ege','september',['chem'],{},'english',ref).missing.length,1);
 assert.equal(exams('oge','main',['geo'],{},'english',ref).rows[0].tentative,true);
});
test('Отсчёт календарных дней и прошедшие даты',()=>{
 const d=exams('oge','main',['math'],{},'english','2027-06-01').rows[0];assert.equal(d.days,1);assert.equal(daysText(1),'Осталось 1 день');
 assert.equal(exams('oge','main',['math'],{},'english','2027-06-02').rows[0].days,0);assert.equal(daysText(0),'Сегодня');
 assert.equal(exams('oge','main',['math'],{},'english','2027-06-03').rows[0].days,-1);assert.equal(daysText(-1),'Прошло 1 день');
 const n=new Date();assert.equal(today(),[n.getFullYear(),String(n.getMonth()+1).padStart(2,'0'),String(n.getDate()).padStart(2,'0')].join('-'));
});
test('План: 1–7 дней в неделю, только до первого экзамена',()=>{
 const x=exams('ege','main',['ru','prof'],{},'english',ref);
 for(let n=1;n<=7;n++){const p=plan(x,n,ref);assert.equal(p.target,'2027-06-04');assert.equal(new Set(p.rows.map(r=>r.date)).size,p.rows.length);assert.ok(p.rows.every(r=>r.date>=ref&&r.date<p.target&&r.day===weekday(r.date)));for(let i=0;i+7<asDay(p.target)-asDay(ref);i+=7)assert.equal(p.rows.filter(r=>asDay(r.date)>=asDay(ref)+i&&asDay(r.date)<asDay(ref)+i+7).length,n);}
 assert.equal(plan(x,3,'2027-06-04').rows.length,0);assert.throws(()=>plan(x,0,ref));assert.throws(()=>plan(exams('ege','main',['lit','chem'],{},'english',ref),3,ref));
});
test('ICS: CRLF, даты, отсутствие повторов, перенос строк по байтам',()=>{
 const x=exams('ege','main',['ru','ru','written'],{oral:'2027-06-19'},'chinese',ref),s=ics(x,new Date('2026-12-31T00:00:00Z'));
 assert.equal((s.match(/BEGIN:VEVENT/g)||[]).length,3);assert.equal(new Set([...s.matchAll(/^UID:(.+)\r$/gm)].map(m=>m[1])).size,3);assert.match(s,/DTSTART;VALUE=DATE:20270604\r\nDTEND;VALUE=DATE:20270605/);assert.ok(s.split('\r\n').every(r=>Buffer.byteLength(r)<=75));assert.ok(s.endsWith('END:VCALENDAR\r\n'));
 assert.throws(()=>ics(exams('oge','main',['geo'],{},'english',ref)));assert.throws(()=>ics(exams('ege','main',['lit','chem'],{},'english',ref)));
});
test('Перенос и пересдача: различие ОГЭ и ЕГЭ, двух обязательных и выборных',()=>{
 const get=(k,w,c,o=false)=>transfer(k,'main',w,c,o,ref);
 assert.equal(get('oge','two',['math','ru']).results[0].stage,'reserve');assert.ok(get('oge','two',['math','ru'],true).results.every(r=>['september','septReserve'].includes(r.stage)));
 assert.equal(get('ege','one',['ru']).results[0].stage,'reserve');assert.ok(get('ege','two',['ru','prof']).results.every(r=>['september','septReserve'].includes(r.stage)));
 assert.equal(get('ege','one',['chem']).results[0].stage,'retake');assert.match(get('ege','wish',['ru']).advice,/аннулируется/);
 assert.equal(get('oge','sick',['ru']).results[0].dates[0].date,'2027-07-01');assert.throws(()=>get('oge','two',['ru','ru']));
});
test('Листы: запас ширины 8%, поля, нет пересечений текстов',()=>{
 const a=exams('oge','main',['ru','math','geo','info'],{geo:'2027-06-16',info:'2027-06-05'},'english',ref);
 const sheets=[scheduleSheet('oge'),scheduleSheet('ege'),blankSheet(),memoSheet(),...mySheets(a),...planSheets(plan(a,3,'2027-05-11'))];
 for(const l of sheets){const rs=[];for(const p of l.filter(o=>o.t)){const w=1.08*shirina(p.t,p.size,!!p.zhirno),x=p.sleva?p.x:p.x-w/2;assert.ok(x>=10&&x+w<=200&&p.y<=280&&p.size>=4.2,p.t);const q=[x,x+w,p.y-p.size*.8,p.y+p.size*.22,p.t];for(const r of rs)assert.ok(q[0]>=r[1]||r[0]>=q[1]||q[2]>=r[3]||r[2]>=q[3],r[4]+' / '+q[4]);rs.push(q);}}
});
test('Два PDF с PT Sans собираются, все страницы A4',async()=>{
 const {readFileSync}=await import('node:fs');const {PDFDocument}=await import('pdf-lib');const {myPdf,planPdf}=await import('../site/js/engine/rasoge-pdf.js');
 const fonts=['Regular','Bold'].map(n=>new Uint8Array(readFileSync(new URL('../site/fonts/PTSans-'+n+'.ttf',import.meta.url))));
 const x=exams('ege','main',['ru','prof','written','info'],{oral:'2027-06-18',info:'2027-06-19'},'english',ref);
 for(const bytes of [await myPdf(x,fonts),await planPdf(plan(x,3,'2027-05-01'),fonts)]){const d=await PDFDocument.load(bytes);assert.ok(d.getPageCount()>0);for(const p of d.getPages()){const s=p.getSize();assert.ok(Math.abs(s.width-210*72/25.4)<.001&&Math.abs(s.height-297*72/25.4)<.001);}}
});
test('Допуск и даты заявлений совпадают с календарём',()=>{
 assert.deepEqual(ADMISSIONS.map(x=>x.dates),[['2026-12-02','2027-02-03','2027-04-14'],['2027-02-10','2027-03-10','2027-04-19'],['2027-02-01'],['2027-03-01']]);
 assert.deepEqual(ADMISSIONS.map(x=>x.dates.map(weekday)),[['Ср','Ср','Ср'],['Ср','Ср','Пн'],['Пн'],['Пн']]);
});
