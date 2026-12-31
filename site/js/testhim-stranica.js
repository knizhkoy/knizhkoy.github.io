import { bank, select, variants, result, seconds, balance, checkEquation, equationText, right, letters, vid, MALO } from './engine/testhim.js';
import { REAKCII } from './engine/testhim-reakcii.js';
import { controlPages } from './engine/testhim-pechat.js';
import { gotovo, schitaem } from './engine/zadachka.js';
import { shrift } from './engine/holst.js';
const root=document.getElementById('testhim');
const $=id=>document.getElementById('th-'+id);
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
let qs=[],answers=[],pos=0,mode='now',timer=null,end=0,finished=false,busy=0,sessionTopic='1',sessionKlass='all',sessionSize=10,timed=false,retry=false;
const storageKey='testhim-best-v1';
const readBest=()=>{try{const a=JSON.parse(localStorage.getItem(storageKey)||'{}');return a&&typeof a==='object'?a:{}}catch{return {}}};
const key=()=>sessionTopic+'-'+sessionKlass+'-'+sessionSize;
function bestText(){const b=readBest()[key()];$('best').textContent=Number.isInteger(b)?'Лучший результат: '+b+' из '+sessionSize:'Лучший результат пока не записан.'}
function saveBest(n){try{const a=readBest();if(!Number.isInteger(a[key()])||n>a[key()]){a[key()]=n;localStorage.setItem(storageKey,JSON.stringify(a))}}catch{}}
function setStatus(text){$('status').textContent=text;}
function stop(){if(timer!==null)clearInterval(timer);timer=null;end=0;}
function showResult(){
  if(finished)return;stop();finished=true;
  const checked=timed?qs.slice(0,answers.length):qs;const r=result(checked,answers);
  $('question').textContent='Тест завершён';$('progress').textContent=timed?'Раунд завершён': 'Проверка завершена';
  $('answers').replaceChildren();$('next').hidden=true;$('timer').hidden=true;
  $('status').textContent=timed?'За минуту верных ответов: '+r.correct+'. Всего отмечено: '+r.total+'.':'Верных ответов: '+r.correct+' из '+r.total+'. Отметка: '+r.mark+'.';
  $('review').replaceChildren();
  if(!timed&&!retry){saveBest(r.correct);bestText()}
  if(r.bad.length||mode==='end'&&!timed){const list=el('ol');(mode==='end'&&!timed?checked:r.bad).forEach(q=>{const li=el('li',q.prompt+' Верно: '+q.options[q.correct]+'. '+q.explanation);list.append(li)});const d=el('details');d.append(el('summary',mode==='end'&&!timed?'Ответы и пояснения':'Разбор ошибок ('+r.bad.length+')'),list);$('review').append(d);$('retry').hidden=!r.bad.length;}else{$('retry').hidden=true;}
}
function draw(){
  let q=qs[pos];if(!q){showResult();return;}
  $('progress').textContent='Вопрос '+(pos+1)+' из '+qs.length;
  $('question').textContent=q.prompt;$('status').textContent='';
  $('answers').replaceChildren();$('next').hidden=true;$('review').replaceChildren();
  q.options.forEach((s,i)=>{const b=el('button',letters[i]+') '+s,'btn testhim-choice');b.type='button';b.id='th-answer-'+i;
    b.addEventListener('click',()=>choose(i));$('answers').append(b);});
}
function choose(i){
  schitaem('testhim');if(finished||answers[pos]!==undefined)return;
  if(timed&&Date.now()>=end){showResult();return;}
  const q=qs[pos];answers[pos]=i;
  const bs=[...$('answers').querySelectorAll('button')];bs.forEach(b=>b.disabled=true);
  if(mode==='now'&&!timed){bs[q.correct].classList.add('testhim-right');if(i!==q.correct)bs[i].classList.add('testhim-wrong');setStatus((right(q,i)?'Верно. ':'Неверно. ')+q.explanation);$('next').hidden=false;$('next').focus();}
  else if(timed){pos++;if(pos===qs.length)showResult();else draw();}
  else{setStatus('Ответ записан. Разбор будет в конце.');$('next').hidden=false;$('next').focus();}
}
async function start(t=false,initial=false){
  if(!initial)schitaem('testhim');const token=++busy;stop();finished=true;
  $('retry').hidden=true;$('next').hidden=true;$('review').replaceChildren();$('question').textContent='Загружаем вопросы…';$('answers').replaceChildren();
  sessionTopic=$('topic').value;sessionKlass=$('klass').value;sessionSize=Number($('count').value);mode=$('mode').value;
  try {const pool=await bank(sessionTopic,sessionKlass);if(token!==busy)return;if(pool.length<(t?1:sessionSize)){$('question').textContent=MALO;$('progress').textContent='Выберите тему и класс';$('timer').hidden=true;setStatus('');return;}
    qs=t?select(pool,pool.length):initial?pool.slice(0,sessionSize):select(pool,sessionSize);
    answers=[];pos=0;timed=t;retry=false;finished=false;bestText();draw();$('timer').hidden=!t;
    if(t){end=Date.now()+60000;const tick=()=>{const n=seconds(end,Date.now());$('timer').textContent='Осталось: '+n+' с';if(!n)showResult()};tick();timer=setInterval(tick,100);}
  }catch(e){if(token===busy){$('question').textContent='Не удалось загрузить вопросы. Попробуйте начать снова.';setStatus('Проверьте подключение к интернету.');}}
}
$('start').addEventListener('click',()=>start());$('time-start').addEventListener('click',()=>{start(true);$('progress').scrollIntoView({block:'center'});});
$('next').addEventListener('click',()=>{if(finished||answers[pos]===undefined)return;pos++;draw()});
$('retry').addEventListener('click',()=>{schitaem('testhim');qs=result(timed?qs.slice(0,answers.length):qs,answers).bad;answers=[];pos=0;timed=false;retry=true;mode='now';finished=false;$('retry').hidden=true;draw()});
root.addEventListener('change',()=>schitaem('testhim'));
$('pdf').addEventListener('click',async()=>{
  schitaem('testhim');$('pdf').disabled=true;$('pdf-status').textContent='Собираем контрольную…';
  try{const pool=await bank($('teacher-topic').value,$('teacher-klass').value),count=Number($('teacher-count').value),num=Number($('teacher-variants').value),vs=variants(pool,count,num),parts=controlPages(vs);
    const [{listyPdf},{savePdf},regular,bold]=await Promise.all([import('./engine/list-pdf.js'),import('./save-pdf.js'),shrift('Regular'),shrift('Bold')]);
    const bytes=await listyPdf(parts,[new Uint8Array(regular),new Uint8Array(bold)],'Контрольная по химии');
    await savePdf(bytes,'kontrolnaya-himiya.pdf',$('pdf'));
    $('pdf-status').textContent='PDF готов: задания, бланки и ключи. '+(count*num>pool.length?'Вопросов в теме меньше, чем нужно, поэтому часть повторяется.':'Вопросы в вариантах не повторяются.');
  }catch(e){$('pdf-status').textContent=e.message===MALO?MALO:'Не удалось собрать PDF. Попробуйте ещё раз.';}finally{$('pdf').disabled=false;}
});
let equationIndex=0;
function equation(){
  const e=REAKCII[equationIndex];$('eq-num').textContent='Уравнение '+(equationIndex+1)+' из '+REAKCII.length;$('eq-fields').replaceChildren();$('eq-status').replaceChildren();$('eq-show').hidden=true;
  [...e.left,...e.right].forEach((formula,i)=>{if(i>0){const span=el('span',i===e.left.length?'→':'+','testhim-sign');$('eq-fields').append(span)}
    const lab=el('label',undefined,'testhim-species'),inp=el('input');inp.type='text';inp.inputMode='numeric';inp.autocomplete='off';inp.maxLength=4;inp.placeholder='1';inp.setAttribute('aria-label','Коэффициент перед '+vid(formula));inp.id='th-coef-'+i;lab.append(inp,el('span',vid(formula)));$('eq-fields').append(lab);
  });
}
$('eq-check').addEventListener('click',()=>{
  schitaem('testhim');const e=REAKCII[equationIndex],coefs=[...$('eq-fields').querySelectorAll('input')].map(n=>n.value.trim()===''?1:/^[1-9][0-9]{0,3}$/.test(n.value.trim())?Number(n.value):NaN);
  const q=checkEquation(e,coefs);$('eq-status').replaceChildren();if(q.valid)$('eq-show').hidden=false;if(!q.valid){$('eq-status').textContent='Коэффициент – целое число от 1 до 9999.';return;}
  $('eq-status').append(el('p',q.balanced?(q.minimal?'Верно! '+e.kind+'.':'Атомов поровну, но все коэффициенты можно сократить.'):'Пока не сходится. Посмотрите в таблице, каких атомов не хватает.'));
  const table=el('table',undefined,'testhim-table');const head=el('tr');['Элемент','Слева','Справа'].forEach(s=>head.append(el('th',s)));table.append(head);
  q.rows.forEach(([sym,l,r])=>{const tr=el('tr');[sym,l,r].forEach(s=>tr.append(el('td',s)));table.append(tr)});$('eq-status').append(table);
});
$('eq-show').addEventListener('click',()=>{schitaem('testhim');const e=REAKCII[equationIndex],a=balance(e);$('eq-status').textContent=equationText(e,a,'=')+'. '+e.kind+'.'});
$('eq-next').addEventListener('click',()=>{schitaem('testhim');equationIndex=(equationIndex+1)%REAKCII.length;equation()});
$('eq-prev').addEventListener('click',()=>{schitaem('testhim');equationIndex=(equationIndex+REAKCII.length-1)%REAKCII.length;equation()});
equation();start(false,true).then(()=>gotovo('testhim'));
