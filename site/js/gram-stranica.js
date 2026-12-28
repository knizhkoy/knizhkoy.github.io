import {PAGES,zagruzit} from './engine/gram-dannye.js';
import {SUBJECTS,TENSES,PRONOUNS,formyGlagola,predlozhenie,vseVremena,mestoimenie,mnozhestvennoe,artikl,zadaniya} from './engine/gram.js';
import {VERB_FORMS} from './engine/gram-verbs-formy.js';
import {trenazher} from './engine/trenazher.js';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const opt=(v,t)=>'<option value="'+esc(v)+'">'+esc(t)+'</option>';
const select=(id,label,options)=>'<label>'+label+'<select id="'+id+'">'+options.map(o=>opt(...o)).join('')+'</select></label>';
const input=(id,label,value,placeholder='')=>'<label>'+label+'<input id="'+id+'" value="'+esc(value)+'" placeholder="'+esc(placeholder)+'" autocomplete="off" spellcheck="false"></label>';
const kind=(s)=>({gap:'Вставь форму',error:'Исправь ошибку',transform:'Преобразуй',compare:'Выбери по смыслу',hint:'Слова и правила'}[s]||'Выберите ответ');
const OSOBYE=['modalnye-glagoly-v-angliyskom','uslovnye-predlozheniya-v-angliyskom','stepeni-sravneniya-v-angliyskom','there-is-there-are','predlogi-v-angliyskom'],OSOBYE2=['gerundiy','passivnyy-zalog-v-angliyskom','prityazhatelnyy-padezh-v-angliyskom','kosvennaya-rech-v-angliyskom'],OSOBYE3=['vremya-na-angliyskom','frazovye-glagoly'],OSOBYE4=['voprosy-v-angliyskom','poryadok-slov-v-angliyskom'],OSOBYE5=['some-any','much-many','poryadkovye-chislitelnye-v-angliyskom'],OSOBYE6=['complex-object','to-be-going-to','used-to'];
const spisok='<datalist id="gram-verbs">'+Object.keys(VERB_FORMS).map(v=>opt(v,v)).join('')+'</datalist>';
const all='vremena-v-angliyskom',be='glagol-to-be',pr='mestoimeniya-v-angliyskom',pl='mnozhestvennoe-chislo-v-angliyskom',ar='artikli-v-angliyskom';
function timeline(id){
 const [p,a]=id.split('-'),now=60,point=p==='past'?27:p==='future'?94:now,perfect=id.includes('perfect'),cont=id.includes('continuous');
 const label=perfect?(cont?'длительность до опорного момента':'событие раньше опорного момента'):(cont?'процесс вокруг опорного момента':p==='present'?'повторение или факт':'событие в выбранном времени');
 let shapes='';if(perfect){shapes='<line x1="'+(point-23)+'" y1="15" x2="'+point+'" y2="15" stroke="#a55d00" stroke-width="'+(cont?5:1.8)+'"/><circle cx="'+(point-23)+'" cy="15" r="3" fill="#a55d00"/><path d="M'+point+' 15l-5 -3v6Z" fill="#a55d00"/>'; }
 else if(cont)shapes='<line x1="'+(point-12)+'" y1="15" x2="'+(point+12)+'" y2="15" stroke="#a55d00" stroke-width="5" stroke-linecap="round"/>';
 else if(p==='present')shapes=[42,60,78].map(x=>'<circle cx="'+x+'" cy="15" r="3" fill="#a55d00"/>').join('');
 else shapes='<circle cx="'+point+'" cy="15" r="3.2" fill="#a55d00"/>';
 return '<svg class="gram-line" role="img" aria-label="'+esc(label)+'" viewBox="0 0 120 30"><path d="M4 15H115m-4 -3 4 3-4 3" stroke="#777" fill="none"/><path d="M60 4V26" stroke="#555" stroke-dasharray="2 2"/>'+shapes+(perfect?'<circle cx="'+point+'" cy="15" r="3.3" fill="#fff" stroke="#a55d00"/>':'')+'</svg><small>'+esc(label)+'</small>';
}
function controls(id){
 if(id===pl)return input('gram-word','Существительное','child','book, box, child');
 if(id===ar)return '<div class="sostav-vybor gram-pair">'+input('gram-word','Слово или фраза','hour','apple, university')+select('gram-count','Количество',[['one','Один предмет'],['many','Много предметов'],['mass','Неисчисляемое']])+select('gram-context','Контекст',[['first','Впервые / любой'],['known','Уже известен'],['unique','Единственный'],['general','В общем смысле'],['proper','Имя / город']])+'</div>';
 if(id===pr)return '<div class="sostav-vybor gram-pair">'+select('gram-person','Лицо',PRONOUNS.map(r=>[r[0],r[0]+' – '+r[5]]))+select('gram-role','Вид',[['subject','Подлежащее'],['object','Объектное'],['possessive','Перед существительным'],['absolute','Самостоятельное'],['reflexive','Возвратное'],['demonstrative','Указательное']])+'<div id="gram-dem-controls" hidden>'+select('gram-distance','Расстояние',[['near','Близко'],['far','Далеко']])+select('gram-many','Количество',[['one','Один'],['many','Несколько']])+'</div></div>';
 return '<div class="sostav-vybor gram-pair">'+select('gram-sub','Кто?',SUBJECTS.map(s=>[s,s]))+(id===be?select('gram-tense','Время',[['present-simple','Настоящее'],['past-simple','Прошедшее']]):input('gram-verb','Глагол','play','read, swim, write'))+(id!==be?'<label>Написание<select id="gram-accent"><option value="uk">Британский</option><option value="us">Американский</option></select></label>':'')+select('gram-type','Предложение',[['affirmative','Утверждение'],['negative','Отрицание'],['question','Вопрос'],['short','Краткий ответ']])+'</div>'+input('gram-tail','Конец фразы',id===be?'at home':id==='present-continuous'?'football now':id==='present-perfect'?'football today':'football',id===be?'at school':'football, in the park')+(id!==be?spisok:'');
}
export async function initGram(root=document.getElementById('gram')){
 if(!root||root.dataset.loading)return;root.dataset.loading='1';const id=root.dataset.tema||all;let data,osob;
 try{data=await zagruzit(id);if(OSOBYE.includes(id))osob=(await import('./engine/gram-konstruktor.js')).KONSTR[id];if(OSOBYE2.includes(id))osob=(await import('./engine/gram-konstruktor-2.js')).KONSTR[id];if(OSOBYE3.includes(id))osob=(await import('./engine/gram-konstruktor-3.js')).KONSTR[id];if(OSOBYE4.includes(id))osob=(await import('./engine/gram-konstruktor-4.js')).KONSTR[id];if(OSOBYE5.includes(id))osob=(await import('./engine/gram-konstruktor-5.js')).KONSTR[id];if(OSOBYE6.includes(id))osob=(await import('./engine/gram-konstruktor-6.js')).KONSTR[id];}catch{root.textContent='Не удалось загрузить задания. Обновите страницу.';root.dataset.gotovo='1';return;}
 const $=s=>root.querySelector('#'+s),{goal}=await import('./stats.js');let started=false;const play=()=>{if(!started){started=true;goal('play',{igra:'gram-'+id});}};
 root.innerHTML='<section class="sostav">'+(osob?osob.polya(select,input)+spisok:controls(id))+'<div id="gram-answer" class="sostav-otvet" role="status" aria-live="polite"></div></section><h2 id="trenazher">Тренажёр: '+esc(PAGES[id])+'</h2><section class="sostav">'+select('gram-tr-kind','Вид задания',[['all','Все задания'],['gap','Вставь форму'],['error','Найди ошибку'],['transform','Преобразуй'],['compare','Сравни'],['hint','Слова и правила']])+'<div id="tr-schet"></div><div id="tr-pole"></div><p id="tr-vopros"></p><div id="tr-varianty" class="gram-variants"></div><div id="tr-otvet" role="status"></div><div id="tr-itog"></div><div id="tr-knopki"></div></section>';
 for(const k of ['gram-verb','gram-verb2'])$(k)?.setAttribute('list','gram-verbs');
 const val=s=>$(s)?.value;
 const render=()=>{try{let a;
 if(osob){const n=osob.otvet(val);a=n.glavnoe.map(t=>'<strong lang="en">'+esc(t)+'</strong>').join('<br>')+n.stroki.map(t=>'<p>'+esc(t)+'</p>').join('')+(n.html??'')+(n.eng?'<p lang="en">'+n.eng.map(esc).join('<br>')+'</p>':'')+(n.posle??[]).map(t=>'<p>'+esc(t)+'</p>').join('')+(n.warning?'<p class="hint">'+esc(n.warning)+'</p>':'');}
 else if(id===pl){const n=mnozhestvennoe(val('gram-word'));a='<strong lang="en">'+esc(n.singular)+' → '+esc(n.plural)+'</strong><p>'+esc(n.rule)+'</p>'+(n.variants.length?'<p>Другие варианты: '+esc(n.variants.join(', '))+'</p>':'');}
 else if(id===ar){const n=artikl(val('gram-word'),{count:val('gram-count'),kind:val('gram-context')});a='<strong lang="en">'+esc(n.sentence)+'</strong><p>'+esc(n.rule)+'</p>';}
 else if(id===pr){const r=val('gram-role'),d=$('gram-dem-controls');d.hidden=r!=='demonstrative';if(r==='demonstrative'){const n=val('gram-many'),near=val('gram-distance')==='near',f=n==='one'?(near?'this':'that'):(near?'these':'those');a='<strong lang="en">'+f+(n==='one'?' book':' books')+'</strong><p>'+esc(near?'Предмет рядом.':'Предмет дальше.')+' '+esc(n==='one'?'Один предмет.':'Несколько предметов.')+'</p>';}else{const n=mestoimenie(val('gram-person'),r);a='<strong lang="en">'+esc(n.form)+'</strong><p lang="en">'+esc(n.sentence)+'</p><p>'+esc(n.rule)+'</p>';}}
 else {const o={subject:val('gram-sub'),verb:id===be?'be':val('gram-verb'),type:val('gram-type'),tail:val('gram-tail'),accent:val('gram-accent')||'uk'};
 if(id===all){const list=vseVremena(o);a='<div class="gram-scroll"><table class="sheets kto-chto"><thead><tr><th>Время</th><th>Предложение</th><th>Схема времени</th></tr></thead><tbody>'+list.map(n=>'<tr><td><a href="../'+(PAGES[n.id]?n.id+'/':'vremena-v-angliyskom/#pravila')+'">'+esc(n.name)+'</a></td><td lang="en">'+esc(n.sentence)+'</td><td>'+timeline(n.id)+'</td></tr>').join('')+'</tbody></table></div><p class="hint">Пунктир в середине означает настоящее. Круг – событие, отрезок – процесс, стрелка – связь с опорным моментом. '+esc(list[0].warning)+'</p>';}
 else{const n=predlozhenie({...o,tense:id===be?val('gram-tense'):id});a='<strong lang="en">'+esc(n.sentence)+'</strong><p>'+esc(n.scheme)+'</p><p>'+esc(n.rule)+'</p>'+(n.warning?'<p class="hint">'+esc(n.warning)+'</p>':'');if(id===be&&o.type==='affirmative'&&val('gram-tense')==='present-simple'&&['I','you','he','she','it','we','they'].includes(o.subject)){const c={I:"I'm",you:"You're",he:"He's",she:"She's",it:"It's",we:"We're",they:"They're"}[o.subject];a+='<p lang="en">Кратко: '+esc(c+(o.tail?' '+o.tail:''))+'.</p>';}}
 }
 $('gram-answer').innerHTML=a;
 }catch(e){$('gram-answer').textContent=e.message;}};
 const train=trenazher({nachali:play,vzyat:()=>zadaniya(data,val('gram-tr-kind'),10),shag:d=>d.k?null:{pole:'<p class="gram-prompt">'+esc(d.q.prompt)+'</p>',vopros:kind(d.q.kind)+'.',v:d.q.options.map(t=>({t:esc(t),verno:t===d.q.answer,h:d.q.explanation}))},karta:q=>'<p><strong>'+esc(q.answer)+'</strong></p><p>'+esc(q.explanation)+'</p>',imya:q=>esc(q.prompt)});
 for(const el of root.querySelectorAll('input,select'))if(el.id!=='gram-tr-kind')el.addEventListener(el.tagName==='INPUT'?'input':'change',()=>{play();render();});
 $('gram-tr-kind').addEventListener('change',()=>{play();train();});render();root.dataset.gotovo='1';
 if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
if(typeof document!=='undefined'){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>initGram());else initGram();}
