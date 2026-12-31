import test from 'node:test';
import assert from 'node:assert/strict';
import {TELA,sechenie,tochka,sub,dot,cross,len,dist,area} from '../site/js/engine/sech.js';
import {ZADACHI,R} from '../site/js/engine/sech-zadachi.js';
import {risunok,touches,svgSech} from '../site/js/engine/sech-risunok.js';
import {UPR,PLOSHCHADI,shag,voprosy} from '../site/js/engine/sech-trenazher.js';
const close=(a,b,e=1e-7)=>Math.abs(a-b)<e;
const check=(r)=>{
 assert.ok(r.ok);assert.ok(r.ps.length>=3&&r.ps.length<=r.body.grani.length);
 // Независимая плоскость из исходных точек: ненормированный вектор.
 const n=cross(sub(r.pts[1],r.pts[0]),sub(r.pts[2],r.pts[0])),h=dot(n,r.pts[0]);
 const checkPoint=p=>{
  assert.ok(Math.abs(dot(n,p)-h)<1e-7*Math.max(1,len(n)));
  for(const f of r.body.grani)assert.ok(dot(f.normal,p)-f.h<1e-7);
  assert.ok(r.body.grani.some(f=>close(dot(f.normal,p),f.h)));
 };
 for(const p of r.ps){
  checkPoint(p);
  assert.ok(r.body.edges.some(e=>{const a=r.body.v[e.ix[0]],b=r.body.v[e.ix[1]],u=sub(b,a),v=sub(p,a),t=dot(u,v)/dot(u,u);return t>=-1e-7&&t<=1+1e-7&&len(cross(u,v))<1e-7;}));
 }
 for(const [i,s] of r.sides.entries()){
  assert.equal(s.faces.length>0,true);const p=s.a.map((v,j)=>(v+s.b[j])/2);checkPoint(p);
  assert.ok(r.body.grani.some(f=>close(dot(f.normal,s.a),f.h)&&close(dot(f.normal,s.b),f.h)));
  assert.deepEqual(s.a,r.ps[i]);assert.deepEqual(s.b,r.ps[(i+1)%r.ps.length]);
 }
 for(const st of r.steps){assert.ok(dist(st.a,st.b)>0);assert.ok(close(dot(n,st.a),h));assert.ok(close(dot(n,st.b),h));assert.ok(st.text.length>0);}
 assert.ok(r.area>0&&Number.isFinite(r.area));
};
test('модели и рёбра',()=>{assert.deepEqual(Object.values(TELA).map(b=>[b.v.length,b.edges.length,b.grani.length]),[[8,12,6],[8,12,6],[4,6,4],[5,8,5]]);assert.deepEqual(tochka('kub','A-A1',.25),[0,0,.25]);assert.deepEqual(tochka('kub','A1-A',.75),[0,0,.25]);});
test('20 готовых задач, независимо рассчитанный тип',()=>{assert.equal(ZADACHI.length,20);for(let i=0;i<R.length;i++){assert.equal(R[i].klass,ZADACHI[i].otvet);check(R[i]);assert.ok(!R[i].steps.some(s=>s.text.includes('Доли рассчитаны')),String(i));}});
test('точные вершины пятиугольника куба',()=>{
 const expected=[[0,1/6,1],[0,0,1/3],[1/4,0,0],[1,1/4,0],[1,1/2,1]];
 assert.equal(R[3].ps.length,5);for(const p of expected)assert.ok(R[3].ps.some(q=>dist(p,q)<1e-7));
});
test('точные вершины шестиугольника куба',()=>{
 const expected=[[1/2,1,1],[0,5/6,1],[0,0,1/11],[1/4,0,0],[1,1/4,0],[1,1,9/11]];
 assert.equal(R[4].ps.length,6);for(const p of expected)assert.ok(R[4].ps.some(q=>dist(p,q)<1e-7));
});
test('правильный шестиугольник через середины',()=>{
 const r=R[5];assert.ok(r.ps.every(p=>close(p[0]-p[1]+p[2],.5)));
 for(const s of r.sides)assert.ok(close(dist(s.a,s.b),Math.SQRT2/2));
 assert.ok(close(r.area,3*Math.sqrt(3)/4));
});
test('горизонтальные сечения и сечение самой гранью',()=>{
 assert.ok(close(R[0].area,1));assert.ok(close(R[6].area,1.4));assert.ok(close(R[14].area,.25));
 const r=sechenie('kub',[{edge:'A-B',t:0},{edge:'B-C',t:0},{edge:'C-D',t:0}]);check(r);assert.ok(close(r.area,1));assert.ok(r.steps.every(s=>s.text.includes('совпадает с гранью')));
});
test('совпадающие и коллинеарные точки не задают единственную плоскость',()=>{
 for(const ts of [[0,.5,1],[.5,.5,.5]]){const r=sechenie('kub',ts.map(t=>({edge:'A-B',t})));assert.equal(r.ok,false);assert.match(r.soobshchenie,/единственную плоскость/);}
 assert.equal(sechenie('kub',[{edge:'A-B',t:-1}]).ok,false);
});
test('800 случайных троек, все вершины на рёбрах и плоскости, стороны в гранях',()=>{
 let seed=38241;const random=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;let good=0,bad=0;
 for(const b of Object.values(TELA))for(let i=0;i<200;i++){
  const choices=Array.from({length:3},()=>({edge:b.edges[Math.floor(random()*b.edges.length)].id,t:Math.floor(random()*101)/100}));
  const r=sechenie(b,choices);if(!r.ok){bad++;continue;}check(r);good++;
 }
 assert.ok(good>=700);assert.equal(good+bad,800);
});
test('подписи не пересекают линии на 20 задачах, трёх поворотах, заготовках и решениях',()=>{
 for(const r of R)for(const angle of [-18,0,18])for(const o of [{reshenie:false,aux:false,box:[12,40,186,104],size:4.6},{reshenie:true,aux:false,box:[12,40,186,104],size:4.6},{aux:true,size:7},{aux:false,error:true,size:6.3}]){
  const d=risunok(r,{...o,angle});assert.deepEqual(d.unplaced,[],r.klass+' '+angle);
  for(const q of d.rects)assert.ok(!d.lines.some(l=>touches(l.a,l.b,q)));
  for(let i=0;i<d.rects.length;i++)for(let j=i+1;j<d.rects.length;j++){const a=d.rects[i],b=d.rects[j];assert.ok(Math.min(a.r,b.r)<=Math.max(a.l,b.l)||Math.min(a.b,b.b)<=Math.max(a.t,b.t));}
 }
});
test('70 вопросов с одним ответом, точные площади',()=>{
 assert.ok(UPR.length>=50);for(const q of UPR){const s=shag({q,k:0});assert.equal(s.v.filter(v=>v.verno).length,1);assert.equal(new Set(s.v.map(v=>v.t)).size,s.v.length);assert.doesNotMatch(s.pole,/NaN|undefined/);}
 const a=[49,25*Math.SQRT2,18*Math.sqrt(3),8*Math.sqrt(3),81*Math.SQRT2,35,60,100,9*Math.sqrt(3),12,4*Math.SQRT2,30*Math.SQRT2,36,36,144];
 // Независимый пересчёт геометрических формул по параметрам всех задач.
 const b=[7*7,5*Math.hypot(5,5),Math.hypot(6,6)**2*Math.sqrt(3)/4,Math.hypot(4,4)**2*Math.sqrt(3)/4,9*Math.hypot(9,9),Math.hypot(3,4)*7,12*5,Math.hypot(6,8)*10,6*6*Math.sqrt(3)/4,48*(1/2)**2,4*Math.sqrt((2*Math.sqrt(3))**2-2**2)/2,Math.hypot(10,10)*6/2,8*9/2,6*6,(16*6/8)**2];
 assert.deepEqual(PLOSHCHADI.map(q=>q[1]),['49 см²','25√2 см²','18√3 см²','8√3 см²','81√2 см²','35 см²','60 см²','100 см²','9√3 см²','12 см²','4√2 см²','30√2 см²','36 см²','36 см²','144 см²']);assert.equal(PLOSHCHADI.length,a.length);for(let i=0;i<a.length;i++)assert.ok(close(a[i],b[i]));
 const q=voprosy(UPR.length,()=>0);assert.equal(new Set(q.map(v=>v.id)).size,UPR.length);
});
test('импорт интерфейса без DOM; SVG корректен',async()=>{assert.equal(typeof(await import('../site/js/sech-stranica.js')).zapusk,'function');assert.match(svgSech(R[0]),/<svg/);assert.doesNotMatch(svgSech(R[0]),/NaN|undefined/);});
