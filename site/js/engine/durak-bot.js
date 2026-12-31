import {view,suit,rank,pack,beats,random} from './durak.js';
const strength=(c,t)=>rank(c)+(suit(c)===t?20:0);
function chooseRandom(v,ms){let n=1729+v.round*7919+v.p*104729+v.table.length*601;for(const c of v.hand)n=(Math.imul(n,31)+c)>>>0;return ms[random(n)()%ms.length];}
export function decide(v,level='normal'){
 const ms=v.legal;if(!ms.length)return null;
 const play=ms.filter(m=>m.t!=='pass'&&m.t!=='take');
 if(level==='simple'){
  if(!play.length)return ms[0];
  // Beginner plays a random legal card. Sometimes declines an optional throw.
  if((v.phase==='attack'||v.phase==='take')&&v.table.length&&chooseRandom(v,[0,1,2])===0)return ms.find(m=>m.t==='pass')??play[0];
  return chooseRandom(v,play);
 }
 const {trump:t,hand:h,table}=v,counts=v.counts,remaining=counts.filter((n,i)=>i!==v.p&&n>0);
 const unknown=pack(v.n).filter(c=>!h.includes(c)&&!v.discard.includes(c)&&!table.some(q=>q.a===c||q.b===c));
 const cheapest=play.slice().sort((a,b)=>strength(a.c,t)-strength(b.c,t))[0];
 if(!play.length)return ms[0];
 if(v.phase==='defend'){
  const tr=play.filter(m=>m.t==='transfer').sort((a,b)=>strength(a.c,t)-strength(b.c,t));
  const bt=play.filter(m=>m.t==='beat').sort((a,b)=>strength(a.c,t)-strength(b.c,t));
  if(tr.length&&(!bt.length||level==='strong'&&strength(tr[0].c,t)<=strength(bt[0].c,t)+4))return tr[0];
  if(!bt.length)return tr[0]??ms.find(m=>m.t==='take');
  if(level==='strong'){
   const c=bt[0].c,attack=table[bt[0].i].a;
   // Save trump for stronger attacks, except when the opponent is nearly out or the stock is empty.
   if(v.stockCount>3&&table.length<=2&&suit(c)===t&&suit(attack)!==t&&rank(attack)<=6&&rank(c)>=9&&h.length>=3&&remaining.every(n=>n>=3))return ms.find(m=>m.t==='take');
   const sameRank=h.filter(x=>rank(x)===rank(c)).length;
   if(v.stockCount>8&&table.length===1&&rank(c)>=11&&suit(c)!==t&&rank(attack)<=6&&sameRank>=2&&h.length>=5)return ms.find(m=>m.t==='take');
  }
  return bt[0];
 }
 if(v.table.length===0){
  if(level==='normal')return cheapest;
  const scored=play.map(m=>{
   const c=m.c,duplicates=h.filter(x=>rank(x)===rank(c)).length-1,beater=unknown.filter(x=>beats(c,x,t)).length;
   let score=-strength(c,t)+duplicates*2.5;
   if(!v.stockCount)score+=Math.max(0,9-beater)*3.0+(h.length<=2?strength(c,t)*.5:0);
   return {m,score};
  }).sort((a,b)=>b.score-a.score);
  return scored[0].m;
 }
 const pass=ms.find(m=>m.t==='pass');
 if(v.phase==='take'){
  if(!v.stockCount||suit(cheapest.c)!==t||h.length===1)return cheapest;
  return pass??cheapest;
 }
 // Against a defended table: put cheap cards in; don't waste useful trumps when several cards remain.
 if(level==='strong'){
  const weakness=counts[v.defender];
  if(!v.stockCount&&h.length<=2)return cheapest;
  if(!v.stockCount&&weakness<=1)return cheapest;
  if(suit(cheapest.c)===t&&rank(cheapest.c)>=7&&h.length>2&&weakness>1)return pass??cheapest;
  if(v.stockCount>0&&rank(cheapest.c)>=11&&h.length>3&&weakness>2)return pass??cheapest;
 }
 if(level==='normal'&&suit(cheapest.c)===t&&rank(cheapest.c)>=10&&h.length>3)return pass??cheapest;
 return cheapest;
}
export const bot=(s,level='normal')=>decide(view(s),level);
