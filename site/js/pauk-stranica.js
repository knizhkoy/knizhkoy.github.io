import {LEVELS,RANKS,SUIT_NAMES,rank,suit,validSeed,isRun,canDeal,hint,newSession,commit,undoSession,writeSession,readSession} from './engine/pauk.js';
import {SOLVED,solutionHint} from './engine/pauk-slova.js';
import {gotovo,schitaem} from './engine/zadachka.js';
const $=id=>document.getElementById('pu-'+id),root=document.getElementById('pauk'),board=$('board'),area=$('play');
const KEY='kn-pasyans-pauk-v1';
let session=null,selected=null,suggested=null,blocked=false,broken=false,lastSaved=null,saveWarn=false,drag=null,suppress=null;
const initial=()=>SOLVED[Math.floor(Math.random()*SOLVED.length)][0];
function seedFor(l){if(l===1)return initial();return Math.floor(Math.random()*4294967295)+1;}
try{lastSaved=localStorage.getItem(KEY);if(lastSaved){session=readSession(lastSaved);if(!session)broken=true;}}catch{saveWarn=true;}
if(!session)session=newSession(seedFor(1),1);
let tick=Date.now(),visible=!document.hidden;
function accrue(){const now=Date.now();if(visible&&session.state.completed.length!==8&&!blocked)session.elapsed+=Math.max(0,now-tick);tick=now;}
function save(){
 if(blocked||broken)return;
 try{
  const old=localStorage.getItem(KEY);
  if(old!==lastSaved){blocked=true;$('storage').textContent='Партия изменена в другой вкладке. Обновите страницу, чтобы продолжить её.';return;}
  const raw=writeSession(session);localStorage.setItem(KEY,raw);lastSaved=raw;saveWarn=false;
 }catch{saveWarn=true;}
}
function clock(t){const s=Math.floor(t/1000),m=Math.floor(s/60),sec=String(s%60).padStart(2,'0');return m+':'+sec;}
function showStorage(){if(blocked)$('storage').textContent='Партия изменена в другой вкладке. Обновите страницу, чтобы продолжить её.';
 else if(broken)$('storage').textContent='Сохранение повреждено и пока не заменено. Чтобы играть, нажмите «Новая партия».';
 else if(saveWarn)$('storage').textContent='Браузер не сохранил партию. Не закрывайте вкладку.';
 else $('storage').textContent='Партия сохраняется в этом браузере.';
}
const suits=['<path d="M8 1C5 4 1 7 1 10c0 3 4 4 6 1l-1 4h4l-1-4c2 3 6 2 6-1C15 7 11 4 8 1Z"/>','<path d="M8 14L2 8C-1 3 5 0 8 5c3-5 9-2 6 3Z"/>','<path d="M8 1A4 4 0 0 1 11 7A4 4 0 1 1 9 12L10 15H6l1-3A4 4 0 1 1 5 7A4 4 0 0 1 8 1Z"/>','<path d="M8 1L14 8L8 15L2 8Z"/>'];
const icon=s=>'<svg viewBox="0 0 16 16" class="pauk-suit" aria-hidden="true">'+suits[s]+'</svg>';
const label=(id,l)=>RANKS[rank(id)]+', '+SUIT_NAMES[suit(id,l)];
const cardText=(id,l)=>'<span class="pauk-rank">'+RANKS[rank(id)]+'</span>'+icon(suit(id,l));
function render(){
 const s=session.state,won=s.completed.length===8,large=session.prefs.large,four=session.prefs.four;
 area.classList.toggle('pauk-large',large);area.classList.toggle('pauk-four',four);
 $('large').checked=large;$('four').checked=four;
 let str='';
 for(let col=0;col<10;col++){
  const c=s.columns[col];let top=0,body='';
  if(!c.cards.length){body='<button type="button" class="pauk-empty" data-col="'+col+'" data-index="-1" aria-label="Пустой столбец '+(col+1)+'"></button>';top=0;}
  else for(let i=0;i<c.cards.length;i++){
   const id=c.cards[i],closed=i<c.hidden,mark=selected&&col===selected[0]&&i>=selected[1],isHint=suggested&&suggested[0]===col&&i>=suggested[1]&&suggested.length===3;
   if(closed)body+='<span class="pauk-card pauk-back" style="--pauk-i:'+i+';--pauk-down:'+Math.min(i,c.hidden)+';--pauk-up:'+Math.max(0,i-c.hidden)+'" aria-label="Закрытая карта"></span>';
   else body+='<button type="button" class="pauk-card pauk-face pauk-suit-'+suit(id,s.level)+(mark?' pauk-picked':'')+(isHint?' pauk-suggest':'')+'" data-col="'+col+'" data-index="'+i+'" style="--pauk-down:'+Math.min(i,c.hidden)+';--pauk-up:'+Math.max(0,i-c.hidden)+'" aria-label="Столбец '+(col+1)+', '+label(id,s.level)+'"'+(mark?' aria-pressed="true"':'')+'>'+cardText(id,s.level)+'</button>';
  }
  const hintDest=suggested&&suggested.length===3&&suggested[2]===col;
  str+='<div class="pauk-column'+(hintDest?' pauk-target':'')+'" data-column="'+col+'" style="--pauk-down:'+c.hidden+';--pauk-up:'+Math.max(0,c.cards.length-c.hidden-1)+'">'+body+'</div>';
 }
 board.innerHTML=str;
 $('moves').textContent='Ходы: '+s.moves;$('time').textContent='Время: '+clock(session.elapsed);$('done').textContent='Ряды: '+s.completed.length+' / 8';
 $('current').textContent='Расклад № '+s.seed+' · '+s.level+(s.level===1?' масть':s.level===2?' масти':' масти');
 $('stock').textContent='Раздать ('+(s.stock.length/10)+')';$('stock').disabled=!s.stock.length||won||blocked;
 $('undo').disabled=!session.actions.length||blocked;$('hint').disabled=won||blocked;
 $('stock').classList.toggle('pauk-suggest',Boolean(suggested&&suggested[0]==='d'));
 $('status').textContent=won?'Пасьянс собран! Все восемь рядов готовы.':$('status').textContent;
 for(const l of LEVELS){$('stat-'+l+'-started').textContent=session.stats[l].started;$('stat-'+l+'-won').textContent=session.stats[l].won;}
 showStorage();
}
function message(s){$('status').textContent=s;}
function interaction(){schitaem('pauk');}
function ensure(){if(blocked){showStorage();return false;}if(broken){message('Сначала начните новую партию.');return false;}return true;}
function perform(a){
 if(!ensure())return false;
 accrue();const n=commit(session,a);if(!n)return false;
 interaction();session=n;selected=null;suggested=null;message('');save();render();return true;
}
function tap(col,index){
 if(!ensure()||session.state.completed.length===8)return;
 const s=session.state;
 if(selected&&selected[0]!==col){if(perform([selected[0],selected[1],col]))return;message('Сюда нельзя переложить выбранный ряд.');}
 if(isRun(s,col,index)){selected=selected&&selected[0]===col&&selected[1]===index?null:[col,index];suggested=null;message(selected?'Выберите столбец назначения.':'');render();}
 else if(index>=0&&!selected)message('Можно взять только открытый убывающий ряд одной масти.');
}
function confirmNew(){return !session.actions.length||session.state.completed.length===8||window.confirm('Текущая партия будет заменена. Начать новую?');}
function reset(seed,level){
 if(blocked){showStorage();return;}if(!confirmNew())return;
 accrue();interaction();session=newSession(seed,level,session.stats,session.prefs);selected=null;suggested=null;broken=false;tick=Date.now();$('level').value=String(level);$('seed').value=String(seed);
 message('Новая партия. Перекладывайте карты от короля к тузу.');save();render();
}
$('level').value=String(session.level);$('seed').value=String(session.seed);
$('new').addEventListener('click',()=>{const l=+$('level').value;reset(seedFor(l),l);});
$('restart').addEventListener('click',()=>reset(session.seed,session.level));
$('same').addEventListener('click',()=>{const text=$('seed').value.trim(),n=Number(text),l=+$('level').value;if(!/^\d+$/.test(text)||!validSeed(n)){message('Введите целый номер от 1 до 4294967295.');return;}reset(n,l);});
$('stock').addEventListener('click',()=>{if(!ensure())return;if(!canDeal(session.state)){message('Перед раздачей заполните каждый пустой столбец картой.');return;}perform(['d']);});
$('undo').addEventListener('click',()=>{if(!ensure())return;accrue();const n=undoSession(session);if(n){interaction();session=n;selected=null;suggested=null;message('Ход отменён.');save();render();}});
$('hint').addEventListener('click',()=>{if(!ensure())return;interaction();suggested=solutionHint(session.seed,session.level,session.actions)||hint(session.state);selected=null;
 if(!suggested)message('Ходов не осталось. Можно отменить ход или начать заново.');
 else if(suggested[0]==='d')message('Можно раздать карты из запаса.');
 else message('Переложите отмеченный ряд из столбца '+(suggested[0]+1)+' в столбец '+(suggested[2]+1)+'.');
 render();});
