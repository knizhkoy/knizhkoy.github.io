import {VERBS,LEVELS,GROUPS,vybrat,formy,skupina,proverit,zadaniya,labelLevel} from './engine/glagoly.js';
import {listyGlagoly,svgGlagolyParts} from './engine/glagoly-list.js';
import {trenazher} from './engine/trenazher.js';
import {cvetBukv} from './engine/list.js';
const goal=typeof document==='undefined'?()=>{}:(await import('./stats.js')).goal;
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const opt=(x,t)=>'<option value="'+esc(x)+'">'+esc(t)+'</option>';
const levelOptions=LEVELS.map(n=>opt(n,labelLevel(n))).join('');
const groups=opt('','Все группы')+GROUPS.map(g=>opt(g,g==='AAB'?'AAB · особая':g)).join('');
const ac=opt('uk','Британский')+opt('us','Американский');
function allForms(v,accent){return formy(v,accent).map((a,k)=>'<div class="glag-form"><b>'+['Infinitive','Past Simple','Past Participle'][k]+'</b>'+a.map(x=>'<span><strong>'+esc(x.word)+'</strong> <small>/'+esc(x.ipa)+'/</small><button type="button" class="glag-say" data-word="'+esc(['read','reread','misread'].includes(v.base)?(['I usually ','Yesterday I ','I have '][k]+x.word):x.word)+'" aria-label="Произнести '+esc(x.word)+'">▶</button></span>').join('')+'</div>').join('');}
export function cardMarkup(v,accent){return '<article class="glag-card"><div class="glag-card-title"><b>'+esc(v.translation)+'</b><span>'+esc(skupina(v,accent))+'</span></div><div class="glag-forms">'+allForms(v,accent)+'</div>'+(v.note?'<p class="hint">'+esc(v.note)+'</p>':'')+'<details class="bukva"><summary>Словари</summary><p>'+(v.sources.oxford?'<a href="'+esc(v.sources.oxford)+'" target="_blank" rel="noopener noreferrer">Oxford</a> ':'')+(v.sources.cambridge?'<a href="'+esc(v.sources.cambridge)+'" target="_blank" rel="noopener noreferrer">Cambridge</a> ':'')+(v.sources.longman?'<a href="'+esc(v.sources.longman)+'" target="_blank" rel="noopener noreferrer">Longman</a>':'')+'</p></details></article>';}
const markup=()=>'<section class="sostav"><label>Найти по форме или переводу<input id="glag-query" type="search" autocomplete="off" value="go" placeholder="went, written, читать"></label><div class="sostav-vybor glag-pair"><label>Уровень<select id="glag-level">'+levelOptions+'</select></label><label>Группа<select id="glag-group">'+groups+'</select></label></div><div class="sostav-vybor glag-pair"><label>Произношение<select id="glag-accent">'+ac+'</select></label><div class="glag-volume"><span id="glag-result-count" role="status"></span></div></div><div id="glag-results"></div><p class="hint" id="glag-voice" role="status"></p><button id="glag-more" class="btn" type="button">Ещё 30</button><p class="hint">Группы определяются по написанию основных форм. У read формы пишутся одинаково, но произносятся различно. Особый AAB: beat, beat, beaten. Уровни накопительные, это подборка для занятий, не обязательный список школьной программы.</p></section>'
+'<h2 id="trenazher">Тренажёр неправильных глаголов</h2><section class="sostav"><div class="sostav-vybor glag-pair"><label>Задание<select id="glag-mode"><option value="write">Впиши 2-ю и 3-ю формы</option><option value="choice">Выбери пару форм</option></select></label><label>Количество<select id="glag-count"><option>5</option><option selected>10</option><option>20</option></select></label></div><button class="btn" type="button" id="glag-start">Начать заново</button><p class="hint">Тренажёр использует выбранные выше уровень, группу и вариант английского. <span class="klav">Tab – следующее поле; Enter – проверить введённые формы.</span></p><div id="tr-schet"></div><div id="tr-pole"></div><p id="tr-vopros"></p><div id="tr-varianty" class="glag-buttons"></div><div id="tr-otvet" role="status"></div><div id="tr-itog"></div><div id="tr-knopki"></div></section>'
+'<details class="bukva" id="glag-custom"><summary>Собрать свой лист</summary><section class="sostav"><div class="sostav-vybor glag-pair"><label>Вид листа<select id="glag-printtype">'+opt('table','Таблица')+opt('group','По группам')+opt('blank','Пропуски и ответы')+opt('cards','Карточки 8 на лист')+'</select></label><label>Уровень<select id="glag-printlevel">'+levelOptions+'</select></label></div><div class="sostav-vybor glag-pair"><label>Группа<select id="glag-printgroup">'+groups+'</select></label><label>Произношение<select id="glag-printaccent">'+ac+'</select></label></div><div class="sostav-vybor glag-pair"><label class="glag-check"><input id="glag-bw" type="checkbox"> Чёрно-белый</label><label class="glag-check"><input id="glag-answers" type="checkbox" checked> Ответы отдельно</label></div><p id="glag-printstatus" role="status"></p><div id="glag-preview" class="glag-preview"></div><button type="button" class="btn primary" id="glag-pdf">Скачать PDF</button></section></details>';
export function voiceFor(accent,voices){const target=accent==='us'?'en-US':'en-GB';return Array.from(voices||[]).find(v=>v.lang?.replace('_','-').toLowerCase()===target.toLowerCase())||null;}
export function speakWord(word,accent,synth=globalThis.speechSynthesis,Utter=globalThis.SpeechSynthesisUtterance){
 if(!synth||!Utter)return false;const voice=voiceFor(accent,synth.getVoices());if(!voice)return false;
 const u=new Utter(word);u.lang=accent==='us'?'en-US':'en-GB';u.voice=voice;u.rate=.85;synth.cancel();synth.speak(u);return true;
}
export function initGlagoly(root=$('glagoly')){
 if(!root||root.dataset.ready)return;root.dataset.ready='true';root.innerHTML=markup();
 let limit=30,qCustom=null,pages=[],current=null,started=false;
 const nachali=()=>{if(!started){started=true;goal('play',{igra:'glagoly'});}};
 const options=()=>({level:Number($('glag-level').value),group:$('glag-group').value,accent:$('glag-accent').value});
 const voiceUI=()=>{const available=typeof speechSynthesis!=='undefined'&&voiceFor(options().accent,speechSynthesis.getVoices());$('glag-voice').textContent=available?'Озвучивание доступно':'Нет голоса выбранного акцента';root.querySelectorAll('.glag-say').forEach(b=>b.disabled=!available);};
 if(typeof speechSynthesis!=='undefined')speechSynthesis.addEventListener?.('voiceschanged',voiceUI);
 const render=()=>{const o=options(),data=vybrat({...o,q:$('glag-query').value});$('glag-result-count').textContent='Найдено: '+data.length+'; показано '+Math.min(limit,data.length);$('glag-results').innerHTML=data.length?data.slice(0,limit).map(v=>cardMarkup(v,o.accent)).join(''):'<p>Ничего не найдено. Проверьте написание или выберите все 200 глаголов.</p>';$('glag-more').hidden=data.length<=limit;voiceUI();};
 $('glag-query').addEventListener('input',()=>{limit=30;nachali();render();});$('glag-more').addEventListener('click',()=>{limit+=30;nachali();render();});
 $('glag-results').addEventListener('click',e=>{const b=e.target.closest('[data-word]');if(b&&!speakWord(b.dataset.word,options().accent))voiceUI();});
 const modeOptions=()=>({...options(),mode:$('glag-mode').value,count:Number($('glag-count').value)});
 const trainer=trenazher({nachali,vzyat:()=>zadaniya(modeOptions()),shag:d=>{
  if(d.k)return null;current=d.q;const v=d.q.verb;const pole='<div class="glag-tr-word"><strong>'+esc(v.base)+'</strong> · '+esc(v.translation)+'</div>';
  if(d.q.mode==='choice')return {pole,vopros:'Выберите вторую и третью формы.',v:d.q.options.map(t=>({t:esc(t),verno:t===d.q.correct,h:'Вспомните вторую и третью формы.'}))};
  return {pole:pole+'<div class="sostav-vybor glag-pair"><label>Past Simple<input id="glag-past" autocomplete="off" spellcheck="false"></label><label>Past Participle<input id="glag-part" autocomplete="off" spellcheck="false"></label></div><p id="glag-progress" role="status">Введите обе формы.</p><button class="btn" data-i="1" type="button" hidden tabindex="-1">Проверить введённое</button>',vopros:'Введите обе формы. Верный ответ проверяется сразу.',nazh:()=>{const p=$('glag-past'),a=$('glag-part');if(!p||!a)return {verno:false,h:'Введите обе формы.'};const r=proverit(v,p.value,a.value,d.q.accent);return {verno:r.verno,h:'Проверьте написание второй и третьей формы.'};}};
 },karta:q=>{current=null;return '<p>'+formy(q.verb,q.accent).map(a=>esc(a.map(x=>x.word).join(' / '))).join(' – ')+'</p>'+(q.verb.note?'<p>'+esc(q.verb.note)+'</p>':'');},imya:q=>esc(q.verb.base),list:q=>{qCustom=q.map(x=>x.verb);$('glag-custom').open=true;$('glag-printtype').value='blank';refresh();$('glag-preview').scrollIntoView({block:'start'});}});
 $('tr-pole').addEventListener('input',()=>{nachali();if(!current||current.mode!=='write'||!$('glag-past')||!$('glag-part'))return;const p=$('glag-past').value,a=$('glag-part').value,r=proverit(current.verb,p,a,current.accent);$('glag-progress').textContent=(p?(r.past?'Вторая форма верна. ':'Вторая форма пока не подходит. '):'')+(a?(r.participle?'Третья форма верна. ':'Третья форма пока не подходит. '):'')||'Введите обе формы.';if(r.verno)$('tr-pole').querySelector('[data-i]').click();});
 $('tr-pole').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();$('tr-pole').querySelector('[data-i]')?.click();}});
 const restart=()=>{current=null;trainer();};
 for(const id of ['glag-level','glag-group','glag-accent'])$(id).addEventListener('change',()=>{limit=30;nachali();render();restart();});
 for(const id of ['glag-mode','glag-count'])$(id).addEventListener('change',()=>{nachali();restart();});
 $('glag-start').addEventListener('click',()=>{nachali();restart();});
 const refresh=()=>{try{pages=listyGlagoly({tip:$('glag-printtype').value,level:Number($('glag-printlevel').value),group:$('glag-printgroup').value,accent:$('glag-printaccent').value,chb:$('glag-bw').checked,otvety:$('glag-answers').checked,verbs:qCustom??undefined});$('glag-preview').innerHTML=pages.slice(0,2).map((p,i)=>'<svg role="img" aria-label="Лист '+(i+1)+'" viewBox="0 0 210 297">'+svgGlagolyParts([...p,{t:'книжкой.рф',x:171,y:285,size:3.4,c:'#777777',sleva:true}])+'</svg>').join('');$('glag-printstatus').textContent='Листов: '+pages.length+'.'+(pages.length>2?' В предпросмотре первые два.':'');}catch(e){pages=[];$('glag-preview').innerHTML='';$('glag-printstatus').textContent=e.message;}};
 for(const id of ['glag-printtype','glag-printlevel','glag-printgroup','glag-printaccent','glag-bw','glag-answers'])$(id).addEventListener('change',()=>{nachali();if(!['glag-bw','glag-answers'].includes(id))qCustom=null;refresh();});
 $('glag-pdf').addEventListener('click',async()=>{const b=$('glag-pdf');if(!pages.length)return;b.disabled=true;nachali();try{const {savePdf}=await import('./save-pdf.js');await savePdf(await glagolyPdf(pages),'Неправильные глаголы.pdf',b);$('glag-printstatus').textContent='PDF готов.';}catch(e){$('glag-printstatus').textContent='Не удалось подготовить PDF. Попробуйте ещё раз.';}finally{b.disabled=false;}});
 render();refresh();root.dataset.gotovo='1'; if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
