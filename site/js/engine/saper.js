// Логическая игра с закрытыми клетками, без DOM.
export const LEVELS={small:[8,8,6],easy:[9,9,10],medium:[16,16,40],hard:[30,16,99]};
export const validSeed=n=>Number.isInteger(n)&&n>=1&&n<=4294967295;
export function valid(w,h,k){return Number.isInteger(w)&&Number.isInteger(h)&&Number.isInteger(k)&&w>=6&&w<=30&&h>=6&&h<=30&&k>=1&&k<=w*h-9;}
export function rng(seed){let x=seed>>>0;return n=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)%n;};}
export function neighbors(w,h,i){const x=i%w,y=Math.floor(i/w),a=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if((dx||dy)&&x+dx>=0&&x+dx<w&&y+dy>=0&&y+dy<h)a.push((y+dy)*w+x+dx);return a;}
export function topology(w,h){return Array.from({length:w*h},(_,i)=>neighbors(w,h,i));}
export function makeBoard(w,h,k,seed,first,trial=0){
 if(!valid(w,h,k)||!validSeed(seed)||!Number.isInteger(first)||first<0||first>=w*h||!Number.isInteger(trial)||trial<0)throw Error('Неверные параметры поля.');
 const ns=topology(w,h),forbid=new Set([first,...ns[first]]),pool=ns.map((_,i)=>i).filter(i=>!forbid.has(i)),r=rng((seed^Math.imul(trial+1,0x9e3779b1))>>>0||1);
 for(let i=pool.length-1;i>0;i--){let j=r(i+1);[pool[i],pool[j]]=[pool[j],pool[i]];}
 // При долгом поиске пробуем компактную форму свободной области; она тоже проверяется решателем.
 if(trial>=1000000){const fx=first%w,fy=Math.floor(first/w);pool.sort((a,b)=>Math.max(Math.abs(b%w-fx),Math.abs(Math.floor(b/w)-fy))-Math.max(Math.abs(a%w-fx),Math.abs(Math.floor(a/w)-fy)));}
 const hedges=new Set(pool.slice(0,k)),values=ns.map((a,i)=>hedges.has(i)?-1:a.reduce((s,j)=>s+Number(hedges.has(j)),0));return {w,h,k,seed,first,trial,values};
}
export function empty(w,h,k,seed,logical=true){
 if(!valid(w,h,k)||!validSeed(seed)||typeof logical!=='boolean')throw Error('Неверные параметры поля.');
 return {w,h,k,seed,logical,board:null,open:Array(w*h).fill(false),flags:Array(w*h).fill(false),result:'ready',moves:0};
}
export function reveal(board,open,flags,starts,ns=topology(board.w,board.h)){
 const out=open.slice(),todo=starts.slice();let hit=false;
 for(let p=0;p<todo.length;p++){const i=todo[p];if(out[i]||flags[i])continue;out[i]=true;if(board.values[i]===-1){hit=true;continue;}if(board.values[i]===0)for(const j of ns[i])if(!out[j]&&!flags[j])todo.push(j);}
 return {open:out,hit};
}
export function start(s,board){
 if(s.result!=='ready'||s.board||s.w!==board.w||s.h!==board.h||s.k!==board.k||s.seed!==board.seed||s.flags[board.first])return null;
 const r=reveal(board,s.open,s.flags,[board.first]);return {...s,board,open:r.open,result:r.hit?'lost':r.open.filter(Boolean).length===s.w*s.h-s.k?'won':'playing',moves:s.moves+1};
}
export function act(s,i,kind){
 if(!Number.isInteger(i)||i<0||i>=s.w*s.h||!['ready','playing'].includes(s.result))return null;
 if(kind==='flag'){if(s.open[i])return null;const flags=s.flags.slice();flags[i]=!flags[i];return {...s,flags,moves:s.moves+1};}
 if(!s.board||kind!=='open'&&kind!=='chord'||s.flags[i])return null;
 let targets;
 if(kind==='chord'){if(!s.open[i]||s.board.values[i]<=0)return null;const ns=neighbors(s.w,s.h,i);if(ns.filter(j=>s.flags[j]).length!==s.board.values[i])return null;targets=ns.filter(j=>!s.flags[j]&&!s.open[j]);}
 else {if(s.open[i])return null;targets=[i];}
 if(!targets.length)return null;
 const r=reveal(s.board,s.open,s.flags,targets);return {...s,open:r.open,result:r.hit?'lost':r.open.filter(Boolean).length===s.w*s.h-s.k?'won':'playing',moves:s.moves+1};
}
// Каждое ограничение: точное число ёжиков среди закрытых, не отмеченных клеток.
export function constraints(w,h,values,open,flags,ns=topology(w,h)){
 const out=[],unique=new Map();for(let i=0;i<values.length;i++)if(open[i]&&values[i]>=0){
  const a=ns[i].filter(j=>!open[j]&&!flags[j]),n=values[i]-ns[i].filter(j=>flags[j]).length;
  if(n<0||n>a.length)return null;if(!a.length)continue;const key=a.join(',');if(unique.has(key)&&unique.get(key)!==n)return null;if(!unique.has(key)){unique.set(key,n);out.push({a,n,i});}
 }return out;
}
const subset=(a,b)=>a.every(i=>b.includes(i));
// Граница: связанные группы ограничений. Перебираем возможные присвоения с отсечением.
export function enumerate(component,limit=200000){
 const ids=[...new Set(component.flatMap(c=>c.a))].sort((a,b)=>component.filter(c=>c.a.includes(b)).length-component.filter(c=>c.a.includes(a)).length),m=ids.length;
 if(m>25)return null;
 const row=component.map(c=>({n:c.n,left:c.a.length,have:0})),uses=ids.map(i=>component.flatMap((c,k)=>c.a.includes(i)?[k]:[])),assign=Array(m).fill(0);
 const possible=Array(m).fill(0),waysByCount=Array(m+1).fill(0),oneByCount=Array.from({length:m},()=>Array(m+1).fill(0));let ways=0,nodes=0,cut=false;
 function go(p,total){
  if(++nodes>limit){cut=true;return;}if(p===m){ways++;waysByCount[total]++;for(let i=0;i<m;i++){possible[i]|=assign[i]?2:1;if(assign[i])oneByCount[i][total]++;}return;}
  for(let v=0;v<=1;v++){
   assign[p]=v;let good=true;for(const j of uses[p]){const a=row[j];a.left--;a.have+=v;if(a.have>a.n||a.have+a.left<a.n)good=false;}
   if(good)go(p+1,total+v);
   for(const j of uses[p]){row[j].left++;row[j].have-=v;}if(cut)return;
  }
 }go(0,0);return cut?null:{ids,possible,ways,waysByCount,oneByCount};
}
export function groups(rows){
 const by=new Map();rows.forEach((r,i)=>r.a.forEach(x=>{if(!by.has(x))by.set(x,[]);by.get(x).push(i);}));const done=new Set(),out=[];
 for(let i=0;i<rows.length;i++)if(!done.has(i)){const a=[i];done.add(i);for(let j=0;j<a.length;j++)for(const x of rows[a[j]].a)for(const k of by.get(x))if(!done.has(k)){a.push(k);done.add(k);}out.push(a.map(i=>rows[i]));}return out;
}
const unique=a=>[...new Set(a)];
export function deduce(w,h,k,values,open,flags,ns=topology(w,h),limit=200000){
 const rows=constraints(w,h,values,open,flags,ns),unknown=open.flatMap((v,i)=>!v&&!flags[i]?[i]:[]),remaining=k-flags.filter(Boolean).length;
 if(!rows||remaining<0||remaining>unknown.length)return {safe:[],hedges:[],reason:'Проверьте отметки: числа не согласуются.',conflict:true};
 const success=(safe,hedges,reason)=>({safe:unique(safe),hedges:unique(hedges),reason});
 if(unknown.length&&remaining===0)return success(unknown,[],'Все ёжики уже отмечены. Остальные клетки безопасны.');
 if(unknown.length&&remaining===unknown.length)return success([],unknown,'Число оставшихся ёжиков равно числу закрытых клеток.');
 let safe=[],hedges=[];
 for(const {a,n,i} of rows){if(n===0)safe.push(...a);if(n===a.length)hedges.push(...a);}
 if(safe.length||hedges.length)return success(safe,hedges,'Число у открытой клетки совпадает с числом отметок или свободных соседей.');
 for(let i=0;i<rows.length;i++)for(let j=0;j<rows.length;j++)if(i!==j&&rows[i].a.length<rows[j].a.length&&subset(rows[i].a,rows[j].a)){
  const a=rows[j].a.filter(x=>!rows[i].a.includes(x)),n=rows[j].n-rows[i].n;
  if(n<0||n>a.length)return {safe:[],hedges:[],conflict:true,reason:'Проверьте отметки: числа не согласуются.'};
  if(n===0)safe.push(...a);if(n===a.length)hedges.push(...a);
 }
 if(safe.length||hedges.length)return success(safe,hedges,'Одни закрытые соседи входят в другую группу. Вычтите меньшую группу и её число из большей.');
 const result=groups(rows).map(g=>enumerate(g,limit));
 if(result.some(r=>r&&r.ways===0))return {safe:[],hedges:[],conflict:true,reason:'Проверьте отметки: нет подходящего расположения ёжиков.'};
 for(const r of result)if(r)r.ids.forEach((id,i)=>{if(r.possible[i]===1)safe.push(id);else if(r.possible[i]===2)hedges.push(id);});
 if(safe.length||hedges.length)return success(safe,hedges,'Перебор расположений ёжиков на границе показывает: эти клетки одинаковы во всех подходящих вариантах.');
 // Учитываем общий счёт, если все группы перечислены.
 if(result.every(Boolean)){
  const all=new Set(result.flatMap(r=>r.ids)),outside=unknown.filter(i=>!all.has(i)),sets=result.map(r=>r.waysByCount.flatMap((n,i)=>n?[i]:[]));
  const combine=(a,b)=>unique(a.flatMap(x=>b.map(y=>x+y))).filter(x=>x<=remaining);
  const pre=[[0]],post=Array(result.length+1);post[result.length]=[0];for(let i=0;i<sets.length;i++)pre.push(combine(pre[i],sets[i]));for(let i=sets.length-1;i>=0;i--)post[i]=combine(sets[i],post[i+1]);
  const totals=pre[sets.length].filter(n=>n<=remaining&&remaining-n<=outside.length);
  if(!totals.length)return {safe:[],hedges:[],conflict:true,reason:'Проверьте отметки: общий счёт не сходится.'};
  if(outside.length&&totals.every(n=>n===remaining))safe.push(...outside);
  if(outside.length&&totals.every(n=>remaining-n===outside.length))hedges.push(...outside);
  result.forEach((r,j)=>{const other=combine(pre[j],post[j+1]),counts=sets[j].filter(n=>other.some(p=>p+n<=remaining&&remaining-p-n<=outside.length));r.ids.forEach((x,i)=>{if(counts.every(n=>r.oneByCount[i][n]===0))safe.push(x);else if(counts.every(n=>r.oneByCount[i][n]===r.waysByCount[n]))hedges.push(x);});});
 }
 return success(safe,hedges,safe.length||hedges.length?'Общий счёт ёжиков исключает часть расположений на границе.':'Однозначного хода пока не найдено. Можно проверить отметки или выбрать другую партию.');
}
export function solve(board,limit=200000){
 const {w,h,k,values,first}=board,ns=topology(w,h),flags=Array(w*h).fill(false);let open=reveal(board,flags,flags,[first],ns).open,steps=0;
 while(open.filter(Boolean).length<w*h-k&&steps++<w*h){
  const d=deduce(w,h,k,values,open,flags,ns,limit);
  if(d.conflict||!d.safe.length&&!d.hedges.length)return {won:false,open,flags,steps};
  if(d.safe.some(i=>values[i]===-1)||d.hedges.some(i=>values[i]!==-1))throw Error('Ложный вывод');
  d.hedges.forEach(i=>flags[i]=true);open=reveal(board,open,flags,d.safe,ns).open;
 }return {won:open.filter(Boolean).length===w*h-k,open,flags,steps};
}
export function generate(w,h,k,seed,first,from=0,attempts=1,limit=30000){
 for(let trial=from;trial<from+attempts;trial++){const b=makeBoard(w,h,k,seed,first,trial);if(solve(b,limit).won)return b;}return null;
}
export function publicValues(s){return s.open.map((v,i)=>v?s.board.values[i]:null);}
export function restore(raw){
 try{const a=JSON.parse(raw);if(a.version!==1||!valid(a.w,a.h,a.k)||!validSeed(a.seed)||typeof a.logical!=='boolean'||!Array.isArray(a.open)||!Array.isArray(a.flags)||a.open.length!==a.w*a.h||a.flags.length!==a.open.length||a.open.some(v=>typeof v!=='boolean')||a.flags.some(v=>typeof v!=='boolean')||a.open.some((v,i)=>v&&a.flags[i])||!Number.isSafeInteger(a.moves)||a.moves<0||!Number.isSafeInteger(a.elapsed)||a.elapsed<0)return null;
 if(a.board){const b=makeBoard(a.w,a.h,a.k,a.seed,a.board.first,a.board.trial);if(a.logical&&!solve(b,30000).won)return null;const hit=a.open.some((v,i)=>v&&b.values[i]===-1),won=a.open.filter(Boolean).length===a.w*a.h-a.k&&!hit;const result=hit?'lost':won?'won':'playing';if(a.result!==result||!a.open[b.first])return null;return {...a,board:b};}
 return a.result==='ready'&&a.open.every(v=>!v)?a:null;
 }catch{return null;}
}
export function saveState(s){const {board,...a}=s;return JSON.stringify({version:1,...a,board:board?{first:board.first,trial:board.trial}:null});}
// Независимая точная проверка маленьких задач: все сочетания закрытых клеток.
export function exact(w,h,k,values,open,flags,limit=20){
 const ids=open.flatMap((v,i)=>!v&&!flags[i]?[i]:[]),remaining=k-flags.filter(Boolean).length;
 if(ids.length>limit||remaining<0||remaining>ids.length)return null;
 const ns=topology(w,h),clues=values.flatMap((v,i)=>open[i]&&v>=0?[{i,n:v}]:[]),flagset=new Set(flags.flatMap((v,i)=>v?[i]:[])),map=new Map(ids.map((x,i)=>[x,i]));
 const masks=clues.map(({i,n})=>({mask:ns[i].reduce((m,j)=>map.has(j)?m|(1<<map.get(j)):m,0),n:n-ns[i].filter(j=>flagset.has(j)).length}));
 const pop=x=>{let c=0;while(x){x&=x-1;c++;}return c;};
 let all=(1<<ids.length)-1,any=0,ways=0;
 for(let mask=0;mask<(1<<ids.length);mask++)if(pop(mask)===remaining&&masks.every(c=>pop(mask&c.mask)===c.n)){all&=mask;any|=mask;ways++;}
 return {ways,safe:ways?ids.filter((_,i)=>!(any&(1<<i))):[],hedges:ways?ids.filter((_,i)=>all&(1<<i)):[]};
}
export function exercise(seed,w=4,h=4,k=4,extra=5){
 const r=rng(seed),all=Array.from({length:w*h},(_,i)=>i);for(let i=all.length-1;i>0;i--){const j=r(i+1);[all[i],all[j]]=[all[j],all[i]];}
 const hidden=new Set(all.slice(0,k)),vals=topology(w,h).map((a,i)=>hidden.has(i)?-1:a.filter(j=>hidden.has(j)).length);
 const open=vals.map((v,i)=>v>=0&&!all.slice(k,k+extra).includes(i)),flags=vals.map(()=>false);
 return {w,h,k,seed,values:vals.map((v,i)=>open[i]?v:null),open,flags};
}
export function makeExercises(n,w=4,h=4,k=4,extra=5,uniqueOnly=false,from=1){
 const out=[],seen=new Set();for(let seed=from;out.length<n;seed++){const e=exercise(seed,w,h,k,extra),r=exact(w,h,k,e.values,e.open,e.flags);const key=e.values.join(',');
 if(!seen.has(key)&&r?.ways&&r.safe.length&&(!uniqueOnly||r.ways===1)){seen.add(key);out.push(e);}if(seed-from>10000)throw Error('Не удалось собрать задачи');}return out;
}
export function firstStats(w,h,k,count=200){
 const starts=[0,Math.floor(w/2),Math.floor(h/2)*w+Math.floor(w/2)],totals=[0,0,0];
 for(let seed=1;seed<=count;seed++)starts.forEach((i,j)=>{const b=makeBoard(w,h,k,seed,i);totals[j]+=reveal(b,Array(w*h).fill(false),Array(w*h).fill(false),[i]).open.filter(Boolean).length;});return totals;
}
