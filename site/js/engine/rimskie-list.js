// Листы А4 в формате engine/list.js. Координаты и размеры в мм.
import { vRimskie, izRimskikh, vek } from './rimskie.js';
const roman = n => vRimskie(n).rimskoe;
const W = 186, L = 12;
const seq = n => Array.from({length:n}, (_,i)=>i+1);
const txt = (l,t,x,y,size=5,sleva=false) => l.push({t:String(t),x,y,size,sleva,zhirno:!sleva});
const path = (l,pts,lw=.35,close=false,fill='none') => l.push({d:pts.map((p,i)=>(i?'L':'M')+' '+p.map(n=>Math.round(n*1000)/1000).join(' ')).join(' ')+(close?' Z':''),m:[0,0,1],stroke:'#222222',lw,fill});
const line = (l,x,y,X,Y,lw=.33)=>path(l,[[x,y],[X,Y]],lw);
const rect = (l,x,y,w,h,lw=.35)=>path(l,[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],lw,true);
function dash(l,x,y,X,Y) {
  const d=Math.hypot(X-x,Y-y);
  for(let s=0;s<d;s+=4) {
    const a=s/d,b=Math.min(s+2.3,d)/d;
    line(l,x+(X-x)*a,y+(Y-y)*a,x+(X-x)*b,y+(Y-y)*b,.25);
  }
}
function grid(l,x,y,w,h,c,r,cut=false) {
  const f=cut?dash:line;
  for(let i=0;i<=c;i++) f(l,x+i*w/c,y,x+i*w/c,y+h);
  for(let i=0;i<=r;i++) f(l,x,y+i*h/r,x+w,y+i*h/r);
}
function head(title,sub='') {
  const l=[]; txt(l,title,105,22,6);
  if(sub) txt(l,sub,105,31,4.4);
  return l;
}
function name(l) {txt(l,'Имя:',L,42,4.5,true);line(l,29,42,115,42);}
function circle(l,x,y,r,lw=.45) {
  path(l,Array.from({length:72},(_,i)=>[x+r*Math.cos(i*Math.PI/36),y+r*Math.sin(i*Math.PI/36)]),lw,true);
}
function table20() {
  const l=head('Римские числа от 1 до 20','Читайте числа по порядку.');
  grid(l,L,39,W,240,4,5);
  seq(20).forEach((n,i)=>{const x=L+(i%4+.5)*W/4,y=39+Math.floor(i/4)*48;txt(l,n,x,y+19,9);txt(l,roman(n),x,y+35,8);});
  return l;
}
function table100() {
  const l=head('Римские числа от 1 до 100','В каждой клетке – число и его римская запись.');
  grid(l,L,38,W,240,5,20);
  seq(100).forEach((n,i)=>{const x=L+(i%5+.5)*W/5,y=38+Math.floor(i/5)*12;txt(l,n,x,y+4.9,4.4);txt(l,roman(n),x,y+10.6,4.4);});
  return l;
}
function centuries() {
  const l=head('Таблица веков I–XXI','В таблице указаны первый и последний годы.');
  const xs=[12,48,123,198],y=38,h=10.8;
  for(const x of xs)line(l,x,y,x,y+h*22);
  for(let i=0;i<=22;i++)line(l,12,y+i*h,198,y+i*h);
  ['Век','Наша эра','До нашей эры'].forEach((s,i)=>txt(l,s,(xs[i]+xs[i+1])/2,y+7,4.7));
  seq(21).forEach((n,i)=>{
    const a=vek(n*100),b=vek(n*100,true),Y=y+(i+1)*h+7;
    [a.rimskiy,a.nachalo+'–'+a.konec,b.nachalo+'–'+b.konec].forEach((s,j)=>txt(l,s,(xs[j]+xs[j+1])/2,Y,4.7));
  });return l;
}
function memo() {
  const l=head('Семь знаков и правила','Учебная запись: числа от 1 до 3999.');
  grid(l,L,39,W,29,7,1);
  [1,5,10,50,100,500,1000].forEach((n,i)=>{let x=L+(i+.5)*W/7;txt(l,roman(n),x,51,9);txt(l,n,x,63,5);});
  const rules=[
    ['Складывайте знаки от большего к меньшему.','XVI = 10 + 5 + 1 = 16'],
    ['Запомните шесть пар с вычитанием.','IV = 4, IX = 9, XL = 40','XC = 90, CD = 400, CM = 900'],
    ['I, X, C, M – не больше трёх подряд.','III = 3; XXX = 30'],
    ['V, L, D не повторяйте в одном числе.','VV неверно; X = 10'],
    ['Записывайте разряды по порядку.','24 = 20 + 4 = XXIV'],
    ['Ноль не имеет обычной римской записи.','На часах иногда пишут IIII вместо IV.']
  ];
  let y=81;
  rules.forEach((r,i)=>{txt(l,(i+1)+'. '+r[0],L,y,4.5,true);r.slice(1).forEach((s,j)=>txt(l,s,L+9,y+8*(j+1),5,true)); y+=r.length*8+8;});
  return l;
}
function clock() {
  const l=head('Циферблат с римскими числами','Вырежьте круг и две стрелки с помощью взрослого.');
  circle(l,105,119,77);
  circle(l,105,119,1.8);
  seq(60).forEach(n=>{const a=n*Math.PI/30;const r=n%5===0?70:73;line(l,105+r*Math.sin(a),119-r*Math.cos(a),105+75*Math.sin(a),119-75*Math.cos(a),n%5===0?.75:.3);});
  seq(12).forEach(n=>{const a=n*Math.PI/6;txt(l,roman(n),105+58*Math.sin(a),119-58*Math.cos(a)+2.6,7.5);});
  txt(l,'Короткая стрелка – часовая',105,212,4.6);
  const arrow=(x,y,len)=>{path(l,[[x,y-3],[x+len-12,y-3],[x+len-12,y-7],[x+len,y],[x+len-12,y+7],[x+len-12,y+3],[x,y+3]],.5,true);circle(l,x+4,y,1.5);};
  arrow(79,225,52);txt(l,'Длинная стрелка – минутная',105,244,4.6);arrow(69,257,72);
  txt(l,'Совместите кружки стрелок с центром часов.',105,278,4.4);return l;
}
function cards(isRoman) {
  const l=head(isRoman?'Карточки: римские числа':'Карточки: обычные числа','Разрежьте по пунктиру. Найдите пары.');
  grid(l,L,39,W,240,4,5,true);
  seq(20).forEach((n,i)=>txt(l,isRoman?roman(n):n,L+(i%4+.5)*W/4,39+(Math.floor(i/4)+.5)*48+3,8));
  return l;
}
export function exerciseTasks(level) {
  const sets=[[1,4,6,9,11,15,18,20,3,7,12,16],[23,39,44,58,73,99,27,40,64,90,100,86],[104,399,944,1984,2026,3999,507,1492]];
  if(!sets[level-1]) throw new RangeError('Выберите уровень от 1 до 3.');
  const a=sets[level-1].map((n,i)=>i%2===0?{kind:'to',n,q:'Римскими: '+n,a:roman(n)}:{kind:'from',n,q:'Обычными: '+roman(n),a:String(n)});
  if(level===3) {
    [1700,2001].forEach(n=>a.push({kind:'century',n,q:'Век: '+n+' год',a:vek(n).rimskiy}));
    [44,101].forEach(n=>a.push({kind:'bce',n,q:'Век: '+n+' г. до н. э.',a:vek(n,true).rimskiy}));
  }
  return a;
}
function exerciseSheet(level,answer=false) {
  const l=head(answer?'Ответы. Уровень '+level:'Римские числа. Уровень '+level,answer?'Сверьте ответы с заданием.':'Запишите ответы рядом с заданиями.');
  if(!answer)name(l);
  const a=exerciseTasks(level);
  a.forEach((t,i)=>{
    const x=12+(i%2)*93,y=57+Math.floor(i/2)*37;
    rect(l,x,y,93,37);
    txt(l,(i+1)+'. '+t.q,x+3,y+10,4.5,true);
    if(answer)txt(l,t.a,x+46.5,y+26,6);
    else line(l,x+5,y+28,x+88,y+28,.3);
  });return l;
}
function lotto() {
  const a=head('Римское лото: два поля','Накройте обычные числа римскими карточками.');
  const nums=[[4,13,1,8,16,10,6,18,11],[15,3,12,7,2,17,9,14,5]];
  nums.forEach((row,k)=>{const y=43+k*119;txt(a,'Игрок '+(k+1),105,y,5);grid(a,36,y+6,138,96,3,3);row.forEach((n,i)=>txt(a,n,36+(i%3+.5)*46,y+6+(Math.floor(i/3)+.5)*32+3,8));});
  const b=head('Римское лото: карточки','Разрежьте по пунктиру, перемешайте и тяните.');
  grid(b,36,39,138,240,3,6,true);
  seq(18).forEach((n,i)=>txt(b,roman(n),36+(i%3+.5)*46,39+(Math.floor(i/3)+.5)*40+3,7));
  return [a,b];
}
// Палочки одной длины. В пустых клетках и по краям числа можно ставить I.
// Внутри числа пустых клеток быть не должно. Знак равенства неподвижен.
const PAT={ '':[], I:[0], V:[1,2], X:[1,3], '+':[0,1], '−':[0] };
const pad=s=>s.padEnd(3,' ').split('').map(c=>c.trim());
const shape=(a,o,b,c)=>[...pad(a),o,...pad(b),...pad(c)];
const mask=s=>PAT[s].reduce((n,i)=>n|(1<<i),0);
const read=(m,k)=>Object.keys(PAT).find(s=>(k===3?['+','−']:['','I','V','X']).includes(s)&&mask(s)===m);
function readNumber(s) {
  const v=s.map(c=>c||' ').join('').trim();
  if(!v||v.includes(' '))return null;
  try {const r=izRimskikh(v);return r.valid&&r.chislo<=20?r.chislo:null;}catch{return null;}
}
function validEquation(s) {
  if(s.some(c=>c===undefined))return false;
  const a=readNumber(s.slice(0,3)),b=readNumber(s.slice(4,7)),c=readNumber(s.slice(7,10));
  return a!==null&&b!==null&&c!==null&&(s[3]==='+'?a+b:a-b)===c;
}
export function stickSolutions(s) {
  const ms=s.map(mask),sol=[];
  for(let i=0;i<10;i++)for(let b=0;b<(i===3?2:4);b++)if(ms[i]&(1<<b))
    for(let j=0;j<10;j++)for(let c=0;c<(j===3?2:4);c++)if(!(ms[j]&(1<<c))) {
      const next=ms.slice();next[i]&=~(1<<b);next[j]|=1<<c;
      const symbols=next.map(read);
      if(validEquation(symbols))sol.push({symbols,from:[i,b],to:[j,c]});
    }
  return sol;
}
let cachedPuzzles;
export function stickPuzzles() {
  if(cachedPuzzles)return JSON.parse(JSON.stringify(cachedPuzzles));
  const vals=seq(20).map(roman).filter(s=>s.length<=3),puzzles=[],seen=new Set();
  for(const a of vals)for(const o of ['+','−'])for(const b of vals)for(const c of vals) {
    const s=shape(a,o,b,c);
    if(validEquation(s))continue;
    const sol=stickSolutions(s);
    if(sol.length!==1)continue;
    const type=sol[0].from[0]===sol[0].to[0]?'rotate':(sol[0].from[0]===3||sol[0].to[0]===3?'operator':'transfer');
    if(puzzles.filter(p=>p.type===type).length>=2)continue;
    const key=a+o+b+'='+c;
    if(seen.has(key))continue;seen.add(key);
    puzzles.push({symbols:s,solution:sol[0],type});
    if(puzzles.length===6){cachedPuzzles=puzzles;return JSON.parse(JSON.stringify(puzzles));}
  }
  return puzzles;
}
const sticks=(l,s,x,y)=> {
  const len=9,dx=len/2,dy=len*Math.sqrt(3)/2;
  for(let k=0;k<s.length;k++){
    const X=x+k*15+(k>=7?15:0),Y=y;
    if(k!==3)rect(l,X-6,Y-6,12,12,.25);
    const seg=k===3?[[[-4.5,0],[4.5,0]],[[0,-4.5],[0,4.5]]]:
      [[[0,-4.5],[0,4.5]],[[-dx,-dy/2],[0,dy/2]],[[0,dy/2],[dx,-dy/2]],[[0,-dy/2],[-dx,dy/2]]];
    for(const i of PAT[s[k]]){const [a,b]=seg[i];line(l,X+a[0],Y+a[1],X+b[0],Y+b[1],1);}
  }
  const X=x+7*15;line(l,X-4.5,y-2.2,X+4.5,y-2.2,1);line(l,X-4.5,y+2.2,X+4.5,y+2.2,1);
};
function sticksPage(answer) {
  const l=head(answer?'Ответы: счётные палочки':'Переложите одну палочку','Исправьте равенства по правилам ниже.');
  ['Меняйте I, V, X и знаки +, −. Знак = оставьте.','Пустые клетки допустимы по краям числа.','Не оставляйте пробелов между буквами числа.','Палочки не ломайте. Числа от I до XX.'].forEach((s,i)=>txt(l,s,105,41+i*7,4.4));
  stickPuzzles().forEach((p,i)=>{const y=76+i*39;txt(l,(i+1)+'.',14,y+1,4.5,true);sticks(l,answer?p.solution.symbols:p.symbols,27,y);if(!answer)line(l,26,y+13,187,y+13);});
  return l;
}
export const VIDY_RIMSKIE=[
 ['table20','Таблица 1–20'],['table100','Таблица 1–100'],['centuries','Таблица веков I–XXI'],['memo','Семь знаков и правила'],['clock','Циферблат и стрелки'],['cards','Карточки 1–20'],['exercises','Задания: три уровня'],['level1','Задания: уровень 1'],['level2','Задания: уровень 2'],['level3','Задания: уровень 3'],['lotto','Римское лото'],['sticks','Счётные палочки']
];
export function listRimskie(kind) {
  switch(kind){
    case 'table20':return [table20()];
    case 'table100':return [table100()];
    case 'centuries':return [centuries()];
    case 'memo':return [memo()];
    case 'clock':return [clock()];
    case 'cards':return [cards(false),cards(true)];
    case 'exercises':return [1,2,3].map(n=>exerciseSheet(n)).concat([1,2,3].map(n=>exerciseSheet(n,true)));
    case 'level1':case 'level2':case 'level3':{const n=Number(kind.slice(-1));return [exerciseSheet(n),exerciseSheet(n,true)];}
    case 'lotto':return lotto();
    case 'sticks':return [sticksPage(false),sticksPage(true)];
    default:throw new RangeError('Неизвестный вид листа.');
  }
}
