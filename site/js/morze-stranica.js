import {kodirovat,dekodirovat,vremya,VOPROSY,SOS} from './engine/morze.js';
import {gotovo,schitaem} from './engine/zadachka.js';
import {trenazher} from './engine/trenazher.js';
const $=id=>document.getElementById(id);
const root=$('morze');
let code='', answer='', seq=[], audio=null, timer=null, generation=0, pressing=null, keyCode='';
const mark=()=>schitaem('morze');
function stop(){
 generation++; clearTimeout(timer);timer=null;
 if(audio){audio.close().catch(()=>{});audio=null;}
 $('mz-lampa').classList.remove('morze-svet');$('mz-playstate').textContent='';
}
function update(first=false){
 stop(); const value=$('mz-text').value;
 try{
  if($('mz-dir').value==='encode'){code=kodirovat(value,$('mz-lang').value);answer=code;}
  else{answer=dekodirovat(value,$('mz-lang').value);code=value;}
  seq=vremya(code);$('mz-out').textContent=answer;
  $('mz-note').textContent=$('mz-lang').value==='ru'?'У Е и Ё один код. Расшифровка показывает Е.':'';
 }catch(e){code=answer='';seq=[];$('mz-out').textContent=e.message;$('mz-note').textContent='';}
 for(const id of ['mz-copy','mz-sound','mz-flash'])$(id).disabled=!answer;
 if(!first)mark();
}
for(const id of ['mz-lang','mz-dir'])$(id).addEventListener('change',()=>update());
$('mz-text').addEventListener('input',()=>update());
$('mz-sos').addEventListener('click',()=>{$('mz-dir').value='decode';$('mz-text').value=SOS;update();});
$('mz-copy').addEventListener('click',async()=>{
 mark();try{await navigator.clipboard.writeText(answer);$('mz-note').textContent='Скопировано.';}catch{
  const selection=window.getSelection();const r=document.createRange();r.selectNodeContents($('mz-out'));selection.removeAllRanges();selection.addRange(r);$('mz-note').textContent='Ответ выделен. Скопируйте его вручную.';
 }
});
function sliders(){ $('mz-speed-val').textContent=$('mz-speed').value+' мс'; $('mz-tone-val').textContent=$('mz-tone').value+' Гц';}
for(const id of ['mz-speed','mz-tone'])$(id).addEventListener('input',()=>{sliders();stop();mark();});
$('mz-stop').addEventListener('click',stop);
$('mz-sound').addEventListener('click',async()=>{
 stop(); mark(); if(!seq.length)return;
 const id=generation;
 try{
  const Context=window.AudioContext||window.webkitAudioContext;
  if(!Context)throw Error('Звук не поддерживается.');
  const ctx=new Context(); audio=ctx;await ctx.resume();if(id!==generation)return;
  const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type='sine';osc.frequency.value=Number($('mz-tone').value);
  gain.gain.value=0;osc.connect(gain);gain.connect(ctx.destination);
  let t=ctx.currentTime+0.05;const unit=Number($('mz-speed').value)/1000;
  for(const [on,n] of seq){if(on){gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.09,t+.006);gain.gain.setValueAtTime(.09,t+n*unit-.006);gain.gain.linearRampToValueAtTime(0,t+n*unit);}t+=n*unit;}
  osc.onended=()=>{if(generation===id)stop();};osc.start();osc.stop(t);$('mz-playstate').textContent='Звучит сигнал.';
 }catch{if(id===generation){stop();$('mz-playstate').textContent='Не удалось включить звук.';}}
});
$('mz-flash').addEventListener('click',()=>{
 stop();mark(); const id=generation;let i=0;
 const unit=Math.max(200,Number($('mz-speed').value));
 const next=()=>{if(id!==generation)return;if(i>=seq.length){stop();return;}const [on,n]=seq[i++];$('mz-lampa').classList.toggle('morze-svet',on);timer=setTimeout(next,n*unit);};
 $('mz-playstate').textContent='Мигает огонёк. Для безопасности мигание медленнее звука.';next();
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
function keyRender(){ $('mz-key-code').textContent=keyCode||'Пока нет сигнала';try{$('mz-key-letter').textContent=dekodirovat(keyCode,$('mz-key-lang').value);}catch{$('mz-key-letter').textContent=keyCode?'Такой буквы или знака нет.':'Нажмите точку или тире.';}}
function keyAdd(s){mark();if(keyCode.length>=9){$('mz-key-letter').textContent='Очистите ключ перед новой буквой.';return;}keyCode+=s;keyRender();}
$('mz-dot').addEventListener('click',()=>keyAdd('.'));
$('mz-dash').addEventListener('click',()=>keyAdd('-'));
$('mz-clear').addEventListener('click',()=>{keyCode='';keyRender();});
$('mz-key-lang').addEventListener('change',keyRender);
const key=$('mz-key');
key.addEventListener('keydown',e=>{if(e.code==='Space'){e.preventDefault();if(!e.repeat)pressing=performance.now();}});
key.addEventListener('keyup',e=>{if(e.code==='Space'){e.preventDefault();if(pressing!==null)keyAdd(performance.now()-pressing<250?'.':'-');pressing=null;}});
key.addEventListener('blur',()=>{pressing=null;});
key.addEventListener('pointerdown',e=>{e.preventDefault();key.focus();pressing=performance.now();key.setPointerCapture?.(e.pointerId);});
key.addEventListener('pointerup',()=>{if(pressing!==null)keyAdd(performance.now()-pressing<250?'.':'-');pressing=null;});
key.addEventListener('pointercancel',()=>{pressing=null;});
function shuffle(items){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function randomQuestions(){return shuffle(VOPROSY).slice(0,10).map(q=>({...q,v:shuffle(q.v)}));}
trenazher({vzyat:randomQuestions,shag:({q,k})=>k?null:{pole:'<p>'+q.q+'</p>',vopros:q.ask,v:q.v.map(t=>({t,verno:t===q.a,h:'Посмотрите таблицу и попробуйте ещё раз.'}))},karta:q=>'Ответ: '+q.a,imya:q=>q.q+' – '+q.a,nachali:mark});
sliders();keyRender();update(true);gotovo('morze');
