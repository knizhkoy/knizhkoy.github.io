import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {TOPICS,SUBJECTS,KINDS,SKILLS,CHECKS,QUIZ,FIELDS,findTopics,defaults,intro,topicText,plan,date,planText,checklist,bibliography,sortBibliography,quizAt} from '../site/js/engine/indpro.js';
import {workSheet,introSheet,pollSheet,reviewSheet,speechSheet,checkSheet,textSheets,wrap} from '../site/js/engine/indpro-list.js';
import {shirina} from '../site/js/engine/shirina.js';
test('360 тем, 24 на каждый из 15 предметов, заполненность и уникальность',()=>{
 assert.equal(TOPICS.length,360);assert.equal(SUBJECTS.length,15);
 for(const s of SUBJECTS)assert.equal(TOPICS.filter(x=>x.subject===s).length,24);
 assert.equal(new Set(TOPICS.map(t=>t.id)).size,360);assert.equal(new Set(TOPICS.map(t=>t.title.toLowerCase())).size,360);
 for(const t of TOPICS){for(const k of ['title','subject','grades','kind','question','goal','tasks','hypothesis','product','check','source','difficulty','object','focus','skill'])assert(t[k],t.title+' '+k);assert(t.tasks.length>=3&&t.tasks.length<=4);assert(t.question.endsWith('?'));assert(t.grades.every(g=>[9,10].includes(g)));assert(KINDS.includes(t.kind));assert(SKILLS.includes(t.gruppa));assert(t.aktualnost&&t.polza&&t.metody.length>=2,t.id);}
 const p=TOPICS.map(t=>t.aktualnost);assert.equal(new Set(p).size,360);
 const tasks=TOPICS.flatMap(t=>t.tasks);assert.equal(new Set(tasks).size,tasks.length);
});
test('подбор учитывает все фильтры и сроки',()=>{
 assert.equal(findTopics({grade:10,weeks:52}).length,360);assert(findTopics({grade:9,weeks:52}).length<360);
 for(const s of SUBJECTS)for(const k of KINDS){const a=findTopics({grade:9,subject:s,kind:k,weeks:2});assert(a.every(t=>t.grades.includes(9)&&t.subject===s&&t.kind===k&&t.weeks<=2));}
 assert(findTopics({grade:10,subject:'Информатика',skill:'писать программы',weeks:4}).length>0);
 assert.equal(findTopics({subject:'нет',weeks:52}).length,0);
});
test('500 введений: все поля, три длины, пустые и неопрятные ответы',()=>{
 let seed=121;for(let i=0;i<500;i++){seed=(seed*48271)%2147483647;const t=TOPICS[seed%360],a=i%3?{}:{goal:'  Проверить  результат.. ',tasks:'1. Сравнить   варианты.\n2. Проверить результат..',object:' '};const text=intro(t,a,['short','medium','long'][i%3]);for(const [,n] of FIELDS)assert(text.includes(n+':'));assert(!/undefined|null|NaN| {2,}|\.\.|: *(?:\n\n|$)/.test(text),text);assert(text.trim().length>150);}
 for(const t of TOPICS)assert(intro(t,{},'long').length>intro(t,{},'medium').length&&intro(t,{},'medium').length>intro(t,{},'short').length);
});
test('карточка содержит вопрос, задачи, результат и проверку',()=>{for(const t of TOPICS){const v=topicText(t);for(const s of [t.title,t.question,t.product,t.check,...t.tasks])assert(v.includes(s));}});
test('план не выходит за дату защиты, недели без щелей, 1–52',()=>{for(const end of ['2027-01-01','2028-02-29','2027-10-31'])for(let n=1;n<=52;n++){const a=plan(end,n);assert.equal(a.length,n);assert.equal(a.at(-1).to,end);assert(a.every(r=>r.to<=end&&r.tasks.length));assert.equal((Date.parse(end)-Date.parse(a[0].from))/86400000,n*7-1);for(let i=1;i<a.length;i++)assert.equal(Date.parse(a[i].from)-Date.parse(a[i-1].to),86400000);}for(const [d,n] of [['2027-02-29',4],['',0],['2027-01-01',53],['2027-01-01',2.5]])assert.throws(()=>plan(d,n));});
test('контроль 24 пунктов, дубли и неизвестные отметки',()=>{assert.equal(CHECKS.length,24);assert.equal(new Set(CHECKS).size,24);assert.equal(checklist([]).remaining.length,24);assert.equal(checklist([0,0,99]).done.length,1);assert.equal(checklist(CHECKS.map((_,i)=>i)).remaining.length,0);});
test('библиографические образцы книги, статьи, сайта и неверный ввод',()=>{
 const b=bibliography({kind:'book',title:'Учебная модель',city:'Город',publisher:'Издательство',year:'2026',pages:'120'});
 assert.equal(b,'Учебная модель. – Город : Издательство, 2026. – 120 с. – Текст : непосредственный.');
 const a=bibliography({kind:'article',title:'Сравнение моделей',journal:'Журнал',year:'2025',issue:'2',pages:'12-19'});assert.equal(a,'Сравнение моделей. – Текст : непосредственный // Журнал. – 2025. – № 2. – С. 12–19.');
 const s=bibliography({kind:'site',title:'Справка',site:'Учебные материалы',url:'https://example.org/info',access:'2026-12-31'});assert.equal(s,'Справка. – Текст : электронный // Учебные материалы. – URL: https://example.org/info (дата обращения: 31.12.2026).');
 assert.deepEqual(sortBibliography([s,a,b]),[s,a,b]);assert.throws(()=>bibliography({kind:'article',title:'X',journal:'Y',year:'2026',pages:'19–12'}));assert.throws(()=>bibliography({kind:'site',title:'X',url:'javascript:alert(1)',access:'2026-12-31'}));
});
test('40 вопросов, ровно один ключ, варианты переставлены',()=>{assert.equal(QUIZ.length,40);assert.equal(new Set(QUIZ.map(x=>x[0])).size,40);const counts=[0,0];for(let i=0;i<40;i++){const q=quizAt(i);assert.equal(q.options.length,2);assert.notEqual(q.options[0],q.options[1]);assert.equal(q.options[q.correct],QUIZ[i][1]);assert(q.explanation);counts[q.correct]++;}assert(counts.every(x=>x>=15));assert.equal(20+40+40+60+80+60,300);});
function bounds(parts){const b=parts.filter(x=>x.t!==undefined).map(x=>{const w=shirina(x.t,x.size,x.zhirno)*1.08;return {t:x.t,l:x.sleva?x.x:x.x-w/2,r:x.sleva?x.x+w:x.x+w/2,y:x.y,size:x.size};});for(const x of b)assert(x.l>=10&&x.r<=200&&x.y<=280&&x.size>=4.2,x.t+' '+x.r+' '+x.y);for(let i=0;i<b.length;i++)for(let j=0;j<i;j++){const a=b[i],c=b[j];assert(!(Math.min(a.r,c.r)>Math.max(a.l,c.l)&&Math.abs(a.y-c.y)<Math.max(a.size,c.size)*.9),a.t+' / '+c.t);}}
test('шесть бланков и 360 карточек в PDF: ширина с запасом, без наложений',()=>{[workSheet,introSheet,pollSheet,reviewSheet,speechSheet,checkSheet].forEach(f=>bounds(f()));for(const t of TOPICS)textSheets('Тема проекта',topicText(t)).forEach(bounds);const long='а'.repeat(1500);assert.equal(wrap(long).join(''),long);textSheets('План проекта',planText('2027-12-31',52)).forEach(bounds);});
test('настоящий PDF для введения, плана и длинного текста',async()=>{const {PDFDocument}=await import('pdf-lib'),{makePdf}=await import('../site/js/engine/indpro-pdf.js');const fonts=['Regular','Bold'].map(n=>new Uint8Array(readFileSync(new URL('../site/fonts/PTSans-'+n+'.ttf',import.meta.url))));for(const text of [intro(TOPICS[0],{},'long'),planText('2027-12-31',52),'А '.repeat(5000)]){const bytes=await makePdf('План проекта',text,fonts);const pdf=await PDFDocument.load(bytes);assert.equal(pdf.getPageCount(),textSheets('План проекта',text).length);pdf.getPages().forEach(p=>assert(Math.abs(p.getWidth()-595.28)<.1&&Math.abs(p.getHeight()-841.89)<.1));}});
