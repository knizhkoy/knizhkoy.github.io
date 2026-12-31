import {hody,validSeed,vyigral,allOpen,kolFound,imya,top,stepGame,undoGame,pickMove,toFoundation,moveSource,sameSource,hint,kod,saveLog} from './engine/kosyn.js';
import {PROVERENNYE} from './engine/kosyn-rasklady.js';
import {fresh,newParty,recordWin,resetStats,openSaved,storeSaved,STORAGE_KEY,BACKUP_KEY} from './engine/kosyn-storage.js';
import {sourceKey,targetKey,parseSource,parseTarget,metrics,boardMarkup,face} from './engine/kosyn-vid.js';
import {gotovo,schitaem} from './engine/zadachka.js';
const $=id=>document.getElementById(id),hit=()=>schitaem('kosyn');
let storage;try{storage=window.localStorage;}catch(e){storage=null;}
let game,record,expected=null,selected=null,hinfo=null,notice='',elapsed=0,runningSince=null,lastSave=0,worker=null,workerTimer=null,job=0,working=false,drag=null,suppressClick=0,lastTap=null,backup=false,full=false;
const board=$('ko-board'),box=$('ko-game');
const now=()=>performance.now();
const choose=n=>{if(!n)return 0;try{const a=new Uint32Array(1),limit=4294967296-4294967296%n;do{crypto.getRandomValues(a);}while(a[0]>=limit);return a[0]%n;}catch(e){return Math.floor(Math.random()*n);}};
const newSeed=(draw,verified)=>verified?PROVERENNYE[draw][choose(PROVERENNYE[draw].length)]:choose(4294967295)+1;
const time=ms=>{
 if(ms===null)return '–';const v=Math.floor(ms/1000),s=String(v%60).padStart(2,'0'),m=Math.floor(v/60)%60,h=Math.floor(v/3600);
 return h?h+':'+String(m).padStart(2,'0')+':'+s:String(m).padStart(2,'0')+':'+s;
};
const duration=()=>Math.max(0,Math.floor(elapsed+(runningSince===null?0:now()-runningSince)));
function pause(){if(runningSince!==null){elapsed=duration();runningSince=null;}}
function resume(){if(runningSince===null&&record.started&&!vyigral(game.state)&&!document.hidden)runningSince=now();}
function save(replace=false){
 const r=storeSaved(storage,record,game,duration(),expected,{replace});
 expected=r.raw;lastSave=now();backup=backup||r.backup;
 $('ko-save-status').textContent=r.ok?'Партия сохранена на этом устройстве.':r.error;
 $('ko-restore').hidden=!backup;
}
function load(){
 const loaded=openSaved(storage),b=openSaved(storage,BACKUP_KEY);expected=loaded.raw;backup=Boolean(b.value);
 if(loaded.value){({game,record}=loaded.value);elapsed=record.elapsed;notice='Продолжена сохранённая партия.';}
 else if(b.value){({game,record}=b.value);elapsed=record.elapsed;notice='Восстановлена запасная партия.';}
 else{({game,record}=fresh(newSeed(1,true)));elapsed=0;notice=loaded.error||'';}
 if(vyigral(game.state))record=recordWin(record,game,elapsed);
 $('ko-number').value=String(game.state.seed);$('ko-draw-mode').value=String(record.prefs.draw);
 $('ko-win-only').checked=record.prefs.winOnly;$('ko-large').checked=record.prefs.large;$('ko-four').checked=record.prefs.four;
 $('ko-restore').hidden=!backup;
 resume();render();if(!loaded.error||loaded.value||b.value)save();
}
function boardSize(){
 const width=board.clientWidth||Math.min(920,Math.max(304,(window.innerWidth||360)-16));
 return metrics(width,window.innerHeight||790,record.prefs.large);
}
function render(){
 const active=document.activeElement?.dataset?.focus||null,m=boardSize();
 board.style.setProperty('--kosyn-card-w',m.w+'px');board.style.setProperty('--kosyn-card-h',m.h+'px');
 board.classList.toggle('kosyn-four',record.prefs.four);board.classList.toggle('kosyn-large',record.prefs.large);
 board.innerHTML=boardMarkup(game.state,m,selected,hinfo);
 if(active)board.querySelector('[data-focus="'+active+'"]')?.focus({preventScroll:true});
 $('ko-time').textContent=time(duration());$('ko-moves').textContent=String(game.moves.length);
 $('ko-found').textContent=kolFound(game.state)+' из 52';
 $('ko-current').textContent='Расклад № '+game.state.seed+'. Сдача по '+(game.state.draw===1?'одной':'три')+'.';
 $('ko-status').textContent=vyigral(game.state)?'Пасьянс сошёлся! '+notice:notice||'Соберите все 52 карты в четырёх домах.';
 $('ko-undo').disabled=!game.moves.length;
 $('ko-auto').disabled=!allOpen(game.state)||vyigral(game.state)||working;
 $('ko-hint').disabled=vyigral(game.state)||working;
 $('ko-played').textContent=record.stats.played;$('ko-won').textContent=record.stats.won;
 $('ko-best').textContent=time(record.stats.best);$('ko-streak').textContent=record.stats.streak;
 $('ko-restore').hidden=!backup;
}
function cleanupDrag(){if(!drag)return;if(drag.ghost)drag.ghost.remove();drag=null;}
function cancelWorker(){
 job++;if(worker){worker.terminate();worker=null;}
 if(workerTimer!==null){clearTimeout(workerTimer);workerTimer=null;}working=false;
}
function perform(m,quiet=false){
 if(!m)return false;cancelWorker();cleanupDrag();
 try{
  const next=stepGame(game,m);game=next;record={...record,started:true};
  selected=null;hinfo=null;lastTap=null;notice='';
  if(vyigral(game.state)){pause();record=recordWin(record,game,duration());}
  else resume();
  save();if(!quiet)render();return true;
 }catch(e){notice=e.message;render();return false;}
}
function describe(s,m){
 if(m.t==='d')return s.stock.length?'Сдайте следующую карту из колоды.':'Переверните сброс и продолжите сдачу.';
 const src=moveSource(s,m),c=src.t==='w'?top(s.waste):src.t==='f'?src.su*13+s.found[src.su]-1:s.cols[src.c][src.i];
 return 'Переместите '+imya(c)+' '+(['cf','wf'].includes(m.t)?'в дом.':'в столбец '+(m.to+1)+'.');
}
function selectOrMove(source,target,double=false){
 if(vyigral(game.state))return;
 if(double&&source){
  const m=toFoundation(game.state,source);
  if(m){perform(m);return;}
 }
 if(selected&&target){const m=pickMove(game.state,selected,target);if(m){perform(m);return;}}
 if(source){
  if(sameSource(source,selected)){selected=null;notice='';}
  else{
   selected=source;hinfo=null;notice='Выберите столбец или дом для переноса.';
  }
  render();return;
 }
 if(selected&&target){notice='Сюда нельзя положить выбранную карту.';render();}
}
board.addEventListener('click',e=>{
 if(now()<suppressClick)return;
 const stock=e.target.closest('#ko-stock');if(stock){hit();perform({t:'d'});return;}
 const el=e.target.closest('[data-source]'),t=e.target.closest('[data-target]'),source=parseSource(el?.dataset.source),target=parseTarget(t?.dataset.target);
 if(!source&&!target)return;hit();
 const k=sourceKey(source),double=Boolean(k&&lastTap?.key===k&&now()-lastTap.time<390&&e.detail!==0);
 lastTap=k?{key:k,time:now()}:null;
 selectOrMove(source,target,double);
});
board.addEventListener('pointerdown',e=>{
 if(e.button!==0&&e.pointerType==='mouse'||vyigral(game.state))return;
 const el=e.target.closest('[data-source]');if(!el)return;
 const source=parseSource(el.dataset.source);if(!source)return;
 drag={source,x:e.clientX,y:e.clientY,id:e.pointerId,active:false,ghost:null};
});
board.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 if(!drag.active&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;
 if(!drag.active){
  drag.active=true;hit();selected=drag.source;hinfo=null;
  const src=drag.source,s=game.state,cardId=src.t==='w'?top(s.waste):src.t==='f'?src.su*13+s.found[src.su]-1:s.cols[src.c][src.i];
  if(cardId===undefined){cleanupDrag();return;}
  const n=src.t==='c'?s.cols[src.c].length-src.i:1;
  const ghost=document.createElement('div');ghost.className='kosyn-drag-card kosyn-card kosyn-suit-'+Math.floor(cardId/13)+(record.prefs.four?' kosyn-drag-four':'')+(record.prefs.large?' kosyn-drag-large':'');
  ghost.style.width=boardSize().w+'px';ghost.style.height=boardSize().h+'px';
  ghost.innerHTML=face(cardId)+(n>1?'<span class="kosyn-count">×'+n+'</span>':'');box.append(ghost);drag.ghost=ghost;
  try{board.setPointerCapture(e.pointerId);}catch(err){}
 }
 if(e.cancelable)e.preventDefault();
 drag.ghost.style.left=e.clientX-14+'px';drag.ghost.style.top=e.clientY-15+'px';
});
board.addEventListener('pointerup',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 if(!drag.active){cleanupDrag();return;}
 const source=drag.source,targetEl=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-target]');
 const target=targetEl&&board.contains(targetEl)?parseTarget(targetEl.dataset.target):null;
 cleanupDrag();suppressClick=now()+350;
 if(target){const m=pickMove(game.state,source,target);if(m){perform(m);return;}}
 notice='Карта осталась на месте.';render();
});
for(const ev of ['pointercancel','lostpointercapture'])board.addEventListener(ev,()=>{if(drag){const was=drag.active;cleanupDrag();if(was){suppressClick=now()+350;render();}}});
board.addEventListener('pointerleave',e=>{if(drag&&!drag.active&&e.pointerType==='mouse')cleanupDrag();});
function restorePrefs(){
 $('ko-number').value=String(game.state.seed);$('ko-draw-mode').value=String(record.prefs.draw);
 $('ko-win-only').checked=record.prefs.winOnly;$('ko-large').checked=record.prefs.large;$('ko-four').checked=record.prefs.four;
}
function askNew(seed,draw){
 if(game.moves.length&&!vyigral(game.state)&&!window.confirm('Начать другую партию? Текущий расклад будет заменён.'))return;
 cancelWorker();cleanupDrag();pause();
 ({record,game}=newParty(record,game,seed,draw));elapsed=0;runningSince=null;selected=null;hinfo=null;lastTap=null;notice='Новая партия.';
 restorePrefs();save();render();
}
$('ko-new').addEventListener('click',()=>{hit();askNew(newSeed(record.prefs.draw,record.prefs.winOnly),record.prefs.draw);});
$('ko-repeat').addEventListener('click',()=>{
 hit();const value=$('ko-number').value.trim(),n=/^\d{1,10}$/.test(value)?Number(value):0;
 if(!validSeed(n)){notice='Введите целое число от 1 до 4 294 967 295.';render();return;}
 const draw=record.prefs.draw;
 if(record.prefs.winOnly&&!PROVERENNYE[draw].includes(n)){
  notice='Этот номер не входит в проверенный список для выбранного режима. Снимите флажок «Только сходящиеся» или начните новую партию.';render();return;
 }
 askNew(n,draw);
});
$('ko-draw-mode').addEventListener('change',()=>{hit();record.prefs={...record.prefs,draw:Number($('ko-draw-mode').value)};notice='Режим сдачи применится к новой партии.';save();render();});
for(const [id,k] of [['ko-win-only','winOnly'],['ko-large','large'],['ko-four','four']])$(id).addEventListener('change',()=>{hit();record.prefs={...record.prefs,[k]:$(id).checked};save();render();});
$('ko-undo').addEventListener('click',()=>{
 hit();cancelWorker();cleanupDrag();const n=undoGame(game);if(n===game)return;
 game=n;selected=null;hinfo=null;lastTap=null;notice='Ход отменён.';resume();save();render();
});
function markHint(m){
 if(!m){notice='Нет доступных ходов. Начните новый расклад или отмените предыдущие.';hinfo=null;}
 else{const source=moveSource(game.state,m),target=m.t==='d'?null:['cf','wf'].includes(m.t)?{t:'f',su:m.su}:{t:'c',c:m.to};hinfo={source,target,draw:m.t==='d'};selected=null;notice=describe(game.state,m);}
 render();
}
function solveRequest(auto){
 if(working||vyigral(game.state)||auto&&!allOpen(game.state))return;
 hit();cancelWorker();selected=null;hinfo=null;working=true;notice=auto?'Ищем путь в дома…':'Ищем подсказку…';render();
 const id=++job,state=game.state;
 const finish=result=>{
  if(id!==job)return;cancelWorker();
  if(auto){
   if(result?.won){
    try{
     let n=game;for(const m of result.moves)n=stepGame(n,m);
     if(!vyigral(n.state))throw Error('Не найден полный путь.');
     game=n;record={...record,started:true};pause();record=recordWin(record,game,duration());notice='Карты собраны.';save();render();
    }catch(e){notice='Не удалось собрать карты автоматически. Продолжайте вручную.';render();}
   }else{
    // Если колоды и сброса уже нет, открытые столбцы гарантированно
    // можно разобрать по младшим картам без поиска.
    if(allOpen(game.state)&&!game.state.stock.length&&!game.state.waste.length){
     let n=game;while(!vyigral(n.state)){const m=hody(n.state).find(x=>x.t==='cf');if(!m)break;n=stepGame(n,m);}
     if(vyigral(n.state)){game=n;record={...record,started:true};pause();record=recordWin(record,game,duration());notice='Карты собраны.';save();render();return;}
    }
    notice='Не найден полный путь. Можно продолжить вручную или взять ход назад.';render();
   }
  }else markHint(result?.moves?.[0]??hint(game.state));
 };
 workerTimer=setTimeout(()=>finish(null),auto?1800:850);
 try{worker=new Worker(new URL('./engine/kosyn-worker.js',import.meta.url),{type:'module'});worker.onmessage=e=>{if(e.data.id===id)finish(e.data.result);};worker.onerror=()=>finish(null);worker.postMessage({id,state,limit:auto?26000:4000,budget:auto?1450:600});}
 catch(e){finish(null);}
}
$('ko-hint').addEventListener('click',()=>solveRequest(false));$('ko-auto').addEventListener('click',()=>solveRequest(true));
$('ko-reset-stats').addEventListener('click',()=>{
 hit();if(!window.confirm('Обнулить статистику? Сама партия останется.'))return;
 record=resetStats(record,game);save();render();
});
$('ko-restore').addEventListener('click',()=>{
 hit();const b=openSaved(storage,BACKUP_KEY);if(!b.value){backup=false;notice='Запасная партия недоступна.';render();return;}
 if(!window.confirm('Загрузить запасную партию вместо текущей?'))return;
 cancelWorker();pause();({record,game}=b.value);elapsed=record.elapsed;selected=null;hinfo=null;notice='Запасная партия восстановлена.';restorePrefs();resume();save(true);render();
});
function fullFallback(on){
 full=on;box.classList.toggle('kosyn-full',on);document.body.classList.toggle('kosyn-no-scroll',on);
 $('ko-full').textContent=on?'Выйти из полного экрана':'Во весь экран';$('ko-full').setAttribute('aria-pressed',String(on));render();
}
$('ko-full').addEventListener('click',async()=>{
 hit();
 if(document.fullscreenElement){try{await document.exitFullscreen();}catch(e){fullFallback(false);}return;}
 if(full){fullFallback(false);return;}
 if(box.requestFullscreen){try{await box.requestFullscreen();return;}catch(e){}}
 fullFallback(true);
});
document.addEventListener('fullscreenchange',()=>{
 const on=document.fullscreenElement===box;$('ko-full').textContent=on?'Выйти из полного экрана':'Во весь экран';$('ko-full').setAttribute('aria-pressed',String(on));render();
});
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName))return;
 const k=e.code;
 if(k==='Escape'){if(full)fullFallback(false);else{selected=null;hinfo=null;render();}return;}
 if(!['KeyD','KeyU','KeyH','KeyN','KeyF'].includes(k))return;
 e.preventDefault();hit();
 if(k==='KeyD')perform({t:'d'});
 if(k==='KeyU')$('ko-undo').click();
 if(k==='KeyH')solveRequest(false);
 if(k==='KeyN')$('ko-new').click();
 if(k==='KeyF')solveRequest(true);
});
let resized=0;
window.addEventListener('resize',()=>{if(resized)cancelAnimationFrame(resized);resized=requestAnimationFrame(()=>{resized=0;cleanupDrag();render();});});
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();save();}else{resume();render();}});
window.addEventListener('pagehide',()=>{pause();save();});window.addEventListener('pageshow',()=>{resume();render();});
setInterval(()=>{if(!game)return;$('ko-time').textContent=time(duration());if(runningSince!==null&&now()-lastSave>=5000)save();},1000);
load();gotovo('kosyn');
