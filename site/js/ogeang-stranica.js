import {BANK,BLOCKS,NOM_TIP,NUMBER,MINUTY,USTMIN,MAKS,gotovyyVariant,sobratVariant,zadacha,proverit,scoreOpen,countWords,first120,ocenka,vremya,planPodgotovki,listPlana,esc,uslovieHtml,bally} from './engine/ogeang.js';
import {gotovo,schitaem} from './engine/zadachka.js';
const $=id=>document.getElementById(id);
const btn=(label,action,n='',primary=false)=>'<button type="button" class="btn'+(primary?' primary':'')+'" data-action="'+action+'"'+(n!==''?' data-n="'+n+'"':'')+'>'+label+'</button>';
const paras=s=>String(s).split('\n').filter(Boolean).map(t=>'<p lang="en">'+esc(t)+'</p>').join('');
const list=a=>'<ul>'+a.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul>';
const choice=(id,label,max)=>'<label>'+esc(label)+'<select id="'+id+'"><option value="">Выберите балл</option>'+Array.from({length:max+1},(_,i)=>'<option value="'+i+'">'+i+'</option>').join('')+'</select></label>';
const limits=n=>n===35?[3,2,3,2]:n===36?[2]:n===37?[1,1,1,1,1,1]:[3,2,2];
let variant=gotovyyVariant(0),scores={},timer=null,remaining=MINUTY*60,start=0,initial=remaining;
let trainN=1,trainI=0,trainCount=0,trainFull=0,trainTotal=0,trainMax=0,trainChecked=false;
function model(t,prefix){
 const pre='oa-'+prefix+'-self-'+t.n;
 const names=t.n===35?['К1. Коммуникативная задача','К2. Организация','К3. Лексика и грамматика','К4. Орфография и пунктуация']:t.n===36?['Чтение вслух']:t.n===37?Array.from({length:6},(_,i)=>'Ответ '+(i+1)):['К1. Коммуникативная задача','К2. Организация','К3. Языковое оформление'];
 const fields=limits(t.n).map((m,i)=>choice(pre+'-'+i,names[i],m)).join('');
 const raw=t.n===35?$('oa-'+prefix+'-ans-35').value:'',n=countWords(raw);
 const cut=t.n===35&&n>132?'<p class="hint">Больше 132 слов. Оценивайте только первые 120 слов:</p><div class="ogang-context">'+paras(first120(raw))+'</div>':'';
 return cut+(t.n===36?'':'<h4>Образец ответа</h4>'+paras(t.answer))+'<h4>Критерии самооценки</h4>'+list(t.criteria)+'<div class="ogang-fields">'+fields+'</div>'+btn('Учесть баллы','manual',t.n,true)+'<p id="oa-'+prefix+'-manual-'+t.n+'" role="status"></p>';
}
function taskHtml(t,prefix,withContext=true){
 const pre='oa-'+prefix;
 let html='<section class="ogang-task" id="'+pre+'-task-'+t.n+'"><h3>№ '+NUMBER(t.n)+'. '+esc(NOM_TIP[t.n])+' · '+t.maxPoints+' '+bally(t.maxPoints)+'</h3>';
 if(!withContext&&t.group)html+='<p class="hint">Используйте общий текст предыдущего задания.</p>';
 html+=uslovieHtml(t,withContext);
 if(t.part===1)html+='<label>Ответ<input type="text" id="'+pre+'-ans-'+t.n+'" data-answer="'+t.n+'" '+(t.kind==='choice'||t.kind==='match'?'inputmode="numeric" ':'lang="en" ')+'autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="60"></label><div class="ogang-buttons">'+btn('Проверить','check',t.n,true)+btn('Подсказка','hint',t.n)+'</div>';
 else if(t.n===35)html+='<label>Ваше письмо<textarea id="'+pre+'-ans-'+t.n+'" lang="en" data-answer="'+t.n+'" rows="9" maxlength="20000" autocomplete="off" spellcheck="false"></textarea></label><p id="'+pre+'-count-35">0 слов</p><div class="ogang-buttons">'+btn('Сверить с образцом','model',t.n,true)+btn('Подсказка','hint',t.n)+'</div>';
 else html+='<p class="hint">Выполните задание вслух. Запись голоса не ведётся.</p><div class="ogang-buttons">'+btn(t.n===36?'Открыть критерии':'Сверить с образцом','model',t.n,true)+btn('Подсказка','hint',t.n)+'</div>';
 html+='<p id="'+pre+'-hint-'+t.n+'" hidden>'+esc(t.hint)+'</p><div id="'+pre+'-res-'+t.n+'" role="status"></div></section>';
 return html;
}
function result(t,input){const v=proverit(t,input);return '<p class="'+(v===t.maxPoints?'ogang-good':'ogang-bad')+'"><b>'+v+' из '+t.maxPoints+' '+bally(t.maxPoints)+'.</b> Ответ: <span lang="en">'+esc((t.accepted||[t.answer]).join(' / '))+'</span></p>'+list(t.steps);}
function timerShow(){$('oa-clock').textContent=vremya(remaining);$('oa-timer-start').textContent=timer===null?'Запустить таймер':'Пауза';}
function stop(){if(timer!==null){remaining=Math.max(0,initial-Math.floor((Date.now()-start)/1000));clearInterval(timer);timer=null;}timerShow();}
function toggle(){if(timer!==null){stop();return;}if(!remaining)return;start=Date.now();initial=remaining;timer=setInterval(()=>{remaining=Math.max(0,initial-Math.floor((Date.now()-start)/1000));if(!remaining){stop();$('oa-clock-note').textContent='Время вышло.';}timerShow();},250);timerShow();}
function render(){
 stop();remaining=Number($('oa-timer-mode').value)*60;timerShow();$('oa-clock-note').textContent='';scores={};
 $('oa-name').textContent=variant.id?'Вариант '+variant.id:'Новый вариант';
 const groups={1:'Аудирование',12:'Чтение',20:'Грамматика и лексика',35:'Электронное письмо',36:'Устная часть'};
 let prev=null;let h='';
 for(const t of variant.tasks){if(groups[t.n])h+='<h3>'+groups[t.n]+'</h3>';h+=taskHtml(t,'v',!t.group||t.group!==prev);prev=t.group;}
 $('oa-body').innerHTML=h+btn('Проверить краткие ответы','all','',true)+'<p class="sostav-otvet" id="oa-summary-bottom" role="status"></p><div id="oa-errors"></div>';
 summary();
}
function summary(){
 const n=Object.keys(scores).length,sum=Object.values(scores).reduce((s,x)=>s+x,0);
 const written=Object.entries(scores).filter(([n])=>Number(n)<=35).reduce((s,[n,v])=>s+v,0),spoken=sum-written;
 const value=n===38?'Итог: '+sum+' из 68 баллов. Отметка «'+ocenka(sum)+'» по шкале 2026 года. Письменная часть: '+written+'/53, устная: '+spoken+'/15.':'Проверено '+n+' из 38 заданий.'+(n?' Учтено: '+sum+' баллов.':'')+(n===34?' Оцените письмо и устную часть самостоятельно.':'');
 $('oa-summary').textContent=value;$('oa-summary-bottom').textContent=value;
 const wrong=variant.tasks.filter(t=>scores[t.n]!==undefined&&scores[t.n]<t.maxPoints);
 $('oa-errors').innerHTML=n===38?(wrong.length?'<h3>Разбор ошибок</h3><ul>'+wrong.map(t=>'<li><a href="#oa-v-task-'+t.n+'">№ '+NUMBER(t.n)+'. '+esc(NOM_TIP[t.n])+' – '+scores[t.n]+' из '+t.maxPoints+'</a></li>').join('')+'</ul>':'<p>Все задания оценены на максимальный балл.</p>'):'';
}
function checkOne(t,prefix,allowEmpty=false){
 const value=$('oa-'+prefix+'-ans-'+t.n).value;
 if(!value.trim()&&!allowEmpty){$('oa-'+prefix+'-res-'+t.n).textContent='Введите ответ.';return;}
 const v=proverit(t,value);$('oa-'+prefix+'-res-'+t.n).innerHTML=result(t,value);
 if(prefix==='v'){scores[t.n]=v;summary();}else record(t,v);
}
function record(t,v){if(!trainChecked){trainChecked=true;trainCount++;trainFull+=v===t.maxPoints?1:0;trainTotal+=v;trainMax+=t.maxPoints;trainStats();}}
function onAction(e,prefix){
 const el=e.target.closest('[data-action]');if(!el)return;schitaem('ogeang');const n=Number(el.dataset.n),t=prefix==='v'?variant.tasks[n-1]:zadacha(trainN,trainI),pre='oa-'+prefix;
 switch(el.dataset.action){
 case 'check':checkOne(t,prefix);break;
 case 'hint':$(pre+'-hint-'+n).hidden=false;break;
 case 'model':$(pre+'-res-'+n).innerHTML=model(t,prefix);if(prefix==='v'){delete scores[n];summary();}break;
 case 'manual':{
  const values=limits(n).map((_,i)=>$(pre+'-self-'+n+'-'+i).value);
  const a=scoreOpen(t,values,n===35?$(pre+'-ans-35').value:''),msg=$(pre+'-manual-'+n);
  if(!a.ok){msg.textContent=a.error;break;}
  msg.textContent='Самооценка: '+a.total+' из '+t.maxPoints+'.'+(n===35&&a.count<90?' Менее 90 слов: 0 баллов.':a.truncated?' Проверяются только первые 120 слов.':'');
  if(prefix==='v'){scores[n]=a.total;summary();}else record(t,a.total);break;}
 case 'all':variant.tasks.filter(q=>q.part===1).forEach(q=>checkOne(q,'v',true));break;
 }
}
function trainStats(){$('oa-train-stats').textContent='Полностью верно с первой проверки: '+trainFull+' из '+trainCount+'. Баллы: '+trainTotal+' из '+trainMax+'.';}
function trainRender(){trainChecked=false;$('oa-train-body').innerHTML=taskHtml(zadacha(trainN,trainI),'t');trainStats();}
function plan(){return planPodgotovki($('oa-goal').value,Array.from({length:38},(_,i)=>i+1).filter(n=>$('oa-known-'+n).checked),$('oa-weeks').value);}
function showPlan(){const r=plan();$('oa-plan-result').innerHTML=r.ok?'<p class="sk-itogo">Сейчас '+r.base+' из 68 баллов</p><p>Для отметки «'+r.goal+'» по шкале 2026 года нужно '+r.goalPoints+' баллов. Недостаёт: '+r.need+'.</p><details class="ogang-det"><summary>Приоритеты</summary>'+list(r.focus.map(f=>f.name+' – до '+f.gain+' '+bally(f.gain)))+'</details><h3>Календарь</h3>'+r.calendar.map(w=>'<p><b>Неделя '+w.week+'.</b> '+esc(w.tasks.join('; '))+'</p>').join(''):paras(r.error);$('oa-plan-pdf').disabled=!r.ok;}
function scale(){const r=ocenka($('oa-primary').value);$('oa-scale-answer').textContent=r===null?'Введите целое число от 0 до 68.':'Отметка «'+r+'» по шкале 2026 года.';}
export async function pdfPlana(pages){
 const [{listyPdf},{shrift}]=await Promise.all([import('./engine/list-pdf.js'),import('./engine/holst.js')]);
 const fonts=await Promise.all(['Regular','Bold'].map(async t=>new Uint8Array(await shrift(t))));return listyPdf(pages,fonts,'План подготовки к ОГЭ по английскому языку');
}
export function init(){
 if(!$('ogeang')||$('ogeang').dataset.gotovo)return;
 $('oa-variant').onchange=e=>{schitaem('ogeang');variant=Number(e.target.value)===8?sobratVariant():gotovyyVariant(Number(e.target.value));render();};
 $('oa-new').onclick=()=>{schitaem('ogeang');variant=sobratVariant();$('oa-variant').value='8';render();};
 $('oa-reset').onclick=render;
 $('oa-timer-on').onchange=e=>{if(!e.target.checked)stop();$('oa-timer-box').hidden=!e.target.checked;};
 $('oa-timer-mode').onchange=e=>{stop();remaining=Number(e.target.value)*60;timerShow();};
 $('oa-timer-start').onclick=()=>{schitaem('ogeang');toggle();};
 $('oa-body').addEventListener('click',e=>onAction(e,'v'));
 $('oa-body').addEventListener('input',e=>{
  const el=e.target;schitaem('ogeang');const m=el.id.match(/^oa-v-(?:ans|self)-(\d+)/);
  if(m){const n=Number(m[1]);delete scores[n];if(el.dataset.answer){$('oa-v-res-'+n).innerHTML='';if(n===35)$('oa-v-count-35').textContent=countWords(el.value)+' слов';}else if($('oa-v-manual-'+n))$('oa-v-manual-'+n).textContent='';summary();}
 });
 $('oa-train-number').onchange=e=>{schitaem('ogeang');trainN=Number(e.target.value);trainI=0;trainCount=0;trainFull=0;trainTotal=0;trainMax=0;trainRender();};
 $('oa-train-next').onclick=()=>{schitaem('ogeang');trainI++;trainRender();};
 $('oa-train-body').addEventListener('click',e=>onAction(e,'t'));
 $('oa-train-body').addEventListener('input',e=>{if(e.target.dataset.answer){const n=Number(e.target.dataset.answer);$('oa-t-res-'+n).innerHTML='';if(n===35)$('oa-t-count-35').textContent=countWords(e.target.value)+' слов';}});
 $('oa-plan-known').innerHTML=Array.from({length:38},(_,i)=>'<label class="ogang-check"><input type="checkbox" id="oa-known-'+(i+1)+'" '+(i<8?'checked':'')+'><span>№ '+NUMBER(i+1)+'. '+esc(NOM_TIP[i+1])+'</span></label>').join('');
 $('oa-plan-fields').addEventListener('input',()=>{schitaem('ogeang');showPlan();});
 $('oa-primary').oninput=()=>{schitaem('ogeang');scale();};
 $('oa-plan-pdf').onclick=async()=>{const b=$('oa-plan-pdf'),r=plan();if(!r.ok)return;b.disabled=true;try{const {savePdf}=await import('./save-pdf.js');await savePdf(await pdfPlana(listPlana(r)),'plan-oge-angliyskiy.pdf',b);$('oa-plan-msg').textContent='PDF собран.';}catch{$('oa-plan-msg').textContent='Не удалось собрать PDF. Попробуйте ещё раз.';}finally{b.disabled=!plan().ok;}};
 window.addEventListener('pagehide',stop);render();trainRender();showPlan();scale();gotovo('ogeang');
}
if(typeof document!=='undefined')init();
