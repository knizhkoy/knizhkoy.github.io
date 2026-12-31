import {COLORS,create,play,undo,hint,road,createShooter,playShooter,undoShooter,shooterHint,validSeed,exercises,winningMoves,serialize,deserialize,SHOOT_W,SHOOT_H} from './engine/igshar.js';
import {ballSvg,shooterSvg} from './engine/igshar-vid.js';
import {gotovo,schitaem} from './engine/zadachka.js';
const $=id=>document.getElementById('sh-'+id),root=document.getElementById('shar'),game=$('game'),board=$('board'),shootArea=$('shoot-area'),KEY='kn-igra-shariki-v1',modes=['small','normal','calm','shooter'],NAMES={small:'7 × 7',normal:'9 × 9',calm:'Спокойный',shooter:'Стрелок'};
const seed=()=>Math.floor(Math.random()*4294967295)+1;
const newGame=(mode,n)=>mode==='shooter'?createShooter(n):create(mode,n);
let data=null,lastSaved=null,blocked=false,warning=false,selected=null,focus=0,marked=null,path=[],showPath=true,angle=0,drag=null;
try{lastSaved=localStorage.getItem(KEY);if(lastSaved){data=deserialize(lastSaved);if(!data)warning=true;}}catch{warning=true;}
if(!data)data={version:1,active:'normal',games:Object.fromEntries(modes.map(m=>[m,newGame(m,seed())])),records:Object.fromEntries(modes.map(m=>[m,0]))};
const attempt=()=>data.games[data.active],state=()=>attempt().state,isShoot=()=>data.active==='shooter';
let tickAt=Date.now(),visible=!document.hidden;
function tick(){const n=Date.now();if(visible&&!blocked&&state().result==='playing'&&attempt().history.length)attempt().elapsed+=Math.max(0,n-tickAt);tickAt=n;}
const time=t=>{const n=Math.floor(t/1000);return Math.floor(n/60)+':'+String(n%60).padStart(2,'0');};
function message(s){$('message').textContent=s;}
function store(){if(blocked)return;try{if(localStorage.getItem(KEY)!==lastSaved){blocked=true;message('Партия изменилась в другой вкладке. Обновите страницу.');return;}const raw=serialize(data);localStorage.setItem(KEY,raw);lastSaved=raw;warning=false;}catch{warning=true;}$('store').textContent=warning?'Браузер не сохранил партию.':'';}
function preview(){
 const v=isShoot()?[state().next]:state().next;
 $('next').innerHTML=v.length?'Следующие: '+v.map(c=>'<span class="shar-next-ball" title="'+COLORS[c]+'">'+ballSvg(c)+'</span>').join(''):'Новых шариков нет';
}
function renderAim(){if(isShoot())shootArea.innerHTML=shooterSvg(state(),angle);$('angle').value=angle;$('angle-value').textContent=angle+'°';}
function render(keep=false){
 const s=state();$('mode').value=data.active;$('classic').hidden=isShoot();$('shoot').hidden=!isShoot();$('path').hidden=isShoot();$('path').textContent=showPath?'Скрыть дорогу':'Показать дорогу';$('path').setAttribute('aria-pressed',String(showPath));$('score').textContent='Очки: '+s.score;$('time').textContent='Время: '+time(attempt().elapsed);$('number').textContent='№ '+s.seed;$('record').textContent='Рекорд: '+data.records[data.active];$('moves').textContent='Ходы: '+s.moves;
 $('status').textContent=s.result==='won'?'Поле очищено!':s.result==='lost'?'Нет места. Партия окончена.':isShoot()?'Наведите и запустите шарик.':'Выберите шарик и свободную клетку.';
 $('undo').disabled=blocked||!attempt().history.length;$('hint').disabled=blocked||s.result!=='playing';$('fire').disabled=blocked||s.result!=='playing';preview();
 if(isShoot()){renderAim();return;}
 board.style.setProperty('--shar-n',s.n);board.setAttribute('aria-rowcount',s.n);board.setAttribute('aria-colcount',s.n);
 board.innerHTML=Array.from({length:s.n},(_,r)=>'<div role="row" class="shar-row">'+Array.from({length:s.n},(_,c)=>{const i=r*s.n+c,v=s.board[i];return '<button type="button" role="gridcell" data-cell="'+i+'" tabindex="'+(focus===i?0:-1)+'" class="shar-cell'+(selected===i?' shar-selected':'')+(showPath&&path.includes(i)?' shar-route':'')+(marked?.from===i?' shar-hint-from':'')+(marked?.to===i?' shar-hint-to':'')+'" aria-label="Ряд '+(r+1)+', столбец '+(c+1)+': '+(v?COLORS[v]:'пусто')+'">'+ballSvg(v)+'</button>';}).join('')+'</div>').join('');
 if(keep)board.querySelector('[data-cell="'+focus+'"]')?.focus({preventScroll:true});
}
function commit(n,key=false){
 if(!n)return false;tick();data.games[data.active]={...n,elapsed:attempt().elapsed};data.records[data.active]=Math.max(data.records[data.active],n.state.score);
 selected=null;marked=null;path=n.last?.path?.length?n.last.path:[];if(isShoot()){const r=n.last;message(r.popped.length||r.fallen.length?'Убрано: '+r.popped.length+', упало: '+r.fallen.length+'.':r.pushed?'Добавился новый ряд.':'Шарик присоединился.');}
 else message(n.last.freeTurn?'Ряд собран. Новые шарики не появились.':n.last.cleared.length?'Новые шарики образовали ряд.':'Ход выполнен.');
 schitaem('igra-shariki');store();render(key);return true;
}
function tap(i,key=false){if(blocked||state().result!=='playing')return;const s=state();focus=i;
 if(s.board[i]){selected=selected===i?null:i;marked=null;path=[];message(selected===null?'':'Выберите пустую клетку.');render(key);return;}
 if(selected===null){message('Сначала выберите шарик.');return;}
 if(!commit(play(attempt(),selected,i),key))message('Нет свободной дороги до этой клетки.');
}
board.addEventListener('click',e=>{const b=e.target.closest('[data-cell]');if(b)tap(+b.dataset.cell,e.detail===0);});
board.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-cell]');if(!b||e.button!==0||!state().board[+b.dataset.cell])return;drag={i:+b.dataset.cell,x:e.clientX,y:e.clientY,id:e.pointerId,moved:false};});
board.addEventListener('pointermove',e=>{if(isShoot())return;if(drag&&drag.id===e.pointerId&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>10)drag.moved=true;});
board.addEventListener('pointerup',e=>{if(!drag||drag.id!==e.pointerId)return;const d=drag;drag=null;const end=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-cell]');if(d.moved&&end&&board.contains(end)&&!state().board[+end.dataset.cell]){selected=d.i;focus=+end.dataset.cell;commit(play(attempt(),d.i,+end.dataset.cell));}});
board.addEventListener('pointercancel',()=>drag=null);
board.addEventListener('keydown',e=>{const b=e.target.closest('[data-cell]');if(!b)return;const i=+b.dataset.cell,d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-state().n,ArrowDown:state().n}[e.key];if(d!==undefined){e.preventDefault();focus=Math.max(0,Math.min(state().board.length-1,i+d));b.tabIndex=-1;const n=board.querySelector('[data-cell="'+focus+'"]');n.tabIndex=0;n.focus();}else if(e.key==='Escape'){selected=null;marked=null;path=[];render(true);}else if(e.key==='Enter'||e.key===' '){e.preventDefault();tap(i,true);}});
function aimFrom(e){const v=shootArea.querySelector('svg');if(!v)return;const r=v.getBoundingClientRect();const x=(e.clientX-r.left)*SHOOT_W/r.width,y=(e.clientY-r.top)*SHOOT_H/r.height;
 angle=Math.max(-70,Math.min(70,Math.round(Math.atan2(x-9,Math.max(.2,22.6-y))*180/Math.PI)));renderAim();}
