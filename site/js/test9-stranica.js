import {loadQuestions,selectQuestions,result,shuffle,SUBJECTS,LETTERS} from './engine/test9.js';
import {controlPages} from './engine/test9-print.js';
import {gotovo,schitaem} from './engine/zadachka.js';
import {shrift} from './engine/holst.js';
const $=id=>document.getElementById('t9-'+id);
const el=(tag,t,cls)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;if(cls)n.className=cls;return n;};
let qs=[],choices=[],pos=0,mode='now',timed=false,timer=null,deadline=0,done=true,serial=0,retry=false,sessionKey='',last=null;
const storeKey='test9-best-v1';
const readBest=()=>{try{return JSON.parse(localStorage.getItem(storeKey)||'{}')||{};}catch{return {};}};
function showBest(){const n=readBest()[sessionKey];$('best').textContent=Number.isInteger(n)?'Лучший результат: '+n+' из '+$('count').value:'Лучший результат пока не записан.';}
function stop(){if(timer!==null)clearInterval(timer);timer=null;}
function finish(){
 if(done)return;done=true;stop();
 const checked=timed?qs.slice(0,choices.length):qs;
 const r=checked.length?result(checked,choices):{correct:0,total:0,wrong:[]};last=r;
 $('question').textContent='Тест завершён';$('progress').textContent='Проверка завершена';$('answers').replaceChildren();$('next').hidden=true;$('timer').hidden=true;
 $('status').textContent=timed?'За минуту верных ответов: '+r.correct+'. Всего отмечено: '+r.total+'.':'Верных ответов: '+r.correct+' из '+r.total+'. Отметка: '+r.grade+'.';
 $('retry').hidden=!r.wrong.length;$('save').hidden=timed||retry;
 $('review').replaceChildren();const list=el('ol');const show=mode==='end'||timed?checked:r.wrong;
 show.forEach(q=>{const i=checked.indexOf(q);list.append(el('li',q.prompt+' Ваш ответ: '+q.options[choices[i]]+'. Верный ответ: '+q.options[q.correct]+'. '+q.explain));});
 if(show.length){const d=el('details');d.append(el('summary','Ответы и пояснения'),list);$('review').append(d);}
}
function draw(){
 const q=qs[pos];if(!q){finish();return;}
 $('progress').textContent='Вопрос '+(pos+1)+' из '+qs.length;$('question').textContent=q.prompt;$('status').textContent='';
 $('answers').replaceChildren();$('next').hidden=true;$('review').replaceChildren();
 q.options.forEach((s,i)=>{const b=el('button',LETTERS[i]+') '+s,'btn test9-choice');b.type='button';b.id='t9-answer-'+i;b.addEventListener('click',()=>choose(i));$('answers').append(b);});
}
function choose(i){
 schitaem('test9');if(done||choices[pos]!==undefined)return;if(timed&&Date.now()>=deadline){finish();return;}
 const q=qs[pos];choices[pos]=i;const bs=[...$('answers').querySelectorAll('button')];bs.forEach(b=>b.disabled=true);
 if(timed){pos++;draw();return;}
 if(mode==='now'){bs[q.correct].classList.add('test9-right');if(i!==q.correct)bs[i].classList.add('test9-wrong');$('status').textContent=(i===q.correct?'Верно. ':'Неверно. ')+q.explain;}
 else $('status').textContent='Ответ записан. Разбор будет в конце.';
 $('next').hidden=false;$('next').focus();
}
async function start(t=false,initial=false){
 if(!initial)schitaem('test9');const token=++serial;stop();done=true;last=null;$('retry').hidden=true;$('save').hidden=true;$('next').hidden=true;$('timer').hidden=true;$('review').replaceChildren();$('answers').replaceChildren();$('question').textContent='Загружаем вопросы…';$('status').textContent='';
 const subject=$('subject').value,topic=$('topic').value,count=Number($('count').value);mode=$('mode').value;sessionKey=subject+'-'+topic+'-'+count;
 try{
  const pool=await loadQuestions(subject,topic);if(token!==serial)return;if(!pool.length)throw Error('Для этого предмета выберите другую тему.');
  qs=t?shuffle(pool,Date.now()):selectQuestions(pool,count,initial?2027:Date.now());choices=[];pos=0;timed=t;retry=false;done=false;showBest();draw();
  $('timer').hidden=!t;
  if(t){deadline=Date.now()+60000;const tick=()=>{const n=Math.max(0,Math.ceil((deadline-Date.now())/1000));$('timer').textContent='Осталось: '+n+' с';if(!n)finish();};tick();timer=setInterval(tick,200);}
 }catch(e){if(token===serial){$('progress').textContent='Выберите предмет и тему';$('question').textContent=e.message||'Не удалось загрузить вопросы.';}}
}
$('start').addEventListener('click',()=>start());$('time-start').addEventListener('click',()=>{start(true);$('progress').scrollIntoView({block:'center'});});
$('next').addEventListener('click',()=>{if(!done&&choices[pos]!==undefined){pos++;draw();}});
$('retry').addEventListener('click',()=>{if(!last?.wrong.length)return;qs=last.wrong;choices=[];pos=0;timed=false;retry=true;mode='now';done=false;$('retry').hidden=true;$('save').hidden=true;draw();});
$('save').addEventListener('click',()=>{if(!last||timed||retry)return;try{const a=readBest();a[sessionKey]=Math.max(a[sessionKey]||0,last.correct);localStorage.setItem(storeKey,JSON.stringify(a));showBest();$('save').hidden=true;}catch{$('status').textContent+=' Браузер не сохранил результат.';}});
$('pdf').addEventListener('click',async()=>{
 schitaem('test9');$('pdf').disabled=true;$('pdf-status').textContent='Собираем контрольную…';
 try{const p=await loadQuestions($('teacher-subject').value,$('teacher-topic').value),r=controlPages(p,Number($('teacher-count').value),Number($('teacher-variants').value),Date.now());
 const [{listyPdf},{savePdf},regular,bold]=await Promise.all([import('./engine/list-pdf.js'),import('./save-pdf.js'),shrift('Regular'),shrift('Bold')]);
 const bytes=await listyPdf(r.pages,[new Uint8Array(regular),new Uint8Array(bold)],'Контрольная, 9 класс');await savePdf(bytes,'kontrolnaya-9-klass.pdf',$('pdf'));
 $('pdf-status').textContent='PDF готов: варианты, бланки и ключи. '+(r.repeated?'Вопросы повторяются, когда банк темы исчерпан.':'Вопросы в вариантах не повторяются.');
 }catch(e){$('pdf-status').textContent=e.message||'Не удалось собрать PDF. Повторите попытку.';}finally{$('pdf').disabled=false;}
});

function topicsFor(prefix=''){
 const subject=$((prefix||'')+'subject'),select=$((prefix||'')+'topic'),s=subject.value;
 const values=[['all','Всё вместе'],...(s==='all'?[]:SUBJECTS[Number(s)][1].map(t=>[t,t]))];
 select.replaceChildren(...values.map(([v,t])=>{const o=el('option',t);o.value=v;return o;}));select.value='all';
}
$('subject').addEventListener('change',()=>{topicsFor();start();});
$('topic').addEventListener('change',()=>start());
$('teacher-subject').addEventListener('change',()=>topicsFor('teacher-'));
topicsFor();topicsFor('teacher-');start(false,true).then(()=>gotovo('test9'));
