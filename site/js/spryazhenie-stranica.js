import {analyze,label,strip} from './engine/spryazhenie.js';
import {trenazher} from './engine/trenazher.js';
import {NABORY,MODES,tasks,listySpryazhenie,shuffle} from './engine/spryazhenie-list.js';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const options=a=>a.map(x=>'<option value="'+esc(x[0])+'">'+esc(x[1])+'</option>').join('');
const rand=()=>Math.floor(Math.random()*4294967296);
export function markup(){return `
<section class="sostav spr-block" aria-label="Определить и проспрягать глагол">
<form id="spr-form" autocomplete="off">
<label for="spr-word">Глагол</label>
<div class="spr-input"><input id="spr-word" maxlength="70" type="text" value="смотреть" spellcheck="false" autocapitalize="off" aria-describedby="spr-hint"></div>
<p id="spr-hint">Например, «смотреть» или «смотришь». Ударение ставить не обязательно.</p>
</form>
<p id="spr-status" role="status" aria-live="polite" aria-atomic="true"></p>
<div id="spr-result" class="sostav-otvet"></div>
<button type="button" class="btn" id="spr-copy" disabled>Скопировать разбор</button>
</section>
<section class="sostav spr-block" aria-labelledby="spr-tr-title">
<h2 id="spr-tr-title">Тренажёр</h2>
<div class="sostav-vybor spr-grid">
<label for="tr-nabor">Задания<select id="tr-nabor">${options(MODES)}</select></label>
<label for="tr-skolko">Количество<select id="tr-skolko">${options([['10','10'],['20','20'],['30','30']])}</select></label>
</div>
<p id="tr-schet" role="status" aria-live="polite"></p>
<div id="tr-pole"></div><p id="tr-vopros"></p><div id="tr-varianty" class="spr-buttons"></div>
<p id="tr-otvet" role="status" aria-live="polite" aria-atomic="true"></p>
<div id="tr-itog" hidden></div><div id="tr-knopki" class="spr-buttons"></div>
</section>
<details class="bukva spr-block"><summary>Свой лист для занятий</summary><section class="sostav" aria-labelledby="spr-print-title">
<h2 id="spr-print-title">Листы для занятий</h2>
<form id="spr-print">
<div class="sostav-vybor spr-grid">
<label for="spr-kind">Лист<select id="spr-kind">${options(NABORY)}</select></label>
<label for="spr-count">Заданий на листах<select id="spr-count">${options([['10','10'],['20','20'],['30','30']])}</select></label>
</div>
<label class="spr-check"><input id="spr-answers" type="checkbox" checked> Добавить ответы отдельными листами</label>
<div class="spr-buttons"><button id="spr-new" type="button" class="btn">Другой вариант</button><button type="submit" class="btn primary">Скачать PDF</button></div>
</form>
<p id="spr-print-status" role="status" aria-live="polite"></p>
<ul id="spr-sheets" class="sostav-listy spr-sheets"></ul>
</section></details>`;}
function formMarkup(x){
 const {stem,ending,post,after}=x;
 if(x.missing)return 'Форма не приводится';
 const en=x.zero?'<span class="spr-end" aria-label="нулевое окончание">□</span>':ending?'<strong class="spr-end">'+esc(ending)+'</strong>':'';
 return esc(stem)+en+esc(post||'')+esc(after||'');
}
function table(t){return '<div class="spr-scroll"><table class="spr-table sheets kto-chto"><caption>'+esc(t.title)+'</caption><thead><tr><th scope="col">Лицо / род</th><th scope="col">Форма</th></tr></thead><tbody>'+t.rows.map(r=>'<tr><th scope="row">'+esc(r.person)+'</th><td>'+(r.variants.length?r.variants.map(formMarkup).join(' / '):'Форма не приводится')+'</td></tr>').join('')+'</tbody></table></div>';}
export function render(result){
 if(result.kind!=='known')return result.steps?'<ol>'+result.steps.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol>':'';
 return (result.results.length>1?'<p>Подходят несколько начальных форм. Выберите по смыслу и контексту.</p>':'')+result.results.map(r=>{
 const e=r.entry;return '<article class="spr-answer"><h3>'+esc(e.stress)+' – '+esc(label(e.conj))+'</h3>'+(e.sense?'<p>Значение: '+esc(e.sense)+'.</p>':'')+'<p>Вид: '+(e.aspect==='св'?'совершенный (что сделать?)':'несовершенный (что делать?)')+'.</p><ol>'+r.steps.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol>'+(e.change?'<p>Чередование согласных: '+esc(e.change)+'.</p>':r.stems.length>1?'<p>При изменении слова личные основы различаются: '+r.stems.map(esc).join(', ')+'.</p>':'')+'<p>Окончания подчёркнуты; □ – нулевое окончание. -ся и -сь не входят в окончание.</p>'+r.tables.map(table).join('')+'</article>';
 }).join('');
}
export function resultText(r){return r.results.map(x=>x.entry.stress+' – '+label(x.entry.conj)+(x.entry.sense?' ('+x.entry.sense+')':'')+'\n'+x.steps.join('\n')+'\n'+x.tables.map(t=>t.title+'\n'+t.rows.map(v=>v.person+': '+(v.form||'форма не приводится')).join('\n')).join('\n\n')).join('\n\n');}
export function trainerStep(d,seed=rand()){
 if(d.k>0)return null;
 const q=d.q;
 return {pole:'<p class="spr-question">'+esc(q.question)+'</p>',vopros:'Выберите правильный ответ.',v:shuffle(q.options,seed).map(t=>({t:esc(t),verno:t===q.answer,h:q.hint}))};
}
async function copy(t,root){
 if(typeof navigator!=='undefined'&&navigator.clipboard&&navigator.clipboard.writeText){try{await navigator.clipboard.writeText(t);return true;}catch{}}
 const f=document.createElement('textarea');f.value=t;f.readOnly=true;f.className='spr-copy-temp';root.appendChild(f);f.select();f.setSelectionRange(0,t.length);let ok=false;try{ok=document.execCommand('copy');}catch{}f.remove();return ok;
}
let goal=()=>{};
export function initSpryazhenie(root){
 if(!root||root.dataset.sprReady)return;root.dataset.sprReady='1';root.innerHTML=markup();
 const q=id=>root.querySelector('#'+id),word=q('spr-word'),status=q('spr-status'),res=q('spr-result'),copyBtn=q('spr-copy');let result=null,started=false;const nachali=()=>{if(!started){started=true;goal('play',{igra:'spryazhenie'});}};
 function solve(){
  result=analyze(word.value);res.innerHTML=render(result);copyBtn.disabled=result.kind!=='known';
  status.textContent=result.kind==='known'?'':(result.message||'');status.hidden=!status.textContent;
 }
 q('spr-form').addEventListener('submit',e=>{e.preventDefault();solve();});
 word.addEventListener('input',()=>{solve();nachali();});
 copyBtn.addEventListener('click',async()=>{if(!result||result.kind!=='known')return;const ok=await copy(resultText(result),root);copyBtn.focus();status.textContent=ok?'Разбор скопирован.':'Не удалось скопировать. Выделите текст вручную.';});
 const mode=q('tr-nabor'),count=q('tr-skolko');
 const round=trenazher({vzyat:()=>tasks(mode.value,rand(),Number(count.value)),shag:trainerStep,karta:t=>'<p><strong>Ответ: '+esc(t.answer)+'</strong></p><p>'+esc(t.hint)+'</p>',imya:t=>esc(t.question+' ('+t.answer+')'),nachali});
 [mode,count].forEach(e=>e.addEventListener('change',()=>{nachali();round();}));
 const kind=q('spr-kind'),pc=q('spr-count'),answers=q('spr-answers'),form=q('spr-print'),preview=q('spr-sheets'),ps=q('spr-print-status'),newBtn=q('spr-new');
 let seed=4901,stamp=0;
 function setup(){const ex=['conj','end','tsya'].includes(kind.value);pc.disabled=!ex;answers.disabled=!ex&&!kind.value.endsWith('-all');newBtn.disabled=!ex;}
 function pages(){return listySpryazhenie({vid:kind.value,posev:seed,count:Number(pc.value),otvety:answers.checked,svoi:true});}
 async function show(){
  setup();const mark=++stamp;preview.replaceChildren();ps.textContent='Готовим просмотр.';
  try{const {vSvg}=await import('./engine/list.js');const p=pages();if(mark!==stamp)return;preview.innerHTML=p.slice(0,2).map((l,i)=>'<li><svg viewBox="0 0 210 297" role="img" aria-label="Лист '+(i+1)+'">'+vSvg(l)+'</svg></li>').join('');ps.textContent='Листов: '+p.length+(p.length>2?'. Показаны первые два.':'.');}
  catch{if(mark===stamp)ps.textContent='Не удалось открыть просмотр. Проверьте подключение модуля list.js.';}
 }
 [kind,pc,answers].forEach(x=>x.addEventListener('change',show));newBtn.addEventListener('click',()=>{seed=rand();show();});
 form.addEventListener('submit',async e=>{
  e.preventDefault();const b=form.querySelector('[type=submit]');if(b.disabled)return;b.disabled=true;ps.textContent='Готовим PDF.';
  try{const p=pages(),title=NABORY.find(a=>a[0]===kind.value)[1], [{listyPdf},{shrift},{savePdf}]=await Promise.all([import('./engine/list-pdf.js'),import('./engine/holst.js'),import('./save-pdf.js')]);const fonts=await Promise.all([shrift('Regular'),shrift('Bold')]);let bytes;try{bytes=await listyPdf(p,fonts,title);}catch{const [{PDFDocument},{holst}]=await Promise.all([import('pdf-lib'),import('./engine/holst.js')]);const doc=await PDFDocument.create(),k=72/25.4;for(const a of p){const c=await holst(a,{okno:[0,0,210,297],k:8,vid:q=>({vnutri:q.c||'#222222'}),fon:'#fff'});const img=await doc.embedPng(c.toDataURL('image/png'));doc.addPage([210*k,297*k]).drawImage(img,{x:0,y:0,width:210*k,height:297*k});c.width=c.height=1;}bytes=await doc.save();}savePdf(bytes,'Спряжение – '+title+'.pdf',form);ps.textContent='PDF подготовлен.';}catch{ps.textContent='Не удалось подготовить PDF. Проверьте подключение общих модулей и шрифтов.';}finally{b.disabled=false;}
 });
 solve();show();root.dataset.gotovo='1';
}
if(typeof document!=='undefined'){const start=()=>import('./stats.js').then(m=>{goal=m.goal;}).catch(()=>{}).finally(()=>initSpryazhenie(document.getElementById('spryazhenie')));if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();}