let aiming=null;
shootArea.addEventListener('pointerdown',e=>{if(blocked||state().result!=='playing'||e.button!==0)return;aiming=e.pointerId;try{shootArea.setPointerCapture(e.pointerId);}catch{}aimFrom(e);});
shootArea.addEventListener('pointermove',e=>{if(aiming===e.pointerId||e.pointerType==='mouse'&&aiming===null)aimFrom(e);});
shootArea.addEventListener('pointerup',e=>{if(aiming===e.pointerId){aiming=null;aimFrom(e);fire();}});
shootArea.addEventListener('pointercancel',()=>aiming=null);
$('angle').addEventListener('input',()=>{angle=Number($('angle').value);renderAim();});
function fire(){if(blocked||!isShoot())return;commit(playShooter(attempt(),angle));}
$('fire').addEventListener('click',fire);
$('mode').addEventListener('change',()=>{if(blocked){$('mode').value=data.active;return;}tick();data.active=$('mode').value;selected=null;marked=null;path=[];focus=0;angle=0;$('seed').value=state().seed;message('');store();render();});
$('path').addEventListener('click',()=>{showPath=!showPath;render();});
$('hint').addEventListener('click',()=>{if(blocked)return;if(isShoot()){const h=shooterHint(state());if(!h){message('Подходящий прицел не найден.');return;}angle=h.angle;message(h.reason);renderAim();}else{const h=hint(state());if(!h){message('Нет доступного хода.');return;}marked=h;selected=h.from;path=h.path;showPath=true;message(h.reason);render();}});
$('undo').addEventListener('click',()=>{if(blocked)return;tick();const a=isShoot()?undoShooter(attempt()):undo(attempt());if(a){data.games[data.active]=a;selected=null;marked=null;path=[];message('Ход отменён.');store();render();}});
function reset(n){if(blocked)return;if(!validSeed(n)){message('Введите целый номер от 1 до 4 294 967 295.');return;}if(attempt().history.length&&state().result==='playing'&&!window.confirm('Заменить текущую партию?'))return;data.games[data.active]=newGame(data.active,n);selected=null;marked=null;path=[];focus=0;angle=0;tickAt=Date.now();$('seed').value=n;message('Новая партия.');store();render();}
$('new').addEventListener('click',()=>reset(seed()));$('restart').addEventListener('click',()=>reset(state().seed));$('by-number').addEventListener('click',()=>{const v=$('seed').value.trim();reset(/^\d+$/.test(v)?Number(v):NaN);});
let fallback=false,overflow='';
function expand(on){fallback=on;game.classList.toggle('shar-expanded',on);if(on){overflow=document.body.style.overflow;document.body.style.overflow='hidden';}else document.body.style.overflow=overflow;$('full').textContent=on?'Свернуть':'Во весь экран';}
$('full').addEventListener('click',async()=>{if(fallback){expand(false);return;}if(document.fullscreenElement){await document.exitFullscreen?.();return;}try{if(game.requestFullscreen){await game.requestFullscreen();return;}}catch{}expand(true);});
document.addEventListener('fullscreenchange',()=>{$('full').textContent=document.fullscreenElement===game?'Свернуть':'Во весь экран';});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&fallback)expand(false);});
document.addEventListener('visibilitychange',()=>{tick();visible=!document.hidden;store();});window.addEventListener('pagehide',()=>{tick();store();});window.addEventListener('storage',e=>{if(e.key===KEY&&e.newValue!==lastSaved){blocked=true;message('Партия изменилась в другой вкладке. Обновите страницу.');render();}});
let last=0;setInterval(()=>{tick();$('time').textContent='Время: '+time(attempt().elapsed);const sec=Math.floor(attempt().elapsed/1000);if(sec!==last&&sec%5===0){store();last=sec;}},1000);
const tasks=exercises(40),tb=$('task-board');let task=0,choice=null,answered=false,guess=null;
function renderTask(){const e=tasks[task];$('task-no').textContent=(task+1)+' из '+tasks.length+' · соберите '+e.length+' в ряд';const win=answered?winningMoves(e.board,e.n,e.length)[0]:null;tb.style.setProperty('--shar-n',e.n);
 tb.innerHTML=Array.from({length:e.n},(_,r)=>'<div class="shar-row">'+Array.from({length:e.n},(_,c)=>{const i=r*e.n+c;return '<button type="button" data-task="'+i+'" class="shar-cell'+(choice===i?' shar-selected':'')+(guess===i?' shar-selected':'')+(win?.from===i?' shar-hint-from':'')+(win?.to===i?' shar-hint-to':'')+'" '+(answered?'disabled':'')+' aria-label="Ряд '+(r+1)+', столбец '+(c+1)+': '+(e.board[i]?COLORS[e.board[i]]:'пусто')+'">'+ballSvg(e.board[i])+'</button>';}).join('')+'</div>').join('');
 $('prev').disabled=task===0;$('next-task').disabled=task===tasks.length-1;
}
tb.addEventListener('click',e=>{const b=e.target.closest('[data-task]');if(!b||answered)return;const i=+b.dataset.task,a=tasks[task];if(a.board[i]){choice=i;guess=null;$('task-answer').textContent='Теперь выберите свободную клетку.';renderTask();return;}if(choice===null)return;const win=winningMoves(a.board,a.n,a.length)[0];guess=i;answered=true;const ok=choice===win.from&&i===win.to;$('task-answer').textContent=(ok?'Верно! ':'Не совсем. ')+'Зелёный контур отмечает шарик, синий – нужную клетку. Свободная дорога есть, и перенос сразу собирает ряд.';renderTask();schitaem('igra-shariki');});
function nextTask(d){task=Math.max(0,Math.min(tasks.length-1,task+d));choice=null;guess=null;answered=false;$('task-answer').textContent='';renderTask();}
$('prev').addEventListener('click',()=>nextTask(-1));$('next-task').addEventListener('click',()=>nextTask(1));$('retry').addEventListener('click',()=>nextTask(0));
$('seed').value=state().seed;render();renderTask();store();gotovo('shar');
