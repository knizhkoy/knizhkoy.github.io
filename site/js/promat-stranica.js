import {TOPICS,FOLK,DEFAULT_BOOK,PROJECT_FIELDS,defaultFields,TASKS,MEASURES,whole,task,convert,readProject,report,questions,projectPages,MODES,COLORS,blankPattern,samplePattern,paint,normalizedPattern} from './engine/promat.js';
import {vSvg} from './engine/list.js';
import {shrift} from './engine/holst.js';
import {gotovo,schitaem} from './engine/zadachka.js';
const $=id=>document.getElementById(id), esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const STORE='promat-project-v1',root=$('promat');
const defaults=()=>({id:'folk',student:'Коля и Лена',grade:'3',place:'Мой класс',size:'8',fields:{},edits:{},variants:{},mode:'both',pattern:samplePattern('both'),color:1,taskId:'purchase',taskValues:TASKS[0].fields.map(f=>String(f.def)),taskBook:DEFAULT_BOOK.map(x=>({id:x.id,values:[...x.values]})),measure:'arshin',direction:'to',amount:'2',elbow:'30'});
if(root){
 let state=defaults(),photos=[null,null],epochs=[0,0],model=null,rows=[],layout=null,counted=false,restored=false;
 try{const raw=localStorage.getItem(STORE);if(raw&&raw.length<150000){const s=JSON.parse(raw);if(s&&TOPICS.some(t=>t.id===s.id)&&TASKS.some(t=>t.id===s.taskId)){const base=defaults();state={...base,...s};state.fields=s.fields&&typeof s.fields==='object'?s.fields:{};state.edits=s.edits&&typeof s.edits==='object'?s.edits:{};state.variants=s.variants&&typeof s.variants==='object'?s.variants:{};state.pattern=normalizedPattern(s.pattern,s.mode);if(!Array.isArray(state.taskBook))state.taskBook=base.taskBook;restored=true;}}}catch{state=defaults();}
 const count=()=>{if(!counted){counted=true;schitaem('promat');}};
 const set=(id,v)=>{$(id).value=String(v);};
 const group=()=>state.fields[state.id]||(state.fields[state.id]=defaultFields(state.id));
 const edits=()=>state.edits[state.id]||(state.edits[state.id]={});
 const versions=()=>state.variants[state.id]||(state.variants[state.id]={});
 function fieldHTML(f){
  const [k,label,type,def,choices]=f,v=group()[k]??def;
  if(type==='choice'||type==='folk'){
   const list=type==='folk'?FOLK.filter(q=>k==='p3'?q.kind==='загадка':q.kind!=='загадка').map(q=>[String(q.id),q.text]):choices.map(x=>Array.isArray(x)?x:[x,x]);
   return '<label>'+esc(label)+'<select data-pm-field="'+k+'" id="pm-field-'+k+'">'+list.map(([a,b])=>'<option value="'+esc(a)+'"'+(String(v)===String(a)?' selected':'')+'>'+esc(b)+'</option>').join('')+'</select></label>';
  }
  return '<label>'+esc(label)+'<input id="pm-field-'+k+'" data-pm-field="'+k+'" type="text" maxlength="60" value="'+esc(v)+'" '+(type==='whole'?'inputmode="numeric"':type==='number'?'inputmode="decimal"':'')+' autocomplete="off"></label>';
 }
 function drawFields(){
  $('pm-fields').innerHTML=(PROJECT_FIELDS[state.id]||[]).map(fieldHTML).join('');
  $('pm-pattern-wrap').hidden=state.id!=='pattern';$('pm-family-hint').hidden=state.id!=='family';
  if(state.id==='pattern')drawPattern();
 }
 function drawTaskFields(){
  const t=TASKS.find(x=>x.id===state.taskId)||TASKS[0];
  if(!Array.isArray(state.taskValues)||state.taskValues.length!==t.fields.length)state.taskValues=t.fields.map(f=>String(f.def));
  $('pm-task-fields').innerHTML=t.fields.map((f,i)=>'<label>'+esc(f.name)+'<input type="text" maxlength="12" inputmode="numeric" autocomplete="off" id="pm-task-'+i+'" data-pm-task="'+i+'" value="'+esc(state.taskValues[i])+'"></label>').join('');
 }
 function drawBook(){const b=Array.isArray(state.taskBook)?state.taskBook:[];$('pm-book').innerHTML=b.map((q,i)=>{try{const z=task(q.id,q.values);return '<li>'+esc(z.prompt)+' <strong>'+esc(z.answer)+'</strong> <button class="btn" type="button" data-drop-task="'+i+'">Убрать</button></li>';}catch{return '';}}).join('');}
 function drawTask(){
  try{const r=task(state.taskId,state.taskValues);$('pm-task-answer').innerHTML='<h3>Условие</h3><p>'+esc(r.prompt)+'</p><details><summary>Краткая запись и решение</summary><ul>'+r.brief.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul><p>'+esc(r.calc)+'</p></details><p class="sk-itogo">Ответ: '+esc(r.answer)+'</p>';}
  catch(e){$('pm-task-answer').textContent=e.message;}
 }
 function drawMeasure(){
  $('pm-elbow-wrap').hidden=state.measure!=='lokot';
  try{const r=convert(state.measure,state.amount,state.direction,state.elbow);$('pm-measure-answer').innerHTML='<p class="sk-itogo">'+esc(r.display)+'</p><p>'+esc(r.detail)+'</p><p>'+esc(r.source)+'</p>';}
  catch(e){$('pm-measure-answer').textContent=e.message;}
 }
 function drawPattern(focus){
  const q=state.pattern,labels=['белая','синяя','красная','жёлтая'];
  $('pm-grid').innerHTML=q.map((c,i)=>'<button type="button" class="promat-cell promat-color'+c+'" data-cell="'+i+'" aria-label="Ряд '+(Math.floor(i/8)+1)+', клетка '+(i%8+1)+', '+labels[c]+'" title="Ряд '+(Math.floor(i/8)+1)+', клетка '+(i%8+1)+'"></button>').join('');
  $('pm-colors').querySelectorAll('[data-color]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.color)===state.color)));
  if(focus!==undefined)$('pm-grid').querySelector('[data-cell="'+focus+'"]')?.focus();
 }
 function drawSpeech(){
  $('pm-speech').innerHTML=rows.map((r,i)=>'<div class="promat-sentence"><label>Предложение '+(i+1)+'<select data-pm-variant="'+r.index+'" aria-label="Вариант предложения '+(i+1)+'"><option value="0"'+(versions()[r.index]!==1?' selected':'')+'>Первый вариант</option><option value="1"'+(versions()[r.index]===1?' selected':'')+'>Другой вариант</option></select></label><label><span class="promat-visually">Текст предложения '+(i+1)+'</span><textarea maxlength="500" rows="3" data-pm-edit="'+r.index+'" aria-label="Текст предложения '+(i+1)+'">'+esc(r.text)+'</textarea></label></div>').join('');
 }
 function drawPreview(){
  const plan=layout;if(!plan){$('pm-preview').innerHTML='';return;}
  $('pm-preview').innerHTML=plan.pages.map((p,i)=>{const a=plan.frames[i],photo=a?photos[a.slot]:null,im=photo?'<image href="'+photo.url+'" x="'+a.x+'" y="'+a.y+'" width="'+a.w+'" height="'+a.h+'" preserveAspectRatio="none"/>':'';return '<figure><svg viewBox="0 0 210 297" role="img" aria-label="Страница проекта '+(i+1)+'"><rect width="210" height="297" fill="#fff"/>'+im+vSvg(p)+'</svg><figcaption>Лист '+(i+1)+' из '+plan.pages.length+'</figcaption></figure>';}).join('');
 }
 function update({speech=true}={}){
  try{
   model=readProject(state.id,group(),{student:state.student,grade:state.grade,place:state.place,mode:state.mode,pattern:state.pattern,taskId:state.taskId,taskValues:state.taskValues,taskBook:state.taskBook});
   rows=report(model,Number(state.size),edits(),versions());
   layout=projectPages(model,rows,photos.map(Boolean));
   $('pm-result').innerHTML='<p class="sk-itogo">Проект: '+esc(model.project.title)+'</p><p>Цель: '+esc(model.project.goal)+'</p><p>'+esc(model.project.showWeb)+'</p><p>Листов: '+layout.pages.length+'. Рассказ: '+rows.length+' предложений.</p>';
   $('pm-pdf').disabled=$('pm-txt').disabled=false;
   if(speech)drawSpeech();
   $('pm-questions').innerHTML=questions(model).map(([q,a],i)=>'<details><summary>'+esc((i+1)+'. '+q)+'</summary><p>'+esc(a)+'</p></details>').join('');
   drawPreview();
  }catch(e){layout=null;model=null;rows=[];$('pm-result').textContent=e.message||'Проверьте поля.';$('pm-pdf').disabled=$('pm-txt').disabled=true;$('pm-preview').innerHTML='';$('pm-questions').innerHTML='';if(speech)$('pm-speech').innerHTML='';}
 }
 function restoreUI(){
  for(const [id,k] of [['pm-project','id'],['pm-name','student'],['pm-grade','grade'],['pm-place','place'],['pm-size','size'],['pm-mode','mode'],['pm-task-kind','taskId'],['pm-measure','measure'],['pm-direction','direction'],['pm-amount','amount'],['pm-elbow','elbow']])set(id,state[k]);
  drawFields();drawTaskFields();drawTask();drawBook();drawMeasure();update();
 }
 function inputs(e){
  const el=e.target,id=el.id;
  if(el.dataset.pmField!==undefined){count();group()[el.dataset.pmField]=el.value;update();return;}
  if(el.dataset.pmTask!==undefined){count();state.taskValues[Number(el.dataset.pmTask)]=el.value;drawTask();if(state.id==='family')update();return;}
  if(el.dataset.pmEdit!==undefined){count();edits()[el.dataset.pmEdit]=el.value;update({speech:false});return;}
  if(el.dataset.pmVariant!==undefined){count();versions()[el.dataset.pmVariant]=Number(el.value);delete edits()[el.dataset.pmVariant];update();return;}
  const map={'pm-name':'student','pm-grade':'grade','pm-place':'place','pm-size':'size','pm-amount':'amount','pm-elbow':'elbow','pm-measure':'measure','pm-direction':'direction'};
  if(map[id]){count();state[map[id]]=el.value;if(['pm-amount','pm-elbow','pm-measure','pm-direction'].includes(id))drawMeasure();else update();return;}
  if(id==='pm-project'){count();state.id=el.value;drawFields();update();return;}
  if(id==='pm-task-kind'){count();state.taskId=el.value;state.taskValues=TASKS.find(t=>t.id===state.taskId).fields.map(f=>String(f.def));drawTaskFields();drawTask();if(state.id==='family')update();return;}
  if(id==='pm-mode'){count();state.mode=el.value;state.pattern=normalizedPattern(state.pattern,state.mode);drawPattern();update();}
 }
 // select выдаёт change, текстовые поля – input. Не дублируем обработку.
 root.addEventListener('input',e=>{if(e.target.tagName!=='SELECT'&&e.target.type!=='file')inputs(e);});
 root.addEventListener('change',e=>{if(e.target.tagName==='SELECT')inputs(e);if(e.target.type==='file'&&e.target.dataset.photo!==undefined)loadPhoto(Number(e.target.dataset.photo),e.target.files?.[0]);});
 $('pm-grid').addEventListener('click',e=>{const b=e.target.closest('[data-cell]');if(!b)return;count();const i=Number(b.dataset.cell);state.pattern=paint(state.pattern,state.mode,Math.floor(i/8),i%8,state.color);drawPattern(i);update();});
 $('pm-grid').addEventListener('keydown',e=>{const b=e.target.closest('[data-cell]');const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-8,ArrowDown:8}[e.key];if(!b||!delta)return;const i=Number(b.dataset.cell),n=i+delta;if(n>=0&&n<64&&(Math.abs(delta)===8||Math.floor(i/8)===Math.floor(n/8))){e.preventDefault();$('pm-grid').querySelector('[data-cell="'+n+'"]')?.focus();}});
 $('pm-colors').addEventListener('click',e=>{const b=e.target.closest('[data-color]');if(b){count();state.color=Number(b.dataset.color);drawPattern();}});
 $('pm-clear-pattern').addEventListener('click',()=>{count();state.pattern=blankPattern();drawPattern();update();});
 $('pm-sample-pattern').addEventListener('click',()=>{count();state.pattern=samplePattern(state.mode);drawPattern();update();});
 $('pm-reset-speech').addEventListener('click',()=>{count();state.edits[state.id]={};state.variants[state.id]={};update();});
 $('pm-add-task').addEventListener('click',()=>{count();try{const t=task(state.taskId,state.taskValues);if(state.taskBook.length>=4)throw Error('В сборнике уже четыре дополнительные задачи. Уберите одну.');if(state.taskBook.some(q=>task(q.id,q.values).prompt===t.prompt))throw Error('Такая задача уже есть в сборнике.');state.taskBook.push({id:state.taskId,values:[...state.taskValues]});drawBook();$('pm-book-note').textContent='Задача добавлена. При печати одинаковые условия не повторяются.';if(state.id==='family')update();}catch(e){$('pm-book-note').textContent=e.message;}});
 $('pm-book').addEventListener('click',e=>{const b=e.target.closest('[data-drop-task]');if(!b)return;count();state.taskBook.splice(Number(b.dataset.dropTask),1);drawBook();if(state.id==='family')update();});
 $('pm-use-task').addEventListener('click',()=>{count();state.id='family';set('pm-project','family');drawFields();update();$('pm-project-top').scrollIntoView({block:'start'});});
 function clearPhoto(slot){epochs[slot]++;photos[slot]=null;set('pm-photo-'+slot,'');$('pm-photo-msg-'+slot).textContent='Рамка без фотографии.';update({speech:false});}
 $('pm-remove-photo-0').addEventListener('click',()=>clearPhoto(0));$('pm-remove-photo-1').addEventListener('click',()=>clearPhoto(1));
 async function loadPhoto(slot,file){
  if(!file)return;count();const n=++epochs[slot], msg=$('pm-photo-msg-'+slot);msg.textContent='Подготавливаем фотографию…';let u='';
  try{
   if(file.size>30*1024*1024)throw Error('Файл слишком большой. Выберите фото до 30 МБ.');
   u=URL.createObjectURL(file);const im=new Image();await new Promise((resolve,reject)=>{im.onload=resolve;im.onerror=()=>reject(Error('Не удалось открыть фото. Используйте JPEG или PNG.'));im.src=u;});
   const iw=im.naturalWidth,ih=im.naturalHeight;if(!iw||!ih)throw Error('Пустая фотография.');
   const ratio=174/104,sw=Math.min(iw,ih*ratio),sh=sw/ratio;
   const w=Math.max(1,Math.min(1600,Math.round(sw))),h=Math.max(1,Math.round(w/ratio));
   const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const cx=canvas.getContext('2d');if(!cx)throw Error('Не удалось открыть холст.');
   cx.fillStyle='#fff';cx.fillRect(0,0,w,h);cx.drawImage(im,(iw-sw)/2,(ih-sh)/2,sw,sh,0,0,w,h);
   const url=canvas.toDataURL('image/jpeg',.84),jpg=Uint8Array.from(atob(url.split(',')[1]),c=>c.charCodeAt(0));
   if(epochs[slot]!==n)return;photos[slot]={jpg,url};msg.textContent='Фото добавлено. Обрезано по центру рамки.';update({speech:false});
  }catch(e){if(epochs[slot]===n)msg.textContent=e.message||'Не удалось открыть фотографию.';}finally{if(u)URL.revokeObjectURL(u);}
 }
 $('pm-remember').addEventListener('click',()=>{count();if(!model){$('pm-save-note').textContent='Сначала исправьте поля проекта.';return;}try{localStorage.setItem(STORE,JSON.stringify(state));$('pm-save-note').textContent='Поля и рассказ запомнены на этом устройстве. Фото не сохраняются.';}catch{$('pm-save-note').textContent='Браузер не разрешил сохранить поля.';}});
 $('pm-erase').addEventListener('click',()=>{count();try{localStorage.removeItem(STORE);}catch{}state=defaults();epochs=epochs.map(x=>x+1);photos=[null,null];for(let i=0;i<2;i++){set('pm-photo-'+i,'');$('pm-photo-msg-'+i).textContent='Рамка без фотографии.';}restoreUI();$('pm-save-note').textContent='Сохранённые поля стёрты. Показан образец.';});
 $('pm-pdf').addEventListener('click',async()=>{if(!layout||!model)return;count();const b=$('pm-pdf'),note=$('pm-download-note'),snap=layout,imgs={};for(const [i,a] of Object.entries(snap.frames)){const photo=photos[a.slot];if(photo)imgs[i]={jpg:photo.jpg,x:a.x,y:a.y,w:a.w,h:a.h};}b.disabled=true;note.textContent='Собираем PDF…';try{const {listyPdf}=await import('./engine/list-pdf.js'),{savePdf}=await import('./save-pdf.js');const fonts=await Promise.all(['Regular','Bold'].map(async f=>new Uint8Array(await shrift(f))));const pdf=await listyPdf(snap.pages,fonts,'Проект по математике',imgs);await savePdf(pdf,'proekt-po-matematike.pdf',b);note.textContent='PDF собран.';}catch(e){note.textContent='Не удалось собрать PDF. Проверьте фото и попробуйте снова.';}finally{b.disabled=!layout;}});
 $('pm-txt').addEventListener('click',()=>{if(!model||!rows.length)return;count();const t=[model.project.title,model.student+', '+model.grade+' класс',model.place,'',...rows.map(x=>x.text),'',model.project.showWeb].join('\n'),u=URL.createObjectURL(new Blob(['\ufeff'+t],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download='rasskaz-po-matematike.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);$('pm-download-note').textContent='Рассказ подготовлен.';});
 const quiz=[['Сколько сантиметров в двух аршинах?',['142,24','71,12','213,36'],0,'Два аршина: 2 · 71,12 = 142,24 см.'],['Сколько дней в високосном феврале?',['28','29','30'],1,'В високосном году февраль имеет 29 дней.'],['Как записать число четыре римскими цифрами?',['VI','XI','IV'],2,'I перед V означает вычитание единицы.'],['Сколько нулей после единицы в миллионе?',['6','9','3'],0,'Миллион = 1 000 000.'],['Двадцать один … Какое слово нужно?',['рубля','рубль','рублей'],1,'21 оканчивается на 1, но не на 11.']];
 let qi=0;
 function qdraw(){const q=quiz[qi];$('pm-quiz-question').textContent=q[0];$('pm-quiz-options').innerHTML=q[1].map((x,i)=>'<button type="button" class="btn" data-choice="'+i+'">'+esc(x)+'</button>').join('');$('pm-quiz-result').textContent='';}
 $('pm-quiz-options').addEventListener('click',e=>{const b=e.target.closest('[data-choice]');if(b){count();const q=quiz[qi];$('pm-quiz-result').textContent=(Number(b.dataset.choice)===q[2]?'Верно. ':'Проверьте ответ. ')+q[3];}});
 $('pm-quiz-next').addEventListener('click',()=>{qi=(qi+1)%quiz.length;qdraw();});
 restoreUI();qdraw();if(restored)$('pm-save-note').textContent='Восстановлены ранее сохранённые поля. Фото нужно добавить заново.';gotovo('promat');
}
