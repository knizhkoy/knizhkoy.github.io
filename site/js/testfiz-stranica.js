import {loadQuestions,selectQuestions,result,shuffle,practice,acceptNumber,LETTERS} from './engine/testfiz.js';
import {controlPages} from './engine/testfiz-print.js';
import {gotovo,schitaem} from './engine/zadachka.js';
import {shrift} from './engine/holst.js';
const $=id=>document.getElementById('tz-'+id);
const el=(tag,t,cls)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;if(cls)n.className=cls;return n;};
let qs=[],choices=[],pos=0,mode='now',timed=false,timer=null,deadline=0,done=true,serial=0,retry=false,sessionKey='',last=null;
const storeKey='testfiz-best-v1';
const readBest=()=>{try{return JSON.parse(localStorage.getItem(storeKey)||'{}')||{};}catch{return {};}};
function showBest(){const n=readBest()[sessionKey];$('best').textContent=Number.isInteger(n)?'Лучший результат: '+n+' из '+qs.length:'Лучший результат пока не записан.';}
function stop(){if(timer!==null)clearInterval(timer);timer=null;}
function finish(){
 if(done)return;done=true;stop();
 const checked=timed?qs.slice(0,choices.length):qs;
 const r=checked.length?result(checked,choices):{correct:0,total:0,wrong:[]};last=r;
 $('question').textContent='Тест завершён';$('progress').textContent='Проверка завершена';$('answers').replaceChildren();$('next').hidden=true;$('timer').hidden=true;
 $('status').textContent=timed?'За минуту верных ответов: '+r.correct+'. Всего отмечено: '+r.total+'.':'Верных ответов: '+r.correct+' из '+r.total+'. Отметка: '+r.grade+'.';
 $('retry').hidden=!r.wrong.length;$('save').hidden=timed||retry;
 $('review').replaceChildren();const list=el('ol');const show=mode==='end'||timed?checked:r.wrong;
 show.forEach(q=>{const i=checked.indexOf(q);list.append(el('li',q.prompt+' Вы ответили: '+q.options[choices[i]]+'. Верно: '+q.options[q.correct]+'. '+q.explain));});
 if(show.length){const d=el('details');d.append(el('summary','Ответы и пояснения'),list);$('review').append(d);}
}
function draw(){
 const q=qs[pos];if(!q){finish();return;}
 $('progress').textContent='Вопрос '+(pos+1)+' из '+qs.length;$('question').textContent=q.prompt;$('status').textContent='';
 $('answers').replaceChildren();$('next').hidden=true;$('review').replaceChildren();
 q.options.forEach((s,i)=>{const b=el('button',LETTERS[i]+') '+s,'btn testfiz-choice');b.type='button';b.id='tz-answer-'+i;b.addEventListener('click',()=>choose(i));$('answers').append(b);});
}
function choose(i){
 schitaem('testfiz');if(done||choices[pos]!==undefined)return;if(timed&&Date.now()>=deadline){finish();return;}
 const q=qs[pos];choices[pos]=i;const bs=[...$('answers').querySelectorAll('button')];bs.forEach(b=>b.disabled=true);
 if(timed){pos++;draw();return;}
 if(mode==='now'){bs[q.correct].classList.add('testfiz-right');if(i!==q.correct)bs[i].classList.add('testfiz-wrong');$('status').textContent=(i===q.correct?'Верно. ':'Неверно. ')+q.explain;}
 else $('status').textContent='Ответ записан. Разбор будет в конце.';
 $('next').hidden=false;$('next').focus();
}
async function start(t=false,initial=false){
 if(!initial)schitaem('testfiz');const token=++serial;stop();done=true;last=null;$('retry').hidden=true;$('save').hidden=true;$('next').hidden=true;$('timer').hidden=true;$('review').replaceChildren();$('answers').replaceChildren();$('question').textContent='Загружаем вопросы…';$('status').textContent='';
 const topic=$('topic').value,k=$('klass').value,count=Number($('count').value);mode=$('mode').value;sessionKey=topic+'-'+k+'-'+count;
 try{
  const pool=await loadQuestions(topic,k);if(token!==serial)return;if(!pool.length)throw Error('Для этой темы выберите другой класс.');
  qs=t?shuffle(pool,Date.now()):selectQuestions(pool,count,initial?2027:Date.now());choices=[];pos=0;timed=t;retry=false;done=false;showBest();draw();
  $('timer').hidden=!t;
  if(t){deadline=Date.now()+60000;const tick=()=>{const n=Math.max(0,Math.ceil((deadline-Date.now())/1000));$('timer').textContent='Осталось: '+n+' с';if(!n)finish();};tick();timer=setInterval(tick,200);}
 }catch(e){if(token===serial){$('progress').textContent='Выберите тему и класс';$('question').textContent=e.message||'Не удалось загрузить вопросы.';}}
}
$('start').addEventListener('click',()=>start());$('time-start').addEventListener('click',()=>{start(true);$('progress').scrollIntoView({block:'center'});});
$('next').addEventListener('click',()=>{if(!done&&choices[pos]!==undefined){pos++;draw();}});
$('retry').addEventListener('click',()=>{if(!last?.wrong.length)return;qs=last.wrong;choices=[];pos=0;timed=false;retry=true;mode='now';done=false;$('retry').hidden=true;$('save').hidden=true;draw();});
$('save').addEventListener('click',()=>{if(!last||timed||retry)return;try{const a=readBest();a[sessionKey]=Math.max(a[sessionKey]||0,last.correct);localStorage.setItem(storeKey,JSON.stringify(a));showBest();$('save').hidden=true;}catch{$('status').textContent+=' Браузер не сохранил результат.';}});
$('pdf').addEventListener('click',async()=>{
 schitaem('testfiz');$('pdf').disabled=true;$('pdf-status').textContent='Собираем контрольную…';
 try{const p=await loadQuestions($('teacher-topic').value,$('teacher-klass').value),r=controlPages(p,Number($('teacher-count').value),Number($('teacher-variants').value),Date.now());
 const [{listyPdf},{savePdf},regular,bold]=await Promise.all([import('./engine/list-pdf.js'),import('./save-pdf.js'),shrift('Regular'),shrift('Bold')]);
 const bytes=await listyPdf(r.pages,[new Uint8Array(regular),new Uint8Array(bold)],'Контрольная по физике');await savePdf(bytes,'kontrolnaya-fizika.pdf',$('pdf'));
 $('pdf-status').textContent='PDF готов: варианты, бланки и ключи. '+(r.repeated?'Вопросов в теме меньше, чем нужно, поэтому часть повторяется.':'Вопросы в вариантах не повторяются.');
 }catch(e){$('pdf-status').textContent=/не хватает/.test(e.message)?e.message:'Не удалось собрать PDF. Попробуйте ещё раз.';}finally{$('pdf').disabled=false;}
});
let task;
function newTask(){
 try{task=practice($('task').value,$('seed').value);$('task-prompt').textContent=task.prompt;$('given').textContent='Дано: '+task.given;$('unit').textContent='Единица ответа: '+(task.unit||'не нужна, это просто число');$('task-answer').value='';$('task-status').textContent='';$('task-steps').replaceChildren();}
 catch(e){task=null;$('task-status').textContent=e.message;}
}
$('task-new').addEventListener('click',()=>{schitaem('testfiz');newTask();});
$('task-hint').addEventListener('click',()=>{if(task)$('task-status').textContent='Формула: '+task.formula;});
$('task-check').addEventListener('click',()=>{
 if(!task)return;schitaem('testfiz');if(!$('task-answer').value.trim()){$('task-status').textContent='Введите число.';return;}
 $('task-status').textContent=acceptNumber($('task-answer').value,task.value)?'Верно.':'Ответ не совпал. Проверьте решение.';
 const list=el('ol');for(const step of task.steps)list.append(el('li',step));$('task-steps').replaceChildren(list);
});
newTask();start(false,true).then(()=>gotovo('testfiz'));
