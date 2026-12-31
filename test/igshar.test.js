import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../site/js/engine/igshar.js';
test('2000 полей: путь сверен распространением волны независимо',()=>{
 const r=E.rng(12345);for(let t=0;t<2000;t++){const n=t%2?7:9,b=Array.from({length:n*n},()=>r(4)?0:1),f=r(b.length),g=r(b.length);if(f===g)continue;b[f]=1;b[g]=0;
  let marked=new Set([f]),changed=true;while(changed){changed=false;for(let i=0;i<b.length;i++)if(!b[i]&&!marked.has(i)&&[...marked].some(j=>Math.abs(i%n-j%n)+Math.abs(Math.floor(i/n)-Math.floor(j/n))===1)){marked.add(i);changed=true;}}
  const p=E.road(b,n,f,g);assert.equal(Boolean(p),marked.has(g));if(p){assert.equal(p[0],f);assert.equal(p.at(-1),g);for(let i=1;i<p.length;i++){assert.equal(b[p[i]],0);assert.equal(Math.abs(p[i]%n-p[i-1]%n)+Math.abs(Math.floor(p[i]/n)-Math.floor(p[i-1]/n)),1);}assert.equal(new Set(p).size,p.length);}
 }
});
test('полный просмотр линий на 2000 полях',()=>{
 const r=E.rng(54321);for(let t=0;t<2000;t++){const n=t%2?7:9,l=t%2?4:5,b=Array.from({length:n*n},()=>r(4)),marked=new Set();for(let y=0;y<n;y++)for(let x=0;x<n;x++)for(const [dx,dy] of [[1,0],[0,1],[1,1],[1,-1]]){const a=Array.from({length:l},(_,i)=>[x+i*dx,y+i*dy]);if(a.every(([X,Y])=>X>=0&&Y>=0&&X<n&&Y<n)&&b[y*n+x]&&a.every(([X,Y])=>b[Y*n+X]===b[y*n+x]))a.forEach(([X,Y])=>marked.add(Y*n+X));}assert.deepEqual(E.lines(b,n,l),[...marked].sort((a,b)=>a-b));}
});
test('500 случайных партий до конца, счёт и заполнение',()=>{
 const r=E.rng(999);let total=0;
 for(let t=0;t<500;t++){
  if(t%5===0){let s=E.beginShooter(t+1),n=0;while(s.result==='playing'&&n++<1000){const a=E.shoot(s,r(141)-70);assert.ok(a);assert.equal(a.state.moves,s.moves+1);assert.equal(a.state.score,s.score+10*a.popped.length+5*a.fallen.length);assert.ok(a.state.rows.every((row,i)=>row.length===((i+a.state.offset)%2?8:9)));assert.ok(a.state.rows.flat().every(v=>v>=0&&v<=5));s=a.state;}assert.notEqual(s.result,'playing');total+=n;continue;}
  let s=E.begin(t%2?'small':'normal',t+1),n=0;
  while(s.result==='playing'&&n++<1000){const occupied=s.board.flatMap((v,i)=>v?[i]:[]),free=s.board.flatMap((v,i)=>!v?[i]:[]);let a=null;
   for(let tries=0;tries<100&&!a;tries++)a=E.move(s,occupied[r(occupied.length)],free[r(free.length)]);
   if(!a)for(const f of occupied){for(const g of free){a=E.move(s,f,g);if(a)break;}if(a)break;}
   assert.ok(a);assert.equal(a.state.moves,s.moves+1);assert.equal(a.state.score,s.score+a.cleared.length*10);assert.equal(a.state.board.filter(Boolean).length,s.board.filter(Boolean).length+a.added-a.cleared.length);assert.equal(E.lines(a.state.board,s.n,s.length).length,0);assert.ok(a.state.board.every(v=>v>=0&&v<=s.colours));if(a.freeTurn)assert.equal(a.added,0);s=a.state;}
  assert.notEqual(s.result,'playing');total+=n;
 }assert.ok(total>1000);
});
test('оторванные шарики: независимое геометрическое распространение от потолка',()=>{
 const r=E.rng(777);for(let t=0;t<400;t++){const s=E.beginShooter(t+1),o=t%2,rows=Array.from({length:12},(_,i)=>Array.from({length:(i+o)%2?8:9},()=>r(3)?0:1));const points=rows.flatMap((a,i)=>a.flatMap((v,j)=>v?[[i,j,1+2*j+(i+o)%2,1+i*Math.sqrt(3)]]:[]));const reached=new Set(points.filter(p=>p[0]===0).map(p=>p[0]+','+p[1]));let change=true;while(change){change=false;for(const p of points)if(!reached.has(p[0]+','+p[1])&&points.some(q=>reached.has(q[0]+','+q[1])&&Math.hypot(p[2]-q[2],p[3]-q[3])<2.01)){reached.add(p[0]+','+p[1]);change=true;}}assert.deepEqual(E.hanging(rows,o),points.filter(p=>!reached.has(p[0]+','+p[1])).map(p=>p.slice(0,2)));}
});
test('40 задач тренажёра и 8 печатных с единственным ходом',()=>{
 for(const e of [...E.exercises(40),...E.exercises(8,9,5,7,100)]){const wins=E.winningMoves(e.board,e.n,e.length);assert.equal(wins.length,1);assert.ok(E.road(e.board,e.n,wins[0].from,wins[0].to));assert.ok(wins[0].count>=e.length);}
});
test('спокойный режим не добавляет шарики и начинается с 35',()=>{
 for(let seed=1;seed<30;seed++){let s=E.begin('calm',seed);assert.equal(s.board.filter(Boolean).length,35);assert.equal(E.lines(s.board,9,5).length,0);const h=E.hint(s);if(h){const n=E.move(s,h.from,h.to);assert.equal(n.added,0);}}
});
test('отмена, сохранение, отдельные игры и проверка повреждённой истории',()=>{
 const games={},records={small:0,normal:0,calm:0,shooter:0};for(const mode of ['small','normal','calm','shooter']){let g=mode==='shooter'?E.createShooter(5):E.create(mode,5),a;if(mode==='shooter')a=E.playShooter(g,30);else{const h=E.hint(g.state);a=E.play(g,h.from,h.to);}assert.deepEqual((mode==='shooter'?E.undoShooter(a):E.undo(a)).state,g.state);games[mode]={...a,elapsed:250};}
 const data={version:1,active:'normal',games,records},decoded=E.deserialize(E.serialize(data));for(const k in games)assert.deepEqual(decoded.games[k].state,games[k].state);assert.equal(decoded.games.normal.elapsed,250);const broken=JSON.parse(E.serialize(data));broken.games.normal.history=[[0,999]];assert.equal(E.deserialize(JSON.stringify(broken)),null);
});
test('прицел не выходит за стены, место присоединения допустимо',()=>{
 for(let seed=1;seed<=20;seed++){let s=E.beginShooter(seed);for(let a=-70;a<=70;a+=5){const t=E.trajectory(s,a);assert.ok(t.points.every(([x,y])=>x>=1-1e-7&&x<=17+1e-7&&y>=1-1e-7&&y<=22.6+1e-7));if(t.target){assert.equal(s.rows[t.target[0]][t.target[1]],0);if(t.hit)assert.ok(E.hexNeighbors(s.rows,s.offset,...t.hit).some(x=>x.join()===t.target.join()));else assert.equal(t.target[0],0);}}}
});
test('начальный номер и повтор, неверные ходы',()=>{assert.deepEqual(E.begin('normal',42),E.begin('normal',42));assert.deepEqual(E.beginShooter(42),E.beginShooter(42));assert.throws(()=>E.begin('normal',0));assert.equal(E.move(E.begin('normal',42),0,999),null);assert.equal(E.shoot(E.beginShooter(42),90),null);});
test('три лабиринта: единственный путь и семь схем приёмов',async()=>{
 const {WAVES,TIPS}=await import('../site/js/engine/igshar-tips.js');
 for(const e of WAVES){let paths=0;const visit=(i,seen)=>{if(i===e.to){paths++;return;}for(const j of E.adjacent(7,i))if(!e.a[j]&&!seen.has(j)){seen.add(j);visit(j,seen);seen.delete(j);}};visit(e.from,new Set([e.from]));assert.equal(paths,1);assert.deepEqual(E.road(e.a,7,e.from,e.to),e.path);}
 for(const [i,t] of TIPS.entries())if(t.path.length){const a=t.board.slice(),from=t.path[0],to=t.path.at(-1);assert.deepEqual(E.road(a,t.n,from,to),t.path);a[to]=a[from];a[from]=0;assert.equal(E.lines(a,t.n,5).length,i===2?9:i===0?0:5);}
 assert.equal((81-3)/3,26);assert.equal(Math.ceil((49-3)/3),16);
});
