import {test} from 'node:test';
import assert from 'node:assert/strict';
import {razdat,seedRng,validSeed,card,rang,mast,red,top,imya,invariant,hody,hod,pickMove,toFoundation,vyigral,allOpen,session,stepGame,undoGame,encode,decode,saveLog,replay,key,kod} from '../site/js/engine/kosyn.js';
import {solve} from '../site/js/engine/kosyn-solver.js';
import {PROVERENNYE,PROVERKA} from '../site/js/engine/kosyn-rasklady.js';
import {DOKAZATELSTVA} from './kosyn-proofs.js';
import {fresh,serialize,deserialize,recordWin,newParty,resetStats,openSaved,storeSaved,STORAGE_KEY,BACKUP_KEY} from '../site/js/engine/kosyn-storage.js';
const rng=seedRng(190127),rand=n=>Math.floor(rng()*n);
const c=card;
test('Раздача: 52 неповторяющиеся карты, 28 в семи столбцах, 24 в колоде, повторяемость',()=>{
 for(const mode of [1,3]){
  const s=razdat(12345,mode);assert.deepEqual(s.cols.map(a=>a.length),[1,2,3,4,5,6,7]);assert.deepEqual(s.hidden,[0,1,2,3,4,5,6]);assert.equal(s.stock.length,24);assert.ok(invariant(s));
  assert.deepEqual(s,razdat(12345,mode));assert.notDeepEqual(s.cols,razdat(12346,mode).cols);
 }
 assert.throws(()=>razdat(0));assert.throws(()=>razdat(4294967296));assert.throws(()=>razdat(1,2));assert.ok(validSeed(4294967295));
});
test('Колода по одной/по три, последний неполный набор и переворот без перемешивания',()=>{
 for(const mode of [1,3]){
  let s=razdat(42,mode),orig=s.stock.slice();
  const steps=24/mode;for(let i=0;i<steps;i++)s=hod(s,{t:'d'});
  assert.deepEqual(s.waste,orig.slice().reverse());assert.equal(s.stock.length,0);
  s=hod(s,{t:'d'});assert.deepEqual(s.stock,orig);assert.deepEqual(s.waste,[]);
 }
 const s={...razdat(10,3),stock:[c(0,2),c(2,3)],waste:[]};const n=hod(s,{t:'d'});assert.deepEqual(n.waste,[c(2,3),c(0,2)]);assert.equal(n.stock.length,0);
});
const fixture=(cols,hidden,waste=[],found=[0,0,0,0])=>({...razdat(1),cols:[...cols,...Array.from({length:7-cols.length},()=>[])],hidden:[...hidden,...Array(7-hidden.length).fill(0)],stock:[],waste,found});
test('Последовательность: чередование цвета и ранг, только король в пустой столбец, открытие карты',()=>{
 const s=fixture([[c(3,8),c(2,7),c(0,6)],[c(1,8)],[c(0,8)],[c(1,13)]],[1,0,0,0]);
 assert.ok(hody(s).some(m=>kod(m)===kod({t:'cc',c:0,i:1,to:1})));
 assert.throws(()=>hod(s,{t:'cc',c:0,i:0,to:1}));
 assert.throws(()=>hod(s,{t:'cc',c:0,i:1,to:4}));
 assert.throws(()=>hod(s,{t:'cc',c:0,i:2,to:2}));
 const n=hod(s,{t:'cc',c:0,i:1,to:1});assert.deepEqual(n.cols[1],[c(1,8),c(2,7),c(0,6)]);assert.equal(n.hidden[0],0);assert.equal(s.hidden[0],1);
 assert.ok(hody(s).some(m=>m.t==='cc'&&m.c===3&&m.to===4));
});
test('Дом: туз, та же масть и следующий ранг, только верхняя карта, возврат домой и из дома',()=>{
 let s=fixture([[c(0,2),c(1,1)]],[1],[c(2,1),c(0,1)]);
 assert.throws(()=>hod(s,{t:'wf',su:2}));
 s=hod(s,{t:'wf',su:0});assert.equal(s.found[0],1);
 s=hod(s,{t:'cf',c:0,su:1});assert.equal(s.found[1],1);assert.equal(s.hidden[0],0);
 s=hod(s,{t:'cf',c:0,su:0});assert.equal(s.found[0],2);
 s=hod(s,{t:'wf',su:2});assert.equal(s.found[2],1);
 const q=fixture([[c(2,3)]],[0],[],[2,0,0,0]);const f=hod(q,{t:'fc',su:0,to:0});assert.equal(f.found[0],1);assert.deepEqual(f.cols[0],[c(2,3),c(0,2)]);
 assert.ok(toFoundation(q,{t:'c',c:0,i:0})===null);
});
test('Выбор источника и цели для клика, двойного нажатия и перетаскивания',()=>{
 const s=fixture([[c(0,4)],[c(3,5)],[c(1,1)]],[0,0,0]);
 assert.deepEqual(pickMove(s,{t:'c',c:0,i:0},{t:'c',c:1}),{t:'cc',c:0,i:0,to:1});
 assert.equal(pickMove(s,{t:'c',c:0,i:0},{t:'f',su:0}),null);
 assert.deepEqual(toFoundation(s,{t:'c',c:2,i:0}),{t:'cf',c:2,su:1});
});
test('2000 случайных партий, 52 разные карты, запрещённые ходы, точная отмена',()=>{
 let total=0;
 for(let n=0;n<2000;n++){
  let g=session(rand(4294967295)+1,n%2?3:1),states=[key(g.state)];
  for(let j=0;j<60;j++){
   const moves=hody(g.state);if(!moves.length)break;
   const m=moves[rand(moves.length)],before=key(g.state);
   assert.throws(()=>hod(g.state,{t:'cc',c:99,i:0,to:1}));
   g=stepGame(g,m);assert.ok(invariant(g.state));assert.equal(key(g.states[g.states.length-2]),before);
   states.push(key(g.state));total++;
   if(rand(13)===0){g=undoGame(g);states.pop();assert.equal(key(g.state),states[states.length-1]);}
  }
  while(g.moves.length){g=undoGame(g);states.pop();assert.equal(key(g.state),states[states.length-1]);}
  assert.equal(g.moves.length,0);
 }
 assert.ok(total>=100000);console.log('Проверено переходов:',total);
});
test('Все 3000 сходящихся раскладов подтверждены независимым проигрыванием записей, каждый ход законен',()=>{
 for(const mode of [1,3]){
  const seeds=PROVERENNYE[mode],proofs=DOKAZATELSTVA[mode];
  assert.equal(seeds.length,mode===1?2000:1000);assert.equal(new Set(seeds).size,seeds.length);assert.equal(proofs.length,seeds.length);assert.equal(PROVERKA[mode].proved,seeds.length);
  for(let i=0;i<seeds.length;i++){
   let s=razdat(seeds[i],mode);
   for(const m of decode(proofs[i]))s=hod(s,m);
   assert.ok(vyigral(s));assert.ok(invariant(s));assert.deepEqual(s.found,[13,13,13,13]);
  }
 }
});
test('Решатель на новых проверенных позициях и после нескольких ходов даёт настоящий путь победы',()=>{
 for(const mode of [1,3])for(const seed of PROVERENNYE[mode].slice(0,4)){
  let s=razdat(seed,mode);const r=solve(s,{limit:180});assert.ok(r.won);
  for(const m of r.moves)s=hod(s,m);assert.ok(vyigral(s));
 }
 const s=razdat(PROVERENNYE[1][0]),result=solve(s,{limit:1});for(const m of result.moves)assert.ok(m.t);
});
test('Журнал и локальное сохранение: точная загрузка состояния, всех отмен и времени',()=>{
 let {record,game}=fresh(47,3);const proof=solve(game.state,{limit:1}).moves;
 for(const m of proof)game=stepGame(game,m);
 for(let i=0;i<34;i++){const moves=hody(game.state);if(!moves.length)break;game=stepGame(game,moves[rand(moves.length)]);}
 const raw=serialize(record,game,32123),loaded=deserialize(raw);
 assert.deepEqual(loaded.game.state,game.state);assert.equal(loaded.record.elapsed,32123);
 assert.deepEqual(loaded.game.states,game.states);assert.equal(saveLog(loaded.game),saveLog(game));
 const moves=decode(saveLog(game));assert.equal(moves.map(encode).join(''),saveLog(game));
 assert.throws(()=>deserialize('не json'));assert.throws(()=>deserialize(raw.replace('"log":"','"log":"!')));
 let a=loaded.game,b=game;while(a.moves.length){a=undoGame(a);b=undoGame(b);assert.deepEqual(a.state,b.state);}
 const memory=new Map(),storage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)};
 const saved=storeSaved(storage,record,game,32123,null);assert.ok(saved.ok);assert.equal(openSaved(storage).value.record.elapsed,32123);
 memory.set(STORAGE_KEY,'другая вкладка');const conflict=storeSaved(storage,record,game,33333,saved.raw);
 assert.ok(conflict.backup);assert.equal(memory.get(STORAGE_KEY),'другая вкладка');assert.ok(openSaved(storage,BACKUP_KEY).value);
 assert.ok(!storeSaved({getItem(){throw Error('нет доступа');}},record,game,0,null).ok);
});
test('Статистика: выигрыш один раз, новая партия, серия, сброс без потери расклада',()=>{
 let {record,game}=fresh(PROVERENNYE[1][0],1);
 for(const m of decode(DOKAZATELSTVA[1][0]))game=stepGame(game,m);
 record=recordWin(record,game,125000);assert.deepEqual(record.stats,{played:1,won:1,best:125000,streak:1});
 assert.deepEqual(recordWin(record,game,1000),record);
 const freshNew=newParty(record,game,99,3);assert.equal(freshNew.record.stats.played,2);assert.equal(freshNew.record.stats.streak,1);
 const abandoned=newParty(freshNew.record,freshNew.game,10,1);assert.equal(abandoned.record.stats.streak,0);
 const reset=resetStats(record,game);assert.deepEqual(reset.stats,{played:0,won:0,best:null,streak:0});assert.ok(vyigral(game.state));
});

