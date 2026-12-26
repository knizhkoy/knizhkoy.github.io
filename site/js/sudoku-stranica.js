// site/js/sudoku-stranica.js
// В оболочке: <div id="sudoku"></div> + module js/sudoku-stranica.js + css/sudoku.css.
// Для PDF подключите те же локальные pdf-lib/fontkit/pako, что для страниц печати.
// Векторный PDF использует существующий слой сайта. В Safari 15 без importmap
// запасной путь рисует те же листы локально в 200 dpi и вставляет PNG на страницы А4;
// игра и предпросмотр не зависят от PDF-слоя.
// Память хранится на устройстве. Данные посетителя не отправляются.
// Все сетки: [ряд][столбец], в подсказке x=столбец, y=ряд, отсчёт от нуля.
const cel = (n, p) => import('./stats.js').then((m) => m.goal(n, p)).catch(() => {});
const SIZES = [4, 6, 9];
const LEVELS = ['лёгкий','средний','трудный','сложный'];
const KEY = 'sudoku-v1';
const maxTime = 86400000 * 365;
const clone = a => a.map(row => row.slice());
const validGrid = (a,n) => Array.isArray(a) && a.length === n && a.every(row => Array.isArray(row) && row.length === n && row.every(v => Number.isInteger(v) && v >= 0 && v <= n));
const blank = n => Array.from({length:n},()=>Array(n).fill(0));
const marks = n => Array.from({length:n},()=>Array.from({length:n},()=>[]));
const inRange = (i,n) => Number.isInteger(i) && i>=0 && i<n;
const validTime = t => Number.isFinite(t) && t>=0 && t<=maxTime;
const block = n => n===6 ? [2,3] : n===4 ? [2,2] : [3,3];
export function konflikty(a) {
  const n=a.length, [h,w]=block(n), bad=new Set();
  for(let y=0;y<n;y++) for(let x=0;x<n;x++) if(a[y][x]) {
    for(let yy=0;yy<n;yy++) for(let xx=0;xx<n;xx++) {
      if((yy!==y||xx!==x) && a[yy][xx]===a[y][x] &&
        (yy===y||xx===x||(Math.floor(y/h)===Math.floor(yy/h)&&Math.floor(x/w)===Math.floor(xx/w)))) bad.add(y*n+x);
    }
  }
  return bad;
}
export function novayaPartiya(zadanie,uroven='лёгкий',manual=false) {
  const n=zadanie?.length;
  if(!SIZES.includes(n)||!validGrid(zadanie,n)||konflikty(zadanie).size) throw new Error('Некорректное начальное поле.');
  const i=zadanie.flat().findIndex(v=>!v);
  return {version:1,razmer:n,uroven:LEVELS.includes(uroven)?uroven:LEVELS[0],manual:!!manual,zadanie:clone(zadanie),pole:clone(zadanie),zametki:marks(n),vybor:i<0?0:i,pometki:false,timer:true,ms:0,hints:[],history:[],gotovo:!zadanie.flat().includes(0)};
}
const snapshot = s => ({pole:clone(s.pole),zametki:s.zametki.map(r=>r.map(a=>a.slice())),hints:s.hints.slice(),vybor:s.vybor});
const validSnapshot = (q,n,givens) => q && validGrid(q.pole,n) && Array.isArray(q.zametki)&&q.zametki.length===n &&
 q.zametki.every((r,y)=>Array.isArray(r)&&r.length===n&&r.every((a,x)=>Array.isArray(a)&&a.length<=n&&new Set(a).size===a.length&&a.every(v=>Number.isInteger(v)&&v>=1&&v<=n)&&(!a.length||!q.pole[y][x]))) &&
 givens.every((r,y)=>r.every((v,x)=>!v||q.pole[y][x]===v)) &&
 Array.isArray(q.hints)&&q.hints.length<=n*n&&new Set(q.hints).size===q.hints.length&&q.hints.every(i=>inRange(i,n*n)&&!givens[Math.floor(i/n)][i%n]&&q.pole[Math.floor(i/n)][i%n])&&inRange(q.vybor,n*n);
