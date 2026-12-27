import {PAGES} from './engine/vpr-dannye.js';
import {esc,check,mark,total,questionHTML,solutionHTML,adultHTML,contextHTML,pointsLabel} from './engine/vpr.js';
function mount(root){const d=PAGES[root.dataset.tema];if(!d)return;let variant=0,i=0,scores=[],answers=[],graded=[],timerOn=false,started=0,seconds=0,first=true;
 root.classList.add('ym-hide-content','ym-disable-keys');root.innerHTML='<fieldset class="vpr-controls"><legend>Тренировочная работа</legend><label>Вариант <select id="vpr-variant">'+d.variants.map((_,j)=>'<option value="'+j+'">Вариант '+(j+1)+'</option>').join('')+'</select></label><label><input type="checkbox" id="vpr-timer"> Показывать время</label><output id="vpr-time" hidden></output><button class="btn" id="vpr-start">Начать заново</button></fieldset><p class="hint">Короткие ответы проверяются автоматически там, где есть кнопка «Проверить». Остальные ответы сверьте с образцом и поставьте баллы по критериям.</p><div id="vpr-task"></div><div class="vpr-nav"><button class="btn" id="vpr-prev">Назад</button><button class="btn primary" id="vpr-next">Дальше</button><button class="btn" id="vpr-finish">Итог</button></div><p id="vpr-live" role="status"></p>';
 const q=s=>root.querySelector(s), task=q('#vpr-task'), live=q('#vpr-live'), cur=()=>d.variants[variant].tasks, current=()=>cur()[i];
 const stats=()=>{if(!first)return;first=false;import('./stats.js').then(m=>{if(typeof m.goal==='function')m.goal('play',{igra:'vpr-'+d.id})}).catch(()=>{});};
 function clock(){q('#vpr-time').hidden=!timerOn;if(timerOn){seconds=Math.floor((Date.now()-started)/1000);q('#vpr-time').textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');}}
 function reset(){i=0;scores=cur().map(()=>0);answers=cur().map(()=>'');graded=cur().map(()=>false);started=Date.now();seconds=0;clock();live.textContent='';render();}
 let currentSpeech=null,repeatTimer=null;
 function stopSpeech(){
  clearTimeout(repeatTimer);
  if(currentSpeech){
   currentSpeech=null;
   window.speechSynthesis.cancel();
  }
 }
 function listenTwice(source){
  stopSpeech();
  const synth=window.speechSynthesis;
  const voice=synth&&synth.getVoices().find(v=>v.lang==='en-GB'&&v.localService);
  if(!voice||!window.SpeechSynthesisUtterance){
   live.textContent='Нет локального британского голоса. Попросите взрослого прочитать текст дважды.';
   return;
  }
  live.textContent='';
  function play(repeat){
   const u=new window.SpeechSynthesisUtterance(source);
   currentSpeech=u;
   u.lang='en-GB';
   u.rate=.8;
   u.voice=voice;
   u.onend=()=>{
    if(currentSpeech!==u)return;
    currentSpeech=null;
    if(repeat)repeatTimer=setTimeout(()=>play(false),2000);
   };
   u.onerror=()=>{
    if(currentSpeech!==u)return;
    currentSpeech=null;
    live.textContent='Озвучивание недоступно. Попросите взрослого прочитать текст дважды.';
   };
   synth.speak(u);
  }
  play(true);
 }
 function render(){
  stopSpeech();
  const t=current(),v=d.variants[variant];
  const auto=t.auto||t.sequence||t.autoSet;
  const part=v.reading?(i<3?' · Часть 1':' · Часть 2'):'';
  const audio=t.adult&&t.sequence?'<button class="btn" id="vpr-listen">Прослушать дважды</button><p class="hint">Если озвучивание недоступно, попросите взрослого прочитать текст дважды.</p>':'';
  const fields=t.fields|| (t.sequence?['1','2','3','4','5']:null);
  const values=answers[i].split('\n');
  const input=fields?'<fieldset class="vpr-inputs'+(t.sequence?' vpr-digits':'')+'"><legend>Ваш ответ</legend>'+
   fields.map((f,k)=>'<label>'+esc(f)+'<input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" '+(t.sequence?'inputmode="numeric" ':'')+'value="'+esc(values[k]||'')+'"></label>').join('')+'</fieldset>':
   '<label for="vpr-answer">Ваш ответ</label><textarea id="vpr-answer" rows="'+(auto?2:v.reading&&i===0?12:4)+'" spellcheck="false">'+esc(answers[i])+'</textarea>';
  task.innerHTML='<h2 tabindex="-1" id="vpr-number">Задание '+esc(t.id)+' <small>('+pointsLabel(t.points)+')</small></h2><p>Задание '+(i+1)+' из '+cur().length+part+'</p>'+
   contextHTML(v,t,answers)+adultHTML(t)+audio+questionHTML(t)+
   (t.sequence?'<p class="hint">По одной цифре в поле. Пропущенное поле можно оставить пустым.</p>':!auto?'<p class="hint">Можно выполнить задание на бумаге и сверить с образцом.</p>':'')+input+
   '<div class="vpr-nav"><button class="btn primary" id="vpr-check">'+(auto?'Проверить':'Сверить с образцом')+'</button></div><div id="vpr-result" role="status"></div>';
  const inputs=Array.from(task.querySelectorAll('input,textarea'));
  for(const field of inputs)field.addEventListener('input',()=>{
   stats();
   answers[i]=inputs.map(x=>x.value).join('\n');
   live.textContent='';
   if(graded[i]){
    graded[i]=false;
    scores[i]=0;
    q('#vpr-result').innerHTML='';
   }
  });
  q('#vpr-check').onclick=()=>{graded[i]=true;
   live.textContent='';
   if(auto)scores[i]=check(t,t.sequence?inputs.map(x=>x.value):answers[i]);
   show();
  };
  const listen=q('#vpr-listen');
  if(listen)listen.onclick=()=>listenTwice(t.adult);
  if(graded[i])show();
  q('#vpr-prev').disabled=i===0;q('#vpr-next').disabled=i===cur().length-1;}
 function show(){const t=current(),r=q('#vpr-result');r.innerHTML='<h3>Ответ и пояснение</h3>'+solutionHTML(t)+((t.auto||t.sequence||t.autoSet)?'<p><b>Баллы: '+scores[i]+' из '+t.points+'</b></p>':'<label>Выставьте баллы по критериям <select id="vpr-points">'+Array.from({length:t.points+1},(_,j)=>'<option value="'+j+'"'+(scores[i]===j?' selected':'')+'>'+j+'</option>').join('')+'</select></label>');const sel=q('#vpr-points');if(sel)sel.onchange=e=>{scores[i]=+e.target.value;live.textContent='';};}
 function move(delta){i+=delta;render();q('#vpr-number').focus();}
 q('#vpr-prev').onclick=()=>move(-1);q('#vpr-next').onclick=()=>move(1);q('#vpr-variant').onchange=e=>{variant=+e.target.value;reset();};q('#vpr-start').onclick=reset;q('#vpr-timer').onchange=e=>{timerOn=e.target.checked;clock();};q('#vpr-finish').onclick=()=>{const s=total(scores,cur());live.textContent='Баллы: '+s+' из '+d.max+'. Тренировочная отметка: '+mark(s,d.scale)+'. '+graded.filter(Boolean).length+' из '+cur().length+' заданий сверено. Несверенные задания пока дают 0.';};setInterval(clock,1000);reset();root.dataset.gotovo='1';
 if(location.hash){const h=document.getElementById(location.hash.slice(1));if(h)h.scrollIntoView();}
}
if(typeof document!=='undefined'){const root=document.getElementById('vpr');if(root)mount(root);}
