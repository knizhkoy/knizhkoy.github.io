import {BANK,NOM_TIP,MINUTY,MAKS,POINTS,gotovyyVariant,sobratVariant,zadacha,proverit,manual,testovyj,vremya,planPodgotovki,listPlana,esc,uslovieHtml,bally} from './engine/egeobs.js';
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
 const pre='eo-'+prefix+'-self-'+t.n;
 let fields=t.n===24?choices(pre+'-1','24.1. Раскрытие темы',3)+choices(pre+'-2','24.2. Корректность (только при 3 за 24.1)',1):t.n===25?choices(pre+'-1','25.1. Обоснование',2)+choices(pre+'-2','25.2. Названия',1)+choices(pre+'-3','25.3. Примеры',3):choices(pre,'Самооценка',t.maxPoints);
 return '<h4>Образец ответа</h4>'+paras(t.answer)+'<h4>Критерии</h4>'+list(t.criteria)+'<div class="egobs-fields">'+fields+'</div>'+btn('Учесть баллы','manual',t.n,true)+'<p role="status" id="eo-'+prefix+'-manual-'+t.n+'"></p>';
}
function taskHtml(t,prefix,withText=true){
 const pre='eo-'+prefix;
 let out='<section class="egobs-task" id="'+pre+'-task-'+t.n+'"><h3>№ '+t.n+'. '+esc(NOM_TIP[t.n])+' · '+t.maxPoints+' '+bally(t.maxPoints)+'</h3>'+uslovieHtml(t,withText);
 if(t.part===1)out+='<label>Ответ<input type="text" id="'+pre+'-ans-'+t.n+'" data-answer="'+t.n+'" inputmode="numeric" autocomplete="off" spellcheck="false" maxlength="30"></label><div class="egobs-buttons">'+btn('Проверить','check',t.n,true)+btn('Подсказка','hint',t.n)+'</div>';
 else out+='<label>Ваш ответ<textarea id="'+pre+'-ans-'+t.n+'" data-answer="'+t.n+'" rows="5" maxlength="12000" autocomplete="off"></textarea></label><div class="egobs-buttons">'+btn('Сверить с образцом','model',t.n,true)+btn('Подсказка','hint',t.n)+'</div>';
 out+='<p id="'+pre+'-hint-'+t.n+'" hidden>'+esc(t.hint)+'</p><div id="'+pre+'-res-'+t.n+'" role="status"></div></section>';
 return out;
}
function result(t,input){const v=proverit(t,input);return '<p class="'+(v===t.maxPoints?'egobs-good':'egobs-bad')+'"><b>'+v+' из '+t.maxPoints+' '+(t.maxPoints===1?'балла':'баллов')+'.</b> Ответ: '+esc(t.answer)+'</p>'+list(t.steps);}
function timerShow(){$('eo-clock').textContent=vremya(remaining);$('eo-timer-start').textContent=timer===null?'Запустить таймер':'Пауза';}
function stop(){if(timer!==null){remaining=Math.max(0,initial-Math.floor((Date.now()-start)/1000));clearInterval(timer);timer=null;}timerShow();}
function toggle(){if(timer!==null){stop();return;}if(!remaining)return;start=Date.now();initial=remaining;timer=setInterval(()=>{remaining=Math.max(0,initial-Math.floor((Date.now()-start)/1000));if(!remaining){stop();$('eo-clock-note').textContent='Время вышло. Проверьте вариант.';}timerShow();},250);timerShow();}
function render(){
 stop();remaining=MINUTY*60;timerShow();$('eo-clock-note').textContent='';scores={};
 $('eo-name').textContent=variant.id?'Вариант '+variant.id:'Новый вариант';
 $('eo-body').innerHTML='<h3>Часть 1</h3>'+variant.tasks.slice(0,16).map(t=>taskHtml(t,'v')).join('')+'<h3>Часть 2</h3>'+variant.tasks.slice(16).map(t=>taskHtml(t,'v',!(t.n>=18&&t.n<=20))).join('')+btn('Проверить краткие ответы','all','',true)+'<p id="eo-summary-bottom" class="sostav-otvet" role="status"></p><div id="eo-errors"></div>';
 summary();
}
function summary(){
 const n=Object.keys(scores).length,sum=Object.values(scores).reduce((a,b)=>a+b,0);
 $('eo-summary').textContent=n===25?'Итог: '+sum+' из '+MAKS+' первичных баллов. По шкале 2026 года: '+testovyj(sum)+' '+testball(testovyj(sum))+'. Шкала 2027 года ещё не утверждена.':'Проверено '+n+' из 25 заданий.'+(n?' Учтено баллов: '+sum+'.':'')+(n===16?' Оцените развёрнутые ответы самостоятельно.':'');
 $('eo-summary-bottom').textContent=$('eo-summary').textContent;
 const mistakes=variant.tasks.filter(t=>scores[t.n]!==undefined&&scores[t.n]<t.maxPoints);
 $('eo-errors').innerHTML=n===25?(mistakes.length?'<h3>Разбор ошибок</h3><ul>'+mistakes.map(t=>'<li><a href="#eo-v-task-'+t.n+'">№ '+t.n+'. '+esc(NOM_TIP[t.n])+' – '+scores[t.n]+' из '+t.maxPoints+'</a></li>').join('')+'</ul>':'<p>Все задания оценены на максимальный балл.</p>'):'';
}
function checkOne(t,prefix,allowEmpty=false){
 const val=$('eo-'+prefix+'-ans-'+t.n).value;
 if(!val.trim()&&!allowEmpty){$('eo-'+prefix+'-res-'+t.n).textContent='Введите ответ.';return;}
 const v=proverit(t,val);$('eo-'+prefix+'-res-'+t.n).innerHTML=result(t,val);
 if(prefix==='v'){scores[t.n]=v;summary();}
 else record(t,v);
}
function record(t,v){if(!trainChecked){trainChecked=true;trainCount++;trainFull+=v===t.maxPoints?1:0;trainTotal+=v;trainMax+=t.maxPoints;trainStats();}}
function manualValue(t,prefix){
 const id='eo-'+prefix+'-self-'+t.n;
 const val=k=>$(id+k)?.value??'';
 if(t.n===24||t.n===25){const fields=t.n===24?['-1','-2']:['-1','-2','-3'];if(fields.some(k=>val(k)===''))return null;const vals=fields.map(k=>Number(val(k)));if(t.n===24&&vals[0]!==3&&vals[1]!==0)return null;return manual(t,vals.reduce((a,b)=>a+b,0));}
 return manual(t,val(''));
}
function onAction(e,prefix){
 const el=e.target.closest('[data-action]');if(!el)return;schitaem('egeobs');const n=Number(el.dataset.n),t=prefix==='v'?variant.tasks[n-1]:zadacha(trainN,trainI),pre='eo-'+prefix;
 switch(el.dataset.action){
 case 'check':checkOne(t,prefix);break;
 case 'hint':$(pre+'-hint-'+n).hidden=false;break;
 case 'model':$(pre+'-res-'+n).innerHTML=model(t,prefix);if(prefix==='v'){delete scores[n];summary();}break;
 case 'manual':{
  const v=manualValue(t,prefix),msg=$(pre+'-manual-'+n);
  if(v===null){msg.textContent=n===24?'Выберите баллы обоих критериев. Второй критерий даёт балл только при трёх баллах за первый.':'Выберите баллы всех критериев.';break;}
  msg.textContent='Самооценка: '+v+' из '+t.maxPoints+'. Сравните ответ с критериями.';
  if(prefix==='v'){scores[n]=v;summary();}else record(t,v);
  break;}
 case 'all':variant.tasks.filter(q=>q.part===1).forEach(q=>checkOne(q,'v',true));break;
 }
}
function trainStats(){$('eo-train-stats').textContent='Полностью верно с первой проверки: '+trainFull+' из '+trainCount+'. Баллы: '+trainTotal+' из '+trainMax+'.';}
function trainRender(){trainChecked=false;$('eo-train-body').innerHTML=taskHtml(zadacha(trainN,trainI),'t');trainStats();}
function plan(){return planPodgotovki($('eo-goal').value,Array.from({length:25},(_,i)=>i+1).filter(n=>$('eo-known-'+n).checked),$('eo-weeks').value);}
function showPlan(){const r=plan();$('eo-plan-result').innerHTML=r.ok?'<p class="sk-itogo">Сейчас '+r.base+' из 58 первичных</p><p>Цель по шкале 2026 года: '+r.goalPoints+' первичных баллов. Недостаёт: '+r.need+'.</p><details class="egobs-det"><summary>Приоритеты</summary>'+list(r.focus.map(f=>f.name+' – до '+f.gain+' '+(f.gain%10===1&&f.gain%100!==11?'балла':'баллов')))+'</details><h3>Календарь</h3>'+r.calendar.map(w=>'<p><b>Неделя '+w.week+'.</b> '+esc([w.tasks.slice(0,-1).join('; '),w.tasks[w.tasks.length-1]].filter(Boolean).join('. '))+'</p>').join(''):paras(r.error);$('eo-plan-pdf').disabled=!r.ok;}
function scale(){const r=testovyj($('eo-primary').value);$('eo-scale-answer').textContent=r===null?'Введите целое число от 0 до 58.':r+' '+testball(r)+' по шкале 2026 года.';}
export async function pdfPlana(pages){
 const [{listyPdf},{shrift}]=await Promise.all([import('./engine/list-pdf.js'),import('./engine/holst.js')]);
 const fonts=await Promise.all(['Regular','Bold'].map(async t=>new Uint8Array(await shrift(t))));return listyPdf(pages,fonts,'План подготовки к ЕГЭ по обществознанию');
}
export function init(){
 if(!$('egeobs')||$('egeobs').dataset.gotovo)return;
 $('eo-variant').onchange=e=>{schitaem('egeobs');variant=Number(e.target.value)===8?sobratVariant():gotovyyVariant(Number(e.target.value));render();};
 $('eo-new').onclick=()=>{schitaem('egeobs');variant=sobratVariant();$('eo-variant').value='8';render();};
 $('eo-reset').onclick=render;
 $('eo-timer-on').onchange=e=>{if(!e.target.checked)stop();$('eo-timer-box').hidden=!e.target.checked;};
 $('eo-timer-start').onclick=()=>{schitaem('egeobs');toggle();};
 $('eo-body').addEventListener('click',e=>onAction(e,'v'));
 $('eo-body').addEventListener('input',e=>{
  const el=e.target;schitaem('egeobs');const match=el.id.match(/^eo-v-(?:ans|self)-(\d+)/);
  if(match){const n=Number(match[1]);delete scores[n];if(el.dataset.answer)$('eo-v-res-'+n).innerHTML='';else if($('eo-v-manual-'+n))$('eo-v-manual-'+n).textContent='';summary();}
 });
 $('eo-train-number').onchange=e=>{schitaem('egeobs');trainN=Number(e.target.value);trainI=0;trainCount=0;trainFull=0;trainTotal=0;trainMax=0;trainRender();};
 $('eo-train-next').onclick=()=>{schitaem('egeobs');trainI++;trainRender();};
 $('eo-train-body').addEventListener('click',e=>onAction(e,'t'));
 $('eo-train-body').addEventListener('input',e=>{if(e.target.dataset.answer)$('eo-t-res-'+e.target.dataset.answer).innerHTML='';});
 $('eo-plan-known').innerHTML=Array.from({length:25},(_,i)=>'<label class="egobs-check"><input type="checkbox" id="eo-known-'+(i+1)+'"><span>№ '+(i+1)+'. '+esc(NOM_TIP[i+1])+'</span></label>').join('');
 $('eo-plan-fields').addEventListener('input',()=>{schitaem('egeobs');showPlan();});
 $('eo-primary').oninput=()=>{schitaem('egeobs');scale();};
 $('eo-plan-pdf').onclick=async()=>{const b=$('eo-plan-pdf'),r=plan();if(!r.ok)return;b.disabled=true;try{const {savePdf}=await import('./save-pdf.js');await savePdf(await pdfPlana(listPlana(r)),'plan-ege-obshchestvoznanie.pdf',b);$('eo-plan-msg').textContent='PDF собран.';}catch{$('eo-plan-msg').textContent='Не получилось собрать PDF. Попробуйте ещё раз.';}finally{b.disabled=!plan().ok;}};
 window.addEventListener('pagehide',stop);
 render();trainRender();showPlan();scale();gotovo('egeobs');
}
if(typeof document!=='undefined')init();
