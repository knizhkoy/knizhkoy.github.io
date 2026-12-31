import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {RAMKI,POLYA,LISTY,FON,nastroyki,podpisy,kartinka} from '../site/js/engine/portfolio.js';
import {listyPortfolio,svgPortfolio,proveritRazmery} from '../site/js/engine/portfolio-list.js';
import {shirina} from '../site/js/engine/shirina.js';
test('шесть рамок и чёрно-белая версия; JPEG до 250 КБ',()=>{
 assert.equal(RAMKI.length,7);assert.equal(new Set(RAMKI.map(r=>r.id)).size,7);
 assert.equal(FON.h,280);assert.equal(kartinka('chb'),null);
 RAMKI.filter(r=>r.id!=='chb').forEach(r=>{const jpg=readFileSync(new URL('../site/shablony/portfolio-uchenika/'+kartinka(r.id),import.meta.url));assert.ok(jpg.length<250000);assert.equal(jpg[0],255);assert.equal(jpg[1],216);});
});
test('12 названий, 12 самостоятельных листов',()=>{
 assert.equal(LISTY.length,12);assert.equal(new Set(LISTY).size,12);
 const a=listyPortfolio();assert.equal(a.length,12);assert.equal(new Set(a.map(p=>JSON.stringify(p))).size,12);
 for(let i=0;i<a.length;i++)assert.ok(a[i].some(q=>q.t===LISTY[i]));
});
test('пустые и произвольные поля',()=>{
 assert.ok(POLYA.every(p=>nastroyki().data[p]===''));
 assert.equal(nastroyki({ramka:'na',vid:'na',imya:'  Коля\n '}).data.imya,'Коля');
 assert.equal(nastroyki({imya:'Ш'.repeat(80)}).data.imya.length,40);
});
test('дошкольник и ученик: разные подписи',()=>{
 assert.equal(podpisy('uchenik')[2],'Класс');assert.equal(podpisy('doshkolnik')[2],'Группа');
 const a=listyPortfolio({vid:'doshkolnik'});assert.ok(a[0].some(q=>q.t==='Детский сад'));assert.ok(a[11].some(q=>q.t==='От воспитателя'));
});
test('личные поля только на титуле',()=>{
 const a=listyPortfolio({imya:'Коля',familiya:'Иванов',klass:'2',shkola:'Школа',gorod:'Казань',uchitel:'Учитель'});
 assert.ok(a[0].some(q=>q.t==='Коля'));assert.ok(a.slice(1).every(p=>!p.some(q=>q.t==='Коля')));
});
test('168 пустых и 168 листов с длинными полями без наездов',()=>{
 for(const r of RAMKI)for(const vid of ['uchenik','doshkolnik']){
  const o={ramka:r.id,vid};assert.deepEqual(proveritRazmery(o),[],r.id);
  assert.deepEqual(proveritRazmery({...o,...Object.fromEntries(POLYA.map(k=>[k,'Ш'.repeat(40)]))}),[],r.id);
 }
});
test('линии не задевают текста',()=>{
 for(const r of RAMKI)for(const vid of ['uchenik','doshkolnik']){
  const parts=listyPortfolio({ramka:r.id,vid,...Object.fromEntries(POLYA.map(k=>[k,'Ш'.repeat(40)]))});
  for(const p of parts){
   const rects=p.filter(q=>q.t).map(q=>{const w=shirina(q.t,q.size,!q.sleva||q.zhirno),l=q.sleva?q.x:q.x-w/2;return {l,r:l+w,t:q.y-q.size*.96,b:q.y+q.size*.22,s:q.t};});
   for(const q of p.filter(q=>q.d)){
    const v=q.d.match(/-?\d+(?:\.\d+)?/g).map(Number);
    const seg=q.d.includes('L')?[[v[0],v[1],v[2],v[3]]]:[[v[0],v[1],v[2],v[1]],[v[2],v[1],v[2],v[3]],[v[2],v[3],v[4],v[3]],[v[4],v[3],v[4],v[1]]];
    for(const [x,y,x2,y2] of seg)for(const a of rects){
     const collision=y===y2?y>a.t+.15&&y<a.b-.15&&Math.min(a.r,Math.max(x,x2))-Math.max(a.l,Math.min(x,x2))>.15:x>a.l+.15&&x<a.r-.15&&Math.min(a.b,Math.max(y,y2))-Math.max(a.t,Math.min(y,y2))>.15;
     assert.ok(!collision,r.id+' '+a.s+' '+q.d);
    }
   }
  }
 }
});
test('SVG экранирует данные; чёрно-белый без JPEG',()=>{
 const s=svgPortfolio(listyPortfolio({imya:'<Коля>'})[0],'chb','');
 assert.ok(s.includes('&lt;Коля&gt;'));assert.ok(!s.includes('<image'));assert.ok(svgPortfolio(listyPortfolio()[0],'shkola','portf-shkola.jpg').includes('<image'));
});
test('скрипт страницы импортируется в Node',async()=>assert.equal(typeof (await import('../site/js/portfolio-stranica.js')).zapusk,'function'));
