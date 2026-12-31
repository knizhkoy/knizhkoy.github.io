import {goal,shuffle,parity,solve,move,neighbors,won,training,newGame,play,undo,restore,validBoard} from './engine/pyat.js';
import {schitaem,gotovo} from './engine/zadachka.js';
const $=id=>document.getElementById(id),app=$('pt-app'),key='kn-pyatnashki-v1',dims=['3x3','4x4','5x5','6x6','4x3'],orders=[['normal','По строкам'],['snake','Змейкой'],['spiral','Спиралью']],letters=[...'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ','АА','АБ'];
const option=(v,t)=>`<option value="${v}">${t}</option>`,sizeOpts=dims.map(d=>option(d,d.replace('x',' × '))).join(''),orderOpts=orders.map(x=>option(...x)).join('');
const button=(id,t,primary=false)=>`<button type="button" class="btn${primary?' primary':''}" id="pt-${id}">${t}</button>`;
const countWord=n=>n%100>=11&&n%100<=14?'ходов':n%10===1?'ход':n%10>=2&&n%10<=4?'хода':'ходов',fmtN=n=>Number(n).toLocaleString('ru-RU').replace(/\u202f/g,'\u00a0');
const timeStr=ms=>{const t=Math.floor(ms/1000),h=Math.floor(t/3600),m=Math.floor(t/60)%60,s=t%60;return (h?String(h)+':':'')+String(m).padStart(2,'0')+':'+String(s).padStart(2,'0');};
const ds=v=>v.split('x').map(Number),val=id=>$('pt-'+id).value;
app.innerHTML=`
<section id="pt-game" class="sostav pyat-game" aria-label="Пятнашки">
 <div class="pyat-metrics"><b id="pt-moves">0 ходов</b><b id="pt-time" role="timer">00:00</b></div>
 <div id="pt-board" class="pyat-board" role="group" tabindex="0" aria-label="Игровое поле. Стрелки двигают пустую клетку."></div>
 <p id="pt-status" role="status" class="pyat-status"></p>
 <div class="pyat-actions">${button('new','Новая партия',true)}${button('undo','Отменить ход')}${button('restart','Начать заново')}${button('fullscreen','На весь экран')}</div>
 <details id="pt-config"><summary>Размер, вид и номер партии</summary>
 <div class="pyat-two"><label for="pt-size">Размер<select id="pt-size">${sizeOpts}</select></label><label for="pt-order">Порядок<select id="pt-order">${orderOpts}</select></label><label for="pt-skin">Вид фишек<select id="pt-skin">${option('number','Цифры')}${option('letter','Буквы')}${option('image','Своя картинка')}</select></label><label for="pt-seed">Номер партии<input type="text" inputmode="numeric" id="pt-seed" maxlength="10" autocomplete="off"></label></div>
 <p>${button('by-seed','Играть по номеру')}</p>
 <div id="pt-upload" hidden><label for="pt-file">Выберите картинку с устройства<input id="pt-file" type="file" accept="image/png,image/jpeg,image/webp,image/gif"></label><p class="hint">Картинка остаётся на устройстве. Для восстановления сохраняется её уменьшенная копия.</p><p>${button('remove-image','Убрать картинку')}</p></div>
 <p id="pt-config-note" role="status"></p></details>
 <details><summary>Цель и рекорды</summary><div id="pt-goal" class="pyat-board pyat-preview" aria-label="Цель"></div><p id="pt-record"></p></details>
 <p class="hint">Нажмите на фишку в ряду с пустой клеткой или смахните её к пустой клетке. Стрелки двигают пустую клетку. Каждый сдвиг фишки – один ход.</p>
</section>
<nav class="pyat-jump">Сразу к нужному: <a href="#pt-solution">решение</a> · <a href="#pt-custom">свой расклад</a> · <a href="#pt-training">последний ряд</a> · <a href="#pravila">правила</a> · <a href="#listy">листы</a>.</nav>
<section id="pt-solution" class="sostav pyat-helper"><h2>Покажи решение</h2><p>Для поля 3 × 3 найдём кратчайший путь. Для остальных покажем, как собрать поле по слоям.</p><p>${button('solve','Показать решение',true)}</p><div id="pt-player"></div></section>
<section id="pt-custom" class="sostav pyat-helper"><h2>Введи свой расклад</h2><div class="pyat-two"><label for="pt-custom-size">Размер<select id="pt-custom-size">${sizeOpts}</select></label><label for="pt-custom-order">Порядок<select id="pt-custom-order">${orderOpts}</select></label></div><p>Введите фишки слева направо по строкам. Вместо пустой клетки поставьте 0 или оставьте её пустой.</p><div id="pt-editor" class="pyat-editor"></div><div class="pyat-actions">${button('custom-check','Проверить',true)}${button('custom-solve','Показать решение')}${button('custom-play','Играть')}</div><p id="pt-custom-answer" role="status"></p><div id="pt-custom-player"></div></section>
<section id="pt-training" class="sostav pyat-helper"><h2>Тренажёр последнего ряда</h2><p>Два верхних ряда уже собраны. Сдвигайте фишки только в двух нижних рядах.</p><label>Расклад<select id="pt-drill">${Array.from({length:10},(_,i)=>option(String(i),'Расклад '+(i+1))).join('')}</select></label><div id="pt-train-board" class="pyat-board" tabindex="0" role="group" aria-label="Поле тренажёра"></div><p id="pt-train-state" role="status"></p><div class="pyat-actions">${button('train-reset','Сначала')}${button('hint','Подсказка')}</div></section>`;
let state=newGame(4,4,20270101),skin='number',picture='',records={},storageOK=true,startClock=null,tickId=null;
try{
 const saved=JSON.parse(localStorage.getItem(key)||'null'),s=restore(saved?.state);
 if(s){state=s;skin=['number','letter','image'].includes(saved.skin)?saved.skin:'number';picture=typeof saved.picture==='string'&&saved.picture.length<600000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(saved.picture)?saved.picture:'';if(skin==='image'&&!picture)skin='number';
 if(saved.records&&typeof saved.records==='object')for(const k of Object.keys(saved.records)){const r=saved.records[k];if(/^(3x3|4x3|4x4|5x5|6x6)-(normal|snake|spiral)$/.test(k)&&Number.isFinite(r?.time)&&r.time>=0&&Number.isInteger(r?.moves)&&r.moves>0)records[k]={time:r.time,moves:r.moves};}
 }
}catch(e){storageOK=false;}
const now=()=>performance.now(),target=()=>goal(state.w,state.h,state.order),isWon=()=>won(state.board,target()),recKey=()=>state.w+'x'+state.h+'-'+state.order;
function elapsed(){return state.elapsed+(startClock===null?0:Math.max(0,now()-startClock));}
function pause(){if(startClock!==null){state={...state,elapsed:elapsed()};startClock=null;}if(tickId){clearInterval(tickId);tickId=null;}}
function resume(){if(!isWon()&&(state.moves||state.elapsed)&&startClock===null&&document.visibilityState==='visible'){startClock=now();tickId=setInterval(()=>{$('pt-time').textContent=timeStr(elapsed());},250);}}
function persist(){try{localStorage.setItem(key,JSON.stringify({state:{...state,elapsed:elapsed()},skin,picture,records}));storageOK=true;}catch(e){storageOK=false;}}
function settings(){ $('pt-size').value=state.w+'x'+state.h;$('pt-order').value=state.order;$('pt-skin').value=skin;$('pt-seed').value=String(state.seed);$('pt-upload').hidden=skin!=='image';}
function board(el,a,w,h,t,mode='number',interactive=false,highlight=-1,locked=0){
 el.style.setProperty('--pyat-cols',w);el.style.setProperty('--pyat-rows',h);el.replaceChildren();
 const z=a.indexOf(0);
 for(let i=0;i<a.length;i++){
  const v=a[i],active=interactive&&v!==0&&i>=locked&&(i%w===z%w||Math.floor(i/w)===Math.floor(z/w));
  const b=document.createElement(interactive?'button':'div');if(interactive){b.type='button';b.tabIndex=-1;b.dataset.index=String(i);}
  b.className='pyat-tile'+(v===0?' pyat-blank':'')+(active?' pyat-movable':'')+(i===highlight?' pyat-highlight':'')+(i<locked?' pyat-fixed':'');
  const lab=v===0?'Пустая клетка':mode==='letter'?(letters[v-1]||String(v)):'Фишка '+v;
  b.setAttribute('aria-label',lab+', строка '+(Math.floor(i/w)+1)+', столбец '+(i%w+1));
  if(v!==0){
   if(mode==='image'&&picture){const p=t.indexOf(v),x=p%w,y=Math.floor(p/w);b.style.backgroundImage='url("'+picture+'")';const side=Math.max(w,h);b.style.backgroundSize=(side*100)+'% '+(side*100)+'%';b.style.backgroundPosition=((x+(side-w)/2)/(side-1)*100)+'% '+((y+(side-h)/2)/(side-1)*100)+'%';b.classList.add('pyat-photo');}
   else b.textContent=mode==='letter'?letters[v-1]||String(v):String(v);
  }
  el.append(b);
 }
}
function render(){
 board($('pt-board'),state.board,state.w,state.h,target(),skin,true);board($('pt-goal'),target(),state.w,state.h,target(),skin,false);
 $('pt-moves').textContent=fmtN(state.moves)+' '+countWord(state.moves);$('pt-time').textContent=timeStr(elapsed());
 $('pt-status').textContent=isWon()?'Собрано!':state.custom?'Свой расклад':'Партия № '+fmtN(state.seed);
 if(!storageOK)$('pt-status').textContent+='; сохранение недоступно.';
 const r=records[recKey()];$('pt-record').textContent=r?'Лучший результат: '+fmtN(r.moves)+' '+countWord(r.moves)+'; лучшее время '+timeStr(r.time)+'.':'Рекордов пока нет.';
 $('pt-undo').disabled=!state.history.length;
}
function finish(){if(!isWon())return;pause();if(!state.custom&&!state.assisted&&state.moves>0){const k=recKey(),r=records[k];records[k]={moves:r?Math.min(r.moves,state.moves):state.moves,time:r?Math.min(r.time,state.elapsed):state.elapsed};}}
function act(index){
 if(state.history.length>=50000){$('pt-status').textContent='Достигнут предел сохранения ходов. Начните новую партию.';return;}
 const s=play(state,index);if(s===state)return;state=s;schitaem('pyat');resume();finish();persist();render();
}
function changeGame(s){pause();state=s;startClock=null;settings();persist();render();$('pt-player').replaceChildren();}
function randomSeed(){try{return crypto.getRandomValues(new Uint32Array(1))[0];}catch(e){return Date.now()>>>0;}}
$('pt-new').addEventListener('click',()=>{schitaem('pyat');changeGame(newGame(state.w,state.h,randomSeed(),state.order));});
$('pt-undo').addEventListener('click',()=>{const s=undo(state);if(s!==state){state=s;resume();persist();render();}});
$('pt-restart').addEventListener('click',()=>changeGame(newGame(state.w,state.h,state.seed,state.order,state.custom?state.start:null)));
$('pt-size').addEventListener('change',()=>{const [w,h]=ds(val('size'));changeGame(newGame(w,h,state.seed,val('order')));});
$('pt-order').addEventListener('change',()=>changeGame(newGame(state.w,state.h,state.seed,val('order'))));
$('pt-skin').addEventListener('change',()=>{skin=val('skin');$('pt-config-note').textContent=skin==='image'&&!picture?'Выберите картинку.':'';$('pt-upload').hidden=skin!=='image';persist();render();});
$('pt-by-seed').addEventListener('click',()=>{const t=val('seed').trim();if(!/^\d{1,10}$/.test(t)||Number(t)>4294967295){$('pt-config-note').textContent='Введите номер от 0 до 4 294 967 295.';return;}const [w,h]=ds(val('size'));$('pt-config-note').textContent='';changeGame(newGame(w,h,Number(t),val('order')));});
$('pt-remove-image').addEventListener('click',()=>{picture='';skin='number';$('pt-file').value='';settings();persist();render();});
$('pt-file').addEventListener('change',()=>{
 const f=$('pt-file').files?.[0],note=$('pt-config-note');if(!f)return;
 if(!['image/png','image/jpeg','image/webp','image/gif'].includes(f.type)||f.size>20000000){note.textContent='Выберите изображение PNG, JPEG, WebP или GIF до 20 МБ.';return;}
 const u=URL.createObjectURL(f),img=new Image();
 img.onload=()=>{try{if(!img.naturalWidth||!img.naturalHeight)throw Error();const c=document.createElement('canvas');c.width=480;c.height=480;const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,480,480);const s=Math.min(img.naturalWidth,img.naturalHeight);ctx.drawImage(img,(img.naturalWidth-s)/2,(img.naturalHeight-s)/2,s,s,0,0,480,480);picture=c.toDataURL('image/jpeg',.82);skin='image';persist();render();note.textContent=storageOK?'Картинка готова.':'Картинка готова, но не сохранится после закрытия вкладки.';}catch(e){note.textContent='Не удалось открыть картинку.';}finally{URL.revokeObjectURL(u);}};
 img.onerror=()=>{URL.revokeObjectURL(u);note.textContent='Не удалось открыть картинку.';};img.src=u;
});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){pause();persist();}else resume();});
window.addEventListener('pagehide',()=>{pause();persist();});window.addEventListener('pageshow',()=>resume());
function bindField(el,get,onMove){
 let touch=null;
 el.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-index]');if(!b||e.button!==0)return;touch={i:Number(b.dataset.index),x:e.clientX,y:e.clientY,id:e.pointerId};try{el.setPointerCapture(e.pointerId);}catch(err){}});
 el.addEventListener('pointerup',e=>{
  if(!touch||touch.id!==e.pointerId)return;const t=touch;touch=null;
  const dx=e.clientX-t.x,dy=e.clientY-t.y,{a,w,h}=get(),z=a.indexOf(0);let i=t.i;
  if(Math.max(Math.abs(dx),Math.abs(dy))>14){const delta=Math.abs(dx)>=Math.abs(dy)?Math.sign(dx):Math.sign(dy)*w;if(i===z){const j=z+delta;if(!neighbors(z,w,h).includes(j))return;i=j;}else{const aligned=Math.abs(delta)===1?Math.floor(i/w)===Math.floor(z/w):i%w===z%w;if(!aligned||Math.sign(z-i)!==Math.sign(delta))return;}}
  onMove(i);el.focus({preventScroll:true});
 });
 el.addEventListener('pointercancel',()=>{touch=null;});el.addEventListener('click',e=>{if(e.detail===0){const b=e.target.closest('[data-index]');if(b)onMove(Number(b.dataset.index));}});
 el.addEventListener('keydown',e=>{const {a,w,h}=get(),z=a.indexOf(0),off={ArrowLeft:-1,ArrowRight:1,ArrowUp:-w,ArrowDown:w}[e.key];if(off!==undefined){e.preventDefault();const j=z+off;if(neighbors(z,w,h).includes(j))onMove(j);}});
}
bindField($('pt-board'),()=>({a:state.board,w:state.w,h:state.h}),act);
const game=$('pt-game'),full=$('pt-fullscreen');let realFull=false;
function setFull(on){game.classList.toggle('pyat-full',on);full.textContent=on?'Выйти из полного экрана':'На весь экран';full.setAttribute('aria-pressed',String(on));}
setFull(false);
full.addEventListener('click',async()=>{if(game.classList.contains('pyat-full')){if(document.fullscreenElement&&document.exitFullscreen)try{await document.exitFullscreen();}catch(e){}realFull=false;setFull(false);return;}setFull(true);if(game.requestFullscreen)try{await game.requestFullscreen();realFull=true;}catch(e){}});
document.addEventListener('fullscreenchange',()=>{if(realFull&&!document.fullscreenElement){realFull=false;setFull(false);}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&game.classList.contains('pyat-full')){if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen().catch(()=>{});realFull=false;setFull(false);}});
function player(container,a,w,h,t){
 container.replaceChildren();let r;try{r=solve(a,w,h,t);}catch(e){container.textContent=e.message;return;}
 const states=[a.slice()];for(const i of r.moves)states.push(move(states.at(-1),w,h,i).board);
 let k=0;
 container.innerHTML='<p class="pyat-player-count"></p><div class="pyat-board pyat-preview" aria-label="Решение"></div><p class="pyat-player-note" role="status"></p><div class="pyat-actions"><button class="btn" type="button" data-step="first">В начало</button><button class="btn" type="button" data-step="prev">Назад</button><button class="btn primary" type="button" data-step="next">Вперёд</button><button class="btn" type="button" data-step="last">В конец</button></div><label>Шаг <input class="pyat-range" type="range" min="0" max="'+r.moves.length+'" value="0"></label>';
 const q=s=>container.querySelector(s),slider=q('input'),controls=Array.from(container.querySelectorAll('[data-step]'));
 function draw(){
  const b=states[k],next=r.moves[k],stage=r.stages.find(s=>k>=s.start&&k<s.end);
  q('.pyat-player-count').textContent=(w===3&&h===3?'Кратчайшее решение':'Решение по слоям')+': '+fmtN(r.moves.length)+' '+countWord(r.moves.length)+'. Шаг '+k+' из '+r.moves.length+'.';
  board(q('.pyat-board'),b,w,h,t,'number',false,next??-1);
  q('.pyat-player-note').textContent=k===r.moves.length?'Собрано!':(stage?.title||'Следующий ход.')+' Сдвиньте фишку '+b[next]+'.';
  slider.value=String(k);controls[0].disabled=controls[1].disabled=k===0;controls[2].disabled=controls[3].disabled=k===r.moves.length;
 }
 for(const b of controls)b.addEventListener('click',()=>{const m=b.dataset.step;k=m==='first'?0:m==='last'?r.moves.length:Math.min(r.moves.length,Math.max(0,k+(m==='next'?1:-1)));draw();});
 slider.addEventListener('input',()=>{k=Number(slider.value);draw();});draw();
}
$('pt-solve').addEventListener('click',()=>{state={...state,assisted:true};persist();schitaem('pyat');player($('pt-player'),state.board,state.w,state.h,target());});
$('pt-custom-size').value='4x4';$('pt-custom-order').value='normal';
function editor(){
 const [w,h]=ds(val('custom-size')),order=val('custom-order'),a=shuffle(w,h,20270102,order),el=$('pt-editor');
 el.style.setProperty('--pyat-cols',w);el.innerHTML=a.map((v,i)=>`<label><span class="pyat-visually-hidden">Строка ${Math.floor(i/w)+1}, столбец ${i%w+1}</span><input type="text" inputmode="numeric" maxlength="2" value="${v||''}" autocomplete="off"></label>`).join('');
 $('pt-custom-answer').textContent='';$('pt-custom-player').replaceChildren();
}
function custom(){
 const [w,h]=ds(val('custom-size')),order=val('custom-order'),a=Array.from($('pt-editor').querySelectorAll('input'),x=>{const z=x.value.trim();return z===''?0:/^\d{1,2}$/.test(z)?Number(z):NaN;});const t=goal(w,h,order);
 if(!validBoard(a,w,h))throw Error('Каждое число от 1 до '+(w*h-1)+' должно встретиться один раз. Одну клетку оставьте пустой.');
 return {a,w,h,t,order,p:parity(a,w,h,t)};
}
function checkCustom(which){
 const out=$('pt-custom-answer');try{
  const {a,w,h,t,order,p}=custom(),str=w%2?'Инверсий: '+p.inversions+'. Нужно чётное число.':'Инверсий: '+p.inversions+'; пустая клетка в строке '+p.row+' снизу, в цели – '+p.goalRow+'. Разность '+(p.inversions+p.row-p.goalRow)+' должна быть чётной.';
  out.textContent=(p.solvable?'Решается. ':'Не решается. ')+str;
  if(p.solvable&&which==='solve')player($('pt-custom-player'),a,w,h,t);
  else if(p.solvable&&which==='play'){changeGame(newGame(w,h,state.seed,order,a));$('pt-game').scrollIntoView({block:'start'});}
  else $('pt-custom-player').replaceChildren();
 }catch(e){out.textContent=e.message;$('pt-custom-player').replaceChildren();}
 schitaem('pyat');
}
for(const [x,f] of [['custom-size',editor],['custom-order',editor]])$('pt-'+x).addEventListener('change',f);
for(const x of ['check','solve','play'])$('pt-custom-'+x).addEventListener('click',()=>checkCustom(x));
$('pt-editor').addEventListener('input',()=>{$('pt-custom-answer').textContent='';$('pt-custom-player').replaceChildren();});
editor();
const drills=training(),drillTarget=goal(4,4);let drill=drills[0].slice(),drillMoves=0,drillHint=-1;
function renderDrill(){board($('pt-train-board'),drill,4,4,drillTarget,'number',true,drillHint,8);$('pt-train-state').textContent=won(drill,drillTarget)?'Собрано! '+fmtN(drillMoves)+' '+countWord(drillMoves):fmtN(drillMoves)+' '+countWord(drillMoves)+(drillHint>=0?'. Сдвиньте фишку '+drill[drillHint]+'.':'');}
function resetDrill(){drill=drills[Number(val('drill'))].slice();drillMoves=0;drillHint=-1;renderDrill();}
function drillAct(i){if(won(drill,drillTarget))return;const r=move(drill,4,4,i);if(!r.steps.length||r.steps.some(x=>x<8))return;drill=r.board;drillMoves+=r.steps.length;drillHint=-1;schitaem('pyat');renderDrill();}
bindField($('pt-train-board'),()=>({a:drill,w:4,h:4}),drillAct);
$('pt-drill').addEventListener('change',resetDrill);$('pt-train-reset').addEventListener('click',resetDrill);
$('pt-hint').addEventListener('click',()=>{const r=solve(drill,4,4,drillTarget);drillHint=r.moves[0]??-1;renderDrill();});
renderDrill();settings();render();resume();gotovo('pyat');
