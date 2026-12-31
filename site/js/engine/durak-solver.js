import {legal,step,same} from './durak.js';
const key=s=>JSON.stringify([s.hands,s.stock,s.table,s.attacker,s.defender,s.actor,s.phase,s.cap,s.eligible,s.passes]);
export function solve(s,limit=50000){
 let nodes=0;const memo=new Map(),path=new Set();
 function visit(s){
  if(s.phase==='over')return s.draw?0:s.loser===0?-1:1;
  if(++nodes>limit)return null;const k=key(s);if(memo.has(k))return memo.get(k);if(path.has(k))return null;path.add(k);
  let value=s.actor===0?-1:1,unknown=false;
  for(const m of legal(s)){const x=visit(step(s,m));if(x===null){unknown=true;continue;}value=s.actor===0?Math.max(value,x):Math.min(value,x);if(value===(s.actor===0?1:-1))break;}
  path.delete(k);if(unknown&&value!==(s.actor===0?1:-1))return null;memo.set(k,value);return value;
 }
 const moves=legal(s).map(m=>({m,value:visit(step(s,m))}));return {moves,nodes,winning:moves.filter(q=>q.value===1).map(q=>q.m),complete:moves.every(q=>q.value!==null)};
}
export function winningMove(s){const r=solve(s);return r.complete&&r.winning.length?r.winning[0]:null;}
