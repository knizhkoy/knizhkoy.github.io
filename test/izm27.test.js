import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DATA,TAGS,HEAD,SUMS,QUIZ,CATEGORIES,select,month,category,date,byId,headline,copyText} from '../site/js/engine/izm27.js';
import {mainSheet,calendarSheet,checklistSheet,personalSheets} from '../site/js/engine/izm27-list.js';
import {shirina} from '../site/js/engine/shirina.js';
const tags=TAGS.map(x=>x[0]);
const domains=['consultant.ru','garant.ru','nalog.gov.ru','sfr.gov.ru','cbr.ru','government.ru','mintrud.gov.ru','publication.pravo.gov.ru','kremlin.ru'];
// эти два официальных сайта по https не отвечают
const poHttp=['publication.pravo.gov.ru','kremlin.ru'];
test('каждая принятая норма: дата, акт, поля, два источника',()=>{
 assert(DATA.length>=20);assert.equal(new Set(DATA.map(r=>r.id)).size,DATA.length);assert.equal(new Set(DATA.map(r=>r.title)).size,DATA.length);
 for(const r of DATA){
  for(const k of ['id','title','old','next','who','action','act','date','category'])assert(r[k],r.id+' '+k);
  assert.match(r.date,/^2027-\d\d-\d\d$/);assert(r.date>='2026-12-01');assert.equal(new Date(r.date).toISOString().slice(0,10),r.date);
  assert.match(r.act,/\d+.*\d{2}\.\d{2}\.\d{4}/);
  assert(r.sources.length>=2);assert.equal(new Set(r.sources).size,r.sources.length);
  r.sources.forEach(url=>{const u=new URL(url);assert(u.protocol==='https:'||poHttp.includes(u.hostname),url);assert(domains.some(x=>u.hostname===x||u.hostname.endsWith('.'+x)),url);});
  assert(r.tags.every(t=>tags.includes(t)));
 }
});
test('два или больше релевантных пункта для каждой галочки',()=>{for(const t of tags)assert(select([t]).length>=2,t);assert.equal(select([]).length,0);assert.deepEqual(select(['unknown']),[]);});
test('все галочки вместе, без повторов, сортировка по дате',()=>{const all=select(tags);assert.equal(all.length,DATA.length);assert.equal(new Set(all.map(r=>r.id)).size,all.length);assert(all.every((r,i)=>i===0||r.date>=all[i-1].date));assert.deepEqual(select(['work','car','work']),select(['work','car']));});
test('все категории, 12 месяцев, пустые месяцы',()=>{assert.equal(CATEGORIES.flatMap(c=>category(c[0])).length,DATA.length);assert(CATEGORIES.every(c=>category(c[0]).length));assert.equal(Array.from({length:12},(_,i)=>month(i+1)).flat().length,DATA.length);assert.equal(month(5).length,0);assert.equal(month(8).length,0);assert.equal(date('2027-03-01'),'01.03.2027');});
test('десять заголовков и числовые данные',()=>{assert.equal(HEAD.length,10);assert.equal(headline().length,10);assert.equal(new Set(HEAD).size,10);assert.match(byId('mrot').next,/28 935/);assert.match(byId('pm').next,/20 227/);assert.match(byId('base').next,/3 311 000/);assert.match(byId('ip').next,/61 154.*342 923/);assert.equal(61154+342923,404077);assert(SUMS.every(r=>byId(r[3])));});
test('тест: ровно десять разных вопросов, булев ответ, объяснение',()=>{assert.equal(QUIZ.length,10);assert.equal(new Set(QUIZ.map(x=>x[0])).size,10);assert.deepEqual(QUIZ.map(q=>q[1]),[true,false,true,false,true,true,false,false,false,true]);assert(QUIZ.every(q=>q[0]&&q[2]&&byId(q[3])));});
test('копирование: пустой выбор, даты, источники и результат',()=>{assert.equal(copyText([]),'');const s=copyText(['work']);for(const r of select(['work']))assert(s.includes(r.title)&&s.includes(r.act)&&s.includes(r.sources[0]));});
function bounds(parts){
 const boxes=parts.filter(p=>p.t!==undefined).map(p=>{const width=shirina(p.t,p.size,p.zhirno)*1.08;return {t:p.t,l:p.sleva?p.x:p.x-width/2,r:p.sleva?p.x+width:p.x+width/2,y:p.y,s:p.size};});
 for(const q of boxes){assert(q.s>=4.2,q.t);assert(q.l>=10&&q.r<=200&&q.y<=280,q.t+' '+q.l+' '+q.r+' '+q.y);}
 for(let i=0;i<boxes.length;i++)for(let j=0;j<i;j++){const a=boxes[i],b=boxes[j];assert(!(Math.min(a.r,b.r)>Math.max(a.l,b.l)&&Math.abs(a.y-b.y)<Math.max(a.s,b.s)*.9),a.t+' / '+b.t);}
}
test('пять листов А4: ширины с запасом 8%, нет пересечения текста',()=>{[mainSheet(),calendarSheet(1,1),calendarSheet(2,6),calendarSheet(7,12),checklistSheet()].forEach(bounds);});
test('личный список, все сочетания флажков: ширины и пересечения',()=>{for(let mask=1;mask<(1<<tags.length);mask++){const subset=tags.filter((_,i)=>mask&(1<<i));personalSheets(subset).forEach(bounds);}assert.equal(personalSheets([]).length,1);});
test('PDF всех галочек, настоящие PT Sans, читаемые страницы A4',async()=>{
 const {PDFDocument}=await import('pdf-lib');const {personalPdf}=await import('../site/js/engine/izm27-pdf.js');
 const fonts=['Regular','Bold'].map(n=>new Uint8Array(readFileSync(new URL('../site/fonts/PTSans-'+n+'.ttf',import.meta.url))));
 const bytes=await personalPdf(tags,fonts); assert(bytes instanceof Uint8Array);
 const pdf=await PDFDocument.load(bytes);assert.equal(pdf.getPageCount(),personalSheets(tags).length);assert(pdf.getPageCount()>1);
 pdf.getPages().forEach(p=>{assert(Math.abs(p.getWidth()-595.28)<.1);assert(Math.abs(p.getHeight()-841.89)<.1);});
});
