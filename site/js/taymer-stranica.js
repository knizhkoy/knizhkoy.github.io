import {Timer,clock,duration,intervals,modes} from './engine/taymer.js';
import {gotovo,schitaem} from './engine/zadachka.js';

const root=document.getElementById('taymer');
const el=id=>root.querySelector('#ta-'+id);
const title=document.title;
let mode='timer', timer, invalid='', tickId, wide=false;
let audio, lock, pending=false;
const songs=[[784,587,659],[440,554,659,880],[659,494,659,494]];
function audioError(){
  el('audio').textContent='Звук недоступен. Проверьте разрешения браузера и нажмите «Послушать».';
}
function enableAudio(preview=false){
  el('audio').textContent='';
  if(mode==='watch'||el('song').value==='off') return;
  try {
    audio ||= new (window.AudioContext||window.webkitAudioContext)();
    audio.resume().then(()=>{if(preview) ring()}).catch(audioError);
  } catch { audioError() }
}
function ring(){
  if(mode==='watch'||el('song').value==='off'||!+el('volume').value) return;
  if(audio?.state!=='running') return audioError();
  songs[el('song').value].forEach((hz,i)=>{
    const osc=audio.createOscillator(),gain=audio.createGain(),at=audio.currentTime+.27*i;
    osc.frequency.value=hz;
    gain.gain.setValueAtTime(0,at);
    gain.gain.linearRampToValueAtTime(+el('volume').value*.002,at+.015);
    gain.gain.exponentialRampToValueAtTime(.0001,at+.44);
    osc.connect(gain).connect(audio.destination);
    osc.start(at);osc.stop(at+.45);
  });
}
const needsLock=()=>timer.running&&!document.hidden;
async function wake(){
  if(!needsLock()){
    const old=lock; lock=null;
    if(old) await old.release().catch(()=>{});
  } else if(navigator.wakeLock&&!pending&&!lock){
    pending=true;
    try {
      const held=await navigator.wakeLock.request('screen');
      lock=held;
      held.addEventListener('release',()=>{if(lock===held) lock=null});
      if(!needsLock()) wake();
    } catch { /* Система может запретить удержание экрана. */ }
    finally {pending=false}
  }
}
function fit(){
  const box=el('time');
  box.style.fontSize=Math.min(box.clientWidth/(box.textContent.length*.56),window.innerHeight*(wide ? .41 : .29))+'px';
}
function showTime(){
  const value=invalid?'– –':timer.display;
  if(el('time').textContent!==value){
    const resize=el('time').textContent.length!==value.length;
    el('time').textContent=value;
    if(resize) fit();
  }
  if(!timer.watch) el('sector').style.setProperty('--part',(invalid?0:100*timer.value/timer.total)+'%');
  const next=timer.running||timer.done||timer.elapsed||(!timer.watch&&!invalid) ? (timer.watch?value.split(',')[0]:value)+' · '+el('status').textContent : title;
  if(document.title!==next) document.title=next;
}
function update(){
  if(timer.tick(Date.now())) {ring();render()}
  else showTime();
}
function render(){
  clearInterval(tickId);
  const {running,watch,done,index}=timer;
  const paused=!running&&!done&&(timer.elapsed>0||index>0);
  const phase=mode==='cycles'?modes[el('type').value][index%2]+' · '+(1+Math.floor(index/2))+' из '+el('count').value:watch?'Секундомер':'Осталось';
  el('status').textContent=invalid?'Проверьте время':done?'Время вышло':(paused?'Пауза · ':'')+phase;
  el('error').textContent=invalid;
  el('go').textContent=running?'Пауза':done?'Ещё раз':paused?'Продолжить':'Старт';
  el('go').disabled=el('add').disabled=!!invalid;
  el('add').hidden=watch||done;
  el('sector').hidden=el('sound').hidden=watch;
  el('lap').hidden=el('results').hidden=!watch;
  el('lap').disabled=!running;
  el('options').hidden=mode!=='timer';
  el('intervals').hidden=mode!=='cycles';
  for(const b of el('modes').children){
    b.setAttribute('aria-pressed',b===el(mode));
    b.disabled=running;
  }
  for(const field of root.querySelectorAll('#ta-options input,#ta-options button,#ta-intervals select')) field.disabled=running;
  for(const b of el('quick').children) b.setAttribute('aria-pressed',!invalid&&timer.total===b.dataset.min*60000);
  showTime();fit();wake();
  if(running) tickId=setInterval(update,watch?32:100);
}
function setup(){
  invalid='';
  el('laps').textContent='';
  if(mode==='cycles'){
    const plan=intervals(el('type').value,+el('count').value);
    timer=new Timer(plan);
    el('plan').textContent='Вместе с последним отдыхом – '+clock(plan.reduce((a,b)=>a+b));
  } else if(mode==='watch') timer=new Timer();
  else {
    try {timer=new Timer([duration(el('min').value,el('sec').value)])}
    catch(e){invalid=e.message;timer=new Timer([1])}
  }
  render();
}
function full(on){
  wide=on;
  root.classList.toggle('taymer-wide',on);
  el('full').textContent=on?'Свернуть':'Во весь экран';
  fit();
}
function count(){schitaem('taymer');root.removeEventListener('input',count);root.removeEventListener('click',count)}
root.addEventListener('input',count);
root.addEventListener('click',count);
el('modes').onclick=e=>{
  const b=e.target.closest('button');
  if(b&&!timer.running&&b!==el(mode)){mode=b.id.slice(3);setup()}
};
el('quick').onclick=e=>{
  const min=e.target.closest('button')?.dataset.min;
  if(min){el('min').value=min;el('sec').value='00';setup()}
};
el('options').oninput=el('intervals').onchange=setup;
el('reset').onclick=()=>{
  if(invalid){el('min').value='5';el('sec').value='00'}
  setup();
};
el('go').onclick=()=>{
  const now=Date.now();
  if(timer.running){
    if(timer.tick(now)) ring();
    timer.pause(now);
  } else {enableAudio();timer.start(now)}
  render();
};
el('add').onclick=()=>{if(timer.tick(Date.now())) ring();timer.add();render()};
el('lap').onclick=()=>{
  timer.lap(Date.now());
  const [lap,sum]=timer.laps[timer.laps.length-1];
  const li=document.createElement('li');
  li.textContent=clock(lap,true)+' · '+clock(sum,true);
  el('laps').append(li);
};
el('volume').oninput=()=>{el('level').textContent=el('volume').value+'%'};
el('song').onchange=()=>{
  el('listen').disabled=el('song').value==='off';
  if(timer.running) enableAudio();
};
el('listen').onclick=()=>enableAudio(true);
el('full').onclick=()=>{
  full(!wide);
  if(wide&&root.requestFullscreen) root.requestFullscreen().catch(()=>{});
  else if(document.fullscreenElement===root) document.exitFullscreen().catch(()=>{});
};
document.addEventListener('fullscreenchange',()=>full(document.fullscreenElement===root));
document.addEventListener('keydown',e=>{if(wide&&e.key==='Escape'&&!document.fullscreenElement) full(false)});
document.addEventListener('visibilitychange',()=>{update();wake()});
window.addEventListener('pageshow',()=>{update();wake()});
window.addEventListener('resize',fit);
if(window.ResizeObserver) new ResizeObserver(fit).observe(el('face'));
setup();
gotovo('taymer');