export function vosstanovit(raw) {
 try {
   const s=typeof raw==='string'?JSON.parse(raw):raw;
   if(!s||s.version!==1||!SIZES.includes(s.razmer)||!LEVELS.includes(s.uroven)||typeof s.manual!=='boolean'||typeof s.pometki!=='boolean'||typeof s.timer!=='boolean'||typeof s.gotovo!=='boolean'||!validTime(s.ms))return null;
   const n=s.razmer;
   if(!validGrid(s.zadanie,n)||konflikty(s.zadanie).size||!validSnapshot(s,n,s.zadanie)||!Array.isArray(s.history)||s.history.length>120||!s.history.every(a=>validSnapshot(a,n,s.zadanie)))return null;
   if(s.gotovo!==(!s.pole.flat().includes(0)&&!konflikty(s.pole).size))return null;
   const {version,razmer,uroven,manual,pometki,timer,ms,gotovo}=s;
   return {version,razmer,uroven,manual,pometki,timer,ms,gotovo,...snapshot(s),zadanie:clone(s.zadanie),history:s.history.map(q=>snapshot(q))};
 }catch{return null;}
}
export function hod(s,index,cifra,notes=s.pometki,asHint=false) {
 if(!inRange(index,s.razmer*s.razmer)||!Number.isInteger(cifra)||cifra<0||cifra>s.razmer||s.gotovo)return s;
 const n=s.razmer,y=Math.floor(index/n),x=index%n;
 if(s.zadanie[y][x])return s;
 const q={...s,...snapshot(s),history:[...s.history,snapshot(s)].slice(-120),vybor:index};
 if(notes&&cifra) {
   if(q.pole[y][x])return s;
   const a=q.zametki[y][x];q.zametki[y][x]=a.includes(cifra)?a.filter(v=>v!==cifra):[...a,cifra].sort((a,b)=>a-b);
 } else {
   if(q.pole[y][x]===cifra&&!q.zametki[y][x].length)return s;
   q.pole[y][x]=cifra;q.zametki[y][x]=[];q.hints=q.hints.filter(i=>i!==index);
   if(asHint&&cifra)q.hints.push(index);
 }
 q.gotovo=!q.pole.flat().includes(0)&&!konflikty(q.pole).size;
 return q;
}
export function otmena(s) {
 if(!s.history.length)return s;
 return {...s,...snapshot(s.history[s.history.length-1]),history:s.history.slice(0,-1),gotovo:false};
}
export function novyiVybor(i,k,n) {
 const x=i%n,y=Math.floor(i/n);
 switch(k){
  case 'ArrowLeft':return y*n+Math.max(0,x-1);
  case 'ArrowRight':return y*n+Math.min(n-1,x+1);
  case 'ArrowUp':return Math.max(0,y-1)*n+x;
  case 'ArrowDown':return Math.min(n-1,y+1)*n+x;
  case 'Home':return y*n;
  case 'End':return y*n+n-1;
  default:return i;
 }
}
export function zernoRng(seed) {
 let a=Number(seed)>>>0;
 return ()=>{a=(a+0x6d2b79f5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};
}
const seed = () => Math.floor(Math.random()*4294967296);
export function sekundy(ms) {
 const s=Math.floor(Math.max(0,ms)/1000), mm=Math.floor(s/60);
 return String(mm).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
}
const opt = (values,labels=values) => values.map((v,i)=>'<option value="'+v+'">'+labels[i]+'</option>').join('');
const button=(id,t,primary=false)=>'<button type="button" class="btn'+(primary?' primary':'')+'" id="su-'+id+'">'+t+'</button>';
const select=(id,l,options)=>'<label>'+l+' <select id="su-'+id+'">'+options+'</select></label>';
function markup() {
 const size=opt(SIZES,['4 × 4','6 × 6','9 × 9']);
 const levels=opt(LEVELS);
 return '<section class="sudoku-panel" aria-labelledby="su-play-title"><h2 id="su-play-title">Играть в судоку</h2>'
 +'<div class="sudoku-vybor">'+select('size','Размер',size)+select('level','Уровень',levels)+'</div>'
 +'<div class="sudoku-actions">'+button('new','Новая игра',true)+button('restart','Заново')+button('own','Ввести своё судоку')+'</div>'
 +'<p class="hint" id="su-help">Выберите клетку и цифру. Заметки не меняют ответ.<span class="klav"> На клавиатуре работают стрелки, цифры, Home, End, Delete и Backspace.</span></p>'
 +'<div class="sudoku-top"><label><input type="checkbox" id="su-show-time" checked> Показывать время</label><span id="su-time" aria-live="off">00:00</span></div>'
 +'<div id="su-grid" class="sudoku-grid" role="grid" aria-label="Поле судоку" aria-describedby="su-help"></div>'
 +'<div id="su-keypad" class="sudoku-keypad" aria-label="Цифры"></div>'
 +'<div class="sudoku-actions">'+button('notes','Заметки')+button('erase','Стереть')+button('undo','Отменить')+button('hint','Подсказка')+button('check','Проверить')+'</div>'
 +'<div id="su-manual" hidden><p class="hint">Введите известные цифры. Остальные клетки оставьте пустыми.</p><div class="sudoku-actions">'+button('unique','Проверить условие')+button('solve','Решить')+button('start-own','Играть со своим судоку')+button('cancel','Отмена')+'</div></div>'
 +'<p id="su-status" role="status" aria-live="polite" class="sudoku-status"></p></section>'
 +'<section class="sudoku-panel" aria-labelledby="su-print-title"><h2 id="su-print-title">Свои листы</h2><form id="su-form"><div class="sudoku-vybor">'
  +select('print-size','Размер',size)+select('print-level','Уровень',levels)+'<label>Сколько заданий <input id="su-count" type="number" min="1" max="60" step="1" required value="8" inputmode="numeric"></label>'+select('per','Заданий на листе',opt([1,2,4,6]))+'</div>'
 +'<label class="sudoku-check"><input id="su-figures" type="checkbox"> Фигуры вместо цифр (4 × 4)</label><p class="hint">Ответы добавятся в конец PDF. На экране показаны первые два листа с заданиями.</p><div class="sudoku-actions">'+button('renew','Другие задания')+'<button class="btn primary" type="submit">Скачать PDF</button></div></form><p id="su-print-status" role="status" class="sudoku-status"></p><div id="su-preview" class="sudoku-preview"></div></section>';
}
// Если старый браузер не поддерживает импорт bare-модулей из общего PDF-слоя,
// используем локальный standalone pdf-lib и имеющийся движок холста.
// PNG без потерь, белый фон. Свои листы остаются такими же, как в предпросмотре;
// текст растровый, а не выделяемый курсором. Холст освобождается после каждой страницы.
export async function pdfSudoku(listy,title,deps={}) {
 const vector = async()=>{
   const [{listyPdf},{shrift}] = await Promise.all([deps.pdf||import('./engine/list-pdf.js'),deps.font||import('./engine/holst.js')]);
   const shrifty=await Promise.all([shrift('Regular'),shrift('Bold')]);
   return listyPdf(listy,shrifty,title);
 };
 try{return await vector();}
 catch(vectorError){
   try{
     const [{PDFDocument},{holst}]=await Promise.all([deps.pdfLib||import('../vendor/pdf-lib.esm.min.js'),deps.canvas||deps.font||import('./engine/holst.js')]);
     const doc=await PDFDocument.create(), mm=72/25.4;
     doc.setTitle(title);
     for(const list of listy){
       const canvas=await holst(list,{okno:[0,0,210,297],k:200/25.4,vid:q=>({vnutri:q.c||'#222222'}),fon:'#fff'});
       try {
         const png=await new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('Не удалось сохранить изображение листа.')),'image/png'));
         const image=await doc.embedPng(await png.arrayBuffer()),page=doc.addPage([210*mm,297*mm]);
         page.drawImage(image,{x:0,y:0,width:210*mm,height:297*mm});
       } finally {canvas.width=canvas.height=1;}
     }
     return doc.save();
   }catch(e){throw new Error('Не удалось собрать PDF. '+(e.message||vectorError.message));}
 }
}
export async function initSudoku(root, deps={}) {
 if(!root||root.dataset.sudokuInit)return;
 root.dataset.sudokuInit='1';root.innerHTML=markup();
 const $=id=>root.querySelector('#su-'+id);
 const status=t=>{$('status').textContent=t;};
 const printStatus=t=>{$('print-status').textContent=t;};
 let engine,listEngine, vSvg, s=null, editing=false, saved=null, running=0, checked=false, printSeed=seed(), printRun=0, printed=null;
 const readStore=()=>{try{return vosstanovit(localStorage.getItem(KEY));}catch{return null;}};
 const persist=()=>{if(editing||!s)return;try{const {solution,...data}=s;localStorage.setItem(KEY,JSON.stringify({...data,ms:elapsed()}));}catch{}};
 const elapsed=()=>Math.min(maxTime,s.ms+(running?Math.max(0,Date.now()-running):0));
 const stop=()=>{if(s&&running)s={...s,ms:elapsed()};running=0;};
 const start=()=>{if(!editing&&s&&!s.gotovo&&!document.hidden&&!running)running=Date.now();};
 const updateTime=()=>{if(!s)return;$('time').textContent=sekundy(elapsed());$('time').hidden=editing||!s.timer;};
 const label=(y,x,v,m,bad)=>{
   let a='ряд '+(y+1)+', столбик '+(x+1)+', '+(v?String(v):'пусто');
   if(s.zadanie[y][x])a+=', дано';
   if(m.length)a+=', заметки '+m.join(', ');
   if(s.hints.includes(y*s.razmer+x))a+=', подсказка';
   if(bad)a+=', ошибка';
   return a;
 };
 function paint(focus=false) {
   if(!s)return;
   const n=s.razmer,[h,w]=block(n),selected=s.vybor,sy=Math.floor(selected/n),sx=selected%n,sv=s.pole[sy][sx],bad=konflikty(s.pole);
   const grid=$('grid');grid.style.setProperty('--n',n);grid.setAttribute('aria-rowcount',n);grid.setAttribute('aria-colcount',n);
   grid.innerHTML=s.pole.map((r,y)=>'<div role="row" class="sudoku-row">'+r.map((v,x)=>{
     const i=y*n+x,m=s.zametki[y][x],wrong=bad.has(i)||(checked&&s.solution&&v&&v!==s.solution[y][x]),classes=['sudoku-cell'];
     if((x+1)%w===0&&x<n-1)classes.push('v-block');
     if((y+1)%h===0&&y<n-1)classes.push('h-block');
     if(y===sy||x===sx||(Math.floor(y/h)===Math.floor(sy/h)&&Math.floor(x/w)===Math.floor(sx/w)))classes.push('related');
     if(sv&&v===sv)classes.push('same');
     if(s.zadanie[y][x])classes.push('given');
     if(s.hints.includes(i))classes.push('hinted');
     if(wrong)classes.push('wrong');
     if(i===selected)classes.push('chosen');
     return '<div role="gridcell" data-i="'+i+'" tabindex="'+(i===selected?0:-1)+'" aria-selected="'+(i===selected)+'" aria-readonly="'+Boolean(s.zadanie[y][x]||s.gotovo)+'" aria-label="'+label(y,x,v,m,wrong)+'" class="'+classes.join(' ')+'">'+(v|| (m.length?'<span class="sudoku-marks">'+m.join(' ')+'</span>':''))+'</div>';
   }).join('')+'</div>').join('');
   if(focus)grid.querySelector('[data-i="'+selected+'"]').focus({preventScroll:true});
   if(!s.pole.flat().includes(0)&&!bad.size&&!editing&&!s.gotovo)s={...s,gotovo:true};
   $('keypad').innerHTML=Array.from({length:n},(_,i)=>'<button type="button" class="btn" data-number="'+(i+1)+'"'+(s.gotovo?' disabled':'')+'>'+(i+1)+'</button>').join('');
   $('notes').setAttribute('aria-pressed',String(s.pometki));$('notes').disabled=editing||s.gotovo;$('erase').disabled=s.gotovo;$('undo').disabled=!s.history.length;
   $('hint').disabled=editing||s.gotovo;$('check').disabled=editing;$('manual').hidden=!editing;
   $('show-time').checked=s.timer;$('show-time').disabled=editing;$('restart').disabled=editing;
   $('size').value=n;$('level').value=s.uroven;$('level').disabled=editing;
   if(s.gotovo){stop();status('Отлично! Судоку решено.');}
   updateTime();persist();
 }
 function newGame(n=Number($('size').value),u=$('level').value) {
   try{const q=engine.sozdat(n,u,zernoRng(seed()));stop();editing=false;s=novayaPartiya(q.zadanie,u);s.solution=q.otvet;checked=false;start();status('');paint();}
   catch(e){status('Не удалось создать судоку. '+e.message);}
 }
 function input(v,focus=true,asHint=false){
   if(!s)return;
   if(editing){
     const y=Math.floor(s.vybor/s.razmer),x=s.vybor%s.razmer;
     s={...s,...snapshot(s),history:[...s.history,snapshot(s)].slice(-120)};s.pole[y][x]=v;
   }else s=hod(s,s.vybor,v,asHint?false:s.pometki,asHint);
   checked=false;status('');paint(focus);
 }
 function restore(raw){
   if(!raw)return false;
   try{const sol=engine.reshit(raw.zadanie);if(sol.length!==1)return false;s=raw;s.solution=sol[0];return true;}catch{return false;}
 }
 function ownStart(){
   try{
     if(konflikty(s.pole).size){status('В условии повторяются цифры. Исправьте выделенные клетки.');paint();return;}
     const a=engine.reshit(s.pole);
     if(!a.length){status('Решений нет. Проверьте введённые цифры.');return;}
     if(a.length>1){status('У поля несколько решений. Добавьте известные цифры.');return;}
     return a[0];
   }catch(e){status('Не удалось проверить поле. '+e.message);}
 }
 function beginEdit(n=Number($('size').value)){
   if(!editing){stop();saved=s;persist();}
   editing=true;s=novayaPartiya(blank(n));s.vybor=0;checked=false;status('');paint();
 }
 try{engine=deps.engine||await import('./engine/sudoku.js');}catch{status('Не удалось загрузить игру. Обновите страницу.');return;}
 $('size').value='9';$('level').value=LEVELS[0];
 if(restore(readStore())){start();paint();}else newGame();
 $('grid').addEventListener('click',()=>cel('play',{igra:'sudoku'}),{once:true});
 $('grid').addEventListener('click',e=>{const cell=e.target.closest('[data-i]');if(cell){s.vybor=Number(cell.dataset.i);paint(true);}});
 $('grid').addEventListener('keydown',e=>{
   if(!e.target.closest('[data-i]'))return;
   if(/^[1-9]$/.test(e.key)&&Number(e.key)<=s.razmer){e.preventDefault();input(Number(e.key));return;}
   if(['Delete','Backspace','0'].includes(e.key)){e.preventDefault();input(0);return;}
   if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key)){e.preventDefault();s.vybor=novyiVybor(s.vybor,e.key,s.razmer);paint(true);}
 });
 $('keypad').addEventListener('click',e=>{const b=e.target.closest('[data-number]');if(b)input(Number(b.dataset.number));});
 $('erase').onclick=()=>input(0);
 $('undo').onclick=()=>{const was=s.gotovo;s=otmena(s);checked=false;if(was&&!s.gotovo)start();status('');paint(true);};
 $('notes').onclick=()=>{s.pometki=!s.pometki;status(s.pometki?'Режим заметок.':'Режим цифр.');paint(true);};
 $('show-time').onchange=()=>{s.timer=$('show-time').checked;updateTime();persist();};
 $('new').onclick=()=>newGame();$('size').onchange=()=>editing?beginEdit():newGame();$('level').onchange=()=>newGame();
 $('restart').onclick=()=>{stop();const q=novayaPartiya(s.zadanie,s.uroven,s.manual);q.solution=s.solution;q.timer=s.timer;s=q;checked=false;start();status('');paint(true);};
 $('own').onclick=()=>beginEdit();
 $('cancel').onclick=()=>{editing=false;if(saved){s=saved;saved=null;start();status('');paint();}else newGame();};
 $('unique').onclick=()=>{if(ownStart())status('У поля ровно одно решение.');};
 $('start-own').onclick=()=>{const sol=ownStart();if(!sol)return;const q=novayaPartiya(s.pole,s.uroven,true);q.solution=sol;s=q;editing=false;saved=null;start();status('');paint(true);};
 $('solve').onclick=()=>{const sol=ownStart();if(!sol)return;const q=novayaPartiya(s.pole,s.uroven,true);q.solution=sol;q.pole=clone(sol);q.gotovo=true;s=q;editing=false;saved=null;running=0;paint();status('Решение вашего судоку.');};
 $('hint').onclick=()=>{
   try{
     if(konflikty(s.pole).size||s.pole.some((r,y)=>r.some((v,x)=>v&&s.solution&&v!==s.solution[y][x]))){status('Сначала проверьте введённые цифры.');return;}
     const p=engine.podskazka(s.pole);
     if(!p){status('Сейчас нет достоверной подсказки без догадки.');return;}
     s.vybor=p.y*s.razmer+p.x;input(p.cifra,true,true);if(!s.gotovo)status(p.pochemu||'Эта цифра подходит по правилам.');
   }catch(e){status('Подсказка недоступна. '+e.message);}
 };
 $('check').onclick=()=>{
   try{const bad=engine.proverit(s.pole,s.zadanie);checked=true;paint();const mismatches=s.pole.flat().filter((v,i)=>v&&v!==s.solution?.flat()[i]).length;
     if(s.gotovo)return;
     status(bad.length||mismatches?'Есть ошибки. Проверьте выделенные клетки.':'Заполненные клетки верны. Продолжайте.');
   }catch(e){status('Не удалось проверить. '+e.message);}
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();persist();}else start();});
 window.addEventListener('pagehide',()=>{stop();persist();});
 const interval=setInterval(()=>{if(!root.isConnected){clearInterval(interval);return;}updateTime();if(running)persist();},1000);
 $('print-size').value='9';$('print-level').value=LEVELS[0];$('count').value='8';$('per').value='4';
 const printOpts=()=>({razmer:Number($('print-size').value),uroven:$('print-level').value,skolko:Number($('count').value),na:Number($('per').value),figury:$('figures').checked&&Number($('print-size').value)===4});
 async function renderPrint(){
   const run=++printRun;
   $('figures').disabled=Number($('print-size').value)!==4;if($('figures').disabled)$('figures').checked=false;
   printed=null;$('preview').innerHTML='';
   if(!$('count').validity.valid){printStatus('Укажите целое число заданий от 1 до 60.');return;}
   printStatus('Готовим листы…');
   try{
     listEngine=listEngine||deps.listEngine||await import('./engine/sudoku-list.js');
     vSvg=vSvg||deps.vSvg||(await import('./engine/list.js')).vSvg;
     const p=printOpts(), q=listEngine.listySudoku(p,zernoRng(printSeed));
     if(run!==printRun)return;
     printed={q,p,seed:printSeed};
     $('preview').innerHTML=q.listy.slice(0,Math.min(2,q.listovZadaniy)).map((l,i)=>'<svg viewBox="0 0 210 297" role="img" aria-label="Лист '+(i+1)+' с заданиями">'+vSvg(l)+'</svg>').join('');
     printStatus('Заданий: '+p.skolko+'. Листов с заданиями: '+q.listovZadaniy+'. Листов с ответами: '+q.listovOtvetov+'.');
   }catch(e){if(run===printRun)printStatus('Не удалось собрать листы. '+e.message);}
 }
 $('form').addEventListener('change',renderPrint);
 $('count').addEventListener('input',()=>{printed=null;printStatus($('count').validity.valid?'Подтвердите число, чтобы обновить листы.':'Укажите целое число заданий от 1 до 60.');});
 $('renew').onclick=()=>{printSeed=seed();renderPrint();};
 $('form').addEventListener('submit',async e=>{
   e.preventDefault();if(!printed){await renderPrint();if(!printed)return;}
   const button=$('form').querySelector('[type="submit"]'), current=printed;button.disabled=true;
   printStatus('Готовим PDF…');
   try{
     const {savePdf}=await (deps.save||import('./save-pdf.js'));
     const title='Судоку '+current.p.razmer+' × '+current.p.razmer;
     await savePdf(await pdfSudoku(current.q.listy,title,deps),title+'.pdf',$('form'));
     cel('download',{mode:'sudoku',kind:String(current.p.razmer),pages:current.q.listy.length});
     if(printed===current)printStatus('PDF подготовлен.');
   }catch(e){printStatus('Не получилось собрать PDF. Попробуйте ещё раз.');}
   finally{button.disabled=false;}
 });
 renderPrint();
}
if(typeof document!=='undefined'){const mount=()=>{const root=document.getElementById('sudoku');if(root)initSudoku(root);};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();}

