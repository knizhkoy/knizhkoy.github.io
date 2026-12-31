import test from 'node:test';
import assert from 'node:assert/strict';
import {reshit,obratno,zapis,diagram,svgGeom} from '../site/js/engine/vpokr.js';
import {ZADANIYA,TROIKI,CHE,vzyat,REZHIMY} from '../site/js/engine/vpokr-slova.js';
const near=(a,b,e=1e-7)=>assert.ok(Math.abs(a-b)<e*Math.max(1,Math.abs(b)),`${a} != ${b}`);
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const area=P=>Math.abs(P.reduce((s,q,i)=>{const v=P[(i+1)%P.length];return s+q[0]*v[1]-q[1]*v[0];},0))/2;
const distLine=(p,a,b)=>Math.abs((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]))/dist(a,b);
const validGeom=g=>{
 assert.ok(g.P.every(q=>q.every(Number.isFinite)));
 if(g.I)g.P.forEach((p,i)=>near(distLine(g.I,p,g.P[(i+1)%g.P.length]),g.r));
 if(g.O)g.P.forEach(p=>near(dist(g.O,p),g.R));
 assert.ok(!/NaN|Infinity|undefined/.test(svgGeom(g)));
 const q=diagram(g,12,20,186,150,3);
 for(const p of q.P)assert.ok(p[0]>=14.99&&p[0]<=195.01&&p[1]>=22.99&&p[1]<=167.01);
 for(const [p,r] of [[q.I,q.r],[q.O,q.R]])if(p)assert.ok(p[0]-r>=14.99&&p[0]+r<=195.01&&p[1]-r>=22.99&&p[1]+r<=167.01);
};
test('Треугольники: радиусы по формуле прямоугольного, координаты и стороны',()=>{
 for(const [a,b,c] of TROIKI){const q=reshit('treug',[a,b,c]);assert.ok(q.ok);near(q.r.v,(a+b-c)/2);near(q.R.v,c/2);near(area(q.geom.P),a*b/2);const ns=[a,b,c];q.geom.P.forEach((_,i)=>near(dist(q.geom.P[(i+1)%3],q.geom.P[(i+2)%3]),ns[i]));validGeom(q.geom);}
});
test('Неравносторонний треугольник, независимая площадь через высоту',()=>{
 const q=reshit('treug',[5,5,6]);near(area(q.geom.P),12);near(q.r.v,1.5);near(q.R.v,25/8);assert.equal(zapis(q.R),'3,125 (≈ 3,13)');validGeom(q.geom);
});
test('Прямоугольный: катеты, рациональный и иррациональный радиусы',()=>{
 let q=reshit('pryam',[6,8]);near(q.r.v,2);near(q.R.v,5);validGeom(q.geom);
 q=reshit('pryam',[1,1]);near(q.r.v,1-Math.sqrt(2)/2);near(q.R.v,Math.sqrt(2)/2);assert.equal(q.r.exact,'(2 − √2)/2');validGeom(q.geom);
});
test('Квадрат, равносторонний, шестиугольник',()=>{
 const cases=[['ravn',[6],Math.sqrt(3),2*Math.sqrt(3)],['kvadrat',[8],4,4*Math.sqrt(2)],['pravilnyy',[6,6],3*Math.sqrt(3),6]];
 for(const [f,a,r,R] of cases){const q=reshit(f,a);near(q.r.v,r);near(q.R.v,R);validGeom(q.geom);q.geom.P.forEach((p,i)=>near(dist(p,q.geom.P[(i+1)%q.geom.P.length]),a[a.length-1]));}
 assert.equal(reshit('ravn',[6]).R.exact,'2√3');
});
test('Правильный многоугольник: центральный угол и длины сторон',()=>{
 for(const n of [5,7,8,11,60]){const q=reshit('pravilnyy',[n,7]);assert.ok(q.ok);near(q.R.v*q.R.v-q.r.v*q.r.v,49/4);validGeom(q.geom);assert.equal(q.geom.P.length,n);}
});
test('Прямоугольник: диагональ и отсутствие вписанной окружности',()=>{
 const q=reshit('pryamougolnik',[6,8]);near(q.R.v,5);assert.equal(q.r,null);validGeom(q.geom);
 assert.equal(reshit('pryamougolnik',[4,4]).r.v,2);
});
test('Обратные задачи',()=>{
 for(const f of ['kvadrat','ravn'])for(const k of ['r','R']){const q=obratno(f,k,'3/2');assert.ok(q.ok);near(k==='r'?q.geom.r:q.geom.R,1.5);near(dist(q.geom.P[0],q.geom.P[1]),q.a.v);validGeom(q.geom);}
 assert.equal(obratno('ravn','R',3).a.exact,'3√3');
});
test('Четырёхугольники: геометрия, стороны, площадь, касание',()=>{
 for(const [a,b,c,d,S] of [...CHE,[5,5,5,5,25],[3,4,3,4,10],[6,8,6,8,48]]){
 const q=reshit('chetyre',[a,b,c,d,S]);assert.ok(q.ok,[a,b,c,d,S].join());near(area(q.geom.P),S);q.geom.P.forEach((v,i)=>near(dist(v,q.geom.P[(i+1)%4]),[a,b,c,d][i]));assert.equal(!!q.r,a+c===b+d);validGeom(q.geom);}
 const q=reshit('chetyre',[5,5,5,5,20]);near(q.r.v,2);assert.equal(q.R,null);
 const cyclic=reshit('chetyre',[3,4,3,4,12]);near(cyclic.R.v,2.5);assert.equal(cyclic.r,null);
});
test('Недопустимая фигура, площадь и ввод',()=>{
 for(const [f,a] of [['treug',[1,2,3]],['treug',[0,2,3]],['treug',[-1,2,3]],['treug',['',2,3]],['treug',['1/0',2,3]],['pryam',['abc',2]],['pravilnyy',[2,5]],['pravilnyy',[4.5,5]],['chetyre',[1,1,1,4,2]],['chetyre',[5,5,5,5,26]],['chetyre',[2,3,4,3,6]],['kvadrat',['1000000000000']]])assert.equal(reshit(f,a).ok,false,f+' '+a);
 const q=reshit('kvadrat',['1/2']);near(q.r.v,.25);validGeom(q.geom);
 const r=reshit('pryam',['0,6','0,8']);near(r.R.v,.5);validGeom(r.geom);
 assert.ok(reshit('kvadrat',['1000000000']).ok);
});
test('Тренажёр: уникальные вопросы, варианты и геометрические значения',()=>{
 assert.ok(ZADANIYA.length>=60);assert.equal(new Set(ZADANIYA.map(q=>q.question)).size,ZADANIYA.length);
 for(const q of ZADANIYA){
 assert.equal(q.options.filter(x=>x===q.right).length,1);assert.equal(new Set(q.options).size,q.options.length);validGeom(q.geom);
 if(q.mode==='r')near(Number(q.right.replace(',','.')),q.geom.r);
 if(q.mode==='R')near(Number(q.right.replace(',','.')),q.geom.R);
 if(q.question.startsWith('Угол вписанного')){const a=Number(q.question.match(/\d+/)[0]),P=q.geom.P,u=P[1].map((v,i)=>v-P[0][i]),v=P[3].map((v,i)=>v-P[0][i]);near(Math.acos((u[0]*v[0]+u[1]*v[1])/(Math.hypot(...u)*Math.hypot(...v)))*180/Math.PI,a);near(Number(q.right),180-a);}
 }
 for(const [k] of REZHIMY){const q=vzyat(k,10,()=>.37);assert.equal(q.length,10);assert.equal(new Set(q.map(x=>x.id)).size,10);q.forEach(x=>assert.equal(x.v.filter(y=>y.verno).length,1));}
});
