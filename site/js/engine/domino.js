// Домино: наборы, раскладки листов и игра на двоих. Без DOM и хранения данных.
export const TOCHKI = [[],[4],[2,6],[2,4,6],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]];
export const STILY = [['points','Точки'],['digits','Цифры'],['shapes','Фигуры'],['colors','Цвета'],['sum','Сложение до 10'],['times','Умножение'],['letters','Буквы'],['clock','Часы']];
export const RAZMERY = [36,44,60,80];
export const CVETA = ['#ed5252','#ffd859','#6aac57','#5298d8','#f69b4c','#a778d3','#946942'];
export const BUKVY = ['А','Б','В','Г','Д','Е','Ж'];
export function kosti(max=6) {
  if (max!==3 && max!==6) throw new Error('Выберите набор от 0 до 3 или от 0 до 6.');
  const out=[];
  for(let a=0;a<=max;a++)for(let b=a;b<=max;b++)out.push([a,b]);
  return out;
}
// Замкнутая цепь из полного набора: строим обход, каждую кость берём один раз.
export function polnayaCep(){
  const left=kosti(),stack=[0],route=[];
  while(stack.length){
    const last=stack[stack.length-1],i=left.findIndex(t=>t.includes(last));
    if(i<0){route.push(stack.pop());continue;}
    const [a,b]=left.splice(i,1)[0];stack.push(a===last?b:a);
  }
  return route.reverse();
}
export const nomer = ([a,b]) => Math.min(a,b)*7+Math.max(a,b);
export const ochki = (hand) => hand.reduce((s,[a,b])=>s+a+b,0);
export const shtraf = (hand) => hand.reduce((s,[a,b])=>s+(a===0&&b===0?25:a===6&&b===6?50:a+b),0);
export function meshat(a,rng=Math.random){
  const out=[...a];
  for(let i=out.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[out[i],out[j]]=[out[j],out[i]];}
  return out;
}
export function polovina(style,n,side=0){
  if(!Number.isInteger(n)||n<0||n>6) throw new Error('Число на кости от 0 до 6.');
  const t = (value, label=value) => ({kind:'text',value:String(value),label:String(label)});
  switch(style){
    case 'points': return {kind:'dots',value:n,label:n+(n===1?' точка':n>=2&&n<=4?' точки':' точек')};
    case 'digits': return t(n);
    case 'shapes': return {kind:'shape',value:n,label:['круг','квадрат','треугольник','ромб','пятиугольник','шестиугольник','овал'][n]};
    case 'colors': return {kind:'color',value:n,label:['красный','жёлтый','зелёный','синий','оранжевый','фиолетовый','коричневый'][n]};
    case 'kids': if(n>3)throw new Error('Выберите четыре фигуры.');return {kind:'colored-shape',value:n,label:['красный круг','жёлтый квадрат','зелёный треугольник','синий ромб'][n]};
    case 'mixed': return side===0?t(n):polovina('points',n);
    case 'sum': return side===0?t(n+4):t(Math.floor((n+4)/2)+' + '+Math.ceil((n+4)/2));
    // Семь разных произведений. Печатные цепочки ниже охватывают всю таблицу 2–9.
    case 'times': {const [a,b]=[[2,2],[3,3],[4,5],[5,6],[6,7],[7,8],[8,9]][n];return side===0?t(a*b):t(a+' · '+b);}
    case 'letters': return t(BUKVY[n]);
    case 'clock': return side===0?t(n+1+':00'):{kind:'clock',value:n+1,label:n+1+':00'};
    default: throw new Error('Выберите вид домино.');
  }
}
export function tiles(style,max){
  return kosti(max).map(([a,b])=>[polovina(style,a,0),polovina(style,b,1)]);
}
// Каждый результат в отдельной цепочке встречается один раз числом, один раз выражением.
// Старт и финиш не имеют пар. Кости перемешаны фиксированной перестановкой для печати.
export function umnozhenie(m){
  if(!Number.isInteger(m)||m<2||m>9)throw new Error('Выберите число от 2 до 9.');
  const factors=[5,2,8,4,9,3,7,6];
  const nums=factors.map(n=>m*n);
  const out=Array.from({length:9},(_,i)=>[
    {kind:'text',value:i===0?'Старт':String(nums[i-1]),label:i===0?'Старт':String(nums[i-1]),key:i===0?'start':nums[i-1]},
    {kind:'text',value:i===8?'Финиш':m+' · '+factors[i],label:i===8?'Финиш':m+' · '+factors[i],key:i===8?'end':nums[i]}
  ]);
  return [4,0,8,2,6,1,7,3,5].map(i=>out[i]);
}
export function slozhenie(){
  const pairs=[[2,3],[4,6],[1,2],[3,4],[1,1],[5,3],[1,3],[3,3],[4,5]];
  const out=Array.from({length:pairs.length+1},(_,i)=>[
    {kind:'text',value:i===0?'Старт':String(pairs[i-1][0]+pairs[i-1][1]),label:'',key:i===0?'start':pairs[i-1][0]+pairs[i-1][1]},
    {kind:'text',value:i===pairs.length?'Финиш':pairs[i].join(' + '),label:'',key:i===pairs.length?'end':pairs[i][0]+pairs[i][1]}
  ]);
  return [5,1,8,0,6,3,9,4,2,7].map(i=>out[i]);
}
export function razlozhit(tiles,w,{top=34,bottom=270}={}){
  if(!RAZMERY.includes(w))throw new Error('Выберите размер кости.');
  const h=w/2,cols=Math.floor(186/w),rows=Math.floor((bottom-top)/h),cap=cols*rows,out=[];
  for(let offset=0;offset<tiles.length;offset+=cap){
    const part=tiles.slice(offset,offset+cap),usedRows=Math.ceil(part.length/cols);
    const gapX=(186-cols*w)/(cols+1);
    // Равномерно распределяем зазор по высоте; размеры кости не меняются.
    const gapY=(bottom-top-usedRows*h)/(usedRows+1);
    out.push(part.map((tile,i)=>({tile,x:12+gapX+(i%cols)*(w+gapX),y:top+gapY+Math.floor(i/cols)*(h+gapY),w,h})));
  }
  return out;
}
export const koncy = (chain) => chain.length?[chain[0][0],chain[chain.length-1][1]]:null;
export function hody(hand,ends){
  if(!ends)return hand.map((_,index)=>({index,side:'right'}));
  return hand.flatMap(([a,b],index)=>{
    const left=a===ends[0]||b===ends[0],right=a===ends[1]||b===ends[1];
    return [...(left?[{index,side:'left'}]:[]),...(right&&(!left||ends[0]!==ends[1])?[{index,side:'right'}]:[])];
  });
}
// Только свои кости и публичные концы цепочки. Ничего о руке соперника и базаре.
export function hodKompyutera(hand,ends){
  const moves=hody(hand,ends);
  if(!moves.length)return null;
  return moves.reduce((best,m)=>shtraf([hand[m.index]])>shtraf([hand[best.index]])?m:best);
}
function smallFirst([a,b]){
  return a===b&&a>0?a:8+(a+b)*7+a;
}
export function novayaRazdacha(rng=Math.random,scores=[0,0],starter=null){
  const deck=meshat(kosti(),rng),hands=[deck.slice(0,7),deck.slice(7,14)];
  let turn=starter;
  if(turn===null){
    let best=[Infinity,Infinity];
    hands.forEach((h,id)=>{best[id]=Math.min(...h.map(smallFirst));});
    turn=best[0]<=best[1]?0:1;
  }
  return {hands,bazaar:deck.slice(14),chain:[],turn,passes:0,scores:[...scores],result:null,starter:turn};
}
function finish(s,fish=false){
  const points=s.hands.map(shtraf);
  const winner=points[0]===points[1]&&fish?null:fish?(points[0]<points[1]?0:1):s.hands[0].length===0?0:1;
  const loser=winner===null?null:1-winner;
  const scores=[...s.scores];
  if(loser!==null)scores[loser]+=points[loser];
  return {...s,scores,result:{fish,winner,points,matchLoser:scores[0]>=101?0:scores[1]>=101?1:null}};
}
export function postavit(s,index,side){
  if(s.result)return s;
  const hand=s.hands[s.turn],tile=hand[index],ends=koncy(s.chain);
  if(!tile || !['left','right'].includes(side))throw new Error('Выберите кость и конец цепочки.');
  let [a,b]=tile;
  if(ends){
    const target=side==='left'?ends[0]:ends[1];
    if(a!==target&&b!==target)throw new Error('Число на кости не совпадает с концом цепочки.');
    if(side==='left'&&b!==target||side==='right'&&a!==target)[a,b]=[b,a];
  }
  const chain=side==='left'?[[a,b],...s.chain]:[...s.chain,[a,b]];
  const hands=s.hands.map((h,p)=>p===s.turn?h.filter((_,i)=>i!==index):h);
  const next={...s,hands,chain,turn:1-s.turn,passes:0};
  return hands[s.turn].length===0?finish(next):next;
}
export function vzyat(s){
  if(s.result)return s;
  if(hody(s.hands[s.turn],koncy(s.chain)).length)throw new Error('У вас есть подходящая кость.');
  if(!s.bazaar.length)throw new Error('Базар пуст. Пропустите ход.');
  return {...s,hands:s.hands.map((h,i)=>i===s.turn?[...h,s.bazaar[0]]:h),bazaar:s.bazaar.slice(1)};
}
export function propustit(s){
  if(s.result)return s;
  if(hody(s.hands[s.turn],koncy(s.chain)).length||s.bazaar.length)throw new Error('Сначала сыграйте подходящей костью или возьмите её с базара.');
  const next={...s,passes:s.passes+1,turn:1-s.turn};
  return next.passes===2?finish(next,true):next;
}
export function hodBot(s){
  if(s.result||s.turn!==1)return s;
  let st=s;
  // Сначала ищет ход только в своей руке. Затем получает по одной кости с базара.
  while(!st.result){
    const h=hodKompyutera(st.hands[1],koncy(st.chain));
    if(h)return postavit(st,h.index,h.side);
    if(!st.bazaar.length)return propustit(st);
    st=vzyat(st);
  }
  return st;
}
export function novyyRaund(s,rng=Math.random){
  if(!s.result)throw new Error('Раздача ещё не закончена.');
  return s.result.matchLoser!==null?novayaRazdacha(rng):novayaRazdacha(rng,s.scores,s.result.winner??(1-s.starter));
}
export const ZADACHI=[
  ['Сколько костей в наборе от 0 до 3?','10','4 + 3 + 2 + 1 = 10.'],
  ['Сколько дублей в наборе от 0 до 6?','7','По одному дублю с каждым числом от 0 до 6.'],
  ['На концах цепочки 1 и 5. У тебя кости 2–6, 3–5, 4–4. Сколько подходящих костей?','1','Кость 3–5 подходит к концу 5.'],
  ['У тебя остались кости 0–4, 2–5 и 6–6. Сколько на них точек?','23','4 + 7 + 12 = 23.'],
  ['Четверо взяли по 7 костей из полного набора. Сколько костей на базаре?','0','28 − 4 · 7 = 0.']
];
