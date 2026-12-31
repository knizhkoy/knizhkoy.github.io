import {BANK,STORIES,NOM_TIP,MINUTY,MAKS,KRITERII,gotovyyVariant,sobratVariant,zadacha,tekst,proverit,slova,ocenkaEssay,testovyj,vremya,planPodgotovki,listPlana} from './engine/egerus.js';
import {gotovo,schitaem} from './engine/zadachka.js';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(name,action,n='',primary=false)=>'<button type="button" class="btn'+(primary?' primary':'')+'" data-action="'+action+'"'+(n!==''?' data-n="'+n+'"':'')+'>'+name+'</button>';
const list=a=>'<ol>'+a.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol>';
const ball=n=>n%100>=11&&n%100<=14?'баллов':n%10===1?'балл':n%10>=2&&n%10<=4?'балла':'баллов';
const doBall=n=>n%10===1&&n%100!==11?'балла':'баллов';
const testball=n=>ball(n)==='балл'?'тестовый балл':ball(n)==='балла'?'тестовых балла':'тестовых баллов';
const p=s=>String(s).trim().split('\n').filter(Boolean).map(t=>'<p>'+esc(t)+'</p>').join('');
const label=(id,t,m)=>'<label>'+t+'<select id="'+id+'">'+Array.from({length:m+1},(_,i)=>'<option value="'+i+'">'+i+'</option>').join('')+'</select></label>';
let variant=gotovyyVariant(0),scores={},timer=null,remaining=MINUTY*60,start=0,init=remaining,essayDone=false,essayScore=0;
let trainN=4,trainI=0,trainCount=0,trainTotal=0,trainFull=0,trainMax=0,trainChecked=false;
function taskHtml(t,prefix){
 return '<section class="egrus-task"><h3>№ '+t.n+'. '+esc(NOM_TIP[t.n])+' · '+t.maxPoints+' '+(t.maxPoints===1?'балл':'балла')+'</h3><p>'+esc(t.prompt)+'</p>'+(t.context?'<div class="egrus-context">'+p(t.context)+'</div>':'')+(t.options.length?list(t.options):'')+
 '<label>Ответ<input type="text" id="er-'+prefix+'-ans-'+t.n+'" autocomplete="off" maxlength="120" spellcheck="false" data-answer="'+t.n+'"></label><div class="egrus-buttons">'+btn('Проверить','check',t.n,true)+btn('Подсказка','hint',t.n)+'</div><p id="er-'+prefix+'-hint-'+t.n+'" hidden>'+esc(t.hint)+'</p><div role="status" id="er-'+prefix+'-res-'+t.n+'"></div></section>';
}
function essayHtml(t,prefix){
return '<section class="egrus-task"><h3>№ 27. Сочинение · 22 балла</h3><p>'+esc(t.prompt)+'</p><label>Ваше сочинение<textarea id="er-'+prefix+'-essay" rows="9" maxlength="20000" autocomplete="off" spellcheck="false"></textarea></label><p id="er-'+prefix+'-count">0 слов</p>'+btn('Подсказка','essayhint',27)+'<p id="er-'+prefix+'-hint-27" hidden>'+esc(t.hint)+'</p><div id="er-'+prefix+'-essay-result"></div></section>';
}
function essayModel(t,prefix){
return '<h4>План</h4>'+list(t.steps)+'<h4>Образец сочинения ('+slova(t.model)+' слов)</h4>'+p(t.model)+'<details><summary>Как оценить свою работу</summary>'+KRITERII.map(([k,n,m,r])=>'<p><b>'+k+'. '+esc(n)+' (до '+m+')</b>: '+esc(r)+'</p>').join('')+'</details><label class="egrus-check"><input type="checkbox" id="er-'+prefix+'-valid"><span>Работа написана по тексту, это не переписывание и не пересказ без комментария</span></label>'+KRITERII.map(([k,n,m])=>label('er-'+prefix+'-'+k,k+'. '+esc(n),m)).join('')+btn('Учесть баллы','manual',27,true)+'<p id="er-'+prefix+'-manual-result" role="status"></p>';
}
function result(t,input){const v=proverit(t,input);return '<p class="'+(v===t.maxPoints?'egrus-good':'egrus-bad')+'"><b>'+v+' из '+t.maxPoints+' '+doBall(t.maxPoints)+'.</b> Ответ: '+esc(t.displayAnswer)+'</p>'+list(t.steps);}
function timerShow(){$('er-clock').textContent=vremya(remaining);$('er-timer-start').textContent=timer===null?'Запустить таймер':'Пауза';}
function stop(){if(timer!==null){remaining=Math.max(0,init-Math.floor((Date.now()-start)/1000));clearInterval(timer);timer=null;}timerShow();}
function toggle(){if(timer!==null){stop();return;}if(!remaining)return;start=Date.now();init=remaining;timer=setInterval(()=>{remaining=Math.max(0,init-Math.floor((Date.now()-start)/1000));if(!remaining){stop();$('er-clock-note').textContent='Время вышло. Проверьте вариант.';}timerShow();},250);timerShow();}
function textHtml(st,mask){return '<div class="egrus-context"><b>'+esc(st.title)+' (текст составлен для тренировки)</b>'+p(tekst(st,mask,true))+'</div>';}
function render(){
 stop();remaining=MINUTY*60;timerShow();$('er-clock-note').textContent='';scores={};essayDone=false;essayScore=0;
 $('er-name').textContent=typeof variant.id==='number'?'Вариант '+variant.id:'Новый вариант';
 $('er-body').innerHTML='<h3>Текст к заданиям 1–3</h3>'+textHtml(variant.first,true)+variant.tasks.slice(0,3).map(t=>taskHtml(t,'v')).join('')+variant.tasks.slice(3,22).map(t=>taskHtml(t,'v')).join('')+'<h3>Текст к заданиям 23–27</h3>'+textHtml(variant.last,false)+variant.tasks.slice(22).map(t=>taskHtml(t,'v')).join('')+essayHtml(variant.essay,'v')+btn('Проверить весь вариант','all','',true);
 $('er-summary').textContent='Проверено 0 из 26 коротких ответов.';
}
function summary(){
 const count=Object.keys(scores).length;const sum=Object.values(scores).reduce((s,x)=>s+x,0);
 $('er-summary').textContent=count===26&&essayDone?'Итог: '+(sum+essayScore)+' из 50 первичных баллов. По шкале 2026 года: '+testovyj(sum+essayScore)+' '+testball(testovyj(sum+essayScore))+'. Шкала 2027 года ещё не утверждена.':'Проверено '+count+' из 26 коротких ответов.'+(count?' Баллы: '+sum+' из 28.':'')+(count===26?' Оцените сочинение вручную.':'');
}
function checkOne(n){const t=variant.tasks[n-1],input=$('er-v-ans-'+n);scores[n]=proverit(t,input.value);$('er-v-res-'+n).innerHTML=result(t,input.value);summary();}
function manual(prefix,t){
 const r=ocenkaEssay($('er-'+prefix+'-essay').value,$('er-'+prefix+'-valid').checked,KRITERII.map(([k])=>Number($('er-'+prefix+'-'+k).value)));
 if(!r.ok){$('er-'+prefix+'-manual-result').textContent=r.error;return;}
 $('er-'+prefix+'-manual-result').textContent='Самооценка: '+r.total+' из 22. '+(r.words<150?'Менее 150 слов – 0 баллов.':!$('er-'+prefix+'-valid').checked?'Работа не засчитывается.':'Проверьте критерии с учителем.');
 if(prefix==='v'){essayDone=true;essayScore=r.total;summary();}
 else if(!trainChecked){trainChecked=true;trainCount++;trainMax+=22;trainTotal+=r.total;if(r.total===22)trainFull++;trainStats();}
}
$('er-variant').onchange=ev=>{schitaem('egerus');variant=Number(ev.target.value)===8?sobratVariant():gotovyyVariant(Number(ev.target.value));render();};
$('er-new').onclick=()=>{schitaem('egerus');variant=sobratVariant();$('er-variant').value='8';render();};
$('er-reset').onclick=()=>render();
$('er-timer-on').onchange=e=>{if(!e.target.checked)stop();$('er-timer-box').hidden=!e.target.checked;};
$('er-timer-start').onclick=()=>{schitaem('egerus');toggle();};
$('er-body').addEventListener('click',e=>{const b=e.target.closest('[data-action]');if(!b)return;schitaem('egerus');const n=Number(b.dataset.n);
 switch(b.dataset.action){case 'check':checkOne(n);break;case 'hint':$('er-v-hint-'+n).hidden=false;break;case 'essayhint':$('er-v-hint-27').hidden=false;break;case 'all':variant.tasks.forEach(t=>checkOne(t.n));stop();$('er-v-essay-result').innerHTML=essayModel(variant.essay,'v');essayDone=false;summary();break;case 'manual':manual('v',variant.essay);break;}
});
$('er-body').addEventListener('input',e=>{const el=e.target;schitaem('egerus');if(el.dataset.answer){delete scores[Number(el.dataset.answer)];$('er-v-res-'+el.dataset.answer).innerHTML='';summary();}if(el.id==='er-v-essay'){$('er-v-count').textContent=slova(el.value)+' слов';essayDone=false;summary();}if(el.id.startsWith('er-v-K')||el.id==='er-v-valid'){essayDone=false;summary();}});
render();
function trainStats(){$('er-train-stats').textContent='Полностью верно: '+trainFull+' из '+trainCount+'. Баллы: '+trainTotal+' из '+trainMax+'.';}
function trainRender(){const t=zadacha(trainN,trainI);trainChecked=false;$('er-train-body').innerHTML=(t.story!==undefined?textHtml(STORIES[t.story],t.n<=3):'')+(trainN===27?essayHtml(t,'t')+btn('Сравнить с образцом','showessay','',true):taskHtml(t,'t'));trainStats();}
$('er-train-number').onchange=e=>{trainN=Number(e.target.value);trainI=0;trainCount=0;trainTotal=0;trainFull=0;trainMax=0;trainRender();};
$('er-train-next').onclick=()=>{trainI++;trainRender();};
$('er-train-body').addEventListener('click',e=>{const b=e.target.closest('[data-action]');if(!b)return;schitaem('egerus');const t=zadacha(trainN,trainI);switch(b.dataset.action){
case 'check':{const a=$('er-t-ans-'+t.n).value;if(!a.trim()){$('er-t-res-'+t.n).textContent='Введите ответ.';return;}const v=proverit(t,a);$('er-t-res-'+t.n).innerHTML=result(t,a);if(!trainChecked){trainChecked=true;trainCount++;trainFull+=v===t.maxPoints?1:0;trainTotal+=v;trainMax+=t.maxPoints;trainStats();}break;}
case 'hint':case 'essayhint':$('er-t-hint-'+t.n).hidden=false;break;
case 'showessay':$('er-t-essay-result').innerHTML=essayModel(t,'t');break;
case 'manual':manual('t',t);break;
}});
$('er-train-body').addEventListener('input',e=>{if(e.target.id==='er-t-essay')$('er-t-count').textContent=slova(e.target.value)+' слов';});
trainRender();
$('er-plan-known').innerHTML=Array.from({length:26},(_,i)=>'<label class="egrus-check"><input type="checkbox" id="er-known-'+(i+1)+'" '+(i<10?'checked':'')+'><span>№ '+(i+1)+'. '+esc(NOM_TIP[i+1])+'</span></label>').join('');
function plan(){return planPodgotovki($('er-goal').value,Array.from({length:26},(_,i)=>i+1).filter(n=>$('er-known-'+n).checked),$('er-essay-points').value,$('er-weeks').value)}
function showPlan(){const r=plan();$('er-plan-result').innerHTML=r.ok?'<p class="sk-itogo">Сейчас '+r.base+' из 50 первичных</p><p>Цель по шкале 2026 года: '+r.goalPoints+' первичных, недостаёт '+r.need+'.</p><details><summary>Приоритеты и дополнительные баллы</summary>'+list(r.focus.map(x=>x.name+' – до '+x.gain+' '+doBall(x.gain)))+'</details><h3>Календарь</h3>'+r.calendar.map(x=>'<p><b>Неделя '+x.week+'.</b> '+esc(x.tasks.join('; '))+'</p>').join(''):p(r.error);$('er-plan-pdf').disabled=!r.ok;}
$('er-plan-fields').addEventListener('input',()=>{schitaem('egerus');showPlan();});
showPlan();
function scale(){const r=testovyj($('er-primary').value);$('er-scale-answer').textContent=r===null?'Введите целое число от 0 до 50.':r+' '+testball(r)+' по шкале 2026 года.';}
$('er-primary').oninput=()=>{schitaem('egerus');scale();};scale();
export async function pdfPlana(pages){
 const [{listyPdf},{shrift}]=await Promise.all([import('./engine/list-pdf.js'),import('./engine/holst.js')]);const fonts=await Promise.all(['Regular','Bold'].map(async t=>new Uint8Array(await shrift(t))));return listyPdf(pages,fonts,'План подготовки к ЕГЭ');
}
$('er-plan-pdf').onclick=async()=>{const b=$('er-plan-pdf'),r=plan();if(!r.ok)return;b.disabled=true;try{const {savePdf}=await import('./save-pdf.js');await savePdf(await pdfPlana(listPlana(r)),'plan-ege-russkiy.pdf',b);$('er-plan-msg').textContent='PDF собран.';}catch{$('er-plan-msg').textContent='Не получилось собрать PDF. Попробуйте ещё раз.';}finally{b.disabled=!plan().ok;}};
window.addEventListener('pagehide',stop);gotovo('egerus');
