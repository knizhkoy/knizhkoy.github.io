import {LETTERS,normalize,inspect,fresh,loadProgress,selectWord,selectCell,putLetter,erase,reveal,result,lookup,wordCells} from './engine/skanv.js';
import {GRIDS} from './engine/skanv-setki.js';
import {arrowSVG,artSVG,layoutGrid} from './engine/skanv-list.js';
import {gotovo,schitaem} from './engine/zadachka.js';
import {savePdf} from './save-pdf.js';
const $=id=>document.getElementById('sk9-'+id),root=document.getElementById('skanv'),area=$('play'),board=$('grid'),viewport=$('viewport');
const KEY='kn-skanvordy-v1',defs=new Map(GRIDS.map(g=>[g.id,g])),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let states={},g=GRIDS[0],p=null,selectedCheck=false,blocked=false,broken=false,storageWarn=false,lastSaved=null,dict=null,lookupToken=0,searchResults=[],searchOffset=0;
try{lastSaved=localStorage.getItem(KEY);if(lastSaved){const a=JSON.parse(lastSaved);if(!a||a.version!==1||!a.states||!defs.has(a.active))broken=true;else{for(const [id,v] of Object.entries(a.states)){const z=defs.get(+id),r=z&&loadProgress(z,v);if(!r){broken=true;break;}states[id]=r;}if(!broken)g=defs.get(a.active);}}}catch{if(lastSaved)broken=true;else storageWarn=true;}
const make=g=>selectWord(g,fresh(g),0);
p=states[g.id]??make(g);states[g.id]=p;
function save(){
 if(blocked||broken)return;
 try{const old=localStorage.getItem(KEY);if(old!==lastSaved){blocked=true;showStorage();return;}states[g.id]=p;const s=JSON.stringify({version:1,active:g.id,states});localStorage.setItem(KEY,s);lastSaved=s;storageWarn=false;}catch{storageWarn=true;}showStorage();
}
function showStorage(){ $('storage').textContent=blocked?'Расклад изменился в другой вкладке. Обновите страницу.':broken?'Сохранение повреждено и не заменено. Нажмите «Начать заново», чтобы играть.':storageWarn?'Браузер не сохранил ответы. Не закрывайте вкладку.':'Ответы сохраняются в этом браузере.';}
function canEdit(){if(blocked||broken){showStorage();return false;}return true;}
function update(next,clear=true){if(!canEdit())return;p=next;states[g.id]=p;if(clear)selectedCheck=false;save();render();}
function render(){
 const info=inspect(g),r=result(g,p),w=g.words[p.word],cells=wordCells(g.w,g.h,w.q,w.dir,w.answer.length);
 $('question').textContent=w.full+' ('+w.answer.length+' букв)';
 $('progress').textContent='Заполнено: '+r.filled+' из '+r.total+' · '+g.w+' × '+g.h;
 if(r.won)$('result').textContent=p.revealed.length?'Сетка заполнена верно.':'Поздравляем! Все слова разгаданы.';
 board.style.setProperty('--skanv-cols',g.w);board.style.width=(p.zoom*100)+'%';viewport.classList.toggle('skanv-zoomed',p.zoom>1);
 board.innerHTML=Array.from({length:g.w*g.h},(_,i)=>{
  const q=info.questions.get(i),letter=g.letters[i]!=='.',cl=['skanv-cell',q!==undefined?'skanv-clue':letter?'skanv-letter':'skanv-picture'];
  if(i===w.q)cl.push('skanv-selected-clue');if(cells.includes(i))cl.push('skanv-selected-word');if(i===p.active)cl.push('skanv-current');if(p.revealed.includes(i))cl.push('skanv-revealed');if(selectedCheck&&r.wrong.includes(i))cl.push('skanv-wrong');
  if(q!==undefined){const a=g.words[q];return '<button type="button" class="'+cl.join(' ')+'" data-cell="'+i+'" aria-label="'+esc(a.full)+'"><span class="skanv-clue-text">'+esc(a.short)+'</span>'+arrowSVG(a.dir)+'</button>';}
  if(letter)return '<button type="button" class="'+cl.join(' ')+'" data-cell="'+i+'" aria-label="Строка '+(Math.floor(i/g.w)+1)+', столбец '+(i%g.w+1)+', '+(p.entries[i]||'пусто')+'">'+esc(p.entries[i])+'</button>';
  return '<span class="'+cl.join(' ')+'">'+artSVG(i)+'</span>';
 }).join('');
 $('zoom-in').disabled=p.zoom===2;$('zoom-out').disabled=p.zoom===1;
 $('letter').disabled=blocked;$('word').disabled=blocked;$('check').disabled=blocked;$('answers').disabled=blocked;
 showStorage();
}
function select(i){if(!canEdit())return;schitaem('skanv');$('result').textContent='';update(selectCell(g,p,i));}
function input(c){if(!canEdit())return;schitaem('skanv');$('result').textContent='';update(c==='⌫'?erase(g,p):putLetter(g,p,c));}
function focusCell(i){const a=board.querySelector('[data-cell="'+i+'"]');if(a){a.focus({preventScroll:true});if(p.zoom>1){const v=viewport.getBoundingClientRect(),r=a.getBoundingClientRect();if(r.left<v.left)viewport.scrollLeft+=r.left-v.left;else if(r.right>v.right)viewport.scrollLeft+=r.right-v.right;if(r.top<v.top)viewport.scrollTop+=r.top-v.top;else if(r.bottom>v.bottom)viewport.scrollTop+=r.bottom-v.bottom;}}}
board.addEventListener('click',e=>{const b=e.target.closest('[data-cell]');if(!b)return;const i=+b.dataset.cell;select(i);focusCell(i);});
$('keyboard').addEventListener('click',e=>{const b=e.target.closest('[data-letter]');if(b){input(b.dataset.letter);}});
area.addEventListener('keydown',e=>{
 if(e.target.tagName==='INPUT'||e.target.tagName==='SELECT'||e.target.tagName==='TEXTAREA')return;
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 const a=e.key.toUpperCase();
 if(LETTERS.includes(a)&&a.length===1){e.preventDefault();input(a);focusCell(p.active);}
 else if(e.key==='Backspace'||e.key==='Delete'){e.preventDefault();input('⌫');focusCell(p.active);}
 else if(['ArrowRight','ArrowLeft','ArrowDown','ArrowUp'].includes(e.key)&&e.target.closest('[data-cell]')){
  e.preventDefault();const i=+e.target.closest('[data-cell]').dataset.cell,d={ArrowRight:1,ArrowLeft:-1,ArrowDown:g.w,ArrowUp:-g.w}[e.key],j=i+d;
  if(j>=0&&j<g.letters.length&&((Math.abs(d)!==1)||Math.floor(j/g.w)===Math.floor(i/g.w))&&board.querySelector('[data-cell="'+j+'"]')){select(j);focusCell(j);}
 }
});
$('check').addEventListener('click',()=>{if(!canEdit())return;schitaem('skanv');selectedCheck=true;const r=result(g,p);$('result').textContent=r.won?'Все слова разгаданы.':'Верно '+r.correct+' из '+r.total+' клеток. Ошибки отмечены.';render();});
$('letter').addEventListener('click',()=>{if(!canEdit())return;schitaem('skanv');$('result').textContent='Открыта буква.';update(reveal(g,p));});
$('word').addEventListener('click',()=>{if(!canEdit())return;schitaem('skanv');$('result').textContent='Открыто слово.';update(reveal(g,p,false,true));});
$('answers').addEventListener('click',()=>{if(!canEdit()||!window.confirm('Точно показать все ответы?'))return;schitaem('skanv');$('result').textContent='Все ответы открыты.';update(reveal(g,p,true));});
function change(id){if(!canEdit())return;states[g.id]=p;g=defs.get(id)||GRIDS[0];p=states[g.id]??make(g);$('number').value=String(g.id);$('print-number').value=String(g.id);$('result').textContent='';selectedCheck=false;viewport.scrollTop=viewport.scrollLeft=0;save();render();}
$('number').addEventListener('change',()=>{schitaem('skanv');if(!canEdit()){$('number').value=String(g.id);return;}change(+$('number').value);});
$('restart').addEventListener('click',()=>{if(blocked)return;if(!broken&&p.entries.some(Boolean)&&!window.confirm('Точно очистить ответы этой сетки?'))return;schitaem('skanv');if(broken){states={};broken=false;}p=make(g);$('result').textContent='';update(p);});
const zooms=[1,1.25,1.5,2];$('zoom-in').addEventListener('click',()=>{schitaem('skanv');update({...p,zoom:zooms[Math.min(3,zooms.indexOf(p.zoom)+1)]});});
$('zoom-out').addEventListener('click',()=>{schitaem('skanv');update({...p,zoom:zooms[Math.max(0,zooms.indexOf(p.zoom)-1)]});});
let fallback=false,overflow='';
function full(on){fallback=on;area.classList.toggle('skanv-expanded',on);if(on){overflow=document.body.style.overflow;document.body.style.overflow='hidden';}else document.body.style.overflow=overflow;$('full').textContent=on?'Свернуть':'Во весь экран';}
$('full').addEventListener('click',async()=>{if(fallback){full(false);return;}if(document.fullscreenElement){await document.exitFullscreen?.();return;}try{if(area.requestFullscreen){await area.requestFullscreen();return;}}catch{}full(true);});
document.addEventListener('fullscreenchange',()=>{$('full').textContent=document.fullscreenElement===area?'Свернуть':'Во весь экран';});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&fallback)full(false);});
window.addEventListener('storage',e=>{if(e.key===KEY&&e.newValue!==lastSaved){blocked=true;showStorage();render();}});
window.addEventListener('pagehide',save);
// Словарь загружается только в момент поиска, без передачи введённых букв.
async function find(){
 const token=++lookupToken,pattern=$('pattern').value,lengthText=$('length').value.trim();
 if(!pattern.trim()&&!lengthText){$('find-result').textContent='Введите буквы с вопросительными знаками или длину слова.';$('find-list').replaceChildren();$('more').hidden=true;return;}
 if(lengthText&&(!/^\d+$/.test(lengthText)||+lengthText<1||+lengthText>16)){$('find-result').textContent='Введите целое число от 1 до 16.';$('find-list').replaceChildren();$('more').hidden=true;return;}
 const n=lengthText?+lengthText:0;
 try{if(!dict){$('find-result').textContent='Открываем словарь…';dict=(await import('./engine/skanv-slova.js')).DICTIONARY;}if(token!==lookupToken)return;
  const a=lookup(dict,pattern,n);if(a===null){$('find-result').textContent='Введите русские буквы и ?, длина от 1 до 16.';$('find-list').replaceChildren();$('more').hidden=true;return;}
  searchResults=a;searchOffset=0;$('find-list').replaceChildren();$('find-result').textContent='Найдено: '+a.length;more();
 }catch{$('find-result').textContent='Не получилось открыть словарь. Проверьте загрузку страницы.';}
}
function more(){const a=searchResults.slice(searchOffset,searchOffset+60);for(const e of a){const li=document.createElement('li'),b=document.createElement('b');b.textContent=e[0]+': ';li.append(b,document.createTextNode(e[2]));$('find-list').append(li);}searchOffset+=a.length;$('more').hidden=searchOffset>=searchResults.length;}
$('pattern').addEventListener('input',()=>{schitaem('skanv');find();});$('length').addEventListener('input',()=>{schitaem('skanv');find();});$('more').addEventListener('click',more);
// Резервный способ без fontkit: точный лист А4, растр 300 dpi, шрифт из локальных TTF.
async function rasterPdf(pages,a,b){
 const {PDFDocument}=await import('../vendor/pdf-lib.esm.min.js'),doc=await PDFDocument.create(),scale=300/25.4;
 if(typeof FontFace==='function'){const fonts=[new FontFace('SkanvPT',a.buffer,{weight:'400'}),new FontFace('SkanvPT',b.buffer,{weight:'700'})];await Promise.all(fonts.map(async f=>{try{document.fonts.add(await f.load());}catch{}}));}
 for(const parts of pages){
  const cv=document.createElement('canvas');cv.width=Math.round(210*scale);cv.height=Math.round(297*scale);const ctx=cv.getContext('2d');
  ctx.fillStyle='#fff';ctx.fillRect(0,0,cv.width,cv.height);ctx.scale(scale,scale);ctx.lineCap='round';ctx.lineJoin='round';
  for(const q of parts){if(q.d){ctx.save();ctx.translate(q.m[0],q.m[1]);ctx.scale(q.m[2],q.m[2]);const p=new Path2D(q.d);if(q.fill&&q.fill!=='none'){ctx.fillStyle=q.fill;ctx.fill(p);}if(q.stroke){ctx.strokeStyle=q.stroke;ctx.lineWidth=q.lw/Math.abs(q.m[2]);ctx.stroke(p);}ctx.restore();}
   else{ctx.fillStyle=q.c||'#222';ctx.font=(q.sleva&&!q.zhirno?'400':'700')+' '+q.size+'px SkanvPT, sans-serif';ctx.textAlign=q.sleva?'left':'center';ctx.textBaseline='alphabetic';ctx.fillText(q.t,q.x,q.y);}}
  const img=await doc.embedPng(cv.toDataURL('image/png')),mm=72/25.4,page=doc.addPage([210*mm,297*mm]);page.drawImage(img,{x:0,y:0,width:210*mm,height:297*mm});
 }return doc.save();
}
$('print').addEventListener('click',async()=>{const z=defs.get(+$('print-number').value);if(!z)return;const btn=$('print');btn.disabled=true;$('print-result').textContent='Готовим два листа…';
 try{const [a,b]=await Promise.all([fetch('../../fonts/PTSans-Regular.ttf'),fetch('../../fonts/PTSans-Bold.ttf')]);if(!a.ok||!b.ok)throw Error('font');
  const fonts=[new Uint8Array(await a.arrayBuffer()),new Uint8Array(await b.arrayBuffer())],pages=[layoutGrid(z),layoutGrid(z,{answer:true})];let bytes;
  try{const {listyPdf}=await import('./engine/list-pdf.js');bytes=await listyPdf(pages,fonts,'Сканворд № '+z.id);}catch{bytes=await rasterPdf(pages,...fonts);}
  savePdf(bytes,'skanvord-'+z.id+'.pdf',btn);$('print-result').textContent='Два листа готовы: сетка и ответы.';
 }catch{$('print-result').textContent='Не удалось собрать PDF. Попробуйте ещё раз после загрузки шрифтов.';}finally{btn.disabled=false;}
});
$('number').value=String(g.id);$('print-number').value=String(g.id);render();save();gotovo('skanv');
