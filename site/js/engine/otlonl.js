// Игра «Найди отличия». Чистые функции, без DOM и сети.
import { RISUNKI } from './otlonl-risunki.js';
export const WIDTH=700, HEIGHT=440, LEVELS=[5,7,10];
const S=(id,n,bg,ground,accent,rows)=>({id,n,bg,ground,accent,rows:rows.map(r=>r.split(' '))});
export const SCENES=[
 S('kuhnya','Кухня','#f9e5ca','#e9bd92','#f4d6aa',[
 'kettle cup jar bottle cup kettle jar','plate bread cake spoon fork pan plate','apple lemon pear tomato bread cheese egg','bottle pan cup basket apple spoon kettle']),
 S('dvor','Двор','#dcefdc','#b6d9ae','#cae5d0',[
 'tree bird kite house tree kite bird','bench swing bike ball car pot flower','bike ball bench car kite swing flower','cat pot ball bunny house tree backpack']),
 S('ogorod','Огород','#e5eecd','#d6b58a','#c8dfb6',[
 'tree pot flower bird watering fern tree','carrot tomato pumpkin carrot tomato pumpkin pear','rake wheelbarrow shovel bucket watering gloves rake','basket apple grapes pear watermelon tomato basket']),
 S('more','Море','#c8e9f1','#99c9e6','#b9e0ee',[
 'bird boat lighthouse bird buoy boat bird','fish turtle crab fish octopus shell fish','anchor shell octopus turtle fish crab buoy','bucket shell boat crab fish anchor turtle']),
 S('les','Лес','#dce8bb','#b7cd95','#c9ddb1',[
 'pine tree bird owl pine tree bird','fox bunny bear fern cat bunny butterfly','mushroom fern acorn mushroom flower acorn fern','basket mushroom pine butterfly mushroom acorn pot']),
 S('vokzal','Вокзал','#e5ecee','#cbbdad','#d9e3e5',[
 'clock sign lantern clock sign lantern clock','train car train train car train car','suitcase bag backpack suitcase ticket bag suitcase','cap ticket bottle backpack bag cap ticket']),
 S('klass','Класс','#e7eff9','#d6baa3','#d5e3f4',[
 'clock globe book pencil globe ruler clock','book backpack ruler book eraser pencil backpack','scissors palette book pencil ruler eraser scissors','bag ball cup apple book backpack blocks']),
 S('zoopark','Зоопарк','#e6efd1','#ceca9f','#dae6bf',[
 'tree lion monkey giraffe tree bird elephant','panda zebra penguin bear lion giraffe owl','turtle fox monkey elephant bunny panda zebra','basket flower pot bird tree butterfly watering']),
 S('gorka','Зимняя горка','#e3f1fa','#c5dfee','#f1f8fc',[
 'pine snow snowflake pine snowflake snow pine','sled ski skate mitten scarf ski sled','boots cap scarf mitten skate boots cap','snow ball sled ski snowflake mitten backpack']),
 S('masterskaya','Мастерская','#f9e6cb','#c9b6a1','#f0d6b4',[
 'hammer wrench saw drill rake hammer wrench','screw tape brush paint drill screw shovel','gloves tape wrench hammer brush scissors paint','box_placeholder saw drill gloves tape bucket hammer'].map(r=>r.replace('box_placeholder','chest'))),
 S('rynok','Рынок','#f6e3cf','#d9ba95','#f2d6ac',[
 'basket apple pear grapes lemon basket pear','tomato pumpkin carrot watermelon tomato pumpkin carrot','bread cake cheese egg jar bread cake','bag basket grapes apple pear cheese bottle']),
 S('kosmos','Космос','#243958','#405574','#354968',[
 'star planet moon star planet moon star','rocket ufo satellite astronaut rocket satellite ufo','planet star astronaut telescope moon rocket planet','satellite astronaut telescope ufo star astronaut rocket']),
 S('zamok','Замок','#f2e3d4','#c8b6a1','#e7d4c2',[
 'tower flag crown tower flag crown tower','shield lantern key chest goblet shield lantern','goblet crown flag shield chest goblet key','house bird tree lantern flower tower chest']),
 S('komnata','Комната','#f4e1ee','#d9b9bd','#ead1df',[
 'lamp clock mirror book lamp hanger clock','chair pillow teddy ball blocks drum pillow','backpack book car blocks teddy lamp car','cup pot flower chair drum mirror hanger'])
];
const palette=['#e87970','#5ca7d6','#edbd53','#7fba83','#ad8bc5','#e9a26a'];
const opposite=[2,3,1,0,5,1];
const COLORMASS=new Set(['panda','penguin','zebra','moon','screw','snowflake','hanger','mirror','telescope','anchor','satellite','giraffe','bird','saw','wrench','boat','scissors','hammer','brush','rake','snow','fork','spoon','pencil','ruler','ski','skate','snowflake','flag','carrot','watering','sign','watermelon','wheelbarrow']);
const ROT=new Set(['carrot','lemon','spoon','fork','kettle','pan','kite','bike','shovel','rake','hammer','boots','fish','anchor','telescope','flag','key','brush','pencil','ruler','scissors','saw','wrench','rocket','watering','boat','sled','ski','skate','gloves','mitten','scarf']);
const CHANGED=['цвет','форма','поворот','пропажа','замена','число'];
export function rng(seed) {
 let x=Number(seed)>>>0;
 return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const shuffle=(r,a)=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b};
