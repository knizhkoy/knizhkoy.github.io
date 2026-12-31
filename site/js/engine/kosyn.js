// Косынка: 0–51, 13 карт каждой масти. Чистые функции, без DOM и хранения.
export const MASTI=['черви','бубны','трефы','пики'];
export const RANGI=['','Т','2','3','4','5','6','7','8','9','10','В','Д','К'];
export const RANGI_IMENA=['','туз','двойка','тройка','четвёрка','пятёрка','шестёрка','семёрка','восьмёрка','девятка','десятка','валет','дама','король'];
export const mast=c=>Math.floor(c/13),rang=c=>c%13+1,red=c=>mast(c)<2;
export const card=(su,r)=>su*13+r-1;
export const imya=c=>RANGI_IMENA[rang(c)]+' ('+MASTI[mast(c)]+')';
export const top=a=>a[a.length-1];
export const validSeed=n=>Number.isInteger(n)&&n>=1&&n<=4294967295;
export function seedRng(seed){
 if(!validSeed(seed))throw Error('Введите номер расклада от 1 до 4 294 967 295.');
 let a=seed>>>0;
 return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};
}
export function razdat(seed,draw=1){
 if(draw!==1&&draw!==3)throw Error('Выберите сдачу по одной или по три карты.');
 const rng=seedRng(seed),deck=Array.from({length:52},(_,i)=>i);
 for(let i=51;i>0;i--){const j=Math.floor(rng()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];}
 const cols=Array.from({length:7},()=>[]);
 // Традиционная раздача рядами: первая карта каждого ряда открытая.
 for(let row=0;row<7;row++)for(let c=row;c<7;c++)cols[c].push(deck.pop());
 return {seed,draw,cols,hidden:[0,1,2,3,4,5,6],stock:deck,waste:[],found:[0,0,0,0]};
}
export const vyigral=s=>s.found.every(n=>n===13);
export const kolFound=s=>s.found.reduce((a,b)=>a+b,0);
export const allOpen=s=>s.hidden.every(n=>n===0);
export const accepts=(column,c)=>column.length===0?rang(c)===13:rang(top(column))===rang(c)+1&&red(top(column))!==red(c);
export const toFound=(s,c)=>s.found[mast(c)]+1===rang(c);
export const kod=m=>m.t==='d'?'d':m.t+':'+[m.c??'',m.i??'',m.to??'',m.su??''].join(':');
export function hody(s,{draw=true,foundationBack=true}={}){
 if(vyigral(s))return [];
 const out=[];
 const targets=(c,source,skip)=>{for(let j=0;j<7;j++)if(j!==skip&&accepts(s.cols[j],c))out.push({...source,to:j});};
 for(let i=0;i<7;i++){
  const a=s.cols[i];
  if(a.length&&toFound(s,top(a)))out.push({t:'cf',c:i,su:mast(top(a))});
  for(let j=s.hidden[i];j<a.length;j++)targets(a[j],{t:'cc',c:i,i:j},i);
 }
 if(s.waste.length){const c=top(s.waste);if(toFound(s,c))out.push({t:'wf',su:mast(c)});targets(c,{t:'wc'},-1);}
 if(foundationBack)for(let su=0;su<4;su++)if(s.found[su])targets(card(su,s.found[su]),{t:'fc',su},-1);
 if(draw&&(s.stock.length||s.waste.length))out.push({t:'d'});
 return out;
}
// Применять только разрешённые ходы; исходное состояние не меняется.
export function applyKnown(s,m){
 const n={...s,cols:s.cols.slice(),hidden:s.hidden.slice(),stock:s.stock,waste:s.waste,found:s.found};
 if(m.t==='d'){
  if(s.stock.length){n.stock=s.stock.slice();n.waste=s.waste.slice();for(let i=0;i<s.draw&&n.stock.length;i++)n.waste.push(n.stock.pop());}
  else{n.stock=s.waste.slice().reverse();n.waste=[];}
 }else if(m.t==='cc'||m.t==='cf'){
  const a=s.cols[m.c],i=m.t==='cf'?a.length-1:m.i,removed=a.slice(i);
  n.cols[m.c]=a.slice(0,i);
  if(n.cols[m.c].length&&n.hidden[m.c]===n.cols[m.c].length)n.hidden[m.c]--;
  if(!n.cols[m.c].length)n.hidden[m.c]=0;
  if(m.t==='cc')n.cols[m.to]=s.cols[m.to].concat(removed);
  else{n.found=s.found.slice();n.found[m.su]++;}
 }else if(m.t==='wc'||m.t==='wf'){
  const c=top(s.waste);n.waste=s.waste.slice(0,-1);
  if(m.t==='wc')n.cols[m.to]=s.cols[m.to].concat(c);
  else{n.found=s.found.slice();n.found[m.su]++;}
 }else if(m.t==='fc'){
  n.found=s.found.slice();n.found[m.su]--;n.cols[m.to]=s.cols[m.to].concat(card(m.su,s.found[m.su]));
 }
 return n;
}
export function hod(s,m){
 if(!m||typeof m.t!=='string')throw Error('Выберите разрешённый ход.');
 const move=hody(s).find(x=>kod(x)===kod(m));
 if(!move)throw Error('Этот ход не разрешён.');
 return applyKnown(s,move);
}
export function invariant(s){
 if(!validSeed(s.seed)||![1,3].includes(s.draw)||s.cols.length!==7||s.hidden.length!==7||s.found.length!==4)return false;
 if(s.found.some(n=>!Number.isInteger(n)||n<0||n>13))return false;
 const all=[...s.stock,...s.waste];
 for(let c=0;c<7;c++){
  const a=s.cols[c],h=s.hidden[c];if(!Number.isInteger(h)||h<0||h>=a.length&&a.length||!a.length&&h!==0)return false;
  all.push(...a);
  for(let j=h+1;j<a.length;j++)if(rang(a[j-1])!==rang(a[j])+1||red(a[j-1])===red(a[j]))return false;
 }
 for(let su=0;su<4;su++)for(let r=1;r<=s.found[su];r++)all.push(card(su,r));
 return all.length===52&&all.every(c=>Number.isInteger(c)&&c>=0&&c<52)&&new Set(all).size===52;
}
export function key(s,canonical=false){
 const cols=s.cols.map((a,i)=>String.fromCharCode(65+s.hidden[i])+':'+String.fromCharCode(...a.map(c=>c+65)));
 if(canonical)cols.sort();
 return cols.join('|')+'/'+String.fromCharCode(...s.found.map(n=>65+n))+'/'+String.fromCharCode(...s.stock.map(n=>65+n))+'/'+String.fromCharCode(...s.waste.map(n=>65+n));
}
// Короткая запись хода: один символ для типа, остальные – параметры.
// При чтении каждая запись заново проверяется движком.
const ALF='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
export function encode(m){
 switch(m.t){
 case 'd':return 'D';
 case 'cc':return 'C'+ALF[m.c]+ALF[m.i]+ALF[m.to];
 case 'cf':return 'F'+ALF[m.c]+ALF[m.su];
 case 'wc':return 'W'+ALF[m.to];
 case 'wf':return 'H'+ALF[m.su];
 case 'fc':return 'R'+ALF[m.su]+ALF[m.to];
 default:throw Error('Неизвестный ход.');
 }
}
export function decode(log){
 if(typeof log!=='string')throw Error('Повреждённая запись.');
 const out=[];
 for(let i=0;i<log.length;){
  const t=log[i++],size={D:0,C:3,F:2,W:1,H:1,R:2}[t];
  if(size===undefined||i+size>log.length)throw Error('Повреждённая запись.');
  const p=Array.from({length:size},()=>ALF.indexOf(log[i++]));
  if(p.some(x=>x<0))throw Error('Повреждённая запись.');
  switch(t){
   case 'D':out.push({t:'d'});break;
   case 'C':out.push({t:'cc',c:p[0],i:p[1],to:p[2]});break;
   case 'F':out.push({t:'cf',c:p[0],su:p[1]});break;
   case 'W':out.push({t:'wc',to:p[0]});break;
   case 'H':out.push({t:'wf',su:p[0]});break;
   case 'R':out.push({t:'fc',su:p[0],to:p[1]});break;
  }
 }
 return out;
}
export function replay(seed,draw,log){
 let s=razdat(seed,draw);const states=[s],moves=decode(log);
 for(const m of moves){s=hod(s,m);states.push(s);}
 if(!invariant(s))throw Error('Повреждённая партия.');
 return {state:s,states,moves};
}
export function session(seed,draw){const state=razdat(seed,draw);return {state,states:[state],moves:[]};}
export function stepGame(g,m){const state=hod(g.state,m);return {state,states:[...g.states,state],moves:[...g.moves,m]};}
export function undoGame(g){if(!g.moves.length)return g;const states=g.states.slice(0,-1);return {state:top(states),states,moves:g.moves.slice(0,-1)};}
export const saveLog=g=>g.moves.map(encode).join('');
export function toFoundation(s,source){return hody(s).find(m=>source.t==='w'?m.t==='wf':source.t==='c'&&m.t==='cf'&&m.c===source.c&&source.i===s.cols[source.c].length-1)||null;}
export function moveSource(s,m){if(m.t==='d')return null;if(m.t==='wc'||m.t==='wf')return {t:'w'};if(m.t==='fc')return {t:'f',su:m.su};return {t:'c',c:m.c,i:m.t==='cf'?s.cols[m.c].length-1:m.i};}
export function sameSource(a,b){return Boolean(a&&b&&a.t===b.t&&a.c===b.c&&a.i===b.i&&a.su===b.su);}
export function pickMove(s,source,target){
 return hody(s).find(m=>sameSource(source,moveSource(s,m))&&(target.t==='c'?m.to===target.c:target.t==='f'&&['cf','wf'].includes(m.t)&&m.su===target.su))||null;
}
export function hint(s){
 const moves=hody(s);
 const f=moves.find(m=>m.t==='cf'||m.t==='wf');if(f)return f;
 const opens=moves.find(m=>m.t==='cc'&&m.i===s.hidden[m.c]&&s.hidden[m.c]>0);if(opens)return opens;
 const waste=moves.find(m=>m.t==='wc');if(waste)return waste;
 return moves.find(m=>m.t==='cc'&&!(m.i===0&&!s.cols[m.to].length))??moves.find(m=>m.t==='d')??moves[0]??null;
}