test('Размеры поля 320–390 px, разметка карточек, сжатие длинного столбца',async()=>{
 const {metrics,columnMetrics,boardMarkup}=await import('../site/js/engine/kosyn-vid.js');
 for(const width of [304,344,374,745])for(const large of [false,true]){
  const m=metrics(width,650,large);assert.ok(7*m.w+24<=width+.01);
  for(let h=0;h<=6;h++)for(let n=1;n<=13;n++)if(h<n){
   const r=columnMetrics(n,h,m);assert.ok(r.height>=m.h);assert.equal(r.offsets.length,n);
   for(let i=1;i<n;i++)assert.ok(r.offsets[i]>r.offsets[i-1]);
   for(let i=h+1;i<n;i++)assert.ok(r.offsets[i]-r.offsets[i-1]>=m.minFace-1);
  }
  const html=boardMarkup(razdat(12,3),m,null,null);assert.match(html,/id="ko-stock"/);assert.equal((html.match(/data-source="c:/g)||[]).length,7);
 }
});
test('Страница: сдача, сохранение, возврат после повторной загрузки и отмена',async()=>{
 const g=globalThis,old=Object.fromEntries(['document','window','localStorage','location','setInterval'].map(k=>[k,g[k]]));
 const els=new Map(),cache=new Map([['knizhkoy-cookie','no']]);
 const storage={getItem:k=>cache.get(k)??null,setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k)};
 const make=id=>({id,style:{setProperty(){}},classList:{toggle(){},add(){}},handlers:{},dataset:{},clientWidth:304,checked:false,hidden:false,addEventListener(k,f){this.handlers[k]=f;},setAttribute(){},querySelector(){return null;},click(){this.handlers.click?.({target:this,detail:1});}});
 try{
  g.localStorage=storage;g.location={protocol:'file:',hash:''};
  g.document={hidden:false,activeElement:null,body:make('body'),getElementById:id=>{if(!els.has(id))els.set(id,make(id));return els.get(id);},querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){}};
  g.window={localStorage:storage,innerWidth:320,innerHeight:650,addEventListener(){},confirm:()=>true};
  g.setInterval=()=>0;
  await import('../site/js/kosyn-stranica.js?test=1');
  assert.equal(els.get('ko-moves').textContent,'0');
  assert.match(els.get('ko-board').innerHTML,/id="ko-stock"/);
  const click=()=>els.get('ko-board').handlers.click({detail:1,target:{closest:s=>s==='#ko-stock'?{}:null}});
  click();assert.equal(els.get('ko-moves').textContent,'1');
  const saved=deserialize(storage.getItem(STORAGE_KEY));assert.equal(saved.game.moves.length,1);
  await import('../site/js/kosyn-stranica.js?test=2');
  assert.equal(els.get('ko-moves').textContent,'1');
  assert.match(els.get('ko-status').textContent,/Продолжена/);
  els.get('ko-undo').click();assert.equal(els.get('ko-moves').textContent,'0');
  assert.deepEqual(deserialize(storage.getItem(STORAGE_KEY)).game.state,razdat(saved.game.state.seed,saved.game.state.draw));
 }finally{for(const k of Object.keys(old)){if(old[k]===undefined)delete g[k];else g[k]=old[k];}}
});
