import {initial,update,elapsed,laps,formatTime,serialize,restore,raceInitial,raceUpdate,raceResults,speed,blind,train} from './engine/sekun.js';
import {gotovo,schitaem} from './engine/zadachka.js';
import {trenazher} from './engine/trenazher.js';
const $=id=>document.getElementById(id), app=$('sm-app'), key='kn-sekundomer-v1', now=()=>performance.now();
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const btn=(id,label,primary=false)=>`<button type="button" id="sm-${id}" class="btn${primary?' primary':''}">${label}</button>`;
const names=['Коля','Лена','Петя','Оля','Миша','Катя','Света','Игорь'];
const val=id=>$('sm-'+id).value;
app.innerHTML=`
<section class="sostav sekun-watch" id="sm-stopwatch" aria-label="Секундомер">
 <div id="sm-time" class="sekun-time" role="timer" aria-label="Прошедшее время">00:00:00,00</div>
 <div class="sekun-main-buttons">${btn('start','Старт',true)}${btn('stop','Стоп')}${btn('lap','Круг')}${btn('reset','Сброс')}</div>
 <div class="sekun-tools">${btn('full','На весь экран')}<label class="sekun-check"><input id="sm-sound" type="checkbox"> Звук</label></div>
 <p id="sm-state" class="hint" role="status">Готов к старту</p>
 <p id="sm-wake" class="hint" role="status"></p>
 <details id="sm-lapbox"><summary id="sm-summary">Круги: 0</summary><div id="sm-laps"></div><p id="sm-average"></p><div class="sekun-export">${btn('copy','Скопировать')}${btn('csv','Скачать CSV')}${btn('pdf','Скачать PDF')}</div><p id="sm-export" role="status"></p></details>
</section>
<nav class="sekun-jump">Сразу к нужному: <a href="#sm-race">Несколько участников</a> · <a href="#sm-speed">Скорость по времени</a> · <a href="#sm-blind">Почувствуй секунду</a> · <a href="#proverte-sebya">Проверьте себя</a> · <a href="#tochnost">Точность</a> · <a href="#listy">Листы</a></nav>
<section class="sostav sekun-widget" id="sm-race"><h2>Несколько участников</h2>
<label for="sm-count">Количество дорожек <select id="sm-count">${names.map((_,i)=>`<option${i===2?' selected':''}>${i+1}</option>`).join('')}</select></label>
<div id="sm-names" class="sekun-two"></div>
<div id="sm-race-time" class="sekun-time" role="timer" aria-label="Время забега">00:00:00,00</div>
<div class="sekun-main-buttons">${btn('race-start','Общий старт',true)}${btn('race-reset','Сброс забега')}</div>
<div id="sm-ends" class="sekun-two"></div><div id="sm-results"></div><p>${btn('race-pdf','Скачать таблицу PDF')}</p><p id="sm-race-message" role="status"></p>
</section>
<section class="sostav sekun-widget" id="sm-speed"><h2>Скорость по времени</h2>
<div class="sekun-two"><label for="sm-distance">Расстояние <input id="sm-distance" type="text" inputmode="decimal" value="100" maxlength="20" autocomplete="off"></label><label for="sm-unit">Единица <select id="sm-unit"><option value="m">м</option><option value="km">км</option></select></label></div>
<label for="sm-duration">Время <input id="sm-duration" type="text" value="00:00:12,50" maxlength="25" autocomplete="off" autocorrect="off" spellcheck="false"></label>
<p class="hint">Введите секунды, например 12,5, или время 00:00:12,50.</p><div id="sm-speed-result" class="sostav-otvet" role="status"></div>
</section>
<section class="sostav sekun-widget" id="sm-blind"><h2>Почувствуй секунду</h2>
<p>Попробуйте остановить секундомер на 10,00 с, не глядя на цифры. Пять попыток.</p>
<div id="sm-blind-time" class="sekun-blind-time" role="status">Готовы?</div>
<div class="sekun-main-buttons">${btn('blind-start','Старт',true)}${btn('blind-stop','Стоп')}${btn('blind-reset','Начать заново')}</div><div id="sm-blind-results"></div>
</section>`;
let state=initial(),storageOK=true;
try{state=restore(JSON.parse(localStorage.getItem(key)||'null'),now(),Date.now());}catch(e){storageOK=false;}
function persist(){
 try {localStorage.setItem(key,JSON.stringify(serialize(state,now(),Date.now())));storageOK=true;}catch(e){storageOK=false;}
}
let soundContext=null;
function beep(){
 if(!$('sm-sound').checked)return;
 try{
 const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
 soundContext??=new C();const a=soundContext;
 const play=()=>{const osc=a.createOscillator(),gain=a.createGain(),t=a.currentTime;osc.frequency.value=880;gain.gain.setValueAtTime(.045,t);gain.gain.exponentialRampToValueAtTime(.0001,t+.08);osc.connect(gain);gain.connect(a.destination);osc.start(t);osc.stop(t+.09);};
 if(a.state==='suspended')a.resume().then(play).catch(()=>{});else play();
 }catch(e){}
}
let wake=null,wakePending=false;
let race=raceInitial(names.slice(0,3)),blindStart=null,attempts=[],raf=0;
const ongoingRace=()=>race.start!==null&&race.finish.some(t=>t===null);
const running=()=>state.start!==null||ongoingRace()||blindStart!==null;
async function wakeLock(){
 const line=$('sm-wake');
 if(!running()){if(wake){const old=wake;wake=null;try{await old.release();}catch(e){}}line.textContent='';return;}
 if(document.visibilityState!=='visible')return;
 if(!navigator.wakeLock){line.textContent='Устройство может погасить экран.';return;}
 if(wake?.released)wake=null;
 if(wake||wakePending)return;
 wakePending=true;
 try{
  const lock=await navigator.wakeLock.request('screen');
  if(!running()||document.visibilityState!=='visible'){await lock.release();return;}
  wake=lock;line.textContent='Экран не гаснет.';
  lock.addEventListener('release',()=>{if(wake===lock){wake=null;line.textContent=running()?'Экран может погаснуть.':'';}});
 }catch(e){line.textContent='Устройство может погасить экран.';}finally{wakePending=false;}
}
function tick(){
 raf=0;const t=now();$('sm-time').textContent=formatTime(elapsed(state,t));
 if(race.start!==null){const end=ongoingRace()?t-race.start:Math.max(0,...race.finish);$('sm-race-time').textContent=formatTime(Math.max(0,end));}
 if(running()&&document.visibilityState==='visible')raf=requestAnimationFrame(tick);
}
function updateTick(){if(raf)cancelAnimationFrame(raf);tick();wakeLock();}
function setDisabled(id,x){$(id).disabled=x;}
function mark(r){return r.fast&&r.slow?'Быстрый и медленный':r.fast?'Быстрый':r.slow?'Медленный':'';}
function renderWatch(){
 const active=state.start!==null,r=laps(state);
 setDisabled('sm-start',active);setDisabled('sm-stop',!active);setDisabled('sm-lap',!active);
 $('sm-state').textContent=active?'Секундомер идёт':elapsed(state,now())?'Остановлен':'Готов к старту';
 if(!storageOK)$('sm-state').textContent+='; после перезагрузки время может потеряться.';
 $('sm-summary').textContent='Круги: '+r.rows.length.toLocaleString('ru-RU');
 $('sm-laps').innerHTML=r.rows.length?`<table class="sekun-table"><thead><tr><th>Круг</th><th>Время круга</th><th>Общее</th></tr></thead><tbody>${r.rows.map(q=>`<tr class="${q.fast?'sekun-fast ':''}${q.slow?'sekun-slow':''}"><td>${q.number}<small>${mark(q)}</small></td><td>${formatTime(q.lap)}</td><td>${formatTime(q.total)}</td></tr>`).join('')}</tbody></table>`:'<p>Круги ещё не записаны.</p>';
 const avg=Math.round((r.average??0)/10)*10;
 $('sm-average').textContent=r.average===null?'':'Средний круг '+(Math.abs(avg-r.average)<1e-7?'= ':'≈ ')+formatTime(avg);
 for(const k of ['sm-copy','sm-csv','sm-pdf'])setDisabled(k,!r.rows.length);
 updateTick();
}
function action(a){
 if(a==='lap'&&state.laps.length>=20000){$('sm-export').textContent='Записано 20 000 кругов. Сохраните таблицу перед сбросом.';return;}
 state=update(state,a,now());persist();schitaem('sekun');beep();if(a==='lap')$('sm-lapbox').open=true;if(a==='reset')$('sm-export').textContent='';renderWatch();
}
for(const a of ['start','stop','lap','reset'])$('sm-'+a).addEventListener('click',()=>action(a));
document.addEventListener('visibilitychange',()=>{persist();if(document.visibilityState==='visible')updateTick();});
window.addEventListener('pagehide',persist);
window.addEventListener('pageshow',()=>{updateTick();});
const panel=$('sm-stopwatch'),full=$('sm-full');let realFull=false;
function setFull(on){panel.classList.toggle('sekun-full',on);full.textContent=on?'Выйти из полного экрана':'На весь экран';full.setAttribute('aria-pressed',String(on));}
setFull(false);
full.addEventListener('click',async()=>{
 if(panel.classList.contains('sekun-full')){if(document.fullscreenElement&&document.exitFullscreen)try{await document.exitFullscreen();}catch(e){}realFull=false;setFull(false);return;}
 setFull(true);if(panel.requestFullscreen)try{await panel.requestFullscreen();realFull=true;}catch(e){}
 wakeLock();
});
document.addEventListener('fullscreenchange',()=>{if(realFull&&!document.fullscreenElement){realFull=false;setFull(false);}});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&panel.classList.contains('sekun-full')){if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen().catch(()=>{});realFull=false;setFull(false);return;}
 if(e.repeat||e.altKey||e.metaKey||e.ctrlKey||e.target.closest?.('input,textarea,select,button,a,summary,[contenteditable]'))return;
 if(e.code==='Space'){e.preventDefault();action(state.start===null?'start':'stop');}
 if((e.key==='Enter'||e.code==='KeyL')&&state.start!==null){e.preventDefault();action('lap');}
});
const lapData=()=>laps(state).rows.map(r=>[String(r.number),formatTime(r.lap),formatTime(r.total),mark(r)]);
const lapCSV=()=>['Круг;Время круга;Общее;Отметка',...lapData().map(r=>r.join(';')),($('sm-average').textContent||'')+';;;'].join('\r\n');
$('sm-copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(lapCSV());$('sm-export').textContent='Таблица скопирована.';}catch(e){$('sm-export').textContent='Не удалось скопировать. Скачайте CSV.';}});
$('sm-csv').addEventListener('click',()=>{
 const blob=new Blob(['\ufeff',lapCSV()],{type:'text/csv;charset=utf-8'}),u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='krugi.csv';a.className='ym-hide-content';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);
});
async function downloadPDF(title,headers,rows,foot,button,message,name){
 button.disabled=true;message.textContent='Готовим PDF…';
 try{
 const [{tablePages},{listyPdf},{shrift},{savePdf}]=await Promise.all([import('./engine/sekun-list.js'),import('./engine/list-pdf.js'),import('./engine/holst.js'),import('./save-pdf.js')]);
 const fonts=await Promise.all(['Regular','Bold'].map(shrift));
 savePdf(await listyPdf(tablePages(title,headers,rows,foot),fonts,title),name,button);message.textContent='';
 }catch(e){message.textContent='Не удалось создать PDF. Повторите попытку.';}finally{button.disabled=button.id==='sm-pdf'?!state.laps.length:!raceResults(race).some(q=>q.time!==null);}
}
$('sm-pdf').addEventListener('click',()=>downloadPDF('Круги секундомера',['Круг','Время круга','Общее','Отметка'],lapData(),$('sm-average').textContent,$('sm-pdf'),$('sm-export'),'krugi.pdf'));
function renderNames(){
 const number=Number(val('count'));const previous=Array.from($('sm-names').querySelectorAll('input'),x=>x.value);
 $('sm-names').innerHTML=Array.from({length:number},(_,i)=>`<label for="sm-name-${i}">Дорожка ${i+1}<input id="sm-name-${i}" maxlength="32" type="text" value="${esc(previous[i]||race.names[i]||names[i])}" autocomplete="off" autocorrect="off" spellcheck="false"></label>`).join('');
}
function currentNames(){return Array.from($('sm-names').querySelectorAll('input'),(x,i)=>x.value.trim()||'Участник '+(i+1));}
function renderRace(){
 const begun=race.start!==null,results=raceResults(race);
 $('sm-count').disabled=begun;for(const x of $('sm-names').querySelectorAll('input'))x.disabled=begun;
 setDisabled('sm-race-start',begun);
 $('sm-ends').innerHTML=results.map(q=>`<button class="btn" type="button" data-finish="${q.index}" ${!begun||q.time!==null?'disabled':''}>Финиш ${q.index+1}: ${esc(q.name)}</button>`).join('');
 $('sm-results').innerHTML=`<table class="sekun-table"><thead><tr><th>Участник</th><th>Время</th><th>Место и отставание</th></tr></thead><tbody>${results.map(q=>`<tr><td>${q.index+1}. ${esc(q.name)}</td><td>${q.time===null?'–':formatTime(q.time)}</td><td>${q.place===null?'–':q.place+'<small>+'+formatTime(q.behind)+'</small>'}</td></tr>`).join('')}</tbody></table>`;
 setDisabled('sm-race-pdf',!results.some(q=>q.time!==null));
 $('sm-race-time').textContent=race.start===null?'00:00:00,00':$('sm-race-time').textContent;
 updateTick();
}
$('sm-count').addEventListener('change',()=>{renderNames();race=raceInitial(currentNames());renderRace();schitaem('sekun');});
$('sm-names').addEventListener('input',()=>{if(race.start===null){race=raceInitial(currentNames());renderRace();}});
$('sm-race-start').addEventListener('click',()=>{
 const n=currentNames();
 if(n.some(x=>!/^[\p{Script=Cyrillic}\p{Script=Latin}0-9 .,'’()-]+$/u.test(x))){$('sm-race-message').textContent='Для имён используйте русские или латинские буквы, цифры и пробелы.';return;}
 race=raceUpdate(raceInitial(n),'start',now());$('sm-race-message').textContent='Забег начался.';schitaem('sekun');beep();renderRace();
});
$('sm-ends').addEventListener('click',e=>{
 const b=e.target.closest('[data-finish]');if(!b||b.disabled)return;race=raceUpdate(race,'finish',now(),Number(b.dataset.finish));beep();$('sm-race-message').textContent=ongoingRace()?'Финиш записан.':'Все участники финишировали.';renderRace();
});
$('sm-race-reset').addEventListener('click',()=>{race=raceInitial(currentNames());$('sm-race-message').textContent='';renderRace();});
$('sm-race-pdf').addEventListener('click',()=>{
 const rows=raceResults(race).map(q=>[(q.index+1)+'. '+q.name,q.time===null?'–':formatTime(q.time),q.place===null?'–':String(q.place),q.behind===null?'–':'+'+formatTime(q.behind)]);
 downloadPDF('Протокол забега',['Участник','Время','Место','Отставание'],rows,'Равные сотые – равные места.',$('sm-race-pdf'),$('sm-race-message'),'protokol-zabega.pdf');
});
function numeric(s){const a=s.trim().replace(',','.');return /^\d+(?:\.\d+)?$/.test(a)?Number(a):NaN;}
function duration(s){
 s=s.trim().replace(',','.');
 if(/^\d+(?:\.\d+)?$/.test(s))return Number(s)*1000;
 const m=/^(\d+):(\d{1,2}):(\d{1,2}(?:\.\d+)?)$/.exec(s);
 if(!m||+m[2]>=60||+m[3]>=60)throw Error('Введите секунды или время чч:мм:сс,сс.');
 return (+m[1]*3600+ +m[2]*60+ +m[3])*1000;
}
const numberText=n=>{
 const s=n.toLocaleString('ru-RU',{maximumSignificantDigits:8,useGrouping:true}).replace(/\u202f/g,'\u00a0');
 const parsed=Number(s.replace(/\s/g,'').replace(',','.')),exact=Math.abs(parsed-n)<=Math.abs(n)*Number.EPSILON*4;
 return (exact?'= ':'≈ ')+s;
};
const paceText=ms=>{
 let t=Math.round(ms/10),m=Math.floor(t/6000),s=Math.floor(t/100)%60,c=t%100;
 return (Math.abs(ms-10*t)<1e-7?'= ':'≈ ')+m+':'+String(s).padStart(2,'0')+','+String(c).padStart(2,'0');
};
function renderSpeed(){
 const out=$('sm-speed-result');
 try{
 const r=speed(numeric(val('distance')),duration(val('duration')),val('unit'));
 out.innerHTML=`<p><b>Скорость ${esc(numberText(r.kmh))} км/ч</b></p><p>Скорость ${esc(numberText(r.ms))} м/с</p><p>Темп ${esc(paceText(r.paceMs))} мин/км</p>`;
 }catch(e){out.textContent=e.message;}
}
for(const n of ['sm-distance','sm-duration','sm-unit'])$(n).addEventListener('input',()=>{schitaem('sekun');renderSpeed();});
const signed=s=>(s<0?'−':s>0?'+':'')+Math.abs(s/1000).toFixed(2).replace('.',',')+' с';
function renderBlind(){
 const active=blindStart!==null,done=attempts.length===5;
 setDisabled('sm-blind-start',active||done);setDisabled('sm-blind-stop',!active);
 $('sm-blind-time').textContent=active?'Время скрыто':done?'Пять попыток готовы':attempts.length?'Последняя ошибка: '+signed(attempts.at(-1)):'Готовы?';
 let html=attempts.length?`<ol>${attempts.map(x=>`<li>Время ${formatTime(10000+x)}. Ошибка ${signed(x)}.</li>`).join('')}</ol>`:'';
 if(done){const avg=attempts.reduce((a,b)=>a+Math.abs(b),0)/5;html+='<p><b>Средняя абсолютная ошибка '+(Math.abs(avg-Math.round(avg/10)*10)<1e-7?'= ':'≈ ')+signed(Math.round(avg/10)*10).replace(/^\+/,'')+'</b></p>';}
 $('sm-blind-results').innerHTML=html;updateTick();
}
$('sm-blind-start').addEventListener('click',()=>{if(blindStart!==null||attempts.length===5)return;blindStart=now();schitaem('sekun');beep();renderBlind();});
$('sm-blind-stop').addEventListener('click',()=>{if(blindStart===null)return;attempts.push(blind(Math.floor((now()-blindStart)/10)*10));blindStart=null;beep();renderBlind();});
$('sm-blind-reset').addEventListener('click',()=>{blindStart=null;attempts=[];renderBlind();});
const bank=train(),tr=$('sm-trainer');
tr.innerHTML='<p id="tr-schet"></p><div id="tr-pole"></div><p id="tr-vopros"></p><div id="tr-varianty"></div><p id="tr-otvet" role="status"></p><div id="tr-itog" hidden></div><div id="tr-knopki"></div>';
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
trenazher({vzyat:()=>shuffle(bank).slice(0,10),shag:d=>d.k?null:{pole:'<p class="mr-fraza">'+esc(d.q.question)+'</p>',vopros:'Выберите ответ.',v:shuffle(d.q.choices).map(t=>({t:esc(t),verno:t===d.q.answer,h:'Пересчитайте время или скорость.'}))},karta:q=>'<p>Ответ: '+esc(q.answer)+'</p><p>'+esc(q.note)+'</p>',imya:q=>esc(q.question),nachali:()=>schitaem('sekun')});
renderNames();renderWatch();renderRace();renderSpeed();renderBlind();gotovo('sekun');
