import test from 'node:test';
import assert from 'node:assert/strict';
import {pomoshch,BANK,UPR,ZAPYATYE,proverit,nomera,bezZap,voprosy,shag,PRAVILA} from '../site/js/engine/obos.js';
test('оборот до и после существительного',()=>{
 assert.equal(pomoshch().da,true);assert.equal(pomoshch({mesto:'do'}).da,false);
});
test('при личном местоимении в любой позиции',()=>{
 for(const mesto of ['do','posle'])for(const vid of ['raspr','odno','dva'])assert.equal(pomoshch({slovo:'mestoim',mesto,vid}).da,true);
});
test('причина, отрыв и два одиночных',()=>{
 assert.equal(pomoshch({mesto:'do',uslovie:'prichina'}).da,true);
 assert.equal(pomoshch({mesto:'do',uslovie:'otdeleno'}).da,true);
 assert.equal(pomoshch({vid:'dva',uslovie:'pered'}).da,true);
});
test('тесная связь и неопределённость одиночного',()=>{
 assert.equal(pomoshch({vid:'odno',uslovie:'tesno'}).da,false);
 assert.equal(pomoshch({vid:'dva'}).da,null);assert.equal(pomoshch({vid:'odno',uslovie:'utochnenie'}).da,true);
 assert.equal(pomoshch({mesto:'xxx'}).ok,false);
});
test('100 разных предложений, определения соответствуют указанному типу',()=>{
 assert.equal(BANK.length,100);assert.equal(new Set(BANK.map(r=>r.text)).size,100);
 for(const r of BANK){
  assert.ok(PRAVILA[r.tip]);assert.ok(r.start>=0&&r.end<=r.slov.length);
  const should=['after','pronoun','two','cause','apart','unagreed'].includes(r.tip);
  const borders=[r.start,r.end].filter(x=>x>0&&x<r.slov.length);
  assert.deepEqual(r.zap,should?borders:[],r.text);assert.equal(r.obos,should);
 }
});
test('запятые в начале, середине, конце и без запятых',()=>{
 assert.deepEqual(BANK[0].zap,[1,4]);assert.deepEqual(BANK[1].zap,[]);
 assert.deepEqual(BANK[4].zap,[3]);assert.deepEqual(BANK[11].zap,[4]);
 for(const r of BANK)assert.equal(proverit(r,r.zap).verno,true);
});
test('12 заданий с кликом, ошибки и пропуски',()=>{
 assert.equal(ZAPYATYE.length,12);assert.equal(new Set(ZAPYATYE.map(r=>r.text)).size,12);
 assert.ok(ZAPYATYE.some(r=>!r.obos));assert.ok(ZAPYATYE.some(r=>r.obos));
 const r=ZAPYATYE[0];assert.deepEqual(proverit(r,[1,2]).propuski,[4]);assert.deepEqual(proverit(r,[1,2]).lishnie,[2]);
});
test('номера экзамена: соответствуют позициям запятых',()=>{
 for(const r of BANK){const z=nomera(r);assert.ok(z.gaps.length<=4);assert.deepEqual(z.n.map(n=>z.gaps[n-1]),r.zap);
 assert.ok(r.zap.every(n=>n>0&&n<r.slov.length));assert.ok(!bezZap(r).includes(','));}
});
test('у каждого из 100 вопросов один верный вариант',()=>{
 const types=new Set();
 for(const q of UPR){const s=shag({q,k:0});types.add(q.vid);assert.equal(s.v.filter(v=>v.verno).length,1,q.r.text);assert.equal(new Set(s.v.map(v=>v.t)).size,s.v.length);}
 assert.equal(types.size,5);
});
test('выбор вопросов и вариантов без повторов',()=>{
 const a=voprosy(100,()=>0),b=voprosy(100,()=>.999999);
 assert.equal(new Set(a.map(q=>q.id)).size,100);assert.notDeepEqual(a.map(q=>q.id),b.map(q=>q.id));
 assert.equal(shag({q:a[0],k:1}),null);
});
test('страница импортируется в Node',async()=>assert.equal(typeof(await import('../site/js/obos-stranica.js')).zapusk,'function'));
