import test from 'node:test';
import assert from 'node:assert/strict';
import { loadBank,loadTopic,TEMY,crossing,gamety,genetic,genetics,takeQuestions,review,grade } from '../site/js/engine/testbio.js';
import { SHEMY,diagramSvg } from '../site/js/engine/testbio-shemy.js';
import { testPages,answerBlank,controlPages,schemePage,solvedGenetics } from '../site/js/engine/testbio-list.js';
import { shirina } from '../site/js/engine/shirina.js';
const all=await loadBank('all');
function seeded(x){return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};}
test('12 тем по 30, 360 уникальных вопросов, четыре разных ответа',async()=>{
 assert.equal(TEMY.length,12);assert.equal(all.length,360);
 for(const [k] of TEMY)assert.equal((await loadTopic(k)).length,30);
 assert.equal(new Set(all.map(q=>q.id)).size,360);
 assert.equal(new Set(all.map(q=>q.tema==='genetics'?q.q:q.q.toLowerCase())).size,360);
 for(const q of all){assert.ok(q.q.endsWith('?'));assert.ok(q.exp.length>10);assert.equal(q.options.length,4);assert.equal(new Set(q.options.map(x=>q.tema==='genetics'?x.trim():x.toLowerCase().trim())).size,4);assert.ok(q.answer>=0&&q.answer<4);assert.ok(q.options.every(Boolean));}
});
test('равные позиции и длины ответов',()=>{
 assert.deepEqual([0,1,2,3].map(i=>all.filter(q=>q.answer===i).length),[90,90,90,90]);let long=0;
 for(const q of all){if(q.options[q.answer].length===Math.max(...q.options.map(x=>x.length)))long++;}
 assert.ok(long<=120);
});
test('решётки: 144 сочетания родителей, независимый перебор',()=>{
 const gen=['AA','Aa','aa'],gen2=['BB','Bb','bb'];
 const alleles=[...gen,...gen.flatMap(a=>gen2.map(b=>a+b))];
 for(const a of alleles)for(const b of alleles){
  if(a.length!==b.length)continue;
  const r=crossing(a,b),counts={};let total=0;
  // независимо перебираем каждый родительский аллель, включая одинаковые.
  const f=g=>g.length===2?[g[0],g[1]]:[g[0]+g[2],g[0]+g[3],g[1]+g[2],g[1]+g[3]];
  for(const x of f(a))for(const y of f(b)){let k='';for(let i=0;i<x.length;i++)k+=x[i]<=y[i]?x[i]+y[i]:y[i]+x[i];counts[k]=(counts[k]||0)+1;total++;}
  for(const k of Object.keys(counts))assert.equal(r.count[k]/r.total,counts[k]/total);
  assert.equal(Object.keys(r.count).length,Object.keys(counts).length);
 }
 assert.deepEqual(gamety('AaBb'),['AB','Ab','aB','ab']);
 assert.throws(()=>crossing('Aa','AaBb'));assert.throws(()=>gamety('Axa'));
});
test('десять вычисленных генетических задач, ручные ответы',()=>{
 assert.deepEqual(genetics().map(r=>r[1]),['1/4','1/2','1','0','3/4','1/16','9/16','1/4','1/2','1/8']);
 assert.equal(genetic('AaBb','AaBb','DD',true).n,9);
 assert.equal(genetic('AaBb','AaBb','RR',true).n,1);
});
test('перемешивание сохраняет правильный ответ и не повторяет задания',()=>{
 for(let s=0;s<100;s++){
  const a=takeQuestions(all,s%2?10:20,seeded(s));assert.equal(new Set(a.map(q=>q.id)).size,a.length);
  for(const q of a){const original=all.find(x=>x.id===q.id);assert.equal(q.options[q.answer],original.options[original.answer]);}
 }
 assert.throws(()=>takeQuestions(all,361));
});
test('отметки по 10 и 20 вопросам',()=>{
 assert.deepEqual([10,9,8,7,6,5,4,0].map(n=>grade(n,10)),[5,5,4,4,3,3,2,2]);
 assert.deepEqual([20,18,17,14,13,10,9,0].map(n=>grade(n,20)),[5,5,4,4,3,3,2,2]);
 assert.throws(()=>grade(11,10));
 const a=all.slice(0,10),answers=a.map(x=>x.answer);answers[4]=(answers[4]+1)%4;const r=review(a,answers);assert.equal(r.correct,9);assert.equal(r.errors[0].id,a[4].id);
});
test('восемь разных схем, все части подписаны и отмечены',()=>{
 assert.equal(SHEMY.length,8);assert.equal(new Set(SHEMY.map(s=>s.id)).size,8);
 for(const s of SHEMY){assert.ok(s.parts.length>=4);assert.equal(new Set(s.parts.map(p=>p.name)).size,s.parts.length);for(let i=0;i<s.parts.length;i++){const p=s.parts[i];assert.ok(p.x>=5&&p.x<=155&&p.y>=5&&p.y<=105);assert.ok(s.paths.some(p=>p.part===i+1));}assert.ok(diagramSvg(s).includes('data-part="1"'));}
});
function valid(pages){
 for(const a of pages)for(const p of a){
  if(!p.t)continue;
  assert.ok(p.size>=4.2);
  const w=shirina(p.t,p.size,!p.sleva||!!p.zhirno)*1.08;
  const left=p.sleva?p.x:p.x-w/2,right=p.sleva?p.x+w:p.x+w/2;
  assert.ok(left>=11.99&&right<=198.01&&p.y<=278,`Ширина ${left}–${right}, y=${p.y}: ${p.t}`);
 }
}
test('лист каждого вопроса с запасом ширины; ключи и варианты',()=>{
 for(let i=0;i<all.length;i+=10){const q=all.slice(i,i+10);valid(testPages(q,'Биология'));valid(testPages(q,'Биология',true));}
 const v=Array.from({length:4},(_,i)=>takeQuestions(all,20,seeded(i)));const p=controlPages(v,20,'Биология');valid(p);valid([answerBlank(10,'Биология'),answerBlank(20,'Биология'),solvedGenetics(),...SHEMY.filter((_,i)=>i%2===0).flatMap((_,i)=>[schemePage(i*2),schemePage(i*2,true)])]);
});
