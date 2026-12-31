import {TYPES,NAMES,top,validSeed,createAttempt,play,undo,won,finish,hint,emptyStats,serialize,deserialize} from './engine/solit.js';
import {VERIFIED} from './engine/solit-slova.js';
import {boardMarkup,hintMarkup} from './engine/solit-vid.js';
import {gotovo,schitaem} from './engine/zadachka.js';
const $=id=>document.getElementById('st7-'+id),root=document.getElementById('solit'),area=$('play'),board=$('board'),KEY='kn-pasyans-soliter-v1';
let s=null,lastSaved=null,blocked=false,broken=false,warning=false,selected=null,suggested=null,drag=null,suppress=null;
const seedFor=(t,verified=true)=>verified?VERIFIED[t][Math.floor(Math.random()*VERIFIED[t].length)]:Math.floor(Math.random()*4294967295)+1;
function createAll(){const stats=emptyStats(),games={};for(const t of TYPES)games[t]=createAttempt(t,seedFor(t));stats.free.started=1;return {version:1,active:'free',games,stats,verified:true};}
try{lastSaved=localStorage.getItem(KEY);if(lastSaved){s=deserialize(lastSaved);if(!s)broken=true;}}catch{warning=true;}
if(!s)s=createAll();
const attempt=()=>s.games[s.active],state=()=>attempt().state;
let tick=Date.now(),visible=!document.hidden;
function time(){const now=Date.now();if(visible&&!won(state())&&!blocked&&!broken)attempt().elapsed+=Math.max(0,now-tick);tick=now;}
function clock(t){let v=Math.floor(t/1000);return Math.floor(v/60)+':'+String(v%60).padStart(2,'0');}
function storage(){ $('storage').textContent=blocked?'Партия изменилась в другой вкладке. Обновите страницу.':broken?'Сохранение повреждено и пока не заменено. Нажмите «Новая партия», чтобы играть.':warning?'Браузер не сохранил партию. Не закрывайте вкладку.':'Все четыре партии сохраняются в этом браузере.';}
function save(){if(blocked||broken)return;try{if(localStorage.getItem(KEY)!==lastSaved){blocked=true;storage();return;}const raw=serialize(s);localStorage.setItem(KEY,raw);lastSaved=raw;warning=false;}catch{warning=true;}storage();}
function edit(){if(blocked||broken){storage();return false;}return true;}
function report(){const a=attempt();if(won(a.state)&&!a.reported){a.reported=true;s.stats[s.active].won++;}}
function render(){
 const n=state(),a=attempt();board.className='solit-board solit-board-'+s.active;board.innerHTML=boardMarkup(n,selected,suggested);
 $('current').textContent=NAMES[s.active]+' · расклад № '+a.seed;$('moves').textContent='Ходы: '+n.moves;$('time').textContent='Время: '+clock(a.elapsed);
 const done=n.type==='free'?n.home.reduce((a,b)=>a+b,0):n.type==='golf'?35-n.cols.reduce((a,b)=>a+b.length,0):28-n.table.filter(v=>v!==null).length;
 $('progress').textContent='Собрано: '+done+' / '+(n.type==='free'?52:n.type==='golf'?35:28);
 if(won(n))$('status').textContent='Пасьянс собран!';
 root.querySelectorAll('[data-game]').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.game===s.active));b.classList.toggle('solit-active',b.dataset.game===s.active);});
 $('verified').checked=s.verified;$('undo').disabled=blocked||!a.actions.length;$('hint').disabled=blocked||won(n);$('finish').hidden=s.active!=='free';$('finish').disabled=blocked||won(n);
 for(const t of TYPES){$('stat-'+t+'-started').textContent=s.stats[t].started;$('stat-'+t+'-won').textContent=s.stats[t].won;}
 storage();
}
function message(t){$('status').textContent=t;}
function action(a){if(!edit())return false;time();const n=play(attempt(),a);if(!n)return false;schitaem('solit');s.games[s.active]=n;report();selected=null;suggested=null;message('');save();render();return true;}
function srcParts(k){const [t,a,b]=String(k||'').split(':');return [t,Number(a),Number(b)];}
function freeAction(src,dst){const [t,c,i]=srcParts(src),[d,j]=srcParts(dst);return [t,c,i,d,j];}
function attemptTarget(src,dst){
 if(!src||!dst)return false;
 if(s.active==='free')return action(freeAction(src,dst));
 if(s.active==='pyramid'){const a=srcParts(src)[1],b=dst==='w'?28:srcParts(dst)[1];return a!==b&&action([a,b]);}
 if(dst==='w'&&(s.active==='golf'||s.active==='peaks'))return action([srcParts(src)[1]]);
 return false;
}
function tap(el){
 if(!edit()||won(state()))return;const src=el.dataset.source,dst=el.dataset.target;
 if(src==='d'){if(!action(['d']))message('В запасе больше нет доступных карт.');return;}
 if(s.active==='free'){
  if(selected&&dst&&selected!==src&&attemptTarget(selected,dst))return;
  if(src){selected=selected===src?null:src;suggested=null;message(selected?'Выберите ячейку, дом или столбец.':'');render();}
  else if(selected)message('Такой перенос невозможен. Проверьте порядок карт и свободные места.');
 }else if(s.active==='pyramid'){
  if(src){const i=srcParts(src)[1];if(action([i]))return;if(selected&&selected!==src){if(action([srcParts(selected)[1],i]))return;message('Сумма двух карт должна быть 13.');return;}
   selected=selected===src?null:src;suggested=null;if(selected)message('Выберите вторую открытую карту.');render();}
 }else if(src){if(!action([srcParts(src)[1]]))message('Нужна соседняя по достоинству карта.');}
}
board.addEventListener('click',e=>{const el=e.target.closest('[data-source],[data-target]');if(!el)return;const src=el.dataset.source;if(suppress&&Date.now()<suppress.until&&src===suppress.src)return;const before=[...board.querySelectorAll('button')].indexOf(el);tap(el);if(e.detail===0){const buttons=[...board.querySelectorAll('button')];buttons[Math.min(before,buttons.length-1)]?.focus({preventScroll:true});}});
board.addEventListener('pointerdown',e=>{if(e.button!==0||!edit())return;const el=e.target.closest('button[data-source]');if(!el||el.dataset.source==='d')return;
 drag={id:e.pointerId,src:el.dataset.source,x:e.clientX,y:e.clientY,el,moved:false,ghost:null};try{board.setPointerCapture(e.pointerId);}catch{}});
