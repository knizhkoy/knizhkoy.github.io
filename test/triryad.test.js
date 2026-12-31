import {test} from 'node:test';
import assert from 'node:assert/strict';
import {start,move,best,options,plan,runs,legal,adjacent,valid,kind,power,ensureMove} from '../site/js/engine/triryad.js';
import {LEVELS,PUZZLES,EXPERIMENT} from '../site/js/engine/triryad-data.js';
import {create,step,deserialize,result,write,read,KEY,BACKUP} from '../site/js/engine/triryad-state.js';
import {grid,dimensions} from '../site/js/engine/triryad-vid.js';
const match=(b,n)=>{for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,a=b[i];if(power(a)===3)continue;for(const d of [1,n])if((d===1?x:y)<n-2&&power(b[i+d])!==3&&power(b[i+2*d])!==3&&kind(a)===kind(b[i+d])&&kind(a)===kind(b[i+2*d]))return true;}return false;};
const board=(n=6)=>Array.from({length:n*n},(_,i)=>(Math.floor(i/n)*2+i%n)%6);
test('Раздача повторяется; 3000 партий 8 × 8 с независимой проверкой каждой тройки, законных и запрещённых обменов',()=>{
 for(let i=1;i<=3000;i++){let s=start(i,8);assert.equal(s.board.length,64);assert.ok(!match(s.board,8));assert.ok(options(s.board,8).length);const copy=JSON.stringify(s);
 if(i%100===0)assert.deepEqual(s,start(i,8));
 assert.equal(move(s,0,63).state,s);const bad=Array.from({length:63},(_,a)=>a).find(a=>adjacent(a,a+1,8)&&!legal(s.board,8,a,a+1));if(bad!==undefined){assert.equal(move(s,bad,bad+1).ok,false);assert.equal(JSON.stringify(s),copy);}
 for(let j=0;j<4;j++){const m=best(s.board,8);const r=move(s,m.a,m.b);assert.ok(r.ok);assert.ok(valid(r.state));assert.ok(!match(r.state.board,8));assert.equal(r.state.board.length,64);assert.equal(r.state.moves,s.moves+1);assert.equal(r.gained,r.waves.reduce((x,w,i)=>x+10*w.remove.length*(i+1),0));s=r.state;}
 }
});
test('Малое поле, корректные границы соседей',()=>{for(let i=1;i<=100;i++){const s=start(i,6);assert.equal(s.board.length,36);assert.ok(valid(s));assert.ok(!adjacent(5,6,6));assert.ok(!adjacent(0,0,6));assert.ok(adjacent(5,11,6));}});
test('Тройки, четвёрка, пятёрка, перекрестие',()=>{
 let b=board();b.splice(0,4,0,0,0,0);let p=plan(b,6,4,2);assert.deepEqual(p.special,[[2,6]]);assert.ok(!p.remove.includes(2));assert.ok([0,1,3].every(i=>p.remove.includes(i)));
 b=board();b.splice(0,5,0,0,0,0,0);p=plan(b,6,5,2);assert.ok(p.special.some(([i,v])=>i===2&&v===18));
 b=board();for(const i of [8,14,20,13,15])b[i]=3;assert.ok(runs(b,6).some(r=>r.cells.length>=3));
});
test('Особые фигуры убирают целую линию, цвет и запускают цепочку',()=>{
 let b=board();b[0]=6;b[1]=0;b[2]=0;b[4]=12+kind(b[4]);let p=plan(b,6);assert.ok([0,1,2,3,4,5,10,16,22,28,34].every(i=>p.remove.includes(i)));
 b=board();b[0]=18;b[1]=2;p=legal(b,6,0,1);assert.ok(p.remove.includes(0)&&p.remove.includes(1));assert.ok(b.every((v,i)=>kind(v)!==2||i===1||p.remove.includes(i)));
 b[1]=19;p=legal(b,6,0,1);assert.equal(p.remove.length,36);
});
test('Заблокированное поле перемешивается и становится пригодным',()=>{for(const n of [6,8]){const s={...start(45,n),board:board(n)};assert.equal(options(s.board,n).length,0);const t=ensureMove(s);assert.ok(valid(t));assert.equal(t.score,s.score);assert.equal(t.moves,s.moves);assert.equal(t.shuffles,s.shuffles+1);assert.deepEqual(t,ensureMove(s));}});
test('120 вариантов уровней проходимы простым игроком; первые 20 каждого размера',()=>{
 for(const n of [6,8]){let win=0;for(let i=0;i<60;i++){const q=LEVELS[n][i];let s=start(q.seed,n);for(let j=0;j<q.limit;j++){const m=best(s.board,n);s=move(s,m.a,m.b).state;}assert.equal(s.score,q.greedy);assert.ok(s.score>=q.goal);if(i<20&&s.score>=q.goal)win++;}assert.ok(win>=6);}
});
test('40 задач, единственный лучший ход по независимому перебору обычных клеток',()=>{
 assert.equal(PUZZLES.length,40);assert.equal(new Set(PUZZLES.map(q=>q.n+','+q.seed)).size,40);
 for(const q of PUZZLES){const scores=[];for(let a=0;a<q.board.length;a++)for(let b=a+1;b<q.board.length;b++)if(adjacent(a,b,q.n)){const x=q.board.slice();[x[a],x[b]]=[x[b],x[a]];if(match(x,q.n)){const r=legal(q.board,q.n,a,b);assert.ok(r);scores.push({a,b,removed:r.remove.length});}else assert.equal(legal(q.board,q.n,a,b),null);}
 scores.sort((a,b)=>b.removed-a.removed);assert.deepEqual(scores[0],q.answer);assert.ok(scores[0].removed>scores[1].removed);}
});
test('Опыт сверху и снизу воспроизводится',()=>{let top=0,bottom=0,tn=0,bn=0,ti=0,bi=0;for(let i=1;i<=EXPERIMENT.games;i++){const s=start(i,8);for(const m of options(s.board,8)){const row=(Math.floor(m.a/8)+Math.floor(m.b/8))/2;if(row<=2.5){top+=move(s,m.a,m.b).removed;tn++;ti+=m.removed;}else if(row>=4.5){bottom+=move(s,m.a,m.b).removed;bn++;bi+=m.removed;}}}assert.deepEqual({games:500,top,bottom,tn,bn,ti,bi},EXPERIMENT);});
test('Сохранение, восстановление, конфликт вкладок, режимы',()=>{
 const cache=new Map(),storage={getItem:k=>cache.get(k)??null,setItem:(k,v)=>cache.set(k,v)};let r=create(7,8,'time'),m=best(r.game.board,8);r=step(r,m.a,m.b).record;r={...r,ms:3000};let w=write(storage,r,null);assert.ok(w.ok);assert.deepEqual(read(storage).record,r);assert.deepEqual(deserialize(JSON.stringify(r)),r);
 assert.ok(write(storage,{...r,ms:4000},'old').backup);assert.equal(read(storage).record.ms,3000);assert.equal(read(storage,BACKUP).record.ms,4000);
 assert.equal(result({...r,ms:90000}),'end');assert.ok(!step({...r,ms:90000},0,1).ok);let q=create(1,6,'levels',1);assert.equal(q.game.seed,LEVELS[6][0].seed);assert.equal(result({...q,game:{...q.game,score:LEVELS[6][0].goal}}),'win');assert.equal(result({...q,game:{...q.game,moves:LEVELS[6][0].limit}}),'lose');
 assert.throws(()=>deserialize(JSON.stringify({...r,game:{...r.game,board:[0]}})));
});
test('Телефон 320–390: поле и собственные SVG шести форм',()=>{
 for(const w of [320,360,390])for(const n of [6,8]){const d=dimensions(w,n);assert.ok(d.cell*n+d.gap*(n-1)<=w-16+.001);assert.ok(d.cell>=35);const s=start(8,n),h=grid(s.board,n);assert.equal((h.match(/<button/g)||[]).length,n*n);assert.equal((h.match(/<svg/g)||[]).length,n*n);assert.equal((h.match(/tabindex="0"/g)||[]).length,1);}
});
test('Независимый простой игрок, первый ход без сортировки: первые 20 уровней',()=>{
 const victories={6:0,8:0};for(const n of [6,8])for(let i=0;i<20;i++){const q=LEVELS[n][i];let s=start(q.seed,n);for(let j=0;j<q.limit;j++){const m=options(s.board,n)[0];s=move(s,m.a,m.b).state;}if(s.score>=q.goal)victories[n]++;}
 assert.deepEqual(victories,{6:17,8:12});
});
test('Имитация интерфейса: два касания, сохранение, восстановление после загрузки',async()=>{
 const g=globalThis,old=Object.fromEntries(['document','window','localStorage','location','setInterval'].map(k=>[k,g[k]])),els=new Map(),cache=new Map([['knizhkoy-cookie','no']]);
 const storage={getItem:k=>cache.get(k)??null,setItem:(k,v)=>cache.set(k,v)};
 const make=id=>({id,style:{setProperty(){}},classList:{toggle(){},add(){}},handlers:{},dataset:{},value:'',textContent:'',addEventListener(k,f){this.handlers[k]=f;},setAttribute(){},querySelector(){return null;},click(){this.handlers.click?.({target:this});}});
 try{
  g.localStorage=storage;g.location={protocol:'file:',hash:''};
  g.document={hidden:false,activeElement:null,body:make('body'),getElementById:id=>{if(!els.has(id))els.set(id,make(id));return els.get(id);},querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){}};
  g.window={localStorage:storage,addEventListener(){},matchMedia:()=>({matches:true}),confirm:()=>true};g.setInterval=()=>0;
  await import('../site/js/triryad-stranica.js?test=1');
  assert.equal(els.get('tr3-score').textContent,'0');const before=read(storage).record,m=best(before.game.board,8);
  const click=i=>els.get('tr3-board').handlers.click({target:{closest:s=>s==='[data-cell]'?{dataset:{cell:String(i)}}:null}});
  click(m.a);click(m.b);const after=read(storage).record;assert.equal(after.game.moves,1);assert.ok(after.game.score>0);
  await import('../site/js/triryad-stranica.js?test=2');
  assert.match(els.get('tr3-status').textContent,/Продолжена/);assert.deepEqual(read(storage).record.game,after.game);
  const p=PUZZLES[0],pclick=i=>els.get('tr3-puzzle-board').handlers.click({target:{closest:s=>s==='[data-cell]'?{dataset:{cell:String(i)}}:null}});
  pclick(p.answer.a);pclick(p.answer.b);assert.match(els.get('tr3-puzzle-feedback').textContent,/Верно/);
 }finally{for(const k of Object.keys(old)){if(old[k]===undefined)delete g[k];else g[k]=old[k];}}
});
