import { BANK,STORIES,IZLOZHENIYA,NOM_TIP,MINUTY,MAX,KRITERII,PRIMER,gotovyyVariant,sobratVariant,zadacha,kontekst,proverit,slova,ocenka,ostatok,vremya,planPodgotovki,listPlana } from './engine/ogerus.js';
import { gotovo, schitaem } from './engine/zadachka.js';
const $=id=>document.getElementById(id);
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(t,data='',primary=false)=>`<button type="button" class="btn${primary?' primary':''}" ${data}>${t}</button>`;
const paras=s=>String(s).split('\n\n').map(p=>`<p>${e(p)}</p>`).join('');
const ol=arr=>`<ol>${arr.map(t=>`<li>${e(t)}</li>`).join('')}</ol>`;
const sel=(id,arr,selected)=>`<select id="${id}">${arr.map(([v,t])=>`<option value="${e(v)}"${String(v)===String(selected)?' selected':''}>${e(t)}</option>`).join('')}</select>`;
const num=(id,t,v,max=99999)=>`<label>${t}<input type="number" inputmode="numeric" min="0" step="1" max="${max}" id="${id}" value="${v}"></label>`;
const check=(id,t,checked=false)=>`<label class="ogers-check"><input type="checkbox" id="${id}" ${checked?'checked':''}><span>${t}</span></label>`;
let variant=gotovyyVariant(0),answers={},checked={},essayTopic=0,manualDone=false,timer=null,start=null,timerInitial=MINUTY*60,remaining=MINUTY*60,playCount={v:0,t:0};
let trainN=2,trainI=0,trainSolved=0,trainCorrect=0,trainChecked=false,trainSelf=false,trainTopic=0,trainPoints=0,trainMax=0;
const audioStop=()=>{try{window.speechSynthesis?.cancel();}catch{}};
function playIz(t,where){
 const msg=$('or-'+where+'-audio-msg');
 if(playCount[where]>=2){msg.textContent='Два прослушивания использованы.';return;}
 try {
  const api=window.speechSynthesis;
  const voice=api?.getVoices().find(v=>/^ru(?:-|_|$)/i.test(v.lang)&&v.localService!==false);
  if(!api||!voice||!window.SpeechSynthesisUtterance){msg.textContent='Русский голос недоступен. Попросите взрослого прочитать текст дважды.';return;}
  audioStop();const u=new SpeechSynthesisUtterance(t.text);u.lang='ru-RU';u.voice=voice;u.rate=.92;u.onerror=()=>{msg.textContent='Не удалось прочитать текст. Можно попросить взрослого прочитать его.';};api.speak(u);playCount[where]++;msg.textContent='Прослушиваний: '+playCount[where]+' из 2.';
 }catch{msg.textContent='Не удалось включить голос. Попросите взрослого прочитать текст.';}
}
const audioBox=(t,w)=>`<p>Прослушайте текст два раза, передайте все три микротемы. Не менее 70 слов.</p><div class="ogers-buttons">${btn('Прослушать текст',`data-action="play" data-w="${w}"`,true)}${btn('Остановить чтение','data-action="stop"')}</div><p id="or-${w}-audio-msg" role="status"></p><details><summary>Текст для взрослого, если нет голоса</summary><h4>${e(t.title)}</h4>${paras(t.text)}</details>`;
function taskHtml(t,prefix){
 return `<div class="ogers-task"><h3>№ ${t.n}. ${e(NOM_TIP[t.n])}</h3><p>${e(t.prompt)}</p>${t.data.rules?`<ul>${t.data.rules.map((r,i)=>`<li><b>${'АБВ'[i]}.</b> ${e(r)}</li>`).join('')}</ul>`:''}${t.data.display?`<p class="ogers-source">${e(t.data.display)}</p>`:''}${t.options.length?ol(t.options):''}<label>Ответ<input type="text" id="or-${prefix}-ans-${t.n}" data-answer="${t.n}" autocomplete="off" spellcheck="false" maxlength="120"></label><div class="ogers-buttons">${btn('Проверить',`data-action="check" data-n="${t.n}"`,true)}${btn('Подсказка',`data-action="hint" data-n="${t.n}"`)}</div><p id="or-${prefix}-hint-${t.n}" hidden>${e(t.hint)}</p><div class="ogers-result" id="or-${prefix}-res-${t.n}" aria-live="polite"></div></div>`;
}
const modelIz=t=>`<h4>Микротемы</h4>${ol(t.micro)}<h4>Образец сжатия, ${slova(t.model)} слов</h4>${paras(t.model)}<p>ИК1: три микротемы. ИК2: убраны подробности и повторы во всех абзацах. ИК3: последовательность мыслей сохранена.</p>`;
const modelEssay=t=>`<h4>План</h4>${ol(t.plan)}<h4>Образец сочинения, ${slova(t.model)} слов</h4>${paras(t.model)}<p>СК1: тезис отвечает на вопрос; СК2: два примера из текста и пояснение каждого; СК3: связное рассуждение; СК4: вступление, основная часть и вывод.</p>`;
const essayLabel=t=>`<p><b>${t.type}.</b> ${e(t.prompt)} Приведи два примера из прочитанного текста, поясни каждый. Сделай вывод. Не менее 70 слов.</p>`;
function result(t,a){const ok=proverit(t,a);return `<p class="${ok?'ogers-good':'ogers-bad'}"><b>${ok?'Верно: 1 балл.':'Неверно: 0 баллов.'}</b> Ответ: ${e(t.answer)}</p>${ol(t.steps)}`;}
function stopTimer(){if(timer!==null)clearInterval(timer);timer=null;if(start!==null){remaining=Math.max(0,timerInitial-Math.floor((Date.now()-start)/1000));start=null;}}
function renderTimer(){ $('or-clock').textContent=vremya(remaining);$('or-timer-start').textContent=timer===null?'Запустить таймер':'Пауза'; }
function toggleTimer(){if(timer!==null){stopTimer();renderTimer();return;}if(remaining===0)return;const initial=remaining;timerInitial=initial;start=Date.now();timer=setInterval(()=>{remaining=Math.max(0,initial-Math.floor((Date.now()-start)/1000));$('or-clock').textContent=vremya(remaining);if(!remaining){clearInterval(timer);timer=null;start=null;$('or-clock-note').textContent='Время вышло. Можно проверить работу.';renderTimer();}},250);renderTimer();}
function scoreForm(p=PRIMER){
 const s=(id,label,m,v)=>`<label>${label}${sel('or-score-'+id,Array.from({length:m+1},(_,i)=>[i,i]),v)}</label>`;
 return `<div class="ogers-task"><h4>Изложение</h4>${num('or-score-words1','Слов в изложении',p.words1)}${check('or-score-valid1','Изложение по прослушанному тексту',p.valid1)}${s('ik1','ИК1. Содержание',2,p.ik1)}${s('ik2','ИК2. Сжатие',2,p.ik2)}${num('or-score-ikErr','ИК3. Логические ошибки',p.ikErr,999)}
 <h4>Сочинение</h4>${num('or-score-words13','Слов в сочинении',p.words13)}${check('or-score-valid13','Сочинение по теме и тексту, не сплошной пересказ',p.valid13)}${s('sk1','СК1. Ответ на вопрос',1,p.sk1)}${s('examples','СК2. Подходящие примеры из текста',2,p.examples)}${s('explained','СК2. Примеры, к которым дано пояснение',2,p.explained)}${num('or-score-skErr','СК3. Логические ошибки',p.skErr,999)}${s('sk4','СК4. Композиция',1,p.sk4)}
 <h4>Грамотность двух работ</h4>${num('or-score-gk1','ГК1. Орфографические ошибки',p.gk1,999)}${num('or-score-gk2','ГК2. Пунктуационные ошибки',p.gk2,999)}${num('or-score-gk3','ГК3. Грамматические ошибки',p.gk3,999)}${num('or-score-gk4','ГК4. Речевые ошибки',p.gk4,999)}${num('or-score-fk','ФК1. Фактические ошибки',p.fk,999)}<p>Подсказка: правила начисления баллов приведены в разделе <a href="#kriterii">«Критерии»</a>. Слово с дефисом считается одним. Счётчик слов приблизительный, уточните вручную.</p>${btn('Учесть баллы','data-action="manual"',true)}</div>`;
}
function renderVariant(){
 audioStop();stopTimer();remaining=MINUTY*60;start=null;playCount.v=0;answers={};checked={};manualDone=false;essayTopic=0;$('or-clock-note').textContent='';renderTimer();
 $('or-variant-name').textContent=variant.id==='novyy'?'Новый вариант':'Вариант '+variant.id;
 const t=variant.story;
 $('or-variant-body').innerHTML=`<section class="ogers-task"><h3>№ 1. Сжатое изложение</h3>${audioBox(variant.izl,'v')}<label>Ваше изложение<textarea id="or-izl" rows="6" maxlength="15000" spellcheck="false" autocomplete="off"></textarea></label><p id="or-izl-count">0 слов</p><div id="or-izl-model" hidden></div></section><h3>Текст к заданиям 2 и 3</h3><p class="ogers-source">${e(variant.micro.text)}</p>${variant.tasks.slice(0,8).map(t=>taskHtml(t,'v')).join('')}<h3>Текст к заданиям 10–13</h3><div class="ogers-source"><h4>${e(t.title)}</h4><p>${e(t.text)}</p></div>${variant.tasks.slice(8).map(t=>taskHtml(t,'v')).join('')}<section class="ogers-task"><h3>№ 13. Сочинение</h3><label>Выберите тему${sel('or-essay-topic',t.topics.map((x,i)=>[i,x.type+' '+x.prompt]),0)}</label><div id="or-essay-label">${essayLabel(t.topics[0])}</div><label>Ваше сочинение<textarea id="or-essay" rows="8" maxlength="15000" spellcheck="false"></textarea></label><p id="or-essay-count">0 слов</p><div id="or-essay-model" hidden></div></section><div class="ogers-buttons">${btn('Проверить весь вариант','data-action="checkall"',true)}</div><div id="or-manual" hidden></div>`;
 $('or-summary').textContent='0 из 11 баллов за задания 2–12. Письменные работы проверяются по критериям вручную.';
}
function shortScore(){return variant.tasks.reduce((sum,t)=>sum+(checked[t.n]&&proverit(t,answers[t.n])?1:0),0)}
function summary(){const count=Object.values(checked).filter(Boolean).length;const k=shortScore();$('or-summary').textContent=`${k} из 11 баллов за задания 2–12. Проверено: ${count} из 11. ${count===11?'Оцените изложение, сочинение и грамотность.':'Закончите проверку всех коротких ответов.'}`;}
function checkOne(n){const t=variant.tasks.find(t=>t.n===n);if(!t)return;answers[n]=$('or-v-ans-'+n).value;checked[n]=true;$('or-v-res-'+n).innerHTML=result(t,answers[n]);manualDone=false;summary();}
function showManual(){
 $('or-izl-model').innerHTML=modelIz(variant.izl);$('or-izl-model').hidden=false;
 $('or-essay-model').innerHTML=modelEssay(variant.story.topics[essayTopic]);$('or-essay-model').hidden=false;
 const m=$('or-manual');m.hidden=false;
 m.innerHTML='<h3>Самооценка письменных работ</h3><p>Сравните свои работы с образцами. Сайт не определяет ошибки или качество пояснений автоматически. Введите фактические числа.</p>'+scoreForm({...PRIMER,words1:slova($('or-izl').value),words13:slova($('or-essay').value),valid1:false,valid13:false,ik1:0,ik2:0,ikErr:3,sk1:0,examples:0,explained:0,skErr:3,sk4:0,gk1:0,gk2:0,gk3:0,gk4:0,fk:0})+'<p id="or-manual-result" role="status"></p>';
}
const keys=['words1','words13','valid1','valid13','ik1','ik2','ikErr','sk1','examples','explained','skErr','sk4','gk1','gk2','gk3','gk4','fk'];
function manual(){if(Object.values(checked).filter(Boolean).length!==11){$('or-manual-result').textContent='Проверьте оставшиеся короткие ответы.';return;}
 const v=Object.fromEntries(keys.map(k=>{const el=$('or-score-'+k);return [k,el.type==='checkbox'?el.checked:el.value]}));const r=ocenka({...v,short:shortScore()});
 if(!r.ok){$('or-manual-result').textContent=r.error;return;}manualDone=true;
 $('or-manual-result').innerHTML=`<p>${r.total1}/6 изложение; ${r.short}/11 краткие ответы; ${r.total13}/8 сочинение; ${r.grammar}/13 грамотность.</p>${!r.validGram?'<p>Меньше 140 слов в зачтённых работах: за грамотность 0.</p>':''}`;
 $('or-summary').textContent=`${r.total} из ${MAX} баллов. Шкала 2027 года ещё не утверждена; отметку по старой шкале не ставим.`;
}
$('or-variant-select').onchange=ev=>{schitaem('ogerus');variant=ev.target.value===''?sobratVariant():gotovyyVariant(Number(ev.target.value));renderVariant();};
$('or-new').onclick=()=>{schitaem('ogerus');variant=sobratVariant();$('or-variant-select').value='';renderVariant();};
$('or-reset').onclick=renderVariant;$('or-timer-start').onclick=()=>{schitaem('ogerus');toggleTimer()};$('or-timer-on').onchange=ev=>{if(!ev.target.checked)stopTimer();$('or-timer-box').hidden=!ev.target.checked;renderTimer();};
const vb=$('or-variant-body');
vb.addEventListener('click',ev=>{const b=ev.target.closest('[data-action]');if(!b)return;schitaem('ogerus');
 switch(b.dataset.action){case 'play':playIz(variant.izl,'v');break;case 'stop':audioStop();break;case 'check':checkOne(Number(b.dataset.n));break;case 'hint':$('or-v-hint-'+b.dataset.n).hidden=false;break;case 'checkall':variant.tasks.forEach(t=>checkOne(t.n));stopTimer();renderTimer();showManual();break;case 'manual':manual();break;}
});
vb.addEventListener('input',ev=>{const el=ev.target;schitaem('ogerus');
 if(el.dataset.answer){const n=Number(el.dataset.answer);answers[n]=el.value;checked[n]=false;$('or-v-res-'+n).innerHTML='';manualDone=false;summary();}
 if(el.id==='or-izl'||el.id==='or-essay'){const k=el.id==='or-izl'?'1':'13';$('or-'+(k==='1'?'izl':'essay')+'-count').textContent=slova(el.value)+' слов';const w=$('or-score-words'+k);if(w)w.value=slova(el.value);if(manualDone){manualDone=false;summary();}}
 if(el.id.startsWith('or-score-')&&manualDone){manualDone=false;summary();}
});
vb.addEventListener('change',ev=>{if(ev.target.id==='or-essay-topic'){essayTopic=Number(ev.target.value);$('or-essay-label').innerHTML=essayLabel(variant.story.topics[essayTopic]);$('or-essay').value='';$('or-essay-count').textContent='0 слов';$('or-essay-model').hidden=true;$('or-manual').hidden=true;manualDone=false;summary();}});
renderVariant();
// Тренировка одного номера, включая развёрнутые задания.
function trainItem(){return zadacha(trainN,trainI);}
function trainStats(){ $('or-train-stats').textContent=trainN===1||trainN===13?`Работ проверено: ${trainSolved}. Баллы: ${trainPoints} из ${trainMax}.`:`Верно: ${trainCorrect} из ${trainSolved}.`; }
function trainRender(){
 audioStop();playCount.t=0;trainChecked=false;trainSelf=false;trainTopic=0;
 const t=trainItem();let body='';
 if(trainN===1)body=`<h3>Сжатое изложение</h3>${audioBox(t,'t')}<label>Ваш текст<textarea id="or-t-long" rows="7" maxlength="15000"></textarea></label>`;
 else if(trainN===13)body=`<h3>${e(t.title)}</h3><p class="ogers-source">${e(t.text)}</p><label>Тема${sel('or-t-topic',t.topics.map((a,i)=>[i,a.type+' '+a.prompt]),0)}</label><div id="or-t-topic-label">${essayLabel(t.topics[0])}</div><label>Ваш текст<textarea id="or-t-long" rows="8" maxlength="15000"></textarea></label>`;
 else body=`${kontekst(t)?`<p class="ogers-source">${e(kontekst(t))}</p>`:''}${taskHtml(t,'t')}`;
 if(trainN===1||trainN===13)body+=`<p id="or-t-count">0 слов</p>${btn('Сравнить с образцом','data-action="checklong"',true)}<div id="or-t-long-result"></div>`;
 $('or-train-body').innerHTML=body;trainStats();
}
$('or-train-number').onchange=ev=>{trainN=Number(ev.target.value);trainI=0;trainSolved=0;trainCorrect=0;trainPoints=0;trainMax=0;trainRender();};
$('or-train-next').onclick=()=>{trainI++;trainRender();};
const tb=$('or-train-body');
tb.addEventListener('click',ev=>{const b=ev.target.closest('[data-action]');if(!b)return;schitaem('ogerus');const t=trainItem();
 switch(b.dataset.action){
 case 'play':playIz(t,'t');break;
 case 'stop':audioStop();break;
 case 'hint':$('or-t-hint-'+trainN).hidden=false;break;
 case 'check':{const input=$('or-t-ans-'+trainN);if(!input.value.trim()){$('or-t-res-'+trainN).textContent='Введите ответ.';break;}const ok=proverit(t,input.value);$('or-t-res-'+trainN).innerHTML=result(t,input.value);if(!trainChecked){trainSolved++;if(ok)trainCorrect++;trainChecked=true;trainStats();}break;}
 case 'checklong':{const input=$('or-t-long');if(!input.value.trim()){$('or-t-long-result').textContent='Сначала напишите работу.';break;}const m=trainN===1?MAX_IZL_LOCAL:8;const short=slova(input.value)<70;const content=trainN===1?modelIz(t):modelEssay(t.topics[trainTopic]);$('or-t-long-result').innerHTML=content+`<p>${short?'Менее 70 слов: за содержание 0 баллов.':'Оцените по критериям на странице.'}</p><label>Ваш балл${sel('or-t-points',Array.from({length:(short?0:m)+1},(_,i)=>[i,i]),0)}</label>${btn('Учесть балл','data-action="train-self"',true)}`;trainChecked=true;break;}
 case 'train-self':if(!trainSelf&&trainChecked){trainSelf=true;trainSolved++;trainPoints+=Number($('or-t-points').value);trainMax+=trainN===1?6:8;trainStats();b.disabled=true;}break;
 }
});
const MAX_IZL_LOCAL=6;
tb.addEventListener('input',ev=>{if(ev.target.id==='or-t-long'){$('or-t-count').textContent=slova(ev.target.value)+' слов';$('or-t-long-result').innerHTML='';trainChecked=false;}});
tb.addEventListener('change',ev=>{if(ev.target.id==='or-t-topic'){trainTopic=Number(ev.target.value);$('or-t-topic-label').innerHTML=essayLabel(trainItem().topics[trainTopic]);$('or-t-long').value='';$('or-t-count').textContent='0 слов';$('or-t-long-result').innerHTML='';trainChecked=false;}});
trainRender();
// Мой план: цель рассчитывается лишь как ориентир по доле старого максимума.
const known=$('or-plan-known');known.innerHTML=Array.from({length:11},(_,i)=>check('or-known-'+(i+2),'№ '+(i+2)+'. '+NOM_TIP[i+2],i<5)).join('');
function plan(){const found=Array.from({length:11},(_,i)=>i+2).filter(n=>$('or-known-'+n).checked);return planPodgotovki($('or-goal').value,found,$('or-plan-iz').value,$('or-plan-soch').value,$('or-plan-gram').value,$('or-weeks').value)}
function showPlan(){const r=plan();$('or-plan-result').innerHTML=r.ok?`<p class="sk-itogo">Сейчас: ${r.base} из 38 баллов</p><p>Тренировочная цель: ${r.goalPoints} баллов. ${r.need?'До цели '+r.need+' баллов.':'Вы уже достигли ориентира.'} Это расчёт сайта по доле максимума 2026 года, не новая шкала. ${r.grammarAdvice}</p><details><summary>Что учить первым и сколько можно добрать</summary>${ol(r.focus.map(x=>x.name+' – до '+x.gain+' баллов.'))}</details><h3>Календарь</h3>${r.calendar.map(x=>`<p><b>Неделя ${x.week}.</b> ${e(x.tasks.join('; '))}.</p>`).join('')}`:`<p>${e(r.error)}</p>`;$('or-plan-pdf').disabled=!r.ok;}
$('or-plan-fields').addEventListener('input',()=>{schitaem('ogerus');showPlan();});showPlan();
export async function pdfPlana(pages){
 try{const [{listyPdf},{shrift}]=await Promise.all([import('./engine/list-pdf.js'),import('./engine/holst.js')]);const fonts=await Promise.all(['Regular','Bold'].map(async t=>new Uint8Array(await shrift(t))));return await listyPdf(pages,fonts,'План подготовки к ОГЭ');}catch(first){
 const [{PDFDocument},{holst}]=await Promise.all([import('pdf-lib'),import('./engine/holst.js')]);const doc=await PDFDocument.create(),k=72/25.4;doc.setTitle('План подготовки к ОГЭ');
 for(const page of pages){const c=await holst(page,{okno:[0,0,210,297],k:200/25.4,vid:q=>({vnutri:q.c||'#222'}),fon:'#fff'});try{const blob=await new Promise((res,rej)=>c.toBlob(b=>b?res(b):rej(new Error('PDF')),'image/png'));const img=await doc.embedPng(await blob.arrayBuffer());doc.addPage([210*k,297*k]).drawImage(img,{x:0,y:0,width:210*k,height:297*k});}finally{c.width=c.height=1;}}
 return doc.save();
 }
}
$('or-plan-pdf').onclick=async()=>{const b=$('or-plan-pdf'),r=plan();if(!r.ok)return;b.disabled=true;try{const {savePdf}=await import('./save-pdf.js');await savePdf(await pdfPlana(listPlana(r)),'plan-oge-russkiy.pdf',b);$('or-plan-msg').textContent='PDF собран.';}catch{$('or-plan-msg').textContent='Не получилось собрать PDF. Попробуйте ещё раз.';}finally{b.disabled=!plan().ok;}};
window.addEventListener('pagehide',()=>{audioStop();stopTimer();});
gotovo('ogerus');
