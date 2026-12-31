import { TEMY,loadBank,takeQuestions,review } from './engine/testbio.js';
import { SHEMY,diagramSvg } from './engine/testbio-shemy.js';
import { controlPages } from './engine/testbio-list.js';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const letters=['А','Б','В','Г'];
export function init(root){
 if(!root||root.dataset.gotovo)return;
 root.dataset.gotovo='1';root.classList.add('ym-hide-content','ym-disable-keys');
 let started=false,goal=()=>{};
 import('./stats.js').then(m=>goal=m.goal).catch(()=>{});
 const schitaem=()=>{if(!started){started=true;goal('play',{igra:'testbio'});}};
 const opts='<option value="all">Всё вместе</option>'+TEMY.map(([k,n])=>`<option value="${k}">${n}</option>`).join('');
 $('tb-topic').innerHTML=opts;$('tb-topic').value='cell';
 $('tb-pdf-topic').innerHTML=opts;$('tb-pdf-topic').value='cell';
 $('tb-scheme').innerHTML=SHEMY.map(s=>`<option value="${s.id}">${s.n}</option>`).join('');
 let bank=[],questions=[],answers=[],at=0,answered=false,timed=false,deadline=0,timer=null,session=0,loading=false;
 const question=$('tb-question'),feedback=$('tb-feedback'),next=$('tb-next'),status=$('tb-progress'),result=$('tb-result');
 const resultReset=()=>{result.hidden=true;result.textContent='';next.hidden=true;feedback.textContent='';};
 const bestKey='testbio-best-v1';
 function showBest(){
  let best={};
  try{best=JSON.parse(localStorage.getItem(bestKey)||'{}');}catch{}
  const k=$('tb-topic').value+'-'+$('tb-count').value;
  const v=best&&best[k];$('tb-best').textContent=Number.isInteger(v)?'Лучший результат: '+v+' из '+$('tb-count').value+'.':'Лучшего результата пока нет.';
 }
 function saveBest(){
  let best={};const k=$('tb-topic').value+'-'+$('tb-count').value;
  try{best=JSON.parse(localStorage.getItem(bestKey)||'{}')||{};const c=review(questions,answers).correct;if(!Number.isInteger(best[k])||c>best[k]){best[k]=c;localStorage.setItem(bestKey,JSON.stringify(best));}}catch{}
  showBest();
 }
 function stopTimer(){if(timer!==null)clearInterval(timer);timer=null;$('tb-clock').hidden=true;}
 function finish(){
  stopTimer();const asked=timed?questions.slice(0,answers.length):questions;
  const r=review(asked,answers),prompt=timed?'За минуту верных ответов: '+r.correct+' из '+r.total+'.':r.correct+' из '+r.total+' верных. Отметка: '+r.grade+'.';
  question.innerHTML='';feedback.textContent='';next.hidden=true;status.textContent=timed&&Date.now()>=deadline?'Время вышло.':'Тест завершён.';
  result.hidden=false;result.innerHTML='<p class="testbio-total">'+esc(prompt)+'</p>'+(!timed?(r.grade===5?'<p>Отлично! Вы уверенно знаете тему.</p>':r.grade===4?'<p>Хороший результат. Разберите ошибки.</p>':'<p>Повторите правило и попробуйте ещё раз.</p>'):'')+
  (r.errors.length?'<details open><summary>Разбор ошибок ('+r.errors.length+')</summary>'+r.errors.map(x=>'<p><b>'+esc(x.q)+'</b><br>Верный ответ: '+esc(x.options[x.answer])+'. '+esc(x.exp)+'</p>').join('')+'</details><button type="button" class="btn" id="tb-retry">Повторить ошибки</button>':'');
  if(!timed&&questions.length===Number($('tb-count').value))saveBest();
  const btn=$('tb-retry');if(btn)btn.onclick=()=>{questions=takeQuestions(r.errors,r.errors.length);answers=[];at=0;timed=false;show();};
 }
 function tick(){const rest=Math.max(0,Math.ceil((deadline-Date.now())/1000));$('tb-clock').textContent='Осталось: '+rest+' с';if(rest===0)finish();}
 function show(){
  resultReset();answered=false;
  const q=questions[at];if(!q){finish();return;}
  status.textContent=(timed?'На время · ':'')+'Вопрос '+(at+1)+' из '+questions.length;
  question.innerHTML='<p class="testbio-q">'+esc(q.q)+'</p><div class="testbio-choices">'+q.options.map((x,i)=>'<button class="btn testbio-choice" type="button" data-i="'+i+'"><b>'+letters[i]+'.</b> '+esc(x)+'</button>').join('')+'</div>';
 }
 async function start(onTime=false,quiet=false){
  const sid=++session;stopTimer();loading=true;resultReset();question.textContent='Загружаем вопросы…';status.textContent='Тест по биологии';
  try{
   const b=await loadBank($('tb-topic').value);if(sid!==session)return;
   bank=b;timed=onTime;questions=takeQuestions(bank,timed?bank.length:Number($('tb-count').value));answers=[];at=0;show();
   if(timed){deadline=Date.now()+60000;$('tb-clock').hidden=false;timer=setInterval(tick,150);tick();}
   if(!quiet)schitaem();
  }catch{if(sid===session)question.textContent='Не удалось загрузить вопросы. Выберите тему и попробуйте снова.';}
  finally{if(sid===session)loading=false;}
 }
 question.addEventListener('click',e=>{
  const b=e.target.closest('[data-i]');if(!b||answered||loading)return;
  if(timed&&Date.now()>=deadline){finish();return;}
  const q=questions[at];if(!q)return;schitaem();answered=true;const i=Number(b.dataset.i);answers[at]=i;
  const immediate=$('tb-review').value==='now'&&!timed;
  if(immediate){
   for(const btn of question.querySelectorAll('[data-i]')){btn.disabled=true;const j=Number(btn.dataset.i);if(j===q.answer)btn.classList.add('testbio-right');else if(j===i)btn.classList.add('testbio-wrong');}
   feedback.textContent=(i===q.answer?'Верно. ':'Неверно. Правильный ответ: '+q.options[q.answer]+'. ')+q.exp;next.hidden=false;next.textContent=at===questions.length-1?'Посмотреть итог':'Следующий вопрос';
  }else{at++;if(at>=questions.length)finish();else show();}
 });
 next.onclick=()=>{if(!answered)return;at++;if(at>=questions.length)finish();else show();};
 $('tb-start').onclick=()=>start();$('tb-time').onclick=()=>start(true);
 for(const id of ['tb-topic','tb-count','tb-review'])$(id).addEventListener('change',()=>{showBest();start(false);});
 showBest();start(false,true);
 // Контрольная: PDF сначала содержит задания с бланками, потом отдельные ответы.
 $('tb-make').onclick=async()=>{
  const b=$('tb-make');b.disabled=true;schitaem();$('tb-pdf-status').textContent='Собираем PDF…';
  try{
   const n=Number($('tb-pdf-count').value),v=Number($('tb-pdf-var').value),topic=$('tb-pdf-topic').value;
   const bank=await loadBank(topic),variants=Array.from({length:v},()=>takeQuestions(bank,n));
   const pages=controlPages(variants,n,'Биология');
   const [{listyPdf},{shrift},{savePdf}]=await Promise.all([import('./engine/list-pdf.js'),import('./engine/holst.js'),import('./save-pdf.js')]);
   const fonts=await Promise.all(['Regular','Bold'].map(async x=>new Uint8Array(await shrift(x))));
   const bytes=await listyPdf(pages,fonts,'Контрольная по биологии');
   await savePdf(bytes,'Контрольная по биологии.pdf',b);$('tb-pdf-status').textContent='Готово. Вариантов: '+v+'. Листов: '+pages.length+'.';
  }catch{$('tb-pdf-status').textContent='Не удалось собрать PDF. Попробуйте ещё раз.';}finally{b.disabled=false;}
 };
 // Схемы: с помощью мыши, пальца или кнопки с номером.
 let scheme=SHEMY[0],marks=[],part=0;
 const draw=()=>{
  $('tb-diagram').innerHTML=diagramSvg(scheme);$('tb-part').innerHTML=scheme.parts.map((p,i)=>`<button class="btn" data-no="${i}">${i+1}${marks[i]?' ✓':''}</button>`).join('');
  $('tb-options').innerHTML='';$('tb-label-feedback').textContent='Нажмите номер части на рисунке или кнопку с номером.';
 };
 function select(i){
  if(!Number.isInteger(i)||!scheme.parts[i])return;part=i;schitaem();
  $('tb-label-feedback').textContent='Что обозначено цифрой '+(i+1)+'?';
  // Все названия из одной схемы, без подсказки по месту.
  const a=scheme.parts.map(p=>p.name),offset=(i+2)%a.length;
  $('tb-options').innerHTML=a.map((_,k)=>a[(k+offset)%a.length]).map(name=>'<button class="btn testbio-choice" data-name="'+esc(name)+'">'+esc(name)+'</button>').join('');
 }
 $('tb-diagram').onclick=e=>{const p=e.target.closest('[data-part]');if(p)select(Number(p.dataset.part)-1);};
 $('tb-part').onclick=e=>{const p=e.target.closest('[data-no]');if(p)select(Number(p.dataset.no));};
 $('tb-options').onclick=e=>{const p=e.target.closest('[data-name]');if(!p)return;if(p.dataset.name===scheme.parts[part].name){marks[part]=true;draw();$('tb-label-feedback').textContent=marks.filter(Boolean).length===scheme.parts.length?'Все части подписаны верно!':'Верно: '+scheme.parts[part].name+'. Выберите другой номер.';}else $('tb-label-feedback').textContent='Пока неверно. Выберите другое название.';};
 $('tb-scheme').onchange=()=>{scheme=SHEMY.find(x=>x.id===$('tb-scheme').value)||SHEMY[0];marks=[];draw();};
 $('tb-scheme-reset').onclick=()=>{marks=[];draw();};draw();
}
if(typeof document!=='undefined')init($('testbio'));
