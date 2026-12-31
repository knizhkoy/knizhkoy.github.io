import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as E from '../site/js/engine/pasy.js';
import {VERIFIED} from '../site/js/engine/pasy-slova.js';
import {boardMarkup} from '../site/js/engine/pasy-vid.js';
const R=c=>1+c%13,S=c=>Math.floor((c%52)/13),last=a=>a[a.length-1];
function all(s){if(s.type==='clock')return s.piles.concat(s.placed).flat().concat(s.hand===null?[]:[s.hand]);if(s.type==='accordion')return s.piles.flat();return s.cols.concat(s.home).flat().concat(s.stock,s.waste||[]);}
function independent(s,a,n){
 assert.ok(n);assert.equal(n.moves,s.moves+1);
 const size=s.type==='thieves'?104:52;assert.deepEqual(all(n).sort((a,b)=>a-b),Array.from({length:size},(_,i)=>i));
 if(s.type==='clock'){assert.equal(a.length,1);assert.equal(a[0],R(s.hand)-1);assert.equal(n.placed[a[0]].at(-1),s.hand);assert.equal(n.hand,s.piles[a[0]].length?last(s.piles[a[0]]):null);return;}
 if(s.type==='accordion'){const [i,j]=a;assert.ok(i-j===1||i-j===3);const x=last(s.piles[i]),y=last(s.piles[j]);assert.ok(R(x)===R(y)||S(x)===S(y));assert.deepEqual(n.piles[j],s.piles[j].concat(s.piles[i]));assert.equal(n.piles.length,s.piles.length-1);return;}
 if(a.length===1){assert.equal(a[0],'d');assert.ok(s.stock.length);if(s.type==='thieves'){assert.equal(n.stock.length,s.stock.length-1);assert.equal(last(n.waste),s.stock[0]);}else{assert.equal(s.type,'scorpion');assert.equal(s.stock.length,3);assert.equal(n.stock.length,0);for(let i=0;i<3;i++)assert.equal(last(n.cols[i]),s.stock[i]);}return;}
 const [src,c,i,d,j]=a;let list;
 if(src==='c'){assert.ok(i>=(s.down?.[c]||0));list=s.cols[c].slice(i);if(s.type==='thieves'||s.type==='calc')assert.equal(list.length,1);assert.deepEqual(n.cols[c],s.cols[c].slice(0,i));if(s.down&&n.cols[c].length)assert.equal(n.down[c],Math.min(s.down[c],n.cols[c].length-1));}
 else if(src==='w'){assert.equal(s.type,'thieves');list=[last(s.waste)];assert.deepEqual(n.waste,s.waste.slice(0,-1));}
 else{assert.equal(src,'d');assert.equal(s.type,'calc');list=[s.stock[0]];assert.deepEqual(n.stock,s.stock.slice(1));}
 assert.ok(list.length);const x=list[0];
 if(d==='h'){assert.equal(list.length,1);assert.ok(s.home[j].length<13);if(s.type==='calc'){let want=(j+1)*(s.home[j].length+1);while(want>13)want-=13;assert.equal(R(x),want);}else{assert.equal(R(x),s.home[j].length+1);assert.equal(S(x),j%4);}assert.deepEqual(n.home[j],s.home[j].concat(list));}
 else{assert.equal(d,'c');assert.ok(src!=='c'||c!==j);if(s.type==='calc')assert.equal(src,'d');else if(s.cols[j].length){const y=last(s.cols[j]);assert.equal(R(x)+1,R(y));assert.ok(s.type==='yukon'?(S(x)<2)!==(S(y)<2):S(x)===S(y));}else if(s.type!=='thieves')assert.equal(R(x),13);assert.deepEqual(n.cols[j],s.cols[j].concat(list));}
}
for(const t of E.TYPES){
 test(t+': 40 подтверждённых номеров, независимая проверка каждого хода',()=>{const cert=JSON.parse(fs.readFileSync(new URL('./pasy-solutions-'+t+'.json',import.meta.url),'utf8'));assert.equal(cert.length,40);assert.deepEqual(cert.map(x=>x[0]),VERIFIED[t]);assert.equal(new Set(VERIFIED[t]).size,40);for(const [seed,actions] of cert){let s=E.start(t,seed);for(const a of actions){const n=E.apply(s,a);independent(s,a,n);s=n;}assert.ok(E.won(s),t+' '+seed);}});
 test(t+': 500 случайных партий, законность, карты, отмена и сохранение',()=>{const r=E.rng(123456);for(let i=0;i<500;i++){const seed=1+r(3999999998),a=E.attempt(t,seed);let g=a;let prev=null;const seen=new Set();for(let step=0;step<100;step++){const opt=E.moves(g.state);if(!opt.length)break;let m=opt[r(opt.length)];const p=E.play(g,m);independent(g.state,m,p.state);prev=g;g=p;assert.equal(E.apply(g.state,['invalid']),null);seen.add(E.key(g.state));}if(prev){assert.deepEqual(E.undo(g).state,prev.state);assert.deepEqual(E.replay(t,seed,g.actions),g.state);}
 const games=Object.fromEntries(E.TYPES.map(k=>[k,E.attempt(k,k===t?seed:1)])),stats=E.emptyStats();games[t]={...g,elapsed:123,reported:E.won(g.state)};stats[t]={started:1,won:Number(E.won(g.state))};const data={active:t,verified:true,games,stats};const decoded=E.deserialize(E.serialize(data));assert.ok(decoded);assert.deepEqual(decoded.games[t].state,g.state);assert.equal(decoded.games[t].elapsed,123);
 }});
}
