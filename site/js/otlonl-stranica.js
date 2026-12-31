import { SCENES, LEVELS, WIDTH, HEIGHT, create, validNumber, play, tip, blank, restore, daily, svgBody, sheetParts } from './engine/otlonl.js';
import { gotovo, schitaem } from './engine/zadachka.js';
const $=id=>document.getElementById(id);
const KEY='kn-naydi-otlichiya-onlayn-v1';
const get=()=>{try {return JSON.parse(localStorage.getItem(KEY)||'null')||{}}catch{return {}}};
const random=()=>{try{return crypto.getRandomValues(new Uint32Array(1))[0]||1}catch{return (Math.floor(Math.random()*4294967295)+1)}};
const localDate=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const options=SCENES.map(s=>`<option value="${s.id}">${s.n}</option>`).join('');
const levels=LEVELS.map(n=>`<option value="${n}">${n} отличий</option>`).join('');
const initial={scene:'kuhnya',level:5,number:1};
const key=g=>`${g.scene}:${g.level}:${g.number}`;
const formatTime=seconds=>`${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`;
export async function pdfOtlichiya(game){
 const [{listyPdf},fonts]=await Promise.all([import('./engine/list-pdf.js'),Promise.all(['Regular','Bold'].map(async n=>{const r=await fetch(new URL(`../fonts/PTSans-${n}.ttf`,import.meta.url));if(!r.ok)throw Error('Шрифт не загрузился');return new Uint8Array(await r.arrayBuffer())}))]);
 return listyPdf([sheetParts(game),sheetParts(game,true)],fonts,'Найди отличия');
}
function init(root){
 const saved=get();let game;
 try{game=create(saved.scene,saved.level,saved.number)}catch{game=create(initial.scene,initial.level,initial.number)}
 let state=restore(game,saved.state),elapsed=Number.isSafeInteger(saved.elapsed)&&saved.elapsed>=0?Math.min(saved.elapsed,999999):0,withTime=saved.withTime===true;
 let completed=Array.isArray(saved.completed)?[...new Set(saved.completed.filter(x=>{if(typeof x!=='string')return false;const [a,b,c]=x.split(':');return SCENES.some(s=>s.id===a)&&LEVELS.includes(Number(b))&&validNumber(Number(c))}))].slice(-200):[];
 let cursor=0,full=false,previousOverflow='',marker=null,markerTimer;
 const boards=[$('ot-a'),$('ot-b')],gamebox=$('ot-game');
 $('ot-scene').innerHTML=options;$('ot-level').innerHTML=levels;$('ot-print-scene').innerHTML=options;$('ot-print-level').innerHTML=levels;
 function persist(){try{localStorage.setItem(KEY,JSON.stringify({scene:game.scene,level:game.level,number:game.number,state,elapsed,withTime,completed}))}catch{}}
 function status(message=''){
   $('ot-status').textContent=`Найдено: ${state.found.length} из ${game.level}. Промахи: ${state.misses}.`;
   $('ot-feedback').textContent=message|| (state.found.length===game.level?'Все отличия найдены!':'');
   $('ot-hint').disabled=state.found.length===game.level;
   $('ot-history').textContent=`Пройдено партий: ${completed.length}.`;
   $('ot-timer').textContent=withTime?`Время: ${formatTime(elapsed)}`:'';
   $('ot-timer').hidden=!withTime;
 }
 function cursorMarkup(){
  const o=game.a[cursor];return `<rect class="otlonl-cursor" x="${o.x-47}" y="${o.y-47}" width="94" height="94" rx="12" fill="none" stroke="#162f56" stroke-width="4" stroke-dasharray="9 6" pointer-events="none"/>`;
 }
 function render(){
  for(let i=0;i<2;i++){const board=boards[i];board.innerHTML=svgBody(game,i,state.found)+cursorMarkup()+(marker&&marker.side===i?`<path d="M${marker.x-12} ${marker.y-12}L${marker.x+12} ${marker.y+12}M${marker.x+12} ${marker.y-12}L${marker.x-12} ${marker.y+12}" stroke="#fff" stroke-width="8" stroke-linecap="round"/><path d="M${marker.x-12} ${marker.y-12}L${marker.x+12} ${marker.y+12}M${marker.x+12} ${marker.y-12}L${marker.x-12} ${marker.y+12}" stroke="#b8324d" stroke-width="4" stroke-linecap="round"/>`:'');board.setAttribute('aria-label',`${i===0?'Первый':'Второй'} рисунок. Строка ${Math.floor(cursor/7)+1}, столбец ${cursor%7+1}. Стрелки для движения, Enter для выбора.`)}
 }
 let historyText=null;
 function renderHistory(){
  const val=completed.join('|');if(historyText===val)return;historyText=val;
  $('ot-passed').replaceChildren();
  for(const k of [...completed].reverse()){const [scene,level,number]=k.split(':');const o=document.createElement('option');o.value=k;o.textContent=`${SCENES.find(s=>s.id===scene).n}, ${level} отличий, № ${number}`;$('ot-passed').append(o)}
  $('ot-open-passed').disabled=!completed.length;
 }
 function finish(){
  if(state.found.length===game.level&&!completed.includes(key(game)))completed=[...completed,key(game)].slice(-200);
 }
 function update(message=''){finish();renderHistory();render();status(message);persist()}
 function setPrint(){ $('ot-print-scene').value=game.scene;$('ot-print-level').value=String(game.level);$('ot-print-num').value=String(game.number); printPreview() }
 function start(scene,level,number){
  try{game=create(scene,level,number);state=blank();elapsed=0;marker=null;cursor=0;clearTimeout(markerTimer);$('ot-num').value=String(game.number);$('ot-scene').value=game.scene;$('ot-level').value=String(game.level);$('ot-number').textContent=`Номер партии: ${game.number.toLocaleString('ru-RU')}`;$('ot-err').textContent='';setPrint();update();schitaem('otlonl')}
  catch{ $('ot-err').textContent='Введите целый номер партии от 1 до 4 294 967 295.'}
 }
 function point(side,x,y){
  if(state.found.length===game.level)return;
  schitaem('otlonl');state=play(game,state,x,y);marker=null;clearTimeout(markerTimer);
  let message=state.result==='repeat'?'Это отличие уже найдено.':state.result==='miss'?'Здесь нет отличия.':state.result==='win'?'Все отличия найдены!':'Верно!';
  if(state.result==='miss'){marker={side,x,y};markerTimer=setTimeout(()=>{marker=null;render()},650)}
  update(message)
 }
 for(let i=0;i<2;i++){
  const b=boards[i];b.addEventListener('click',e=>{if(e.detail===0)return;const r=b.getBoundingClientRect();if(!r.width||!r.height)return;let x,y;try{const p=b.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const z=p.matrixTransform(b.getScreenCTM().inverse());x=z.x;y=z.y}catch{const scale=Math.min(r.width/WIDTH,r.height/HEIGHT);x=(e.clientX-r.left-(r.width-WIDTH*scale)/2)/scale;y=(e.clientY-r.top-(r.height-HEIGHT*scale)/2)/scale}point(i,x,y)});
  b.addEventListener('keydown',e=>{let n=cursor;switch(e.key){case'ArrowLeft':n=Math.max(Math.floor(cursor/7)*7,cursor-1);break;case'ArrowRight':n=Math.min(Math.floor(cursor/7)*7+6,cursor+1);break;case'ArrowUp':n=Math.max(cursor%7,cursor-7);break;case'ArrowDown':n=Math.min(21+cursor%7,cursor+7);break;case'Enter':case' ':e.preventDefault();point(i,game.a[cursor].x,game.a[cursor].y);return;default:return}e.preventDefault();cursor=n;render()});
 }
 $('ot-scene').addEventListener('change',()=>start($('ot-scene').value,Number($('ot-level').value),random()));
 $('ot-level').addEventListener('change',()=>start($('ot-scene').value,Number($('ot-level').value),random()));
 $('ot-new').addEventListener('click',()=>start(game.scene,game.level,random()));
 $('ot-daily').addEventListener('click',()=>{const d=daily(localDate());start(d.scene,d.level,d.number)});
 $('ot-repeat').addEventListener('click',()=>{const v=$('ot-num').value.trim();if(!/^\d{1,10}$/.test(v)||!validNumber(Number(v))){$('ot-err').textContent='Введите целый номер партии от 1 до 4 294 967 295.';return}start(game.scene,game.level,Number(v))});
 $('ot-open-passed').addEventListener('click',()=>{const [scene,level,number]=$('ot-passed').value.split(':');if(scene)start(scene,Number(level),Number(number))});
 $('ot-hint').addEventListener('click',()=>{if(state.found.length===game.level)return;schitaem('otlonl');state=tip(game,state);update(state.result==='win'?'Все отличия найдены!':'Одно отличие обведено.')});
 $('ot-time').checked=withTime;$('ot-time').addEventListener('change',()=>{withTime=$('ot-time').checked;status();persist()});
 setInterval(()=>{if(withTime&&!document.hidden&&state.found.length<game.level){elapsed++;$('ot-timer').textContent=`Время: ${formatTime(elapsed)}`;persist()}},1000);
 function leaveFull(){if(!full)return;full=false;gamebox.classList.remove('otlonl-full');document.body.style.overflow=previousOverflow;$('ot-full').textContent='Во весь экран';$('ot-full').focus()}
 $('ot-full').addEventListener('click',()=>{if(full){leaveFull();return}full=true;previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';gamebox.classList.add('otlonl-full');$('ot-full').textContent='Выйти из полного экрана';gamebox.scrollTop=0});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&full)leaveFull()});
 let printGame;
 function printPreview(){
  try{const v=$('ot-print-num').value.trim();if(!/^\d{1,10}$/.test(v)||!validNumber(Number(v)))throw Error('номер');
   printGame=create($('ot-print-scene').value,Number($('ot-print-level').value),Number(v));$('ot-print-note').textContent='Два листа А4: задание и ответы.';$('ot-print-pic').innerHTML=svgBody(printGame);$('ot-print-button').disabled=false}
  catch{printGame=null;$('ot-print-note').textContent='Введите целый номер партии от 1 до 4 294 967 295.';$('ot-print-pic').innerHTML='';$('ot-print-button').disabled=true}
 }
 for(const id of ['ot-print-scene','ot-print-level','ot-print-num']) $(id).addEventListener(id.endsWith('num')?'input':'change',printPreview);
 $('ot-print-current').addEventListener('click',setPrint);
 $('ot-print-button').addEventListener('click',async()=>{if(!printGame)return;const snap=printGame,btn=$('ot-print-button');btn.disabled=true;$('ot-print-note').textContent='Собираем PDF…';try{const bytes=await pdfOtlichiya(snap);const {savePdf}=await import('./save-pdf.js');await savePdf(bytes,'naydi-otlichiya.pdf',btn);$('ot-print-note').textContent='Файл готов: задание и ответы.'}catch{$('ot-print-note').textContent='Не удалось собрать PDF. Попробуйте ещё раз.'}finally{btn.disabled=!printGame}});
 $('ot-time').checked=withTime;$('ot-scene').value=game.scene;$('ot-level').value=String(game.level);$('ot-num').value=String(game.number);$('ot-number').textContent=`Номер партии: ${game.number.toLocaleString('ru-RU')}`;setPrint();update();gotovo('otlonl')
}
if(typeof document!=='undefined'&&$('otlonl'))init($('otlonl'));