export function validNumber(n){return typeof n==='number'&&Number.isSafeInteger(n)&&n>=1&&n<=4294967295}
const getScene=id=>SCENES.find(s=>s.id===id);
const f=n=>+n.toFixed(3);
const q=(d,fill,stroke='none',lw=0)=>({d,fill,stroke,lw,m:[0,0,1]});
function rect(x,y,w,h,fill,stroke='none',lw=0){return q(`M${x} ${y}L${x+w} ${y}L${x+w} ${y+h}L${x} ${y+h}Z`,fill,stroke,lw)}
const line=(d,s,l=2)=>q(d,'none',s,l);
const ellipse=(x,y,a,b,color,stroke='none',lw=0)=>{const k=.55228475,u=a*k,v=b*k;return q(`M${f(x+a)} ${f(y)}C${f(x+a)} ${f(y+v)} ${f(x+u)} ${f(y+b)} ${f(x)} ${f(y+b)}C${f(x-u)} ${f(y+b)} ${f(x-a)} ${f(y+v)} ${f(x-a)} ${f(y)}C${f(x-a)} ${f(y-v)} ${f(x-u)} ${f(y-b)} ${f(x)} ${f(y-b)}C${f(x+u)} ${f(y-b)} ${f(x+a)} ${f(y-v)} ${f(x+a)} ${f(y)}Z`,color,stroke,lw)}
// Декор фона неизменен на обоих рисунках. Полки, дорожки и берег задают место действия.
function background(s){
 const out=[rect(0,0,WIDTH,HEIGHT,s.bg)];
 const shelf=['kuhnya','klass','masterskaya','rynok','komnata','vokzal','zamok'].includes(s.id);
 if(shelf){
   if(s.id==='kuhnya'){for(let x=0;x<WIDTH;x+=50)out.push(line(`M${x} 0V440`,'#eed1b2',1));for(let y=0;y<HEIGHT;y+=44)out.push(line(`M0 ${y}H700`.replace('H700','L700 '+y),'#eed1b2',1));}
   if(s.id==='klass')for(let i=0;i<7;i++)out.push(rect(i*100+13,2,74,106,'#d6e7f7','#c2d5e8',1));
   if(s.id==='masterskaya')for(let y=12;y<HEIGHT;y+=28)for(let x=15;x<WIDTH;x+=35)out.push(ellipse(x,y,2,2,'#ccad90'));
   if(s.id==='rynok')for(let i=0;i<14;i++)out.push(rect(i*50,0,50,13,i%2?'#fff4d7':'#e4a29a'));
   if(s.id==='vokzal')for(let i=0;i<7;i++)out.push(rect(i*100+4,0,92,104,'#d1e6e7','#bbcfd3',1));
   if(s.id==='zamok')for(let y=0;y<HEIGHT;y+=28){out.push(line(`M0 ${y}L700 ${y}`,'#deccba',1.4));for(let x=(y/28)%2*35;x<WIDTH;x+=70)out.push(line(`M${x} ${y}L${x} ${y+28}`,'#deccba',1.4))}
   if(s.id==='komnata')for(let x=0;x<WIDTH;x+=70)out.push(rect(x,0,35,440,'#eed9e9'));
   for(let y=0;y<HEIGHT;y+=110){out.push(rect(0,y+93,WIDTH,17,s.ground));out.push(line(`M0 ${y+93}L700 ${y+93}`,s.accent,4));}
 }else if(s.id==='kosmos'){
  for(let i=0;i<110;i++){let x=(i*137+15)%WIDTH,y=(i*73+9)%HEIGHT;out.push(ellipse(x,y,i%4===0?2.2:1.2,i%4===0?2.2:1.2,i%4===0?'#f5d791':'#8aa4ca'));}
  out.push(q('M0 426Q140 310 340 395Q530 460 700 365L700 440L0 440Z','#314965'));
 }else if(s.id==='more'){
  for(let y=0;y<HEIGHT;y+=110)out.push(q(`M0 ${y+75}Q87 ${y+56} 175 ${y+75}Q263 ${y+94} 350 ${y+75}Q438 ${y+56} 525 ${y+75}Q613 ${y+94} 700 ${y+75}L700 ${y+110}L0 ${y+110}Z`,s.ground));
  for(let y=15;y<HEIGHT;y+=46)for(let x=5+(y%7)*7;x<WIDTH-25;x+=77)out.push(line(`M${x} ${y}Q${x+12} ${y-5} ${x+24} ${y}`,'#e4f6fa',2.1));
 }else{
   for(let y=0;y<HEIGHT;y+=110){out.push(q(`M0 ${y+64}Q130 ${y+84} 260 ${y+64}Q450 ${y+45} 700 ${y+62}L700 ${y+110}L0 ${y+110}Z`,y===0?s.accent:s.ground));out.push(line(`M0 ${y+98}Q180 ${y+104} 350 ${y+98}Q530 ${y+90} 700 ${y+98}`,s.accent,3))}
   if(s.id==='dvor'||s.id==='zoopark'){for(let x=10;x<700;x+=55)out.push(rect(x,2,9,38,s.ground));out.push(rect(0,11,700,5,s.ground),rect(0,30,700,5,s.ground))}
   for(let i=0;i<50;i++){const x=(i*123+47)%WIDTH,y=(i*61+11)%HEIGHT;out.push(line(`M${x} ${y}L${x-4} ${y-6}M${x} ${y}L${x+4} ${y-6}`,s.id==='gorka'?'#ffffff':s.accent,1.8))}
 }
 return out;
}
// Трансформируем абсолютные координаты M/L/C/Q. Изначальные кривые сохранены.
function transform(d,x,y,scale,ang=0,stretch=1){
 const a=ang*Math.PI/180,cs=Math.cos(a)*scale,sn=Math.sin(a)*scale;
 const tokens=d.match(/[A-Z]|-?(?:[0-9]*\.)?[0-9]+/g)||[];
 let i=0,px=0,py=0,sx=0,sy=0,cmd='';
 const out=[];const xy=(u,v)=>`${f(x+u*stretch*cs-v*sn)} ${f(y+u*stretch*sn+v*cs)}`;
 while(i<tokens.length){
  if(/^[A-Z]$/.test(tokens[i]))cmd=tokens[i++];
  if(cmd==='Z'){out.push('Z');px=sx;py=sy;cmd='';continue;}
  if(cmd==='H'||cmd==='V'){
   if(cmd==='H')px=Number(tokens[i++]);else py=Number(tokens[i++]);out.push('L'+xy(px,py));continue;
  }
  const n={M:1,L:1,Q:2,C:3}[cmd];if(!n)throw new Error('Неизвестная команда контура: '+cmd);
  const pts=[];for(let j=0;j<n;j++){px=Number(tokens[i++]);py=Number(tokens[i++]);pts.push(xy(px,py))}
  out.push(cmd+pts.join(' '));if(cmd==='M'){sx=px;sy=py;cmd='L';}
 }
 return out.join('');
}
function iconPart(o,scale=1,dx=0,dy=0){
 return RISUNKI[o.kind](palette[o.color]).map(p=>({
  ...p,d:transform(p.d,o.x+dx,o.y+dy,o.scale*scale,o.angle,o.stretch??1),m:[0,0,1],
  lw:f(p.lw*o.scale*scale)
 }));
}
function renderObject(o){
 if(o.gone)return [];
 if(o.count===2)return [...iconPart(o,.49,-19),...iconPart(o,.49,19)];
 return iconPart(o);
}
export function create(sceneId,level,number){
 const s=getScene(sceneId);if(!s||!LEVELS.includes(level)||!validNumber(number))throw new Error('Выберите картинку, уровень и номер партии от 1 до 4 294 967 295.');
 const r=rng((number^Math.imul(SCENES.indexOf(s)+1,0x9e3779b9)^level)>>>0);
 const a=s.rows.flatMap((row,j)=>shuffle(r,row).map((kind,i)=>({id:j*7+i,kind,x:Math.max(53,Math.min(647,50+i*100+Math.floor(r()*7)-3)),y:55+j*110+Math.floor(r()*9)-4,color:Math.floor(r()*palette.length),scale:.85+Math.floor(r()*8)/100,angle:0,count:1,gone:false})));
 const b=a.map(o=>({...o}));
 const parity=Math.floor(r()*2);
 const chosen=shuffle(r,a.filter((o,i)=>(Math.floor(i/7)+i%7)%2===parity)).slice(0,level);
 let removed=0;
 const diffs=chosen.map((o,j)=>{
   const v=b[o.id];let mode=CHANGED[(j+number)%CHANGED.length];
   if(mode==='цвет'&&COLORMASS.has(o.kind))mode='замена';
   if(mode==='поворот'&&!ROT.has(o.kind))mode='форма';
   if(mode==='форма'&&['spoon','fork','fern','hanger','pencil','ruler','ski','snowflake','rake','shovel','anchor','key','brush','telescope','satellite'].includes(o.kind))mode='замена';
   if(mode==='пропажа'&&removed>=2)mode='замена';
   if(mode==='цвет')v.color=opposite[o.color];
   else if(mode==='форма'){v.stretch=.62;v.scale=o.scale*.88;}
   else if(mode==='поворот'){v.angle=70;v.scale=o.scale*.88;}
   else if(mode==='пропажа'){v.gone=true;removed++;}
   else if(mode==='число')v.count=2;
   else {const others=[...new Set(s.rows.flat())].filter(k=>k!==o.kind);v.kind=pick(r,others);v.color=(o.color+2)%palette.length;}
   return {id:o.id,x:o.x,y:o.y,r:50,mode};
 });
 return {scene:sceneId,level,number,a,b,diffs,background:background(s)};
}
export function parts(game,side=0,found=[]){
 const os=side===1?game.b:game.a;
 return [...game.background,...os.flatMap(renderObject),...game.diffs.filter(d=>found.includes(d.id)).flatMap(({x,y})=>[ellipse(x,y,50,50,'none','#fff9ed',8),ellipse(x,y,49,49,'none','#d0406e',4)])];
}
export function hit(game,x,y){
 if(!Number.isFinite(x)||!Number.isFinite(y)||x<0||x>WIDTH||y<0||y>HEIGHT)return null;
 const d=game.diffs.find(d=>(d.x-x)**2+(d.y-y)**2<=d.r**2);return d?d.id:null;
}
export function play(game,state,x,y){
 const id=hit(game,x,y);if(id===null)return {...state,misses:state.misses+1,result:'miss'};
 if(state.found.includes(id))return {...state,result:'repeat'};
 const found=[...state.found,id];return {...state,found,result:found.length===game.level?'win':'hit'};
}
export function tip(game,state){const d=game.diffs.find(d=>!state.found.includes(d.id));return d?{...state,found:[...state.found,d.id],hints:state.hints+1,result:state.found.length+1===game.level?'win':'hint'}:state}
export const blank=()=>({found:[],misses:0,hints:0,result:''});
export function restore(game,s){const old=s||{};const valid=Array.isArray(old.found)?[...new Set(old.found.filter(id=>game.diffs.some(d=>d.id===id)))]:[];return {found:valid,misses:Number.isSafeInteger(old.misses)&&old.misses>=0?old.misses:0,hints:Number.isSafeInteger(old.hints)&&old.hints>=0?Math.min(old.hints,valid.length):0,result:valid.length===game.level?'win':''}}
export function daily(date){const s=String(date);if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return null;let n=2166136261;for(const c of s)n=Math.imul(n^c.charCodeAt(0),16777619)>>>0;return {scene:SCENES[n%SCENES.length].id,level:7,number:n||1}}
export function svgBody(game,side=0,found=[]){return parts(game,side,found).map(p=>`<path d="${p.d}" fill="${p.fill??'none'}" stroke="${p.stroke??'none'}" stroke-width="${p.lw}" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}
export function svg(game,side=0,found=[]){return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}">${svgBody(game,side,found)}</svg>`}
// Те же линии в миллиметрах для PDF и SVG А4. Под картинкой – отдельные ответы.
export function sheetParts(game,answers=false){
 const scale=.26,x=14,y1=31,y2=151;
 const drawing=(side,y)=>parts(game,side,answers?game.diffs.map(d=>d.id):[]).map(p=>({...p,m:[x,y,scale],stroke:p.stroke==='none'?undefined:p.stroke,fill:p.fill==='none'?undefined:p.fill,lw:p.lw*scale}));
 const scene=getScene(game.scene).n;
 return [
 {t:answers?`${scene}: ответы`:`Найди ${game.level} отличий: ${scene.toLowerCase()}`,x:105,y:16,size:6.2},
 {t:answers?'Все отличия обведены.':'Сравни рисунки и обведи отличия.',x:105,y:24,size:4.5,c:'#354658'},
 ...drawing(0,y1),...drawing(1,y2),
 {t:answers?'Сверь найденные отличия.':`Найдено: ______ из ${game.level}`,x:105,y:276,size:4.5,c:'#354658'}
 ];
}
