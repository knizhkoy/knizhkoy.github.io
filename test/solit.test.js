import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as S from '../site/js/engine/solit.js';
import {VERIFIED,FIRST100} from '../site/js/engine/solit-slova.js';
import {boardMarkup,positions} from '../site/js/engine/solit-vid.js';
for(const t of S.TYPES){
 test(t+' 300 подтверждённых решений',()=>{
  const cert=JSON.parse(readFileSync(new URL('./solit-solutions-'+t+'.json',import.meta.url),'utf8'));
  assert.equal(cert.length,300);assert.deepEqual(cert.map(x=>x[0]),VERIFIED[t]);assert.equal(new Set(VERIFIED[t]).size,300);assert.equal(VERIFIED[t].filter(n=>n<=100).length,FIRST100[t]);
  for(const [seed,actions] of cert){let s=S.start(t,seed);for(const a of actions){const n=S.apply(s,a);assert.ok(n,'Нелегальный ход '+t+' '+seed);assert.ok(S.validState(n));s=n;}assert.ok(S.won(s),t+' '+seed);}
 });
 test(t+' 400 случайных партий',()=>{
  let r=S.rng(17464);const invalid=t==='free'?['c',0,0,'c',0]:[999];
  for(let i=0;i<400;i++){const seed=r(4294967294)+1;let s=S.start(t,seed);assert.deepEqual(s,S.start(t,seed));assert.ok(S.validState(s));for(let j=0;j<60;j++){assert.equal(S.apply(s,invalid),null);const m=S.moves(s);if(!m.length)break;const a=m[r(m.length)],n=S.apply(s,a);assert.ok(n);assert.ok(S.validState(n));assert.equal(n.moves,s.moves+1);s=n;}}
 });
}
test('сохранение четырёх партий, отмена и неверные данные',()=>{
 const games=Object.fromEntries(S.TYPES.map(t=>[t,S.createAttempt(t,VERIFIED[t][0])])),stats=S.emptyStats();
 for(const t of S.TYPES){const a=S.moves(games[t].state)[0],old=games[t];games[t]=S.play(old,a);games[t].elapsed=27;stats[t].started=1;assert.deepEqual(S.undo(games[t]).state,old.state);}
 const s={active:'free',games,stats,verified:true},raw=S.serialize(s);assert.deepEqual(S.deserialize(raw),s.version? s:{version:1,...s});assert.equal(S.deserialize('not json'),null);const bad=JSON.parse(raw);bad.games.free.actions=[['c',0,0,'c',0]];assert.equal(S.deserialize(JSON.stringify(bad)),null);
});
test('правила лестниц, соседства и покрытия',()=>{
 assert.equal(S.adjacent(0,12),false);assert.equal(S.adjacent(0,12,true),true);assert.equal(S.adjacent(12,11),true);
 const a=S.start('free',1);assert.equal(S.maxTransfer(a,0),5);assert.equal(S.maxTransfer({...a,cols:a.cols.map((c,i)=>i===0||i===1?[]:c)},0),10);
 assert.equal(Array.from({length:28},(_,i)=>S.exposed(S.start('pyramid',1),i)).filter(Boolean).length,7);
 assert.equal(Array.from({length:28},(_,i)=>S.exposed(S.start('peaks',1),i)).filter(Boolean).length,10);
 let p=S.start('pyramid',1);for(let i=0;i<74;i++){const n=S.apply(p,['d']);if(!n)break;p=n;}assert.equal(p.pass,3);assert.equal(p.stock.length,0);assert.equal(S.apply(p,['d']),null);
});
test('SVG и разметка всех видов',()=>{for(const t of S.TYPES){const m=boardMarkup(S.start(t,1),null,null);assert.ok(m.includes('aria-label='));assert.ok(!/NaN|undefined/.test(m));}assert.equal(positions('peaks').length,28);assert.equal(positions('pyramid').length,28);});
