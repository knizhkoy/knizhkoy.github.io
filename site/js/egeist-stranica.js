import {BANK,NOM_TIP,MINUTY,MAKS,POINTS,gotovyyVariant,sobratVariant,zadacha,proverit,ciframi,manual,orientir,testovyj,vremya,planPodgotovki,listPlana,esc,uslovieHtml,bally,sharedKey} from './engine/egeist.js';
import {gotovo,schitaem} from './engine/zadachka.js';
const $=id=>document.getElementById(id);
const btn=(label,action,n='',primary=false)=>'<button type="button" class="btn'+(primary?' primary':'')+'" data-action="'+action+'"'+(n!==''?' data-n="'+n+'"':'')+'>'+label+'</button>';
const paras=s=>String(s).split('\n').map(t=>'<p>'+esc(t)+'</p>').join('');
const list=steps=>'<ul>'+steps.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul>';
const choices=(id,label,max)=>'<label>'+esc(label)+'<select id="'+id+'"><option value="">Выберите балл</option>'+Array.from({length:max+1},(_,i)=>'<option value="'+i+'">'+i+'</option>').join('')+'</select></label>';
let variant=gotovyyVariant(0),scores={},timer=null,remaining=MINUTY*60,start=0,initial=remaining;
const testball=n=>bally(n)==='балл'?'тестовый балл':bally(n)==='балла'?'тестовых балла':'тестовых баллов';
let trainN=1,trainI=0,trainCount=0,trainFull=0,trainTotal=0,trainMax=0,trainChecked=false;
function model(t,prefix){
 const pre='ei2-'+prefix+'-self-'+t.n;
 const fields=choices(pre,'Самооценка',t.maxPoints);
 return '<h4>Образец ответа</h4>'+paras(t.answer)+'<h4>Критерии</h4>'+list(t.criteria)+'<div class="egist-fields">'+fields+'</div>'+btn('Учесть баллы','manual',t.n,true)+'<p role="status" id="ei2-'+prefix+'-manual-'+t.n+'"></p>';
}
function taskHtml(t,prefix,withText=true){
 const pre='ei2-'+prefix;
 let out='<section class="egist-task" id="'+pre+'-task-'+t.n+'"><h3>№ '+t.n+'. '+esc(NOM_TIP[t.n])+' · '+t.maxPoints+' '+bally(t.maxPoints)+'</h3>'+uslovieHtml(t,withText);
 if(t.part===1)out+='<label>Ответ<input type="text" id="'+pre+'-ans-'+t.n+'" data-answer="'+t.n+'" inputmode="text" autocomplete="off" spellcheck="false" maxlength="60"></label><div class="egist-buttons">'+btn('Проверить','check',t.n,true)+btn('Подсказка','hint',t.n)+'</div>';
 else out+='<label>Ваш ответ<textarea id="'+pre+'-ans-'+t.n+'" data-answer="'+t.n+'" rows="5" maxlength="12000" autocomplete="off"></textarea></label><div class="egist-buttons">'+btn('Сверить с образцом','model',t.n,true)+btn('Подсказка','hint',t.n)+'</div>';
 out+='<p id="'+pre+'-hint-'+t.n+'" hidden>'+esc(t.hint)+'</p><div id="'+pre+'-res-'+t.n+'" role="status"></div></section>';
 return out;
}
function result(t,input){const v=proverit(t,input);return '<p class="'+(v===t.maxPoints?'egist-good':'egist-bad')+'"><b>'+v+' из '+t.maxPoints+' '+(t.maxPoints===1?'балла':'баллов')+'.</b> '+(!v&&ciframi(t,input)?'Год верный, но на экзамене его нужно записать словами. ':'')+'Ответ: '+esc(t.displayAnswer)+'</p>'+list(t.steps);}
function timerShow(){$('ei2-clock').textContent=vremya(remaining);$('ei2-timer-start').textContent=timer===null?'Запустить таймер':'Пауза';}
function stop(){if(timer!==null){remaining=Math.max(0,initial-Math.floor((Date.now()-start)/1000));clearInterval(timer);timer=null;}timerShow();}
function toggle(){if(timer!==null){stop();return;}if(!remaining)return;start=Date.now();initial=remaining;timer=setInterval(()=>{remaining=Math.max(0,initial-Math.floor((Date.now()-start)/1000));if(!remaining){stop();$('ei2-clock-note').textContent='Время вышло. Проверьте вариант.';}timerShow();},250);timerShow();}
function render(){
 stop();remaining=MINUTY*60;timerShow();$('ei2-clock-note').textContent='';scores={};
 $('ei2-name').textContent=variant.id?'Вариант '+variant.id:'Новый вариант';
 const seen=new Set(),draw=t=>{const k=sharedKey(t),withContext=!k||!seen.has(k);if(k)seen.add(k);return taskHtml(t,'v',withContext);};
 $('ei2-body').innerHTML='<h3>Часть 1</h3>'+variant.tasks.slice(0,12).map(draw).join('')+'<h3>Часть 2</h3>'+variant.tasks.slice(12).map(draw).join('')+btn('Проверить краткие ответы','all','',true)+'<p id="ei2-summary-bottom" class="sostav-otvet" role="status"></p><div id="ei2-errors"></div>';
 summary();
}
function summary(){
 const n=Object.keys(scores).length,sum=Object.values(scores).reduce((a,b)=>a+b,0);
 const o=orientir(sum);
 $('ei2-summary').textContent=n===22?'Итог: '+sum+' из '+MAKS+' первичных баллов (≈ '+o.percent+'% от максимума). Тестовый ориентир: ≈ '+o.test+' (наш расчёт по шкале 2026 года, не официальная шкала 2027 года).':'Проверено '+n+' из 22 заданий.'+(n?' Учтено баллов: '+sum+'.':'')+(n===12?' Теперь оцените развёрнутые ответы.':'');
 $('ei2-summary-bottom').textContent=$('ei2-summary').textContent;
 const mistakes=variant.tasks.filter(t=>scores[t.n]!==undefined&&scores[t.n]<t.maxPoints);
 $('ei2-errors').innerHTML=n===22?(mistakes.length?'<h3>Разбор ошибок</h3><ul>'+mistakes.map(t=>'<li><a href="#ei2-v-task-'+t.n+'">№ '+t.n+'. '+esc(NOM_TIP[t.n])+' – '+scores[t.n]+' из '+t.maxPoints+'</a></li>').join('')+'</ul>':'<p>Все задания оценены на максимальный балл.</p>'):'';
}
function checkOne(t,prefix,allowEmpty=false){
 const val=$('ei2-'+prefix+'-ans-'+t.n).value;
 if(!val.trim()&&!allowEmpty){$('ei2-'+prefix+'-res-'+t.n).textContent='Введите ответ.';return;}
 const v=proverit(t,val);$('ei2-'+prefix+'-res-'+t.n).innerHTML=result(t,val);
 if(prefix==='v'){scores[t.n]=v;summary();}
 else record(t,v);
}
function record(t,v){if(!trainChecked){trainChecked=true;trainCount++;trainFull+=v===t.maxPoints?1:0;trainTotal+=v;trainMax+=t.maxPoints;trainStats();}}
function manualValue(t,prefix){
 return manual(t,$('ei2-'+prefix+'-self-'+t.n)?.value??'');
}
function onAction(e,prefix){
 const el=e.target.closest('[data-action]');if(!el)return;schitaem('egeist');const n=Number(el.dataset.n),t=prefix==='v'?variant.tasks[n-1]:zadacha(trainN,trainI),pre='ei2-'+prefix;
 switch(el.dataset.action){
 case 'check':checkOne(t,prefix);break;
 case 'hint':$(pre+'-hint-'+n).hidden=false;break;
 case 'model':$(pre+'-res-'+n).innerHTML=model(t,prefix);if(prefix==='v'){delete scores[n];summary();}break;
 case 'manual':{
  const v=manualValue(t,prefix),msg=$(pre+'-manual-'+n);
  if(v===null){msg.textContent='Выберите балл по критериям.';break;}
  msg.textContent='Самооценка: '+v+' из '+t.maxPoints+'. Сравните ответ с критериями.';
  if(prefix==='v'){scores[n]=v;summary();}else record(t,v);
  break;}
 case 'all':variant.tasks.filter(q=>q.part===1).forEach(q=>checkOne(q,'v',true));break;
 }
}
function trainStats(){$('ei2-train-stats').textContent='Полностью верно с первой проверки: '+trainFull+' из '+trainCount+'. Баллы: '+trainTotal+' из '+trainMax+'.';}
function trainRender(){trainChecked=false;$('ei2-train-body').innerHTML=taskHtml(zadacha(trainN,trainI),'t');trainStats();}
function plan(){return planPodgotovki($('ei2-goal').value,Array.from({length:22},(_,i)=>i+1).filter(n=>$('ei2-known-'+n).checked),$('ei2-weeks').value);}
function showPlan(){const r=plan();$('ei2-plan-result').innerHTML=r.ok?'<p class="sk-itogo">Сейчас '+r.base+' из 43 первичных</p><p>Цель по тренировочному ориентиру: '+r.goalPoints+' первичных баллов. Не хватает: '+r.need+'.</p><details><summary>С каких номеров начать</summary>'+list(r.focus.map(f=>f.name+' – до '+f.gain+' '+bally(f.gain)))+'</details><h3>Календарь</h3>'+r.calendar.map(w=>'<p><b>Неделя '+w.week+'.</b> '+esc(w.tasks.join('; '))+'</p>').join(''):paras(r.error);$('ei2-plan-pdf').disabled=!r.ok;}
function scale(){const o=orientir($('ei2-primary').value),old=testovyj($('ei2-old-primary').value);$('ei2-scale-answer').textContent=o===null?'Введите целое число от 0 до 43.':'≈ '+o.percent+'% от 43 баллов. Тестовый ориентир: ≈ '+o.test+' (наш расчёт, не официальная шкала).';$('ei2-old-answer').textContent=old===null?'Введите целое число от 0 до 42.':old+' '+testball(old)+' по официальной шкале 2026 года.';}
export async function pdfPlana(pages){
 const [{listyPdf},{shrift}]=await Promise.all([import('./engine/list-pdf.js'),import('./engine/holst.js')]);
 const fonts=await Promise.all(['Regular','Bold'].map(async t=>new Uint8Array(await shrift(t))));return listyPdf(pages,fonts,'План подготовки к ЕГЭ по истории');
}
export function init(){
 if(!$('egeist')||$('egeist').dataset.gotovo)return;
 $('ei2-variant').onchange=e=>{schitaem('egeist');variant=Number(e.target.value)===8?sobratVariant():gotovyyVariant(Number(e.target.value));render();};
 $('ei2-new').onclick=()=>{schitaem('egeist');variant=sobratVariant();$('ei2-variant').value='8';render();};
 $('ei2-reset').onclick=render;
 $('ei2-timer-on').onchange=e=>{if(!e.target.checked)stop();$('ei2-timer-box').hidden=!e.target.checked;};
 $('ei2-timer-start').onclick=()=>{schitaem('egeist');toggle();};
 $('ei2-body').addEventListener('click',e=>onAction(e,'v'));
 $('ei2-body').addEventListener('input',e=>{
  const el=e.target;schitaem('egeist');const match=el.id.match(/^ei2-v-(?:ans|self)-(\d+)/);
  if(match){const n=Number(match[1]);delete scores[n];if(el.dataset.answer)$('ei2-v-res-'+n).innerHTML='';else if($('ei2-v-manual-'+n))$('ei2-v-manual-'+n).textContent='';summary();}
 });
 $('ei2-train-number').onchange=e=>{schitaem('egeist');trainN=Number(e.target.value);trainI=0;trainCount=0;trainFull=0;trainTotal=0;trainMax=0;trainRender();};
 $('ei2-train-next').onclick=()=>{schitaem('egeist');trainI++;trainRender();};
 $('ei2-train-body').addEventListener('click',e=>onAction(e,'t'));
 $('ei2-train-body').addEventListener('input',e=>{if(e.target.dataset.answer)$('ei2-t-res-'+e.target.dataset.answer).innerHTML='';});
 $('ei2-plan-known').innerHTML=Array.from({length:22},(_,i)=>'<label class="egist-check"><input type="checkbox" id="ei2-known-'+(i+1)+'" '+(i<7?'checked':'')+'><span>№ '+(i+1)+'. '+esc(NOM_TIP[i+1])+'</span></label>').join('');
 $('ei2-plan-fields').addEventListener('input',()=>{schitaem('egeist');showPlan();});
 $('ei2-primary').oninput=$('ei2-old-primary').oninput=()=>{schitaem('egeist');scale();};
 $('ei2-plan-pdf').onclick=async()=>{const b=$('ei2-plan-pdf'),r=plan();if(!r.ok)return;b.disabled=true;try{const {savePdf}=await import('./save-pdf.js');await savePdf(await pdfPlana(listPlana(r)),'plan-ege-istoriya.pdf',b);$('ei2-plan-msg').textContent='PDF собран.';}catch{$('ei2-plan-msg').textContent='Не получилось собрать PDF. Попробуйте ещё раз.';}finally{b.disabled=!plan().ok;}};
 window.addEventListener('pagehide',stop);
 render();trainRender();showPlan();scale();gotovo('egeist');
}
if(typeof document!=='undefined')init();
