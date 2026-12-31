// Геометрия задана в половинах ширины/высоты кости. Кость занимает квадрат 2×2.
const rect=(x,y,w,h,z=0)=>Array.from({length:w*h},(_,i)=>({x:x+2*(i%w),y:y+2*Math.floor(i/w),z}));
const rows=(a,width)=>a.flatMap((n,y)=>rect(width-n,y*2,n,1));
const tbase=rows([12,8,10,12,12,10,8,12],12);
const turtle=[...tbase,{x:-2,y:7,z:0},{x:24,y:7,z:0},{x:26,y:7,z:0},...rect(6,2,6,6,1),...rect(8,4,4,4,2),...rect(10,6,2,2,3),{x:11,y:7,z:4}];
const butterfly=[
 ...[[0,3,9],[0,4,8],[1,4,7]].flatMap(([a,n,b],y)=>[...rect(2*a,2*y,n,1),...rect(2*b,2*y,n,1)]),
 ...rect(4,6,8,2),
 ...[[1,4,7],[0,4,8],[0,3,9]].flatMap(([a,n,b],i)=>[...rect(2*a,2*(i+5),n,1),...rect(2*b,2*(i+5),n,1)]),
 ...rect(4,2,2,4,1),...rect(16,2,2,4,1),...rect(4,4,2,2,2),...rect(16,4,2,2,2)
];
const defs=[
 ['mini','Маленькая', [...rect(0,0,6,5),...rect(2,2,3,2,1)]],
 ['compact','Компактная', [...rect(0,0,8,8),...rect(4,6,4,2,1)]],
 ['turtle','Черепаха',turtle],
 ['house','Дом',[...rows([2,4,6,8,8,8,8,8],8),...rect(4,6,4,4,1),...rect(6,8,2,2,2)]],
 ['tree','Ёлка',[...rows([2,4,6,8,4,6,8,10,2,2],10),...rect(6,2,4,3,1),...rect(6,8,4,3,1),...rect(8,10,2,2,2)]],
 ['boat','Лодка',[...rows([2,2,4,6,8,12,10,8,6],12),...rect(8,10,4,2,1),...rect(10,10,2,2,2)]],
 ['butterfly','Бабочка',butterfly],
 ['pyramid','Пирамида',[...rect(0,0,8,8),...rect(2,2,6,6,1),...rect(4,4,4,4,2),...rect(6,6,2,2,3)]]
];
export const LAYOUTS=Object.freeze(Object.fromEntries(defs.map(([key,title,positions])=>{
 const x=Math.min(...positions.map(p=>p.x)),y=Math.min(...positions.map(p=>p.y));
 const a=positions.map((p,id)=>Object.freeze({x:p.x-x,y:p.y-y,z:p.z,id}));
 const deps=a.map(p=>({above:[],left:[],right:[]}));
 const overlap=(a,b,k)=>Math.abs(a[k]-b[k])<2;
 for(const p of a)for(const q of a)if(p.id!==q.id){
  if(q.z>p.z&&overlap(p,q,'x')&&overlap(p,q,'y'))deps[p.id].above.push(q.id);
  if(q.z===p.z&&overlap(p,q,'y')){if(q.x===p.x-2)deps[p.id].left.push(q.id);if(q.x===p.x+2)deps[p.id].right.push(q.id);}
 }
 return [key,Object.freeze({key,title,positions:Object.freeze(a),deps:Object.freeze(deps),size:a.length,width:Math.max(...a.map(p=>p.x))+2,height:Math.max(...a.map(p=>p.y))+2})];
})));
export const typeGroup=t=>t<34?t:t<38?34:35;
export const matches=(a,b)=>Number.isInteger(a)&&Number.isInteger(b)&&a>=0&&b>=0&&a<=41&&b<=41&&typeGroup(a)===typeGroup(b);
export const allTypes=Object.freeze([...Array.from({length:34},(_,i)=>Array(4).fill(i)).flat(),34,35,36,37,38,39,40,41]);
export function rng(seed){
 let a=Number(seed)>>>0;
 return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};
}
export function shuffle(a,random){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const fullMask=L=>Array(L.size).fill(true);
export function isFree(L,mask,id){
 const d=L.deps[id];return !!(d&&mask[id]&&!d.above.some(i=>mask[i])&&(!d.left.some(i=>mask[i])||!d.right.some(i=>mask[i])));
}
export const freeTiles=(L,mask)=>L.positions.filter(p=>isFree(L,mask,p.id)).map(p=>p.id);
export function legalPairs(L,tiles,mask){
 const free=freeTiles(L,mask),out=[];
 for(let i=0;i<free.length;i++)for(let j=i+1;j<free.length;j++)if(matches(tiles[free[i]],tiles[free[j]]))out.push([free[i],free[j]]);
 return out;
}
export const legal=(L,tiles,mask,a,b)=>a!==b&&isFree(L,mask,a)&&isFree(L,mask,b)&&matches(tiles[a],tiles[b]);
/** Строим последовательность снятий мест. Затем расставляем совпадающие пары в обратном порядке. */
export function geometricPlan(L,initialMask,seed=0){
 const random=rng(seed),total=initialMask.filter(Boolean).length;
 if(total%2)return null;if(!total)return [];
 // Несколько быстрых вариантов, с приоритетом верхних костей.
 for(let tries=0;tries<20;tries++){
  const mask=initialMask.slice(),path=[];
  while(path.length*2<total){
   const f=freeTiles(L,mask);if(f.length<2)break;
   let a,b;
   const top=Math.max(...f.map(i=>L.positions[i].z)),upper=f.filter(i=>L.positions[i].z===top);
   a=upper[Math.floor(random()*upper.length)];
   const rest=f.filter(i=>i!==a),topRest=rest.filter(i=>L.positions[i].z===top);
   const pool=topRest.length&&random()<0.9?topRest:rest;
   b=pool[Math.floor(random()*pool.length)];
   mask[a]=mask[b]=false;path.push([a,b]);
  }
  if(path.length*2===total)return path;
 }
 // Если случайные варианты не сработали, перебираем геометрические ходы с памятью.
 const mask=initialMask.slice(),failed=new Set();let visits=0;
 function dfs(left){
  if(!left)return [];
  const key=mask.map(x=>x?1:0).join('');
  if(failed.has(key)||++visits>120000)return null;
  const f=freeTiles(L,mask).sort((a,b)=>L.positions[b].z-L.positions[a].z);
  for(let i=0;i<f.length;i++)for(let j=i+1;j<f.length;j++){
   const a=f[i],b=f[j];mask[a]=mask[b]=false;const tail=dfs(left-2);mask[a]=mask[b]=true;
   if(tail)return [[a,b],...tail];if(visits>120000)return null;
  }
  failed.add(key);return null;
 }
 return dfs(total);
}
function tilePairs(types,random){
 const groups=new Map();for(const t of types){const g=typeGroup(t);if(!groups.has(g))groups.set(g,[]);groups.get(g).push(t);}
 const pairs=[];
 for(const a of groups.values()){
  if(a.length%2)return null;
  const b=shuffle(a,random);for(let i=0;i<b.length;i+=2)pairs.push([b[i],b[i+1]]);
 }
 return shuffle(pairs,random);
}
function assign(tiles,path,pairs,random){
 const next=tiles.slice();
 for(let i=path.length-1;i>=0;i--){const [a,b]=path[i],p=shuffle(pairs[i],random);next[a]=p[0];next[b]=p[1];}
 return next;
}
export function deal(key,seed){
 const L=LAYOUTS[key];if(!L||!Number.isInteger(seed)||seed<0||seed>4294967295)throw Error('Неверная раскладка или номер.');
 const random=rng(seed^0xABF913),mask=fullMask(L),path=geometricPlan(L,mask,seed);
 if(!path)throw Error('Не удалось построить партию.');
 const pairs=tilePairs(allTypes,random).slice(0,L.size/2);
 const tiles=assign(Array(L.size).fill(0),path,pairs,random);
 return {key,seed,tiles,mask,path,turns:0};
}
export function takePair(state,a,b){
 const L=LAYOUTS[state.key];if(!legal(L,state.tiles,state.mask,a,b))return null;
 const mask=state.mask.slice();mask[a]=mask[b]=false;
 const path=state.path.filter(p=>p[0]!==a&&p[1]!==a&&p[0]!==b&&p[1]!==b);
 return {...state,mask,path,turns:state.turns+1};
}
export function hint(state){
 const L=LAYOUTS[state.key];
 for(const [a,b] of state.path)if(legal(L,state.tiles,state.mask,a,b))return [a,b];
 return legalPairs(L,state.tiles,state.mask)[0]??null;
}
export function reshuffle(state,seed){
 const L=LAYOUTS[state.key],path=geometricPlan(L,state.mask,seed);if(!path)return null;
 const random=rng(seed^0x12345678),types=state.tiles.filter((_,i)=>state.mask[i]),pairs=tilePairs(types,random);if(!pairs)return null;
 return {...state,tiles:assign(state.tiles,path,pairs,random),path};
}
export function verifySolution(state){
 const L=LAYOUTS[state.key],mask=state.mask.slice();
 for(const [a,b] of state.path){if(!legal(L,state.tiles,mask,a,b))return false;mask[a]=mask[b]=false;}
 return !mask.some(Boolean);
}
export function validState(s){
 const L=s&&LAYOUTS[s.key];
 if(!L||!Number.isInteger(s.seed)||s.seed<0||s.seed>4294967295||!Number.isInteger(s.turns)||s.turns<0||!Array.isArray(s.tiles)||s.tiles.length!==L.size||s.tiles.some(t=>!Number.isInteger(t)||t<0||t>41)||!Array.isArray(s.mask)||s.mask.length!==L.size||s.mask.some(t=>typeof t!=='boolean')||!Array.isArray(s.path)||s.path.some(p=>!Array.isArray(p)||p.length!==2||p.some(i=>!Number.isInteger(i)||i<0||i>=L.size)))return false;
 const counts=Array(36).fill(0);s.tiles.forEach((t,i)=>{if(s.mask[i])counts[typeGroup(t)]++;});
 return !counts.some(n=>n%2);
}