for(const k of ['large','four'])$(k).addEventListener('change',()=>{if(!ensure()){$(k).checked=session.prefs[k];return;}session.prefs[k]=$(k).checked;save();render();});
board.addEventListener('click',e=>{const a=e.target.closest('[data-col]');if(a&&suppress&&Date.now()<suppress.until&&+a.dataset.col===suppress.col&&+a.dataset.index===suppress.index)return;if(a){const c=+a.dataset.col,i=+a.dataset.index;tap(c,i);board.querySelector('[data-col="'+c+'"][data-index="'+i+'"]')?.focus({preventScroll:true});}else{const p=e.target.closest('[data-column]');if(p&&selected)tap(+p.dataset.column,-1);}});
board.addEventListener('pointerdown',e=>{
 if(e.button!==0||blocked||broken)return;const el=e.target.closest('button[data-col][data-index]');if(!el)return;
 const from=+el.dataset.col,index=+el.dataset.index;if(!isRun(session.state,from,index))return;
 drag={id:e.pointerId,from,index,x:e.clientX,y:e.clientY,moved:false,el,ghost:null};
 try{board.setPointerCapture(e.pointerId);}catch{}
});
board.addEventListener('pointermove',e=>{
 if(!drag||e.pointerId!==drag.id)return;
 if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;
 if(!drag.moved){drag.moved=true;drag.ghost=document.createElement('div');drag.ghost.className='pauk-ghost pauk-suit-'+suit(session.state.columns[drag.from].cards[drag.index],session.level);drag.ghost.innerHTML=cardText(session.state.columns[drag.from].cards[drag.index],session.level)+'<small> × '+(session.state.columns[drag.from].cards.length-drag.index)+'</small>';area.append(drag.ghost);}
 drag.ghost.style.left=(e.clientX+8)+'px';drag.ghost.style.top=(e.clientY+8)+'px';
});
function endDrag(e,cancel=false){
 if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;d.ghost?.remove();
 try{board.releasePointerCapture(e.pointerId);}catch{}
 if(!d.moved){if(!cancel){suppress={until:Date.now()+350,col:d.from,index:d.index};tap(d.from,d.index);}return;}
 suppress={until:Date.now()+350,col:d.from,index:d.index};if(cancel)return;
 const dest=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-column]');if(dest&&board.contains(dest)){if(!perform([d.from,d.index,+dest.dataset.column]))message('Сюда нельзя переложить выбранный ряд.');}
 else message('Перетаскивание отменено.');
}
board.addEventListener('pointerup',e=>endDrag(e));board.addEventListener('pointercancel',e=>endDrag(e,true));
board.addEventListener('keydown',e=>{
 const a=e.target.closest('[data-col]');if(!a)return;const c=+a.dataset.col,i=+a.dataset.index;let target;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){const n=c+(e.key==='ArrowLeft'?-1:1),els=board.querySelectorAll('button[data-col="'+n+'"]');target=els[els.length-1];}
 if(e.key==='ArrowUp'||e.key==='ArrowDown')target=board.querySelector('button[data-col="'+c+'"][data-index="'+(i+(e.key==='ArrowUp'?-1:1))+'"]');
 if(target){e.preventDefault();target.focus({preventScroll:true});}
 if(e.key==='Escape'){selected=null;suggested=null;render();}
});
let fallbackFull=false,previousOverflow='';
function fallback(on){fallbackFull=on;area.classList.toggle('pauk-expanded',on);if(on){previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';}else document.body.style.overflow=previousOverflow;$('full').textContent=on?'Свернуть':'Во весь экран';}
$('full').addEventListener('click',async()=>{
 if(fallbackFull){fallback(false);return;}
 if(document.fullscreenElement){await document.exitFullscreen?.();return;}
 try{if(area.requestFullscreen){await area.requestFullscreen();return;}}catch{}fallback(true);
});
document.addEventListener('fullscreenchange',()=>{$('full').textContent=document.fullscreenElement===area?'Свернуть':'Во весь экран';});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&fallbackFull)fallback(false);});
document.addEventListener('visibilitychange',()=>{accrue();visible=!document.hidden;save();showStorage();});
window.addEventListener('pagehide',()=>{accrue();save();});
window.addEventListener('storage',e=>{if(e.key===KEY&&e.newValue!==lastSaved){blocked=true;showStorage();render();}});
let lastSecond=-1;setInterval(()=>{accrue();$('time').textContent='Время: '+clock(session.elapsed);let s=Math.floor(session.elapsed/1000);if(s!==lastSecond&&s%5===0){save();showStorage();lastSecond=s;}},1000);
if(!broken){save();}message('Выберите открытый ряд или перетащите его.');render();gotovo('pauk');
