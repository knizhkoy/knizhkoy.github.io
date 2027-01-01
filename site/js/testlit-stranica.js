import { bank, works, counts, titleBy, cards, select, variants, result, seconds, right, letters } from './engine/testlit.js';
import { controlPages } from './engine/testlit-pechat.js';
import { gotovo, schitaem } from './engine/zadachka.js';
import { shrift } from './engine/holst.js';
const root=document.getElementById('testlit');
const $=id=>document.getElementById('tl-'+id);
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
let qs=[],answers=[],pos=0,mode='now',timer=null,end=0,finished=false,busy=0,sessionGrade='5',sessionTopic='all',sessionSize=10,timed=false,retry=false;
const storageKey='testlit-best-v1';
const readBest=()=>{try{const a=JSON.parse(localStorage.getItem(storageKey)||'{}');return a&&typeof a==='object'?a:{}}catch{return {}}};
const key=()=>sessionGrade+'-'+sessionTopic+'-'+sessionSize;
function bestText(){const b=readBest()[key()];$('best').textContent=Number.isInteger(b)?'Лучший результат: '+b+' из '+sessionSize:'Лучший результат пока не записан.'}
function saveBest(n){try{const a=readBest();if(!Number.isInteger(a[key()])||n>a[key()]){a[key()]=n;localStorage.setItem(storageKey,JSON.stringify(a))}}catch{}}
function setStatus(text){$('status').textContent=text;}
function stop(){if(timer!==null)clearInterval(timer);timer=null;end=0;}
function showResult(){
  if(finished)return;stop();finished=true;
  const checked=timed?qs.slice(0,answers.length):qs;const r=result(checked,answers);
  $('question').textContent='Тест завершён';$('work-label').textContent='';$('progress').textContent=timed?'Раунд завершён': 'Проверка завершена';
  $('answers').replaceChildren();$('next').hidden=true;$('timer').hidden=true;
  $('status').textContent=timed?'За минуту верных ответов: '+r.correct+'. Всего отмечено: '+r.total+'.':'Верных ответов: '+r.correct+' из '+r.total+'. Отметка: '+r.mark+'.';
  $('review').replaceChildren();
  if(!timed&&!retry){saveBest(r.correct);bestText()}
  if(r.bad.length||mode==='end'&&!timed){const list=el('ol');(mode==='end'&&!timed?checked:r.bad).forEach(q=>{const li=el('li',titleBy(q.work)+': '+q.prompt+' Ответ: '+q.options[q.correct]+'. '+q.explanation);list.append(li)});const d=el('details');d.append(el('summary',mode==='end'&&!timed?'Ответы и пояснения':'Разбор ошибок ('+r.bad.length+')'),list);$('review').append(d);$('retry').hidden=!r.bad.length;}else{$('retry').hidden=true;}
}
function draw(){
  let q=qs[pos];if(!q){showResult();return;}
  $('progress').textContent='Вопрос '+(pos+1)+' из '+qs.length;
  $('work-label').textContent=titleBy(q.work);$('question').textContent=q.prompt;$('status').textContent='';
  $('answers').replaceChildren();$('next').hidden=true;$('review').replaceChildren();
  q.options.forEach((s,i)=>{const b=el('button',letters[i]+') '+s,'btn testlit-choice');b.type='button';b.id='tl-answer-'+i;
    b.addEventListener('click',()=>choose(i));$('answers').append(b);});
}
function choose(i){
  schitaem('testlit');if(finished||answers[pos]!==undefined)return;
  if(timed&&Date.now()>=end){showResult();return;}
  const q=qs[pos];answers[pos]=i;
  const bs=[...$('answers').querySelectorAll('button')];bs.forEach(b=>b.disabled=true);
  if(mode==='now'&&!timed){bs[q.correct].classList.add('testlit-right');if(i!==q.correct)bs[i].classList.add('testlit-wrong');setStatus((right(q,i)?'Верно. ':'Неверно. ')+q.explanation);$('next').hidden=false;$('next').focus();}
  else if(timed){pos++;if(pos===qs.length)showResult();else draw();}
  else{setStatus('Ответ записан. Разбор будет в конце.');$('next').hidden=false;$('next').focus();}
}
async function start(t=false,initial=false){
  if(!initial)schitaem('testlit');const token=++busy;stop();finished=true;
  $('retry').hidden=true;$('next').hidden=true;$('review').replaceChildren();$('question').textContent='Загружаем вопросы…';$('answers').replaceChildren();
  sessionGrade=$('grade').value;sessionTopic=$('topic').value;sessionSize=Number($('count').value);mode=$('mode').value;
  try {const pool=await bank(sessionGrade,sessionTopic);if(token!==busy)return;qs=t?select(pool,pool.length):initial?pool.slice(0,sessionSize):select(pool,sessionSize);
    answers=[];pos=0;timed=t;retry=false;finished=false;bestText();draw();$('timer').hidden=!t;
    if(t){end=Date.now()+60000;const tick=()=>{const n=seconds(end,Date.now());$('timer').textContent='Осталось: '+n+' с';if(!n)showResult()};tick();timer=setInterval(tick,100);}
  }catch(e){if(token===busy){$('question').textContent='Не удалось загрузить вопросы. Попробуйте начать снова.';setStatus('Проверьте подключение к интернету.');}}
}
$('start').addEventListener('click',()=>start());$('time-start').addEventListener('click',()=>{start(true);$('progress').scrollIntoView({block:'center'});});
$('next').addEventListener('click',()=>{if(finished||answers[pos]===undefined)return;pos++;draw()});
$('retry').addEventListener('click',()=>{schitaem('testlit');qs=result(timed?qs.slice(0,answers.length):qs,answers).bad;answers=[];pos=0;timed=false;retry=true;mode='now';finished=false;$('retry').hidden=true;draw()});
root.addEventListener('change',()=>schitaem('testlit'));
$('pdf').addEventListener('click',async()=>{
  schitaem('testlit');$('pdf').disabled=true;$('pdf-status').textContent='Собираем контрольную…';
  try{const pool=await bank($('teacher-grade').value,$('teacher-topic').value),count=Number($('teacher-count').value),num=Number($('teacher-variants').value),vs=variants(pool,count,num),parts=controlPages(vs);
    const [{listyPdf},{savePdf},regular,bold]=await Promise.all([import('./engine/list-pdf.js'),import('./save-pdf.js'),shrift('Regular'),shrift('Bold')]);
    const bytes=await listyPdf(parts,[new Uint8Array(regular),new Uint8Array(bold)],'Контрольная по литературе');
    await savePdf(bytes,'kontrolnaya-literatura.pdf',$('pdf'));
    $('pdf-status').textContent='PDF готов: задания, бланки и ключи. '+(count*num>pool.length?'Банк темы меньше общего числа вопросов, поэтому между вариантами есть повторы.':'Вопросы в вариантах не повторяются.');
  }catch(e){$('pdf-status').textContent='Не удалось собрать PDF. Проверьте подключение и повторите.';}finally{$('pdf').disabled=false;}
});
function sync(prefix){
  const g=$(prefix+'grade').value,t=$(prefix+'topic'),old=t.value;
  t.replaceChildren();const first=el('option','Всё вместе');first.value='all';t.append(first);
  works(g).forEach(w=>{const opt=el('option',w.title);opt.value=w.id;t.append(opt)});
  t.value=[...t.options].some(o=>o.value===old)?old:'all';
  t.disabled=g==='theory';fix(prefix);
}
function fix(prefix){
  const n=counts($(prefix+'grade').value,$(prefix+'topic').value),c=$(prefix+'count');
  [...c.options].forEach(o=>o.disabled=Number(o.value)>n);
  if(Number(c.value)>n)c.value='10';
  $(prefix+'pool-note').textContent='В выбранном наборе '+n+' вопросов. '+(n<20?'Доступен тест из 10 вопросов.':'Можно выбрать 10 или 20 вопросов.');
}
for(const prefix of ['', 'teacher-']){
  $(prefix+'grade').addEventListener('change',()=>sync(prefix));
  $(prefix+'topic').addEventListener('change',()=>fix(prefix));
  sync(prefix);
}
let cs=[],ci=0,cans=false;
function drawCard(){
 const c=cs[ci];if(!c)return;
 $('card-progress').textContent='Карточка '+(ci+1)+' из '+cs.length;
 $('card-question').textContent=c.prompt;$('card-answers').replaceChildren();$('card-status').textContent='';cans=false;$('card-next').hidden=true;
 c.options.forEach((s,i)=>{const b=el('button',letters[i]+') '+s,'btn testlit-choice');b.type='button';
 b.addEventListener('click',()=>{if(cans)return;cans=true;schitaem('testlit');const bs=[...$('card-answers').querySelectorAll('button')];bs.forEach(x=>x.disabled=true);bs[c.correct].classList.add('testlit-right');if(i!==c.correct)bs[i].classList.add('testlit-wrong');$('card-status').textContent=(i===c.correct?'Верно. ':'Неверно. ')+c.explanation;$('card-next').hidden=false;$('card-next').focus()});$('card-answers').append(b)});
}
$('card-next').addEventListener('click',()=>{ci=(ci+1)%cs.length;drawCard()});
$('card-start').addEventListener('click',()=>{schitaem('testlit');cs=select(cs,cs.length);ci=0;drawCard()});
cards().then(a=>{cs=a;drawCard()}).catch(()=>{$('card-question').textContent='Карточки не загрузились. Обновите страницу.'});
start(false,true).then(()=>gotovo('testlit'));
