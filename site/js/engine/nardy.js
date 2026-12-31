// Два вида нард. У каждой стороны своя нумерация: 24…1, 25 – бар, 0 – выброс.
export const LONG='long',SHORT='short';
const blank=()=>Array(26).fill(0);
export const protiv=(type,p)=>type===SHORT?25-p:((p+11)%24)+1;
export const absp=(type,side,p)=>side===0?p:protiv(type,p);
export const svoi=(type,side,p)=>absp(type,side,p);
export function nachalo(type){
 if(type!==LONG&&type!==SHORT)throw Error('Выберите длинные или короткие нарды.');
 const a=blank();
 if(type===LONG)a[24]=15;
 else{a[24]=2;a[13]=5;a[8]=3;a[6]=5;}
 return [a.slice(),a.slice()];
}
export function poziciya(type,white,black){
 if(type!==LONG&&type!==SHORT)throw Error('Выберите длинные или короткие нарды.');
 const out=[white,black].map(obj=>{
  const a=blank();
  for(const [p,n] of Object.entries(obj)){
   if(!/^\d+$/.test(p)||Number(p)<0||Number(p)>25||!Number.isInteger(n)||n<0)throw Error('Неверное количество шашек.');
   a[Number(p)]=n;
  }
  if(a.reduce((s,n)=>s+n,0)!==15)throw Error('У каждого должно быть 15 шашек.');
  if(type===LONG&&a[25])throw Error('В длинных нардах нет побитых шашек.');
  return a;
 });
 for(let p=1;p<=24;p++)if(out[0][p]&&out[1][protiv(type,p)])throw Error('Две стороны не могут стоять на одном пункте.');
 return out;
}
export function sluchay(max,cryptoObj=globalThis.crypto){
 if(!Number.isSafeInteger(max)||max<1||max>4294967296)throw Error('Неверная граница.');
 if(!cryptoObj||typeof cryptoObj.getRandomValues!=='function')throw Error('В браузере недоступен случайный бросок.');
 const cap=4294967296-4294967296%max,b=new Uint32Array(1);
 do{cryptoObj.getRandomValues(b);}while(b[0]>=cap);
 return b[0]%max;
}
export const kosti=()=>[sluchay(6)+1,sluchay(6)+1];
export const razvernut=(dice)=>{
 if(!Array.isArray(dice)||dice.length!==2||dice.some(d=>!Number.isInteger(d)||d<1||d>6))throw Error('На костях должны быть числа от 1 до 6.');
 return dice[0]===dice[1]?[dice[0],dice[0],dice[0],dice[0]]:[...dice];
};
export const pip=a=>a.reduce((sum,n,p)=>sum+n*p,0);
const allHome=a=>!a.slice(7).some(Boolean);
const farthest=a=>{for(let p=25;p>=1;p--)if(a[p])return p;return 0;};
// Шесть своих занятых пунктов, ниже которых нет ни одной шашки соперника,
// полностью запирают все его 15 шашек. Нельзя создать даже промежуточный блок.
export function zapert(own,op){
 if(op[0])return false;
 let before=0;
 for(let p=1;p<=24;p++){
  if(op[p])return false;
  if(own[protiv(LONG,p)]){before++;if(before===6)return true;}
  else before=0;
 }
 return false;
}
function rawMoves(type,a,b,d,headUsed,headLimit){
 const out=[],bar=type===SHORT&&a[25]>0,home=allHome(a),far=home?farthest(a):0;
 const begin=bar?25:1,end=bar?25:24;
 for(let from=begin;from<=end;from++){
  if(!a[from]||type===LONG&&from===24&&headUsed>=headLimit)continue;
  let to=from-d;
  if(to<=0){
   if(!home||d>from&&from!==far)continue;
   to=0;
  }
  const op=to?protiv(type,to):0;
  if(to&&(type===LONG?b[op]>0:b[op]>=2))continue;
  const m={from,to,die:d,hit:Boolean(type===SHORT&&to&&b[op]===1)};
  if(type===LONG&&to){
   a[from]--;a[to]++;
   const blocked=zapert(a,b);
   a[to]--;a[from]++;
   if(blocked)continue;
  }
  out.push(m);
 }
 return out;
}
export const kod=m=>m.from+'/'+m.to+'/'+m.die;
export const zapis=m=>(m.from===25?'Бар':m.from)+' → '+(m.to===0?'выброс':m.to)+' ('+m.die+')'+(m.hit?' – взятие':'');
function apply(type,a,b,m){
 a[m.from]--;a[m.to]++;
 if(m.hit){b[protiv(type,m.to)]--;b[25]++;}
}
function undo(type,a,b,m){
 a[m.to]--;a[m.from]++;
 if(m.hit){b[25]--;b[protiv(type,m.to)]++;}
}
export function sdelat(type,positions,side,m){
 const out=positions.map(a=>a.slice());apply(type,out[side],out[1-side],m);return out;
}
const countHead=(type,m)=>type===LONG&&m.from===24?1:0;
const without=(dice,d)=>{const a=dice.slice();a.splice(a.indexOf(d),1);return a;};
const distinct=dice=>dice.length>1&&dice[0]===dice[1]&&dice.every(d=>d===dice[0])?[dice[0]]:[...new Set(dice)];
// Для каждого допустимого частичного хода вычисляется максимум использованных костей.
// При окончании партии остальные значения не требуются.
function searcher(type,a,b,headLimit){
 const memo=new Map();
 const key=(dice,h)=>String.fromCharCode(...a.map(n=>65+n),...b.map(n=>65+n))+':'+dice.join('')+':'+h;
 function best(dice,h){
  if(!dice.length||a[0]===15)return dice.length;
  const k=key(dice,h);if(memo.has(k))return memo.get(k);
  let value=0;
  for(const d of distinct(dice))for(const m of rawMoves(type,a,b,d,h,headLimit)){
   apply(type,a,b,m);
   const n=1+best(without(dice,d),h+countHead(type,m));
   undo(type,a,b,m);value=Math.max(value,n);
   if(value===dice.length){memo.set(k,value);return value;}
  }
  memo.set(k,value);return value;
 }
 function first(dice,h){
  if(!dice.length||a[0]===15)return {max:0,moves:[]};
  let max=0,moves=[];
  for(const d of distinct(dice))for(const m of rawMoves(type,a,b,d,h,headLimit)){
   apply(type,a,b,m);
   const n=1+best(without(dice,d),h+countHead(type,m));
   undo(type,a,b,m);
   if(n>max){max=n;moves=[m];}else if(n===max)moves.push(m);
  }
  // Если играется только одна из двух разных костей и обе разрешены по отдельности,
  // выбирается большая. Дубль обязан использовать максимум из четырёх.
  if(max===1&&distinct(dice).length===2){
   const high=Math.max(...moves.map(m=>m.die));moves=moves.filter(m=>m.die===high);
  }
  return {max,moves};
 }
 return {best,first,key};
}
export function razresheno(type,positions,side,dice,headUsed=0,headLimit=1){
 const [a,b]=[positions[side].slice(),positions[1-side].slice()];
 return searcher(type,a,b,headLimit).first(dice,headUsed);
}
export function pobeda(type,positions){
 const side=positions.findIndex(a=>a[0]===15);
 if(side<0)return null;
 const loser=positions[1-side];
 if(loser[0])return {side,points:1,name:'Оин'};
 if(type===SHORT&&(loser[25]||loser.slice(19,25).some(Boolean)))return {side,points:3,name:'Кокс'};
 return {side,points:2,name:'Марс'};
}
export function novaya(type=LONG,roll=kosti){
 let dice=roll();razvernut(dice);
 while(dice[0]===dice[1]){dice=roll();razvernut(dice);}
 const side=dice[0]>dice[1]?0:1;
 return begin({type,positions:nachalo(type),side,first:[true,true],roll:null,remaining:[],headUsed:0,headLimit:1,history:[],last:null,turn:1,result:null,opening:true},dice);
}
export function begin(game,dice){
 if(game.result||game.roll)throw Error('Этот ход уже начался или партия закончена.');
 const rem=razvernut(dice);
 const headLimit=game.type===LONG&&game.first[game.side]&&dice[0]===dice[1]&&[3,4,6].includes(dice[0])?2:1;
 return {...game,roll:[...dice],remaining:rem,headUsed:0,headLimit,history:[]};
}
export const legal=g=>g.roll&&!g.result?razresheno(g.type,g.positions,g.side,g.remaining,g.headUsed,g.headLimit):{max:0,moves:[]};
export function hod(g,move){
 const m=legal(g).moves.find(x=>kod(x)===kod(move));if(!m)throw Error('Такой ход не позволяет полностью использовать кости.');
 const positions=sdelat(g.type,g.positions,g.side,m);
 const prev={...g,history:[]};
 return {...g,positions,remaining:without(g.remaining,m.die),headUsed:g.headUsed+countHead(g.type,m),
 history:[...g.history,prev],last:{...m,side:g.side},result:pobeda(g.type,positions)};
}
export function otmena(g){
 if(!g.history.length)return g;
 return {...g.history[g.history.length-1],history:g.history.slice(0,-1)};
}
export function peredat(g){
 if(g.result)throw Error('Партия закончена.');
 if(!g.roll)throw Error('Сначала бросьте кости.');
 if(legal(g).moves.length)throw Error('Используйте все разрешённые значения костей.');
 const first=g.first.slice();first[g.side]=false;
 return {...g,side:1-g.side,first,roll:null,remaining:[],headUsed:0,headLimit:1,history:[],turn:g.turn+1,opening:false};
}
// Уровень 1: случайный разрешённый ход до исчерпания броска.
export function sluchHod(g,rng=sluchay){
 let next=g;const out=[];
 while(!next.result){
  const moves=legal(next).moves;if(!moves.length)break;
  const m=moves[rng(moves.length)];out.push(m);next=hod(next,m);
 }
 return out;
}
function evalPos(type,a,b,level){
 if(a[0]===15)return 1e6;
 const ownPoints=a.slice(1,25).filter(Boolean).length;
 let score=2*b[25]-3*a[25]+4*a[0];
 if(type===SHORT){
  let vulnerable=0;
  for(let p=1;p<=24;p++)if(a[p]===1){
   const op=protiv(type,p);
   if(b.slice(op+1,Math.min(26,op+7)).some(Boolean)||b[25]&&op>=19)vulnerable++;
  }
  const made=a.slice(1,7).filter(n=>n>=2).length;
  score+=3*made-(level===2?9:5)*vulnerable;
 }else score+=1.5*ownPoints-.8*a[24];
 if(level===3)score+=.8*(pip(b)-pip(a))+1.6*b[25];
 else score+=.2*(pip(b)-pip(a));
 return score;
}
// Полный перебор разных итоговых позиций броска, без двойного счёта перестановок.
// Вызов в worker; при крайнем сроке выдаётся лучший уже найденный полный вариант.
export function bot(g,level=3,budget=750,rng=sluchay,clock=()=>performance.now()){
 if(level===1)return {moves:sluchHod(g,rng),nodes:0,complete:true};
 const type=g.type,a=g.positions[g.side].slice(),b=g.positions[1-g.side].slice();
 const s=searcher(type,a,b,g.headLimit),seen=new Set(),path=[],stop={};
 let chosen=null,score=-Infinity,nodes=0,complete=true;
 const until=clock()+budget;
 function rec(dice,h){
  if((nodes++&31)===0&&clock()>=until)throw stop;
  const k=s.key(dice,h);
  if(seen.has(k))return;seen.add(k);
  const options=s.first(dice,h).moves;
  if(!options.length||a[0]===15){
   const value=evalPos(type,a,b,level);
   if(value>score){score=value;chosen=path.slice();}
   return;
  }
  for(const m of options){
   apply(type,a,b,m);path.push(m);
   rec(without(dice,m.die),h+countHead(type,m));
   path.pop();undo(type,a,b,m);
  }
 }
 try{rec(g.remaining,g.headUsed);}catch(e){if(e!==stop)throw e;complete=false;}
 return {moves:chosen??sluchHod(g,rng),nodes,complete};
}
export const ISHODY=Array.from({length:6},(_,i)=>Array.from({length:6},(_,j)=>[i+1,j+1])).flat();
export const kolish=pred=>ISHODY.filter(([a,b])=>pred(a,b)).length;
