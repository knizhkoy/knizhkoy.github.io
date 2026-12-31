import {gotovo,schitaem} from './engine/zadachka.js';
import {points,seedOK} from './engine/dvoih.js';
import {bot} from './engine/dvoih-bot.js';
import {create,current,apply,undo,select,round,race,names,read,write,resetScore,CPU_GAMES,BACKUP} from './engine/dvoih-storage.js';
import {dots,four,nim,word} from './engine/dvoih-vid.js';
const $=id=>document.getElementById('d2-'+id),box=$('game'),board=$('board'),esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'),now=()=>performance.now();
let storage;try{storage=window.localStorage;}catch(e){storage=null;}
let r,expected=null,backup=false,notice='',heap=-1,timer=null,job=0,signalAt=0,full=false;
const seed=()=>{try{const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]||1;}catch(e){return Math.floor(Math.random()*4294967295)+1;}},hit=()=>schitaem('dvoih');
const player=p=>p===1&&current(r).opts.level!=='human'?'Компьютер':r.names[p];
const human=()=>{const g=current(r);return g.state.winner===null&&(g.opts.level==='human'||g.state.turn===0);};
function save(replace=false){const v=write(storage,r,expected,replace);expected=v.raw;backup=backup||v.backup;$('save-status').textContent=v.ok?'Игры сохранены на этом устройстве.':v.error;$('restore').hidden=!backup;}
function cancel(){job++;clearTimeout(timer);timer=null;signalAt=0;}
function status(s){
 if(s.winner!==null){if(s.winner===2)return 'Ничья!';if(s.key==='race')return player(s.winner)+' – победитель. '+(s.early?'Соперник нажал до сигнала.':'Реакция: '+s.time+' мс.');return 'Победитель: '+player(s.winner)+'.';}
 if(s.key==='word')return s.word?player(s.turn)+': угадайте букву. Ошибок '+s.miss+' из 6.':player(s.setter)+': введите слово, пока второй игрок не смотрит.';
 if(s.key==='race')return s.phase==='ready'?'Оба игрока готовы? Нажмите «Начать».':s.phase==='wait'?'Ждите сигнала. Не нажимайте раньше!':'Сигнал! Нажмите свою половину.';
 return player(s.turn)+' – ход.'+(s.key==='dots'?' Клеток: '+points(s).join(' : '):'');
}
function settings(){const g=current(r),k=r.current;$('game-select').value=k;$('n').value=String(g.opts.n??3);$('heaps').value=String(g.opts.heaps??3);$('level').value=g.opts.level;$('name1').value=r.names[0];$('name2').value=r.names[1];$('seed').value='';$('seed').placeholder=String(g.state.seed);$('n-wrap').hidden=k!=='dots';$('heaps-wrap').hidden=k!=='nim';$('level-wrap').hidden=!CPU_GAMES.includes(k);}
function draw(){
 const g=current(r),s=g.state,locked=!human(),active=document.activeElement?.closest?.('#d2-board button'),attrs=active?.dataset;board.className='dvoih-board dvoih-'+s.key;board.style.setProperty('--dvoih-n',s.n??3);
 if(s.key==='dots')board.innerHTML=dots(s,locked);
 else if(s.key==='four')board.innerHTML=four(s,locked);
 else if(s.key==='nim')board.innerHTML=nim(s,heap,locked);
 else if(s.key==='word')board.innerHTML=s.word?word(s):'<div class="dvoih-word-setup"><label>Секретное слово <input id="d2-secret" type="password" autocomplete="off" maxlength="20" class="ym-disable-keys" lang="ru"></label><button type="button" class="btn" id="d2-word-start">Закрыть слово и передать ход</button><p>Пока один вводит слово, второй отворачивается.</p></div>';
 else {const cls=s.phase==='go'?' dvoih-go':s.phase==='wait'?' dvoih-wait':'',disable=['ready','over'].includes(s.phase)?' disabled':'';board.innerHTML='<div class="dvoih-race-sides"><button type="button" class="dvoih-pad dvoih-p0'+cls+'" data-pad="0"'+disable+'>'+esc(player(0))+'<span>A</span>'+(s.phase==='go'?'ЖМИТЕ':'')+'</button><button type="button" class="dvoih-pad dvoih-p1'+cls+'" data-pad="1"'+disable+'>'+esc(player(1))+'<span>L</span>'+(s.phase==='go'?'ЖМИТЕ':'')+'</button></div><button type="button" class="btn" id="d2-race-start"'+(s.phase!=='ready'?' disabled':'')+'>Начать</button>';}
 if(attrs){const key=['edge','column','heap','letter','pad'].find(k=>attrs[k]!==undefined);if(key&&/^[0-9А-ЯЁ]+$/.test(attrs[key]))board.querySelector('[data-'+key+'="'+attrs[key]+'"]')?.focus({preventScroll:true});}
 $('nim-actions').hidden=s.key!=='nim';if(s.key==='nim'){const n=s.heaps[heap]??0;$('take-count').innerHTML=Array.from({length:n},(_,i)=>'<option value="'+(i+1)+'">'+(i+1)+'</option>').join('');$('take-count').disabled=!n||locked;$('take').disabled=!n||locked;}
 $('status').textContent=status(s);$('notice').textContent=notice;$('number').textContent=String(s.seed);$('score').textContent=player(0)+': '+g.scores[0]+' · '+player(1)+': '+g.scores[1]+' · Ничьи: '+g.scores[2];$('total').textContent=String(g.scores.reduce((a,b)=>a+b,0));$('undo').disabled=!g.history.length;$('undo').hidden=!CPU_GAMES.includes(s.key);$('restore').hidden=!backup;
}
function play(m,isHuman=true){try{if(isHuman)hit();r=apply(r,m,isHuman);heap=-1;notice='';save();draw();schedule();}catch(e){notice=e.message;$('notice').textContent=notice;}}
function schedule(){cancel();const g=current(r),s=g.state;if(document.hidden||s.winner!==null||!CPU_GAMES.includes(s.key)||g.opts.level==='human'||s.turn!==1)return;const k=job;timer=setTimeout(()=>{if(k!==job)return;const m=bot(current(r).state,g.opts.level);if(m!==null)play(m,false);},220);}
function startRace(){if(r.current!=='race'||current(r).state.phase!=='ready')return;hit();cancel();r=race(r,'start');notice='';save();draw();const k=job;timer=setTimeout(()=>{if(k!==job||document.hidden||r.current!=='race')return;r=race(r,'signal');save();draw();signalAt=now();},current(r).state.delay);}
function press(p){if(r.current!=='race'||!['wait','go'].includes(current(r).state.phase))return;hit();const ms=signalAt?now()-signalAt:0;cancel();r=race(r,'press',p,ms);save();draw();}
function newRound(repeat=false){const g=current(r),s=g.state;let id=seed();const val=$('seed').value.trim();if(!repeat&&val){id=Number(val);if(!/^\d{1,10}$/.test(val)||!seedOK(id)){notice='Введите номер от 1 до 4\u00a0294\u00a0967\u00a0295.';draw();return;}}if(s.winner===null&&(s.ply>0||s.key==='word'&&s.word||s.key==='race'&&s.phase!=='ready')&&!window.confirm('Начать другой раунд вместо текущего?'))return;cancel();r=round(r,id,{n:Number($('n').value),heaps:Number($('heaps').value),level:CPU_GAMES.includes(s.key)?$('level').value:'human'},repeat);heap=-1;notice='Новый раунд.';settings();save();draw();schedule();}
function startWord(){const el=$('secret');if(!el)return;try{r=apply(r,el.value);el.value='';notice='Передайте ход второму игроку.';hit();save();draw();}catch(e){notice=e.message;$('notice').textContent=notice;}}
board.addEventListener('click',e=>{if(e.target.closest('#d2-word-start')){startWord();return;}if(e.target.closest('#d2-race-start')){startRace();return;}const el=e.target.closest('[data-pad]');if(el){press(Number(el.dataset.pad));return;}if(!human())return;for(const [data,key] of [['edge','dots'],['column','four'],['letter','word']]){const el=e.target.closest('[data-'+data+']');if(el&&r.current===key){play(data==='letter'?el.dataset[data]:Number(el.dataset[data]));return;}}const h=e.target.closest('[data-heap]');if(h&&r.current==='nim'){heap=Number(h.dataset.heap);hit();draw();}});
board.addEventListener('pointerdown',e=>{const el=e.target.closest('[data-pad]');if(el){e.preventDefault();press(Number(el.dataset.pad));}});
board.addEventListener('keydown',e=>{if(e.target.id==='d2-secret'&&e.key==='Enter'){e.preventDefault();startWord();}});
$('take').addEventListener('click',()=>{if(r.current==='nim'&&human()&&heap>=0)play({i:heap,n:Number($('take-count').value)});});
$('game-select').addEventListener('change',()=>{hit();cancel();r=select(r,$('game-select').value);heap=-1;notice='';settings();save();draw();schedule();});
$('again').addEventListener('click',()=>{hit();newRound();});$('repeat').addEventListener('click',()=>{hit();newRound(true);});
$('undo').addEventListener('click',()=>{hit();cancel();r=undo(r);heap=-1;notice='Ход отменён.';save();draw();schedule();});
$('reset-score').addEventListener('click',()=>{if(window.confirm('Обнулить счёт выбранной игры?')){r=resetScore(r);save();draw();}});
for(const id of ['name1','name2'])$(id).addEventListener('change',()=>{r=names(r,$('name1').value,$('name2').value);$('name1').value=r.names[0];$('name2').value=r.names[1];save();draw();});
$('restore').addEventListener('click',()=>{const q=read(storage,BACKUP);if(!q.record)return;if(!window.confirm('Восстановить запасную версию игр?'))return;cancel();r=q.record;heap=-1;notice='Запасная версия восстановлена.';settings();save(true);draw();schedule();});
function fallback(on){full=on;box.classList.toggle('dvoih-full',on);document.body.classList.toggle('dvoih-lock',on);$('full').textContent=on?'Выйти из полного экрана':'Во весь экран';$('full').setAttribute('aria-pressed',String(on));}
$('full').addEventListener('click',async()=>{if(document.fullscreenElement){try{await document.exitFullscreen();}catch(e){fallback(false);}return;}if(full){fallback(false);return;}if(box.requestFullscreen)try{await box.requestFullscreen();return;}catch(e){}fallback(true);});
document.addEventListener('fullscreenchange',()=>{const on=document.fullscreenElement===box;$('full').textContent=on?'Выйти из полного экрана':'Во весь экран';$('full').setAttribute('aria-pressed',String(on));});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&full)fallback(false);if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName))return;if(r.current==='race'&&['KeyA','KeyL'].includes(e.code)){e.preventDefault();press(e.code==='KeyA'?0:1);}});
function pause(){cancel();if(r.current==='race')r=race(r,'pause');save();}
window.addEventListener('pagehide',pause);window.addEventListener('pageshow',()=>{draw();schedule();});document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else{draw();schedule();}});
function init(){const a=read(storage),b=read(storage,BACKUP);expected=a.raw;backup=!!b.record;r=a.record||b.record||create(seed());notice=a.record?'Продолжены сохранённые игры.':b.record?'Загружена запасная версия.':a.error;settings();draw();if(!a.error)save();schedule();}
init();gotovo('dvoih');
