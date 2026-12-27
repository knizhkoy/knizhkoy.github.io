import {esc} from './engine/okr.js';
import {getTest,topics,selectQuestions,mixOptions,reviewPage,ABC} from './engine/testy.js';
import {trenazher} from './engine/trenazher.js';
function init(){
 const root=document.getElementById('vpr');if(!root)return;
 const id=root.dataset.tema;
 if(!id?.startsWith('testy-'))return;
 const d=getTest(id), q=x=>root.querySelector(x);
 root.innerHTML='<section class="sostav testy-app"><div class="sostav-vybor"><label>Класс<select id="testy-grade">'+[1,2,3,4].map(x=>'<option value="'+x+'">'+x+' класс</option>').join('')+'</select></label><label>Тема<select id="testy-topic"></select></label></div><p class="hint">Выбери один ответ. После ошибки можно попробовать ещё раз.</p><div id="tr-schet" aria-live="polite"></div><div id="tr-pole"></div><p id="tr-vopros"></p><div id="tr-varianty" class="testy-options"></div><div id="tr-otvet" role="status"></div><div id="tr-itog" aria-live="polite"></div><div id="tr-knopki" class="sostav-knopki"></div></section>';
 const grade=q('#testy-grade'), topic=q('#testy-topic');
 function themes(){topic.innerHTML='<option value="">Все темы</option>'+topics(id,grade.value).map(t=>'<option value="'+esc(t)+'">'+esc(t)+'</option>').join('');}
 themes();
 let tracked=false;
 const track=()=>{if(tracked)return;tracked=true;import('./stats.js').then(({goal})=>goal('play',{igra:id})).catch(()=>{});};
 const review=w=>{const url=reviewPage(id,w.topic);return '<strong>'+esc(w.topic)+'</strong>'+ (url?' · <a href="'+esc(url)+'">Повторить правило</a>':'')+'<br>'+esc(w.prompt)+'<br><span class="hint">'+esc(w.explanation)+'</span>';};
 const run=trenazher({
  vzyat:()=>selectQuestions(id,grade.value,topic.value),
  povtor:id==='testy-po-okruzhayushchemu-miru'?undefined:mixOptions,
  shag:s=>s.k?null:{
   pole:s.q.img?'<img class="testy-picture" src="kart/'+esc(s.q.img)+'" width="400" height="400" alt="Рисунок к вопросу">':'',
   vopros:esc(s.q.prompt),
   v:s.q.options.map((a,i)=>({t:ABC[i]+') '+esc(a),verno:a===s.q.answer,h:s.q.explanation}))
  },
  karta:w=>'<p><b>Правильный ответ: '+esc(w.answer)+'</b></p><p>'+esc(w.explanation)+'</p>',
  imya:review,nachali:track
 });
 grade.addEventListener('change',()=>{themes();run();track();});topic.addEventListener('change',()=>{run();track();});
 root.dataset.gotovo='1';if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
if(typeof document!=='undefined')init();
