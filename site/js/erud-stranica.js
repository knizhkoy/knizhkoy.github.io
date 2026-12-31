import {AREAS,bank,selectQuestions,variants,score,dayNumber,streak,remaining} from './engine/erud.js';
import {companyPages,classPages} from './engine/erud-list.js';
import {gotovo,schitaem} from './engine/zadachka.js';
const root=document.getElementById('erud');
if(root){
 const $=id=>document.getElementById('er-'+id),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const state={qs:[],answers:[],i:0,mode:'main',feedback:true,waiting:false,ended:true,token:0,start:0,timer:null,result:null};
 const get=(k,f)=>{try{return JSON.parse(localStorage.getItem('erud-'+k))??f;}catch{return f;}};
 const put=(k,v)=>{try{localStorage.setItem('erud-'+k,JSON.stringify(v));}catch{/* частный режим */}};
 const labels=['А','Б','В','Г'];
 function standings(){const rec=get('best',null),st=get('streak',null);$('best').textContent=rec?'Лучший результат: '+rec.right+' из '+rec.total:'Лучший результат пока не сохранён.';$('streak').textContent=st&&st.day>=dayNumber()-1?'Серия дней: '+st.n:'Серия дней: 0';}
 function clearTimer(){if(state.timer!==null){clearInterval(state.timer);state.timer=null;}$('clock').textContent='';}
 function render(){
   const q=state.qs[state.i];if(!q){end();return;}
   const box=$('game');const given=state.answers[state.i];const show=state.waiting&&state.feedback;
   box.innerHTML=`<p class="erud-progress">Вопрос ${state.i+1}${state.mode==='time'?'':' из '+state.qs.length} · ${esc(AREAS[q.area])}</p><h3 class="erud-question">${esc(q.q)}</h3><div class="erud-choices">${q.v.map((v,k)=>`<button type="button" class="btn erud-choice ${show&&k===q.a?'erud-right':show&&k===given?'erud-wrong':''}" data-answer="${k}" ${state.waiting?'disabled':''}>${labels[k]}. ${esc(v)}</button>`).join('')}</div><div role="status">${show?`<p><strong>${given===q.a?'Верно.':'Верный ответ: '+esc(q.v[q.a])+'.'}</strong> ${esc(q.why)}</p>`:state.waiting?'<p>Ответ записан.</p>':''}</div>${state.waiting?'<button type="button" id="er-next" class="btn primary">Следующий вопрос</button>':''}`;
 }
 function end(){
  clearTimer();state.ended=true;state.waiting=false;
  const qs=state.mode==='time'?state.qs.slice(0,state.answers.length):state.qs;
  const r=score(qs,state.answers);state.result=r;if(!r.total)r.text='Время вышло. Попробуйте ещё раз.';
  if(state.mode==='main'&&r.total){const old=get('best',null);if(!old||r.right*old.total>old.right*r.total||r.right*old.total===old.right*r.total&&r.total>old.total)put('best',{right:r.right,total:r.total});}
  if(state.mode==='day'&&r.total===10)put('streak',streak(get('streak',null),dayNumber()));
  standings();const breakdown=Object.entries(r.area).map(([id,x])=>`<li><span>${esc(AREAS[id])}: ${x.right} из ${x.total}</span><progress value="${x.right}" max="${x.total}"></progress></li>`).join('');
  $('game').innerHTML=`<h3>Результат</h3><p class="sk-itogo">${r.right} из ${r.total}</p><p>${esc(r.text)}</p><ul class="erud-bars">${breakdown}</ul>${r.mistakes.length?'<button id="er-repeat" class="btn primary" type="button">Повторить ошибки</button>':''}${qs.length?`<details><summary>Все ответы и пояснения</summary>${qs.map((q,i)=>`<p><b>${i+1}. ${esc(q.q)}</b><br>Ваш ответ: ${esc(q.v[state.answers[i]]??'Нет ответа')}<br>Верный ответ: ${esc(q.v[q.a])}. ${esc(q.why)}</p>`).join('')}</details>`:''}`;
 }
 async function start(mode='main',retry=null){
  clearTimer();const token=++state.token;state.ended=true;$('game').textContent='Загружаются вопросы…';
  try{const area=mode==='main'?$('area').value:'all',level=mode==='main'?Number($('level').value):0,pool=retry??await bank(area,level);
   if(token!==state.token)return;
   const n=mode==='day'?10:mode==='time'?pool.length:retry?pool.length:Number($('count').value);
   const seed=mode==='day'?dayNumber()+7219:Date.now();
   state.qs=selectQuestions(pool,n,seed);state.answers=[];state.i=0;state.mode=mode;state.feedback=mode==='day'||mode==='time'?true:$('feedback').value==='now';
   state.waiting=false;state.ended=false;schitaem('erud');
   if(mode==='time'){state.feedback=false;state.start=Date.now();const tick=()=>{const sec=remaining(state.start);$('clock').textContent='Осталось '+sec+' с';if(!sec&&!state.ended)end();};tick();state.timer=setInterval(tick,200);}
   render();$('game').scrollIntoView({block:'nearest'});
  }catch(e){if(token===state.token)$('game').textContent=e.message;}
 }
 $('start').addEventListener('click',()=>start());$('day').addEventListener('click',()=>start('day'));$('time').addEventListener('click',()=>start('time'));
 $('game').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='er-repeat'&&state.result?.mistakes.length){start('retry',state.result.mistakes);return;}
  if(state.ended)return;
  if(b.hasAttribute('data-answer')&&!state.waiting){
    if(state.mode==='time'&&!remaining(state.start)){end();return;}
    state.answers[state.i]=Number(b.dataset.answer);state.waiting=true;
    if(state.mode==='time'){state.waiting=false;state.i++;render();return;}
    render();$('next')?.focus();
  }else if(b.id==='er-next'&&state.waiting){state.waiting=false;state.i++;render();$('game').querySelector('button')?.focus();}
 });
 function countChange(){const limited=$('area').value!=='all'&&$('level').value!=='0';$('count').querySelector('option[value="20"]').disabled=limited;if(limited)$('count').value='10';}
 $('area').addEventListener('change',countChange);$('level').addEventListener('change',countChange);countChange();
 async function pdf(kind){
  let btn=$(kind+'-pdf'),status=$(kind+'-status');btn.disabled=true;status.textContent='Готовится PDF…';
  try{
   const c=kind==='company',n=Number($(kind+'-count').value),pool=await bank($(kind+'-area').value,Number($(kind+'-level').value));
   const pages=c?companyPages(selectQuestions(pool,n,Date.now()),Number($('teams').value)):classPages(variants(pool,n,Number($('variants').value)));
   const [{listyPdf},{shrift},{savePdf}]=await Promise.all([import('./engine/list-pdf.js'),import('./engine/holst.js'),import('./save-pdf.js')]);const fonts=await Promise.all(['Regular','Bold'].map(async v=>new Uint8Array(await shrift(v))));
   let name=c?'Вопросы для компании':'Контрольная на эрудицию';const bytes=await listyPdf(pages,fonts,name);savePdf(bytes,c?'erud-kompaniya.pdf':'erud-kontrolnaya.pdf',btn);status.textContent='PDF готов: '+pages.length+' стр.';
  }catch(e){status.textContent=e.message||'Не удалось собрать PDF. Попробуйте ещё раз.';}finally{btn.disabled=false;}
 }
 $('company-pdf').addEventListener('click',()=>pdf('company'));$('class-pdf').addEventListener('click',()=>pdf('class'));standings();gotovo('erud');
}
