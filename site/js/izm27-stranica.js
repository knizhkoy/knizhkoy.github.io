import {select,month,MONTHS,date,copyText,QUIZ} from './engine/izm27.js';
import {schitaem,gotovo} from './engine/zadachka.js';
const root=document.getElementById('izm27'),el=k=>document.getElementById('iz-'+k);
const chosen=()=>Array.from(root.querySelectorAll('input[data-iz-tag]:checked'),e=>e.value);
const sources=r=>'<p class="iz-act">'+r.act+' · '+r.sources.map((url,i)=>'<a href="'+url+'" rel="noopener">Источник '+(i+1)+'</a>').join(' · ')+'</p>';
const card=r=>'<article class="iz-card"><h3>'+date(r.date)+' · '+r.title+'</h3><p><strong>'+r.next+'</strong></p><p>'+r.who+'</p><p>Что сделать: '+r.action+'</p>'+sources(r)+'</article>';
function render(){
 const tags=chosen(),items=select(tags);
 el('count').textContent='Подходит пунктов: '+items.length;
 el('result').innerHTML=items.length?items.map(card).join(''):'<p>Отметьте, что вас касается.</p>';
 el('pdf').disabled=!items.length;el('copy').disabled=!items.length;
 el('status').textContent='';el('copy-wrap').hidden=true;
}
function calendar(){
 const items=month(el('month').value);
 el('month-title').textContent=MONTHS[Number(el('month').value)-1]+' 2027';
 el('month-result').innerHTML=items.length?items.map(card).join(''):'<p>В этом месяце в проверенном списке нет изменений. Это не значит, что новых актов не будет.</p>';
}
let qi=0,points=0,answered=false;
function question(){
 const q=QUIZ[qi];el('q-number').textContent='Вопрос '+(qi+1)+' из '+QUIZ.length;
 el('q').textContent=q[0];el('q-result').textContent='';el('q-next').hidden=true;
 [el('yes'),el('no')].forEach(btn=>btn.disabled=false);answered=false;
}
function answer(v){
 if(answered)return;answered=true;const q=QUIZ[qi],ok=q[1]===v;if(ok)points++;
 el('q-result').textContent=(ok?'Верно. ':'Неверно. ')+q[2];
 [el('yes'),el('no')].forEach(btn=>btn.disabled=true);
 el('q-next').textContent=qi===QUIZ.length-1?'Подвести итог':'Следующий вопрос';el('q-next').hidden=false;
}
root.addEventListener('change',e=>{
 if(e.target.matches('input[data-iz-tag]')){schitaem('izm27');render();}
 if(e.target.id==='iz-month'){schitaem('izm27');calendar();}
});
root.addEventListener('click',async e=>{
 const t=e.target.closest('button');if(!t)return;
 if(t.id==='iz-yes'||t.id==='iz-no'){schitaem('izm27');answer(t.id==='iz-yes');}
 if(t.id==='iz-q-next'){
  if(qi===QUIZ.length-1){el('q-number').textContent='Тест завершён';el('q').textContent='Правильных ответов: '+points+' из '+QUIZ.length;el('q-result').textContent='';el('q-next').hidden=true;el('q-restart').hidden=false;}
  else{qi++;question();}
 }
 if(t.id==='iz-q-restart'){qi=0;points=0;el('q-restart').hidden=true;question();}
 if(t.id==='iz-copy'){
  const value=copyText(chosen());
  try{await navigator.clipboard.writeText(value);el('status').textContent='Список скопирован.';}
  catch{el('copy-wrap').hidden=false;el('copy-text').value=value;el('copy-text').select();el('status').textContent='Скопируйте выделенный текст.';}
 }
 if(t.id==='iz-pdf'){
  const tags=chosen();t.disabled=true;el('status').textContent='Готовим PDF…';
  try{
   const [{personalPdf},{savePdf},fonts]=await Promise.all([import('./engine/izm27-pdf.js'),import('./save-pdf.js'),Promise.all(['Regular','Bold'].map(async n=>{const r=await fetch(new URL('../fonts/PTSans-'+n+'.ttf',import.meta.url));if(!r.ok)throw Error('Шрифт недоступен');return new Uint8Array(await r.arrayBuffer());}))]);
   savePdf(await personalPdf(tags,fonts),'moy-spisok-2027.pdf',t);el('status').textContent='PDF готов.';
  }catch{el('status').textContent='Не удалось собрать PDF. Попробуйте ещё раз.';}
  finally{t.disabled=!chosen().length;}
 }
});
render();calendar();question();try{gotovo('izm27');}catch{root.dataset.gotovo='1';}
