import {gotovo,schitaem} from './engine/zadachka.js';
import {adjacent,best,legal} from './engine/triryad.js';
import {PUZZLES} from './engine/triryad-data.js';
import {grid} from './engine/triryad-vid.js';
import {create,step,result,levelData,KEY,BACKUP,read,write} from './engine/triryad-state.js';
const $=i=>document.getElementById('tr3-'+i),board=$('board'),pboard=$('puzzle-board'),box=$('game');
let storage;try{storage=window.localStorage;}catch(e){storage=null;}
let r,expected=null,backup=false,selected=-1,hint=[],focus=0,notice='',timer=null,animation=0,animating=false,fallback=false,since=null,lastSave=0;
const num=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'\u00a0'),now=()=>performance.now();
const seed=()=>{try{const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]||1;}catch(e){return Math.floor(Math.random()*4294967295)+1;}};
const hit=()=>schitaem('triryad');
function clock(){return Math.floor(r.ms+(since===null?0:now()-since));}
function updateTime(){if(since!==null){r={...r,ms:clock()};since=now();}if(r.mode==='time'&&r.ms>=90000){r={...r,ms:90000};since=null;}}
function pause(){updateTime();since=null;}
function resume(){if(r.mode==='time'&&r.started&&!result(r)&&!document.hidden&&since===null)since=now();}
function save(replace=false){
 updateTime();const v=write(storage,r,expected,replace);expected=v.raw;backup=backup||v.backup;$('save-status').textContent=v.ok?'Партия сохранена на этом устройстве.':v.error;$('restore').hidden=!backup;lastSave=now();
}
function timeText(){return String(Math.max(0,Math.ceil((90000-clock())/1000)))+' с';}
function info(){
 const end=result(r);$('score').textContent=num(r.game.score);$('best').textContent=num(r.best[r.mode+'-'+r.game.n]||0);$('number').textContent=String(r.game.seed);
 $('mode-info').textContent=r.mode==='levels'?'Уровень '+r.level+': '+num(levelData(r).goal)+' очков, осталось '+Math.max(0,levelData(r).limit-r.game.moves)+' ходов':r.mode==='time'?'Осталось '+timeText():'Ходов: '+r.game.moves;
 $('status').textContent=end==='win'?'Уровень пройден!':end==='lose'?'Ходы закончились. Попробуйте ещё раз.':end==='end'?'Время вышло!':notice||'Соедините три одинаковые фигуры в ряд.';
 $('next').hidden=end!=='win'||r.level>=60;$('hint').disabled=!!end||animating;$('hint').setAttribute('aria-pressed',String(hint.length>0));
 $('level-wrap').hidden=$('mode').value!=='levels';$('seed-wrap').hidden=$('mode').value==='levels';$('random').hidden=$('mode').value==='levels';
}
function paint(b=r.game.board,extra={}){
 const active=document.activeElement?.closest?.('#tr3-board [data-cell]');if(active)focus=Number(active.dataset.cell);
 board.style.setProperty('--triryad-n',r.game.n);board.innerHTML=grid(b,r.game.n,{selected,hint,focus,...extra});
 if(active)board.querySelector('[data-cell="'+focus+'"]')?.focus({preventScroll:true});
}
function render(){paint();info();}
function prefs(){$('mode').value=r.mode;$('size').value=String(r.game.n);$('level').value=String(r.level);$('seed').value='';$('seed').placeholder=String(r.game.seed);info();}
function cancel(){animation++;clearTimeout(timer);animating=false;}
function init(){
 const a=read(storage),b=read(storage,BACKUP);expected=a.raw;backup=!!b.record;
 r=a.record||b.record||create(seed());
 notice=a.record?'Продолжена сохранённая партия.':b.record?'Загружена запасная партия.':a.error;
 prefs();resume();render();if(!a.error)save();
}
function begin(repeat=false,next=false){
 const mode=repeat?r.mode:$('mode').value,n=repeat?r.game.n:Number($('size').value),level=next?Math.min(60,r.level+1):repeat?r.level:Number($('level').value);
 let id=seed();
 if(repeat)id=r.game.seed;else if(mode!=='levels'&&$('seed').value.trim()){
  const value=$('seed').value.trim();if(!/^\d{1,10}$/.test(value)||Number(value)<1||Number(value)>4294967295){notice='Введите номер от 1 до 4 294 967 295 или оставьте поле пустым.';info();return;}id=Number(value);
 }
 if(r.game.moves>0&&!result(r)&&!window.confirm('Начать другую партию вместо текущей?'))return;
 cancel();pause();r=create(id,n,mode,level,r.best);selected=-1;focus=0;hint=[];notice='Новая партия.';prefs();save();render();
}
function animate(m){
 const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 if(reduced||m.waves.length===0){animating=false;render();return;}
 animating=true;info();const k=++animation;let i=0;
 const advance=()=>{if(k!==animation)return;if(i>=Math.min(m.waves.length,8)){animating=false;render();return;}const w=m.waves[i++];paint(w.before,{remove:w.remove});timer=setTimeout(()=>{if(k!==animation)return;paint(w.after,{fall:w.after.map((_,i)=>i)});timer=setTimeout(advance,130);},130);};
 advance();
}
function play(a,b){
 if(animating||result(r))return;
 updateTime();if(result(r)){pause();save();render();return;}
 hit();const m=step(r,a,b);selected=-1;hint=[];
 if(!m.ok){notice='Ряд не получился. Фигуры остались на месте.';render();return;}
 r=m.record;focus=b;resume();if(result(r))pause();notice='Убрано фигур: '+m.removed+'. Очки: +'+num(m.gained)+'.'+(m.shuffled?' Поле перемешано.':'');
 save();animate(m);
}
function tap(i){
 if(animating||result(r))return;hit();focus=i;
 if(selected===i)selected=-1;else if(selected>=0&&adjacent(selected,i,r.game.n)){play(selected,i);return;}else{selected=i;hint=[];notice='Выберите соседнюю фигуру.';}
 render();
}
function wire(el,n,click,dragAction){
 let drag=null,suppress=0;
 el.addEventListener('click',e=>{if(now()<suppress||!e.target.closest('[data-cell]'))return;click(Number(e.target.closest('[data-cell]').dataset.cell));});
 el.addEventListener('pointerdown',e=>{const cell=e.target.closest('[data-cell]');if(!cell||e.pointerType==='mouse'&&e.button!==0)return;drag={i:Number(cell.dataset.cell),x:e.clientX,y:e.clientY,id:e.pointerId,captured:false};});
 el.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId||drag.captured||e.pointerType!=='mouse'||Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<10)return;drag.captured=true;try{el.setPointerCapture(e.pointerId);}catch(err){}});
 el.addEventListener('pointerup',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y,size=n(),i=drag.i;drag=null;
  if(Math.hypot(dx,dy)<10)return;suppress=now()+400;
  const j=Math.abs(dx)>=Math.abs(dy)?i+(dx>0?1:-1):i+(dy>0?size:-size);
  if(adjacent(i,j,size))dragAction(i,j);
 });
 el.addEventListener('pointercancel',()=>{drag=null;});el.addEventListener('lostpointercapture',()=>{drag=null;});
 el.addEventListener('keydown',e=>{const cell=e.target.closest('[data-cell]');if(!cell)return;const i=Number(cell.dataset.cell),size=n(),d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-size,ArrowDown:size}[e.key];if(!d)return;e.preventDefault();const j=i+d;if(!adjacent(i,j,size))return;cell.tabIndex=-1;const next=el.querySelector('[data-cell="'+j+'"]');if(next){next.tabIndex=0;next.focus({preventScroll:true});}});
}
wire(board,()=>r.game.n,tap,play);
$('new').addEventListener('click',()=>{hit();begin();});$('repeat').addEventListener('click',()=>{hit();begin(true);});$('next').addEventListener('click',()=>{hit();begin(true,true);});
$('mode').addEventListener('change',info);$('size').addEventListener('change',info);
$('random').addEventListener('click',()=>{$('seed').value='';begin();});
$('hint').addEventListener('click',()=>{hit();if(animating||result(r))return;const m=best(r.game.board,r.game.n);hint=m?[m.a,m.b]:[];selected=-1;notice=m?'Поменяйте выделенные соседние фигуры.':'Нет доступного хода.';render();});
$('restore').addEventListener('click',()=>{const v=read(storage,BACKUP);if(!v.record)return;if(!window.confirm('Загрузить запасную партию вместо текущей?'))return;cancel();pause();r=v.record;selected=-1;focus=0;hint=[];notice='Запасная партия восстановлена.';prefs();resume();save(true);render();});
function full(on){fallback=on;box.classList.toggle('triryad-full',on);document.body.classList.toggle('triryad-lock',on);$('full').textContent=on?'Выйти из полного экрана':'Во весь экран';$('full').setAttribute('aria-pressed',String(on));}
$('full').addEventListener('click',async()=>{if(document.fullscreenElement){try{await document.exitFullscreen();}catch(e){full(false);}return;}if(fallback){full(false);return;}if(box.requestFullscreen)try{await box.requestFullscreen();return;}catch(e){}full(true);});
document.addEventListener('fullscreenchange',()=>{const on=document.fullscreenElement===box;$('full').textContent=on?'Выйти из полного экрана':'Во весь экран';$('full').setAttribute('aria-pressed',String(on));});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&fallback)full(false);});
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();save();}else{resume();render();}});
window.addEventListener('pagehide',()=>{pause();save();});window.addEventListener('pageshow',()=>{resume();render();});
setInterval(()=>{if(!r||r.mode!=='time')return;updateTime();if(result(r)&&since===null){if($('mode-info').textContent!=='Осталось 0 с'){save();info();}}else if(since!==null){info();if(now()-lastSave>=5000)save();}},250);
// Separate deterministic exercise: count removals in the first wave, before new pieces fall.
let pi=0,ps=-1,ph=[],answered=false,pfocus=0;
function pdraw(){const q=PUZZLES[pi],active=document.activeElement?.closest?.('#tr3-puzzle-board [data-cell]');if(active)pfocus=Number(active.dataset.cell);pboard.style.setProperty('--triryad-n',q.n);pboard.innerHTML=grid(q.board,q.n,{selected:ps,hint:ph,prefix:'tr3-p',focus:pfocus});if(active)pboard.querySelector('[data-cell="'+pfocus+'"]')?.focus({preventScroll:true});$('puzzle-number').textContent='Задача '+(pi+1)+' из 40';$('puzzle-answer').hidden=!answered;}
function psolve(a,b){const q=PUZZLES[pi];if(answered||!adjacent(a,b,q.n))return;hit();const m=legal(q.board,q.n,a,b),n=m?.remove.length||0;answered=true;ps=-1;ph=[q.answer.a,q.answer.b];$('puzzle-feedback').textContent=n===q.answer.removed?'Верно! Исчезнет фигур: '+n+'.':'Ваш ход: '+n+'. Лучший ход: '+q.answer.removed+' фигур.';$('puzzle-answer').textContent='Лучший ход выделен. Считаем только первое исчезновение, без новых фигур.';pdraw();}
wire(pboard,()=>PUZZLES[pi].n,i=>{if(answered)return;pfocus=i;if(ps===i)ps=-1;else if(ps>=0&&adjacent(ps,i,PUZZLES[pi].n)){psolve(ps,i);return;}else ps=i;pdraw();},psolve);
function pnew(i){pi=i;ps=-1;ph=[];answered=false;pfocus=0;$('puzzle-feedback').textContent='Выберите две соседние фигуры.';$('puzzle-select').value=String(pi);pdraw();}
$('puzzle-select').addEventListener('change',()=>pnew(Number($('puzzle-select').value)));$('puzzle-next').addEventListener('click',()=>pnew((pi+1)%40));$('puzzle-again').addEventListener('click',()=>pnew(pi));
init();pnew(0);gotovo('triryad');
