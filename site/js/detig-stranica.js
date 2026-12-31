import {BY_ID,paths,SHAPE_NAMES,COLORS} from './engine/detig-slova.js';
import {gamesFor,GAME_BY_ID,newState,restore,activeTask,answer,reveal,resume,changeGame} from './engine/detig.js';
const KEY='kn-igry-dlya-detey-onlayn-v1';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const label=x=>x.kind==='image'?(x.shadow?'Тень':BY_ID[x.id].name)+(x.size===undefined?'':', '+['меньше','средняя','больше'][x.size]):x.kind==='shape'?COLORS[x.color][0]+', '+SHAPE_NAMES[x.shape]:String(x.value);
export function draw(x,mode='color'){
 if(x.kind==='word'||x.kind==='number')return '<span class="detig-value">'+esc(x.value)+'</span>';
 const zoom=x.size===undefined?1:[0.47,0.72,0.96][x.size],off=(100-100*zoom)/2;
 const f=paths(x,x.shadow?'shadow':mode).map(y=>'<path d="'+y.d+'" fill="'+y.fill+'" stroke="'+y.stroke+'" stroke-width="3.3" stroke-linejoin="round" stroke-linecap="round"/>').join('');
 return '<svg viewBox="-3 -3 106 106" role="img" aria-label="'+esc(label(x))+'" focusable="false"><g transform="translate('+off+' '+off+') scale('+zoom+')">'+f+'</g></svg>';
}
const picture=x=>'<div class="detig-picture">'+draw(x)+'</div>';
const choice=(x,i)=>'<button type="button" id="dg-option-'+i+'" class="detig-choice" data-answer="'+esc(x.key)+'" aria-label="'+esc(label(x))+'">'+draw(x)+'</button>';
const readState=()=>{try{return restore(JSON.parse(localStorage.getItem(KEY)));}catch{return null;}};
function writeState(s){try{localStorage.setItem(KEY,JSON.stringify(s));}catch{/* Игра работает без сохранения */}}
export function init(root){
 const $=id=>root.querySelector('#'+id);
 let state=readState()||newState(), busy=false, full=false;
 const age=$('dg-age'),game=$('dg-game'),prompt=$('dg-prompt'),board=$('dg-board'),feedback=$('dg-feedback'),learn=$('dg-learn'),seed=$('dg-seed');
 age.value=state.age;seed.value=state.seed;
 function options(){game.innerHTML=gamesFor(state.age).map(g=>'<option value="'+g.id+'">'+g.name+'</option>').join('');game.value=state.game;}
 function render(announce='',focus=false){
  const q=activeTask(state),g=GAME_BY_ID[state.game];
  feedback.textContent=announce; $('dg-level').textContent='Уровень '+state.level;
  $('dg-done').textContent=Array.from({length:5},(_,i)=>i<state.done?'●':'○').join(' ');
  $('dg-done').setAttribute('aria-label','Выполнено '+state.done+' из 5');
  learn.textContent=g.learn;
  $('dg-say').disabled=state.rest;
  if(state.rest){
   prompt.textContent='Отдохнём?';board.innerHTML='<div class="detig-rest"><svg viewBox="0 0 100 74" role="img" aria-label="Человек потягивается"><g fill="none" stroke="#215b68" stroke-width="6" stroke-linecap="round"><circle cx="50" cy="20" r="10" fill="#ffcf59" stroke="#20374c"/><path d="M50 32V53M49 36L21 10M51 36L79 10M50 53L36 69M50 53L64 69"/></g></svg><p>Встань, потянись и посмотри вдаль.</p><button type="button" id="dg-resume" class="btn primary">Продолжить</button></div>';
   if(focus)$('dg-resume').focus({preventScroll:true});
   return;
  }
  let h='';
  prompt.textContent=q.memory&&state.hidden?q.hiddenPrompt:q.prompt;
  if(q.target)h+='<div class="detig-target">'+picture(q.target)+'</div>';
  if(q.game==='odd')h+='<span class="detig-caption">Эта картинка подходит к группе.</span>';
  if(q.game==='count')h+='<div class="detig-items">'+q.items.map(picture).join('')+'</div>';
  if(q.game==='row')h+='<div class="detig-sequence">'+q.sequence.map(picture).join('')+'<span class="detig-question" aria-label="Пропуск">?</span></div>';
  if(q.game==='size')h+='<div class="detig-size-sample" aria-label="'+esc(q.requested)+'">'+[0,1,2].map(i=>'<span class="detig-size-marker'+(i===q.size?' detig-marked':'')+'"><i style="width:'+([18,30,44][i])+'px;height:'+([18,30,44][i])+'px"></i></span>').join('')+'</div>';
  if(q.memory){
   h+='<div class="detig-items">'+(state.hidden?q.remaining:q.items).map(picture).join('')+'</div>';
   if(!state.hidden){board.innerHTML=h+'<button type="button" id="dg-hide" class="btn primary">Готово</button>';if(focus)$('dg-hide').focus({preventScroll:true});return;}
  }
  h+='<div class="detig-choices" role="group" aria-label="Варианты ответа">'+q.choices.map(choice).join('')+'</div>';
  board.innerHTML=h;
  if(focus)$('dg-option-0').focus({preventScroll:true});
 }
 function saveRender(text='',focus=false){writeState(state);render(text,focus);}
 function cancelVoice(){if('speechSynthesis' in window)try{window.speechSynthesis.cancel();}catch{}}
 function speak(){
  if(state.rest)return;
  const q=activeTask(state),said=q.memory&&state.hidden?q.hiddenPrompt:q.prompt;
  if(!('speechSynthesis' in window)||typeof SpeechSynthesisUtterance==='undefined'){feedback.textContent='Голос недоступен. Попроси взрослого прочитать.';return;}
  const synth=window.speechSynthesis,voice=synth.getVoices().find(v=>/^ru(?:-|_)/i.test(v.lang)&&v.localService);
  if(!voice){feedback.textContent='Русский голос недоступен. Попроси взрослого прочитать.';return;}
  synth.cancel();const u=new SpeechSynthesisUtterance(said);u.lang='ru-RU';u.voice=voice;u.rate=0.84;
  u.onerror=()=>{feedback.textContent='Не получилось озвучить. Попроси взрослого прочитать.';};
  synth.speak(u);
 }
 function setGame(){
  if(busy)return;cancelVoice();state=changeGame(state,game.value,Number(age.value));options();saveRender();
 }
 age.addEventListener('change',()=>{if(busy){age.value=state.age;return;}cancelVoice();state=changeGame(state,state.game,Number(age.value));options();saveRender();});
 game.addEventListener('change',setGame);
 $('dg-say').addEventListener('click',speak);
 // Номер и уровень позволяют повторить последовательность заданий.
 $('dg-repeat').addEventListener('click',()=>{
  if(busy)return;const raw=seed.value.trim();
  if(!/^\d{1,10}$/.test(raw)||Number(raw)>4294967295){feedback.textContent='Введите номер от 0 до 4 294 967 295.';return;}
  cancelVoice();state=newState(state.age,state.game,Number(raw),Number($('dg-start-level').value));saveRender();
 });
 $('dg-new').addEventListener('click',()=>{
  if(busy)return;cancelVoice();const n=new Uint32Array(1);
  if(window.crypto&&window.crypto.getRandomValues)window.crypto.getRandomValues(n);else n[0]=(Date.now()>>>0);
  state=newState(state.age,state.game,n[0],state.level);seed.value=state.seed;$('dg-start-level').value=state.level;saveRender();
 });
 $('dg-full').addEventListener('click',async()=>{
  if(full){
   if(document.fullscreenElement===root){try{await document.exitFullscreen();}catch{}}
   root.classList.remove('detig-full');full=false;$('dg-full').textContent='Во весь экран';return;
  }
  try{if(root.requestFullscreen)await root.requestFullscreen();else root.classList.add('detig-full');}catch{root.classList.add('detig-full');}
  full=true;$('dg-full').textContent='Выйти из экрана';
 });
 document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&!root.classList.contains('detig-full')){full=false;$('dg-full').textContent='Во весь экран';}});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&root.classList.contains('detig-full')){root.classList.remove('detig-full');full=false;$('dg-full').textContent='Во весь экран';}});
 board.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||busy)return;
  if(b.id==='dg-hide'){state=reveal(state);saveRender('',true);return;}
  if(b.id==='dg-resume'){state=resume(state);saveRender('',true);return;}
  if(!b.dataset.answer)return;
  root.dataset.started='1';cancelVoice();
  const response=answer(state,b.dataset.answer);if(!response.accepted)return;
  const prev=state;state=response.state;writeState(state);
  if(response.correct){
   saveRender('Получилось!',e.detail===0);return;
  }
  feedback.textContent='Попробуй ещё.';
  b.classList.add('detig-shake');
  if(prev.step!==state.step){
   busy=true;setTimeout(()=>{busy=false;options();saveRender('Попробуем другое.',e.detail===0);},340);
  }else setTimeout(()=>b.classList.remove('detig-shake'),340);
 });
 board.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
  const options=[...board.querySelectorAll('[data-answer]')],i=options.indexOf(document.activeElement);
  if(i<0)return;e.preventDefault();const dir=['ArrowRight','ArrowDown'].includes(e.key)?1:-1;options[(i+dir+options.length)%options.length].focus();
 });
 options();$('dg-start-level').value=state.level;render();root.dataset.gotovo='1';
}
if(typeof document!=='undefined'){const root=document.getElementById('detig');if(root)init(root);}
