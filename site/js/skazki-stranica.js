import {esc,proverit,bukva,voice} from './engine/skazki-pomosch.js';
import {trenazher} from './engine/trenazher.js';

// d – данные одной сказки; без них это общая страница с выбором по возрасту.
export function init(root,d){
 if(!root||root.dataset.gotovo)return;
 let started=false;
 function play(){if(started)return;started=true;import('./stats.js').then(({goal})=>goal('play',{igra:'skazki'})).catch(()=>{});}
 if(!d){
  const age=root.querySelector('#sk-age'),count=root.querySelector('#skazki-count');
  function filter(){
   const value=Number(age.value);let n=0;
   root.querySelectorAll('[data-sk-card]').forEach(el=>{
    const min=Number(el.dataset.ot),max=Number(el.dataset.do);
    el.hidden=!!value&&(value<min||value>max);
    if(!el.hidden)n++;
   });
   count.textContent=n===1?'1 сказка':n>=2&&n<=4?n+' сказки':n+' сказок';
  }
  age.addEventListener('change',()=>{play();filter();});filter();
 }else{
  const btn=root.querySelector('#sk-read'),message=root.querySelector('#sk-voice-status');
  const synth=window.speechSynthesis;
  let token=0,reading=false;
  function status(){
   const v=synth&&voice(synth.getVoices().filter(v=>v.localService===true));
   btn.disabled=!v;
   if(!reading)message.textContent=v?'Русский голос устройства готов.':'На устройстве нет доступного русского голоса для чтения.';
   return v;
  }
  function stop(){
   token++;reading=false;synth?.cancel();btn.textContent='Прочитать вслух';status();
  }
  function start(){
   const v=status();if(!v)return;
   play();if(reading){stop();return;}
   reading=true;const my=++token;let i=0;
   btn.textContent='Остановить чтение';message.textContent='Читаем сказку вслух.';
   const rows=[d.name,...d.text.flatMap(p=>p.match(/[^.!?]+[.!?]+[»"]?|[^.!?]+$/g)||[p])];
   const next=()=>{
    if(token!==my)return;
    if(i===rows.length){stop();return;}
    const u=new SpeechSynthesisUtterance(rows[i++]);u.lang='ru-RU';u.voice=v;u.rate=.86;
    u.onend=next;u.onerror=()=>{if(token===my){stop();message.textContent='Не удалось прочитать вслух. Текст остаётся на странице.';}};
    synth.speak(u);
   };next();
  }
  if(synth){synth.addEventListener?.('voiceschanged',status);btn.addEventListener('click',start);window.addEventListener('pagehide',()=>{if(reading)stop();});}
  status();
  trenazher({
   vzyat:()=>d.quiz.slice(),
   shag:q=>q.k?null:{pole:'<p class="sk-question">'+esc(q.q.q)+'</p>',vopros:'Выберите один ответ.',v:q.q.options.map((s,i)=>({t:bukva(i)+') '+esc(s),verno:proverit(q.q,i),h:esc(q.q.why)}))},
   karta:q=>'<p><b>'+esc(q.options[q.answer])+'</b></p><p>'+esc(q.why)+'</p>',imya:q=>esc(q.q)+' – '+esc(q.options[q.answer]),nachali:play
  });
 }
 root.dataset.gotovo='1';
}
if(typeof document!=='undefined'){
 const root=document.getElementById('skazki'),id=root?.dataset.skazka;
 if(id)import('./engine/skazki-temy/'+id+'.js').then(m=>init(root,m.default));else init(root);
}
