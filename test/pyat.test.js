import test from 'node:test';
import assert from 'node:assert/strict';
import {goal,shuffle,validBoard,solvable,parity,move,solve,training,won,newGame,play,undo,restore} from '../site/js/engine/pyat.js';
let x=20270101;
const rand=()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/2**32);
const pick=n=>Math.floor(rand()*n);
function adj(a,b,w){return Math.abs(Math.floor(a/w)-Math.floor(b/w))+Math.abs(a%w-b%w)===1;}
function apply(a,w,steps){let b=a.slice();for(const i of steps){const z=b.indexOf(0);assert.ok(adj(z,i,w));[b[z],b[i]]=[b[i],b[z]];}return b;}
function perm(n){const a=Array.from({length:n},(_,i)=>i);for(let i=n-1;i>0;i--){const j=pick(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
// Независимый обход: ключи из цифр, позиция пустой клетки через indexOf, без арифметического кода состояния.
function bfs(){
 const root='123456780',d=new Map([[root,0]]),q=[root];
 for(let k=0;k<q.length;k++){
  const s=q[k],i=s.indexOf('0'),v=d.get(s);
  for(let j=0;j<9;j++)if(adj(i,j,3)){
   const a=s.split('');[a[i],a[j]]=[a[j],a[i]];const t=a.join('');
   if(!d.has(t)){d.set(t,v+1);q.push(t);}
  }
 }
 return d;
}
test('3×3: полный независимый BFS, 181440 раскладов, 500 кратчайших решений',()=>{
 const d=bfs();assert.equal(d.size,181440);let max=0;for(const v of d.values())max=Math.max(max,v);assert.equal(max,31);
 for(let i=0;i<500;i++){
  const a=shuffle(3,3,pick(2**32)),r=solve(a,3,3);
  assert.equal(r.moves.length,d.get(a.join('')));assert.deepEqual(apply(a,3,r.moves),goal(3,3));
 }
});
test('4×4: 300 случайных полных решений',()=>{
 for(let i=0;i<300;i++){
  const a=shuffle(4,4,pick(2**32)),r=solve(a,4,4);
  assert.deepEqual(apply(a,4,r.moves),goal(4,4));
  assert.ok(r.stages.every((s,j)=>s.end>s.start&&s.end<=r.moves.length&&s.start===(j?r.stages[j-1].end:0)));
 }
});
test('5000 произвольных раскладов: чётность независимо через циклы и цвет пустой клетки',()=>{
 const dims=[[3,3],[4,3],[4,4],[5,5],[6,6]],orders=['normal','snake','spiral'];
 for(let i=0;i<5000;i++){
  const [w,h]=dims[i%dims.length],target=goal(w,h,orders[i%3]),a=perm(w*h);
  const pos=target.map((_,k)=>target.indexOf(a[k])),visited=new Set();let cycles=0;
  for(let k=0;k<pos.length;k++){if(visited.has(k))continue;cycles++;let j=k;while(!visited.has(j)){visited.add(j);j=pos[j];}}
  const blank=a.indexOf(0),z=target.indexOf(0),distance=Math.abs(blank%w-z%w)+Math.abs(Math.floor(blank/w)-Math.floor(z/w));
  assert.equal(solvable(a,w,h,target),(a.length-cycles)%2===distance%2);
 }
});
test('Целый ряд равносилен последовательным ходам одиночных фишек',()=>{
 for(let i=0;i<500;i++){
  const w=3+i%4,h=w,a=shuffle(w,h,i),z=a.indexOf(0);
  const choices=Array.from({length:a.length},(_,j)=>j).filter(j=>j!==z&&(j%w===z%w||Math.floor(j/w)===Math.floor(z/w)));
  const q=choices[pick(choices.length)],r=move(a,w,h,q);
  assert.deepEqual(r.board,apply(a,w,r.steps));assert.equal(r.steps.at(-1),q);
  assert.equal(r.steps.length,Math.abs(q%w-z%w)+Math.abs(Math.floor(q/w)-Math.floor(z/w)));
  let b=a;for(const j of r.steps){const t=move(b,w,h,j);assert.equal(t.steps.length,1);b=t.board;}assert.deepEqual(b,r.board);
 }
});
test('Все пять размеров и три порядка: решаемость, сохранение порядка, повторы номера',()=>{
 for(const [w,h] of [[3,3],[4,3],[4,4],[5,5],[6,6]])for(const order of ['normal','snake','spiral'])for(let k=0;k<5;k++){
  const a=shuffle(w,h,9876543+k,order),t=goal(w,h,order);assert.deepEqual(a,shuffle(w,h,9876543+k,order));assert.ok(validBoard(t,w,h));assert.ok(!won(a,t));assert.ok(solvable(a,w,h,t));const r=solve(a,w,h,t);assert.deepEqual(apply(a,w,r.moves),t);
 }
});
test('Задача 14–15: обмен двух фишек при неизменной пустой клетке невозможен',()=>{
 const a=goal(4,4);[a[13],a[14]]=[a[14],a[13]];assert.equal(parity(a,4,4).inversions,1);assert.equal(solvable(a,4,4),false);assert.throws(()=>solve(a,4,4),/не собирается/);
});
test('Тренажёр последних строк: 10 уникальных положений, верхние строки на месте',()=>{
 const a=training(),t=goal(4,4);assert.equal(a.length,10);assert.equal(new Set(a.map(x=>x.join(','))).size,10);
 for(const b of a){assert.deepEqual(b.slice(0,8),t.slice(0,8));assert.ok(!won(b,t));assert.deepEqual(apply(b,4,solve(b,4,4).moves),t);}
});
test('Сохранение, проверка цепочки и отмена без мутаций',()=>{
 for(let i=0;i<40;i++){
  let s=newGame(4,4,i);const old=s;
  for(let k=0;k<50;k++){
   const z=s.board.indexOf(0),choices=Array.from({length:16},(_,j)=>j).filter(j=>adj(z,j,4));
   const before=s;const t=play(s,choices[pick(choices.length)]);assert.deepEqual(restore(JSON.parse(JSON.stringify(t))),t);
   if(t!==s&&k%3===0){const u=undo(t);assert.deepEqual(u.board,before.board);assert.equal(u.moves,before.moves);}
   s=t;
  }
  assert.equal(old.moves,0);assert.equal(restore({...s,moves:s.moves+1}),null);assert.equal(restore({...s,board:Array(16).fill(0)}),null);
 }
});
test('Неверный ввод: лишняя/пропущенная фишка, неправильный размер, уже собранная доска',()=>{
 assert.throws(()=>goal(2,2));assert.throws(()=>parity(Array(9).fill(0),3,3));assert.deepEqual(solve(goal(3,3),3,3).moves,[]);
 const t=goal(3,3),r=move(t,3,3,0);assert.deepEqual(r.steps,[]);assert.deepEqual(r.board,t);
});
