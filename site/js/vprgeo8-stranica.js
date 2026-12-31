// Страница «ВПР по географии 8 класс»: три помощника внутри #vprgeo8.
import { META, TASKS, TYPE_ORDER, VARIANTS } from './engine/vprgeo8-dannye.js';
import {
  ballySlovo, esc, gotovyyVariant, itogVariantBally, ocenkaPoBallam,
  podgotovkaPoTemam, proveritOtvet, sklonenie,
  sobratVariant, svgZadaniya, zadaniyaPoTipu,
} from './engine/vprgeo8.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('vprgeo8');
if (root) {
  const initial=t=>['pair','ordered2'].includes(t.mode)?['','']:t.mode==='climTable'?['','','','']:'';
  const state=t=>({t,val:initial(t),checked:false,revealed:false,score:0,zoom:false});
  let variantTasks=gotovyyVariant(0),states=variantTasks.map(state);
  let timerOn=false,timerSec=45*60,timerId=null,activeTab='variant';
  let trainType='1',trainIdx=0,trainOk=0,trainTotal=0,trainState=state(zadaniyaPoTipu('1')[0]),trainCounted=false;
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
      const out = q('#vg8-timer-val');
      if (out) out.textContent = timerSec ? fmtTime(timerSec) : 'время вышло';
    }, 1000);
  }

  function renderTabs() {
    const tabs = ['variant', 'train', 'plan'];
    tabs.forEach((id) => {
      q(`#vg8-tab-${id}`).classList.toggle('primary', activeTab === id);
      q(`#vg8-pane-${id}`).hidden = activeTab !== id;
    });
  }

  const get=(train,i)=>train?trainState:states[i];
  function collectMistakes(){return states.filter(s=>s.checked&&s.score<s.t.points).map(s=>s.t.type);}
  function updateSummary(){const sum=itogVariantBally(variantTasks,states.map(s=>s.score)),done=states.filter(s=>s.checked).length,complete=done===16,m=collectMistakes();q('#vg8-summary').innerHTML=`<div class="sk-itogo">Набрано баллов: <b>${sum} из 19</b> ${complete?`<span>Отметка: <b>«${ocenkaPoBallam(sum)}»</b></span>`:''}</div><p>Проверено заданий: ${done} из 16. ${complete?(m.length?'Повторите номера: '+m.join(', ')+'.':'Все задания верны.'):'Отметка появится после проверки всех заданий и самооценки.'}</p>`;}
  const tableHtml=t=>t.table?`<table class="vgvos-tbl"><thead><tr>${t.table[0].map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${t.table.slice(1).map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`:'';
  function card(st,i,train=false){
   const t=st.t,data=`data-idx="${i}" data-train="${train?1:0}"`,pre=`vg8-${train?'tr':'in'}-${i}`,lock=st.checked||st.revealed?' disabled':'';
   const field=(key,val,label)=>`<label class="vgvos-lbl" for="${pre}-${key}">${label}<input id="${pre}-${key}" class="vgvos-in" ${data} data-key="${key}" type="text" value="${esc(val)}" autocomplete="off"${lock}></label>`;
   let inputs='',table=tableHtml(t);
   if(t.mode==='pair')inputs=`<div class="vgvos-pair">${field(0,st.val[0],'А. Город')}${field(1,st.val[1],'Б. Минуты')}</div>`;
   else if(t.mode==='ordered2')inputs=`<div class="vgvos-pair">${field(0,st.val[0],'А. Номер')}${field(1,st.val[1],'Б. Номер')}</div>`;
   else if(t.mode==='climTable'){table='';inputs=`<div class="vgvos-pair">${field(0,st.val[0],'Климатограмма (А/Б)')}${field(1,st.val[1],'Январь, °C')}${field(2,st.val[2],'Июль, °C')}${field(3,st.val[3],'Осадки за год, мм')}</div>`;}
   else if(t.auto)inputs=field('text',st.val,'Ваш ответ');
   else inputs=`<label class="vgvos-lbl">Ваш ответ<textarea class="vgvos-area" ${data} data-key="text" rows="3"${lock}>${esc(st.val)}</textarea></label>`;
   const picture=t.svgType?(!train&&['9','11'].includes(t.type)?`<p><a href="#vg8-card-${i-1}">Рисунок к предыдущему заданию</a></p>`:`<div class="vgvos-map"><button type="button" class="btn vgvos-zoom" ${data}>${st.zoom?'Уменьшить':'Увеличить рисунок'}</button><div class="vgvos-scroll ${st.zoom?'vgvos-large':''}">${svgZadaniya(t)}</div></div>`):'';
   const opts=t.options?`<ol class="vgvos-opts">${t.options.map(v=>`<li>${esc(v)}</li>`).join('')}</ol>`:'';
   const details=st.checked||st.revealed?`<div class="vgvos-res ${t.auto?(st.score===t.points?'vgvos-ok':'vgvos-err'):'vgvos-sample'}"><p><b>${t.auto?(st.score===t.points?'Верно!':st.score?'Частично верно.':'Пока неверно.'):'Образец ответа:'}</b> ${esc(t.displayAnswer)}</p><ol>${t.steps.map(v=>`<li>${esc(v)}</li>`).join('')}</ol>${t.auto?`<p>Баллы: ${st.score} из ${t.points}</p>`:`<p>${esc(t.criteria)}</p><label class="vgvos-lbl">Поставьте себе баллы<select class="vgvos-self" ${data}><option value=""${!st.checked?' selected':''}>Выберите баллы</option>${Array.from({length:t.points+1},(_,n)=>`<option value="${n}"${st.checked&&st.score===n?' selected':''}>${ballySlovo(n)}</option>`).join('')}</select></label>`}</div>`:'';
   return `<article class="vgvos-card" id="vg8-card-${train?'tr-':''}${i}"><div class="vgvos-head"><h3>Задание ${t.type} <span class="vgvos-badge">${ballySlovo(t.points)}</span></h3><span>Часть ${+t.type<=9?1:2}</span></div><p class="vgvos-prompt">${esc(t.prompt)}</p>${picture}${table}${opts}<details class="vgvos-hint"><summary>Подсказка</summary><p>${esc(t.hint)}</p></details>${inputs}${!st.checked&&!st.revealed?`<button type="button" class="btn primary vgvos-chk" ${data}>${t.auto?'Проверить':'Сверить с образцом'}</button>`:''}${details}</article>`;
  }
  function renderVariant(){q('#vg8-tasks').innerHTML=states.map((s,i)=>card(s,i)).join('');updateSummary();}
  function resetVariant(list){variantTasks=list;states=list.map(state);timerSec=45*60;q('#vg8-timer-val').textContent=fmtTime(timerSec);if(timerOn)startTimer();renderVariant();renderPlan();}
  function renderTrain(reset=false){if(reset){trainState=state(zadaniyaPoTipu(trainType)[trainIdx%8]);trainCounted=false;}if(trainState.checked&&!trainCounted){trainCounted=true;trainTotal++;if(trainState.score===trainState.t.points)trainOk++;}q('#vg8-train-box').innerHTML=`<p class="sk-schet">${trainTotal?`Решено полностью: ${trainOk} из ${trainTotal}`:'Выберите номер и решите задачу'}</p>${card(trainState,0,true)}<button type="button" class="btn" id="vg8-train-next">Следующая</button>`;q('#vg8-train-next').onclick=()=>{schitaem('vprgeo8');trainIdx=(trainIdx+1)%8;renderTrain(true);};}
  function refresh(train){if(train)renderTrain();else{renderVariant();renderPlan();}}
  function reveal(s){if(s.checked||s.revealed)return;if(s.t.auto){s.score=proveritOtvet(s.t,s.val).bally;s.checked=true;}else s.revealed=true;}
  function event(e,kind){
   if(kind==='input'||kind==='change'){const a=e.target;if(a.dataset?.idx===undefined)return;const train=a.dataset.train==='1',s=get(train,+a.dataset.idx);
    if(a.matches('.vgvos-self')&&kind==='change'){if(train&&trainCounted){trainTotal--;if(s.score===s.t.points)trainOk--;trainCounted=false;}s.checked=a.value!=='';s.score=s.checked?Number(a.value):0;refresh(train);return;}
    if(a.dataset.key!==undefined&&!s.checked&&!s.revealed){if(a.dataset.key==='text')s.val=a.value;else s.val[a.dataset.key]=a.value;schitaem('vprgeo8');}return;
   }
   const a=e.target.closest('.vgvos-chk,.vgvos-zoom');if(!a)return;const train=a.dataset.train==='1',s=get(train,+a.dataset.idx);
   if(a.matches('.vgvos-zoom')){s.zoom=!s.zoom;refresh(train);return;}schitaem('vprgeo8');reveal(s);refresh(train);
  }
  function renderPlan() {
    const mist = collectMistakes();
    const chosen = Array.from(root.querySelectorAll('.vgvos-topic-chk:checked')).map((el) => el.value);
    const allWeak = [...new Set([...mist, ...chosen])];
    const targetMark = q('#vg8-target').value;
    const dateVal = q('#vg8-date').value;
    const { daysLeft, needPts, potentialPts, topics, plan } = podgotovkaPoTemam(allWeak, targetMark, dateVal);
    const out = q('#vg8-plan-out');
    out.innerHTML = `<p>Цель: отметка «<b>${targetMark}</b>» (от <b>${needPts}</b> из ${META.maxPoints} баллов). ${dateVal?'До даты работы осталось ':'План без даты: '}<b>${daysLeft} ${sklonenie(daysLeft, 'день', 'дня', 'дней')}</b>.</p>
      <p>Приоритетные темы (${ballySlovo(potentialPts)} в сумме): ${topics.map((x) => `<b>№ ${esc(x.type)}</b> (${esc(x.title)}, ${ballySlovo(x.points)})`).join(', ')}.</p>
      <ol class="vgvos-steps">${plan.map((p) => `<li><b>День ${p.day}:</b> № ${esc(p.type)} – ${esc(p.title)}. ${esc(p.note)}</li>`).join('')}</ol>`;
  }

  root.innerHTML = `<div class="vgvos-tabs" role="tablist">
    <button type="button" class="btn primary" id="vg8-tab-variant">Вариант</button>
    <button type="button" class="btn" id="vg8-tab-train">Один номер</button>
    <button type="button" class="btn" id="vg8-tab-plan">Мой план</button>
  </div>

  <section id="vg8-pane-variant">
    <div class="vgvos-controls">
      <label class="vgvos-lbl">Вариант
        <select id="vg8-variant">
          ${VARIANTS.map((_, i) => `<option value="${i}">Вариант ${i + 1}</option>`).join('')}
        </select>
      </label>
      <button type="button" class="btn" id="vg8-new-var">Собрать новый вариант</button>
      <label class="vgvos-gal"><input type="checkbox" id="vg8-timer-on"><span>Таймер части (45 минут) <b id="vg8-timer-val">${fmtTime(timerSec)}</b></span></label>
    </div>
    <button class="btn" type="button" id="vg8-part2">Перейти к части 2</button><div id="vg8-summary" class="sostav-otvet" role="status"></div>
    <div id="vg8-tasks"></div>
    <div class="vgvos-btns">
      <button type="button" class="btn primary" id="vg8-check-all">Проверить весь вариант</button>
      <button type="button" class="btn" id="vg8-reset">Очистить ответы</button>
    </div>
  </section>

  <section id="vg8-pane-train" hidden>
    <div class="vgvos-controls">
      <label class="vgvos-lbl">Номер задания
        <select id="vg8-train-sel">
          ${TYPE_ORDER.map((tp) => `<option value="${tp}">№ ${tp} – ${esc(taskTitle(tp))}</option>`).join('')}
        </select>
      </label>
    </div>
    <div id="vg8-train-box"></div>
  </section>

  <section id="vg8-pane-plan" hidden>
    <div class="vgvos-controls">
      <label class="vgvos-lbl">Нужная отметка
        <select id="vg8-target">
          <option value="3">«3» (от 6 баллов)</option>
          <option value="4" selected>«4» (от 11 баллов)</option>
          <option value="5">«5» (от 17 баллов)</option>
        </select>
      </label>
      <label class="vgvos-lbl">Дата вашей работы
        <input type="date" id="vg8-date" value="">
      </label>
    </div>
    <p class="hint">Отметьте темы, которые нужно повторить, или сначала решите вариант – ошибки добавятся сами.</p>
    <div class="vgvos-topics">
      ${TYPE_ORDER.map((tp) => `<label class="vgvos-gal"><input type="checkbox" class="vgvos-topic-chk" value="${tp}"><span>№ ${tp} – ${esc(taskTitle(tp))}</span></label>`).join('')}
    </div>
    <div id="vg8-plan-out" class="sostav-otvet" role="status"></div>
  </section>`;

  // Вкладки
  q('#vg8-tab-variant').onclick = () => { activeTab = 'variant'; renderTabs(); };
  q('#vg8-tab-train').onclick = () => { activeTab = 'train'; renderTabs(); renderTrain(); };
  q('#vg8-tab-plan').onclick = () => { activeTab = 'plan'; renderTabs(); renderPlan(); };

  // Вариант
  q('#vg8-variant').onchange = (e) => { schitaem('vprgeo8'); resetVariant(gotovyyVariant(e.target.value)); };
  q('#vg8-new-var').onclick = () => { schitaem('vprgeo8'); resetVariant(sobratVariant()); };
  q('#vg8-reset').onclick = () => { resetVariant(variantTasks); };
  q('#vg8-timer-on').onchange = (e) => {
    timerOn = e.target.checked;
    if (timerOn) startTimer();
    else clearInterval(timerId);
  };

  for(const id of ['#vg8-tasks','#vg8-train-box'])for(const kind of ['input','change','click'])q(id).addEventListener(kind,e=>event(e,kind));
  q('#vg8-check-all').onclick=()=>{schitaem('vprgeo8');states.forEach(reveal);renderVariant();renderPlan();q('#vg8-summary').scrollIntoView({block:'center'});};
  q('#vg8-train-sel').onchange=e=>{trainType=e.target.value;trainIdx=0;trainOk=0;trainTotal=0;renderTrain(true);};
  q('#vg8-part2').onclick=()=>{timerSec=45*60;q('#vg8-timer-val').textContent=fmtTime(timerSec);if(timerOn)startTimer();q('#vg8-card-9').scrollIntoView({block:'start'});};
  q('#vg8-target').onchange = () => { schitaem('vprgeo8'); renderPlan(); };
  q('#vg8-date').onchange = () => { schitaem('vprgeo8'); renderPlan(); };
  q('#vg8-pane-plan').addEventListener('change', (e) => {
    if (e.target.matches('.vgvos-topic-chk')) { schitaem('vprgeo8'); renderPlan(); }
  });

  renderVariant();
  renderPlan();
  renderTabs();
  gotovo('vprgeo8');
}
