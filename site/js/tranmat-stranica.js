import {CLASSES,THEMES,task,check,answerInputs,progressStep,weakTasks} from './engine/tranmat.js';
import {pagesFor} from './engine/tranmat-print.js';
import {gotovo,schitaem} from './engine/zadachka.js';
import {shrift} from './engine/holst.js';
const $=id=>document.getElementById('tm-'+id);
const root=document.getElementById('tranmat');
const el=(tag,t,cls)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;if(cls)n.className=cls;return n;};
const KEY='tranmat-progress-v1';
function readProgress(){try{const a=JSON.parse(localStorage.getItem(KEY)||'{}'),out={};for(const t of THEMES){const p=a?.[t.id];if(!p||!Number.isSafeInteger(p.done)||!Number.isSafeInteger(p.right)||p.done<0||p.right<0||p.right>p.done)continue;out[t.id]={done:p.done,right:p.right,weak:(Array.isArray(p.weak)?p.weak:[]).filter(w=>Number.isSafeInteger(w.seed)&&typeof w.key==='string').slice(-100)};}return out;}catch{return {};}}
let progress=readProgress(),q=null,inputs=[''],active=0,mode='ten',session=[],used=new Set(),done=true,answered=false,right=0,total=0,end=0,timer=null,seq=0,selectedId='',missed=[];
function save(){try{localStorage.setItem(KEY,JSON.stringify(progress));}catch{}}
function setProgress(){
 const p=progress[selectedId]||{done:0,right:0,weak:[]};
 $('topic-progress').textContent='По теме: верно '+p.right+' из '+p.done+'; слабых мест: '+p.weak.length+'.';
 $('all-progress').replaceChildren();
 const list=el('ul');let count=0;
 for(const t of THEMES){const a=progress[t.id];if(a?.done){count++;list.append(el('li',t.grade+' класс · '+t.name+': '+a.right+' из '+a.done+'; ошибок для повтора '+a.weak.length+'.'));}}
 $('all-progress').append(count?list:el('p','Результатов пока нет.'));
}
function options(klassId,topicId){
 const g=Number($(klassId).value),node=$(topicId),old=node.value;
 const a=CLASSES[g-1]||CLASSES[0];
 node.replaceChildren(...a.map(t=>{const e=el('option',t.name);e.value=t.id;return e;}));node.value=a.some(t=>t.id===old)?old:a[0].id;
}
function stopTimer(){if(timer!==null){clearInterval(timer);timer=null;}end=0;}
function setStatus(s){$('status').textContent=s;}
function countText(){
 if(mode==='ten')$('progress').textContent='Пример '+Math.min(answered?total:total+1,10)+' из 10'+(total?' · верно '+right:'');
 else if(mode==='weak')$('progress').textContent='Повтор: '+total+' решено, ещё '+(session.length+(answered?0:1));
 else $('progress').textContent='Верно '+right+' из '+total;
}
function nextGenerated(){
 if(mode==='weak')return session.shift()||null;
 for(let i=0;i<1000;i++){const z=task(selectedId,(Date.now()+Math.imul(++seq,2654435761))>>>0);if(!used.has(z.key)){used.add(z.key);return z;}}
 used.clear();const z=task(selectedId,(Date.now()+Math.imul(++seq,2654435761))>>>0);used.add(z.key);return z;
}
function entry(){
 const d=$('entry');d.className='tranmat-entry'+(q?.kind==='fraction'?' tranmat-frac':'');d.replaceChildren();
 if(!q||q.kind==='compare'){if(q){d.append(el('p',inputs[0]||'Выберите знак'));}return;}
 const labels=q.kind==='fraction'?['Числитель','Знаменатель']:q.kind==='pair'?q.labels:['Ответ'];
 labels.forEach((t,i)=>{const wrap=el('div',undefined,'tranmat-cell'),label=el('span',t),b=el('button',inputs[i]||'…','btn tranmat-digit-box'+(active===i?' tranmat-active':''));b.type='button';b.setAttribute('aria-label',t+': '+(inputs[i]||'пусто'));b.setAttribute('aria-pressed',String(active===i));b.disabled=answered||done;b.addEventListener('click',()=>{active=i;entry();});wrap.append(label,b);d.append(wrap);});
}
function setKeyVis(){
 const compare=q?.kind==='compare';$('digits').hidden=!!compare;$('signs').hidden=!compare;
 $('comma').hidden=q?.kind!=='decimal';$('minus').hidden=q?.grade!==6;$('switch').hidden=!(q?.kind==='fraction'||q?.kind==='pair');
 $('check').disabled=answered||done;$('clear').disabled=answered||done;
}
function draw(){
 answered=false;inputs=q?.kind==='pair'||q?.kind==='fraction'?['','']:[''];active=0;
 $('prompt').textContent=q?.prompt||'';$('steps').replaceChildren();setStatus('');$('next').hidden=true;$('check').hidden=false;$('entry').hidden=false;$('keypad').hidden=false;entry();setKeyVis();countText();
}
function finish(message=''){
 if(done)return;done=true;stopTimer();$('timer').hidden=true;$('check').hidden=true;$('next').hidden=true;$('entry').hidden=true;$('keypad').hidden=true;$('progress').textContent='Раунд завершён';
 $('prompt').textContent='Верно '+right+' из '+total+'.';setStatus(message||(missed.length?'Начните новый раунд или повторите ошибки.':'Начните новый раунд.'));$('mistakes').hidden=!missed.length;$('mistakes').textContent='Ещё раз ошибки ('+missed.length+')';setProgress();
}
function start(initial=false){
 if(!initial)schitaem('tranmat');stopTimer();missed=[];$('mistakes').hidden=true;mode=$('mode').value;selectedId=$('topic').value;right=0;total=0;used=new Set();session=mode==='weak'?weakTasks(progress,selectedId):[];done=false;
 $('timer').hidden=mode!=='time';$('steps').replaceChildren();setProgress();
 q=initial?task(selectedId,2027):nextGenerated();if(q)used.add(q.key);if(!q){finish('В этой теме пока нет ошибок для повтора.');return;}
 draw();
 if(mode==='time'){end=Date.now()+120000;const tick=()=>{const s=Math.max(0,Math.ceil((end-Date.now())/1000));$('timer').textContent='Осталось: '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0');if(!s)finish('Две минуты закончились.');};tick();timer=setInterval(tick,200);}
}
function key(k){
 if(done||answered||!q)return;
 if(q.kind==='compare'){if(['<','>','='].includes(k))inputs[0]=k;else if(k==='clear'||k==='back')inputs[0]='';else return;}
 else{
  let s=inputs[active]||'';
  if(k==='back')s=s.slice(0,-1);else if(k==='clear')s='';else if(k==='switch'){active=(active+1)%inputs.length;entry();return;}
  else if(k==='−'){if(q.grade!==6||q.kind==='fraction'&&active===1)return;s=s.startsWith('−')?s.slice(1):'−'+s;}
  else if(k===','){if(q.kind!=='decimal'||s.includes(','))return;s+=s?',':'0,';}
  else if(/^\d$/.test(k)&&s.length<13)s+=k;else return;
  inputs[active]=s;
 }
 entry();
}
function submit(){
 if(done||answered||!q)return;if(mode==='time'&&Date.now()>=end){finish('Две минуты закончились.');return;}
 schitaem('tranmat');const r=check(q,inputs);if(!r.valid){setStatus(r.message);return;}
 answered=true;total++;if(r.correct)right++;else missed.push(q);progress=progressStep(progress,q,r.correct);save();setProgress();
 setStatus(r.correct?(r.reduce?'Верно! Сократите дробь до '+q.displayAnswer+'.':'Верно!'):'Пока неверно. Посмотрите решение.');
 const list=el('ol');q.steps.forEach(s=>list.append(el('li',s)));$('steps').replaceChildren(list);
 $('check').hidden=true;$('next').hidden=false;$('next').textContent=(mode==='clean'&&!r.correct||mode==='ten'&&total>=10||mode==='weak'&&!session.length)?'Итог':'Следующий пример';
 if(mode==='clean'&&!r.correct||mode==='ten'&&total>=10||mode==='weak'&&!session.length)$('next').dataset.finish='1';else $('next').dataset.finish='0';
 countText();entry();setKeyVis();$('next').focus();
}
$('next').addEventListener('click',()=>{if(done||!answered)return;if($('next').dataset.finish==='1'){finish(mode==='clean'?'Раунд закончен после первой ошибки.':'Раунд закончен.');return;}q=nextGenerated();if(!q){finish();return;}draw();});
$('start').addEventListener('click',()=>start());
$('check').addEventListener('click',submit);
$('mistakes').addEventListener('click',()=>{if(!missed.length)return;schitaem('tranmat');stopTimer();mode='weak';session=missed.slice(1);q=missed[0];missed=[];right=0;total=0;done=false;$('timer').hidden=true;$('mistakes').hidden=true;draw();});
$('clear').addEventListener('click',()=>key('clear'));
$('switch').addEventListener('click',()=>key('switch'));
for(const k of '0123456789')$('key-'+k).addEventListener('click',()=>key(k));
$('comma').addEventListener('click',()=>key(','));
$('minus').addEventListener('click',()=>key('−'));
$('back').addEventListener('click',()=>key('back'));
for(const [id,k] of [['lt','<'],['eq','='],['gt','>']])$(id).addEventListener('click',()=>key(k));
$('klass').addEventListener('change',()=>{options('klass','topic');if($('mode').value==='time')$('mode').value='ten';start();});
$('topic').addEventListener('change',()=>{if($('mode').value==='time')$('mode').value='ten';start();});
$('mode').addEventListener('change',()=>{if($('mode').value==='time'){stopTimer();done=true;$('keypad').hidden=true;$('entry').hidden=true;$('check').hidden=true;$('next').hidden=true;$('timer').hidden=true;$('progress').textContent='Режим: две минуты';$('prompt').textContent='Нажмите «Начать», когда будете готовы.';$('steps').replaceChildren();setStatus('');$('mistakes').hidden=true;}else start();});
$('print-class').addEventListener('change',()=>options('print-class','print-topic'));
root.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.target.tagName==='SELECT'||e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA')return;
 if(e.key==='Enter'&&e.target.tagName!=='BUTTON'){if(!done){e.preventDefault();submit();}return;}
 let k=e.key;if(k==='Backspace')k='back';else if(k==='.'||k===',')k=',';else if(k==='-')k='−';else if(!/^[0-9<>=]$/.test(k))return;
 if(!done){e.preventDefault();key(k);}
});
$('pdf').addEventListener('click',async()=>{
 schitaem('tranmat');$('pdf').disabled=true;$('pdf-status').textContent='Собираем листы…';
 try{const r=pagesFor($('print-topic').value,Number($('print-count').value),Number($('print-variants').value),Date.now());
 const [{listyPdf},{savePdf},regular,bold]=await Promise.all([import('./engine/list-pdf.js'),import('./save-pdf.js'),shrift('Regular'),shrift('Bold')]);
 const bytes=await listyPdf(r.pages,[new Uint8Array(regular),new Uint8Array(bold)],'Тренажёр по математике');await savePdf(bytes,'trenazher-matematika.pdf',$('pdf'));
 $('pdf-status').textContent='PDF готов: '+r.pages.length+(r.pages.length<5?' листа':' листов')+' (задания и ответы). '+(r.repeated?'В этой теме мало разных примеров, поэтому часть повторяется.':'Примеры не повторяются.');
 }catch(e){$('pdf-status').textContent='Не удалось собрать PDF. '+(e.message||'Повторите попытку.');}finally{$('pdf').disabled=false;}
});
options('klass','topic');options('print-class','print-topic');start(true);gotovo('tranmat');
