import {LEVELS,valid,validSeed,empty,makeBoard,generate,start,act,deduce,publicValues,restore,saveState,makeExercises,exact} from './engine/saper.js';
import {gotovo,schitaem} from './engine/zadachka.js';
const $=id=>document.getElementById('sp-'+id),root=document.getElementById('saper'),game=$('game'),board=$('board'),KEY='kn-saper-onlayn-v1';
const hedgehog='<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M7 28 3 20 9 18 6 10 15 13 17 5 23 12 29 6 31 15 37 17 33 24 37 28 27 33 13 33Z" fill="#75503a" stroke="#503423"/><path d="M15 28q5-17 16-9l6 7-5 5H16Z" fill="#f4cda2"/><circle cx="30" cy="23" r="1.5"/><circle cx="37" cy="26" r="2"/><path d="M14 32v3m13-3v3" stroke="#503423" stroke-width="2"/></svg>';
const flag='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M9 27V5l18 3-18 8" stroke="#8c2822" stroke-width="2.5" stroke-linejoin="round" fill="#e05b51"/><path d="M4 27h12" stroke="#8c2822" stroke-width="2.5"/></svg>';
let s,records={},lastSaved=null,blocked=false,warning=false,busy=false,token=0,mode='open',marked=null,focus=0;
const newSeed=()=>Math.floor(Math.random()*4294967295)+1;
function fresh(w,h,k,seed,logical){return {...empty(w,h,k,seed,logical),elapsed:0};}
function recordKey(a){return [a.w,a.h,a.k,a.logical?'log':'any'].join('x');}
try{lastSaved=localStorage.getItem(KEY);if(lastSaved){const data=JSON.parse(lastSaved);s=restore(data.state);if(!s)warning=true;else if(data.records&&typeof data.records==='object')for(const [k,v] of Object.entries(data.records))if(/^\d+x\d+x\d+x(log|any)$/.test(k)&&Number.isSafeInteger(v)&&v>=0)records[k]=v;}}catch{warning=true;}
if(!s)s=fresh(...LEVELS.easy,newSeed(),true);
let lastTime=Date.now(),visible=!document.hidden;
function tick(){const now=Date.now();if(visible&&!busy&&!blocked&&s.result==='playing')s.elapsed+=Math.max(0,now-lastTime);lastTime=now;}
function clock(t){const n=Math.floor(t/1000);return Math.floor(n/60)+':'+String(n%60).padStart(2,'0');}
function info(t){$('message').textContent=t;}
function store(){if(blocked)return;try{if(localStorage.getItem(KEY)!==lastSaved){blocked=true;info('Партия изменилась в другой вкладке. Обновите страницу.');return;}const raw=JSON.stringify({state:saveState(s),records});localStorage.setItem(KEY,raw);lastSaved=raw;warning=false;}catch{warning=true;} $('storage').textContent=warning?'Браузер не сохранил партию.':'';}
function config(){
 const level=Object.keys(LEVELS).find(k=>LEVELS[k].every((v,i)=>v===[s.w,s.h,s.k][i]))||'custom';$('level').value=level;$('custom').hidden=level!=='custom';$('w').value=s.w;$('h').value=s.h;$('k').value=s.k;$('seed').value=s.seed;$('logical').checked=s.logical;
}
function render(keepFocus=false){
 const sx=$('scroll').scrollLeft,sy=$('scroll').scrollTop;board.style.setProperty('--saper-cols',s.w);board.setAttribute('aria-rowcount',s.h);board.setAttribute('aria-colcount',s.w);
 board.innerHTML=Array.from({length:s.h},(_,r)=>'<div role="row" class="saper-row">'+Array.from({length:s.w},(_,c)=>{const i=r*s.w+c,v=s.board?.values[i],open=s.open[i],lost=(s.result==='lost'||s.result==='won')&&v===-1,flagged=s.flags[i],wrong=s.result==='lost'&&flagged&&v!==-1,show=open||lost,label=(r+1)+' ряд, '+(c+1)+' столбец: '+(show?(v===-1?'ёжик':v===0?'пусто':v):flagged?'флажок':'закрыто');
 return '<button type="button" role="gridcell" data-cell="'+i+'" tabindex="'+(i===focus?0:-1)+'" aria-label="'+label+'" class="saper-cell'+(show?' saper-open':'')+(wrong?' saper-wrong':'')+(marked?.safe.includes(i)?' saper-safe':'')+(marked?.hedges.includes(i)?' saper-hedge':'')+(show&&v>0?' saper-number-'+v:'')+'">'+(show?v===-1?hedgehog:v||'':flagged?flag:'')+'</button>';}).join('')+'</div>').join('');
 $('scroll').scrollLeft=sx;$('scroll').scrollTop=sy;
 if(keepFocus)board.querySelector('[data-cell="'+focus+'"]')?.focus({preventScroll:true});
 const left=s.result==='won'?0:s.k-s.flags.filter(Boolean).length;$('left').textContent='Ёжики: '+left;$('time').textContent='Время: '+clock(s.elapsed);$('number').textContent='№ '+s.seed;$('record').textContent='Рекорд: '+(records[recordKey(s)]!==undefined?clock(records[recordKey(s)]):'–');$('state').textContent=busy?'Подбираем поле…':s.result==='won'?'Вы нашли всех ёжиков!':s.result==='lost'?'Ёжик найден. Партия закончена.':s.result==='ready'?'Выберите первую клетку.':'Партия идёт.';$('hint').disabled=busy||s.result!=='playing'||blocked;$('mode').textContent=mode==='open'?'Открывать':'Флажок';$('mode').setAttribute('aria-pressed',String(mode==='flag'));$('scroll').setAttribute('aria-busy',String(busy));
}
function finish(n,key=false){
 if(!n)return;tick();const win=s.result!=='won'&&n.result==='won';s={...n,elapsed:s.elapsed};if(win){const k=recordKey(s);records[k]=Math.min(records[k]??Infinity,s.elapsed);info('Все безопасные клетки открыты. Победа!');}else if(n.result==='lost')info('Попробуйте ещё раз.');else info('');
 marked=null;schitaem('saper');store();render(key);
}
function choose(i,kind,key=false){
 if(blocked||busy||!['ready','playing'].includes(s.result))return;focus=i;
 if(kind==='open'&&s.result==='ready'){
  if(s.flags[i])return;busy=true;const id=++token;render(key);info('Подбираем поле для первого хода.');
  let trial=0;const search=()=>{
   if(id!==token)return;
   let b;try{if(!s.logical)b=makeBoard(s.w,s.h,s.k,s.seed,i);else b=generate(s.w,s.h,s.k,s.seed,i,trial,1,30000);}catch{busy=false;info('Не удалось подготовить поле. Проверьте размеры.');render(key);return;}
   if(b){busy=false;lastTime=Date.now();finish(start(s,b),key);return;}
   trial++;if(trial===45)trial=1000000;if(trial>=1000040){busy=false;info('Логическое поле не найдено. Выберите другой номер или уменьшите число ёжиков.');render(key);return;}setTimeout(search,0);
  };setTimeout(search,0);return;
 }
 finish(act(s,i,kind),key);
}
let press=null,suppress=0;
board.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-cell]');if(!b||e.button!==0)return;press={i:+b.dataset.cell,x:e.clientX,y:e.clientY,id:e.pointerId,t:setTimeout(()=>{if(!press)return;choose(press.i,'flag');suppress=Date.now()+500;press=null;},480)};});
board.addEventListener('pointermove',e=>{if(press&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>10){clearTimeout(press.t);press=null;suppress=Date.now()+300;}});
for(const ev of ['pointercancel','pointerup','pointerleave'])board.addEventListener(ev,()=>{if(press){clearTimeout(press.t);press=null;}});
board.addEventListener('click',e=>{const b=e.target.closest('[data-cell]');if(b&&Date.now()>suppress)choose(+b.dataset.cell,mode,e.detail===0);});
board.addEventListener('contextmenu',e=>{const b=e.target.closest('[data-cell]');if(b){e.preventDefault();if(Date.now()>suppress)choose(+b.dataset.cell,'flag');}});
board.addEventListener('dblclick',e=>{const b=e.target.closest('[data-cell]');if(b)choose(+b.dataset.cell,'chord');});
board.addEventListener('keydown',e=>{const b=e.target.closest('[data-cell]');if(!b)return;let i=+b.dataset.cell,d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-s.w,ArrowDown:s.w}[e.key];if(d!==undefined){e.preventDefault();focus=Math.max(0,Math.min(s.w*s.h-1,i+d));b.tabIndex=-1;const n=board.querySelector('[data-cell="'+focus+'"]');n.tabIndex=0;n.focus();}else if(e.key.toLowerCase()==='f'||e.key===' '||e.key==='Enter'||e.key.toLowerCase()==='c'){e.preventDefault();choose(i,e.key.toLowerCase()==='f'?'flag':e.key.toLowerCase()==='c'?'chord':mode,true);}});
$('mode').addEventListener('click',()=>{mode=mode==='open'?'flag':'open';render();});
$('hint').addEventListener('click',()=>{if(blocked||busy||s.result!=='playing')return;if(s.flags.some((f,i)=>f&&s.board.values[i]!==-1)){marked=null;info('Есть неверная отметка. Проверьте флажки.');render();return;}marked=deduce(s.w,s.h,s.k,publicValues(s),s.open,s.flags);info(marked.reason+(marked.safe.length?' Зелёным отмечены безопасные клетки.':'')+(marked.hedges.length?' Оранжевым отмечены клетки с ёжиками.':''));render();});
$('level').addEventListener('change',()=>{$('custom').hidden=$('level').value!=='custom';});
function readConfig(){
 const fixed=LEVELS[$('level').value];if(fixed)return fixed;const v=['w','h','k'].map(id=>/^\d+$/.test($(id).value.trim())?Number($(id).value):NaN);return valid(...v)?v:null;
}
function renew(same=false){
 if(blocked)return;
 const p=same?[s.w,s.h,s.k]:readConfig(),seed=same?s.seed:($('seed').value.trim()?Number($('seed').value):newSeed()),logical=same?s.logical:$('logical').checked;
 if(!p||!validSeed(seed)){info('Введите размеры от 6 до 30, положительное число ёжиков не больше числа клеток минус 9 и номер от 1 до 4 294 967 295.');return;}
 if((s.result==='playing'||busy)&&!window.confirm('Заменить текущую партию?'))return;
 token++;busy=false;focus=0;marked=null;s=fresh(...p,seed,logical);lastTime=Date.now();config();store();info('Новая партия.');render();
}
$('new').addEventListener('click',()=>{$('seed').value='';renew();});$('restart').addEventListener('click',()=>renew(true));$('by-number').addEventListener('click',()=>renew());
let fallback=false,overflow='';
function expand(on){fallback=on;game.classList.toggle('saper-expanded',on);if(on){overflow=document.body.style.overflow;document.body.style.overflow='hidden';}else document.body.style.overflow=overflow;$('full').textContent=on?'Свернуть':'Во весь экран';}
$('full').addEventListener('click',async()=>{if(fallback){expand(false);return;}if(document.fullscreenElement){await document.exitFullscreen?.();return;}try{if(game.requestFullscreen){await game.requestFullscreen();return;}}catch{}expand(true);});
document.addEventListener('fullscreenchange',()=>{$('full').textContent=document.fullscreenElement===game?'Свернуть':'Во весь экран';});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&fallback)expand(false);});
document.addEventListener('visibilitychange',()=>{tick();visible=!document.hidden;store();});window.addEventListener('pagehide',()=>{tick();store();});
window.addEventListener('storage',e=>{if(e.key===KEY&&e.newValue!==lastSaved){blocked=true;token++;busy=false;info('Партия изменилась в другой вкладке. Обновите страницу.');render();}});
let last=0;setInterval(()=>{tick();$('time').textContent='Время: '+clock(s.elapsed);const sec=Math.floor(s.elapsed/1000);if(sec!==last&&sec%5===0){last=sec;store();}},1000);
const exercises=makeExercises(40),picked=new Set();let task=0,checked=false;
function exerciseRender(){
 const e=exercises[task],ans=checked?exact(e.w,e.h,e.k,e.values,e.open,e.flags):null;$('task-no').textContent=(task+1)+' из '+exercises.length+' · ёжиков: '+e.k;
 $('task-board').innerHTML=e.values.map((v,i)=>'<button type="button" data-ex="'+i+'" class="saper-cell'+(e.open[i]?' saper-open':'')+(picked.has(i)?' saper-picked':'')+(ans?.safe.includes(i)?' saper-safe':'')+'" '+(e.open[i]||checked?'disabled':'')+' aria-label="Клетка '+(i+1)+(e.open[i]?': '+v:'')+'" aria-pressed="'+picked.has(i)+'">'+(e.open[i]?v||'0':picked.has(i)?'✓':'')+'</button>').join('');
 $('task-prev').disabled=task===0;$('task-next').disabled=task===exercises.length-1;$('task-check').disabled=checked;
}
$('task-board').addEventListener('click',e=>{const b=e.target.closest('[data-ex]');if(!b||checked)return;const i=+b.dataset.ex;if(picked.has(i))picked.delete(i);else picked.add(i);exerciseRender();$('task-board').querySelector('[data-ex="'+i+'"]')?.focus();});
$('task-check').addEventListener('click',()=>{const e=exercises[task],a=exact(e.w,e.h,e.k,e.values,e.open,e.flags);checked=true;const ok=picked.size===a.safe.length&&a.safe.every(i=>picked.has(i));$('task-answer').textContent=(ok?'Верно! ':'Проверьте зелёные клетки. ')+'Числам и общему счёту соответствуют '+a.ways+' расположений. Клетки '+a.safe.map(i=>'('+ (Math.floor(i/4)+1)+', '+(i%4+1)+')').join(', ')+' безопасны во всех них.';exerciseRender();schitaem('saper');});
function next(d){task=Math.max(0,Math.min(exercises.length-1,task+d));picked.clear();checked=false;$('task-answer').textContent='';exerciseRender();}
$('task-prev').addEventListener('click',()=>next(-1));$('task-next').addEventListener('click',()=>next(1));$('task-reset').addEventListener('click',()=>next(0));
config();render();exerciseRender();store();gotovo('saper');
