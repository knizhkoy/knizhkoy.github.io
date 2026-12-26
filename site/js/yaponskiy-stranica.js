// site/js/yaponskiy-stranica.js: <div id="yaponskiy"></div> и css/yaponskiy.css.
// Игра, свои рисунки и PDF работают на устройстве. Общая аналитика не получает содержимое.
const cel = (n, p) => import('./stats.js').then((m) => m.goal(n, p)).catch(() => {});
const SIZES=[5,10,15,20], OWN=[5,10,15], KEY='yaponskiy-v1', MAXTIME=365*86400000;
const mat=(n,v=null)=>Array.from({length:n},()=>Array(n).fill(v));
const copy=a=>a.map(r=>r.slice());
const inRange=(i,n)=>Number.isInteger(i)&&i>=0&&i<n;
const validMatrix=(p,n,unknown=true)=>Array.isArray(p)&&p.length===n&&p.every(r=>Array.isArray(r)&&r.length===n&&r.every(v=>v===0||v===1||(unknown&&v===null)));
const runs=a=>{const out=[];let k=0;for(const v of a){if(v===1)k++;else if(k){out.push(k);k=0;}}if(k)out.push(k);return out;};
const equals=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
export const sovpadaet=(line,clue)=>equals(runs(line),clue);
export function sobran(p,stroki,stolbcy){return p.every((r,i)=>sovpadaet(r,stroki[i]))&&stolbcy.every((c,x)=>sovpadaet(p.map(r=>r[x]),c));}
export const sleduyushaya=(v,tool='brush')=>tool==='cross'?(v===null?0:v===0?1:null):(v===null?1:v===1?0:null);
const validCell=(r,c,n)=>inRange(r,n)&&inRange(c,n);
const validHistory=(history,n)=>Array.isArray(history)&&history.length<=100&&history.every(p=>validMatrix(p,n));
export function vosstanovit(raw){
 try{
   const q=typeof raw==='string'?JSON.parse(raw):raw;
   if(!q||q.version!==1||!SIZES.includes(q.n)||!validMatrix(q.answer,q.n,false)||!validMatrix(q.pole,q.n)||!validHistory(q.history,q.n)||typeof q.custom!=='boolean'||typeof q.revealed!=='boolean'||typeof q.gotovo!=='boolean'||!['brush','cross'].includes(q.tool)||!validCell(q.y,q.x,q.n)||!Number.isFinite(q.ms)||q.ms<0||q.ms>MAXTIME||typeof q.timer!=='boolean'||!Number.isInteger(q.id)||q.id<0)return null;
   if(q.custom&&!OWN.includes(q.n))return null;
   const {version,n,custom,revealed,gotovo,tool,y,x,ms,timer,id}=q;
   return {version,n,custom,revealed,gotovo,tool,y,x,ms,timer,id,answer:copy(q.answer),pole:copy(q.pole),history:q.history.map(copy)};
 }catch{return null;}
}
export function novayaPartiya(answer,id=0,custom=false){
 const n=answer.length;if(!SIZES.includes(n)||!validMatrix(answer,n,false))throw new Error('Неподходящий размер рисунка.');
 return {version:1,n,id,custom,answer:copy(answer),pole:mat(n),history:[],tool:'brush',timer:true,ms:0,x:0,y:0,revealed:false,gotovo:false};
}
export function izmenit(s,changes,record=true){
 if(s.gotovo||s.revealed)return s;
 const pole=copy(s.pole);let changed=false;
 for(const {stroka:y,stolbec:x,znachenie:v} of changes)if(validCell(y,x,s.n)&&(v===null||v===0||v===1)&&pole[y][x]!==v){pole[y][x]=v;changed=true;}
 if(!changed)return s;
 return {...s,pole,history:record?[...s.history,copy(s.pole)].slice(-100):s.history};
}
export function otmena(s){if(!s.history.length||s.gotovo||s.revealed)return s;return {...s,pole:copy(s.history[s.history.length-1]),history:s.history.slice(0,-1)};}
export function promezhutok(a,b){
 const dy=b[0]-a[0],dx=b[1]-a[1],n=Math.max(Math.abs(dx),Math.abs(dy));if(!n)return [a.slice()];
 return Array.from({length:n+1},(_,i)=>[Math.round(a[0]+dy*i/n),Math.round(a[1]+dx*i/n)]);
}
export function sekundy(ms){const s=Math.floor(Math.max(0,ms)/1000);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');}
export function zernoRng(seed){let a=Number(seed)>>>0;return ()=>{a=(a+0x6d2b79f5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};}
const seed=()=>Math.floor(Math.random()*4294967296);
const escape=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const opt=(a,labels=a)=>a.map((v,i)=>'<option value="'+escape(v)+'">'+escape(labels[i])+'</option>').join('');
const select=(id,label,options)=>'<label>'+label+' <select id="jp-'+id+'">'+options+'</select></label>';
const button=(id,t,p=false)=>'<button type="button" class="btn'+(p?' primary':'')+'" id="jp-'+id+'">'+t+'</button>';
function markup(){
 const sizes=opt(SIZES,SIZES.map(n=>n+' × '+n));
 return '<section class="japan-panel" aria-labelledby="jp-title"><h2 id="jp-title">Решать онлайн</h2><div class="japan-vybor">'+select('size','Размер',sizes)+select('picture','Рисунок','')+'</div>'
 +'<div class="japan-actions">'+button('brush','Кисть')+button('cross','Крестик')+button('pan','Прокручивать поле')+'</div><p class="hint" id="jp-help">Нажмите клетку: закрасить, поставить крестик, очистить. Ведите пальцем по клеткам. Для прокрутки большого поля включите режим прокрутки.<span class="klav"> Клавиатура: стрелки, пробел и X (крестик).</span></p>'
 +'<div class="japan-time"><label><input id="jp-showtime" type="checkbox" checked> Показывать время</label><span id="jp-time" aria-live="off"></span></div>'
 +'<div id="jp-wrap" class="japan-wrap"><div id="jp-grid" class="japan-grid" role="grid" aria-label="Японский кроссворд" aria-describedby="jp-help"></div></div>'
 +'<div class="japan-actions">'+button('undo','Отменить')+button('hint','Подсказка')+button('check','Проверить')+button('restart','Начать заново')+button('answer','Показать ответ')+'</div><p id="jp-status" role="status" class="japan-status"></p>'
 +'<div id="jp-result" class="japan-result" hidden><p id="jp-result-name"></p>'+button('next','Следующий',true)+'</div></section>'
 +'<section class="japan-panel" aria-labelledby="jp-own-title"><h2 id="jp-own-title">Свой кроссворд</h2><div class="japan-vybor">'+select('own-size','Размер',opt(OWN,OWN.map(n=>n+' × '+n)))+'</div><p class="hint" id="jp-own-help">Нарисуйте картинку клетками. Числа появятся автоматически. Программа проверит, есть ли у кроссворда единственное решение. Рисунок не отправляется с устройства.</p>'
 +'<div class="japan-actions">'+button('own-pan','Прокручивать поле')+button('own-clear','Очистить')+'</div><div id="jp-own-wrap" class="japan-wrap"><div id="jp-own-grid" class="japan-grid" role="grid" aria-label="Свой рисунок" aria-describedby="jp-own-help"></div></div>'
 +'<div class="japan-actions">'+button('own-analyze','Проверить единственность')+button('own-pdf','Скачать лист')+button('own-play','Решать здесь',true)+'</div><p id="jp-own-status" role="status" class="japan-status"></p></section>'
 +'<section class="japan-panel" aria-labelledby="jp-print-title"><h2 id="jp-print-title">Печатные листы</h2><form id="jp-form"><div class="japan-vybor">'+select('print-size','Размер',sizes)+select('count','Сколько рисунков',opt([1,2,3,4]))+'</div><label class="japan-check"><input id="jp-answers" type="checkbox" checked> Добавить ответы</label><div class="japan-actions">'+button('renew','Другие рисунки')+'<button type="submit" class="btn primary">Скачать PDF</button></div></form><p id="jp-print-status" role="status" class="japan-status"></p><div id="jp-preview" class="japan-preview"></div></section>';
}
export async function pdfYaponskiy(listy,title,deps={}){
 try{const [{listyPdf},{shrift}]=await Promise.all([deps.pdf||import('./engine/list-pdf.js'),deps.font||import('./engine/holst.js')]);return await listyPdf(listy,await Promise.all([shrift('Regular'),shrift('Bold')]),title);}
 catch(first){try{const [{PDFDocument},{holst}]=await Promise.all([deps.pdfLib||import('../vendor/pdf-lib.esm.min.js'),deps.canvas||deps.font||import('./engine/holst.js')]);const doc=await PDFDocument.create(),k=72/25.4;doc.setTitle(title);for(const list of listy){const canvas=await holst(list,{okno:[0,0,210,297],k:200/25.4,vid:q=>({vnutri:q.c||'#222222'}),fon:'#fff'});try{const png=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('Не удалось сохранить изображение.')),'image/png'));const image=await doc.embedPng(await png.arrayBuffer());doc.addPage([210*k,297*k]).drawImage(image,{x:0,y:0,width:210*k,height:297*k});}finally{canvas.width=canvas.height=1;}}return doc.save();}catch(e){throw new Error('Не удалось собрать PDF. '+(e.message||first.message));}}
}
export async function initYaponskiy(root,deps={}){
 if(!root||root.dataset.japanInit)return;root.dataset.japanInit='1';root.classList.add('ym-hide-content');root.innerHTML=markup();
 const $=id=>root.querySelector('#jp-'+id),status=t=>{$('status').textContent=t;},ownStatus=t=>{$('own-status').textContent=t;},printStatus=t=>{$('print-status').textContent=t;};
 let engine,listEngine,vSvg,s=null,clues=null,running=0,own=mat(5,0),ownCursor=[0,0],ownAnalysis=null,pan=false,ownPan=false,printSeed=seed(),printed=null,printRun=0;
 const read=()=>{try{return vosstanovit(localStorage.getItem(KEY));}catch{return null;}};
 const elapsed=()=>Math.min(MAXTIME,s.ms+(running?Math.max(0,Date.now()-running):0));
 const persist=()=>{if(s)try{localStorage.setItem(KEY,JSON.stringify({...s,ms:elapsed()}));}catch{}};
 const stop=()=>{if(s&&running)s.ms=elapsed();running=0;};
 const start=()=>{if(s&&!s.gotovo&&!s.revealed&&!document.hidden&&!running)running=Date.now();};
 const updateTime=()=>{if(!s)return;$('time').textContent=sekundy(elapsed());$('time').hidden=!s.timer;};
 const names=n=>engine.KARTINKI.map((p,id)=>({p,id})).filter(q=>q.p.razmer===n);
 function pictureOptions(n,id){
   const a=names(n);$('picture').innerHTML=opt(a.map(q=>q.id),a.map((_,i)=>'Рисунок '+(i+1)));if(id==='custom'){$('picture').insertAdjacentHTML('afterbegin','<option value="custom" disabled>Свой рисунок</option>');$('picture').value='custom';}else if(a.some(q=>q.id===id))$('picture').value=id;
 }
 const labelClue=a=>a.length?a.join(', '):'0';
 function drawGrid(grid,pole,nums,cursor,mode,editable=true,errors=new Set(),ambiguous=new Set(),unverified=new Set()){
   const n=pole.length,left=mode==='own'?Math.ceil(n/2):Math.max(1,...nums.stroki.map(r=>r.length)),top=mode==='own'?Math.ceil(n/2):Math.max(1,...nums.stolbcy.map(r=>r.length));
   const signature=n+'-'+left+'-'+top;
   grid.dataset.size=String(n);grid.style.setProperty('--n',String(n));grid.style.setProperty('--left',String(left));grid.style.setProperty('--top',String(top));
   grid.setAttribute('aria-rowcount',String(n+1));grid.setAttribute('aria-colcount',String(n+1));
   if(grid.dataset.signature!==signature){
     grid.dataset.signature=signature;
     grid.innerHTML='<div role="row" class="japan-head"><div role="columnheader" class="japan-corner" aria-label="Подсказки"></div>'+Array.from({length:n},(_,x)=>'<div data-head-x="'+x+'" role="columnheader" class="japan-cnums"></div>').join('')+'</div>'+Array.from({length:n},(_,y)=>'<div role="row" class="japan-row"><div data-head-y="'+y+'" role="rowheader" class="japan-rnums"></div>'+Array.from({length:n},(_,x)=>'<div data-y="'+y+'" data-x="'+x+'" role="gridcell" class="japan-cell"></div>').join('')+'</div>').join('');
   }
   for(let y=0;y<n;y++){const head=grid.querySelector('[data-head-y="'+y+'"]'),line=nums.stroki[y];head.textContent=line.length?line.join(' '):'0';head.setAttribute('aria-label','ряд '+(y+1)+', числа '+labelClue(line));head.classList.toggle('done',mode==='play'&&sovpadaet(pole[y],line));head.classList.toggle('h5',(y+1)%5===0&&y<n-1);}
   for(let x=0;x<n;x++){const head=grid.querySelector('[data-head-x="'+x+'"]'),line=nums.stolbcy[x];head.innerHTML=(line.length?line:[0]).map(v=>'<span>'+v+'</span>').join('');head.setAttribute('aria-label','столбец '+(x+1)+', числа '+labelClue(line));head.classList.toggle('done',mode==='play'&&sovpadaet(pole.map(r=>r[x]),line));head.classList.toggle('v5',(x+1)%5===0&&x<n-1);}
   for(const cell of grid.querySelectorAll('[data-x][data-y]')){
     const y=Number(cell.dataset.y),x=Number(cell.dataset.x),v=pole[y][x],k=y*n+x;
     cell.classList.toggle('black',v===1);cell.classList.toggle('cross',mode==='play'&&v===0);cell.classList.toggle('wrong',errors.has(k));cell.classList.toggle('ambiguous',ambiguous.has(k));cell.classList.toggle('unverified',unverified.has(k));
     cell.classList.toggle('v5',(x+1)%5===0&&x<n-1);cell.classList.toggle('h5',(y+1)%5===0&&y<n-1);
     cell.tabIndex=y===cursor[0]&&x===cursor[1]?0:-1;cell.setAttribute('aria-readonly',String(!editable));cell.setAttribute('aria-label','ряд '+(y+1)+' (числа '+labelClue(nums.stroki[y])+'), столбец '+(x+1)+' (числа '+labelClue(nums.stolbcy[x])+'), '+(v===1?'закрашено':mode==='play'&&v===0?'крестик':mode==='play'?'не отмечено':'пусто')+(errors.has(k)?', неверно':'')+(ambiguous.has(k)?', неоднозначно':'')+(unverified.has(k)?', не проверено':''));
   }
 }
 const focus=(grid,y,x)=>grid.querySelector('[data-y="'+y+'"][data-x="'+x+'"]')?.focus({preventScroll:true});
 let wrong=new Set();
 function paint(f=false){
   if(!s)return;const complete=s.gotovo||s.revealed;
   drawGrid($('grid'),s.pole,clues,[s.y,s.x],'play',!complete,wrong);$('grid').classList.toggle('completed',complete);
   $('brush').setAttribute('aria-pressed',String(s.tool==='brush'));$('cross').setAttribute('aria-pressed',String(s.tool==='cross'));$('pan').setAttribute('aria-pressed',String(pan));$('wrap').classList.toggle('pan',pan);
   $('undo').disabled=complete||!s.history.length;$('hint').disabled=complete;$('check').disabled=complete;$('answer').disabled=complete;
   $('showtime').checked=s.timer;$('result').hidden=!complete;$('next').hidden=s.custom;
   if(complete){const title=s.custom?'Ваш рисунок':engine.KARTINKI[s.id]?.nazvanie||'Рисунок';$('result-name').textContent=(s.revealed?'Ответ: ':'Готово! ')+title+(s.revealed?'':'. Время: '+sekundy(s.ms)+'.');}
   if(f)focus($('grid'),s.y,s.x);updateTime();persist();
 }
 function complete(){
   if(!s.gotovo&&!s.revealed&&sobran(s.pole,clues.stroki,clues.stolbcy)){stop();s.gotovo=true;wrong.clear();status('Кроссворд решён!');return true;}return false;
 }
 function newGame(id=Number($('picture').value)){
   const q=engine.KARTINKI[id];if(!q)return;stop();const timer=s?s.timer:true;s=novayaPartiya(q.kartinka,id);s.timer=timer;clues=engine.cifry(s.answer);wrong.clear();pan=false;$('size').value=s.n;pictureOptions(s.n,id);$('wrap').scrollLeft=0;start();status('');paint();
 }
 function ownPaint(f=false){
   const n=own.length,ambiguous=new Set((ownAnalysis?.neodnoznachnye||[]).map(p=>p.stroka*n+p.stolbec)),unverified=new Set((ownAnalysis?.neproverennye||[]).map(p=>p.stroka*n+p.stolbec));
   drawGrid($('own-grid'),own,engine.cifry(own),ownCursor,'own',true,new Set(),ambiguous,unverified);$('own-wrap').classList.toggle('pan',ownPan);$('own-pan').setAttribute('aria-pressed',String(ownPan));if(f)focus($('own-grid'),...ownCursor);
 }
 function ownChanged(){ownAnalysis=null;ownStatus('');}
 function analyzeOwn(){
   const a=engine.cifry(own);ownAnalysis=engine.analiz?engine.analiz(a.stroki,a.stolbcy):engine.reshit(a.stroki,a.stolbcy);
   const q=ownAnalysis;let t=q.status==='reshen'?'У кроссворда ровно одно решение.':q.status==='neskolko'?'У кроссворда несколько решений.':q.status==='net'?'У кроссворда нет решения.':'Не удалось установить единственность в пределах проверки.';
   if(q.neodnoznachnye?.length)t+=' Спорные клетки отмечены: '+q.neodnoznachnye.map(p=>'ряд '+(p.stroka+1)+', столбец '+(p.stolbec+1)).join('; ')+'.';
   if(q.neproverennye?.length)t+=' Клетки с незавершённой проверкой отмечены отдельно. Их '+q.neproverennye.length+'.';
   ownStatus(t);ownPaint();return q;
 }
 try{engine=deps.engine||await import('./engine/yaponskiy.js');}catch{status('Не удалось загрузить игру. Обновите страницу.');return;}
 $('size').value='10';pictureOptions(10);s=read();
 if(s){
   clues=engine.cifry(s.answer);const entry=engine.KARTINKI[s.id],valid=s.custom||entry&&entry.razmer===s.n&&entry.kartinka.every((r,y)=>equals(r,s.answer[y]));
   if(!valid||s.gotovo!==sobran(s.pole,clues.stroki,clues.stolbcy)||s.revealed&&s.pole.some((r,y)=>!equals(r,s.answer[y])))s=null;
 }
 if(s){$('size').value=s.n;pictureOptions(s.n,s.custom?'custom':s.id);start();paint();}else newGame();
 ownPaint();
 $('size').onchange=()=>{pictureOptions(Number($('size').value));newGame();};$('picture').onchange=()=>newGame();
 $('brush').onclick=()=>{s.tool='brush';pan=false;paint();};$('cross').onclick=()=>{s.tool='cross';pan=false;paint();};$('pan').onclick=()=>{pan=!pan;paint();};
 $('showtime').onchange=()=>{s.timer=$('showtime').checked;updateTime();persist();};
 $('restart').onclick=()=>{stop();const q=novayaPartiya(s.answer,s.id,s.custom);q.timer=s.timer;s=q;wrong.clear();start();status('');paint(true);};
 $('undo').onclick=()=>{s=otmena(s);wrong.clear();status('');paint(true);};
 $('hint').onclick=()=>{
   try{const q=engine.podskazka(s.pole,clues.stroki,clues.stolbcy);
     if(q.status!=='podskazka'||!q.izmeneniya.length){status(q.poyasnenie);return;}
     const p=q.izmeneniya[0];s=izmenit(s,[p]);s.y=p.stroka;s.x=p.stolbec;wrong.clear();
     status('В '+(q.napravlenie==='stroka'?'ряду ':'столбце ')+(q.nomer+1)+' эта клетка '+(p.znachenie===1?'закрашена':'пуста')+' при каждом допустимом расположении. '+q.poyasnenie);complete();paint(true);
   }catch(e){status(e.message);}
 };
 $('check').onclick=()=>{
   if(complete()){paint();return;}
   wrong.clear();
   if(s.custom){const q=engine.podskazka(s.pole,clues.stroki,clues.stolbcy);status(q.status==='protivorechie'?q.poyasnenie:'Пока нет противоречий в отдельных рядах и столбцах. Проверьте остальные клетки.');}
   else{for(let y=0;y<s.n;y++)for(let x=0;x<s.n;x++)if(s.pole[y][x]!==null&&s.pole[y][x]!==s.answer[y][x])wrong.add(y*s.n+x);status(wrong.size?'Есть неверные клетки. Они отмечены.':'Отмеченные клетки верны. Продолжайте.');}
   paint(true);
 };
 $('answer').onclick=()=>{stop();s.pole=copy(s.answer);s.revealed=true;s.gotovo=true;wrong.clear();status(s.custom?'Один возможный рисунок.':'Ответ показан.');paint();};
 $('next').onclick=()=>{const a=names(s.n),i=a.findIndex(q=>q.id===s.id);newGame(a[(i+1)%a.length].id);};
 $('own-size').onchange=()=>{own=mat(Number($('own-size').value),0);ownCursor=[0,0];ownChanged();ownPaint();};$('own-clear').onclick=()=>{own=mat(own.length,0);ownChanged();ownPaint();};$('own-pan').onclick=()=>{ownPan=!ownPan;ownPaint();};
 $('own-analyze').onclick=()=>{try{analyzeOwn();}catch(e){ownStatus(e.message);}};
 $('own-play').onclick=()=>{try{const q=analyzeOwn();if(q.status==='net'||!own.some(r=>r.includes(1))){ownStatus($('own-status').textContent+' Сначала нарисуйте хотя бы одну клетку.');return;}stop();const timer=s?s.timer:true;s=novayaPartiya(own,0,true);s.timer=timer;clues=engine.cifry(s.answer);wrong.clear();pan=false;$('size').value=s.n;pictureOptions(s.n,'custom');$('wrap').scrollLeft=0;start();status(q.status==='reshen'?'Решите свой кроссворд.':'Можно найти любой рисунок, который соответствует числам. Единственность не подтверждена.');paint();$('wrap').scrollIntoView({block:'nearest'});}catch(e){ownStatus(e.message);}};
 function bindGrid(grid,mode){
   let drag=null;
   const get=()=>mode==='own'?own:s.pole;
   const locked=()=>mode==='play'&&(s.gotovo||s.revealed||pan)||mode==='own'&&ownPan;
   const at=e=>{const cell=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-y][data-x]');return cell&&grid.contains(cell)?[Number(cell.dataset.y),Number(cell.dataset.x)]:null;};
   const cursor=p=>{if(mode==='own')ownCursor=p;else{s.y=p[0];s.x=p[1];}};
   const render=f=>mode==='own'?ownPaint(f):paint(f);
   const apply=(points,v,record)=>{
     if(mode==='own'){points.forEach(([y,x])=>own[y][x]=v);ownChanged();}
     else{s=izmenit(s,points.map(([y,x])=>({stroka:y,stolbec:x,znachenie:v})),record);wrong.clear();status('');}
   };
   grid.addEventListener('pointerdown',()=>cel('play',{igra:'yaponskiy'}),{once:true});
 grid.addEventListener('pointerdown',e=>{
     if(!e.isPrimary||e.button!==0||locked())return;const p=at(e);if(!p)return;e.preventDefault();
     const old=get()[p[0]][p[1]],v=mode==='own'?1-old:sleduyushaya(old,s.tool);
     drag={id:e.pointerId,previous:p,v,seen:new Set([p.join(',')])};try{grid.setPointerCapture(e.pointerId);}catch{}
     apply([p],v,true);cursor(p);render(true);
   });
   const move=e=>{if(!drag||drag.id!==e.pointerId)return;const p=at(e);if(!p)return;const fresh=promezhutok(drag.previous,p).filter(q=>{const k=q.join(',');if(drag.seen.has(k))return false;drag.seen.add(k);return true;});drag.previous=p;if(fresh.length){apply(fresh,drag.v,false);cursor(p);render(false);}};
   grid.addEventListener('pointermove',move);
   const end=()=>{if(!drag)return;drag=null;if(mode==='play')complete();render(false);};
   grid.addEventListener('pointerup',e=>{move(e);end();});grid.addEventListener('pointercancel',end);grid.addEventListener('lostpointercapture',end);
   grid.addEventListener('keydown',e=>{
     const t=e.target.closest('[data-y][data-x]');if(!t)return;const y=Number(t.dataset.y),x=Number(t.dataset.x),n=get().length,d={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[e.key];
     if(d){e.preventDefault();const p=[Math.min(n-1,Math.max(0,y+d[0])),Math.min(n-1,Math.max(0,x+d[1]))];cursor(p);render(true);grid.querySelector('[data-y="'+p[0]+'"][data-x="'+p[1]+'"]').scrollIntoView({block:'nearest',inline:'nearest'});return;}
     if([' ','x','X','х','Х'].includes(e.key)&&!locked()){e.preventDefault();const v=get()[y][x],z=mode==='own'?1-v:e.key===' '?sleduyushaya(v,s.tool):v===0?null:0;cursor([y,x]);apply([[y,x]],z,true);if(mode==='play')complete();render(true);}
   });
 }
 bindGrid($('grid'),'play');bindGrid($('own-grid'),'own');
 async function saveLists(listy,title){const {savePdf}=await(deps.save||import('./save-pdf.js'));const r=await savePdf(await pdfYaponskiy(listy,title,deps),title+'.pdf',root);cel('download',{mode:'yaponskiy',pages:listy.length});return r;}
 async function getList(){return listEngine||(listEngine=deps.listEngine||await import('./engine/yaponskiy-list.js'));}
 // Интеграция с list module: функции получают именно текущий рисунок и набор.
 $('own-pdf').onclick=async()=>{const btn=$('own-pdf');btn.disabled=true;try{const q=analyzeOwn();if(q.status==='net')return;const l=await getList();const result=l.listySvoj({kartinka:copy(own),otvety:true});await saveLists(result,'Свой японский кроссворд');ownStatus($('own-status').textContent+' PDF подготовлен.');}catch(e){ownStatus('Не получилось собрать PDF. '+e.message);}finally{btn.disabled=false;}};
 $('print-size').value='10';$('count').value='2';
 async function preview(){
   const id=++printRun;printed=null;$('preview').innerHTML='';printStatus('Готовим листы…');
   try{const l=await getList();vSvg=vSvg||deps.vSvg||(await import('./engine/list.js')).vSvg;const p={razmer:Number($('print-size').value),skolko:Number($('count').value),otvety:$('answers').checked};const rng=zernoRng(printSeed),nomera=names(p.razmer).map(q=>q.id);for(let i=nomera.length-1;i>0;i--){const j=Math.floor(rng()*(i+1)),a=nomera[i];nomera[i]=nomera[j];nomera[j]=a;}const q=l.listyYaponskiy({razmer:p.razmer,nomera:nomera.slice(0,p.skolko),otvety:p.otvety});if(id!==printRun)return;printed=q;
     $('preview').innerHTML=q.slice(0,Math.min(2,p.skolko)).map((a,i)=>'<svg viewBox="0 0 210 297" role="img" aria-label="Лист '+(i+1)+'">'+vSvg(a)+'</svg>').join('');printStatus('Листов: '+q.length+'.');
   }catch(e){if(id===printRun)printStatus('Не удалось собрать листы. '+e.message);}
 }
 $('form').addEventListener('change',preview);$('renew').onclick=()=>{printSeed=seed();preview();};
 $('form').addEventListener('submit',async e=>{e.preventDefault();if(!printed){printStatus('Дождитесь предпросмотра.');return;}const btn=$('form').querySelector('[type=submit]'),q=printed;btn.disabled=true;try{await saveLists(q,'Японские кроссворды');printStatus('PDF подготовлен.');}catch{printStatus('Не получилось собрать PDF. Попробуйте ещё раз.');}finally{btn.disabled=false;}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();persist();}else start();});window.addEventListener('pagehide',()=>{stop();persist();});
 const interval=setInterval(()=>{if(!root.isConnected){clearInterval(interval);return;}updateTime();if(running)persist();},1000);
 preview();
}
if(typeof document!=='undefined'){const mount=()=>{const root=document.getElementById('yaponskiy');if(root)initYaponskiy(root);};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();}

