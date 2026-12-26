// site/js/filvord-stranica.js. Оболочка: <div id="filvord"></div>.
// Подключите css/filvord.css, локальные движки в js/engine; PDF использует
// общий слой сайта, при отсутствии importmap (Safari 15) – PNG на страницах А4.
// Введённые слова и партия остаются в браузере. Запросов с ними нет.
const cel = (n, p) => import('./stats.js').then((m) => m.goal(n, p)).catch(() => {});
const AGES=['6–7','8–9','10–12'];
const SIZES=[6,8,10,12];
const KEY='filvord-v1';
const MAX_TIME=365*86400000;
const validCoord=(p,w,h)=>Array.isArray(p)&&p.length===2&&Number.isInteger(p[0])&&Number.isInteger(p[1])&&p[0]>=0&&p[1]>=0&&p[0]<w&&p[1]<h;
const key=p=>p.join(',');
const same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
const orth=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])===1;
const clonePath=p=>p.map(a=>a.slice());
const seed=()=>Math.floor(Math.random()*4294967296);
export function zernoRng(seedValue){let a=Number(seedValue)>>>0;return ()=>{a=(a+0x6d2b79f5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};}
export function normalizovatSlova(raw) {
 if(typeof raw!=='string'||raw.length>5000)throw new Error('Введите список слов длиной до 5000 знаков.');
 const tokens=raw.trim().split(/[\s,;]+/).filter(Boolean).map(s=>s.normalize('NFC').toUpperCase());
 if(!tokens.length)throw new Error('Введите хотя бы одно слово.');
 if(tokens.length>100)throw new Error('Введите не больше 100 слов.');
 for(const s of tokens)if(!/^[А-ЯЁ]+$/.test(s)||s.length>50)throw new Error('Используйте русские буквы, не больше 50 в каждом слове. Разделяйте слова пробелами или запятыми.');
 return [...new Set(tokens)];
}
export function razmeryDlyaSlov(words,max=12) {
 const total=words.reduce((s,w)=>s+w.length,0);
 let best=null;
 for(let w=1;w<=max;w++)if(total%w===0){const h=total/w;if(h<=max&&w>=h&&(!best||w-h<best[0]-best[1]))best=[w,h];}
 return best;
}
export function prodlit(vid,path,next) {
 if(!path.length)return [next.slice()];
 if(same(path[path.length-1],next))return path;
 if(vid==='poisk'){
   const first=path[0],dx=next[0]-first[0],dy=next[1]-first[1];
   if(dx&&dy&&Math.abs(dx)!==Math.abs(dy))return path;
   const n=Math.max(Math.abs(dx),Math.abs(dy));
   return Array.from({length:n+1},(_,i)=>[first[0]+Math.sign(dx)*i,first[1]+Math.sign(dy)*i]);
 }
 const last=path[path.length-1];
 if(!orth(last,next))return path;
 if(path.length>1&&same(path[path.length-2],next))return path.slice(0,-1);
 if(path.some(p=>same(p,next)))return path;
 return [...path,next.slice()];
}
export function naytiSlovo(zadanie,path,found=[]) {
 if(!path.length)return -1;
 const match=(a,b)=>a.length===b.length&&a.every((p,i)=>same(p,b[i]));
 return zadanie.slova.findIndex((word,i)=>!found.includes(i)&&(match(word.put,path)||match(word.put,path.slice().reverse())));
}
export function vosstanovit(raw) {
 try{
   const s=typeof raw==='string'?JSON.parse(raw):raw;
   if(!s||s.version!==1||!['filvord','poisk'].includes(s.vid)||!AGES.includes(s.vozrast)||typeof s.tema!=='string'||s.tema.length>200||typeof s.fakt!=='string'||s.fakt.length>1000||typeof s.custom!=='boolean'||typeof s.timer!=='boolean'||!Number.isFinite(s.ms)||s.ms<0||s.ms>MAX_TIME||typeof s.diagonali!=='boolean'||typeof s.obratnye!=='boolean')return null;
   const a=s.zadanie?.bukvy,words=s.zadanie?.slova,h=a?.length,w=a?.[0]?.length;
   if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||w>12||h>12||!a.every(r=>Array.isArray(r)&&r.length===w&&r.every(l=>typeof l==='string'&&/^[А-ЯЁ]$/.test(l)))||!Array.isArray(words)||!words.length||words.length>w*h)return null;
   const covered=new Set(),seen=new Set();
   for(const q of words){
     if(!q||typeof q.slovo!=='string'||!/^[А-ЯЁ]+$/.test(q.slovo)||seen.has(q.slovo)||!Array.isArray(q.put)||q.put.length!==q.slovo.length)return null;
     seen.add(q.slovo);const local=new Set();let d=null;
     for(let i=0;i<q.put.length;i++){
       const p=q.put[i];if(!validCoord(p,w,h)||a[p[1]][p[0]]!==q.slovo[i]||local.has(key(p))||(s.vid==='filvord'&&covered.has(key(p))))return null;
       local.add(key(p));covered.add(key(p));
       if(i){const previous=q.put[i-1];if(s.vid==='filvord'&&!orth(previous,p))return null;
         if(s.vid==='poisk'){
           const dx=p[0]-previous[0],dy=p[1]-previous[1];
           if(Math.max(Math.abs(dx),Math.abs(dy))!==1||(!s.diagonali&&dx&&dy)||(!s.obratnye&&(dy<0||(!dy&&dx<0)))||(d&&(dx!==d[0]||dy!==d[1])))return null;
           d=[dx,dy];
         }
       }
     }
   }
   if(s.vid==='filvord'&&covered.size!==w*h)return null;
   if(!Array.isArray(s.found)||new Set(s.found).size!==s.found.length||!s.found.every(i=>Number.isInteger(i)&&i>=0&&i<words.length))return null;
   if(!validCoord(s.cursor,w,h)||!(s.hint===null||Number.isInteger(s.hint)&&s.hint>=0&&s.hint<words.length&&!s.found.includes(s.hint)))return null;
   if(s.vid==='poisk'){
     // Восстановленное поле тоже должно содержать ровно одно физическое вхождение каждого слова.
     for(const q of words){
       const paths=new Set();
       for(let y=0;y<h;y++)for(let x=0;x<w;x++)for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
         const p=Array.from({length:q.slovo.length},(_,i)=>[x+i*dx,y+i*dy]);
         if(p.every((v,i)=>validCoord(v,w,h)&&a[v[1]][v[0]]===q.slovo[i])){const k=p.map(key).join(';'),rev=p.slice().reverse().map(key).join(';');paths.add(k<rev?k:rev);}
       }
       if(paths.size!==1)return null;
     }
   }
   return {version:1,vid:s.vid,vozrast:s.vozrast,tema:s.tema,fakt:s.fakt,custom:s.custom,timer:s.timer,ms:s.ms,diagonali:s.diagonali,obratnye:s.obratnye,zadanie:{bukvy:a.map(r=>r.slice()),slova:words.map(q=>({slovo:q.slovo,put:clonePath(q.put)}))},found:s.found.slice(),hint:s.hint,cursor:s.cursor.slice()};
 }catch{return null;}
}
const overlaps=(a,b)=>a.includes(b)||b.includes(a)||a.includes([...b].reverse().join(''))||b.includes([...a].reverse().join(''));
export function mozhnoZapolnit(words,area) {
 const reachable=new Uint8Array(area+1);reachable[0]=1;
 for(const w of new Set(words)){const n=w.length;for(let i=area;i>=n;i--)if(reachable[i-n])reachable[i]=1;}
 return Boolean(reachable[area]);
}
export function podborPoisk(words,w,h,rnd,age,engine,opts) {
 const n=w*h,cap=age==='6–7'?6:age==='8–9'?9:12;
 // Небольшие наборы подходят для экрана: сначала исключаем слишком длинные
 // и вложенные слова, затем пробуем разные группы. Движок проверяет всё поле.
 let last;
 for(let attempt=0;attempt<16;attempt++){
   const a=words.filter(s=>s.length<=Math.max(w,h));
   for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}
   const chosen=[];let letters=0;
   for(const word of a){if(chosen.some(v=>overlaps(v,word)))continue;if(chosen.length&&letters+word.length>n*.57)continue;chosen.push(word);letters+=word.length;if(chosen.length===Math.max(3,cap-Math.floor(attempt/4)))break;}
   if(!chosen.length)continue;
   try{return engine.poisk(chosen,w,h,rnd,opts);}catch(e){last=e;}
 }
 throw last||new Error('Для этого размера не хватает подходящих слов.');
}
export function sekundy(ms){const s=Math.floor(Math.max(0,ms)/1000);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');}
const escape=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const opt=(a,labels=a)=>a.map((v,i)=>'<option value="'+escape(v)+'">'+escape(labels[i])+'</option>').join('');
const select=(id,t,opts)=>'<label>'+t+' <select id="fv-'+id+'">'+opts+'</select></label>';
const button=(id,t,primary=false)=>'<button type="button" class="btn'+(primary?' primary':'')+'" id="fv-'+id+'">'+t+'</button>';
const politeError=e=>String(e?.message||'Не удалось собрать поле.').replace(/(Добавь|добавь|Измени|измени|Замени|замени|Укажи|укажи|Передай|передай|Увеличь|увеличь|Сократи|сократи|Разреши|разреши)(?=[\s,.!?;:]|$)/g,v=>v+'те');
function markup(){
 return '<section class="filvord-panel" aria-labelledby="fv-title"><h2 id="fv-title">Играть онлайн</h2>'
 +'<div class="filvord-vybor">'+select('vid','Вид',opt(['filvord','poisk'],['Филворд','Поиск слов']))+select('age','Возраст',opt(AGES,AGES.map(a=>a+' лет')))+select('theme','Тема','')+select('size','Размер',opt(SIZES,SIZES.map(n=>n+' × '+n)))+'</div>'
 +'<div id="fv-dirs" hidden class="filvord-galki"><label><input id="fv-diag" type="checkbox"> По диагонали</label><label><input id="fv-back" type="checkbox"> В обратную сторону</label></div>'
 +'<p id="fv-rule" class="hint"></p><p class="hint">Поменяли настройки – нажмите «Новая игра».</p><div class="filvord-actions">'+button('new','Новая игра',true)+button('restart','Заново')+'</div>'
 +'<div class="filvord-top"><label><input type="checkbox" id="fv-show-time" checked> Показывать время</label><span id="fv-time" aria-live="off">00:00</span><span id="fv-progress"></span></div>'
 +'<p class="hint" id="fv-help">Ведите пальцем или мышью по буквам. Можно нажимать клетки по одной.<span class="klav"> Клавиатура: стрелки перемещают фокус, пробел начинает или продолжает выделение, Enter проверяет слово, Escape отменяет.</span></p>'
 +'<p id="fv-current" class="filvord-current"></p><ul class="filvord-words" id="fv-words" aria-label="Слова для поиска"></ul><div class="filvord-grid" id="fv-grid" role="grid" aria-label="Поле со словами" aria-describedby="fv-help"></div>'
 +'<p class="filvord-selected" id="fv-selection" aria-live="off"></p><div class="filvord-actions">'+button('check','Проверить слово')+button('clear','Снять выделение')+button('hint','Первая буква')+button('pdf','Скачать PDF')+'</div>'
 +'<p id="fv-status" role="status" class="filvord-status"></p><p id="fv-fact" class="filvord-fact" hidden></p></section>'
 +'<section class="filvord-panel" aria-labelledby="fv-own-title"><h2 id="fv-own-title">Свои слова</h2><form id="fv-own-form"><label class="filvord-own-label">Слова через запятую, пробел или с новой строки <textarea id="fv-own" class="ym-hide-content" rows="5" maxlength="5000" placeholder="КОШКА, СОБАКА, БЕЛКА"></textarea></label><p class="hint">Подберём прямоугольное поле по числу букв. Если все слова не помещаются, предложим изменить список. Слова не отправляются с вашего устройства.</p><div class="filvord-actions"><button type="submit" class="btn primary">Создать филворд</button></div><p id="fv-own-status" role="status" class="filvord-status"></p></form></section>'
 +'<section class="filvord-panel" aria-labelledby="fv-print-title"><h2 id="fv-print-title">Листы для печати</h2><p class="hint">40 готовых наборов. Выберите тему, число заданий и раскладку. Ответы будут на отдельных листах в конце PDF.</p><div class="filvord-vybor">'+select('print-theme','Набор','')+select('print-count','Сколько заданий',opt([1,2,4,6,8,10]))+select('print-na','На листе',opt([1,2],['Одно задание','Два задания']))+'</div><div class="filvord-actions">'+button('print-view','Показать листы')+button('print-download','Скачать листы',true)+'</div><p id="fv-print-status" class="filvord-status" role="status"></p><ul id="fv-preview" class="filvord-preview"></ul></section>';
}
export async function pdfFilvord(listy,title,deps={}){
 try{
   const [{listyPdf},{shrift}]=await Promise.all([deps.pdf||import('./engine/list-pdf.js'),deps.font||import('./engine/holst.js')]);
   return await listyPdf(listy,await Promise.all([shrift('Regular'),shrift('Bold')]),title);
 }catch(first){
   try{
     const [{PDFDocument},{holst}]=await Promise.all([deps.pdfLib||import('../vendor/pdf-lib.esm.min.js'),deps.canvas||deps.font||import('./engine/holst.js')]);
     const doc=await PDFDocument.create(),k=72/25.4;doc.setTitle(title);
     for(const list of listy){
       const canvas=await holst(list,{okno:[0,0,210,297],k:200/25.4,vid:q=>({vnutri:q.c||'#222222'}),fon:'#fff'});
       try{const png=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('Не удалось сохранить изображение.')),'image/png'));
         const image=await doc.embedPng(await png.arrayBuffer());doc.addPage([210*k,297*k]).drawImage(image,{x:0,y:0,width:210*k,height:297*k});
       }finally{canvas.width=canvas.height=1;}
     }return doc.save();
   }catch(e){throw new Error('Не удалось собрать PDF. '+(e.message||first.message));}
 }
}
export async function initFilvord(root,deps={}){
 if(!root||root.dataset.filvordInit)return;
 root.dataset.filvordInit='1';root.classList.add('ym-hide-content');root.innerHTML=markup();
 const $=id=>root.querySelector('#fv-'+id),status=t=>{$('status').textContent=t;},ownStatus=t=>{$('own-status').textContent=t;};
 let engine,bank,s=null,active=[],running=0,drag=null,themeRows=[],lastGrid=null;
 const done=()=>s&&s.found.length===s.zadanie.slova.length;
 const elapsed=()=>Math.min(MAX_TIME,s.ms+(running?Math.max(0,Date.now()-running):0));
 const start=()=>{if(s&&!done()&&!document.hidden&&!running)running=Date.now();};
 const stop=()=>{if(s&&running)s.ms=elapsed();running=0;};
 const persist=()=>{if(!s)return;try{localStorage.setItem(KEY,JSON.stringify({...s,ms:elapsed()}));}catch{}};
 const updateTime=()=>{if(s){$('time').textContent=sekundy(elapsed());$('time').hidden=!s.timer;}};
 function themes(desired){
   themeRows=bank.filter(a=>a.vozrast===$('age').value);
   if(!themeRows.length)themeRows=bank;
   $('theme').innerHTML=opt(themeRows.map((_,i)=>i),themeRows.map(a=>a.nazvanie));
   const i=themeRows.findIndex(a=>a.nazvanie===desired);$('theme').value=String(i<0?0:i);sizes();
 }
 function sizes(){
   const theme=themeRows[Number($('theme').value)],vid=$('vid').value;
   for(const o of $('size').options)o.disabled=vid==='filvord'&&(!theme||!mozhnoZapolnit(theme.slova,Number(o.value)**2));
   if($('size').selectedOptions[0]?.disabled){const o=Array.from($('size').options).find(q=>!q.disabled);if(o)$('size').value=o.value;}
   $('new').disabled=Array.from($('size').options).every(o=>o.disabled);
 }
 function rules(vid){
   $('rule').textContent=vid==='filvord'?'Все буквы входят в слова. Путь может поворачивать, но нельзя перескакивать и идти по диагонали.':'Ищите слова по прямой. Остальные буквы могут не входить в слова.';
   $('dirs').hidden=$('vid').value!=='poisk';
 }
 function settings(){
   if(!s.custom){$('vid').value=s.vid;$('age').value=s.vozrast;themes(s.tema);const n=s.zadanie.bukvy.length;if(SIZES.includes(n))$('size').value=String(n);}
   $('diag').checked=s.diagonali;$('back').checked=s.obratnye;$('show-time').checked=s.timer;sizes();rules(s.vid);
 }
 function makeState(q,vid,theme,age,custom,diagonali=false,obratnye=false){
   return {version:1,vid,vozrast:age,tema:custom?'Свои слова':theme.nazvanie,fakt:custom?'':theme.fakt,custom,timer:s?s.timer:true,ms:0,diagonali,obratnye,zadanie:q,found:[],hint:null,cursor:[0,0]};
 }
 function paint(focus=false){
   if(!s)return;
   const grid=$('grid'),a=s.zadanie.bukvy,w=a[0].length,h=a.length,chosen=new Set(active.map(key)),found=new Set(s.found.flatMap(i=>s.zadanie.slova[i].put).map(key)),hint=s.hint===null?null:s.zadanie.slova[s.hint].put[0];
   if(lastGrid!==a){grid.style.setProperty('--w',String(w));grid.style.setProperty('--h',String(h));grid.setAttribute('aria-rowcount',h);grid.setAttribute('aria-colcount',w);grid.innerHTML=a.map((r,y)=>'<div role="row" class="filvord-row">'+r.map((l,x)=>'<div role="gridcell" class="filvord-cell" data-x="'+x+'" data-y="'+y+'">'+l+'</div>').join('')+'</div>').join('');lastGrid=a;}
   for(const cell of grid.querySelectorAll('[data-x]')){
     const p=[Number(cell.dataset.x),Number(cell.dataset.y)],k=key(p),selected=chosen.has(k),f=found.has(k),hi=hint&&same(p,hint);
     cell.classList.toggle('found',f);cell.classList.toggle('selected',selected);cell.classList.toggle('first',!!hi);
     cell.tabIndex=same(p,s.cursor)?0:-1;cell.setAttribute('aria-selected',String(selected));cell.setAttribute('aria-label','ряд '+(p[1]+1)+', столбик '+(p[0]+1)+', '+a[p[1]][p[0]]+(selected?', выделено':'')+(f?', найдено':'')+(hi?', первая буква подсказки':''));
   }
   if(focus)grid.querySelector('[data-x="'+s.cursor[0]+'"][data-y="'+s.cursor[1]+'"]').focus({preventScroll:true});
   $('current').textContent=(s.vid==='filvord'?'Филворд':'Поиск слов')+' – '+s.tema+' ('+w+' × '+h+')';
   $('words').innerHTML=s.zadanie.slova.map((q,i)=>'<li class="'+(s.found.includes(i)?'found':'')+'">'+escape(q.slovo)+(s.found.includes(i)?'<span class="filvord-sr">, найдено</span>':'')+'</li>').join('');
   $('selection').textContent=active.length?'Выделено: '+active.map(([x,y])=>a[y][x]).join(''):'Выделите слово.';
   $('progress').textContent='Найдено: '+s.found.length+' из '+s.zadanie.slova.length;
   $('hint').disabled=done();$('check').disabled=done()||!active.length;$('clear').disabled=!active.length;
   $('fact').hidden=!done()||!s.fakt;$('fact').textContent=s.fakt?'Факт по теме: '+s.fakt:'';
   if(done()){stop();status('Все слова найдены!');}
   updateTime();persist();
 }
 function newGame(){
   try{
     const theme=themeRows[Number($('theme').value)],vid=$('vid').value,age=$('age').value,n=Number($('size').value),diagonali=$('diag').checked,obratnye=$('back').checked;
     const r=zernoRng(seed()),q=vid==='filvord'?engine.sozdat(theme.slova,n,n,r):podborPoisk(theme.slova,n,n,r,age,engine,{napravleniya:{diagonali,obratnye}});
     stop();s=makeState(q,vid,theme,age,false,diagonali,obratnye);active=[];drag=null;status('В поле '+q.slova.length+' слов темы «'+theme.nazvanie+'».');settings();start();paint();
   }catch(e){status('Не получилось собрать поле. Выберите другой размер или тему. '+politeError(e));}
 }
 function selectCell(p,interpolate=false){if(done())return;
   if(interpolate&&s.vid==='filvord'&&active.length){const a=active[active.length-1],dx=p[0]-a[0],dy=p[1]-a[1];
     if(!dx||!dy){const n=Math.max(Math.abs(dx),Math.abs(dy));for(let i=1;i<=n;i++){const q=[a[0]+Math.sign(dx)*i,a[1]+Math.sign(dy)*i],next=prodlit(s.vid,active,q);if(next===active)break;active=next;}}else active=prodlit(s.vid,active,p);
   }else active=prodlit(s.vid,active,p);
   s.cursor=p;paint();
 }
 function finish(focus=false,quiet=false){
   if(!active.length||done())return false;
   const i=naytiSlovo(s.zadanie,active,s.found),word=active.map(([x,y])=>s.zadanie.bukvy[y][x]).join('');
   if(i<0){if(!quiet){const listed=s.zadanie.slova.some((q,j)=>!s.found.includes(j)&&(q.slovo===word||q.slovo===[...word].reverse().join('')));active=[];status(listed?'Это слово есть в списке, но выбраны другие клетки. Найдите его по пути, который не пересекается с остальными словами.':'Слово «'+word+'» не найдено. Попробуйте ещё раз.');paint(focus);}return false;}
   s.found.push(i);if(s.hint===i)s.hint=null;active=[];status('Найдено: '+s.zadanie.slova[i].slovo+'.');paint(focus);return true;
 }
 try{[engine,bank]=await Promise.all([deps.engine||import('./engine/filvord.js'),deps.bank?Promise.resolve(deps.bank):import('./engine/filvord-slova.js').then(m=>m.NABORY)]);}
 catch{status('Не удалось загрузить игру. Обновите страницу.');return;}
 $('age').value=AGES[0];$('vid').value='filvord';$('size').value='6';themes();rules('filvord');
 try{s=vosstanovit(localStorage.getItem(KEY));}catch{}
 if(s){settings();start();paint();}else newGame();
 $('age').onchange=()=>{themes();rules(s?.vid||$('vid').value);};$('theme').onchange=sizes;$('vid').onchange=()=>{sizes();rules(s?.vid||$('vid').value);};
 $('new').onclick=newGame;
 $('restart').onclick=()=>{if(!s)return;stop();s.found=[];s.hint=null;s.cursor=[0,0];s.ms=0;active=[];drag=null;status('');start();paint();};
 $('show-time').onchange=()=>{if(s){s.timer=$('show-time').checked;updateTime();persist();}};
 const grid=$('grid');
 const atPoint=e=>{const t=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-x]');return t&&grid.contains(t)?[Number(t.dataset.x),Number(t.dataset.y)]:null;};
 grid.addEventListener('pointerdown',()=>cel('play',{igra:'filvord'}),{once:true});
 grid.addEventListener('pointerdown',e=>{
   if(!s||done()||!e.isPrimary||e.button!==0)return;
   const p=atPoint(e);if(!p)return;e.preventDefault();
   drag={id:e.pointerId,start:p,prev:active, moved:false};
   try{grid.setPointerCapture(e.pointerId);}catch{}
   // Одиночное касание продолжает выбор; настоящий жест начинает новый маршрут.
   if(!active.length)active=[p];else active=prodlit(s.vid,active,p);
   s.cursor=p;paint(true);
 });
 grid.addEventListener('pointermove',e=>{
   if(!drag||drag.id!==e.pointerId)return;const p=atPoint(e);if(!p)return;
   if(!drag.moved&&!same(p,drag.start)){drag.moved=true;active=[drag.start];}
   if(drag.moved)selectCell(p,true);
 });
 grid.addEventListener('pointerup',e=>{
   if(!drag||drag.id!==e.pointerId)return;
   const p=atPoint(e),was=drag;drag=null;
   if(was.moved&&p)selectCell(p,true);
   if(was.moved)finish(false);
   else if(!finish(false,true)){status('');paint(true);}
 });
 grid.addEventListener('pointercancel',()=>{if(drag){drag=null;active=[];paint();}});
 grid.addEventListener('lostpointercapture',()=>{if(drag){drag=null;active=[];paint();}});
 grid.addEventListener('keydown',e=>{
   if(!s||!e.target.closest('[data-x]'))return;
   const p=s.cursor,w=s.zadanie.bukvy[0].length,h=s.zadanie.bukvy.length;
   const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
   if(d){e.preventDefault();const q=[Math.max(0,Math.min(w-1,p[0]+d[0])),Math.max(0,Math.min(h-1,p[1]+d[1]))];s.cursor=q;if(e.shiftKey){if(!active.length)active=[p];selectCell(q);}paint(true);return;}
   if(e.key===' '){e.preventDefault();selectCell(p);paint(true);return;}
   if(e.key==='Enter'){e.preventDefault();finish(true);return;}
   if(e.key==='Escape'){e.preventDefault();active=[];status('');paint(true);}
 });
 $('check').onclick=()=>finish(true);
 $('clear').onclick=()=>{active=[];status('');paint(true);};
 $('hint').onclick=()=>{if(!s||done())return;const remaining=s.zadanie.slova.map((_,i)=>i).filter(i=>!s.found.includes(i));s.hint=remaining.includes(s.hint)?remaining[(remaining.indexOf(s.hint)+1)%remaining.length]:remaining[0];s.cursor=s.zadanie.slova[s.hint].put[0];status('Первая буква слова «'+s.zadanie.slova[s.hint].slovo+'» выделена.');paint(true);};
 $('own-form').addEventListener('submit',e=>{
   e.preventDefault();
   try{const words=normalizovatSlova($('own').value),dims=razmeryDlyaSlov(words);
     if(!dims)throw new Error('В словах '+words.reduce((n,w)=>n+w.length,0)+' букв. Измените список так, чтобы они заполнили прямоугольник до 12 × 12.');
     const q=engine.sozdat(words,dims[0],dims[1],zernoRng(seed()));if(q.slova.length!==words.length)throw new Error('Не все слова вошли в поле.');
     stop();s=makeState(q,'filvord',null,$('age').value,true);active=[];drag=null;rules('filvord');status('Филворд со своими словами.');ownStatus('Готово: '+dims[0]+' × '+dims[1]+', слов '+words.length+'. Поле находится выше.');start();paint();$('grid').scrollIntoView({block:'nearest'});
   }catch(e){ownStatus(politeError(e));}
 });
 $('pdf').onclick=async()=>{
   if(!s)return;const current=s,button=$('pdf');button.disabled=true;status('Готовим PDF…');
   try{
     const [{listIzIgry},{savePdf}]=await Promise.all([deps.listEngine||import('./engine/filvord-list.js'),deps.save||import('./save-pdf.js')]);
     const title=(current.vid==='filvord'?'Филворд':'Поиск слов')+' – '+current.tema;
     const q=listIzIgry(current.zadanie,{vid:current.vid,tema:current.tema,vozrast:current.vozrast,na:1,napravleniya:{diagonali:current.diagonali,obratnye:current.obratnye}});
     await savePdf(await pdfFilvord(q.listy,title,deps),title+'.pdf',root);cel('download',{mode:'filvord',pages:q.listy.length});
     if(s===current)status('PDF подготовлен.');
   }catch(e){status('Не получилось собрать PDF. Попробуйте ещё раз.');}
   finally{button.disabled=false;}
 };
 // Просмотр и PDF используют один и тот же стабильный посев.
 let printEngine,printCache=null;
 const printStatus=t=>{$('print-status').textContent=t;};
 const printControls=['print-theme','print-count','print-na'];
 const invalidatePrint=()=>{printCache=null;$('preview').innerHTML='';printStatus('');};
 for(const id of printControls)$(id).onchange=invalidatePrint;
 const preparePrint=async()=>{
   if(!printEngine)throw new Error('Наборы для печати ещё загружаются.');
   const q=printEngine.GOTOVYE.find(k=>k.id===$('print-theme').value);
   const skolko=Number($('print-count').value),na=Number($('print-na').value);
   if(!q)throw new Error('Выберите набор.');
   const id=[q.id,skolko,na].join(':');
   if(printCache?.id===id)return printCache;
   let z=q.seed>>>0;
   const rnd=()=>((z=(Math.imul(z,1664525)+1013904223)>>>0)/4294967296);
   return printCache={id,title:q.nazvanie,result:printEngine.listyFilvord({...q,skolko,na},rnd)};
 };
 function printBusy(flag){for(const id of [...printControls,'print-view','print-download'])$(id).disabled=flag;}
 printBusy(true);
 Promise.resolve(deps.listEngine||import('./engine/filvord-list.js')).then(m=>{
   printEngine=m;$('print-theme').innerHTML=opt(m.GOTOVYE.map(q=>q.id),m.GOTOVYE.map(q=>q.nazvanie+' ('+q.vozrast+' лет)'));printBusy(false);
 }).catch(()=>printStatus('Не удалось загрузить наборы для печати.'));
 $('print-view').onclick=async()=>{
   printBusy(true);printStatus('Готовим просмотр…');
   try{const {result}=await preparePrint(),{vSvg}=await (deps.preview||import('./engine/list.js'));
     $('preview').innerHTML=result.listy.slice(0,Math.min(2,result.listovZadaniy)).map((l,i)=>'<li><svg role="img" aria-label="Лист задания '+(i+1)+'" viewBox="0 0 210 297">'+vSvg(l)+'</svg></li>').join('');
     printStatus('Листов с заданиями: '+result.listovZadaniy+'. Листов с ответами: '+result.listovOtvetov+'. На экране первые листы заданий.');
   }catch(e){printStatus(politeError(e));}
   finally{printBusy(false);}
 };
 $('print-download').onclick=async()=>{
   printBusy(true);printStatus('Готовим PDF…');
   try{const {result,title}=await preparePrint(),{savePdf}=await (deps.save||import('./save-pdf.js'));
     await savePdf(await pdfFilvord(result.listy,title,deps),title+'.pdf',root);cel('download',{mode:'filvord',pages:result.listy.length});printStatus('PDF подготовлен.');
   }catch(e){printStatus(politeError(e));}
   finally{printBusy(false);}
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();persist();}else start();});window.addEventListener('pagehide',()=>{stop();persist();});
 const interval=setInterval(()=>{if(!root.isConnected){clearInterval(interval);return;}updateTime();if(running)persist();},1000);
}
if(typeof document!=='undefined'){const mount=()=>{const root=document.getElementById('filvord');if(root)initFilvord(root);};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();}