/** Шрифты для IPA: отдельный Liberation Serif; на старом Safari используется локальный PDF с растровой страницей. */
export async function glagolyPdf(pages){
 const full=pages.map(p=>[...p,{t:'книжкой.рф',x:171,y:285,size:3.4,c:'#777777',sleva:true}]);
 const ipaBytes=async()=>{const r=await fetch(new URL('../fonts/LiberationSerif-Regular.ttf',import.meta.url));if(!r.ok)throw Error('Шрифт');return r.arrayBuffer();};
 try{
  const [{createDocWithFont},{narisovat},{shrift}]=await Promise.all([import('./engine/compose.js'),import('./engine/semya-pdf.js'),import('./engine/holst.js')]);
  const {doc,font,bold}=await createDocWithFont(...await Promise.all([shrift('Regular'),shrift('Bold')]));
  const ipa=await doc.embedFont(await ipaBytes(),{subset:true}),mm=72/25.4;doc.setTitle('Неправильные глаголы');
  for(const p of full){const pg=doc.addPage([210*mm,297*mm]);narisovat(pg,p.filter(q=>!q.ipa),{font,bold,vid:cvetBukv});narisovat(pg,p.filter(q=>q.ipa),{font:ipa,bold:ipa,vid:cvetBukv});}
  return doc.save();
 }catch{
  const [{PDFDocument},{holst}]=await Promise.all([import('../vendor/pdf-lib.esm.min.js'),import('./engine/holst.js')]);
  const ipa=await new FontFace('GlagIPA PDF',await ipaBytes()).load();document.fonts.add(ipa);
  const doc=await PDFDocument.create(),mm=72/25.4,k=8;doc.setTitle('Неправильные глаголы');
  for(const p of full){const canvas=await holst(p.filter(q=>!q.ipa),{okno:[0,0,210,297],k,vid:cvetBukv,fon:'#fff'});try{const g=canvas.getContext('2d');for(const q of p.filter(q=>q.ipa)){g.setTransform(k,0,0,k,q.x*k,q.y*k);g.textAlign=q.sleva?'left':'center';g.fillStyle=q.c||'#222222';g.font=q.size+'px "GlagIPA PDF"';g.fillText(q.t,0,0);}const png=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('PDF')),'image/png'));const im=await doc.embedPng(await png.arrayBuffer());doc.addPage([210*mm,297*mm]).drawImage(im,{x:0,y:0,width:210*mm,height:297*mm});}finally{canvas.width=canvas.height=1;}}
  return doc.save();
 }
}
if(typeof document!=='undefined'){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>initGlagoly());else initGlagoly();}