board.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;
 if(!drag.moved){drag.moved=true;drag.ghost=document.createElement('div');drag.ghost.className='solit-ghost '+([ ...drag.el.classList].find(c=>c.startsWith('solit-suit-'))||'');drag.ghost.innerHTML=drag.el.innerHTML;area.append(drag.ghost);}
 drag.ghost.style.left=(e.clientX+8)+'px';drag.ghost.style.top=(e.clientY+8)+'px';});
function end(e,cancel=false){if(!drag||drag.id!==e.pointerId)return;const d=drag;drag=null;d.ghost?.remove();try{board.releasePointerCapture(e.pointerId);}catch{}if(cancel)return;
 suppress={src:d.src,until:Date.now()+350};if(!d.moved){tap(d.el);return;}const dst=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-target]');if(!dst||!board.contains(dst)||!attemptTarget(d.src,dst.dataset.target))message('Этот перенос невозможен.');}
board.addEventListener('pointerup',e=>end(e));board.addEventListener('pointercancel',e=>end(e,true));
board.addEventListener('keydown',e=>{const el=e.target.closest('button');if(!el)return;const a=[...board.querySelectorAll('button')],i=a.indexOf(el);if(['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].includes(e.key)){e.preventDefault();a[i+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1)]?.focus({preventScroll:true});}if(e.key==='Escape'){selected=null;suggested=null;render();}});
function change(t){if(!edit()||s.active===t)return;time();schitaem('solit');s.active=t;if(!s.stats[t].started)s.stats[t].started=1;selected=null;suggested=null;message('Выберите карту.');$('seed').value=String(attempt().seed);save();render();}
root.addEventListener('click',e=>{const b=e.target.closest('[data-game]');if(b)change(b.dataset.game);});
function reset(seed){if(blocked)return;const old=attempt();if(!broken&&old.actions.length&&!won(old.state)&&!window.confirm('Заменить текущую партию?'))return;
 time();schitaem('solit');broken=false;const t=s.active;s.games[t]=createAttempt(t,seed);s.stats[t].started++;selected=null;suggested=null;$('seed').value=String(seed);message('Новая партия.');save();render();}
$('new').addEventListener('click',()=>reset(seedFor(s.active,s.verified)));
$('restart').addEventListener('click',()=>reset(attempt().seed));
$('seed-start').addEventListener('click',()=>{const v=$('seed').value.trim(),n=Number(v);if(!/^\d+$/.test(v)||!validSeed(n)){message('Введите целый номер от 1 до 4294967295.');return;}if(s.verified&&!VERIFIED[s.active].includes(n)){message('Этот номер не проверен. Снимите флажок «Только сходящиеся расклады».');return;}reset(n);});
$('verified').addEventListener('change',()=>{if(!edit()){$('verified').checked=s.verified;return;}s.verified=$('verified').checked;save();render();});
$('undo').addEventListener('click',()=>{if(!edit())return;time();const a=undo(attempt());if(a){schitaem('solit');s.games[s.active]=a;selected=null;suggested=null;message('Ход отменён.');save();render();}});
$('hint').addEventListener('click',()=>{if(!edit())return;schitaem('solit');const a=hint(state());suggested=hintMarkup(state(),a);selected=null;message(a?'Отмечен один допустимый ход.':'Доступных ходов нет. Отмените ход или начните заново.');render();});
$('finish').addEventListener('click',()=>{if(!edit())return;const a=finish(state());if(!a||!a.length){message('Пока не все карты можно перенести в дома подряд.');return;}time();schitaem('solit');let n=attempt();for(const m of a)n=play(n,m);s.games[s.active]=n;report();selected=null;suggested=null;save();render();});
let fallback=false,overflow='';
function full(on){fallback=on;area.classList.toggle('solit-expanded',on);if(on){overflow=document.body.style.overflow;document.body.style.overflow='hidden';}else document.body.style.overflow=overflow;$('full').textContent=on?'Свернуть':'Во весь экран';}
$('full').addEventListener('click',async()=>{if(fallback){full(false);return;}if(document.fullscreenElement){await document.exitFullscreen?.();return;}try{if(area.requestFullscreen){await area.requestFullscreen();return;}}catch{}full(true);});
document.addEventListener('fullscreenchange',()=>{$('full').textContent=document.fullscreenElement===area?'Свернуть':'Во весь экран';});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&fallback)full(false);});
document.addEventListener('visibilitychange',()=>{time();visible=!document.hidden;save();});
window.addEventListener('pagehide',()=>{time();save();});
window.addEventListener('storage',e=>{if(e.key===KEY&&e.newValue!==lastSaved){blocked=true;storage();render();}});
let lastSecond=-1;setInterval(()=>{time();$('time').textContent='Время: '+clock(attempt().elapsed);const n=Math.floor(attempt().elapsed/1000);if(n!==lastSecond&&n%5===0){save();lastSecond=n;}},1000);
$('seed').value=String(attempt().seed);message('Выберите карту.');render();save();gotovo('solit');
