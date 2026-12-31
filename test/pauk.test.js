import test from 'node:test';
import assert from 'node:assert/strict';
import {startGame,rng,rank,suit,canMove,isRun,move,deal,canDeal,possibleMoves,validState,cardCount,replay,applyAction,newSession,commit,undoSession,writeSession,readSession,searchKey,score,hint,EMPTY_STATS} from '../site/js/engine/pauk.js';
import {SOLVED,decodeSolution,solutionHint} from '../site/js/engine/pauk-slova.js';
test('старт 104 карты, 54 на столе и 50 в запасе, уровни и номера',()=>{
 for(const level of [1,2,4]){const p=startGame(12345,level);assert.ok(validState(p));assert.equal(cardCount(p),104);assert.deepEqual(p.columns.map(c=>c.cards.length),[6,6,6,6,5,5,5,5,5,5]);assert.deepEqual(p.columns.map(c=>c.hidden),[5,5,5,5,4,4,4,4,4,4]);assert.equal(p.stock.length,50);assert.deepEqual(startGame(12345,level),p);assert.notDeepEqual(startGame(12346,level),p);const ids=[...p.stock,...p.columns.flatMap(c=>c.cards)];for(let i=0;i<level;i++)assert.equal(ids.filter(id=>suit(id,level)===i).length,104/level);for(let r=1;r<=13;r++)assert.equal(ids.filter(id=>rank(id)===r).length,8);}
 assert.throws(()=>startGame(0,1));assert.throws(()=>startGame(1,3));
});
test('обычные ходы, масти, открытие карт и пустые столбцы',()=>{
 const s=startGame(1,4);const cols=Array.from({length:10},()=>({cards:[],hidden:0}));cols[0]={cards:[24,5,4],hidden:1};cols[1]={cards:[6],hidden:0};cols[2]={cards:[19],hidden:0};
 const p={...s,columns:cols};assert.ok(isRun(p,0,1));assert.ok(!isRun(p,0,0));assert.ok(canMove(p,0,1,1));assert.ok(canMove(p,0,1,2));assert.ok(canMove(p,0,1,3));assert.equal(move(p,0,0,1),null);
 const n=move(p,0,1,1);assert.equal(n.columns[0].hidden,0);assert.deepEqual(n.columns[0].cards,[24]);assert.deepEqual(n.columns[1].cards,[6,5,4]);assert.deepEqual(p.columns[0].cards,[24,5,4]);assert.equal(deal(p),null);
 cols[0]={cards:[18,4],hidden:0};assert.ok(!isRun(p,0,0));assert.equal(move(p,0,0,1),null);
});
test('полный ряд снимается автоматически и открывает карту',()=>{
 const p=startGame(1,1),cols=Array.from({length:10},()=>({cards:[],hidden:0}));cols[0]={cards:[0],hidden:0};cols[1]={cards:[26,12,11,10,9,8,7,6,5,4,3,2,1],hidden:1};
 const n=move({...p,columns:cols},0,0,1);assert.equal(n.completed.length,1);assert.deepEqual(n.completed[0].map(rank),[13,12,11,10,9,8,7,6,5,4,3,2,1]);assert.deepEqual(n.columns[1],{cards:[26],hidden:0});
});
test('ровно 500 проверенных решателем раскладов; все сертификаты ведут к победе',()=>{
 assert.equal(SOLVED.length,500);assert.equal(new Set(SOLVED.map(x=>x[0])).size,500);
 for(const [seed,encoded] of SOLVED){const a=decodeSolution(encoded);const s=replay(seed,1,a);assert.ok(s,seed);assert.equal(s.completed.length,8,seed);assert.equal(s.stock.length,0);assert.ok(s.columns.every(c=>c.cards.length===0));assert.equal(s.moves,a.length);assert.deepEqual(solutionHint(seed,1,[]),a[0]);}
});
test('2000 случайных партий: сохранение карт, запреты и точная отмена',()=>{
 const random=rng(907432);let total=0;
 for(let game=1;game<=2000;game++){
  const l=[1,2,4][game%3],seed=random(4294967294)+1;
  let s=newSession(seed,l);const before=[];
  for(let j=0;j<60;j++){
   const p=s.state,m=possibleMoves(p);if(canDeal(p))m.push(['d']);if(!m.length)break;
   assert.equal(applyAction(p,[0,0,0]),null);assert.equal(applyAction(p,[-1,0,2]),null);
   if(!canDeal(p))assert.equal(applyAction(p,['d']),null);
   const a=m[random(m.length)];before.push(p);const next=commit(s,a);assert.ok(next);assert.ok(validState(next.state));assert.equal(cardCount(next.state),104);assert.ok(next.state.completed.length<=8);
   // Сохранённый журнал должен воспроизводить каждое состояние.
   s=next;total++;
  }
  const restored=readSession(writeSession(s));assert.deepEqual(restored,s);if(before.length){let n=undoSession(restored);assert.deepEqual(n.state,before.at(-1));const nn=commit(n,s.actions.at(-1));assert.deepEqual(nn.state,s.state);}
 }
 assert.ok(total>50000);
});
test('сохранение, возобновление после перезагрузки, статистика и отказ от испорченных данных',()=>{
 const [seed,encoded]=SOLVED[0],a=decodeSolution(encoded);let s=newSession(seed,1);s.elapsed=27000;s.prefs.four=true;
 for(const m of a.slice(0,30))s=commit(s,m);assert.deepEqual(readSession(writeSession(s)),s);const old=JSON.parse(writeSession(s));old.actions.push([0,-1,1]);assert.equal(readSession(JSON.stringify(old)),null);assert.equal(readSession('{'),null);assert.equal(readSession('null'),null);
 for(const m of a.slice(30))s=commit(s,m);assert.equal(s.stats[1].started,1);assert.equal(s.stats[1].won,1);assert.ok(s.wonReported);const n=undoSession(s),r=commit(n,a.at(-1));assert.equal(r.stats[1].won,1);assert.equal(r.state.completed.length,8);
 const b=newSession(123,2,r.stats,r.prefs);assert.equal(b.stats[1].won,1);assert.equal(b.stats[2].started,1);assert.equal(b.elapsed,0);
});
test('подсказка законна и не меняет состояние',()=>{
 for(const level of [1,2,4]){const s=startGame(12,level),key=JSON.stringify(s),a=hint(s);if(a)assert.ok(applyAction(s,a));assert.equal(JSON.stringify(s),key);}
});
