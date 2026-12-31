import test from 'node:test';
import assert from 'node:assert/strict';
import {LAYOUTS,allTypes,typeGroup,matches,deal,isFree,legalPairs,legal,takePair,hint,reshuffle,verifySolution,validState,rng} from '../site/js/engine/madzh.js';
import {simpleIcon,classicIcon,SIMPLE_NAMES,iconSvg} from '../site/js/engine/madzh-risunki.js';
// Независимая проверка позиции: прямоугольники пересекаются положительной площадью.
function free2(L,mask,id){
 const p=L.positions[id];if(!mask[id])return false;
 let above=false,left=false,right=false;
 for(const q of L.positions)if(mask[q.id]&&q.id!==id){
  const Y=Math.max(p.y,q.y)<Math.min(p.y+2,q.y+2),X=Math.max(p.x,q.x)<Math.min(p.x+2,q.x+2);
  if(Y&&X&&q.z>p.z)above=true;
  if(q.z===p.z&&Y){if(q.x+2===p.x)left=true;if(p.x+2===q.x)right=true;}
 }
 return !above&&(!left||!right);
}
const match2=(a,b)=>a===b||a>=34&&a<=37&&b>=34&&b<=37||a>=38&&a<=41&&b>=38&&b<=41;
function solve2(s){
 const L=LAYOUTS[s.key],m=s.mask.slice();
 for(const [a,b] of s.path){assert.notEqual(a,b);assert.ok(free2(L,m,a)&&free2(L,m,b));assert.ok(match2(s.tiles[a],s.tiles[b]));m[a]=m[b]=false;}
 assert.ok(m.every(x=>!x));
}
test('геометрия восьми раскладок без перекрытий на одном слое',()=>{
 assert.equal(Object.keys(LAYOUTS).length,8);assert.equal(LAYOUTS.mini.size,36);assert.equal(LAYOUTS.compact.size,72);assert.equal(LAYOUTS.turtle.size,144);
 for(const L of Object.values(LAYOUTS)){
  assert.ok(L.size%2===0&&L.size<=144);
  for(const p of L.positions){
   for(const q of L.positions)if(q.id!==p.id&&q.z===p.z)assert.ok(Math.abs(q.x-p.x)>=2||Math.abs(q.y-p.y)>=2);
   if(p.z)for(let x=p.x;x<p.x+2;x++)for(let y=p.y;y<p.y+2;y++)assert.ok(L.positions.some(q=>q.z===p.z-1&&q.x<=x&&x<q.x+2&&q.y<=y&&y<q.y+2),'опора '+L.key+' '+p.id);
  }
 }
});
test('1600 сдач – по 200 каждой раскладки, независимое полное решение и состав пар',()=>{
 for(const key of Object.keys(LAYOUTS))for(let seed=1;seed<=200;seed++){
  const s=deal(key,seed),counts=Array(36).fill(0);s.tiles.forEach(t=>counts[typeGroup(t)]++);
  assert.ok(counts.every(n=>n%2===0&&n<=4));assert.ok(validState(s));solve2(s);
  if(key==='turtle')assert.deepEqual(s.tiles.slice().sort((a,b)=>a-b),allTypes.slice().sort((a,b)=>a-b));
 }
});
test('номер расклада воспроизводится, разные номера меняются',()=>{
 for(const key of Object.keys(LAYOUTS)){assert.deepEqual(deal(key,657),deal(key,657));assert.notDeepEqual(deal(key,657).tiles,deal(key,658).tiles);}
});
test('цветы, сезоны, обычные одинаковые и разные',()=>{for(let a=0;a<42;a++)for(let b=0;b<42;b++)assert.equal(matches(a,b),match2(a,b));});
test('легальность всех ходов, неизменность исходного состояния',()=>{
 for(const key of Object.keys(LAYOUTS)){let s=deal(key,24),L=LAYOUTS[key];
 while(s.mask.some(Boolean)){
  for(const p of L.positions)assert.equal(isFree(L,s.mask,p.id),free2(L,s.mask,p.id));
  const pair=hint(s);assert.ok(pair);const old=s.mask.slice(),next=takePair(s,...pair);assert.ok(next);assert.deepEqual(s.mask,old);assert.equal(next.mask.filter(Boolean).length,s.mask.filter(Boolean).length-2);assert.equal(takePair(s,pair[0],pair[0]),null);s=next;
 }
 assert.equal(hint(s),null);
 }
});
test('перемешивание на разных стадиях сохраняет набор оставшихся костей и даёт решение',()=>{
 for(const key of Object.keys(LAYOUTS))for(let seed=0;seed<30;seed++){
  let s=deal(key,seed),moves=Math.floor(s.mask.length/6);
  for(let i=0;i<moves;i++)s=takePair(s,...s.path[0]);
  const before=s.tiles.filter((_,i)=>s.mask[i]).sort((a,b)=>a-b),r=reshuffle(s,seed+100);
  assert.ok(r);assert.deepEqual(r.mask,s.mask);assert.deepEqual(r.tiles.filter((_,i)=>r.mask[i]).sort((a,b)=>a-b),before);solve2(r);
 }
});
test('произвольные легальные ходы: если перемешивание удалось, оно не создаёт тупик',()=>{
 let returned=0;for(const key of Object.keys(LAYOUTS))for(let seed=0;seed<20;seed++){
  const random=rng(seed);let s=deal(key,seed),L=LAYOUTS[key];
  for(let i=0;i<10;i++){const p=legalPairs(L,s.tiles,s.mask);if(!p.length)break;s=takePair(s,...p[Math.floor(random()*p.length)]);}
  const r=reshuffle(s,seed+500);if(r){solve2(r);returned++;}
 }
 assert.ok(returned>100);
});
test('нет ложного хода и нет ложного успеха при единственной свободной кости',()=>{
 const s=deal('pyramid',99),L=LAYOUTS.pyramid,top=L.positions.find(p=>p.z===3),under=L.positions.find(p=>p.z===2&&p.x===top.x&&p.y===top.y),m=Array(L.size).fill(false);
 m[top.id]=m[under.id]=true;const tiles=s.tiles.slice();tiles[under.id]=tiles[top.id];
 const state={...s,mask:m,tiles,path:[]};assert.equal(isFree(L,m,under.id),false);assert.equal(legal(L,tiles,m,top.id,under.id),false);assert.equal(reshuffle(state,15),null);
});
test('проверка сохранения и все 36/42 рисунка',()=>{
 assert.equal(validState(null),false);assert.equal(validState({...deal('mini',1),mask:[true]}),false);
 assert.equal(SIMPLE_NAMES.length,36);assert.equal(new Set(SIMPLE_NAMES).size,36);
 for(let i=0;i<36;i++)assert.ok(iconSvg(simpleIcon(i)).includes('<path'));
 for(let i=0;i<42;i++)assert.ok(iconSvg(classicIcon(i)).includes('<path'));
});
