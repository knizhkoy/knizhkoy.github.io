// Страница «ВПР по биологии 5 класс»: три помощника внутри #vprbio5.
import { META, TASKS, TYPE_ORDER, VARIANTS } from './engine/vprbio5-dannye.js';
import {
  ballySlovo, esc, gotovyyVariant, itogVariantBally, ocenkaPoBallam,
  podgotovkaPoTemam, proveritOtvet, sklonenie,
  sobratVariant, svgZadaniya, zadaniyaPoTipu,
} from './engine/vprbio5.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('vprbio5');
if (root) {
  let variantTasks = gotovyyVariant(0);
  let answers = variantTasks.map(t => t.parts.map(() => ''));
  let checked = variantTasks.map(t => t.parts.map(() => false));
  let scores = variantTasks.map(t => t.parts.map(() => 0));
  let timerOn = false;
  let timerSec = 45 * 60;
  let timerId = null;
  let activeTab = 'variant';

  // Тренажёр по одному номеру
  let trainType = '1';
  let trainIdx = 0;
  let trainOk = 0;
  let trainTotal = 0;
  let trainCounted = false;

  const q = (s) => root.querySelector(s);
  const taskTitle = (tp) => TASKS.find((t) => t.type === tp)?.title ?? `Задание ${tp}`;

  const fmtTime = (s) => {
    const m = Math.floor(Math.max(0, s) / 60);
    const sec = Math.max(0, s) % 60;
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  function startTimer() {
    clearInterval(timerId);
    if (!timerOn) return;
    timerId = setInterval(() => {
      if (timerSec > 0) timerSec -= 1;
      else clearInterval(timerId);
      const out = q('#vb5-timer-val');
      if (out) out.textContent = timerSec ? fmtTime(timerSec) : 'время вышло';
    }, 1000);
  }

  function renderTabs() {
    ['variant', 'train', 'plan'].forEach((id) => {
      q(`#vb5-tab-${id}`).classList.toggle('primary', activeTab === id);
      q(`#vb5-pane-${id}`).hidden = activeTab !== id;
    });
  }

  const total = a => a.reduce((x,y)=>x+y,0);
  const done = i => checked[i].every(Boolean);
  const optionsHtml = p => p.options ? `<ol class="vbpya-opts">${p.options.map(o=>`<li>${esc(o)}</li>`).join('')}</ol>` : '';
  const tableHtml = p => p.table ? `<table class="vbpya-tbl"><thead><tr>${p.table[0].map(x=>`<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${p.table.slice(1).map(r=>`<tr>${r.map(x=>`<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>` : '';
  function collectMistakes(){return variantTasks.filter((t,i)=>done(i)&&total(scores[i])<t.points).map(t=>t.type);}
  function partHtml(p,idx,j,value,sc,complete,revealed,train=false){
    const id=`vb5-${train?'tr':'in'}-${idx}-${j}`;
    const data=`data-idx="${idx}" data-part="${j}"`;
    const locked=complete||revealed?' disabled':'';
    const field=p.auto?`<input id="${id}" class="vbpya-in" ${data} type="text" autocomplete="off" spellcheck="false" value="${esc(value)}"${locked}>`:`<textarea id="${id}" class="vbpya-area" ${data} rows="3"${locked}>${esc(value)}</textarea>`;
    let result='';
    if(complete||revealed){
      result=`<div class="vbpya-res ${p.auto?(sc===p.points?'vbpya-ok':'vbpya-err'):'vbpya-sample'}"><p><b>${p.auto?'Ответ':'Образец ответа'}:</b> ${esc(p.displayAnswer)}</p><ol class="vbpya-steps">${p.steps.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>${p.auto?`<p>Баллы: ${sc} из ${p.points}.</p>`:`<p>${esc(p.criteria)}</p><label class="vbpya-lbl">Оцените ответ<select class="vbpya-self" ${data}><option value=""${!complete?' selected':''}>Выберите баллы</option>${Array.from({length:p.points+1},(_,n)=>`<option value="${n}"${complete&&sc===n?' selected':''}>${ballySlovo(n)}</option>`).join('')}</select></label>`}</div>`;
    }
    return `<div class="vbpya-sub"><p><b>${p.label}. ${ballySlovo(p.points)}</b> ${esc(p.prompt)}</p>${tableHtml(p)}${optionsHtml(p)}<details class="vbpya-hint"><summary>Подсказка</summary><p>${esc(p.hint)}</p></details><label class="vbpya-lbl" for="${id}">Ваш ответ${field}</label>${!complete&&!revealed?`<button type="button" class="btn primary vbpya-chk" ${data}>${p.auto?'Проверить':'Сверить с образцом'}</button>`:''}${result}</div>`;
  }
  let revealed=variantTasks.map(t=>t.parts.map(()=>false));
  function taskHtml(t,idx,values,sc,check,rev,train=false){
    return `<article class="vbpya-card" id="vb5-card-${train?'tr-':''}${idx}"><div class="vbpya-head"><h3>Задание ${t.type} <span class="vbpya-badge">${ballySlovo(t.points)}</span></h3><span class="vbpya-part">Часть ${Number(t.type)<=8?1:2}</span></div><p class="vbpya-prompt">${esc(t.prompt)}</p>${svgZadaniya(t)}${t.parts.map((p,j)=>partHtml(p,idx,j,values[j],sc[j],check[j],rev[j],train)).join('')}</article>`;
  }
  function renderVariant(){q('#vb5-tasks').innerHTML=variantTasks.map((t,i)=>taskHtml(t,i,answers[i],scores[i],checked[i],revealed[i])).join('');updateSummary();}
  function updateSummary(){
    const sum=itogVariantBally(variantTasks,scores.map(total)),doneCount=checked.filter(a=>a.every(Boolean)).length,allDone=doneCount===variantTasks.length;
    const mist=collectMistakes();
    q('#vb5-summary').innerHTML=`<div class="sk-itogo"><span>Набрано баллов:</span> <b>${sum} из ${META.maxPoints}</b> ${allDone?`<span>Отметка: <b>«${ocenkaPoBallam(sum)}»</b></span>`:''}</div><p>Проверено заданий: ${doneCount} из 18. ${allDone?(mist.length?'Повторите номера: '+mist.join(', ')+'.':'Все задания верны.'):'Отметка появится после проверки всех заданий и самооценки.'}</p>`;
  }
  function resetVariant(list) {
    variantTasks = list;
    answers = variantTasks.map(t => t.parts.map(() => ''));
    checked = variantTasks.map(t => t.parts.map(() => false));
    scores = variantTasks.map(t => t.parts.map(() => 0));
    revealed=variantTasks.map(t=>t.parts.map(()=>false));
    timerSec = 45 * 60;
    const out = q('#vb5-timer-val');
    if (out) out.textContent = fmtTime(timerSec);
    renderVariant();
    renderPlan();
  }

  let trValues=[],trScores=[],trChecked=[],trRevealed=[];
  function renderTrain(reset=true){
    const pool=zadaniyaPoTipu(trainType),t=pool[trainIdx%pool.length];
    if(reset){trValues=t.parts.map(()=> '');trScores=t.parts.map(()=>0);trChecked=t.parts.map(()=>false);trRevealed=t.parts.map(()=>false);trainCounted=false;}
    if(trChecked.every(Boolean)&&!trainCounted){trainTotal++;if(total(trScores)===t.points)trainOk++;trainCounted=true;}
    q('#vb5-train-box').innerHTML=`<p class="sk-schet">${trainTotal?`Решено полностью: ${trainOk} из ${trainTotal}`:'Выберите номер и решите задание'}</p>${taskHtml(t,0,trValues,trScores,trChecked,trRevealed,true)}<button class="btn" type="button" id="vb5-train-next">Следующая</button>`;
    q('#vb5-train-next').onclick=()=>{schitaem('vprbio5');trainIdx=(trainIdx+1)%pool.length;renderTrain();};
  }
  function partAction(e,train,kind){
    const target=kind==='click'?e.target.closest('.vbpya-chk'):e.target;
    if(!target||target.dataset.part===undefined)return;
    const i=Number(target.dataset.idx),j=Number(target.dataset.part);
    const task=train?zadaniyaPoTipu(trainType)[trainIdx%zadaniyaPoTipu(trainType).length]:variantTasks[i],p=task.parts[j];
    const vals=train?trValues:answers[i],sc=train?trScores:scores[i],ch=train?trChecked:checked[i],rv=train?trRevealed:revealed[i];
    if(kind==='input'&&target.matches('.vbpya-in,.vbpya-area')){vals[j]=target.value;schitaem('vprbio5');return;}
    if(kind==='change'&&target.matches('.vbpya-self')){if(train&&trainCounted){trainTotal--;if(total(trScores)===task.points)trainOk--;trainCounted=false;}ch[j]=target.value!=='';sc[j]=ch[j]?Number(target.value):0;}
    else if(kind==='click'){schitaem('vprbio5');if(p.auto){sc[j]=proveritOtvet(p,vals[j]).bally;ch[j]=true;}else rv[j]=true;}
    else return;
    if(train)renderTrain(false);else{renderVariant();renderPlan();}
    const el=q(`#vb5-card-${train?'tr-':''}${i}`);if(el)el.scrollIntoView({block:'nearest'});
  }
  function renderPlan() {
    const mist = collectMistakes();
    const chosen = Array.from(root.querySelectorAll('.vbpya-topic-chk:checked')).map((el) => el.value);
    const allWeak = [...new Set([...mist, ...chosen])];
    const dateVal = q('#vb5-date').value;
    const { daysLeft, topics, plan } = podgotovkaPoTemam(allWeak, dateVal);
    const out = q('#vb5-plan-out');
    out.innerHTML = `<p>${dateVal?'План до выбранной даты: ' : 'План без даты: '}<b>${daysLeft} ${sklonenie(daysLeft, 'день', 'дня', 'дней')}</b>. ${allWeak.length ? 'Отобраны темы по вашим ошибкам и отметкам.' : 'Отметьте трудные темы или решите вариант – пока показан базовый набор.'}</p>
      <p>Темы для повторения: ${topics.map((x) => `<b>№ ${esc(x.type)}</b> (${esc(x.title)})`).join(', ')}.</p>
      <ol class="vbpya-steps">${plan.map((p) => `<li><b>День ${p.day}:</b> № ${esc(p.type)} – ${esc(p.title)}. ${esc(p.note)}</li>`).join('')}</ol>`;
  }

  root.innerHTML = `<div class="vbpya-tabs" role="tablist">
    <button type="button" class="btn primary" id="vb5-tab-variant">Вариант</button>
    <button type="button" class="btn" id="vb5-tab-train">Один номер</button>
    <button type="button" class="btn" id="vb5-tab-plan">Мой план</button>
  </div>

  <section id="vb5-pane-variant">
    <div class="vbpya-controls">
      <label class="vbpya-lbl">Вариант
        <select id="vb5-variant">
          ${VARIANTS.map((_, i) => `<option value="${i}">Вариант ${i + 1}</option>`).join('')}
        </select>
      </label>
      <button type="button" class="btn" id="vb5-new-var">Собрать новый</button>
      <label class="vbpya-gal"><input type="checkbox" id="vb5-timer-on"><span>Таймер части (45 минут) <b id="vb5-timer-val">${fmtTime(timerSec)}</b></span></label>
    </div>
    <button type="button" class="btn" id="vb5-part2">Перейти к части 2</button><div id="vb5-summary" class="sostav-otvet" role="status"></div>
    <div id="vb5-tasks"></div>
    <div class="vbpya-btns">
      <button type="button" class="btn primary" id="vb5-check-all">Проверить весь вариант</button>
      <button type="button" class="btn" id="vb5-reset">Очистить ответы</button>
    </div>
  </section>

  <section id="vb5-pane-train" hidden>
    <div class="vbpya-controls">
      <label class="vbpya-lbl">Номер задания
        <select id="vb5-train-sel">
          ${TYPE_ORDER.map((tp) => `<option value="${tp}">№ ${tp} – ${esc(taskTitle(tp))}</option>`).join('')}
        </select>
      </label>
    </div>
    <div id="vb5-train-box"></div>
  </section>

  <section id="vb5-pane-plan" hidden>
    <div class="vbpya-controls">
      <label class="vbpya-lbl">Дата вашей работы (по расписанию школы)
        <input type="date" id="vb5-date" value="">
      </label>
    </div>
    <p class="hint">Отметьте темы, которые вызывают трудности, или сначала решите вариант – ошибки добавятся сами.</p>
    <div class="vbpya-topics">
      ${TYPE_ORDER.map((tp) => `<label class="vbpya-gal"><input type="checkbox" class="vbpya-topic-chk" value="${tp}"><span>№ ${tp} – ${esc(taskTitle(tp))}</span></label>`).join('')}
    </div>
    <div id="vb5-plan-out" class="sostav-otvet" role="status"></div>
  </section>`;

  q('#vb5-tab-variant').onclick = () => { activeTab = 'variant'; renderTabs(); };
  q('#vb5-tab-train').onclick = () => { activeTab = 'train'; renderTabs(); renderTrain(!trValues.length); };
  q('#vb5-tab-plan').onclick = () => { activeTab = 'plan'; renderTabs(); renderPlan(); };

  q('#vb5-variant').onchange = (e) => { schitaem('vprbio5'); resetVariant(gotovyyVariant(e.target.value)); };
  q('#vb5-new-var').onclick = () => { schitaem('vprbio5'); resetVariant(sobratVariant()); };
  q('#vb5-part2').onclick=()=>{timerSec=45*60;q('#vb5-timer-val').textContent=fmtTime(timerSec);if(timerOn)startTimer();q('#vb5-card-8').scrollIntoView({block:'start'});};
  q('#vb5-reset').onclick = () => { resetVariant(variantTasks); };
  q('#vb5-timer-on').onchange = (e) => {
    timerOn = e.target.checked;
    if (timerOn) startTimer();
    else clearInterval(timerId);
  };

  for(const k of ['input','change','click']){
    q('#vb5-tasks').addEventListener(k,e=>partAction(e,false,k));
    q('#vb5-train-box').addEventListener(k,e=>partAction(e,true,k));
  }
  q('#vb5-check-all').onclick=()=>{
    schitaem('vprbio5');
    variantTasks.forEach((t,i)=>t.parts.forEach((p,j)=>{
      if(p.auto&&!checked[i][j]){scores[i][j]=proveritOtvet(p,answers[i][j]).bally;checked[i][j]=true;}
      else if(!p.auto)revealed[i][j]=true;
    }));
    renderVariant();renderPlan();q('#vb5-summary').scrollIntoView({block:'center'});
  };
  q('#vb5-train-sel').onchange = (e) => {
    schitaem('vprbio5');
    trainType = e.target.value;
    trainIdx = 0; trainOk=0; trainTotal=0;
    renderTrain();
  };

  q('#vb5-date').onchange = () => { schitaem('vprbio5'); renderPlan(); };
  q('#vb5-pane-plan').addEventListener('change', (e) => {
    if (e.target.matches('.vbpya-topic-chk')) { schitaem('vprbio5'); renderPlan(); }
  });

  renderVariant();
  renderPlan();
  renderTabs();
  gotovo('vprbio5');
}
