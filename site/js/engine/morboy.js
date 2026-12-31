export const BUKVY='АБВГДЕЖЗИК';
export const FLOT=Object.freeze([4,3,3,2,2,2,1,1,1,1]);
export const MAL=Object.freeze([3,2,2,1,1]);
export const koord=(i,n=10)=>BUKVY[i%n]+(Math.floor(i/n)+1);
export const pustoe=n=>Array(n*n).fill(0);
export function sosedi(i,n=10){
 const r=Math.floor(i/n),c=i%n,out=[];
 for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if((dx||dy)&&r+dy>=0&&r+dy<n&&c+dx>=0&&c+dx<n)out.push((r+dy)*n+c+dx);
 return out;
}
export function kletki(i,len,vertical,n=10){
 if(!Number.isInteger(i)||i<0||i>=n*n)return [];
 if(vertical?Math.floor(i/n)+len>n:i%n+len>n)return [];
 return Array.from({length:len},(_,j)=>i+j*(vertical?n:1));
}
export const mozhno=(ships,cells,n=10)=>cells.length>0&&cells.every(i=>!ships.some(s=>s.some(j=>i===j||sosedi(i,n).includes(j))));
export function rasstanovka(fleet=FLOT,n=10,rng=Math.random){
 const all=fleet.map(len=>Array.from({length:n*n},(_,i)=>[kletki(i,len,false,n),...(len>1?[kletki(i,len,true,n)]:[])]).flat().filter(c=>c.length));
 const placed=[];
 function step(k){
  if(k===fleet.length)return true;
  const a=all[k].slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
  for(const cells of a)if(mozhno(placed,cells,n)){placed.push(cells);if(step(k+1))return true;placed.pop();}
  return false;
 }
 if(!step(0))throw Error('Корабли не помещаются.');return placed;
}
// Поле знаний: 0 неизвестно, 1 мимо, 2 ранен, 3 убит.
export const ostalos=(ships,view)=>ships.filter(s=>!s.every(i=>view[i]===3)).length;
export function hod(ships,view,i,n=10){
 if(!Number.isInteger(i)||i<0||i>=n*n||view[i]!==0)return {rez:'Уже проверено',view:[...view],valid:false};
 const next=[...view],ship=ships.find(s=>s.includes(i));
 if(!ship){next[i]=1;return {rez:'Мимо',view:next,valid:true};}
 next[i]=2;
 if(!ship.every(j=>next[j]===2))return {rez:'Ранен',view:next,valid:true};
 for(const j of ship){next[j]=3;for(const k of sosedi(j,n))if(next[k]===0&&!ship.includes(k))next[k]=1;}
 return {rez:'Убит',view:next,valid:true,dlina:ship.length};
}
// Программа компьютера получает ТОЛЬКО открытые клетки и длины оставшихся кораблей.
export function protivnik(view,remaining,level='normal',rng=Math.random,n=10){
 const unknown=view.map((x,i)=>x===0?i:-1).filter(i=>i>=0);
 if(!unknown.length)return -1;
 const choose=a=>a[Math.floor(rng()*a.length)];
 if(level==='easy')return choose(unknown);
 const hits=view.map((x,i)=>x===2?i:-1).filter(i=>i>=0);
 if(level==='normal'){
  if(hits.length){const options=unknown.filter(i=>hits.some(h=>Math.abs(Math.floor(i/n)-Math.floor(h/n))+Math.abs(i%n-h%n)===1));if(options.length)return choose(options);}
  return choose(unknown);
 }
 const weight=pustoe(n);
 for(const len of remaining)for(let i=0;i<n*n;i++)for(const v of len===1?[false]:[false,true]){
  const cells=kletki(i,len,v,n);if(!cells.length||cells.some(j=>view[j]===1||view[j]===3))continue;
  if(hits.length&&!hits.some(j=>cells.includes(j)))continue;
  if(cells.some(j=>sosedi(j,n).some(k=>view[k]===2&&!cells.includes(k))))continue;
  for(const j of cells)if(view[j]===0)weight[j]++;
 }
 const max=Math.max(...unknown.map(i=>weight[i]));
 return choose(unknown.filter(i=>weight[i]===max));
}
export function ubirat(remaining,len){const p=remaining.indexOf(len);return p<0?[...remaining]:remaining.filter((_,i)=>i!==p);}
export function chisla(ships,n){const a=ships.flat();return {rows:Array.from({length:n},(_,r)=>a.filter(i=>Math.floor(i/n)===r).length),cols:Array.from({length:n},(_,c)=>a.filter(i=>i%n===c).length)};}
// Решатель головоломки. Перебирает корабли по убыванию длины; одинаковые длины
// перечисляются в порядке индексов, чтобы один флот не считался несколько раз.
export function resheniya({n=6,fleet=MAL,rows,cols,water=[],ship=[]},limit=2){
 const poss=Array.from(new Set(fleet),len=>[len,Array.from({length:n*n},(_,i)=>[kletki(i,len,false,n),...(len>1?[kletki(i,len,true,n)]:[])]).flat().filter(c=>c.length&&!c.some(i=>water.includes(i)))]);
 const map=new Map(poss),rs=[...rows],cs=[...cols],placed=[],result=[];
 function search(k,start){
  if(result.length>=limit)return;
  if(k===fleet.length){if(rs.every(x=>x===0)&&cs.every(x=>x===0)&&ship.every(i=>placed.some(s=>s.includes(i))))result.push(placed.map(s=>[...s]));return;}
  const len=fleet[k],choices=map.get(len);
  for(let j=start;j<choices.length;j++){
   const cells=choices[j];if(!mozhno(placed,cells,n))continue;
   for(const i of cells){rs[Math.floor(i/n)]--;cs[i%n]--;}
   if(rs.every(x=>x>=0)&&cs.every(x=>x>=0)){
    placed.push(cells);search(k+1,fleet[k+1]===len?j+1:0);placed.pop();
   }
   for(const i of cells){rs[Math.floor(i/n)]++;cs[i%n]++;}
   if(result.length>=limit)return;
  }
 }
 search(0,0);return result;
}
export function seed(n){return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
