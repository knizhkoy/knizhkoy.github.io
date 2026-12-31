import {LAYOUTS,deal,validState,isFree,legalPairs,legal,matches,typeGroup,takePair,hint,reshuffle} from './engine/madzh.js';
import {classicIcon,classicName,simpleIcon,SIMPLE_NAMES,iconSvg} from './engine/madzh-risunki.js';
const $=id=>document.getElementById(id);
const root=$('madzh'),scroll=$('ma-scroll'),board=$('ma-board'),KEY='kn-madzhong-v1';
let state,undo=[],selected=null,highlights=[],elapsed=0,zoom=1,skin='classic',shade=true,focusId=null,full=false,lastClock=Date.now();
let storageOk=true;
function seedNow(){try{const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0];}catch{return Date.now()>>>0;}}
function load(){
 try{
 const r=JSON.parse(localStorage.getItem(KEY)||'null');
 if(r&&validState(r.state)){
  state=r.state;undo=Array.isArray(r.undo)?r.undo.filter(x=>validState(x)&&x.key===r.state.key&&x.seed===r.state.seed).slice(-150):[];
  elapsed=Number.isFinite(r.elapsed)&&r.elapsed>=0?r.elapsed:0;
  skin=r.skin==='simple'?'simple':'classic';shade=r.shade!==false;
  zoom=Number.isFinite(r.zoom)?Math.max(1,Math.min(3,r.zoom)):1;
  return;
 }
 }catch{storageOk=false;}
 state=deal('mini',seedNow());
}
function save(){
 try{localStorage.setItem(KEY,JSON.stringify({state,undo,elapsed,skin,shade,zoom}));storageOk=true;}
 catch{storageOk=false;}
 $('ma-storage').textContent=storageOk?'Партия сохраняется на устройстве.':'Хранилище недоступно. Партия не сохранится после закрытия.';
}
function timeText(s){const a=Math.floor(s);return String(Math.floor(a/60)).padStart(2,'0')+':'+String(a%60).padStart(2,'0');}
function tick(){
 const now=Date.now();if(!document.hidden&&state.mask.some(Boolean))elapsed+=Math.min(2,Math.max(0,(now-lastClock)/1000));lastClock=now;$('ma-time').textContent=timeText(elapsed);
}
function message(text){$('ma-message').textContent=text;}
const L=()=>LAYOUTS[state.key];
const note=t=>skin==='simple'?SIMPLE_NAMES[typeGroup(t)]:classicName(t);
const picture=t=>iconSvg(skin==='simple'?simpleIcon(typeGroup(t)):classicIcon(t));
function size(){
 const l=L(),maxZ=Math.max(...l.positions.map(p=>p.z)),available=Math.max(200,scroll.clientWidth-14);
 // Размер на 320–390 px не ниже 26. Большое поле двигается внутри рамки.
 const base=Math.min(66,Math.max(l.key==='mini'?36:26,Math.floor((available-maxZ*3)/(l.width/2))));
 const w=Math.round(base*zoom),h=Math.round(w*1.23),shift=Math.max(2,Math.round(w*.075));
 const W=l.width*w/2+maxZ*shift+8,H=l.height*h/2+maxZ*shift+8;
 board.style.width=W+'px';board.style.height=H+'px';board.style.marginInline=W<=available?'auto':'0';
 scroll.style.height=Math.min(H+12,full?Math.max(160,window.innerHeight-200):Math.max(240,Math.min(510,window.innerHeight-210)))+'px';
 const tiles=board.querySelectorAll('.madzh-tile');
 tiles.forEach(el=>{const p=l.positions[Number(el.dataset.id)];el.style.width=w+'px';el.style.height=h+'px';el.style.left=(4+p.x*w/2+p.z*shift)+'px';el.style.top=(4+p.y*h/2+(maxZ-p.z)*shift)+'px';el.style.zIndex=String(1+p.z*300+p.y*12+p.x);});
 $('ma-zoom-in').disabled=zoom>=3;$('ma-zoom-out').disabled=zoom<=1;
}
function render({restoreFocus=false}={}){
 const l=L(),free=new Set(l.positions.filter(p=>isFree(l,state.mask,p.id)).map(p=>p.id));
 if(focusId===null||!state.mask[focusId])focusId=free.values().next().value??l.positions.find(p=>state.mask[p.id])?.id??null;
 board.replaceChildren();
 const fragment=document.createDocumentFragment();
 for(const p of l.positions){
  const id=p.id;if(!state.mask[id])continue;
  const button=document.createElement('button');button.type='button';button.className='madzh-tile';button.dataset.id=id;
  const opened=free.has(id);if(!opened&&shade)button.classList.add('madzh-closed');
  if(selected===id)button.classList.add('madzh-selected');if(highlights.includes(id))button.classList.add('madzh-hint');
  button.setAttribute('aria-label',note(state.tiles[id])+', слой '+(p.z+1)+(opened?', свободна':', закрыта'));
  button.setAttribute('aria-pressed',String(selected===id));button.setAttribute('aria-disabled',String(!opened));button.tabIndex=id===focusId?0:-1;
  button.innerHTML=picture(state.tiles[id]);fragment.append(button);
 }
 board.append(fragment);size();
 const count=state.mask.filter(Boolean).length, last=count%10, dozen=count%100;
 $('ma-count').textContent=count+' '+(dozen>=11&&dozen<=14?'костей':last===1?'кость':last>=2&&last<=4?'кости':'костей');
 const pairs=legalPairs(l,state.tiles,state.mask).length;
 $('ma-pairs').textContent='Доступно пар: '+pairs;
 $('ma-number').textContent='№ '+state.seed;$('ma-seed').value=String(state.seed);
 $('ma-time').textContent=timeText(elapsed);$('ma-undo').disabled=!undo.length;
 $('ma-hint').disabled=pairs===0;$('ma-shuffle').disabled=!state.mask.some(Boolean);
 if(restoreFocus&&focusId!==null)board.querySelector('[data-id="'+focusId+'"]')?.focus({preventScroll:true});
}
function remember(){undo.push(state);if(undo.length>150)undo.shift();}
function status(){if(!state.mask.some(Boolean))message('Готово! Все пары сняты. Время: '+timeText(elapsed)+'.');else if(!legalPairs(L(),state.tiles,state.mask).length)message('Доступных пар нет. Перемешайте или отмените ход.');}
function activate(id,keyboard=false){
 focusId=id;
 if(!state.mask[id])return;
 if(!isFree(L(),state.mask,id)){message('Эта кость закрыта. Нужно освободить верх и один бок.');render({restoreFocus:keyboard});return;}
 highlights=[];
 if(selected===id){selected=null;message('Выбор снят.');render({restoreFocus:keyboard});return;}
 if(selected!==null&&legal(L(),state.tiles,state.mask,selected,id)){
  remember();state=takePair(state,selected,id);selected=null;message('Пара снята.');render({restoreFocus:keyboard});status();save();return;
 }
 const old=selected;selected=id;render({restoreFocus:keyboard});
 message(old!==null&&!matches(state.tiles[old],state.tiles[id])?'Рисунки не образуют пару. Выбрана другая кость.':'Выберите подходящую свободную кость.');
}
function newGame(key,seed){
 try{state=deal(key,seed);undo=[];selected=null;highlights=[];elapsed=0;zoom=1;focusId=null;lastClock=Date.now();$('ma-layout').value=key;scroll.scrollTop=scroll.scrollLeft=0;message('Новая партия. Найдите свободную пару.');render();save();}
 catch(e){message(e.message);}
}
$('ma-layout').addEventListener('change',()=>newGame($('ma-layout').value,seedNow()));
$('ma-new').addEventListener('click',()=>newGame(state.key,seedNow()));
$('ma-play-seed').addEventListener('click',()=>{
 const s=$('ma-seed').value.trim(),n=Number(s);if(!/^\d{1,10}$/.test(s)||!Number.isInteger(n)||n>4294967295){message('Номер должен быть целым числом от 0 до 4 294 967 295.');return;}newGame(state.key,n);
});
$('ma-skin').addEventListener('change',()=>{skin=$('ma-skin').value;render();save();});
$('ma-shade').addEventListener('change',()=>{shade=$('ma-shade').checked;render();save();});
$('ma-hint').addEventListener('click',()=>{highlights=hint(state)??[];selected=null;render();if(highlights.length){message('Подсказка: две кости подсвечены.');board.querySelector('[data-id="'+highlights[0]+'"]')?.scrollIntoView({block:'nearest',inline:'nearest'});}else status();});
$('ma-undo').addEventListener('click',()=>{if(!undo.length)return;state=undo.pop();selected=null;highlights=[];focusId=null;message('Последнее действие отменено.');render();save();});
$('ma-shuffle').addEventListener('click',()=>{
 const s=reshuffle(state,seedNow());if(!s){message('На оставшихся местах не найдено решение. Отмените один или несколько ходов.');return;}
 remember();state=s;selected=null;highlights=[];message('Кости перемешаны. Есть решение.');render();save();
});
$('ma-zoom-in').addEventListener('click',()=>{zoom=Math.min(3,Math.round((zoom+.25)*100)/100);size();save();});
$('ma-zoom-out').addEventListener('click',()=>{zoom=Math.max(1,Math.round((zoom-.25)*100)/100);size();save();});
function setFull(on){
 full=on;root.classList.toggle('madzh-full',on);document.body.classList.toggle('madzh-body-lock',on);
 $('ma-full').textContent=on?'Выйти из полного экрана':'Во весь экран';$('ma-full').setAttribute('aria-pressed',String(on));size();
 if(!on)$('ma-full').focus({preventScroll:true});
}
$('ma-full').addEventListener('click',()=>setFull(!full));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&full){e.preventDefault();setFull(false);}});
let drag=null,suppress=false;
scroll.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0)drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:scroll.scrollLeft,top:scroll.scrollTop,moved:false};});
scroll.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(!drag.moved&&Math.hypot(dx,dy)>6){drag.moved=true;scroll.setPointerCapture(e.pointerId);}
 if(drag.moved){scroll.scrollLeft=drag.left-dx;scroll.scrollTop=drag.top-dy;e.preventDefault();}
});
const endDrag=e=>{if(drag?.id===e.pointerId){suppress=drag.moved;drag=null;if(suppress)setTimeout(()=>{suppress=false;},100);}};
scroll.addEventListener('pointerup',endDrag);scroll.addEventListener('pointercancel',endDrag);scroll.addEventListener('pointerleave',e=>{if(drag&&!drag.moved)drag=null;});
board.addEventListener('click',e=>{if(suppress)return;const b=e.target.closest('.madzh-tile');if(b)activate(Number(b.dataset.id),e.detail===0);});
board.addEventListener('focusin',e=>{const b=e.target.closest('.madzh-tile');if(b){focusId=Number(b.dataset.id);board.querySelectorAll('.madzh-tile').forEach(x=>x.tabIndex=x===b?0:-1);}});
scroll.addEventListener('keydown',e=>{if(e.target===scroll&&(e.key.startsWith('Arrow')||e.key==='Enter')){e.preventDefault();if(focusId!==null)board.querySelector('[data-id=+focusId+]')?.focus();}});
board.addEventListener('keydown',e=>{
 const direction={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!direction)return;
 e.preventDefault();const current=L().positions[focusId];if(!current)return;
 const [dx,dy]=direction;const candidates=L().positions.filter(p=>state.mask[p.id]&&p.id!==focusId&&((p.x-current.x)*dx+(p.y-current.y)*dy)>0);
 const score=p=>Math.abs((p.x-current.x)*dx+(p.y-current.y)*dy)+2*Math.abs((p.x-current.x)*dy-(p.y-current.y)*dx)-p.z*.05;
 candidates.sort((a,b)=>score(a)-score(b));const next=candidates[0];
 if(next){focusId=next.id;const el=board.querySelector('[data-id="'+focusId+'"]');el?.focus();}
});
load();$('ma-layout').value=state.key;$('ma-skin').value=skin;$('ma-shade').checked=shade;render();status();save();
if(typeof ResizeObserver==='function')new ResizeObserver(size).observe(scroll);else window.addEventListener('resize',size);
setInterval(tick,1000);setInterval(save,5000);
document.addEventListener('visibilitychange',()=>{lastClock=Date.now();save();});window.addEventListener('pagehide',save);
// В игре нет сетевых операций и аналитических вызовов.
function gotovo(id){$(id).dataset.gotovo='1';}
gotovo('madzh');
