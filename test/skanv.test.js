import test from 'node:test';
import assert from 'node:assert/strict';
import {GRIDS} from '../site/js/engine/skanv-setki.js';
import {DICTIONARY} from '../site/js/engine/skanv-slova.js';
import {inspect,wordCells,normalize,fresh,loadProgress,selectWord,selectCell,putLetter,erase,reveal,result,lookup,DIRECTIONS} from '../site/js/engine/skanv.js';
import {layoutGrid,clueFit,arrowPoints} from '../site/js/engine/skanv-list.js';
import {shirina} from '../site/js/engine/shirina.js';
test('50 сеток: 20 маленьких, 20 обычных, 10 больших; размеры, уникальность',()=>{
 assert.equal(GRIDS.length,50);assert.equal(new Set(GRIDS.map(g=>g.id)).size,50);assert.equal(new Set(GRIDS.map(g=>g.letters)).size,50);
 for(const [from,to,w,h] of [[0,20,8,10],[20,40,10,13],[40,50,12,16]])for(let i=from;i<to;i++){const g=GRIDS[i];assert.equal(g.id,i+1);assert.equal(g.w,w);assert.equal(g.h,h);assert.equal(g.letters.length,w*h);assert.ok(g.words.length>=8);assert.ok(g.art.length<=w*h*.38);}
});
test('все пересечения, стрелки, вопросы, границы и рисунки проверены отдельно',()=>{
 const dirs=new Set(),d={r:[1,0,1,0],d:[0,1,0,1],rd:[1,0,0,1],dr:[0,1,1,0]};
 for(const g of GRIDS){const {w,h}=g,b=Array.from({length:h},()=>Array(w).fill(null)),occ=new Map(),qset=new Set(g.words.map(a=>a.q));assert.equal(qset.size,g.words.length);
  for(const a of g.words){dirs.add(a.dir);const [sx,sy,dx,dy]=d[a.dir];let r=Math.floor(a.q/w)+sy,c=a.q%w+sx;assert.equal(g.letters[a.q],'.');
   const oldR=r-dy,oldC=c-dx;if(oldR>=0&&oldR<h&&oldC>=0&&oldC<w)assert.equal(g.letters[oldR*w+oldC],'.');
   for(const letter of a.answer){assert.ok(c>=0&&c<w&&r>=0&&r<h);const i=r*w+c;assert.equal(g.letters[i],letter);if(b[r][c])assert.equal(b[r][c],letter);b[r][c]=letter;const a0=occ.get(i)||[];assert.ok(!a0.includes(dx));a0.push(dx);occ.set(i,a0);r+=dy;c+=dx;}
   if(r>=0&&r<h&&c>=0&&c<w)assert.equal(g.letters[r*w+c],'.');
  }
  for(let r=0;r<h;r++)for(let c=0;c<w;c++){
   const i=r*w+c;if(b[r][c]){assert.equal(g.letters[i],b[r][c]);assert.ok(!qset.has(i)&&!g.art.includes(i));}
   else assert.ok(qset.has(i)!==g.art.includes(i));
   // Соседние белые клетки в каждом направлении должны быть одним отмеченным словом.
   if(b[r][c]&&c+1<w&&b[r][c+1])assert.ok(occ.get(i).includes(1)&&occ.get(i+1).includes(1));
   if(b[r][c]&&r+1<h&&b[r+1][c])assert.ok(occ.get(i).includes(0)&&occ.get(i+w).includes(0));
  }
  assert.equal(new Set(g.words.map(a=>a.answer)).size,g.words.length);assert.deepEqual(inspect(g).errors,[]);
 }
 assert.deepEqual([...dirs].sort(),['d','dr','r','rd']);assert.equal(new Set([...dirs].map(a=>JSON.stringify(arrowPoints(a)))).size,4);
});
test('словарь: 1500+ уникальных ответов, длины коротких и полных вопросов',()=>{
 assert.ok(DICTIONARY.length>=1500);const m=new Map;for(const [w,s,f] of DICTIONARY){assert.ok(/^[А-ЯЁ]{2,12}$/.test(w));assert.ok(s.length&&s.length<=26);assert.ok(f.length&&f.length<=60);assert.ok(!m.has(normalize(w)));m.set(normalize(w),[s,f]);}
 for(const g of GRIDS)for(const a of g.words){const x=m.get(normalize(a.answer));assert.ok(x);assert.deepEqual([a.short,a.full],x);}
});
test('печать каждого номера: не мельче 3,2 мм, клетки и текст в пределах листа',()=>{
 let total=0;for(const g of GRIDS)for(const answer of [false,true]){const p=layoutGrid(g,{answer,min:3.2});for(const q of p)if(q.t){assert.ok(q.size>=3.2);const w=shirina(q.t,q.size,!q.sleva||q.zhirno);assert.ok(w*1.08<=172);assert.ok(q.y>=12&&q.y<=286);total++;}}
 assert.ok(total>1000);
});
test('сохранение, заполнение, стирание, открытия, проверка и Ё/Е',()=>{
 const g=GRIDS[0];let p=selectWord(g,fresh(g),0),a=g.words[0],xs=wordCells(g.w,g.h,a.q,a.dir,a.answer.length);
 assert.equal(p.active,xs[0]);for(const c of a.answer)p=putLetter(g,p,c);assert.ok(result(g,p).correct>=a.answer.length);const q=loadProgress(g,JSON.parse(JSON.stringify(p)));assert.deepEqual(q,p);
 let z=erase(g,p);assert.equal(z.entries[xs.at(-1)],'');z=reveal(g,z,false,true);assert.ok(xs.every(i=>z.revealed.includes(i)));z=reveal(g,z,true);assert.ok(result(g,z).won);
 assert.equal(loadProgress(g,{...p,entries:p.entries.slice(1)}),null);assert.equal(loadProgress(g,{...p,id:999}),null);assert.equal(normalize('Ёлка'),'ЕЛКА');
 const cell=g.words[1].q;assert.equal(selectCell(g,p,cell).word,1);
});
test('поиск по буквам и длине, ошибки ввода',()=>{
 const a=lookup(DICTIONARY,'к?р?нь',6);assert.ok(a.some(e=>normalize(e[0])==='КОРЕНЬ'));assert.equal(lookup(DICTIONARY,'а?',3),null);assert.equal(lookup(DICTIONARY,'abc',3),null);
 assert.ok(lookup(DICTIONARY,'',4).every(e=>e[0].length===4));
});
