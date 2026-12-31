import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PDFDocument} from 'pdf-lib';
import {defaults,TEMY,ZHIVOTNYE,RASTENIYA,geroi,validate,pageParts,RASKLADKA,W,H,MW,MH,guideParts,rasskaz,questions,plain,spread,RISUNKI,razbit} from '../site/js/engine/malysh.js';
import {malyshPdf} from '../site/js/engine/malysh-pdf.js';
import {planMiniBook8} from '../site/js/engine/layouts.js';
import {shirina} from '../site/js/engine/shirina.js';
test('12 тем и 22 героя имеют разные названия, иллюстрации и тексты',()=>{
 assert.equal(Object.keys(TEMY).length,12);assert.equal(ZHIVOTNYE.length,12);assert.equal(RASTENIYA.length,10);
 const all=[...ZHIVOTNYE,...RASTENIYA];assert.equal(new Set(all.map(g=>g.id)).size,22);assert.equal(new Set(all.map(g=>g.nazv)).size,22);
 for(const x of all){assert.ok(RISUNKI[x.id]);for(const k of ['kto','ugroza','pomoshch'])assert.ok(x[k].endsWith('.'));}
 assert.ok(Object.keys(RISUNKI).length>=45);
});
test('развёртка соответствует штатному плану и образует цикл соседних страниц без разреза',()=>{
 const pl=planMiniBook8(8);assert.deepEqual(pl.cells.map(x=>x.position),RASKLADKA.flat());assert.deepEqual(pl.cells.map(x=>x.rotate),[180,180,180,180,0,0,0,0]);
 assert.equal(W*4,MW);assert.equal(H*2,MH);assert.deepEqual(pl.cut,{y:.5,x1:.25,x2:.75});
 const pos=(n)=>[RASKLADKA.findIndex(r=>r.includes(n)),RASKLADKA.find(r=>r.includes(n)).indexOf(n)];
 for(let n=1;n<=8;n++){let [a,b]=pos(n),[c,d]=pos(n===8?1:n+1);assert.equal(Math.abs(a-c)+Math.abs(b-d),1);if(a!==c)assert.ok(b===0||b===3);}
 // After folding the long edge, the top row's text is turned 180 degrees relative to the bottom:
 for(const c of pl.cells)assert.equal((c.rotate+(c.row===0?180:0))%360,0);
 assert.deepEqual([0,1,2,3,4].map(spread),[[0],[1,2],[3,4],[5,6],[7]]);
 assert.ok(guideParts().some(x=>x.d.startsWith('M74.25 105L222.75 105')&&x.lw===.6));
});
test('все темы и герои с тремя вариантами, шрифтами и строчками помещаются',()=>{
 for(const t of Object.keys(TEMY))for(const g of geroi(t).length?geroi(t):[{}])for(let v=0;v<3;v++)for(const large of [false,true])for(const lines of [false,true]){
   let b={...defaults(t,v,g.id),large,lines};assert.equal(validate(b),'',JSON.stringify([t,v,g.id,large,lines]));
   for(let i=0;i<8;i++)for(const q of pageParts(b,i))if(q.t){
    const w=shirina(q.t,q.size,!q.sleva||q.zhirno)*1.08,left=q.sleva?q.x:q.x-w/2;
    assert.ok(left>=5 && left+w<=W-5+1e-4,`${q.t}: ${left} ${w}`);assert.ok(q.y>=5&&q.y<=H-5);
    assert.ok(q.size>=4.2);
   }
 }
});
test('500 случайных сочетаний, никаких пустых полей; тема и герой меняют текст',()=>{
 const ts=Object.keys(TEMY);let n=381;
 for(let i=0;i<500;i++){n=(n*1664525+1013904223)>>>0;const t=ts[n%ts.length],a=geroi(t);const g=a[n%a.length];let b=defaults(t,n%3,g?.id,i%2?'Коля':'Лена',4,'Мой край');
   b.cvet=!!(n&1);b.lines=!!(n&2);b.large=!!(n&4);
   assert.equal(b.pages.length,8);for(const p of b.pages)assert.ok(p.h&&p.body&&RISUNKI[p.icon]);
   assert.equal(validate(b),'');assert.equal(questions(b).length,12);
   for(const c of [5,8,12])assert.equal(rasskaz(b,c).length,c);
 }
 assert.notEqual(plain(defaults('zhivotnye',1,'tiger')),plain(defaults('zhivotnye',1,'bison')));
 assert.notEqual(plain(defaults('voda',1)),plain(defaults('eda',1)));
});
test('свои тексты не обрезаются, длинные строки и пустые страницы получают подсказку',()=>{
 let b=defaults();b.pages[2].body=' ';assert.match(validate(b),/Добавьте текст/);
 b.pages[2].body='Слово '.repeat(300);assert.match(validate(b),/не помещается/);
 assert.throws(()=>razbit('д'.repeat(200),4.2));
});
test('PDF имеет один альбомный А4 и реальные встроенные шрифты',async()=>{
 let f=['Regular','Bold'].map(x=>new Uint8Array(readFileSync('site/fonts/PTSans-'+x+'.ttf')));
 const bytes=await malyshPdf(defaults('rasteniya',2,'slipper'),f);
 const doc=await PDFDocument.load(bytes);assert.equal(doc.getPageCount(),1);
 const {width,height}=doc.getPage(0).getSize();assert.ok(Math.abs(width-297*72/25.4)<.01);assert.ok(Math.abs(height-210*72/25.4)<.01);assert.ok(bytes.length>4000);
});
test('в шести проверочных вопросах ровно один правильный вариант',async()=>{
 const {PROVERKA}=await import('../site/js/engine/malysh.js');
 assert.equal(PROVERKA.length,6);
 assert.deepEqual(PROVERKA.map(([q,a,i])=>a[i]),['8','На одной стороне','По средней линии двух средних столбцов','Вверх ногами','1','6']);
 for(const [q,a,i,why] of PROVERKA){assert.equal(new Set(a).size,4);assert.ok(i>=0&&i<4&&q.endsWith('?')&&why);}
});
