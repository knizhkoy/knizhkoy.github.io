// Страница «Формулы сокращённого умножения». Все вычисления локально.
import {FORMULY,reshit} from './engine/fsu.js';
import {listyFsu,zadaniyaFsu,VIDY_FSU} from './engine/fsu-list.js';
import {vSvg,cvetBukv} from './engine/list.js';
import {trenazher} from './engine/trenazher.js';


const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const option=(v,t,selected=false)=>'<option value="'+esc(v)+'"'+(selected?' selected':'')+'>'+esc(t)+'</option>';
const modes=[['auto','Разобрать автоматически'],['raskryt','Раскрыть скобки'],['razlozhit','Разложить на множители']];
const examples=['(2x+3)^2','(a−5b)(a+5b)','x^2−49','8a^3+27','x^2+10x+25','(x−y+2)^2','x^5−32','51²','98·102'];
const textSteps=r=>r.shagi.map((s,i)=>(i+1)+'. '+s.chto+'\n'+s.stroki.join('\n')+'\n'+s.poyasnenie).join('\n\n');
export function solveUI(input,mode){return reshit(input,mode);}
export function renderSolution(r){
 return '<p class="fsu-answer"><b>Ответ:</b> '+esc(r.otvet)+'</p><p class="fsu-formula-name">'+esc(r.formula?r.nazvanie:'Формула сокращённого умножения не распознана')+'</p>'+
 '<ol class="fsu-steps">'+r.shagi.map(s=>'<li><b>'+esc(s.chto)+'</b>'+s.stroki.map(t=>'<p class="fsu-math">'+esc(t)+'</p>').join('')+'<p class="hint">'+esc(s.poyasnenie)+'</p></li>').join('')+'</ol>'+
 '<p><b>Запись в тетрадь</b></p><div class="fsu-notebook">'+r.zapis.map(t=>'<p>'+esc(t)+'</p>').join('')+'</div>';
}
function formulaTable(){
 return '<table class="fsu-table"><thead><tr><th>Название и запись</th><th>Как прочитать</th><th>Пример</th><th>Частая ошибка</th></tr></thead><tbody>'+
 FORMULY.map(q=>'<tr><td data-head="Формула"><b>'+esc(q.nazvanie)+'</b><div class="fsu-math">'+esc(q.zapis)+'</div><small>'+esc(q.uroven)+'</small></td><td data-head="Как прочитать">'+esc(q.slovami)+'</td><td data-head="Пример">'+esc(q.primer)+'</td><td data-head="Частая ошибка">'+esc(q.oshibka)+'</td></tr>').join('')+'</tbody></table>';
}
function proof(){
 return '<figure class="fsu-proof"><svg viewBox="0 0 184 166" role="img" aria-labelledby="fsu-proof-title fsu-proof-desc"><title id="fsu-proof-title">Доказательство квадрата суммы через площади</title><desc id="fsu-proof-desc">Большой квадрат со стороной a плюс b разделён на квадрат a в квадрате, два прямоугольника ab и квадрат b в квадрате.</desc><g stroke="#222" stroke-width="1.5"><rect x="34" y="25" width="80" height="80" fill="#ffedb5"/><rect x="114" y="25" width="40" height="80" fill="#e3f2fb"/><rect x="34" y="105" width="80" height="40" fill="#e3f2fb"/><rect x="114" y="105" width="40" height="40" fill="#f9dcea"/></g><g fill="#222" text-anchor="middle" font-size="12" font-family="sans-serif"><text x="74" y="16">a</text><text x="134" y="16">b</text><text x="20" y="69">a</text><text x="20" y="129">b</text><text x="74" y="69">a²</text><text x="134" y="69">ab</text><text x="74" y="129">ab</text><text x="134" y="129">b²</text><text x="94" y="160">a + b</text></g></svg><figcaption>Сторона большого квадрата – a + b. Его площадь равна (a + b)². Она же состоит из a², ab, ab и b². Поэтому (a + b)² = a² + 2ab + b². Для рисунка a и b неотрицательны, алгебраическое тождество верно для любых действительных a и b.</figcaption></figure>';
}
const typeOpts=()=>VIDY_FSU.map(q=>option(q.id,q.nazvanie,q.id==='smeshannye')).join('');
const sheetOpts=[['pamyatka','Памятка на А4'],['kartochki','Карточки-подсказки'],['zadaniya','Задания с ответами']];
export function html(){
 return '<section aria-labelledby="fsu-calc-title"><h2 id="fsu-calc-title" class="fsu-sr">Раскройте скобки или разложите на множители</h2><div class="sostav fsu-panel"><form id="fsu-calc" autocomplete="off"><label>Выражение <input name="expr" type="text" value="(2x+3)^2" maxlength="512" autocapitalize="none" spellcheck="false" aria-describedby="fsu-calc-hint"></label><div class="fsu-pair"><label>Что сделать <select name="mode">'+modes.map(([k,v])=>option(k,v)).join('')+'</select></label><label>Возьмите пример <select name="example">'+option('','Выберите пример')+examples.map(x=>option(x,x)).join('')+'</select></label></div></form><div id="fsu-result" class="sostav-otvet" role="status" aria-live="polite"></div><p class="hint" id="fsu-calc-hint">Можно вводить степени как x^2 или x², отрицательные числа, дробные коэффициенты и скобки. На переменные делить нельзя.</p><div class="fsu-buttons"><button class="btn" type="button" id="fsu-copy">Скопировать решение</button></div><textarea id="fsu-copytext" aria-label="Текст решения для копирования" hidden readonly></textarea></div></section>'+
 '<section aria-labelledby="fsu-table-title"><h2 id="fsu-table-title">Таблица формул сокращённого умножения</h2><p>В базовой программе 7 класса названы квадрат суммы, квадрат разности и разность квадратов. Формулы для кубов и нескольких выражений относятся к дополнительному или углублённому материалу; общая разность степеней – расширение темы.</p>'+formulaTable()+'</section>'+
 '<section aria-labelledby="fsu-proof-heading"><h2 id="fsu-proof-heading">Почему работает квадрат суммы</h2>'+proof()+'</section>'+
 '<section aria-labelledby="fsu-tr-head"><h2 id="fsu-tr-head">Тренажёр по формулам</h2><div class="sostav fsu-panel"><div class="fsu-pair"><label>Тема <select id="fsu-tr-vid"><option value="propusk">Допишите член</option><option value="formula">Выберите формулу</option><option value="smeshannye">Всё вперемешку</option></select></label><label>Заданий <select id="fsu-tr-count">'+[6,12,18].map(n=>option(n,n,n===6)).join('')+'</select></label></div><p id="tr-schet" class="fsu-tr-count"></p><div id="tr-pole"></div><p id="tr-vopros"></p><div id="tr-varianty" class="fsu-variants"></div><p id="tr-otvet" role="status"></p><div id="tr-itog" hidden></div><div id="tr-knopki" class="fsu-buttons"></div></div></section>'+
 '<section aria-labelledby="fsu-print-heading"><h2 id="fsu-print-heading">Распечатайте формулы и задания</h2><div class="sostav fsu-panel"><form id="fsu-print"><div class="fsu-pair"><label>Вид листа <select name="vid">'+sheetOpts.map(([k,v])=>option(k,v)).join('')+'</select></label><label>Оформление <select name="cvet"><option value="1">Цветное</option><option value="0">Чёрно-белое</option></select></label><label id="fsu-tip-label">Вид заданий <select name="tip">'+typeOpts()+'</select></label><label id="fsu-count-label">Количество <select name="kolichestvo">'+[6,12,18,24,30].map(n=>option(n,n,n===12)).join('')+'</select></label></div><p id="fsu-answer-label"><label class="fsu-check"><input name="otvety" type="checkbox" checked> С ответами</label></p><div class="fsu-buttons"><button type="button" class="btn" id="fsu-other">Другие задания</button><button type="submit" class="btn primary">Скачать PDF</button></div></form><ul id="fsu-preview" class="fsu-preview"></ul><p id="fsu-note" role="status"></p></div></section>';
}
function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
function shuffle(a,r){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const FOOT={t:'книжкой.рф',x:190,y:289.6,size:3,c:'#777777',sleva:false,zhirno:false};
export function withFootFsu(pages){return pages.map(p=>[...p.filter(q=>q.t!=='книжкой.рф'),{...FOOT}]);}
export async function pdfFsu(pages,title,deps={}){
 pages=withFootFsu(pages);
 try{const [{listyPdf},{shrift}]=await Promise.all([deps.pdf||import('./engine/list-pdf.js'),deps.holst||import('./engine/holst.js')]);return await listyPdf(pages,await Promise.all([shrift('Regular'),shrift('Bold')]),title);}
 catch(first){const [{PDFDocument},{holst}]=await Promise.all([deps.vendor||import('../vendor/pdf-lib.esm.min.js'),deps.holst||import('./engine/holst.js')]);const doc=await PDFDocument.create(),k=72/25.4;doc.setTitle(title);for(const page of pages){const canvas=await holst(page,{okno:[0,0,210,297],k:200/25.4,vid:cvetBukv,fon:'#fff'});try{const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Не удалось сохранить рисунок.')),'image/png'));const image=await doc.embedPng(await blob.arrayBuffer());doc.addPage([210*k,297*k]).drawImage(image,{x:0,y:0,width:210*k,height:297*k});}finally{canvas.width=canvas.height=1;}}return doc.save();}
}
async function save(pages,name,near){const {savePdf}=await import('./save-pdf.js');savePdf(await pdfFsu(pages,name),name+'.pdf',near);}
export function initFsu(root){
 if(root.dataset.gotovo)return;root.classList.add('ym-hide-content','ym-disable-keys');root.innerHTML=html();
 let started=false;const start=()=>{if(started)return;started=true;import('./stats.js').then(({goal})=>goal('play',{igra:'fsu'})).catch(()=>{});};
 root.addEventListener('input',start);root.addEventListener('change',start);
 const table=document.getElementById('fsu-pravila');if(table){table.append(root.querySelector('[aria-labelledby="fsu-table-title"]'),root.querySelector('[aria-labelledby="fsu-proof-heading"]'));} 
 const sheets=document.getElementById('fsu-svoi');if(sheets)sheets.append(root.querySelector('[aria-labelledby="fsu-print-heading"]'));
 const $=id=>document.getElementById(id);
 const calc=$('fsu-calc'),ce=calc.elements,display=$('fsu-result'),copyButton=$('fsu-copy'),copyText=$('fsu-copytext');
 let copy='';
 function calcNow(){
  copyText.hidden=true;copy='';
  if(!ce.expr.value.trim()){display.textContent='Введите выражение.';copyButton.hidden=true;return;}
  try{const r=solveUI(ce.expr.value,ce.mode.value);display.innerHTML=renderSolution(r);copy=r.zapis.join('\n')+'\n\n'+textSteps(r);copyButton.hidden=false;}
  catch(e){display.textContent=/^[А-ЯЁ]/.test(e?.message||'')?e.message:'Проверьте выражение.';copyButton.hidden=true;}
 }
 calc.addEventListener('submit',e=>e.preventDefault());
 ce.expr.addEventListener('input',calcNow);ce.mode.addEventListener('change',calcNow);
 ce.example.addEventListener('change',()=>{if(ce.example.value){ce.expr.value=ce.example.value;ce.mode.value='auto';calcNow();}});
 copyButton.addEventListener('click',async()=>{if(!copy)return;try{if(!navigator.clipboard)throw Error();await navigator.clipboard.writeText(copy);copyButton.textContent='Скопировано';setTimeout(()=>copyButton.textContent='Скопировать решение',1200);}catch{copyText.hidden=false;copyText.value=copy;copyText.focus();copyText.select();}});
 calcNow();
 let seed=Date.now()>>>0;
 const trVid=$('fsu-tr-vid'),trCount=$('fsu-tr-count');
 function nextSet(){
  const n=Number(trCount.value),vid=trVid.value;
  if(vid==='smeshannye'){const a=zadaniyaFsu('propusk',Math.ceil(n/2),++seed),b=zadaniyaFsu('formula',Math.floor(n/2),++seed);return shuffle([...a,...b],rng(seed));}
  return zadaniyaFsu(vid,n,++seed);
 }
 const restart=trenazher({
  vzyat:nextSet,nachali:start,
  shag(d){
   if(d.k)return null;const q=d.q,correct=q.otvet;
   const candidates=[...new Set(q.varianty||[correct,...FORMULY.filter(f=>f.id!==q.formula).slice(0,3).map(f=>f.nazvanie)])];
   const r=rng(seed+d.q.uslovie.length);
   return {pole:'<p class="fsu-tr-math">'+esc(q.uslovie)+'</p>',vopros:q.tip==='propusk'?'Какой член пропущен?':'Какая формула подходит?',v:shuffle(candidates,r).map(t=>({t:esc(t),verno:t===correct,h:q.tip==='propusk'?'Проверьте коэффициент, степень и знак.':'Сравните количество членов и степени выражений.'}))};
  },
  karta:q=>'<p><b>'+esc(q.nazvanie)+'</b></p>'+renderSolution(q.reshenie),
  imya:q=>esc(q.uslovie),
  list:async bad=>{try{await save(listyFsu({vid:'zadaniya',otvety:true,cvet:false},bad),'ФСУ – повторение',root);}catch{$('tr-otvet').textContent='Не получилось собрать PDF. Попробуйте ещё раз.';}}
 });
 for(const el of [trVid,trCount])el.addEventListener('change',()=>restart());
 const form=$('fsu-print'),el=form.elements,note=$('fsu-note'),preview=$('fsu-preview'),other=$('fsu-other');
 let listSeed=Date.now()>>>0,pages=[];
 function options(){return {vid:el.vid.value,tip:el.tip.value,kolichestvo:Number(el.kolichestvo.value),posev:listSeed,otvety:el.otvety.checked,cvet:el.cvet.value==='1'};}
 function draw(){
  const tasks=el.vid.value==='zadaniya';
  for(const [id,control] of [['fsu-tip-label',el.tip],['fsu-count-label',el.kolichestvo],['fsu-answer-label',el.otvety]]){$(id).hidden=!tasks;control.disabled=!tasks;}
  other.hidden=!tasks;
  try{pages=withFootFsu(listyFsu(options()));preview.innerHTML=pages.slice(0,2).map((p,i)=>'<li><svg viewBox="0 0 210 297" role="img" aria-label="Лист '+(i+1)+'">'+vSvg(p)+'</svg></li>').join('');note.textContent='Листов А4: '+pages.length+(pages.length>2?'. В предпросмотре первые два.':'.');}
  catch(e){pages=[];preview.innerHTML='';note.textContent=e?.message||'Проверьте настройки листа.';}
 }
 form.addEventListener('input',draw);other.addEventListener('click',()=>{listSeed++;draw();});
 form.addEventListener('submit',async e=>{e.preventDefault();const btn=form.querySelector('[type=submit]');if(!pages.length)return;btn.disabled=true;try{await save(pages,'Формулы сокращённого умножения',form);note.textContent='PDF готов. Листов: '+pages.length+'.';}catch{note.textContent='Не получилось собрать PDF. Попробуйте ещё раз.';}finally{btn.disabled=false;}});
 draw();root.dataset.gotovo='1';
}
if(typeof document!=='undefined'){const root=document.getElementById('fsu');if(root)initFsu(root);}

