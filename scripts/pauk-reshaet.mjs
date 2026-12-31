// Воспроизводимый решатель для отбора номеров одной масти. Результат – JSONL [номер, ходы].
// node scripts/pauk-reshaet.mjs 0 125 4 > part0.jsonl (четыре непересекающихся части 0–3).
import {startGame,possibleMoves,applyAction,score,searchKey,canDeal} from '../site/js/engine/pauk.js';
export function solve(seed,max=420){
 let s=startGame(seed,1),a=[],seen=new Set([searchKey(s)]);
 for(let i=0;i<max;i++){
  if(s.completed.length===8)return a;
  const opts=[];for(const m of possibleMoves(s)){
   if(m[1]===0&&s.columns[m[2]].cards.length===0)continue;
   const n=applyAction(s,m),key=searchKey(n);if(!seen.has(key))opts.push({m,n,key,v:score(n)});
  }
  opts.sort((a,b)=>b.v-a.v);let z=opts[0];
  if((!z||z.v<score(s)-70)&&canDeal(s)){const n=applyAction(s,['d']);z={m:['d'],n,key:searchKey(n)};}
  if(!z){if(canDeal(s)){const n=applyAction(s,['d']);z={m:['d'],n,key:searchKey(n)};}else return null;}
  s=z.n;a.push(z.m);seen.add(z.key);
 }
 return null;
}
if(process.argv[2]!==undefined){
 const part=Number(process.argv[2]),need=Number(process.argv[3]??125),step=Number(process.argv[4]??4);if(!Number.isInteger(part)||part<0||part>=step||!Number.isInteger(need)||need<1||!Number.isInteger(step)||step<1)throw Error('Номер части 0…step-1, количество и шаг.');
 let wins=0;for(let seed=part+1;wins<need&&seed<=4294967295;seed+=step){const a=solve(seed);if(a){console.log(JSON.stringify([seed,a]));wins++;}}
 if(wins!==need)throw Error('Номера закончились.');
}
