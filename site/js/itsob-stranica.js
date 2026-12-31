import { VARIANTY, ETAPY, LEADINS, KRITERII, PRIMER, MAX, ZACHET, ocenka, ostatok, vremya, risunok, VOPROSY_MONOLOGA, PRIMER_MONO, sobratMonolog, frazy, listMonologa } from './engine/itsob.js';
import { vSvg } from './engine/list.js';
import { gotovo, schitaem } from './engine/zadachka.js';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(id,t,primary=false)=>`<button type="button" class="btn${primary?' primary':''}" id="${id}">${t}</button>`;
const variants=()=>VARIANTY.map(v=>`<option value="${v.id}">Вариант ${v.id}. ${esc(v.title)}</option>`).join('');
const themes=v=>v.themes.map((t,i)=>`<option value="${i}">${t.type}: ${esc(t.title)}</option>`).join('');
const svg=t=>t.scene?`<figure class="itsob-scene"><svg viewBox="0 0 320 176" role="img" aria-label="${esc(t.scene)}">${vSvg(risunok(t.sceneId))}</svg><figcaption>${esc(t.scene)}</figcaption></figure>`:'';
const plan=t=>`<h3>${esc(t.title)}</h3>${svg(t)}<ul>${t.plan.map(q=>`<li>${esc(q)}</li>`).join('')}</ul>`;
let variant=VARIANTY[0],stage=0,qIndex=0,topic=0,notes='',started=null,timer=null,beeped=false,done=false,themeLocked=false;
let rec=null,stream=null,chunks=[],url=null,session=0,awaiting=false;
let ac=null;
function unlock(){try {const A=window.AudioContext||window.webkitAudioContext;if(A){ac??=new A();ac.resume().catch(()=>{});}}catch{}}
function signal(){try{if(ac?.state==='running'){const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=660;g.gain.value=.055;o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+.15);}}catch{}}
function stopRecord(discard=false){
 session+=(discard||awaiting)?1:0;
 if(rec&&rec.state!=='inactive')try{rec.stop()}catch{}
 if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;rec=null;awaiting=false;
 if(discard){chunks=[];if(url)URL.revokeObjectURL(url);url=null;$('is-audio').removeAttribute('src');$('is-audio').hidden=true;$('is-record-msg').textContent='Запись удалена.';}
 $('is-record').disabled=false;$('is-stop-record').disabled=true;
}
async function record(){
 if(awaiting||rec)return;
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){$('is-record-msg').textContent='Запись недоступна. Продолжайте отвечать вслух без микрофона.';return;}
 const token=++session;awaiting=true;$('is-record').disabled=true;$('is-record-msg').textContent='Разрешите доступ к микрофону.';
 try{
  const mic=await navigator.mediaDevices.getUserMedia({audio:true});
  if(token!==session){mic.getTracks().forEach(t=>t.stop());return;}
  stream=mic;rec=new MediaRecorder(stream);chunks=[];
  if(url){URL.revokeObjectURL(url);url=null;$('is-audio').removeAttribute('src');$('is-audio').hidden=true;}
  const r=rec, parts=chunks;
  r.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
  r.onstop=()=>{if(token!==session)return;if(parts.length){url=URL.createObjectURL(new Blob(parts,{type:r.mimeType||parts[0].type}));$('is-audio').src=url;$('is-audio').hidden=false;$('is-record-msg').textContent='Прослушайте ответ или удалите запись.';}else $('is-record-msg').textContent='Запись пуста.';};
  r.onerror=()=>{if(token===session){stopRecord(true);$('is-record-msg').textContent='Не удалось записать голос.';}};
  r.start();awaiting=false;$('is-stop-record').disabled=false;$('is-record-msg').textContent='Идёт запись. Она не отправляется на сервер.';
 }catch{if(token===session){stopRecord(false);$('is-record-msg').textContent='Микрофон недоступен. Тренировка продолжится без записи.';}}
}
function clearTimer(){if(timer!==null)clearInterval(timer);timer=null;started=null;}
function tick(){
 if(started===null||done)return;
 const n=ostatok(stage,started);
 $('is-clock').textContent=vremya(n);
 if(n===0&&!beeped){beeped=true;signal();$('is-time-msg').textContent='Время этапа вышло. Перейдите дальше.';clearInterval(timer);timer=null;}
}
function begin(){if(done||started!==null)return;schitaem('itsob');unlock();if(stage===3)themeLocked=true;started=Date.now();beeped=false;$('is-start-timer').disabled=true;const sel=$('is-topic');if(sel)sel.disabled=themeLocked;$('is-time-msg').textContent='';timer=setInterval(tick,200);tick();}
function readNotes(){const p=$('is-notes');if(p)notes=p.value;}
function advance(){
 schitaem('itsob');readNotes();if(done)return;
 if(stage===2&&qIndex<4){qIndex++;renderStage(false);return;}
 clearTimer();if(stage===4){done=true;stopRecord(false);renderStage();return;}
 stage++;if(stage===2){qIndex=0;}if(stage===3){notes='';themeLocked=false;}
 renderStage();
}
function reset(){clearTimer();stopRecord(true);stage=0;qIndex=0;topic=0;notes='';beeped=false;done=false;themeLocked=false;renderStage();}
function renderStage(newStage=true){
 const body=$('is-stage');$('is-stage-title').textContent=done?'Тренировка завершена':ETAPY[stage][0];
 $('is-clock').textContent=done?'':started===null?vremya(ETAPY[stage][1]):vremya(ostatok(stage,started));
 $('is-start-timer').disabled=done||started!==null;$('is-next').disabled=done;$('is-start-timer').hidden=done;
 if(newStage)$('is-time-msg').textContent='';
 $('is-next').textContent=done?'Готово':stage===2?(qIndex<4?'Следующий вопрос':'К монологу'):stage===4?'Завершить':'Дальше';
 if(done){body.innerHTML=`<p>Проверьте себя по карточке собеседника. Затем заполните таблицу баллов.</p><details><summary>Вопросы и образцы ответов</summary><ol>${variant.questions.map(([q,a])=>`<li><b>${esc(q)}</b><p>${esc(a)}</p></li>`).join('')}</ol></details><p><a href="#balli">Поставить себе баллы</a></p>`;return;}
 if(stage<=1){
  body.innerHTML=`<p>${stage===0?'Прочитайте текст про себя. Заранее подготовьте ответ на пятый вопрос.':'Прочитайте весь текст вслух, соблюдая паузы.'}</p><h3>${esc(variant.title)}</h3><div class="itsob-read">${variant.text.split('\n\n').map(p=>`<p>${esc(p)}</p>`).join('')}</div><p><b>Материал к заданию 2, вопрос 5.</b> ${esc(variant.questions[4][0])}</p><label>Заметки<textarea id="is-notes" rows="3" maxlength="1500" autocomplete="off">${esc(notes)}</textarea></label>`;
 }else if(stage===2){
  body.innerHTML=`<p>Текст убран. Ответьте полным предложением. Можно пользоваться заметками.</p><p><b>Вопрос ${qIndex+1} из 5.</b> ${esc(variant.questions[qIndex][0])}</p><details><summary>Ваши заметки</summary><p class="itsob-notes">${esc(notes||'Заметок нет.')}</p></details>`;
 }else{
  body.innerHTML=`${stage===3?`<label>Выберите одну тему<select id="is-topic" ${themeLocked?'disabled':''}>${themes(variant)}</select></label>`:''}<p>${stage===3?'Продумайте связный ответ. Можно сделать план.':'Говорите по теме не более трёх минут. Нужно не меньше десяти предложений.'}</p><div id="is-card">${plan(variant.themes[topic])}</div>`;
  if(stage===3){$('is-topic').value=String(topic);$('is-topic').onchange=e=>{topic=Number(e.target.value);$('is-card').innerHTML=plan(variant.themes[topic]);};}
 }
}
$('is-variant').innerHTML=variants();$('is-variant').onchange=e=>{variant=VARIANTY[Number(e.target.value)-1];reset();};
$('is-start-timer').onclick=begin;$('is-next').onclick=advance;$('is-reset').onclick=reset;
$('is-record').onclick=record;$('is-stop-record').onclick=()=>stopRecord(false);$('is-delete-record').onclick=()=>stopRecord(true);
window.addEventListener('pagehide',()=>{clearTimer();stopRecord(true);});
$('is-stop-record').disabled=true;
renderStage();
// Калькулятор баллов: автоматически применяются зависимые условия.
const check=(k,t,checked=false)=>`<label class="itsob-check"><input type="checkbox" id="is-score-${k}" ${checked?'checked':''}> <span>${t}</span></label>`;
const number=(k,t,n)=>`<label>${t}<input id="is-score-${k}" type="number" inputmode="numeric" min="0" max="999" step="1" value="${n}"></label>`;
const score=$('is-score-fields');
score.innerHTML=`<div class="itsob-block"><h3>1. Чтение</h3>${check('read','Приступили к чтению',true)}<div id="is-score-read-body">${KRITERII.slice(0,3).map(([k,n,,p])=>check(k,n+' – '+p,PRIMER[k])).join('')}</div></div>
<div class="itsob-block"><h3>2. Беседа</h3>${check('dialog','Приступили к беседе',true)}<div id="is-score-dialog-body"><p>Отметьте только полные и правильные развёрнутые ответы.</p>${KRITERII.slice(3,8).map(([k,n])=>check(k,n,PRIMER[k])).join('')}</div></div>
<div class="itsob-block"><h3>3. Монолог</h3>${check('monolog','Приступили к монологу',true)}<div id="is-score-monolog-body">${number('phrases','Фразы по теме',8)}${number('facts','Фактические ошибки в монологе',0)}${check('logic','Логических ошибок нет',true)}</div></div>
<div class="itsob-block"><h3>Грамотность за задания 1–3</h3><div id="is-score-r-body">${number('ortho','Ошибки в произношении',1)}${number('grammar','Грамматические ошибки',1)}${number('speech','Речевые ошибки',3)}</div><p id="is-score-r-note" hidden>Если начато меньше двух заданий, здесь 0 баллов.</p></div>`;
const keys=['read','dialog','monolog','ch1','ch2','ch3','d1','d2','d3','d4','d5','logic','phrases','facts','ortho','grammar','speech'];
function calc(){
 const v=Object.fromEntries(keys.map(k=>{const el=$('is-score-'+k);return[k,el.type==='checkbox'?el.checked:el.value];}));
 for(const k of ['read','dialog','monolog'])$('is-score-'+k+'-body').hidden=!v[k];
 const active=[v.read,v.dialog,v.monolog].filter(Boolean).length>=2;
 $('is-score-r-body').hidden=!active;$('is-score-r-note').hidden=active;
 if(!v.monolog){v.phrases='0';v.facts='0';}if(!active){v.ortho='0';v.grammar='0';v.speech='0';}
 const r=ocenka(v);$('is-score-result').innerHTML=!r.ok?`<p>${esc(r.error)}</p>`:`<p class="sk-itogo">${r.total} из ${MAX} баллов – ${r.zachet?'зачёт':'незачёт'}</p><p>Чтение: ${r.groups[0]}/3. Беседа: ${r.groups[1]}/5. Монолог: ${r.groups[2]}/3. Речь: ${r.groups[3]}/6.</p><p>Для зачёта нужно ${ZACHET} баллов.</p>${r.missing.length?`<details><summary>Что подтянуть</summary><ul>${r.missing.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></details>`:'<p>Все признаки выполнены.</p>'}`;
}
score.addEventListener('input',()=>{schitaem('itsob');calc();});calc();
$('is-score-zero').onclick=()=>{for(const k of keys){const e=$('is-score-'+k);if(e.type==='checkbox')e.checked=false;else e.value='0';}calc();};
// Материал к вопросу 5: не пересказ, а аргументация по конкретной фразе.
$('is-quote-variant').innerHTML=variants();
function quote(){const v=VARIANTY[Number($('is-quote-variant').value)-1];$('is-quote-question').textContent=v.questions[4][0];$('is-quote-answer').textContent='Образец: '+v.questions[4][1];$('is-quote-details').open=false;$('is-quote-notes').value='';}
$('is-quote-variant').onchange=quote;quote();$('is-leadins').innerHTML=LEADINS.map(x=>`<li>${esc(x)}</li>`).join('');
// Монолог: пять частей по два предложения. Результат можно поправить и сохранить в PDF.
const monoV=$('is-mono-variant'),monoT=$('is-mono-theme');monoV.innerHTML=variants();monoV.value='7';
function setMonoTopics(){monoT.innerHTML=themes(VARIANTY[Number(monoV.value)-1]);}
function currentTheme(){return VARIANTY[Number(monoV.value)-1].themes[Number(monoT.value)];}
function monoFields(sample=false){
 const t=currentTheme();$('is-mono-card').innerHTML=plan(t);
 $('is-mono-fields').innerHTML=VOPROSY_MONOLOGA[t.type].map((q,i)=>`<label>${i+1}. ${esc(q)} <textarea rows="2" id="is-part-${i}" maxlength="500" placeholder="Два предложения" autocomplete="off">${sample?esc(PRIMER_MONO[i]):''}</textarea></label>`).join('');
 monoBuild();
}
function monoBuild(){const vals=Array.from({length:5},(_,i)=>$('is-part-'+i).value);const r=sobratMonolog(vals);$('is-mono-output').value=r.ok?r.text:'';$('is-mono-msg').textContent=r.ok?`Собрано предложений: ${r.phrases}. Проверьте связность и поправьте текст.`:r.error;$('is-pdf').disabled=!r.ok;}
setMonoTopics();monoT.value='1';monoFields(true);
monoV.onchange=()=>{setMonoTopics();monoFields();};monoT.onchange=()=>monoFields();
$('is-mono-fields').addEventListener('input',()=>{schitaem('itsob');monoBuild()});
$('is-mono-output').oninput=()=>{const n=frazy($('is-mono-output').value);$('is-mono-msg').textContent=`Предложений: ${n}. Нужно не меньше 10.`;$('is-pdf').disabled=n<10;};
$('is-pdf').onclick=async()=>{const el=$('is-pdf'),text=$('is-mono-output').value;if(frazy(text)<10)return;el.disabled=true;try{
 const pages=listMonologa(currentTheme().title,text);
 const {savePdf}=await import('./save-pdf.js');
 await savePdf(await pdfMonologa(pages),'monolog.pdf',el);
 $('is-mono-msg').textContent='PDF собран.';
 }catch(e){$('is-mono-msg').textContent='Не удалось собрать PDF. '+(e.message?.includes('Слишком длинное слово')?e.message:'Попробуйте ещё раз.');}finally{el.disabled=frazy($('is-mono-output').value)<10;}};
// В комплектах, где нет fontkit, используем тот же холст PT Sans и общий pdf-lib.
export async function pdfMonologa(pages){
 try{
  const [{listyPdf},{shrift}]=await Promise.all([import('./engine/list-pdf.js'),import('./engine/holst.js')]);
  const fonts=await Promise.all(['Regular','Bold'].map(async t=>new Uint8Array(await shrift(t))));
  return await listyPdf(pages,fonts,'Мой монолог');
 }catch(first){
  const [{PDFDocument},{holst}]=await Promise.all([import('pdf-lib'),import('./engine/holst.js')]);
  const doc=await PDFDocument.create(),k=72/25.4;doc.setTitle('Мой монолог');
  for(const p of pages){const canvas=await holst(p,{okno:[0,0,210,297],k:200/25.4,vid:q=>({vnutri:q.c||'#222'}),fon:'#fff'});
   try{const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('Ошибка рисунка.')),'image/png'));const image=await doc.embedPng(await blob.arrayBuffer());doc.addPage([210*k,297*k]).drawImage(image,{x:0,y:0,width:210*k,height:297*k});}finally{canvas.width=canvas.height=1;}
  }
  return doc.save();
 }
}
gotovo('itsob');
