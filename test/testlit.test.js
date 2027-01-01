import test from 'node:test';
import assert from 'node:assert/strict';
import {bank,WORKS,works,counts,cards,select,variants,mark,result,seconds,letters} from '../site/js/engine/testlit.js';
import {controlPages,questionPages} from '../site/js/engine/testlit-pechat.js';
import {shirina} from '../site/js/engine/shirina.js';
const a=await bank();
test('Банк и классы',async()=>{assert(WORKS.length>=36);assert(a.length>=440);assert.equal(new Set(a.map(q=>q.id)).size,a.length);assert.equal(new Set(WORKS.map(w=>w.id)).size,WORKS.length);
 for(const g of ['5','6','7','8','9','10','11','theory'])assert.equal((await bank(g)).length,counts(g,'all'));
 for(const w of WORKS){const b=await bank(String(w.grade),w.id);assert(b.length>= (w.title==='«Муму»'?20:10));assert.equal(b.length,w.count);assert(b.every(q=>q.work===w.id));for(const k of ['title','author','year','genre','heroes'])assert(w[k])}
 assert((await bank('theory')).length>=40);assert.equal(counts('all','all'),a.length);
});
test('Качество полей и уникальность',()=>{assert.equal(new Set(a.map(q=>q.work+' '+q.prompt)).size,a.length);for(const q of a){assert(q.prompt.length>=12&&q.prompt.length<=130,q.id);assert(q.explanation.length>=12,q.id);assert.equal(new Set(q.options).size,4,q.id);assert(q.options.every(Boolean));assert(Number.isInteger(q.correct)&&q.correct>=0&&q.correct<4);assert(!JSON.stringify(q).includes('—'));}});
test('Положение верных и длины вариантов',()=>{assert.deepEqual([0,1,2,3].map(i=>a.filter(q=>q.correct===i).length),Array(4).fill(a.length/4));assert(a.filter(q=>q.options.every((s,i)=>i===q.correct||s.length<=q.options[q.correct].length)).length<=a.length/3)});
test('Карточки героев',async()=>{let b=await cards();assert.equal(b.length,80);assert.equal(new Set(b.map(q=>q.prompt)).size,80);assert.equal(new Set(b.map(q=>q.id)).size,80);for(const q of b){assert.equal(new Set(q.options).size,4);assert.equal(q.options[q.correct],WORKS.find(w=>w.id===q.work).title);assert(q.explanation)}});
test('Варианты без повторов',()=>{const p=a.slice(0,25);assert.equal(select(p,20).length,20);assert.equal(new Set(select(p,20)).size,20);const v=variants(p,5,4);assert.equal(new Set(v.flat()).size,20);assert.equal(new Set(variants(p,10,4).flat()).size,25);assert(variants(p,20,4).every(z=>new Set(z).size===20));assert.equal(new Set(variants(a,20,4).flat()).size,80);assert.throws(()=>variants(p,26,1));assert.throws(()=>variants(p,10,5))});
test('Отметки, повтор ошибок, таймер',()=>{assert.deepEqual([0,4,5,6,7,8,9,10].map(n=>mark(n,10)),[2,2,3,3,4,4,5,5]);assert.equal(mark(17,20),4);assert.equal(mark(18,20),5);assert.equal(mark(0,0),null);let q=a.slice(0,10),ans=q.map(x=>x.correct);ans[2]=(ans[2]+1)%4;assert.deepEqual(result(q,ans).bad,[q[2]]);assert.equal(result(q,ans).correct,9);assert.equal(seconds(60000,59501),1);assert.equal(seconds(60000,60001),0)});
test('PDF: варианты, бланки, ключи, размеры с 8% запасом',()=>{const v=variants(a,20,4),pages=controlPages(v);assert(pages.length>12);for(const page of [...pages,...questionPages('Все вопросы',a,true)])for(const p of page){if(p.t===undefined)continue;assert(p.y<=278&&p.y>=12,p.t);assert(p.size>=4.2);assert(p.x>=12&&p.x+shirina(p.t,p.size,!!p.zhirno)*1.08<=198.1,p.t)}
 assert.equal(pages.filter(p=>p[0].t.startsWith('Бланк.')).length,4);assert.equal(pages.filter(p=>p[0].t.startsWith('Ключ.')).length,4);
 for(let i=0;i<4;i++){let p=pages.find(p=>p[0].t==='Ключ. Вариант '+(i+1));for(let j=0;j<20;j++)assert(p.some(z=>z.t===`${j+1}.  ${letters[v[i][j].correct]}`))}
});
