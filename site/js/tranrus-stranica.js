import {TOPICS,allowed,pool,options,label,check,gapText,makeSeries,session,progressStep,dueItems,dateKey} from './engine/tranrus.js';
import {pages} from './engine/tranrus-print.js';
import {gotovo,schitaem} from './engine/zadachka.js';
import {shrift} from './engine/holst.js';
const $=id=>document.getElementById('tu-'+id);
const el=(tag,t,cls)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;if(cls)n.className=cls;return n;};
const KEY='tranrus-progress-v1';
function readProgress(){try{const a=JSON.parse(localStorage.getItem(KEY)||'{}'),out={};for(const t of TOPICS){const p=a?.[t.id];if(!p||!Number.isSafeInteger(p.done)||!Number.isSafeInteger(p.right)||p.done<0||p.right<0||p.right>p.done)continue;const weak={};for(const [id,v] of Object.entries(p.weak||{}))if(id.startsWith(t.id+'-')&&/^\d{4}-\d{2}-\d{2}$/.test(v?.due)&&/^\d{4}-\d{2}-\d{2}$/.test(v?.last))weak[id]=v;out[t.id]={done:p.done,right:p.right,weak};}return out;}catch{return {};}}
let progress=readProgress(),state=null,current=null,selected=new Set(),busy=0,answered=false,activePool=[],missed=[];
function save(){try{localStorage.setItem(KEY,JSON.stringify(progress));}catch{}}
function updateProgress(){
 let ids=allowed(Number($('klass').value)).map(t=>t.id),done=0,right=0;
 for(const id of ids){done+=progress[id]?.done||0;right+=progress[id]?.right||0;}
 const due=dueItems(activePool,progress).length;$('saved').textContent='По изученным темам верно '+right+' из '+done+'. На сегодня к повтору: '+due+'.';
 $('map').replaceChildren();const list=el('ul');
 for(const t of TOPICS.filter(t=>ids.includes(t.id))){const p=progress[t.id]||{done:0,right:0,weak:{}};list.append(el('li',t.name+': '+p.right+' из '+p.done+'; к повтору '+Object.keys(p.weak).length+'.'));}
 $('map').append(list);
}
function makeTopics(gradeId,topicId,isPrint=false){
 const select=$(topicId),old=select.value,ts=allowed(Number($(gradeId).value)),a=[['all','Все изученные темы'],...ts.map(t=>[t.id,t.name])];
 if(isPrint)a.push(['custom','Выбрать несколько тем']);
 select.replaceChildren(...a.map(([id,name])=>{const o=el('option',name);o.value=id;return o;}));
 select.value=a.some(([id])=>id===old)?old:'all';
 if(isPrint){
  $('print-custom').replaceChildren();for(const t of ts){const lab=el('label',undefined,'tranrus-checkbox'),inp=el('input');inp.type='checkbox';inp.value=t.id;inp.id='tu-pick-'+t.id;lab.append(inp,el('span',t.name));$('print-custom').append(lab);}
  $('print-custom').hidden=select.value!=='custom';
 }
}
function finish(stopped=false){
 if(!state)return;const r=state.summary();if(stopped)state.stop();current=null;answered=true;
 $('prompt').textContent='Серия завершена';$('progress').textContent='Верно '+r.right+' из '+r.count+' основных заданий.';
 $('question').replaceChildren();$('choices').replaceChildren();$('check').hidden=true;$('next').hidden=true;$('stop').hidden=true;$('explain').replaceChildren();
 $('mistakes').hidden=!missed.length;$('mistakes').textContent='Ещё раз ошибки ('+missed.length+')';
 $('status').textContent=stopped?'Результаты сохранены.':'Все задания серии проверены.';updateProgress();
}
function draw(){
 current=state.next();if(!current){finish();return;}
 const q=current.q,r=state.summary();answered=false;selected=new Set();
 $('progress').textContent=(current.type==='main'?'Задание '+current.number+' из '+r.total:current.type==='retry'?'Повтор ошибки':'Дополнительное задание')+(r.count?' · верно '+r.right+' из '+r.count:'');
 $('prompt').textContent=q.kind==='letters'?'Вставьте пропущенное.':'Поставьте запятые между словами.';$('status').textContent='';$('explain').replaceChildren();$('question').replaceChildren();$('choices').replaceChildren();
 $('next').hidden=true;$('stop').hidden=false;$('check').hidden=q.kind!=='comma';$('check').disabled=false;
 $('question').className=q.kind==='comma'?'tranrus-sentence':'tranrus-word';
 if(q.kind==='letters'){
  const b=el('span',q.before),gap=el('span',gapText(q),'tranrus-gap'),a=el('span',q.after);gap.setAttribute('aria-label','пропуск');$('question').append(b,gap,a);
  for(const [i,v] of options(q,q.id==='glas-1'?2027:Date.now()).entries()){
   const btn=el('button',label(q,v),'btn tranrus-choice'+(label(q,v).length>4?' tranrus-long':''));btn.type='button';btn.id='tu-choice-'+i;btn.dataset.value=v;btn.addEventListener('click',()=>submit(v));$('choices').append(btn);
  }
 }else{
  q.words.forEach((w,i)=>{const group=el('span',undefined,'tranrus-token');group.append(el('span',w));if(i<q.words.length-1){const b=el('button','·','btn tranrus-comma');b.type='button';b.id='tu-gap-'+i;b.setAttribute('aria-label','Поставить запятую после '+w);b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>{if(answered)return;if(selected.has(i))selected.delete(i);else selected.add(i);b.textContent=selected.has(i)?',':'·';b.setAttribute('aria-pressed',String(selected.has(i)));});group.append(b);} $('question').append(group);});
 }
}
function submit(value){
 if(!current||answered)return;schitaem('tranrus');const q=current.q,r=state.answer(value);if(!r)return;
 answered=true;progress=progressStep(progress,q,r.correct,dateKey(),r.type==='main');if(r.type==='main'&&!r.correct)missed.push(q);save();updateProgress();
 $('status').textContent=r.correct?'Верно!':'Неверно. Это задание повторится после трёх других.';
 if(q.kind==='letters'){const gap=$('question').querySelector('.tranrus-gap');gap.textContent=q.answer;gap.removeAttribute('aria-label');}
 $('explain').append(el('p',q.rule),el('p',q.explain));
 if(q.kind==='letters')for(const b of $('choices').querySelectorAll('button')){b.disabled=true;if(b.dataset.value===q.answer)b.classList.add('tranrus-right');else if(b.dataset.value===value)b.classList.add('tranrus-wrong');}
 else{for(let i=0;i<q.words.length-1;i++){const b=$('gap-'+i);b.disabled=true;if(q.answer.includes(i)){b.textContent=',';b.classList.add('tranrus-right');}else if(selected.has(i))b.classList.add('tranrus-wrong');} $('check').hidden=true;}
 $('next').hidden=false;$('next').focus();
}
async function start(initial=false){
 if(!initial)schitaem('tranrus');const token=++busy;current=null;state=null;answered=true;$('question').replaceChildren();$('choices').replaceChildren();$('explain').replaceChildren();$('status').textContent='';$('prompt').textContent='Загружаем задания…';$('progress').textContent='';$('next').hidden=true;$('check').hidden=true;$('stop').hidden=true;$('mistakes').hidden=true;missed=[];
 try{const a=await pool(Number($('klass').value),$('topic').value);if(token!==busy)return;activePool=a;let main=makeSeries(a,progress,dateKey(),initial?2027:Date.now());
 if(initial&&!dueItems(a,progress).length){main=[a[0],...main.filter(q=>q.id!==a[0].id)].slice(0,10);}
 state=session(main,a,Date.now());updateProgress();draw();
 }catch(e){if(token===busy)$('prompt').textContent=e.message||'Не удалось загрузить задания.';}
}
$('start').addEventListener('click',()=>start());
$('mistakes').addEventListener('click',()=>{if(!missed.length)return;schitaem('tranrus');const a=missed;missed=[];$('mistakes').hidden=true;state=session(a,activePool,Date.now());draw();});
$('klass').addEventListener('change',()=>{makeTopics('klass','topic');start();});
$('topic').addEventListener('change',()=>start());
$('check').addEventListener('click',()=>submit([...selected]));
$('next').addEventListener('click',()=>{if(answered&&state)draw();});
$('stop').addEventListener('click',()=>finish(true));
$('print-class').addEventListener('change',()=>makeTopics('print-class','print-topic',true));
$('print-topic').addEventListener('change',()=>$('print-custom').hidden=$('print-topic').value!=='custom');
$('pdf').addEventListener('click',async()=>{
 schitaem('tranrus');$('pdf').disabled=true;$('pdf-status').textContent='Собираем лист…';
 try{const k=Number($('print-class').value),id=$('print-topic').value;let ts=id,name=k+' класс · ';
 if(id==='custom'){ts=[...$('print-custom').querySelectorAll('input')].filter(x=>x.checked).map(x=>x.value);if(!ts.length)throw Error('Отметьте хотя бы одну тему.');name+='выбранные темы';}
 else name+=id==='all'?'изученные темы':TOPICS.find(t=>t.id===id).name;
 const a=await pool(k,ts),p=pages(a,name,Date.now());
 const [{listyPdf},{savePdf},regular,bold]=await Promise.all([import('./engine/list-pdf.js'),import('./save-pdf.js'),shrift('Regular'),shrift('Bold')]);
 const bytes=await listyPdf(p,[new Uint8Array(regular),new Uint8Array(bold)],'Тренажёр по русскому языку');await savePdf(bytes,'trenazher-russkiy-yazyk.pdf',$('pdf'));$('pdf-status').textContent='PDF готов: лист заданий и отдельный лист ответов.';
 }catch(e){$('pdf-status').textContent=e.message||'Не удалось собрать PDF.';}finally{$('pdf').disabled=false;}
});
makeTopics('klass','topic');makeTopics('print-class','print-topic',true);start(true).then(()=>gotovo('tranrus'));
