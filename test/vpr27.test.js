import test from 'node:test';
import assert from 'node:assert/strict';
import {CLASSES,DATES,FACTS,SCALES,grades,info,total,subjectOptions,countdown,asDay,weekday,mark,makeScale,prep,ics} from '../site/js/engine/vpr27.js';
import {scheduleSheet,sixWeeks,memoSheet,marksSheet,mySheets,prepSheets} from '../site/js/engine/vpr27-list.js';
import {shirina} from '../site/js/engine/shirina.js';
test('Классы, число работ и группы приказа № 901',()=>{
 assert.deepEqual(grades,[4,5,6,7,8,10]);
 for(const [g,required,groups,comp] of [[4,[2,1],[[3,1]],[]],[5,[2,2],[[3,1],[2,2]],[1,2]],[6,[2,2],[[3,1],[2,2]],[1,2]],[7,[2,2],[[3,1],[4,2]],[1,2]],[8,[2,2],[[3,1],[5,2]],[1,2]],[10,[2,2],[[4,2],[4,2]],[]]]){
  const c=info(g);assert.equal(c.required[0].names[0],'Русский язык');assert.match(c.required[1].names[0],/^Математика/);assert.deepEqual(c.required.map(r=>r.lessons),required);
  assert.deepEqual(c.groups.map(r=>[r.names.length,r.lessons]),groups);assert.deepEqual(c.computer.map(r=>r.lessons),comp);assert.equal(total(g),g===4?3:4);assert.ok(c.source&&c.checked);
 }
 assert.equal(info(9),null);assert.equal(info(11),null);assert.ok(info(10).groups[0].names.includes('Обществознание'));assert.ok(!info(8).groups.flatMap(r=>r.names).includes('Обществознание'));
});
test('Сроки, даты, дни недели',()=>{
 assert.deepEqual(DATES.paper,{start:'2027-04-19',end:'2027-05-21'});assert.deepEqual(DATES.computer,{start:'2027-04-19',end:'2027-04-28',reserve:'2027-04-29'});
 assert.equal(weekday('2027-04-19'),'Пн');assert.equal(weekday('2027-05-21'),'Пт');assert.equal(weekday('2027-04-29'),'Чт');
 assert.equal(countdown(4,'2027-04-18').days,1);assert.equal(countdown(4,'2027-04-19').status,'today');assert.equal(countdown(4,'2027-05-22').period,'after');assert.equal(countdown(4,'2027-04-19','2027-05-21').days,32);
 for(const bad of ['2027-02-29','2027-04-31','2027-13-01','2027-4-9'])assert.throws(()=>asDay(bad));assert.throws(()=>countdown(4,'2027-01-01','2027-04-18'));
});
test('Каждый факт и каждая шкала имеют ссылку и дату',()=>{
 assert.ok(FACTS.every(f=>f.source&&f.checked&&f.part));assert.equal(SCALES.length,60);
 assert.equal(new Set(SCALES.map(s=>s.id)).size,60);for(const s of SCALES){assert.match(s.source,/opisanie/i);assert.ok(s.checked);assert.ok(grades.includes(s.grade));assert.equal(s.ranges.length,4);assert.equal(s.ranges[0][0],0);}
});
test('Каждая шкала без пропусков, все границы и баллы проверяются',()=>{
 for(const s of SCALES){let n=0;for(let i=0;i<4;i++){const [a,b]=s.ranges[i];assert.equal(a,n);assert.ok(Number.isInteger(b)&&b>=a);for(let v=a;v<=b;v++){const got=mark(s.ranges,v);assert.equal(got.grade,i+2);assert.equal(got.next,i===3?null:b+1-v);}n=b+1;}assert.throws(()=>mark(s.ranges,n));}
});
test('Для отсутствующих описаний нет вымышленных шкал',()=>{
 for(const g of grades){const options=subjectOptions(g);assert.ok(options.length>4);assert.equal(new Set(options.map(x=>x.id)).size,options.length);}
 assert.equal(subjectOptions(4).find(x=>x.label==='Русский язык').scale,null);
 assert.equal(subjectOptions(8).find(x=>x.label==='Русский язык').scale.ranges[3][1],34);
 assert.equal(subjectOptions(7).filter(x=>x.scale?.subject==='Математика').length,6);
 assert.throws(()=>mark(null,1));
});
test('Ручная шкала: 0, границы и ошибки ввода',()=>{
 const r=makeScale('20','5','10','17');assert.deepEqual(r,[[0,4],[5,9],[10,16],[17,20]]);
 assert.equal(mark(r,0).grade,2);assert.equal(mark(r,10).grade,4);assert.equal(mark(r,20).next,null);
 for(const a of [['20','5','5','17'],['20','0','10','17'],['20','5','10','21'],['20','-5','10','17'],['20','5','10','17.5']])assert.throws(()=>makeScale(...a));
 for(const v of ['','-1','1.5','21','NaN'])assert.throws(()=>mark(r,v));
});
test('Планы: все классы и частоты, не более 42 дней, верные даты',()=>{
 for(const g of grades)for(let n=1;n<=7;n++)for(const target of ['2027-04-19','2027-05-21'])for(const ref of ['2026-12-31','2027-04-17','2027-05-19']){
  const rows=prep(g,target,n,ref);assert.ok(rows.length<=6*n);
  assert.equal(new Set(rows.map(r=>r.date)).size,rows.length);
  for(const r of rows){assert.ok(r.date>=ref&&r.date<target);assert.ok(asDay(target)-asDay(r.date)<=42);assert.equal(r.weekday,['Вс','Пн','Вт','Ср','Чт','Пт','Сб'][new Date(r.date+'T00:00:00Z').getUTCDay()]);assert.ok(r.task);}
  for(let i=1;i<rows.length;i++)assert.ok(rows[i].date>rows[i-1].date);
 }
 assert.equal(prep(4,'2027-04-19',7,'2027-04-19').length,0);assert.throws(()=>prep(4,'2027-04-19',8,'2027-01-01'));
});
test('ICS: отдельное событие на день, CRLF, UTF-8, конечная дата',()=>{
 const rows=prep(8,'2027-04-19',7,'2027-04-10'),s=ics(rows,new Date('2026-12-31T00:00:00Z'));
 assert.equal([...s.matchAll(/BEGIN:VEVENT/g)].length,rows.length);assert.ok(s.endsWith('END:VCALENDAR\r\n'));assert.match(s,/DTSTART;VALUE=DATE:20270410\r\nDTEND;VALUE=DATE:20270411/);
 assert.ok(s.split('\r\n').every(r=>Buffer.byteLength(r)<=75));assert.doesNotMatch(s.replaceAll('\r\n',''),/\n/);
});
test('Проверка листов и динамических PDF-макетов с запасом 8%',()=>{
 const a=[scheduleSheet(),sixWeeks(),memoSheet(),...grades.map(marksSheet),...grades.flatMap(g=>mySheets(g,'2026-12-31')),
 ...grades.flatMap(g=>prepSheets(g,prep(g,'2027-05-21',7,'2026-12-31'),'2027-05-21'))];
 for(const p of a){const rects=p.filter(o=>o.t).map(o=>{const w=shirina(o.t,o.size,o.zhirno)*1.08,x=o.sleva?o.x:o.x-w/2;assert.ok(x>=10&&x+w<=200&&o.y<=283&&o.size>=4.2,o.t);return [x,x+w,o.y-o.size*.77,o.y+o.size*.22,o.t]});
 for(let i=0;i<rects.length;i++)for(let j=0;j<i;j++){const x=rects[i],y=rects[j];assert.ok(x[0]>=y[1]||y[0]>=x[1]||x[2]>=y[3]||y[2]>=x[3],x[4]+' / '+y[4]);}}
});
test('Оба PDF с PT Sans действительно собираются, страницы A4',async()=>{
 const {readFileSync}=await import('node:fs');const {PDFDocument}=await import('pdf-lib');
 const {myPdf,prepPdf}=await import('../site/js/engine/vpr27-pdf.js');
 const fonts=['Regular','Bold'].map(n=>new Uint8Array(readFileSync(new URL('../site/fonts/PTSans-'+n+'.ttf',import.meta.url))));
 const rows=prep(8,'2027-05-21',7,'2026-12-31');
 for(const bytes of [await myPdf(8,'2026-12-31','',fonts),await prepPdf(8,rows,'2027-05-21',fonts)]){
 const doc=await PDFDocument.load(bytes);assert.ok(doc.getPageCount()>0);for(const p of doc.getPages()){const s=p.getSize();assert.ok(Math.abs(s.width-210*72/25.4)<.001&&Math.abs(s.height-297*72/25.4)<.001);}}
});
