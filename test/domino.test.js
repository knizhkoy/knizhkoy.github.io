import {test} from 'node:test';
import {listChasti,kostiChasti} from '../site/js/engine/domino-risunok.js';
import {shirina} from '../site/js/engine/shirina.js';
import assert from 'node:assert/strict';
import {kosti,nomer,ochki,shtraf,polnayaCep,tiles,STILY,RAZMERY,razlozhit,umnozhenie,slozhenie,novayaRazdacha,koncy,hody,postavit,vzyat,propustit,hodKompyutera,hodBot,novyyRaund,ZADACHI} from '../site/js/engine/domino.js';
const rngSeed=(seed)=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
test('28 и 10 неповторяющихся костей; 168 точек',()=>{
 for(const max of [3,6]){
  const b=kosti(max);assert.equal(b.length,(max+1)*(max+2)/2);assert.equal(new Set(b.map(nomer)).size,b.length);
  for(let n=0;n<=max;n++)assert.equal(b.flat().filter(v=>v===n).length,max+2);
  assert.equal(ochki(b),max*(max+1)*(max+2)/2);
 }
 const route=polnayaCep();assert.equal(route.length,29);assert.equal(route[0],route[28]);assert.equal(new Set(route.slice(1).map((v,i)=>nomer([v,route[i]]))).size,28);
 assert.throws(()=>kosti(5));assert.equal(shtraf([[0,0],[6,6],[3,5]]),83);
});
test('все виды, размеры и раскладки без наложений',()=>{
 for(const [mode] of [...STILY,['kids'],['mixed']])for(const max of [3,6])for(const w of RAZMERY){
  if(mode==='kids'&&max===6)continue;
  const all=tiles(mode,max);const pages=razlozhit(all,w);
  assert.equal(pages.flat().length,all.length);
  for(const p of pages)for(const a of p){
   assert.ok(a.x>=12&&a.y>=34&&a.x+a.w<=198.000001&&a.y+a.h<=270.000001);
   assert.equal(a.w,2*a.h);
   for(const b of p)if(a!==b)assert.ok(a.x+a.w<=b.x+1e-6||b.x+b.w<=a.x+1e-6||a.y+a.h<=b.y+1e-6||b.y+b.h<=a.y+1e-6);
  }
 }
});
function proveUnique(t){
 const start=t.find(x=>x[0].value==='Старт');let c=start,used=new Set([c]);
 while(c[1].value!=='Финиш'){
  const [a,op,b]=c[1].value.split(' ');const value=op==='·'?Number(a)*Number(b):Number(a)+Number(b);
  const possible=t.filter(x=>!used.has(x)&&Number(x[0].value)===value);assert.equal(possible.length,1);
  c=possible[0];used.add(c);
 }
 assert.equal(used.size,t.length);
}
test('единственная цепочка для каждого множителя 2–9 и все 64 произведения',()=>{
 for(let m=2;m<=9;m++){const t=umnozhenie(m);proveUnique(t);assert.deepEqual(t.map(x=>x[1].value).filter(x=>x.includes('·')).sort(),Array.from({length:8},(_,i)=>m+' · '+(i+2)).sort());}
 proveUnique(slozhenie());assert.throws(()=>umnozhenie(10));
});
test('раздача, чужие кости не раскрываются при выборе хода',()=>{
 for(let seed=0;seed<50;seed++){const s=novayaRazdacha(rngSeed(seed));assert.deepEqual(s.hands.map(h=>h.length),[7,7]);assert.equal(s.bazaar.length,14);
  assert.equal(new Set([...s.hands.flat(),...s.bazaar].map(nomer)).size,28);
  const h=[[1,4],[3,5],[0,0]],e=[4,5],a=hodKompyutera(h,e);
  const s1={...s,hands:[[[4,4]],h],bazaar:[[5,5]]},s2={...s,hands:[[[5,5]],h],bazaar:[[4,4]]};
  assert.deepEqual(a,hodKompyutera(s1.hands[1],e));assert.deepEqual(a,hodKompyutera(s2.hands[1],e));assert.deepEqual(a,{index:1,side:'right'});
  const forbidden=new Proxy([], {get(){throw Error('Компьютер прочитал чужую руку или базар');}});
  const hidden={...s,hands:[forbidden,h],bazaar:forbidden,chain:[[4,5]],turn:1};
  const next=hodBot(hidden);assert.deepEqual(next.chain,[[4,5],[5,3]]);assert.equal(next.hands[1].length,2);
 }
});
const state=(hands,bazaar,chain,turn=0,scores=[0,0])=>({hands,bazaar,chain,turn,scores,passes:0,starter:turn,result:null});
test('две стороны цепочки, разворот кости, неверный ход',()=>{
 const s=state([[[1,3],[4,6],[2,2]],[[0,1]]],[],[[3,4]]);
 assert.deepEqual(hody(s.hands[0],koncy(s.chain)),[{index:0,side:'left'},{index:1,side:'right'}]);
 assert.deepEqual(postavit(s,0,'left').chain,[[1,3],[3,4]]);
 assert.deepEqual(postavit(s,1,'right').chain,[[3,4],[4,6]]);
 assert.throws(()=>postavit(s,2,'left'));assert.equal(s.hands[0].length,3);
});
test('базар: взять можно только без хода, пропуск только при пустом базаре',()=>{
 const s=state([[[1,2]],[[0,0]]],[[4,1],[5,6]],[[3,4]]);
 assert.throws(()=>propustit(s));const n=vzyat(s);assert.equal(n.hands[0].length,2);assert.deepEqual(n.bazaar,[[5,6]]);assert.throws(()=>vzyat(n));assert.throws(()=>propustit(n));
});
test('рыба, ничья, начисление штрафа и 101',()=>{
 let s=state([[[0,1]],[[4,5]]],[],[[2,3]],0,[0,95]);
 s=propustit(propustit(s));assert.deepEqual(s.result,{fish:true,winner:0,points:[1,9],matchLoser:1});assert.deepEqual(s.scores,[0,104]);
 assert.deepEqual(novyyRaund(s,rngSeed(2)).scores,[0,0]);
 const t=propustit(propustit(state([[[0,4]],[[1,3]]],[],[[2,5]])));
 assert.equal(t.result.winner,null);assert.deepEqual(t.scores,[0,0]);
});
test('победа при выходе и новый раунд',()=>{
 const s=postavit(state([[[3,4]],[[0,6],[5,5]]],[],[[1,3]],0,[4,8]),0,'right');
 assert.deepEqual(s.scores,[4,24]);assert.equal(s.result.winner,0);assert.equal(novyyRaund(s,rngSeed(2)).turn,0);
});
test('500 полных раздач: корректность каждого перехода и сохранность всех костей',()=>{
 let blocked=0;
 for(let seed=1;seed<=500;seed++){
  const rng=rngSeed(seed);let s=novayaRazdacha(rng),n=0;
  while(!s.result&&n++<150){
   if(s.turn===1)s=hodBot(s);
   else{const m=hody(s.hands[0],koncy(s.chain));s=m.length?postavit(s,m[0].index,m[0].side):s.bazaar.length?vzyat(s):propustit(s);}
   assert.equal(new Set([...s.hands.flat(),...s.bazaar,...s.chain].map(nomer)).size,28);
   assert.equal([...s.hands.flat(),...s.bazaar,...s.chain].length,28);
   for(let i=1;i<s.chain.length;i++)assert.equal(s.chain[i-1][1],s.chain[i][0]);
  }
  assert.ok(s.result);if(s.result.fish)blocked++;
 }
 assert.ok(blocked>0);
});
test('числа задач страницы',()=>assert.deepEqual(ZADACHI.map(x=>Number(x[1])),[4*5/2,6+1,[[2,6],[3,5],[4,4]].filter(t=>t.includes(1)||t.includes(5)).length,0+4+2+5+6+6,28-7*4]));

test('текст на каждом генерируемом листе в пределах 180 мм и костей',()=>{
 for(const [mode] of STILY)for(const max of [3,6])for(const w of RAZMERY){
  const all=razlozhit(tiles(mode,max),w);
  all.forEach((page,i)=>{
   const parts=listChasti(page,i+1,all.length);
   for(const q of parts)if(q.t){const width=shirina(q.t,q.size,true);assert.ok(width<=180&&q.x-width/2>=12&&q.x+width/2<=198&&q.size>=4.2);}
   for(const a of page)for(const q of kostiChasti(a))if(q.t){const width=shirina(q.t,q.size,true);const left=q.x<a.x+a.h?a.x:a.x+a.h;assert.ok(q.x-width/2>=left&&q.x+width/2<=left+a.h);}
  });
 }
});
