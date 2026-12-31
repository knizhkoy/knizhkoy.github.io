import test from 'node:test';
import assert from 'node:assert/strict';
import {DATA,day,iso,date,today,dow,isHoliday,isRest,preset,validate,allBreaks,returnDay,isSchool,counts,next,calendar,leave,ics,share,unshare} from '../site/js/engine/kanik.js';
const q=preset(),first=preset('quarter',1),six=preset('quarter',7,6),tr=preset('trimester');
test('сам календарь, високосный год и местная полночь',()=>{
 assert.equal(day('2027-01-01')-day('2026-12-31'),1);
 assert.equal(day('2028-03-01')-day('2028-02-28'),2);
 assert.equal(dow(day('2027-01-01')),4);
 assert.equal(date(day('2027-04-05')),'05.04.2027');
 assert.equal(today(new Date(2027,0,10,23,59)),day('2027-01-10'));
 assert.equal(today(new Date(2027,0,11,0,0)),day('2027-01-11'));
 for(const s of ['', '2027-02-29','2027-13-01','2027-04-31','0','2027-1-1'])assert.throws(()=>day(s));
});
test('каникулы, границы и число дней вручную',()=>{
 assert.deepEqual(allBreaks(q).map(x=>x.days),[9,11,9,97]);
 assert.deepEqual(allBreaks(first).map(x=>x.days),[9,11,7,9,97]);
 assert.deepEqual(allBreaks(tr).map(x=>x.days),[7,7,12,7,7,97]);
 assert.deepEqual(allBreaks(first).map(r=>returnDay(r,first)),['05.11.2026','11.01.2027','24.02.2027','05.04.2027','01.09.2027*']);
 assert.equal(returnDay(allBreaks(q)[0],six),'05.11.2026');
 assert.equal(returnDay(allBreaks(tr)[4],tr),'12.04.2027');
});
test('25 контрольных случаев отсчёта',()=>{
 const rows=[
 [q,'2026-10-23','before',3,1],[q,'2026-10-25','before',1,0],[q,'2026-10-26','during',9,0],
 [q,'2026-11-03','during',1,0],[q,'2026-12-30','before',1,1],[q,'2026-12-31','during',11,0],
 [q,'2027-01-01','during',10,0],[q,'2027-01-10','during',1,0],[q,'2027-01-11','before',75,53],
 [first,'2027-02-12','before',3,1],[first,'2027-02-14','before',1,0],[first,'2027-02-15','during',7,0],
 [first,'2027-02-20','during',2,0],[first,'2027-02-21','during',1,0],[q,'2027-02-20','before',35,23],
 [q,'2027-03-26','before',1,1],[q,'2027-03-27','during',9,0],[q,'2027-04-04','during',1,0],
 [q,'2027-05-26','before',1,1],[q,'2027-05-27','during',97,0],[q,'2027-05-29','during',95,0],
 [q,'2027-08-31','during',1,0],[tr,'2027-04-04','before',1,0],[tr,'2027-04-05','during',7,0],
 [tr,'2027-04-11','during',1,0]
 ];
 for(const [c,s,k,d,u] of rows){const r=next(c,day(s));assert.deepEqual([r.kind,r.days,r.schoolDays],[k,d,u],s);}
 assert.deepEqual(next(q,day('2027-09-01')),{kind:'none'});
});
test('федеральный календарь, пятидневка и шестидневка',()=>{
 const expected5={ '2027-02-20':false,'2027-02-22':true,'2027-02-23':true,'2027-05-03':true,'2027-05-10':true,'2027-06-14':true,'2027-11-05':true,'2026-12-31':true};
 for(const [s,x] of Object.entries(expected5))assert.equal(isRest(day(s),5),x,s);
 for(const [s,x] of Object.entries({'2027-02-20':false,'2027-02-22':false,'2027-05-03':false,'2027-05-10':true,'2027-06-14':false,'2027-11-05':false,'2027-12-31':true}))assert.equal(isRest(day(s),6),x,s);
 let work=0;for(let n=day('2027-01-01');n<=day('2027-12-31');n++)if(!isRest(n,5))work++;assert.equal(work,247);
 for(const c of [q,first,six,tr])for(let n=day(c.start);n<=day(c.end);n++)if(isHoliday(n))assert(!isSchool(n,c));
});
test('дни и недели с уроками, независимый счёт по месяцам',()=>{
 assert.deepEqual(counts(q),{days:168,weeks:36,breakDays:126});
 assert.deepEqual(counts(first),{days:162,weeks:35,breakDays:133});
 assert.deepEqual(counts(six),{days:201,weeks:36,breakDays:126});
 assert.deepEqual(counts(tr),{days:161,weeks:34,breakDays:137});
 const months=calendar(q);assert.equal(months.length,12);
 assert.equal(months.reduce((n,m)=>n+m.cells.filter(c=>c?.kind==='school').length,0),168);
 assert.equal(months.reduce((n,m)=>n+m.cells.filter(Boolean).length,0),365);
});
test('отпуск взрослого: рабочие дни и календарные дни',()=>{
 assert.deepEqual(leave('2027-03-27','2027-04-04'),{work:5,continuous:5,first:'29.03.2027',last:'02.04.2027',whole:9});
 assert.equal(leave('2026-12-31','2027-01-10').work,0);
 assert.equal(leave('2027-02-15','2027-02-21').work,6);
 assert.equal(leave('2027-05-01','2027-05-10').work,4);
 assert.equal(leave('2027-05-01','2027-05-10').whole,8);
 assert.throws(()=>leave('2027-05-10','2027-05-01'));
});
test('свой график, пересечения, пустые и неверные даты',()=>{
 assert.throws(()=>preset('quarter',1,6));
 assert.throws(()=>validate({...q,start:''}));
 assert.throws(()=>validate({...q,end:'2026-09-01'}));
 assert.throws(()=>validate({...q,breaks:[...q.breaks,q.breaks[0]]}));
 assert.throws(()=>validate({...q,breaks:[{name:'test',a:'2027-02-30',b:'2027-03-03'}]}));
 const c=validate({...q,system:'custom',end:'2027-05-28',breaks:[]});
 assert.equal(allBreaks(c)[0].a,'2027-05-29');
 assert.equal(next(c,day('2027-05-29')).days,95);
});
test('ссылка с настройками без отправки и повторная проверка',()=>{
 const c=validate({...q,system:'custom',grade:5,end:'2027-05-28'});
 assert.deepEqual(unshare(share(c)),c);const url=new URL('https://example.com/');url.hash=share(c);assert.deepEqual(unshare(url.hash),c);
 assert.equal(unshare('#kanik=%00'),null);
 assert.equal(unshare('#kanik='+encodeURIComponent(JSON.stringify({...c,week:9}))),null);
});
test('файл ICS: CRLF, уникальные UID, полный день, исключительный конец и складывание строк',()=>{
 const s=ics(first,new Date('2026-12-31T00:00:00Z'));
 assert(s.startsWith('BEGIN:VCALENDAR\r\n'));assert(s.endsWith('END:VCALENDAR\r\n'));
 assert(!s.replace(/\r\n/g,'').includes('\n'));
 const lines=s.split('\r\n');assert(lines.every(l=>new TextEncoder().encode(l).length<=75));
 const unfolded=s.replace(/\r\n /g,'');
 assert.equal((unfolded.match(/BEGIN:VEVENT/g)||[]).length,5);
 assert.equal(new Set(unfolded.match(/UID:[^\r]+/g)).size,5);
 assert(unfolded.includes('DTSTART;VALUE=DATE:20261231\r\nDTEND;VALUE=DATE:20270111'));
 assert(unfolded.includes('DTEND;VALUE=DATE:20270901'));
});

test('PDF всех трёх видов: шрифты Uint8Array, A4 и один лист',async()=>{
 const {readFileSync}=await import('node:fs');
 const {PDFDocument}=await import('pdf-lib');
 const {kanikPdf}=await import('../site/js/engine/kanik-pdf.js');
 const fonts=['Regular','Bold'].map(s=>new Uint8Array(readFileSync(new URL('../site/fonts/PTSans-'+s+'.ttf',import.meta.url))));
 for(const c of [q,first,tr])for(const k of ['wall','dates','cards']){const b=await kanikPdf(c,k,fonts);assert(b instanceof Uint8Array);const d=await PDFDocument.load(b);assert.equal(d.getPageCount(),1);const p=d.getPage(0);assert(Math.abs(p.getWidth()-595.28)<.1);assert(Math.abs(p.getHeight()-841.89)<.1);}
});
