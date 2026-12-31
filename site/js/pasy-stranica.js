import {TYPES,NAMES,validSeed,attempt,play,undo,won,lost,moves,hint,finish,emptyStats,serialize,deserialize,preparedSeed} from './engine/pasy.js';
import {VERIFIED} from './engine/pasy-slova.js';
import {boardMarkup,markedMove} from './engine/pasy-vid.js';
import {gotovo,schitaem} from './engine/zadachka.js';
const $=id=>document.getElementById('ps8-'+id),root=document.getElementById('pasy'),area=$('play'),board=$('board'),KEY='kn-pasyansy-onlayn-v1';
let s=null,lastSaved=null,blocked=false,warning=false,broken=false,selected=null,marked=null,drag=null,suppress=null;
const seedFor=(t,verified)=>verified&&t!=='clock'?VERIFIED[t][Math.floor(Math.random()*VERIFIED[t].length)]:Math.floor(Math.random()*3999999999)+1;
function createAll(){const stats=emptyStats(),games={};for(const t of TYPES)games[t]=attempt(t,seedFor(t,true));stats.yukon.started=1;return {version:1,active:'yukon',games,stats,verified:true};}
try{lastSaved=localStorage.getItem(KEY);if(lastSaved){s=deserialize(lastSaved);if(!s)broken=true;}}catch{warning=true;}
if(!s)s=createAll();
const game=()=>s.games[s.active],state=()=>game().state;
let tick=Date.now(),visible=!document.hidden;
function time(){const now=Date.now();if(visible&&!won(state())&&!lost(state())&&!blocked&&!broken&&game().actions.length)game().elapsed+=Math.max(0,now-tick);tick=now;}
function clock(t){const n=Math.floor(t/1000);return Math.floor(n/60)+':'+String(n%60).padStart(2,'0');}
function message(t){$('status').textContent=t;}
function storage(){$('storage').textContent=blocked?'Партия изменилась в другой вкладке. Обновите страницу.':broken?'Сохранение повреждено. Нажмите «Новая партия».':warning?'Браузер не сохранил партию.':'';}
function save(){if(blocked||broken)return;try{if(localStorage.getItem(KEY)!==lastSaved){blocked=true;storage();return;}const raw=serialize(s);localStorage.setItem(KEY,raw);lastSaved=raw;warning=false;}catch{warning=true;}storage();}
function edit(){if(blocked||broken){storage();return false;}return true;}
function report(){const a=game();if(won(a.state)&&!a.reported){a.reported=true;s.stats[s.active].won++;}}
function render(key=false){
 const n=state(),a=game();$('game').value=s.active;board.className='pasy-board pasy-board-'+s.active;board.innerHTML=boardMarkup(n,selected,marked);
 $('current').textContent=NAMES[s.active]+' · расклад № '+a.seed+(preparedSeed(a.seed)&&['thieves','calc','accordion'].includes(s.active)?' · подготовленный':'');$('moves').textContent='Ходы: '+n.moves;$('time').textContent='Время: '+clock(a.elapsed);
 const done=n.type==='clock'?'Открыто: '+n.placed.flat().length+' / 52':n.type==='accordion'?'Стопок: '+n.piles.length:n.type==='scorpion'?'Карты: 52':'В домах: '+n.home.flat().length+' / '+(n.type==='thieves'?104:52);
 $('progress').textContent=done;
 if(won(n))message('Пасьянс собран!');else if(lost(n))message('Четвёртый король появился раньше последней карты.');else if(!moves(n).length)message('Доступных ходов нет. Отмените ход или начните заново.');
 $('verified').checked=s.verified;const picker=$('verified-seed');if(picker.dataset.game!==s.active){picker.dataset.game=s.active;picker.innerHTML=VERIFIED[s.active].map(n=>'<option value="'+n+'">'+n+'</option>').join('');}$('verified-wrap').hidden=s.active==='clock';$('undo').disabled=blocked||!a.actions.length;$('hint').disabled=blocked||won(n)||lost(n);$('finish').disabled=blocked||won(n)||lost(n);
 for(const t of TYPES){$('stat-'+t+'-started').textContent=s.stats[t].started;$('stat-'+t+'-won').textContent=s.stats[t].won;}
 if(key)board.querySelector('button[data-source],button[data-target]')?.focus({preventScroll:true});storage();
}
function action(m,key=false){if(!edit())return false;time();const a=play(game(),m);if(!a)return false;schitaem('pasy');s.games[s.active]=a;report();selected=null;marked=null;message('');save();render(key);return true;}
const parts=k=>{const [t,x,y]=String(k||'').split(':');return [t,Number(x),Number(y)];};
function actionFor(src,dst){
 if(s.active==='clock')return src==='hand'&&dst?.startsWith('z:')?[parts(dst)[1]]:null;
 if(s.active==='accordion')return src?.startsWith('a:')&&dst?.startsWith('a:')?[parts(src)[1],parts(dst)[1]]:null;
 const [t,c,i]=parts(src),[d,j]=parts(dst);return [t,c,i,d,j];
}
function choices(src){return moves(state()).filter(m=>markedMove(state(),m).source===src);}
function tap(el,key=false){
 if(!edit()||won(state())||lost(state()))return;
 const src=el.dataset.source,dst=el.dataset.target;
 if(src==='d'){action(['d'],key);return;}
 if(selected&&dst){const m=actionFor(selected,dst);if(m&&action(m,key))return;}
 if(s.active==='clock'&&src==='hand'){const m=moves(state())[0];if(m)action(m,key);return;}
 if(src){
  if(src===selected){selected=null;marked=null;message('');render(key);return;}
  const a=choices(src);if(a.length===1){action(a[0],key);return;}if(a.length){selected=src;marked=null;message('Выберите место назначения.');render(key);}else message('У этой карты сейчас нет допустимого хода.');
 }else if(selected)message('Этот перенос невозможен.');
}
board.addEventListener('click',e=>{const el=e.target.closest('[data-source],[data-target]');if(!el)return;if(suppress&&Date.now()<suppress.until&&el.dataset.source===suppress.src)return;tap(el,e.detail===0);});
board.addEventListener('pointerdown',e=>{if(e.button!==0||!edit())return;const el=e.target.closest('[data-source]');if(!el||el.dataset.source==='d')return;drag={id:e.pointerId,src:el.dataset.source,x:e.clientX,y:e.clientY,el,moved:false,ghost:null};try{board.setPointerCapture(e.pointerId);}catch{}});
board.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;if(!drag.moved){drag.moved=true;drag.ghost=document.createElement('div');drag.ghost.className='pasy-ghost '+([...drag.el.classList].find(c=>c.startsWith('pasy-suit-'))||'');drag.ghost.innerHTML=drag.el.innerHTML;area.append(drag.ghost);}drag.ghost.style.left=(e.clientX+8)+'px';drag.ghost.style.top=(e.clientY+8)+'px';});
function end(e,cancel=false){if(!drag||drag.id!==e.pointerId)return;const d=drag;drag=null;d.ghost?.remove();try{board.releasePointerCapture(e.pointerId);}catch{}if(cancel)return;suppress={src:d.src,until:Date.now()+350};if(!d.moved){tap(d.el);return;}const el=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-target]');const m=el&&board.contains(el)?actionFor(d.src,el.dataset.target):null;if(!m||!action(m))message('Этот перенос невозможен.');}
board.addEventListener('pointerup',e=>end(e));board.addEventListener('pointercancel',e=>end(e,true));
board.addEventListener('keydown',e=>{const el=e.target.closest('button');if(!el)return;const a=[...board.querySelectorAll('button')],i=a.indexOf(el);if(['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].includes(e.key)){e.preventDefault();a[i+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1)]?.focus({preventScroll:true});}if(e.key==='Escape'){selected=null;marked=null;render(true);}});
$('game').addEventListener('change',()=>{if(!edit()){$('game').value=s.active;return;}time();s.active=$('game').value;if(!s.stats[s.active].started)s.stats[s.active].started=1;selected=null;marked=null;$('seed').value=game().seed;message('');save();render();});
function reset(seed){if(blocked)return;if(!validSeed(seed)){message('Введите целый номер от 1 до 4 294 967 295.');return;}const a=game();if(!broken&&a.actions.length&&!won(a.state)&&!lost(a.state)&&!window.confirm('Заменить текущую партию?'))return;
 time();broken=false;s.games[s.active]=attempt(s.active,seed);s.stats[s.active].started++;selected=null;marked=null;$('seed').value=seed;message('Новая партия.');schitaem('pasy');save();render();}
$('new').addEventListener('click',()=>reset(seedFor(s.active,s.verified)));$('verified-start').addEventListener('click',()=>reset(Number($('verified-seed').value)));$('restart').addEventListener('click',()=>reset(game().seed));$('seed-start').addEventListener('click',()=>{const v=$('seed').value.trim();reset(/^\d+$/.test(v)?Number(v):NaN);});
$('verified').addEventListener('change',()=>{if(!edit()){$('verified').checked=s.verified;const picker=$('verified-seed');if(picker.dataset.game!==s.active){picker.dataset.game=s.active;picker.innerHTML=VERIFIED[s.active].map(n=>'<option value="'+n+'">'+n+'</option>').join('');}return;}s.verified=$('verified').checked;save();render();});
$('undo').addEventListener('click',()=>{if(!edit())return;time();const a=undo(game());if(a){s.games[s.active]=a;selected=null;marked=null;message('Ход отменён.');save();render();}});
$('hint').addEventListener('click',()=>{if(!edit())return;const h=hint(state());selected=null;marked=h?markedMove(state(),h.move):null;message(h?h.reason:'Доступных ходов нет.');render();});
$('finish').addEventListener('click',()=>{if(!edit())return;const a=finish(state());if(!a?.length){message('Пока нет возможности дособрать автоматически.');return;}time();let n=game();for(const m of a)n=play(n,m);s.games[s.active]=n;report();selected=null;marked=null;save();render();});
let fallback=false,overflow='';function full(on){fallback=on;area.classList.toggle('pasy-expanded',on);if(on){overflow=document.body.style.overflow;document.body.style.overflow='hidden';}else document.body.style.overflow=overflow;$('full').textContent=on?'Свернуть':'Во весь экран';}
$('full').addEventListener('click',async()=>{if(fallback){full(false);return;}if(document.fullscreenElement){await document.exitFullscreen?.();return;}try{if(area.requestFullscreen){await area.requestFullscreen();return;}}catch{}full(true);});
document.addEventListener('fullscreenchange',()=>{$('full').textContent=document.fullscreenElement===area?'Свернуть':'Во весь экран';});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&fallback)full(false);});
document.addEventListener('visibilitychange',()=>{time();visible=!document.hidden;save();});window.addEventListener('pagehide',()=>{time();save();});window.addEventListener('storage',e=>{if(e.key===KEY&&e.newValue!==lastSaved){blocked=true;storage();render();}});
let lastSecond=-1;setInterval(()=>{time();$('time').textContent='Время: '+clock(game().elapsed);const n=Math.floor(game().elapsed/1000);if(n!==lastSecond&&n%5===0){save();lastSecond=n;}},1000);
$('seed').value=game().seed;render();save();gotovo('pasy');
