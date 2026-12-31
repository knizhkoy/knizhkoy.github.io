import {test} from 'node:test';
import assert from 'node:assert/strict';
import {nachalo,poziciya,hody,sdelat,indeks,coord,zapis,kod,pokazHoda,perft,novaya,shag,nazad,rezultat,key,luchshiyHod,resheniya,mozhnoVyigrat,zashita} from '../site/js/engine/shashk.js';
import {ZADACHI} from '../site/js/engine/shashk-zadachi.js';
import {VOPROSY} from '../site/js/engine/shashk-voprosy.js';
const P=poziciya, M=(w,b,s=1)=>hody(P(w,b),s), words=ms=>ms.map(zapis).sort();
test('Начальная позиция и perft русских шашек; 7473 – при максимальном бое',()=>{
 const b=nachalo();assert.equal(b.filter(p=>p===1).length,12);assert.equal(b.filter(p=>p===-1).length,12);
 assert.deepEqual([1,2,3,4,5].map(d=>perft(b,1,d)),[7,49,302,1469,7482]);
 function max(b,s,d){if(!d)return 1;const all=hody(b,s),n=Math.max(...all.map(m=>m.caps.length));return all.filter(m=>m.caps.length===n).reduce((n,x)=>n+max(sdelat(b,x),-s,d-1),0);}
 assert.equal(max(b,1,5),7473);
 for(let i=0;i<64;i++)assert.equal(indeks(coord(i)),i);
});
test('Простая ходит вперёд, назад бьёт, бой всей стороны обязателен',()=>{
 assert.deepEqual(words(M(['d4'],['h8'])),['d4–c5','d4–e5']);
 assert.deepEqual(words(M(['a1','d4'],['c3'])),['d4:b2']);
 assert.deepEqual(words(M(['a1'],['b2','c3'])),[]);
});
test('Выбор любого полного боя, а не максимального',()=>{
 const moves=M(['c3','g3'],['b4','f4','d6']);
 assert.ok(moves.some(m=>zapis(m)==='c3:a5'));
 assert.ok(moves.some(m=>zapis(m)==='g3:e5:c7'));
 assert.ok(moves.every(m=>m.caps.length));
 assert.ok(!moves.some(m=>zapis(m)==='g3:e5'));
});
test('Дамка летит, не перепрыгивает свои фигуры, продолжает бой с доступного поля',()=>{
 const moves=M(['Kd4'],['e5','g5']);assert.deepEqual(words(moves),['d4:f6:h4']);
 const quiet=M(['Kd4','f6'],['h8']);assert.ok(quiet.some(m=>zapis(m)==='d4–e5'));assert.ok(!quiet.some(m=>zapis(m)==='d4–g7'));
 const see=M(['Ka1'],['c3']);assert.equal(see.length,5);assert.equal(see.every(m=>m.caps.length===1),true);
});
test('Побитые шашки остаются препятствиями до конца, повторное взятие невозможно',()=>{
 const b=P(['Kd4'],['c3','e5']);const moves=hody(b,1);assert.equal(moves.length,5);
 assert.ok(moves.every(m=>m.caps.length===1));
 const z=P(['b6'],['c7','f6']);const m=hody(z,1)[0];const tmp=pokazHoda(z,m,1);
 assert.equal(tmp.board[indeks('c7')],-1);assert.deepEqual(tmp.marked,[indeks('c7')]);assert.equal(sdelat(z,m)[indeks('c7')],0);
});
test('Превращение в дамку во время боя, обычное превращение заканчивает ход',()=>{
 const b=P(['b6'],['c7','f6']);
 assert.deepEqual(words(hody(b,1)),['b6:d8:g5','b6:d8:h4']);
 for(const m of hody(b,1)){assert.equal(m.piece,2);assert.equal(m.caps.length,2);}
 const q=P(['b6'],['h8']);assert.ok(hody(q,1).every(m=>m.piece===1));
 const a=P(['c7'],['g3']);assert.ok(hody(a,1).every(m=>m.piece===2&&m.path.length===2));
});
test('Обычная победа и поддавки, ничьи и отмена',()=>{
 const b=P(['b2','c1'],['a3']);
 assert.equal(rezultat(novaya(b,-1)).winner,1);assert.equal(rezultat(novaya(b,-1,true)).winner,-1);
 let g=novaya();const orig=g.board;
 g=shag(g,hody(g.board,g.turn)[0]);g=shag(g,hody(g.board,g.turn)[0]);
 assert.deepEqual(nazad(g,2).board,orig);assert.equal(nazad(g,1).turn,-1);
 const q=novaya(P(['Ka1'],['Kh6']));const k=key(q.board,1);
 assert.equal(rezultat({...q,seen:[k,k,k]}).winner,0);
 assert.equal(rezultat({...q,seen:[k,k]}),null);assert.equal(rezultat({...q,noChange:10}).winner,0);
 const r=novaya(P(['Ka1','a3'],['Kh6','h4']));assert.equal(rezultat({...r,kingQuiet:30}).winner,0);
});
test('Все 30 авторских задач имеют единственное первое решение и минимальную глубину, все ответы соперника проигрывают',()=>{
 const keys=new Set();
 // Независимый перебор без мемоизации и с противоположной формой условия.
 function oracle(b,turn,attacker,ply){
  const moves=hody(b,turn);
  if(!moves.length)return turn===attacker?false:true;
  if(!ply)return false;
  let success=0;for(const m of moves)if(oracle(sdelat(b,m),-turn,attacker,ply-1))success++;
  return turn===attacker?success>0:success===moves.length;
 }
 for(const z of ZADACHI){
  let b=P(z.w,z.b),s=z.side;
  assert.ok(!keys.has(key(b,s)));keys.add(key(b,s));
  const wins=resheniya(b,s,z.n);assert.equal(wins.length,1);if(z.n>1)assert.equal(resheniya(b,s,z.n-1).length,0);
  const independent=hody(b,s).filter(m=>oracle(sdelat(b,m),-s,s,2*z.n-2));
  assert.equal(independent.length,1);assert.equal(zapis(independent[0]),z.answer[0]);
  if(z.n>1)assert.equal(oracle(b,s,s,2*z.n-3),false);
  assert.equal(zapis(wins[0]),z.answer[0]);assert.equal(z.answer.length,2*z.n-1);
  for(const t of z.answer){const m=hody(b,s).find(x=>zapis(x)===t);assert.ok(m);b=sdelat(b,m);s=-s;}
  assert.equal(s,-z.side);assert.equal(hody(b,s).length,0);
 }
 assert.equal(keys.size,30);
 assert.deepEqual([1,2,3].map(d=>ZADACHI.filter(z=>z.n===d).length),[10,10,10]);
});
test('Тренажёр: 66 неповторяющихся вопросов, ровно один верный ответ',()=>{
 assert.equal(VOPROSY.length,66);
 for(const q of VOPROSY){
  assert.equal(new Set(q.options).size,q.options.length);assert.equal(q.options.filter(x=>x===q.a).length,1);
  if(!q.board)continue;
  const moves=hody(q.board,q.side);
  if(q.kind==='must')assert.equal(q.a,moves.some(m=>m.caps.length)?'Да':'Нет');
  if(q.kind==='legal')assert.equal(q.options.filter(t=>moves.some(m=>zapis(m)===t)).length,1);
  if(q.kind==='count')assert.equal(Number(q.a),moves.find(m=>zapis(m)===q.move).caps.length);
 }
 assert.equal(new Set(VOPROSY.map(q=>q.q+(q.board?q.board.join(','):''))).size,VOPROSY.length);
});
test('Поиск 2, 4, 6 полуходов возвращает легальный ход; ограничение времени и поддавки',()=>{
 for(const depth of [2,4,6]){
  const b=nachalo(),r=luchshiyHod(b,1,depth,false,760);
  assert.ok(hody(b,1).some(m=>kod(m)===kod(r.move)));assert.ok(r.depth<=depth);
 }
 let count=0;const b=nachalo(),r=luchshiyHod(b,1,6,true,1,()=>count++);
 assert.ok(hody(b,1).some(m=>kod(m)===kod(r.move)));assert.ok(r.depth===0);
});
test('Случайные партии: все выбранные ходы законны и число фигур уменьшается ровно на взятые',()=>{
 let seed=1234;const rng=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;};
 for(let k=0;k<100;k++){
  let b=nachalo(),s=1;
  for(let n=0;n<80;n++){
   const m=hody(b,s);if(!m.length)break;
   const move=m[rng(m.length)],after=sdelat(b,move);
   assert.equal(b.filter(Boolean).length-after.filter(Boolean).length,move.caps.length);
   assert.equal(new Set(move.caps).size,move.caps.length);
   assert.ok(after[move.path[move.path.length-1]]*s>0);
   b=after;s=-s;
  }
 }
});
test('Страница стартует, игра вдвоём, отмена и задача работают без браузера',async()=>{
 const ids=('shashk ss-mode ss-side ss-level ss-board ss-material ss-turn ss-note ss-last ss-undo ss-draw ss-history ss-new ss-puzzle ss-pboard ss-pstatus ss-psolve ss-panswer ss-pretry ss-pnext ss-quiz-count tr-schet tr-pole tr-vopros tr-varianty tr-otvet tr-itog tr-knopki').split(' ');
 class El{
  constructor(){this.value='';this.dataset={};this.handlers={};this.innerHTML='';this.textContent='';this.firstChild={focus(){}};}
  addEventListener(k,f){this.handlers[k]=f;}
  querySelector(){return {focus(){}};}
  fire(k,target=this){this.handlers[k]?.({target,preventDefault(){}});}
 }
 const els=Object.fromEntries(ids.map(x=>[x,new El()]));
 const old={document:globalThis.document,localStorage:globalThis.localStorage,location:globalThis.location};
 Object.defineProperties(globalThis,{
  document:{configurable:true,writable:true,value:{body:{},getElementById:id=>{assert.ok(els[id],id);return els[id];},querySelectorAll:()=>[],addEventListener(){}}},
  localStorage:{configurable:true,writable:true,value:{getItem:()=> 'no'}},
  location:{configurable:true,writable:true,value:{hash:''}}
 });
 Object.assign(els['ss-mode'],{value:'computer'});els['ss-side'].value='1';els['ss-level'].value='2';els['ss-puzzle'].value='1';els['ss-quiz-count'].value='10';
 try {
  await import('../site/js/shashk-stranica.js');
  assert.equal(els.shashk.dataset.gotovo,'1');
  assert.match(els['ss-turn'].textContent,/Белые ходят/);
  assert.match(els['ss-material'].textContent,/Белых: 12. Чёрных: 12/);
  assert.match(els['tr-pole'].innerHTML,/class="mr-fraza"/);
  els['ss-mode'].value='local';els['ss-mode'].fire('change');
  const click=(id,c)=>els[id].fire('click',{closest:()=>({dataset:{cell:String(indeks(c))}})});
  click('ss-board','c3');click('ss-board','d4');
  assert.match(els['ss-last'].textContent,/c3–d4/);assert.match(els['ss-turn'].textContent,/Чёрные ходят/);
  els['ss-undo'].fire('click');assert.match(els['ss-last'].textContent,/ещё не было/);
  for(const c of ZADACHI[0].answer[0].split(':'))click('ss-pboard',c);
  assert.match(els['ss-pstatus'].textContent,/Верно!/);
  assert.equal(els['ss-psolve'].disabled,false);
 }finally{
  for(const k of Object.keys(old)){if(old[k]===undefined)delete globalThis[k];else Object.defineProperty(globalThis,k,{configurable:true,writable:true,value:old[k]});}
 }
});
