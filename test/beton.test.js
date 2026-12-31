import test from 'node:test';
import assert from 'node:assert/strict';
import { chislo,vMetry,izMetrov,obem,itogo,sostav,armatura,opalubka,smeta,MASSA,KLASSY,ZADACHI } from '../site/js/engine/beton.js';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8*Math.max(1,Math.abs(b)),a+' != '+b);
test('500 независимых геометрических разбиений',()=>{
 let seed=20261231;const rand=(n)=>{seed=(seed*1664525+1013904223)>>>0;return (seed%n+1)/10;};
 for(let i=0;i<500;i++){
  const a=4+rand(80),b=4+rand(80),h=rand(15),w=rand(6),nx=i%3,ny=i%2,n=i%9+1,d=1+rand(20),v=d/2;
  const ii=i%8;
  const t=['plita','lenta','krug','kvadrat','stena','lestnica','dorozhka','kolco'][ii];
  let expected, raw;
  if([0,4,6].includes(ii)){raw={a,b,h};expected=Array.from({length:20},()=>a*b*(h/20)).reduce((s,x)=>s+x,0);}
  if(ii===1){raw={a,b,w,h,nx,ny};expected=(2*a*w+2*(b-2*w)*w+nx*(a-2*w)*w+ny*(b-2*w-nx*w)*w)*h;}
  if(ii===2){raw={d,h,n};expected=n*Math.PI*(d/2)**2*h;}
  if(ii===3){raw={a,h,n};expected=Array.from({length:n},()=>a*a*h).reduce((s,x)=>s+x,0);}
  if(ii===5){raw={a,b,h,n};expected=Array.from({length:n},(_,j)=>a*b*h*(j+1)).reduce((s,x)=>s+x,0);}
  if(ii===7){raw={d,v,h};expected=(Math.PI*(d/2)**2-Math.PI*(v/2)**2)*h;}
  near(obem(t,raw).V,expected);
 }
});
test('15 ручных примеров',()=>{
 const rows=[
 ['plita',{a:6,b:8,h:.2},9.6],['lenta',{a:8,b:6,w:.4,h:.8,nx:0,ny:0},8.448],
 ['lenta',{a:8,b:6,w:.4,h:.8,nx:1,ny:0},10.752],
 ['lenta',{a:8,b:6,w:.4,h:.8,nx:1,ny:1},12.288],
 ['krug',{d:2,h:1,n:3},3*Math.PI],['kvadrat',{a:.5,h:2,n:4},2],
 ['stena',{a:4,b:.2,h:3},2.4],['lestnica',{a:1,b:.3,h:.15,n:5},.675],
 ['dorozhka',{a:10,b:1,h:.1},1],['kolco',{d:2,v:1,h:2},1.5*Math.PI],
 ['plita',{a:1,b:1,h:1},1],['lenta',{a:10,b:10,w:1,h:1,nx:0,ny:0},36],
 ['kvadrat',{a:1,h:2,n:3},6],['lestnica',{a:2,b:1,h:1,n:4},20],['kolco',{d:4,v:2,h:1},3*Math.PI]];
 for(const [t,r,e] of rows)near(obem(t,r).V,e);
});
test('единицы, дроби, ввод',()=>{for(const ed of ['м','см','мм'])for(const v of [0.1,1,3.14159,1000])near(izMetrov(vMetry(v,ed),ed),v);
 near(vMetry('1/2','м'),.5);near(vMetry('25,5','см'),.255);for(const v of ['',0,-1,'5/0','1e9','NaN','10000000000'])assert.throws(()=>vMetry(v,'м'));});
test('лента и запас',()=>{const p=obem('lenta',{a:8,b:6,w:.4,h:.8,nx:1,ny:0});near(p.S,53.12);const q=itogo([p,obem('plita',{a:1,b:1,h:1})],5,7,80);near(q.zakaz,12.3396);assert.equal(q.miksery,2);assert.equal(q.tachki,155);assert.throws(()=>obem('lenta',{a:2,b:2,w:1,h:1,nx:0,ny:0}));});
test('цемент, баланс масс и мешки',()=>{for(const k of KLASSY)for(const c of ['400','500']){const s=sostav(3,k[0],c,40,10,80);near(Object.values(s.mass).reduce((x,y)=>x+y,0),7200);near(s.mass.cement/3,k[2]*(c==='500'?.88:1));assert.equal(s.bags,Math.ceil(s.mass.cement/40));near(s.zames.pesok*1500/1000*10,s.cube.pesok*.08);} });
test('ГОСТ, масса сечений независимо',()=>{for(const [d,m] of Object.entries(MASSA))assert.ok(Math.abs(m-Math.PI*(+d/1000)**2/4*7850)<.001);});
test('арматура – расчёт закупки',()=>{let a=armatura('lenta',{a:10,b:.3,h:.6,n:1,step:.5,rows:4,stock:6,lap:.4,d:12,d2:8,hook:.2,wire:.25,wireD:1.2});
 near(a.x.metres,41.6);assert.equal(a.x.pieces,8);near(a.y.metres,42);assert.equal(a.y.pieces,7);assert.equal(a.ties,84);near(a.wireM,21);
 a=armatura('plita',{a:4,b:6,n:1,step:2,rows:2,stock:6,lap:.4,d:12,d2:12,wire:.3,wireD:1.2});near(a.metres,68);assert.equal(a.pieces,14);assert.equal(a.ties,24);});
test('опалубка, сумма',()=>{const p=opalubka({area:50,len:6,width:.15,thick:.025,reserve:10});assert.equal(p.boards,62);near(p.cube,1.395);near(smeta([['доска',62,350],['бетон',10,5500]]).total,76700);});
test('72 задачи – разные вопросы и повторный пересчёт',()=>{assert.equal(new Set(ZADACHI.map(q=>q.q)).size,72);for(const q of ZADACHI){let r=q.raw,v;if(q.type==='lenta'){v=(2*r.a*r.w+2*(r.b-2*r.w)*r.w+(r.a-2*r.w)*r.w)*r.h;}else if(q.type==='kvadrat'){v=r.a**2*r.h*r.n;}else if(q.type==='lestnica'){v=Array.from({length:r.n},(_,i)=>r.a*r.b*r.h*(i+1)).reduce((s,x)=>s+x,0);}else v=r.a*r.b*r.h;near(q.V,v);}});
test('примеры страницы и исходные числа',()=>{
 const p=itogo([obem('plita',{a:6,b:8,h:.2})]);near(p.zakaz,10.08);
 near(itogo([obem('plita',{a:6,b:8,h:.25})]).zakaz,12.6);
 const l=itogo([obem('lenta',{a:8,b:6,w:.4,h:.8,nx:1,ny:0})]);near(l.zakaz,11.2896);
 const c=sostav(l.zakaz,'20','400',50,10,80);near(c.mass.cement,3612.672);assert.equal(c.bags,73);
});
