import test from 'node:test';
import assert from 'node:assert/strict';
import {kvadrat,kub,stepen,koren,KVADRATY,KUBY} from '../site/js/engine/kvadraty.js';
import {listyKvadraty,PECHAT_NABORY,ZADACHI_KVADRATY,zadachaKvadraty} from '../site/js/engine/kvadraty-list.js';
import {squareRows,solveUI,nextCell,renderSolution,variants,sampleQuestions} from '../site/js/kvadraty-stranica.js';
import {shirina} from '../site/js/engine/shirina.js';
const bi=x=>BigInt(String(x).replace('−','-'));
test('Квадраты и кубы без округления',()=>{
 for(const q of KVADRATY)assert.equal(bi(q.otvet),BigInt(q.n)**2n);
 for(const q of KUBY)assert.equal(bi(q.otvet),BigInt(q.n)**3n);
 assert.equal(kvadrat('9007199254740993').otvet,String(9007199254740993n**2n));assert.equal(kub(-8).otvet,'−512');
});
test('Степени и знаки',()=>{for(let a=-15;a<=15;a++)for(let b=1;b<=12;b++)assert.equal(bi(stepen(a,b).otvet),BigInt(a)**BigInt(b));assert.equal(stepen(3,0).otvet,'1');});
test('Квадратные корни и точность',()=>{
 for(let a=0;a<100;a++)assert.equal(koren(a*a).otvet,String(a));
 assert.equal(koren(72,3).otvet,'6√2');assert.equal(koren(72,3).priblizhenno,'8,485');
 for(let n=1;n<200;n++){let r=koren(n,3);assert.equal(bi(r.mnozhitel)**2n*bi(r.podKornem),BigInt(n));const q=BigInt(r.priblizhenno.replace(',','')),v=4000000n*BigInt(n);assert.ok((2n*q-1n)**2n<=v&&v<(2n*q+1n)**2n);}
});
test('Недопустимые выражения',()=>{for(const f of [()=>stepen(0,0),()=>stepen(2,-1),()=>koren(-4),()=>kvadrat('2,5'),()=>solveUI('koren','4','2','')])assert.throws(f);});
test('Решение и перемещение по таблице',()=>{assert.match(renderSolution(solveUI('kvadrat','12')),/^<p class="mt-itog"><b>Ответ: 144/);assert.equal(squareRows()[3][7].square,'2209');assert.equal(nextCell(47,'ArrowRight'),48);assert.equal(nextCell(47,'ArrowDown'),57);assert.equal(nextCell(99,'ArrowDown'),99);});
const sup='⁰¹²³⁴⁵⁶⁷⁸⁹',fold=s=>[...s].map(c=>sup.indexOf(c)).join('');
function value(q){const m=q.uslovie.match(/^(\d+)([⁰¹²³⁴⁵⁶⁷⁸⁹]+)$/);if(m)return String(BigInt(m[1])**BigInt(fold(m[2])));const n=q.uslovie.match(/^√(\d+)$/);assert.ok(n);assert.equal(BigInt(q.otvet)**2n,BigInt(n[1]));return q.otvet;}
test('Все задания верны и различны; у каждого один верный вариант',()=>{for(const [tip,a] of Object.entries(ZADACHI_KVADRATY)){assert.equal(new Set(a.map(q=>q.uslovie)).size,a.length);for(const q of a){assert.equal(q.otvet,value(q));const v=variants(q);assert.equal(v.filter(t=>t.verno).length,1);assert.equal(new Set(v.map(t=>t.t)).size,v.length);}assert.equal(sampleQuestions(tip,20).length,20);}});
function geometry(pages){for(const p of pages)for(const q of p){if(q.t){assert.ok(q.size>=4.4,JSON.stringify(q));const w=shirina(q.t,q.size,!q.sleva||q.zhirno),x=q.sleva?q.x:q.x-w/2;assert.ok(x>=10&&x+w<=200&&q.y-q.size>=10&&q.y+q.size*.3<=287,JSON.stringify(q));}else{assert.equal(q.m.join(),'0,0,1');let x=0,y=0;for(const [,a,b,c] of q.d.matchAll(/([MLHV])([\d.]+)(?: ([\d.]+))?/g)){if(a==='M'||a==='L'){x=+b;y=+c;}else if(a==='H')x=+b;else y=+b;assert.ok(x>=10&&x<=200&&y>=10&&y<=287,JSON.stringify(q));}}}}
const ts=p=>p.filter(q=>q.t).map(q=>q.t);
test('Квадраты 10–99, цветная и чёрно-белая',()=>{for(const cvet of [true,false]){const p=listyKvadraty({vid:'kvadraty',cvet});geometry(p);for(let a=10;a<=99;a++)assert.ok(ts(p[0]).includes(String(a*a)));}});
test('Квадраты и кубы 1–20, степени 2–10',()=>{const p=listyKvadraty({vid:'kubiki'});geometry(p);for(let a=1;a<=20;a++)assert.ok(ts(p[0]).includes(String(a**3)));const z=listyKvadraty({vid:'stepeni'});geometry(z);for(let a=2;a<=10;a++)for(let n=2;n<=10;n++)assert.ok(ts(z[0]).map(s=>s.replace(/\u00a0/g,'')).includes(String(BigInt(a)**BigInt(n))));});
test('Пустая таблица, ответы и три готовых набора',()=>{const p=listyKvadraty({vid:'pustaya'});geometry(p);assert.equal(p.length,2);assert.equal(ts(p[0]).filter(t=>/^\d{3,}$/.test(t)).length,0);assert.equal(p[1].filter(q=>q.c==='#c2185b').length,90);for(const n of PECHAT_NABORY){const a=listyKvadraty({vid:'uprazhneniya',...n});geometry(a);assert.equal(a.length,2);assert.equal(a[1].filter(q=>q.c==='#c2185b').length,n.tasks.length);for(const q of n.tasks)assert.equal(q.otvet,value(q));}});
test('Выбор своего листа, все темы и количество, без повторов',()=>{for(const tip of ['kvadraty','kubiki','stepeni','korni','smeshannye'])for(const kolichestvo of [6,12,18,24,30])for(const nomer of [1,17,99]){const p=listyKvadraty({vid:'uprazhneniya',tip,kolichestvo,nomer});geometry(p);assert.equal(p[1].filter(q=>q.c==='#c2185b').length,kolichestvo);assert.equal(new Set(Array.from({length:kolichestvo},(_,i)=>zadachaKvadraty({tip,nomer:nomer+i}).uslovie)).size,kolichestvo);}});

