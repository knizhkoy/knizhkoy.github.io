import {BANK,NOM_TIP,MINUTY,MAKS,POINTS,gotovyyVariant,sobratVariant,zadacha,proverit,manual,testovyj,vremya,planPodgotovki,listPlana,esc,uslovieHtml,bally,mathHtml,doBallov} from './engine/egefiz.js';
import {gotovo,schitaem} from './engine/zadachka.js';
const $=id=>document.getElementById(id);
const btn=(label,action,n='',primary=false)=>'<button type="button" class="btn'+(primary?' primary':'')+'" data-action="'+action+'"'+(n!==''?' data-n="'+n+'"':'')+'>'+label+'</button>';
const paras=s=>String(s).split('\n').map(t=>'<p>'+mathHtml(t)+'</p>').join('');
const list=steps=>'<ul>'+steps.map(s=>'<li>'+mathHtml(s)+'</li>').join('')+'</ul>';
const choices=(id,label,max)=>'<label>'+esc(label)+'<select id="'+id+'"><option value="">Выберите балл</option>'+Array.from({length:max+1},(_,i)=>'<option value="'+i+'">'+i+'</option>').join('')+'</select></label>';
let variant=gotovyyVariant(0),scores={},timer=null,remaining=MINUTY*60,start=0,initial=remaining;
const testball=n=>bally(n)==='балл'?'тестовый балл':bally(n)==='балла'?'тестовых балла':'тестовых баллов';
let trainN=1,trainI=0,trainCount=0,trainFull=0,trainTotal=0,trainMax=0,trainChecked=false;
function model(t,prefix){
 const pre='ef-'+prefix+'-self-'+t.n;
 const fields=t.n===26?choices(pre+'-1','К1. Обоснование применимости законов',1)+choices(pre+'-2','К2. Решение и расчёт',3):choices(pre,'Самооценка',t.maxPoints);
 return '<h4>Образец ответа</h4>'+paras(t.answer)+'<h4>Критерии</h4>'+list(t.criteria)+'<div class="egfiz-fields">'+fields+'</div>'+btn('Учесть баллы','manual',t.n,true)+'<p role="status" id="ef-'+prefix+'-manual-'+t.n+'"></p>';
}
function taskHtml(t,prefix,withText=true){
 const pre='ef-'+prefix;
 let out='<section class="egfiz-task" id="'+pre+'-task-'+t.n+'"><h3>№ '+t.n+'. '+esc(NOM_TIP[t.n])+' · '+t.maxPoints+' '+bally(t.maxPoints)+'</h3>'+uslovieHtml(t,withText);
 if(t.part===1)out+='<label>Ответ'+(t.kind==='pair'?' (показание ± погрешность)':t.unit?' ('+esc(t.unit)+')':'')+'<input type="text" id="'+pre+'-ans-'+t.n+'" data-answer="'+t.n+'" inputmode="text" autocomplete="off" spellcheck="false" maxlength="30"></label><div class="egfiz-buttons">'+btn('Проверить','check',t.n,true)+btn('Подсказка','hint',t.n)+'</div>';
 else out+='<label>Ваш ответ<textarea id="'+pre+'-ans-'+t.n+'" data-answer="'+t.n+'" rows="5" maxlength="12000" autocomplete="off"></textarea></label><div class="egfiz-buttons">'+btn('Сверить с образцом','model',t.n,true)+btn('Подсказка','hint',t.n)+'</div>';
 out+='<p id="'+pre+'-hint-'+t.n+'" hidden>'+mathHtml(t.hint)+'</p><div id="'+pre+'-res-'+t.n+'" role="status"></div></section>';
 return out;
}
function result(t,input){const v=proverit(t,input);return '<p class="'+(v===t.maxPoints?'egfiz-good':'egfiz-bad')+'"><b>'+v+' из '+t.maxPoints+' '+bally(t.maxPoints)+'.</b> Ответ: '+mathHtml(t.displayAnswer)+'</p>'+list(t.steps);}
function timerShow(){$('ef-clock').textContent=vremya(remaining);$('ef-timer-start').textContent=timer===null?'Запустить таймер':'Пауза';}
function stop(){if(timer!==null){remaining=Math.max(0,initial-Math.floor((Date.now()-start)/1000));clearInterval(timer);timer=null;}timerShow();}
function toggle(){if(timer!==null){stop();return;}if(!remaining)return;start=Date.now();initial=remaining;timer=setInterval(()=>{remaining=Math.max(0,initial-Math.floor((Date.now()-start)/1000));if(!remaining){stop();$('ef-clock-note').textContent='Время вышло. Проверьте вариант.';}timerShow();},250);timerShow();}
function render(){
 stop();remaining=MINUTY*60;timerShow();$('ef-clock-note').textContent='';scores={};
 $('ef-name').textContent=variant.id?'Вариант '+variant.id:'Новый вариант';
 $('ef-body').innerHTML='<h3>Часть 1</h3>'+variant.tasks.slice(0,20).map(t=>taskHtml(t,'v')).join('')+'<h3>Часть 2</h3>'+variant.tasks.slice(20).map(t=>taskHtml(t,'v')).join('')+btn('Проверить краткие ответы','all','',true)+'<p id="ef-summary-bottom" class="sostav-otvet" role="status"></p><div id="ef-errors"></div>';
 summary();
}
function summary(){
 const n=Object.keys(scores).length,sum=Object.values(scores).reduce((a,b)=>a+b,0);
 $('ef-summary').textContent=n===26?'Итог: '+sum+' из '+MAKS+' первичных баллов. По шкале 2026 года: '+testovyj(sum)+' '+testball(testovyj(sum))+'. Шкалу 2027 года ещё не опубликовали.':'Проверено '+n+' из 26 заданий.'+(n?' Учтено баллов: '+sum+'.':'')+(n===20?' Оцените развёрнутые ответы самостоятельно.':'');
 $('ef-summary-bottom').textContent=$('ef-summary').textContent;
 const mistakes=variant.tasks.filter(t=>scores[t.n]!==undefined&&scores[t.n]<t.maxPoints);
 $('ef-errors').innerHTML=n===26?(mistakes.length?'<h3>Разбор ошибок</h3><ul>'+mistakes.map(t=>'<li><a href="#ef-v-task-'+t.n+'">№ '+t.n+'. '+esc(NOM_TIP[t.n])+' – '+scores[t.n]+' из '+t.maxPoints+'</a></li>').join('')+'</ul>':'<p>Все задания оценены на максимальный балл.</p>'):'';
}
function checkOne(t,prefix,allowEmpty=false){
 const val=$('ef-'+prefix+'-ans-'+t.n).value;
 if(!val.trim()&&!allowEmpty){$('ef-'+prefix+'-res-'+t.n).textContent='Введите ответ.';return;}
 const v=proverit(t,val);$('ef-'+prefix+'-res-'+t.n).innerHTML=result(t,val);
 if(prefix==='v'){scores[t.n]=v;summary();}
 else record(t,v);
}
function record(t,v){if(!trainChecked){trainChecked=true;trainCount++;trainFull+=v===t.maxPoints?1:0;trainTotal+=v;trainMax+=t.maxPoints;trainStats();}}
function manualValue(t,prefix){
 const id='ef-'+prefix+'-self-'+t.n;
 const val=k=>$(id+k)?.value??'';
 if(t.n===26){const fields=['-1','-2'];if(fields.some(k=>val(k)===''))return null;return manual(t,fields.map(k=>Number(val(k))).reduce((a,b)=>a+b,0));}
 return manual(t,val(''));
}
function onAction(e,prefix){
 const el=e.target.closest('[data-action]');if(!el)return;schitaem('egefiz');const n=Number(el.dataset.n),t=prefix==='v'?variant.tasks[n-1]:zadacha(trainN,trainI),pre='ef-'+prefix;
 switch(el.dataset.action){
 case 'check':checkOne(t,prefix);break;
 case 'hint':$(pre+'-hint-'+n).hidden=false;break;
 case 'model':$(pre+'-res-'+n).innerHTML=model(t,prefix);if(prefix==='v'){delete scores[n];summary();}break;
 case 'manual':{
  const v=manualValue(t,prefix),msg=$(pre+'-manual-'+n);
  if(v===null){msg.textContent=n===26?'Выберите баллы по обоим критериям, К1 и К2.':'Выберите балл.';break;}
  msg.textContent='Самооценка: '+v+' из '+t.maxPoints+'. Сравните ответ с критериями.';
  if(prefix==='v'){scores[n]=v;summary();}else record(t,v);
  break;}
 case 'all':variant.tasks.filter(q=>q.part===1).forEach(q=>checkOne(q,'v',true));break;
 }
}
function trainStats(){$('ef-train-stats').textContent='Полностью верно с первой проверки: '+trainFull+' из '+trainCount+'. Баллы: '+trainTotal+' из '+trainMax+'.';}
function trainRender(){trainChecked=false;$('ef-train-body').innerHTML=taskHtml(zadacha(trainN,trainI),'t');trainStats();}
function plan(){return planPodgotovki($('ef-goal').value,Array.from({length:26},(_,i)=>i+1).filter(n=>$('ef-known-'+n).checked),$('ef-weeks').value);}
function showPlan(){const r=plan();$('ef-plan-result').innerHTML=r.ok?'<p class="sk-itogo">Сейчас '+r.base+' из 45 первичных</p><p>Цель по шкале 2026 года: '+r.goalPoints+' первичных баллов. Недостаёт: '+r.need+'.</p><details class="egfiz-more"><summary>Приоритеты</summary>'+list(r.focus.map(f=>f.name+' – '+doBallov(f.gain)))+'</details><h3>Календарь</h3>'+r.calendar.map(w=>'<p><b>Неделя '+w.week+'.</b> '+esc(w.tasks.join('; '))+'</p>').join(''):paras(r.error);$('ef-plan-pdf').disabled=!r.ok;}
function scale(){const r=testovyj($('ef-primary').value);$('ef-scale-answer').textContent=r===null?'Введите целое число от 0 до 45.':r+' '+testball(r)+' по шкале 2026 года.';}
export async function pdfPlana(pages){
 const [{listyPdf},{shrift}]=await Promise.all([import('./engine/list-pdf.js'),import('./engine/holst.js')]);
 const fonts=await Promise.all(['Regular','Bold'].map(async t=>new Uint8Array(await shrift(t))));return listyPdf(pages,fonts,'План подготовки к ЕГЭ по физике');
}
export function init(){
 if(!$('egefiz')||$('egefiz').dataset.gotovo)return;
 $('ef-variant').onchange=e=>{schitaem('egefiz');variant=Number(e.target.value)===8?sobratVariant():gotovyyVariant(Number(e.target.value));render();};
 $('ef-new').onclick=()=>{schitaem('egefiz');variant=sobratVariant();$('ef-variant').value='8';render();};
 $('ef-reset').onclick=render;
 $('ef-timer-on').onchange=e=>{if(!e.target.checked)stop();$('ef-timer-box').hidden=!e.target.checked;};
 $('ef-timer-start').onclick=()=>{schitaem('egefiz');toggle();};
 $('ef-body').addEventListener('click',e=>onAction(e,'v'));
 $('ef-body').addEventListener('input',e=>{
  const el=e.target;schitaem('egefiz');const match=el.id.match(/^ef-v-(?:ans|self)-(\d+)/);
  if(match){const n=Number(match[1]);delete scores[n];if(el.dataset.answer)$('ef-v-res-'+n).innerHTML='';else if($('ef-v-manual-'+n))$('ef-v-manual-'+n).textContent='';summary();}
 });
 $('ef-train-number').onchange=e=>{schitaem('egefiz');trainN=Number(e.target.value);trainI=0;trainCount=0;trainFull=0;trainTotal=0;trainMax=0;trainRender();};
 $('ef-train-next').onclick=()=>{schitaem('egefiz');trainI++;trainRender();};
 $('ef-train-body').addEventListener('click',e=>onAction(e,'t'));
 $('ef-train-body').addEventListener('input',e=>{if(e.target.dataset.answer)$('ef-t-res-'+e.target.dataset.answer).innerHTML='';});
 $('ef-plan-known').innerHTML=Array.from({length:26},(_,i)=>'<label class="egfiz-check"><input type="checkbox" id="ef-known-'+(i+1)+'" '+(i<7?'checked':'')+'><span>№ '+(i+1)+'. '+esc(NOM_TIP[i+1])+'</span></label>').join('');
 $('ef-plan-fields').addEventListener('input',()=>{schitaem('egefiz');showPlan();});
 $('ef-primary').oninput=()=>{schitaem('egefiz');scale();};
 $('ef-plan-pdf').onclick=async()=>{const b=$('ef-plan-pdf'),r=plan();if(!r.ok)return;b.disabled=true;try{const {savePdf}=await import('./save-pdf.js');await savePdf(await pdfPlana(listPlana(r)),'plan-ege-fizika.pdf',b);$('ef-plan-msg').textContent='PDF собран.';}catch{$('ef-plan-msg').textContent='Не получилось собрать PDF. Попробуйте ещё раз.';}finally{b.disabled=!plan().ok;}};
 window.addEventListener('pagehide',stop);
 render();trainRender();showPlan();scale();gotovo('egefiz');
}
if(typeof document!=='undefined')init();
