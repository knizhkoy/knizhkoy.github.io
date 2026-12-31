import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../site/js/engine/saper.js';
test('300 полей без угадывания решаются от начала до конца',()=>{
 const types=Object.values(E.LEVELS);let max=0;
 for(let n=0;n<300;n++){const [w,h,k]=types[n%4],seed=n+1,first=n*137%(w*h),b=E.generate(w,h,k,seed,first,0,45,30000)||E.generate(w,h,k,seed,first,1000000,40,30000);assert.ok(b);const r=E.solve(b,30000);assert.ok(r.won);assert.equal(r.open.filter(Boolean).length,w*h-k);max=Math.max(max,b.trial);}
});
test('300 малых полей: сравнение логических выводов с полным перебором',()=>{
 let deductions=0;
 for(let i=1;i<=300;i++){
  const e=E.exercise(i,4,4,4,5),f=e.flags.slice(),o=e.open.slice();const r=E.exact(e.w,e.h,e.k,e.values,o,f);assert.ok(r.ways>0);
  const d=E.deduce(e.w,e.h,e.k,e.values,o,f);assert.ok(!d.conflict);
  for(const j of d.safe){assert.ok(r.safe.includes(j),'небезопасный вывод');deductions++;}
  for(const j of d.hedges){assert.ok(r.hedges.includes(j),'неверная отметка');deductions++;}
  // Если однозначный вывод существует, решатель на 4x4 его находит.
  if(r.safe.length||r.hedges.length)assert.ok(d.safe.length||d.hedges.length);
 }assert.ok(deductions>=300);
});
test('числа: независимый подсчёт по координатам на 300 полях',()=>{
 for(let n=1;n<=300;n++){const [w,h,k]=Object.values(E.LEVELS)[n%4],first=n%(w*h),b=E.makeBoard(w,h,k,n,first);assert.equal(b.values.filter(v=>v===-1).length,k);assert.equal(b.values[first],0);
  const hedges=b.values.flatMap((v,i)=>v===-1?[[i%w,Math.floor(i/w)]]:[]);
  for(let i=0;i<w*h;i++)if(b.values[i]!==-1)assert.equal(b.values[i],hedges.filter(([x,y])=>Math.abs(x-i%w)<=1&&Math.abs(y-Math.floor(i/w))<=1).length);
 }
});
test('номер и первый ход воспроизводятся, первая область пуста',()=>{
 const b=E.makeBoard(9,9,10,123,40);assert.deepEqual(b,E.makeBoard(9,9,10,123,40));assert.notDeepEqual(b,E.makeBoard(9,9,10,124,40));
 assert.ok(E.neighbors(9,9,40).every(i=>b.values[i]>=0));let s=E.start(E.empty(9,9,10,123),b);assert.ok(s.open.filter(Boolean).length>=9);
 const target=b.values.findIndex((v,i)=>v===-1&&!s.open[i]),flagged=E.act(s,target,'flag');assert.ok(flagged.flags[target]);assert.equal(E.act(flagged,target,'open'),null);assert.equal(E.act(s,target,'open').result,'lost');
});
test('двойной ход, победа, блокировка после окончания',()=>{
 const b=E.makeBoard(9,9,10,123,40),s=E.start(E.empty(9,9,10,123,false),b);let t=s;
 const number=t.open.findIndex((v,i)=>v&&b.values[i]>0&&E.neighbors(9,9,i).some(j=>!t.open[j]&&b.values[j]>=0));
 for(const j of E.neighbors(9,9,number))if(b.values[j]===-1)t=E.act(t,j,'flag');
 const c=E.act(t,number,'chord');assert.ok(c);assert.ok(c.result!=='lost');
 t=c;for(let i=0;i<81;i++)if(b.values[i]>=0&&!t.open[i])t=E.act(t,i,'open');assert.equal(t.result,'won');assert.equal(E.act(t,0,'flag'),null);
});
test('сохранение до и после первого хода, порча отвергается',()=>{
 const b=E.generate(9,9,10,9,40,0,45),a={...E.empty(9,9,10,9),elapsed:0};assert.deepEqual(E.restore(E.saveState(a)),{version:1,...a});const s={...E.start(a,b),elapsed:389};assert.deepEqual(E.restore(E.saveState(s)),{version:1,...s});assert.equal(E.restore('xyz'),null);const j=JSON.parse(E.saveState(s));j.open=[];assert.equal(E.restore(JSON.stringify(j)),null);
});
test('40 положений тренажёра, 14 печатных задач: единственность',()=>{
 const e=E.makeExercises(40);assert.equal(e.length,40);assert.equal(new Set(e.map(x=>x.values.join(','))).size,40);for(const a of e)assert.ok(E.exact(a.w,a.h,a.k,a.values,a.open,a.flags).safe.length);
 for(const a of [...E.makeExercises(8,4,4,3,4,true,200),...E.makeExercises(6,8,8,8,8,true)])assert.equal(E.exact(a.w,a.h,a.k,a.values,a.open,a.flags).ways,1);
});
test('первое открытие: точный накопленный результат 200 полей',()=>assert.deepEqual(E.firstStats(9,9,10),[5824,7091,8898]));
test('границы ввода и компактный резерв для большой плотности',()=>{
 for(const a of [[5,6,3],[6,31,4],[6,6,28],[6,6,0],[6,6,1.5]])assert.equal(E.valid(...a),false);
 assert.ok(E.valid(6,6,27));for(const [w,h,k] of [[30,30,800],[6,6,27],[30,6,90]])for(let i=1;i<=10;i++){const b=E.generate(w,h,k,i,(i*17)%(w*h),1000000,40,30000);assert.ok(b);assert.ok(E.solve(b,30000).won);}
});
