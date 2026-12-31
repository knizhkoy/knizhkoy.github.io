import {gotovo,schitaem} from './engine/zadachka.js';
import {legal,name,SUITS,ending,same,rank,suit} from './engine/durak.js';
import {bot} from './engine/durak-bot.js';
import {solve} from './engine/durak-solver.js';
import {PUZZLES} from './engine/durak-zadachi.js';
import {create,apply,undo,read,write,BACKUP} from './engine/durak-storage.js';
import {symbol,openCard,table,hand} from './engine/durak-vid.js';
const $=x=>document.getElementById('dk-'+x),box=$('game'),root=$('hand');
let storage;try{storage=window.localStorage;}catch(e){storage=null;}
let r,expected=null,backup=false,selected=-1,hint=-1,notice='',timer=null,job=0,full=false;
const hit=()=>schitaem('durak'),seed=()=>{try{const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]||1;}catch(e){return Math.floor(Math.random()*4294967295)+1;}};
const who=p=>p===0?'Вы':'Соперник '+p;
const plural=(n)=>n%100>=11&&n%100<=14?'карт':n%10===1?'карта':n%10>=2&&n%10<=4?'карты':'карт';
function save(replace=false){const q=write(storage,r,expected,replace);expected=q.raw;backup=backup||q.backup;$('save-status').textContent=q.ok?'Партия сохранена на этом устройстве.':q.error;$('restore').hidden=!backup;}
function textStatus(s){
 if(s.phase==='over')return s.draw?'Ничья!':s.loser===0?'Вы остались с картами.':'Соперник '+s.loser+' остался с картами. Вы вышли из игры.';
 if(s.actor!==0)return who(s.actor)+' думает.';
 if(s.phase==='defend')return 'Ваш ход: побить карту'+(s.variant==='transfer'?' или перевести атаку':'')+', либо взять.';
 if(s.phase==='take')return 'Подкиньте подходящую карту или завершите атаку.';
 return s.table.length?'Подкиньте карту или нажмите «Бито».':'Ваш ход: положите карту на стол.';
}
const actionLabel=m=>({throw:'атака',beat:'отбой',transfer:'перевод',take:'взятие',pass:'передача хода'})[m.t];
function paint(){
 const s=r.state,ms=s.actor===0?legal(s):[],active=document.activeElement?.closest?.('#dk-hand [data-card]'),focus=active?Number(active.dataset.card):null;
 $('opponents').innerHTML=s.hands.slice(1).map((h,i)=>'<div class="durak-opponent'+(s.actor===i+1?' durak-turn':'')+'"><b>Соперник '+(i+1)+'</b><span>'+h.length+' '+plural(h.length)+'</span>'+(s.defender===i+1&&s.phase!=='over'?'<small>Отбивается</small>':'')+'</div>').join('');
 $('stock').innerHTML='<span class="durak-trump '+(s.trump<2?'durak-red':'durak-black')+'">'+symbol(s.trump)+' '+SUITS[s.trump]+'</span>'+(s.stock.length||s.round===1&&s.n===24&&s.hands.length===4?openCard(s.trumpCard):'')+'<span>Колода: '+s.stock.length+'</span>';
 $('round').textContent='Бой '+s.round+' · на столе '+s.table.length+' из '+s.cap;
 $('table').innerHTML=table(s);
 root.classList.toggle('durak-fan',s.hands[0].length>6);root.innerHTML=hand(s,selected,hint);
 if(focus!==null)root.querySelector('[data-card="'+focus+'"]')?.focus({preventScroll:true});
 $('status').textContent=textStatus(s);$('notice').textContent=notice|| (s.last?who(s.last.p)+': '+actionLabel(s.last)+(s.last.c===undefined?'':' '+name(s.last.c))+'.':'');
 $('number').textContent=String(s.seed);$('discard').textContent=String(s.discard.length);$('mine').textContent=s.hands[0].length+' '+plural(s.hands[0].length);
 for(const [id,t] of [['throw','throw'],['beat','beat'],['transfer','transfer'],['take','take'],['pass','pass']]){
  const arr=ms.filter(m=>m.t===t);$(id).hidden=t==='transfer'&&s.variant!=='transfer';$(id).disabled=!arr.some(m=>m.c===undefined||m.c===selected);
 }
 $('pass').textContent=s.phase==='take'?'Больше не подкидываю':'Бито';
 $('hint').disabled=s.actor!==0||s.phase==='over';$('undo').disabled=r.level!=='simple'||!r.history.length;
 $('restore').hidden=!backup;
}
function cancel(){job++;clearTimeout(timer);timer=null;}
function play(m,human=false){try{if(human)hit();r=apply(r,m);selected=-1;hint=-1;notice='';save();paint();schedule();}catch(e){notice=e.message;paint();}}
function schedule(){cancel();const s=r.state;if(s.phase==='over'||s.actor===0||document.hidden)return;const k=job;timer=setTimeout(()=>{if(k!==job)return;const m=bot(r.state,r.level);if(m)play(m);},320);}
function prefs(){const s=r.state;$('deck').value=String(s.n);$('players').value=String(s.hands.length);$('variant').value=s.variant;$('level').value=r.level;$('first-five').checked=s.rules.firstFive;$('neighbors').checked=s.rules.neighbors;$('low-trump').checked=s.rules.lowTrump;$('draw').checked=s.rules.drawAllowed;$('seed').value='';$('seed').placeholder=String(s.seed);}
function begin(repeat=false){
 const n=repeat?r.state.n:Number($('deck').value),p=repeat?r.state.hands.length:Number($('players').value),variant=repeat?r.state.variant:$('variant').value,level=repeat?r.level:$('level').value,rules=repeat?r.state.rules:{firstFive:$('first-five').checked,neighbors:$('neighbors').checked,lowTrump:$('low-trump').checked,drawAllowed:$('draw').checked};
 let id=repeat?r.state.seed:seed();if(!repeat&&$('seed').value.trim()){const v=$('seed').value.trim();if(!/^\d{1,10}$/.test(v)||Number(v)<1||Number(v)>4294967295){notice='Введите номер от 1 до 4\u00a0294\u00a0967\u00a0295.';paint();return;}id=Number(v);}
 if(r.state.phase!=='over'&&r.state.last&&!window.confirm('Начать другую партию вместо текущей?'))return;
 cancel();r=create(id,n,p,variant,rules,level);selected=-1;hint=-1;notice='Новая партия.';prefs();save();paint();schedule();
}
function init(){const a=read(storage),b=read(storage,BACKUP);expected=a.raw;backup=!!b.record;r=a.record||b.record||create(seed());notice=a.record?'Продолжена сохранённая партия.':b.record?'Загружена запасная партия.':a.error;prefs();paint();if(!a.error)save();schedule();}
root.addEventListener('click',e=>{const el=e.target.closest('[data-card]');if(!el||r.state.actor!==0)return;const c=Number(el.dataset.card),ms=legal(r.state).filter(m=>m.c===c);hit();if(!ms.length){notice='Эту карту сейчас сыграть нельзя.';paint();return;}if(selected===c&&ms.length===1){play(ms[0],true);return;}selected=c;hint=-1;notice='Вы выбрали: '+name(c)+'. Нажмите кнопку хода.';paint();});
for(const [id,t] of [['throw','throw'],['beat','beat'],['transfer','transfer'],['take','take'],['pass','pass']])$(id).addEventListener('click',()=>{if(r.state.actor!==0)return;const m=legal(r.state).find(m=>m.t===t&&(m.c===undefined||m.c===selected));if(m)play(m,true);});
$('new').addEventListener('click',()=>{hit();begin();});$('repeat').addEventListener('click',()=>{hit();begin(true);});
$('hint').addEventListener('click',()=>{if(r.state.actor!==0)return;hit();const m=bot(r.state,'strong');if(!m)return;hint=m.c??-1;selected=hint;notice='Совет: '+({throw:'подкиньте',beat:'побейте картой',transfer:'переведите картой',take:'берите',pass:'завершите атаку'}[m.t])+(m.c===undefined?'':' – '+name(m.c))+'.';paint();});
$('undo').addEventListener('click',()=>{hit();cancel();const q=undo(r);if(q===r)return;r=q;selected=-1;hint=-1;notice='Отменён ваш предыдущий ход и ответные ходы.';save();paint();schedule();});
$('restore').addEventListener('click',()=>{const q=read(storage,BACKUP);if(!q.record)return;if(!window.confirm('Восстановить запасную партию вместо текущей?'))return;cancel();r=q.record;selected=-1;hint=-1;notice='Запасная партия восстановлена.';prefs();save(true);paint();schedule();});
function fallback(on){full=on;box.classList.toggle('durak-full',on);document.body.classList.toggle('durak-lock',on);$('full').textContent=on?'Выйти из полного экрана':'Во весь экран';$('full').setAttribute('aria-pressed',String(on));}
$('full').addEventListener('click',async()=>{if(document.fullscreenElement){try{await document.exitFullscreen();}catch(e){fallback(false);}return;}if(full){fallback(false);return;}if(box.requestFullscreen)try{await box.requestFullscreen();return;}catch(e){}fallback(true);});
document.addEventListener('fullscreenchange',()=>{const on=document.fullscreenElement===box;$('full').textContent=on?'Выйти из полного экрана':'Во весь экран';$('full').setAttribute('aria-pressed',String(on));});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&full)fallback(false);});
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancel();save();}else{paint();schedule();}});window.addEventListener('pagehide',()=>{cancel();save();});window.addEventListener('pageshow',()=>{paint();schedule();});
// The exercise uses open hands. Compute the unique winning first move by full-information search.
let pi=0,answered=false;
function pdraw(){const q=PUZZLES[pi];$('puzzle-select').value=String(pi);$('puzzle-title').textContent='Задача '+(pi+1)+' из 30. '+(q.variant==='transfer'?'Переводной.':'Подкидной.');$('puzzle-trump').innerHTML='<span class="durak-trump '+(q.trump<2?'durak-red':'durak-black')+'">'+symbol(q.trump)+' '+SUITS[q.trump]+'</span>';$('puzzle-opp').innerHTML=q.hands[1].map(c=>openCard(c)).join('');$('puzzle-hand').innerHTML=q.hands[0].map(c=>openCard(c,true,false,true)).join('');$('puzzle-status').textContent='Выберите первую карту. Колода пуста.';answered=false;}
$('puzzle-hand').addEventListener('click',e=>{const el=e.target.closest('[data-card]');if(!el||answered)return;hit();answered=true;const q=PUZZLES[pi],s=ending(q.hands,q.trump,q.variant),a=solve(s);if(!a.complete||a.winning.length!==1){$('puzzle-status').textContent='Не удалось проверить задачу.';return;}const c=Number(el.dataset.card),answer=a.winning[0].c;$('puzzle-hand').innerHTML=q.hands[0].map(c=>openCard(c,true,c===answer,true,c===answer)).join('');$('puzzle-status').textContent=c===answer?'Верно! Этот первый ход гарантирует победу при точной дальнейшей игре.':'Выбранный ход не гарантирует победу. Верный первый ход: '+name(answer)+'.';});
$('puzzle-select').addEventListener('change',()=>{pi=Number($('puzzle-select').value);pdraw();});$('puzzle-next').addEventListener('click',()=>{pi=(pi+1)%PUZZLES.length;pdraw();});$('puzzle-again').addEventListener('click',pdraw);
init();pdraw();gotovo('durak');
