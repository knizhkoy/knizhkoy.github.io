import {TOPICS,SUBJECTS,KINDS,SKILLS,CHECKS,QUIZ,FIELDS,topic,findTopics,defaults,intro,topicText,planText,checklistText,checklist,bibliography,sortBibliography,quizAt} from './engine/indpro.js';
import {gotovo,schitaem} from './engine/zadachka.js';
const root=document.getElementById('indpro'),el=k=>document.getElementById('ip-'+k);
const val=k=>el(k).value;const esc=v=>String(v).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
let current=TOPICS[0],entries=[],qi=0,score=0,answered=false;
const filterKeys=['grade','subject','kind','weeks','skill'];
const bibKeys=['b-kind','b-title','b-author','b-responsibility','b-city','b-publisher','b-year','b-pages','b-journal','b-issue','b-site','b-url','b-access'];
const outputIds=['topic-text','intro-text','plan-text','check-text','bib-text'];
const storeKey='indpro-project-v1';
function selectTopic(t){
 current=t;el('topic-name').textContent=t.title;el('topic-text').value=topicText(t);
 const d=defaults(t);for(const [k] of FIELDS)el('f-'+k).value=d[k];
 renderIntro();
}
function filter(){
 const a=findTopics(Object.fromEntries(filterKeys.map(k=>[k,val(k)])));el('count').textContent='Подходит тем: '+a.length;
 el('cards').innerHTML=a.length?a.map(t=>'<button type="button" class="ip-card" data-topic="'+t.id+'"><strong>'+esc(t.title)+'</strong><span>'+esc(t.kind)+' · '+esc(t.difficulty)+'</span><span>Срок от '+t.weeks+' нед. · '+t.grades.join(' и ')+' кл.</span></button>').join(''):'<p>Нет тем с такими условиями. Увеличьте срок или измените вид и умение.</p>';
}
function renderIntro(){el('intro-text').value=intro(current,Object.fromEntries(FIELDS.map(([k])=>[k,val('f-'+k)])),val('length'));}
function renderPlan(){try{el('plan-text').value=planText(val('defence'),val('plan-weeks'));el('plan-error').textContent='';}catch(e){el('plan-error').textContent=e.message;el('plan-text').value='';}}
const checked=()=>Array.from(root.querySelectorAll('input[data-check]:checked'),x=>Number(x.value));
function renderCheck(){const ids=checked(),c=checklist(ids);el('check-count').textContent='Готово: '+c.done.length+' из '+CHECKS.length;el('check-text').value=checklistText(ids);}
function bibFields(){
 const kind=val('b-kind');root.querySelectorAll('[data-bib-show]').forEach(label=>{label.hidden=!label.dataset.bibShow.split(' ').includes(kind);});renderBib();
}
function bibInput(){return Object.fromEntries(bibKeys.map(k=>[k.slice(2),val(k)]));}
function renderBib(){try{el('bib-record').value=bibliography(bibInput());el('bib-error').textContent='';}catch(e){el('bib-record').value='';el('bib-error').textContent=e.message;}el('bib-add').disabled=!val('bib-record');}
function renderEntries(){el('bib-text').value=sortBibliography(entries).join('\n\n');el('bib-entries').innerHTML=entries.map((t,i)=>'<li>'+esc(t)+' <button type="button" class="btn" data-remove-bib="'+i+'">Убрать</button></li>').join('');}
function question(){const q=quizAt(qi);el('q-num').textContent='Вопрос '+(qi+1)+' из '+QUIZ.length;el('q-text').textContent=q.question;el('q-a').textContent=q.options[0];el('q-b').textContent=q.options[1];el('q-a').disabled=false;el('q-b').disabled=false;el('q-next').hidden=true;el('q-restart').hidden=true;el('q-result').textContent='';answered=false;}
function answer(i){if(answered)return;answered=true;const q=quizAt(qi),ok=i===q.correct;if(ok)score++;el('q-result').textContent=(ok?'Верно. ':'Правильный ответ: '+q.options[q.correct]+'. ')+q.explanation;el('q-a').disabled=true;el('q-b').disabled=true;el('q-next').textContent=qi===QUIZ.length-1?'Итог':'Следующий вопрос';el('q-next').hidden=false;}
const exportTitles={'topic-text':'Тема проекта','intro-text':'Введение проекта','plan-text':'План проекта','check-text':'Проверка оформления','bib-text':'Список литературы','bib-record':'Библиографическая запись'};
function download(data,name,type){const url=URL.createObjectURL(new Blob([data],{type})),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);}
async function output(t){
 const id=t.dataset.out,mode=t.dataset.mode,value=val(id),msg=el(id+'-status');if(!value.trim()){msg.textContent='Сначала заполните текст.';return;}
 if(mode==='copy'){try{await navigator.clipboard.writeText(value);msg.textContent='Скопировано.';}catch{el(id).select();msg.textContent='Скопируйте выделенный текст.';}return;}
 if(mode==='txt'){download(value,'individualnyy-proekt-'+id+'.txt','text/plain;charset=utf-8');msg.textContent='Текст готов.';return;}
 t.disabled=true;msg.textContent='Готовим PDF…';
 try{
 const [{makePdf},{savePdf},fonts]=await Promise.all([import('./engine/indpro-pdf.js'),import('./save-pdf.js'),Promise.all(['Regular','Bold'].map(async n=>{const r=await fetch(new URL('../fonts/PTSans-'+n+'.ttf',import.meta.url));if(!r.ok)throw Error('Шрифт недоступен');return new Uint8Array(await r.arrayBuffer());}))]);
 savePdf(await makePdf(exportTitles[id],value,fonts),'individualnyy-proekt-'+id+'.pdf',t);msg.textContent='PDF готов.';
 }catch{msg.textContent='Не удалось собрать PDF. Попробуйте ещё раз.';}finally{t.disabled=false;}
}
function save(){
 try{const ids=[...filterKeys,...bibKeys,...FIELDS.map(([k])=>'f-'+k),...outputIds,'bib-record','length','defence','plan-weeks'];
 localStorage.setItem(storeKey,JSON.stringify({topic:current.id,fields:Object.fromEntries(ids.map(k=>[k,val(k)])),checks:checked(),entries}));el('save-status').textContent='Сохранено на этом устройстве.';}
 catch{el('save-status').textContent='Не удалось сохранить на этом устройстве.';}
}
function restore(){
 try{const raw=localStorage.getItem(storeKey);if(!raw)return;const saved=JSON.parse(raw);selectTopic(topic(saved.topic));entries=Array.isArray(saved.entries)?saved.entries.filter(x=>typeof x==='string'):[];for(const [k,v] of Object.entries(saved.fields||{})){if(el(k)&&typeof v==='string')el(k).value=v;}
 root.querySelectorAll('input[data-check]').forEach(x=>x.checked=(saved.checks||[]).includes(Number(x.value)));filter();bibFields();renderEntries();renderCheck();for(const k of [...outputIds,'bib-record'])if(typeof saved.fields?.[k]==='string')el(k).value=saved.fields[k];
 el('save-status').textContent='Восстановлено с этого устройства.';}catch{}
}
function erase(){try{localStorage.removeItem(storeKey);}catch{};filterKeys.forEach((k,i)=>el(k).value=['10','Русский язык','','8',''][i]);el('length').value='medium';root.querySelectorAll('input[data-check]').forEach(x=>x.checked=false);entries=[];bibKeys.forEach(k=>{if(k!=='b-kind')el(k).value='';});el('b-kind').value='book';el('defence').value=initialEnd();el('b-access').value=new Date().toISOString().slice(0,10);el('plan-weeks').value='4';selectTopic(TOPICS[0]);filter();renderPlan();renderCheck();bibFields();renderEntries();el('save-status').textContent='Сохранённые данные стёрты, показан исходный образец.';}
const initialEnd=()=>{const now=new Date();now.setDate(now.getDate()+28);return [now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');};
root.addEventListener('input',e=>{const k=e.target.id.slice(3);if(filterKeys.includes(k))filter();if(k.startsWith('f-')||k==='length')renderIntro();if(k==='defence'||k==='plan-weeks')renderPlan();if(bibKeys.includes(k))bibFields();if(k==='bib-record')el('bib-add').disabled=!val('bib-record').trim();if(e.target.matches('input[data-check]'))renderCheck();if(e.target.matches('input,textarea,select'))schitaem('indpro');});
root.addEventListener('change',e=>{if(e.target.tagName==='SELECT')e.target.dispatchEvent(new Event('input',{bubbles:true}));});
root.addEventListener('click',async e=>{const t=e.target.closest('button');if(!t)return;
 if(t.dataset.topic){selectTopic(topic(t.dataset.topic));el('topic-name').scrollIntoView({block:'nearest'});schitaem('indpro');}
 if(t.dataset.out){await output(t);return;}
 if(t.id==='ip-save'){save();return;}if(t.id==='ip-erase'){erase();return;}
 if(t.id==='ip-bib-add'&&val('bib-record').trim()){entries.push(val('bib-record').trim());renderEntries();}
 if(t.dataset.removeBib!==undefined){entries.splice(Number(t.dataset.removeBib),1);renderEntries();}
 if(t.id==='ip-q-a'||t.id==='ip-q-b'){answer(t.id==='ip-q-a'?0:1);schitaem('indpro');}
 if(t.id==='ip-q-next'){if(qi===QUIZ.length-1){el('q-num').textContent='Тест завершён';el('q-text').textContent='Правильных ответов: '+score+' из '+QUIZ.length;el('q-result').textContent='';el('q-next').hidden=true;el('q-restart').hidden=false;}else{qi++;question();}}
 if(t.id==='ip-q-restart'){qi=0;score=0;question();}
 if(t.id==='ip-rebuild'){renderIntro();}
});
el('defence').value=initialEnd();el('b-access').value=new Date().toISOString().slice(0,10);selectTopic(current);filter();renderPlan();renderCheck();bibFields();renderEntries();question();restore();try{gotovo('indpro');}catch{root.dataset.gotovo='1';}
