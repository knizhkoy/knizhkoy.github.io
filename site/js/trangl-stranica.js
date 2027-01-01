import {THEMES,LEVELS,allowed,title,task,series,daily,session,seeded,isCorrect} from './engine/trangl.js';
import {gotovo,schitaem} from './engine/zadachka.js';
const root=document.getElementById('trangl'),$=id=>document.getElementById('tn-'+id);
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
const KEY='trangl-map-v1';
function saved(){try{const v=JSON.parse(localStorage.getItem(KEY)||'{}');return v&&typeof v==='object'?v:{}}catch{return {}}}
function record(q,ok){const a=saved(),key=q.level+'-'+q.topic,b=a[key];const old=b&&Number.isSafeInteger(b.total)&&Number.isSafeInteger(b.good)&&b.total>=b.good&&b.good>=0?b:{total:0,good:0};a[key]={total:Math.min(999999,old.total+1),good:Math.min(999999,old.good+(ok?1:0))};try{localStorage.setItem(KEY,JSON.stringify(a))}catch{}drawMap()}
function drawMap(){const level=$('level').value,a=saved();$('map-body').replaceChildren();for(const t of allowed(level)){const r=a[level+'-'+t.id],tr=el('tr');tr.append(el('td',t.name),el('td',r&&Number.isSafeInteger(r.total)&&Number.isSafeInteger(r.good)?r.good+' из '+r.total:'Пока нет ответов'));$('map-body').append(tr)}}
let current=null,active=null,answered=false,order=[],shuffled=[],activeLevel='A1',activeTopic='all',isDaily=false,missed=[],size=10;
function syncTopics(){const keep=$('topic').value;const first=el('option','Все темы');first.value='all';$('topic').replaceChildren(first);for(const t of allowed($('level').value)){const o=el('option',t.name);o.value=t.id;$('topic').append(o)}$('topic').value=[...$('topic').options].some(o=>o.value===keep)?keep:'all';drawMap()}
function speak(q){$('topic-label').textContent=title(q.topic);$('prompt').textContent=q.prompt;$('sentence').textContent=q.sentence||''}
function renderOrder(){
 $('word-pool').replaceChildren();$('assembled').replaceChildren();
 for(const i of order){const b=el('button',shuffled[i],'btn trangl-token');b.type='button';b.disabled=answered;b.addEventListener('click',()=>{if(answered)return;order=order.filter(x=>x!==i);renderOrder()});$('assembled').append(b)}
 shuffled.forEach((word,i)=>{if(order.includes(i))return;const b=el('button',word,'btn trangl-token');b.type='button';b.disabled=answered;b.addEventListener('click',()=>{if(answered)return;order.push(i);renderOrder()});$('word-pool').append(b)});
 $('check').disabled=answered||order.length!==shuffled.length;
 $('undo').disabled=answered||!order.length;
}
function draw(){
 active=current.next();answered=false;$('feedback').replaceChildren();$('choices').replaceChildren();$('next').hidden=true;$('write-area').hidden=true;$('order-area').hidden=true;$('check').hidden=true;$('check').disabled=false;$('input').value='';$('sentence').hidden=false;$('mistakes').hidden=true;
 if(!active){const r=current.summary();$('progress').textContent='Серия завершена';$('topic-label').textContent='';$('prompt').textContent='Верно с первого раза: '+r.correct+' из '+r.total+'.'+(r.stopped?' Решено новых: '+r.main+' из '+r.total+'.':'');$('sentence').hidden=true;$('feedback').textContent=r.stopped?'Серия завершена досрочно. Можно начать новую.':r.correct===r.total?'Все задания решены с первого раза.':'Ошибки уже повторены. Начните новую серию, чтобы закрепить правила.';$('again').hidden=false;$('stop').hidden=true;$('mistakes').hidden=!missed.length;$('mistakes').textContent='Ещё раз ошибки ('+missed.length+')';return}
 $('again').hidden=true;$('stop').hidden=false;
 const q=active.q;speak(q);
 const s=current.summary();$('progress').textContent=(active.type==='main'?'Задание '+active.number+' из '+size:active.type==='retry'?(active.number?'Повтор задания '+active.number:'Повтор дополнительного задания'):'Дополнительная тренировка')+(s.step?' · верно '+s.correct+' из '+s.main:'');
 if(q.kind==='choice'){
  q.options.forEach((s,i)=>{const b=el('button',s,'btn trangl-choice');b.type='button';b.id='tn-choice-'+i;b.addEventListener('click',()=>check(s));$('choices').append(b)});
 }else if(q.kind==='order'){
  $('sentence').hidden=true;$('order-area').hidden=false;order=[];shuffled=[...q.tokens];$('check').hidden=false;renderOrder()
 }else{$('write-area').hidden=false;$('check').hidden=false;}
}
function check(value){
 if(!active||answered)return;
 const q=active.q;
 if(typeof value==='string'&&!value.trim()){$('feedback').textContent='Введите ответ.';return}
 schitaem('trangl');const r=current.check(value);if(!r)return;answered=true;
 $('feedback').replaceChildren(el('p',r.right?'Верно!':'Пока неверно.','trangl-'+(r.right?'ok':'bad')),el('p',q.solution,'trangl-solution'),...q.rule.replace(/\.\s+([А-ЯЁ])/g,'.|$1').split('|').map(s=>el('p',s)));
 if(!r.right)$('feedback').append(el('p','Такое же задание появится после трёх других.'));
 if(active.type==='main'){record(q,r.right);if(!r.right)missed.push(q)}
 [...$('choices').querySelectorAll('button')].forEach(b=>{b.disabled=true;if(isCorrect(q,b.textContent))b.classList.add('trangl-right');else if(b.textContent===value)b.classList.add('trangl-wrong')});
 $('input').disabled=true;$('check').disabled=true;if(q.kind==='order')renderOrder();$('next').hidden=false;$('next').focus();
}
function run(q,label){missed=[];size=q.length;current=session(q,()=>task(activeTopic,activeLevel));$('series-label').textContent=label;$('input').disabled=false;draw()}
function start(d=false,initial=false){
 if(!initial)schitaem('trangl');activeLevel=$('level').value;activeTopic=d?'all':$('topic').value;isDaily=d;let q;
 try{q=d?daily(activeLevel):series(activeTopic,activeLevel,initial?seeded(1):Math.random);}
 catch(e){$('progress').textContent='Не удалось создать серию';$('prompt').textContent='Выберите тему и попробуйте снова.';return}
 run(q,d?'Серия дня · '+activeLevel:'Тренировка · '+activeLevel)
}
// Экранная клавиатура: буквы, апостроф, пробел. Клавиатуру устройства можно включить кнопкой.
function type(k){if(!active||answered)return;const n=$('input');n.value=k==='back'?n.value.slice(0,-1):(n.value+k).slice(0,180)}
for(const row of ['qwertyuiop','asdfghjkl',"zxcvbnm'"]){const line=el('div',undefined,'trangl-keyrow');for(const k of row){const b=el('button',k,'btn trangl-key');b.type='button';b.addEventListener('click',()=>type(k));line.append(b)}$('keys').append(line)}
{const line=el('div',undefined,'trangl-keyrow');for(const [t,k] of [['пробел',' '],['?','?'],['стереть','back']]){const b=el('button',t,'btn trangl-key trangl-wide');b.type='button';b.addEventListener('click',()=>type(k));line.append(b)}$('keys').append(line)}
$('system').addEventListener('click',()=>{const own=$('system').getAttribute('aria-pressed')!=='true';$('system').setAttribute('aria-pressed',String(own));$('system').textContent=own?'Экранная клавиатура':'Клавиатура устройства';$('keys').hidden=own;$('input').setAttribute('inputmode',own?'text':'none');if(own)$('input').focus()});
$('start').addEventListener('click',()=>start());
$('daily').addEventListener('click',()=>start(true));
$('again').addEventListener('click',()=>start(isDaily));
$('mistakes').addEventListener('click',()=>{if(!missed.length)return;schitaem('trangl');run(missed,'Повтор ошибок · '+activeLevel)});
$('stop').addEventListener('click',()=>{if(current){current.stop();draw()}});
$('level').addEventListener('change',()=>{schitaem('trangl');syncTopics()});
$('topic').addEventListener('change',()=>schitaem('trangl'));
$('check').addEventListener('click',()=>{if(active?.q.kind==='order')check(order.map(i=>shuffled[i]).join(' '));else check($('input').value)});
$('input').addEventListener('keydown',e=>{if(e.key==='Enter'&&!answered){e.preventDefault();check($('input').value)}});
$('undo').addEventListener('click',()=>{if(!answered){order.pop();renderOrder()}});
$('next').addEventListener('click',()=>{if(answered){$('input').disabled=false;draw()}});
syncTopics();
// Начальная серия начинается с понятного упражнения A1.
start(false,true);gotovo('trangl');
