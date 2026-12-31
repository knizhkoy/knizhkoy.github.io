import {BANK,NOM_TIP,MINUTY,MAKS,POINTS,gotovyyVariant,sobratVariant,zadacha,proverit,zamechanie,manual,orientir,vremya,planPodgotovki,listPlana,esc,uslovieHtml,bally,sharedKey} from './engine/ogeist.js';
import {gotovo,schitaem} from './engine/zadachka.js';
const $=id=>document.getElementById(id);
const btn=(label,action,n='',primary=false)=>'<button type="button" class="btn'+(primary?' primary':'')+'" data-action="'+action+'"'+(n!==''?' data-n="'+n+'"':'')+'>'+label+'</button>';
const paras=s=>String(s).split('\n').map(t=>'<p>'+esc(t)+'</p>').join('');
const list=steps=>'<ul>'+steps.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul>';
const choices=(id,label,max)=>'<label>'+esc(label)+'<select id="'+id+'"><option value="">Выберите балл</option>'+Array.from({length:max+1},(_,i)=>'<option value="'+i+'">'+i+'</option>').join('')+'</select></label>';
let variant=gotovyyVariant(0),scores={},timer=null,remaining=MINUTY*60,start=0,initial=remaining;
let trainN=1,trainI=0,trainCount=0,trainFull=0,trainTotal=0,trainMax=0,trainChecked=false;
function model(t,prefix){
 const pre='oi-'+prefix+'-self-'+t.n;
 const fields=choices(pre,'Самооценка',t.maxPoints);
 return '<h4>Образец ответа</h4>'+paras(t.answer)+'<p class="hint">Сверяйте по смыслу: слова могут быть другими.</p><h4>Критерии</h4>'+list(t.criteria)+'<div class="ogist-fields">'+fields+'</div>'+btn('Учесть баллы','manual',t.n,true)+'<p role="status" id="oi-'+prefix+'-manual-'+t.n+'"></p>';
}
function taskHtml(t,prefix,withText=true){
 const pre='oi-'+prefix;
 let out='<section class="ogist-task" id="'+pre+'-task-'+t.n+'"><h3>№ '+t.n+'. '+esc(NOM_TIP[t.n])+' · '+t.maxPoints+' '+bally(t.maxPoints)+'</h3>'+uslovieHtml(t,withText);
 if(t.part===1)out+='<label>Ответ<input type="text" id="'+pre+'-ans-'+t.n+'" data-answer="'+t.n+'" inputmode="text" autocomplete="off" spellcheck="false" maxlength="60"></label><div class="ogist-buttons">'+btn('Проверить','check',t.n,true)+btn('Подсказка','hint',t.n)+'</div>';
 else out+='<label>Ваш ответ<textarea id="'+pre+'-ans-'+t.n+'" data-answer="'+t.n+'" rows="5" maxlength="12000" autocomplete="off"></textarea></label><div class="ogist-buttons">'+btn('Сверить с образцом','model',t.n,true)+btn('Подсказка','hint',t.n)+'</div>';
 out+='<p id="'+pre+'-hint-'+t.n+'" hidden>'+esc(t.hint)+'</p><div id="'+pre+'-res-'+t.n+'" role="status"></div></section>';
 return out;
}
function result(t,input){const v=proverit(t,input),z=zamechanie(t,input);return '<p class="'+(v===t.maxPoints?'ogist-good':'ogist-bad')+'"><b>'+v+' из '+t.maxPoints+(t.maxPoints===1?' балла':' баллов')+'.</b> Ответ: '+esc(t.displayAnswer)+(t.kind==='pairs'?' или '+esc(t.aliases[0]):'')+'</p>'+(z?'<p>'+esc(z)+'</p>':'')+list(t.steps);}
function timerShow(){$('oi-clock').textContent=vremya(remaining);$('oi-timer-start').textContent=timer===null?'Запустить таймер':'Пауза';}
function stop(){if(timer!==null){remaining=Math.max(0,initial-Math.floor((Date.now()-start)/1000));clearInterval(timer);timer=null;}timerShow();}
function toggle(){if(timer!==null){stop();return;}if(!remaining)return;start=Date.now();initial=remaining;timer=setInterval(()=>{remaining=Math.max(0,initial-Math.floor((Date.now()-start)/1000));if(!remaining){stop();$('oi-clock-note').textContent='Время вышло. Проверьте вариант.';}timerShow();},250);timerShow();}
function render(){
 stop();remaining=MINUTY*60;timerShow();$('oi-clock-note').textContent='';scores={};
 $('oi-name').textContent=variant.id?'Вариант '+variant.id:'Новый вариант';
 const seen=new Set(),draw=t=>{const k=sharedKey(t),withContext=!k||!seen.has(k);if(k)seen.add(k);return taskHtml(t,'v',withContext);};
 $('oi-body').innerHTML='<h3>Часть 1</h3>'+variant.tasks.slice(0,17).map(draw).join('')+'<h3>Часть 2</h3>'+variant.tasks.slice(17).map(draw).join('')+btn('Проверить краткие ответы','all','',true)+'<p id="oi-summary-bottom" class="sostav-otvet" role="status"></p><div id="oi-errors"></div>';
 summary();
}
function summary(){
 const n=Object.keys(scores).length,sum=Object.values(scores).reduce((a,b)=>a+b,0);
 const o=orientir(sum);
 $('oi-summary').textContent=n===23?'Итог: '+sum+' из '+MAKS+' первичных баллов (≈ '+o.percent+'% от максимума). Тренировочный ориентир: «'+o.mark+'» (наш расчёт, не официальная отметка).':'Проверено '+n+' из 23 заданий.'+(n?' Учтено баллов: '+sum+'.':'')+(n===17?' Оцените развёрнутые ответы самостоятельно.':'');
 $('oi-summary-bottom').textContent=$('oi-summary').textContent;
 const mistakes=variant.tasks.filter(t=>scores[t.n]!==undefined&&scores[t.n]<t.maxPoints);
 $('oi-errors').innerHTML=n===23?(mistakes.length?'<h3>Разбор ошибок</h3><ul>'+mistakes.map(t=>'<li><a href="#oi-v-task-'+t.n+'">№ '+t.n+'. '+esc(NOM_TIP[t.n])+' – '+scores[t.n]+' из '+t.maxPoints+'</a></li>').join('')+'</ul>':'<p>Все задания оценены на максимальный балл.</p>'):'';
}
function checkOne(t,prefix,allowEmpty=false){
 const val=$('oi-'+prefix+'-ans-'+t.n).value;
 if(!val.trim()&&!allowEmpty){$('oi-'+prefix+'-res-'+t.n).textContent='Введите ответ.';return;}
 const v=proverit(t,val);$('oi-'+prefix+'-res-'+t.n).innerHTML=result(t,val);
 if(prefix==='v'){scores[t.n]=v;summary();}
 else record(t,v);
}
function record(t,v){if(!trainChecked){trainChecked=true;trainCount++;trainFull+=v===t.maxPoints?1:0;trainTotal+=v;trainMax+=t.maxPoints;trainStats();}}
function manualValue(t,prefix){
 const id='oi-'+prefix+'-self-'+t.n;
 return manual(t,$(id)?.value??'');
}
function onAction(e,prefix){
 const el=e.target.closest('[data-action]');if(!el)return;schitaem('ogeist');const n=Number(el.dataset.n),t=prefix==='v'?variant.tasks[n-1]:zadacha(trainN,trainI),pre='oi-'+prefix;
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
function trainStats(){$('oi-train-stats').textContent='Полностью верно с первой проверки: '+trainFull+' из '+trainCount+'. Баллы: '+trainTotal+' из '+trainMax+'.';}
function trainRender(){trainChecked=false;$('oi-train-body').innerHTML=taskHtml(zadacha(trainN,trainI),'t');trainStats();}
function plan(){return planPodgotovki($('oi-goal').value,Array.from({length:23},(_,i)=>i+1).filter(n=>$('oi-known-'+n).checked),$('oi-weeks').value);}
function showPlan(){const r=plan();$('oi-plan-result').innerHTML=r.ok?'<p class="sk-itogo">Сейчас '+r.base+' из 35 первичных</p><p>Цель по тренировочному ориентиру: '+r.goalPoints+' первичных баллов. Недостаёт: '+r.need+'.</p><details class="ogist-d"><summary>Что учить в первую очередь</summary>'+list(r.focus.map(f=>f.name+' – до '+f.gain+' '+bally(f.gain)))+'</details><h3>Календарь</h3>'+r.calendar.map(w=>'<p><b>Неделя '+w.week+'.</b> '+esc(w.tasks.join('; '))+'</p>').join(''):paras(r.error);$('oi-plan-pdf').disabled=!r.ok;}
function scale(){const o=orientir($('oi-primary').value);$('oi-scale-answer').textContent=o===null?'Введите целое число от 0 до 35.':'≈ '+o.percent+'% от 35 баллов. Ориентир: «'+o.mark+'» (наш расчёт, не официальная отметка).';}
export async function pdfPlana(pages){
 const [{listyPdf},{shrift}]=await Promise.all([import('./engine/list-pdf.js'),import('./engine/holst.js')]);
 const fonts=await Promise.all(['Regular','Bold'].map(async t=>new Uint8Array(await shrift(t))));return listyPdf(pages,fonts,'План подготовки к ОГЭ по истории');
}
export function init(){
 if(!$('ogeist')||$('ogeist').dataset.gotovo)return;
 $('oi-variant').onchange=e=>{schitaem('ogeist');variant=Number(e.target.value)===8?sobratVariant():gotovyyVariant(Number(e.target.value));render();};
 $('oi-new').onclick=()=>{schitaem('ogeist');variant=sobratVariant();$('oi-variant').value='8';render();};
 $('oi-reset').onclick=render;
 $('oi-timer-on').onchange=e=>{if(!e.target.checked)stop();$('oi-timer-box').hidden=!e.target.checked;};
 $('oi-timer-start').onclick=()=>{schitaem('ogeist');toggle();};
 $('oi-body').addEventListener('click',e=>onAction(e,'v'));
 $('oi-body').addEventListener('input',e=>{
  const el=e.target;schitaem('ogeist');const match=el.id.match(/^oi-v-(?:ans|self)-(\d+)/);
  if(match){const n=Number(match[1]);delete scores[n];if(el.dataset.answer)$('oi-v-res-'+n).innerHTML='';else if($('oi-v-manual-'+n))$('oi-v-manual-'+n).textContent='';summary();}
 });
 $('oi-train-number').onchange=e=>{schitaem('ogeist');trainN=Number(e.target.value);trainI=0;trainCount=0;trainFull=0;trainTotal=0;trainMax=0;trainRender();};
 $('oi-train-next').onclick=()=>{schitaem('ogeist');trainI++;trainRender();};
 $('oi-train-body').addEventListener('click',e=>onAction(e,'t'));
 $('oi-train-body').addEventListener('input',e=>{if(e.target.dataset.answer)$('oi-t-res-'+e.target.dataset.answer).innerHTML='';});
 $('oi-plan-known').innerHTML=Array.from({length:23},(_,i)=>'<label class="ogist-check"><input type="checkbox" id="oi-known-'+(i+1)+'" '+(i<7?'checked':'')+'><span>№ '+(i+1)+'. '+esc(NOM_TIP[i+1])+'</span></label>').join('');
 $('oi-plan-fields').addEventListener('input',()=>{schitaem('ogeist');showPlan();});
 $('oi-primary').oninput=()=>{schitaem('ogeist');scale();};
 $('oi-plan-pdf').onclick=async()=>{const b=$('oi-plan-pdf'),r=plan();if(!r.ok)return;b.disabled=true;try{const {savePdf}=await import('./save-pdf.js');await savePdf(await pdfPlana(listPlana(r)),'plan-oge-istoriya.pdf',b);$('oi-plan-msg').textContent='PDF собран.';}catch{$('oi-plan-msg').textContent='Не получилось собрать PDF. Попробуйте ещё раз.';}finally{b.disabled=!plan().ok;}};
 window.addEventListener('pagehide',stop);
 render();trainRender();showPlan();scale();gotovo('ogeist');
}
if(typeof document!=='undefined')init();
