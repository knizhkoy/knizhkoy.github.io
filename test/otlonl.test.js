import test from 'node:test';
import assert from 'node:assert/strict';
import { SCENES, LEVELS, WIDTH, HEIGHT, create, rng, validNumber, hit, play, blank, restore, tip, daily, parts, svg, sheetParts } from '../site/js/engine/otlonl.js';
import { RISUNKI } from '../site/js/engine/otlonl-risunki.js';
test('14 картинок, 28 предметов на каждой и только существующие контуры',()=>{
 assert.equal(SCENES.length,14);assert.equal(new Set(SCENES.map(s=>s.id)).size,14);assert.ok(Object.keys(RISUNKI).length>=100);
 for(const s of SCENES){assert.equal(s.rows.length,4);assert.ok(s.rows.every(r=>r.length===7));for(const k of s.rows.flat())assert.equal(typeof RISUNKI[k],'function')}
});
test('300 раскладок: ровно заданное число изменений, отдельные зоны, нет лишних',()=>{
 for(let i=0;i<300;i++){
  const s=SCENES[i%14],level=LEVELS[i%3],n=(Math.imul(i+71,193039153)>>>0)||1,g=create(s.id,level,n);
  assert.equal(g.a.length,28);assert.equal(g.b.length,28);assert.equal(g.diffs.length,level);
  const changed=g.a.map((o,k)=>JSON.stringify(o)!==JSON.stringify(g.b[k])?k:null).filter(k=>k!==null).sort((x,y)=>x-y);
  assert.deepEqual(changed,g.diffs.map(d=>d.id).sort((x,y)=>x-y));
  assert.ok(g.b.filter(o=>!o.gone).reduce((a,b)=>a+b.count,0)>=25);
  assert.ok(g.b.filter(o=>!o.gone).reduce((a,b)=>a+b.count,0)<=40);
  for(const d of g.diffs){assert.equal(hit(g,d.x,d.y),d.id);assert.equal(g.a[d.id].x,g.b[d.id].x);assert.equal(g.a[d.id].y,g.b[d.id].y);
   assert.ok(d.x-d.r>=0&&d.x+d.r<=WIDTH&&d.y-d.r>=0&&d.y+d.r<=HEIGHT);
   for(const v of g.diffs.filter(v=>v.id!==d.id))assert.ok(Math.hypot(d.x-v.x,d.y-v.y)>d.r+v.r);
  }
  const a=svg(g),b=svg(g,1);assert.notEqual(a,b);assert.ok(!/NaN|undefined|\[object/.test(a+b));
 }
});
test('номер партии, сцена и уровень задают раскладку целиком',()=>{
 for(const s of SCENES)for(const l of LEVELS){const a=create(s.id,l,42),b=create(s.id,l,42),c=create(s.id,l,43);assert.deepEqual(a,b);assert.notEqual(svg(a),svg(c))}
 const a=rng(32),b=rng(32);for(let i=0;i<100;i++)assert.equal(a(),b());
});
test('неправильное зерно и параметры отклоняются',()=>{
 for(const n of [0,-1,1.2,Infinity,NaN,4294967296,'5',null]){assert.equal(validNumber(n),false);assert.throws(()=>create('kuhnya',5,n))}
 assert.ok(validNumber(4294967295));assert.throws(()=>create('unknown',5,1));assert.throws(()=>create('more',6,1));
});
test('нажатия по центру в каждой картинке, промах, повтор и победа',()=>{
 for(const s of SCENES){const g=create(s.id,10,102),d=g.diffs[0];let state=blank();
 for(const side of [0,1]){state=play(g,state,g[side?'b':'a'][d.id].x,g[side?'b':'a'][d.id].y);assert.equal(state.found.length,1)}
 assert.equal(state.result,'repeat');assert.equal(state.misses,0);
 state=play(g,state,-1,5);assert.equal(state.misses,1);
 for(const dd of g.diffs.slice(1))state=play(g,state,dd.x,dd.y);
 assert.equal(state.found.length,10);assert.equal(state.result,'win');
 }
});
test('подсказка обводит только ещё не найденное отличие',()=>{
 const g=create('more',5,31);let s=blank();
 for(let i=0;i<5;i++){s=tip(g,s);assert.equal(s.found.length,i+1);assert.equal(s.hints,i+1)}
 assert.equal(s.result,'win');assert.deepEqual(tip(g,s),s);
 const a=parts(g,0,s.found),b=parts(g,1,s.found);assert.equal(a.length-parts(g,0).length,10);assert.equal(b.length-parts(g,1).length,10);
});
test('сохранение восстанавливает только допустимые данные',()=>{
 const g=create('les',7,45);const id=g.diffs[0].id;const a=restore(g,{found:[id,id,99],misses:4,hints:9,result:'win'});assert.deepEqual(a,{found:[id],misses:4,hints:1,result:''});
 assert.deepEqual(restore(g,{found:'нет',misses:-9,hints:NaN}),blank());
});
test('картинка дня воспроизводится и имеет семь отличий',()=>{
 const a=daily('2026-12-31'),b=daily('2026-12-31'),c=daily('2027-01-01');assert.deepEqual(a,b);assert.notDeepEqual(a,c);assert.equal(a.level,7);assert.equal(create(a.scene,a.level,a.number).diffs.length,7);assert.equal(daily('не дата'),null);
});
test('печатный лист и отдельный ответ: те же линии и правильные кружки',()=>{
 for(const s of SCENES){const g=create(s.id,7,123),q=sheetParts(g),a=sheetParts(g,true);assert.equal(a.length-q.length,28);assert.equal(q.filter(p=>p.t).length,3);assert.equal(a.filter(p=>p.t).length,3);assert.ok(!JSON.stringify(q).includes('undefined'));assert.ok(q.filter(p=>p.d).every(p=>p.m[0]===14&&[31,151].includes(p.m[1])&&p.m[2]===.26))}
});
