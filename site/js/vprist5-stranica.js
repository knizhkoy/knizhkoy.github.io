// Страница «ВПР по истории 5 класс»: онлайн-варианты, тренировка одного номера, план подготовки и лента времени внутри #vprist5.
import { META, TASKS, TYPE_ORDER, VARIANTS, TIMELINES } from './engine/vprist5-dannye.js';
import {
  ballySlovo, esc, gotovyyVariant, itogVariantBally, letSlovo, ocenkaPoBallam,
  podgotovkaPoTemam, proveritOtvet, schetaLet, sklonenie, sobratVariant,
  svgTimeline, svgZadaniya, zadaniyaPoTipu, autoPart, timelinePick, unprojectMap,
} from './engine/vprist5.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('vprist5');
if (root) {
  const initial=t=>t.mode==='timeline'?['','']:t.mode==='map'?[null,null]:t.mode==='alternate'?{choice:'',term:'',explain:''}:t.mode==='cause'?{term:'',explain:''}:'';
  const state=t=>({t,val:initial(t),checked:false,revealed:false,score:0,slot:0,zoom:false});
  let variantTasks=gotovyyVariant(0),states=variantTasks.map(state);
  let timerOn=false,timerSec=META.minutes*60,timerId=null,activeTab='variant';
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
      const out = q('#vi5-timer-val');
      if (out) out.textContent = timerSec ? fmtTime(timerSec) : 'время вышло';
    }, 1000);
  }

  function renderTabs() {
    ['variant', 'train', 'plan', 'timeline'].forEach((id) => {
      q(`#vi5-tab-${id}`).classList.toggle('primary', activeTab === id);
      q(`#vi5-pane-${id}`).hidden = activeTab !== id;
    });
  }

  function formatPrompt(t) {
    return t.prompt.split('\n').map((ln) => `<p class="vipya-prompt">${esc(ln)}</p>`).join('');
  }

  const get=(train,i)=>train?trainState:states[i];
  const optsHtml=t=>t.options?`<ol class="vipya-opts"${t.optionLabels?' type="A"':''}>${t.options.map((o,i)=>`<li${t.optionLabels?' class="vipya-letter"':''}>${t.optionLabels?`<b>${t.optionLabels[i]})</b> `:''}${esc(o)}</li>`).join('')}</ol>`:'';
  function collectMistakes(){return states.filter(s=>s.checked&&s.score<s.t.points).map(s=>s.t.type);}
  function updateSummary(){
    const sum=itogVariantBally(variantTasks,states.map(s=>s.score)),done=states.filter(s=>s.checked).length,allDone=done===states.length,m=collectMistakes();
    q('#vi5-summary').innerHTML=`<div class="sk-itogo"><span>Набрано баллов:</span> <b>${sum} из 18</b> ${allDone?`<span>Отметка: <b>«${ocenkaPoBallam(sum)}»</b></span>`:''}</div><p>Проверено заданий: ${done} из 9. ${allDone?(m.length?'Повторите номера: '+m.join(', ')+'.':'Все задания верны.'):'Отметка появится после проверки всех заданий и самооценки.'}</p>`;
  }
  function widget(st,i,train){
    const t=st.t,idx=i,mode=t.mode,pre=`vi5-${train?'tr':'in'}-${idx}`,data=`data-idx="${idx}" data-train="${train?1:0}"`,lock=st.checked||st.revealed?' disabled':'';
    const field=(key,val,label,type='text')=>`<label class="vipya-lbl" for="${pre}-${key}">${label}<input class="vipya-in" type="${type}" id="${pre}-${key}" ${data} data-key="${key}" autocomplete="off" spellcheck="false" value="${esc(val)}"${lock}></label>`;
    const area=(key,val,label)=>`<label class="vipya-lbl" for="${pre}-${key}">${label}<textarea class="vipya-area" id="${pre}-${key}" ${data} data-key="${key}" rows="3"${lock}>${esc(val)}</textarea></label>`;
    let inputs='',pal='';
    if(mode==='timeline'||mode==='map'){
      const controls=`<div class="vipya-btns"><button type="button" class="btn vipya-slot ${st.slot===0?'primary':''}" ${data} data-slot="0"${lock}>Отметить А</button><button type="button" class="btn vipya-slot ${st.slot===1?'primary':''}" ${data} data-slot="1"${lock}>Отметить Б</button>${mode==='map'?`<button type="button" class="btn vipya-zoom" ${data}>${st.zoom?'Уменьшить карту':'Увеличить карту'}</button>`:''}</div>`;
      pal=controls+`<div class="vipya-plot ${st.zoom?'vipya-large':''}" ${data} data-plot="${mode}">${svgZadaniya(t,{marks:st.val})}</div>`;
      if(mode==='timeline')inputs=`<div class="vipya-pair">${field('0',st.val[0],'А: номер деления','number')}${field('1',st.val[1],'Б: номер деления','number')}</div>`;
      else inputs=`<p role="status">А: ${st.val[0]?'отмечена':'не отмечена'}; Б: ${st.val[1]?'отмечена':'не отмечена'}. Можно выбрать букву и переместить точку.</p>`;
    }else{
      pal=t.svgType?`<div class="vipya-map"><button type="button" class="btn vipya-zoom" ${data}>${st.zoom?'Уменьшить рисунок':'Увеличить рисунок'}</button><div class="vipya-plot ${st.zoom?'vipya-large':''}">${svgZadaniya(t)}</div></div>`:'';
      if(mode==='alternate')inputs=`<label class="vipya-lbl">7.1. Выберите страну<select class="vipya-in" ${data} data-key="choice" id="${pre}-choice"${lock}><option value="">Выберите</option>${t.data.items.map((v,j)=>`<option value="${j}"${String(j)===String(st.val.choice)?' selected':''}>${esc(v.country)}</option>`).join('')}</select></label>${field('term',st.val.term,'7.1. Номер термина')}${area('explain',st.val.explain,'7.2. Объяснение термина')}`;
      else if(mode==='cause')inputs=field('term',st.val.term,'Номер положения')+area('explain',st.val.explain,'Объяснение связи');
      else inputs=t.auto?field('text',st.val,'Ваш ответ'):area('text',st.val,'Ваш ответ');
    }
    return {inputs,pal};
  }
  function result(st,i,train){
    if(!st.checked&&!st.revealed)return '';
    const t=st.t,data=`data-idx="${i}" data-train="${train?1:0}"`;
    if(t.auto){
      const rs=t.mode==='timeline'||t.mode==='map'?`<div class="vipya-plot">${svgZadaniya(t,{answers:true})}</div>`:'';
      return `<div class="vipya-res ${st.score===t.points?'vipya-ok':'vipya-err'}"><p><b>${st.score===t.points?'Верно!':st.score?'Частично верно.':'Пока неверно.'}</b> Баллы: ${st.score} из ${t.points}. Ответ: ${esc(t.displayAnswer)}</p>${rs}<ol>${t.steps.map(x=>`<li>${esc(x)}</li>`).join('')}</ol></div>`;
    }
    const part=autoPart(t,st.val);
    const item=t.mode==='alternate'&&st.val.choice!==''?t.data.items[Number(st.val.choice)]:null;
    const sample=t.mode==='alternate'&&item?item.country+': '+item.number+') '+item.term+'. '+item.definition+' '+item.example:t.displayAnswer;
    const max=t.mode==='alternate'||t.mode==='cause'?part?t.points-1:0:t.points;
    return `<div class="vipya-res vipya-sample"><p><b>Образец ответа:</b> ${esc(sample)}</p>${t.mode==='alternate'||t.mode==='cause'?`<p>За выбор: ${part} из 1.</p>`:''}<p>${esc(t.criteria)}</p><label class="vipya-lbl">Баллы за ${t.mode==='alternate'||t.mode==='cause'?'объяснение':'ответ'}<select class="vipya-self" ${data}><option value=""${!st.checked?' selected':''}>Выберите баллы</option>${Array.from({length:max+1},(_,n)=>`<option value="${n}"${st.checked&&st.score-part===n?' selected':''}>${ballySlovo(n)}</option>`).join('')}</select></label></div>`;
  }
  function card(st,i,train=false){
    const t=st.t, data=`data-idx="${i}" data-train="${train?1:0}"`,w=widget(st,i,train);
    return `<article class="vipya-card" id="vi5-card-${train?'tr-':''}${i}"><div class="vipya-head"><h3>Задание ${t.type} <span class="vipya-badge">${ballySlovo(t.points)}</span></h3></div>${formatPrompt(t)}${w.pal}${optsHtml(t)}<details class="vipya-hint"><summary>Подсказка</summary><p>${esc(t.hint)}</p></details>${w.inputs}${!st.checked&&!st.revealed?`<button type="button" class="btn primary vipya-chk" ${data}>${t.auto?'Проверить':'Сверить с образцом'}</button>`:''}${result(st,i,train)}</article>`;
  }
  function renderVariant(){q('#vi5-tasks').innerHTML=states.map((s,i)=>card(s,i)).join('');updateSummary();}
  function resetVariant(list){variantTasks=list;states=list.map(state);timerSec=META.minutes*60;q('#vi5-timer-val').textContent=fmtTime(timerSec);if(timerOn)startTimer();renderVariant();renderPlan();}
  function renderTrain(reset=false){
    if(reset){trainState=state(zadaniyaPoTipu(trainType)[trainIdx%zadaniyaPoTipu(trainType).length]);trainCounted=false;}
    if(trainState.checked&&!trainCounted){trainCounted=true;trainTotal++;if(trainState.score===trainState.t.points)trainOk++;}
    q('#vi5-train-box').innerHTML=`<p class="sk-schet">${trainTotal?`Решено верно: ${trainOk} из ${trainTotal}`:'Выберите номер и решите задание'}</p>${card(trainState,0,true)}<button type="button" class="btn" id="vi5-train-next">Следующая</button>`;
    q('#vi5-train-next').onclick=()=>{schitaem('vprist5');trainIdx=(trainIdx+1)%zadaniyaPoTipu(trainType).length;renderTrain(true);};
  }
  function refresh(train,i,scroll=0){if(train)renderTrain();else{renderVariant();renderPlan();}const plot=q(`#vi5-card-${train?'tr-':''}${i} .vipya-plot`);if(plot)plot.scrollLeft=scroll;}
  function reveal(st){if(st.checked||st.revealed)return;if(st.t.auto){st.score=proveritOtvet(st.t,st.val).bally;st.checked=true;}else{st.revealed=true;st.score=autoPart(st.t,st.val);}}
  function event(e,kind){
    if(kind==='input'||kind==='change'){
      const target=e.target;if(target.dataset?.idx===undefined)return;
      const train=target.dataset.train==='1',i=+target.dataset.idx,st=get(train,i);
      if(target.matches('.vipya-self')&&kind==='change'){
        if(train&&trainCounted){trainTotal--;if(st.score===st.t.points)trainOk--;trainCounted=false;}
        st.checked=target.value!=='';st.score=autoPart(st.t,st.val)+(st.checked?Number(target.value):0);refresh(train,i);return;
      }
      if(!st.checked&&!st.revealed&&target.dataset.key!==undefined){const k=target.dataset.key;if(k==='text')st.val=target.value;else st.val[k]=target.value;schitaem('vprist5');
        if(st.t.mode==='timeline'){const plot=q(`#vi5-card-${train?'tr-':''}${i} .vipya-plot`);if(plot)plot.innerHTML=svgZadaniya(st.t,{marks:st.val});}
      }return;
    }
    const btn=e.target.closest('.vipya-chk,.vipya-slot,.vipya-zoom'),plot=e.target.closest('.vipya-plot[data-plot]');
    const el=btn||plot;if(!el)return;
    const train=el.dataset.train==='1',i=+el.dataset.idx,st=get(train,i);
    if(btn?.matches('.vipya-zoom')){st.zoom=!st.zoom;refresh(train,i);return;}
    if(st.checked||st.revealed)return;
    if(btn?.matches('.vipya-chk')){schitaem('vprist5');reveal(st);refresh(train,i);return;}
    if(btn?.matches('.vipya-slot')){st.slot=+btn.dataset.slot;refresh(train,i);return;}
    const sv=plot?.querySelector('svg');if(!sv)return;const r=sv.getBoundingClientRect(),vb=sv.viewBox.baseVal;
    const x=(e.clientX-r.left)*vb.width/r.width,y=(e.clientY-r.top)*vb.height/r.height;
    const pick=st.t.mode==='timeline'?timelinePick(st.t,x):unprojectMap(st.t.data.region,x,y);
    if(pick===null)return;st.val[st.slot]=st.t.mode==='timeline'?String(pick):pick;st.slot=1-st.slot;schitaem('vprist5');refresh(train,i,plot.scrollLeft);
  }
  function renderPlan() {
    const mist = collectMistakes();
    const chosen = Array.from(root.querySelectorAll('.vipya-topic-chk:checked')).map((el) => el.value);
    const allWeak = [...new Set([...mist, ...chosen])];
    const dateVal = q('#vi5-date').value;
    const goalMark = Number(q('#vi5-goal').value) || 4;
    const r = podgotovkaPoTemam(allWeak, dateVal, goalMark);
    const out = q('#vi5-plan-out');
    out.innerHTML = `<p>Цель: отметка <b>«${goalMark}»</b> (от ${r.needPoints} баллов из ${META.maxPoints}). ${dateVal?'До выбранной даты осталось ':'План без даты: '}<b>${r.daysLeft} ${sklonenie(r.daysLeft, 'день', 'дня', 'дней')}</b>. Выбранные темы дают до <b>${ballySlovo(r.potentialGain)}</b>.</p>
      <p>Учите сначала: ${r.topics.map((x) => `<b>№ ${esc(x.type)}</b> (${esc(x.title)}, ${ballySlovo(x.points)})`).join(', ')}.</p>
      <ol class="vipya-steps">${r.weeks.map((w) => `<li><b>Неделя ${w.week}:</b> № ${esc(w.type)} – ${esc(w.title)}. ${esc(w.note)}</li>`).join('')}</ol>`;
  }

  function renderTimeline() {
    const a = q('#vi5-tl-a').value;
    const ea = q('#vi5-tl-era-a').value;
    const b = q('#vi5-tl-b').value;
    const eb = q('#vi5-tl-era-b').value;
    const out = q('#vi5-tl-out');
    const r = schetaLet(a, ea, b, eb);
    if (r.error) {
      out.innerHTML = `<p class="vipya-err-txt">${esc(r.error)}</p>`;
      return;
    }
    out.innerHTML = `<div class="sk-itogo"><span>Между датами прошло:</span> <b>${letSlovo(r.diff)}</b></div>
      ${svgTimeline(r.yA, r.yB, r.labelA, r.labelB)}
      <p>${esc(r.rule)}</p>
      <p>Раньше: <b>${esc(r.earlier)}</b>. Позже: <b>${esc(r.later)}</b>. Века: ${esc(r.centuryA)} и ${esc(r.centuryB)}.</p>`;
  }

  root.innerHTML = `<div class="vipya-tabs" role="tablist">
    <button type="button" class="btn primary" id="vi5-tab-variant">Вариант</button>
    <button type="button" class="btn" id="vi5-tab-train">Один номер</button>
    <button type="button" class="btn" id="vi5-tab-plan">Мой план</button>
    <button type="button" class="btn" id="vi5-tab-timeline">Лента времени</button>
  </div>

  <section id="vi5-pane-variant">
    <div class="vipya-controls">
      <label class="vipya-lbl">Вариант
        <select id="vi5-variant">
          ${VARIANTS.map((_, i) => `<option value="${i}">Вариант ${i + 1}</option>`).join('')}
        </select>
      </label>
      <button type="button" class="btn" id="vi5-new-var">Собрать новый вариант</button>
      <label class="vipya-gal"><input type="checkbox" id="vi5-timer-on"><span>Таймер <b id="vi5-timer-val">${fmtTime(timerSec)}</b></span></label>
    </div>
    <div id="vi5-summary" class="sostav-otvet" role="status"></div>
    <div id="vi5-tasks"></div>
    <div class="vipya-btns">
      <button type="button" class="btn primary" id="vi5-check-all">Проверить весь вариант</button>
      <button type="button" class="btn" id="vi5-reset">Очистить ответы</button>
    </div>
  </section>

  <section id="vi5-pane-train" hidden>
    <div class="vipya-controls">
      <label class="vipya-lbl">Номер задания
        <select id="vi5-train-sel">
          ${TYPE_ORDER.map((tp) => `<option value="${tp}">№ ${tp} – ${esc(taskTitle(tp))}</option>`).join('')}
        </select>
      </label>
    </div>
    <div id="vi5-train-box"></div>
  </section>

  <section id="vi5-pane-plan" hidden>
    <div class="vipya-controls">
      <label class="vipya-lbl">Желаемая отметка
        <select id="vi5-goal">
          <option value="3">Отметка «3» (от 5 баллов)</option>
          <option value="4" selected>Отметка «4» (от 10 баллов)</option>
          <option value="5">Отметка «5» (от 14 баллов)</option>
        </select>
      </label>
      <label class="vipya-lbl">Дата вашей работы
        <input type="date" id="vi5-date" value="">
      </label>
    </div>
    <p class="hint">Отметьте темы, которые вызывают трудности, или сначала проверьте вариант – ошибки добавятся сами.</p>
    <div class="vipya-topics">
      ${TYPE_ORDER.map((tp) => `<label class="vipya-gal"><input type="checkbox" class="vipya-topic-chk" value="${tp}"><span>№ ${tp} – ${esc(taskTitle(tp))}</span></label>`).join('')}
    </div>
    <div id="vi5-plan-out" class="sostav-otvet" role="status"></div>
  </section>

  <section id="vi5-pane-timeline" hidden>
    <div class="vipya-era-row">
      <label class="vipya-lbl" for="vi5-tl-a">Первая дата<input id="vi5-tl-a" class="vipya-in" type="text" autocomplete="off" spellcheck="false" value="776"></label>
      <label class="vipya-lbl" for="vi5-tl-era-a">Эра<select id="vi5-tl-era-a"><option value="bce" selected>до н. э.</option><option value="ce">н. э.</option></select></label>
      <label class="vipya-lbl" for="vi5-tl-b">Вторая дата<input id="vi5-tl-b" class="vipya-in" type="text" autocomplete="off" spellcheck="false" value="2024"></label>
      <label class="vipya-lbl" for="vi5-tl-era-b">Эра<select id="vi5-tl-era-b"><option value="bce">до н. э.</option><option value="ce" selected>н. э.</option></select></label>
    </div>
    <div id="vi5-tl-out" class="sostav-otvet" role="status"></div>
  </section>`;

  q('#vi5-tab-variant').onclick = () => { activeTab = 'variant'; renderTabs(); };
  q('#vi5-tab-train').onclick = () => { activeTab = 'train'; renderTabs(); renderTrain(); };
  q('#vi5-tab-plan').onclick = () => { activeTab = 'plan'; renderTabs(); renderPlan(); };
  q('#vi5-tab-timeline').onclick = () => { activeTab = 'timeline'; renderTabs(); renderTimeline(); };

  q('#vi5-variant').onchange = (e) => { schitaem('vprist5'); resetVariant(gotovyyVariant(e.target.value)); };
  q('#vi5-new-var').onclick = () => { schitaem('vprist5'); resetVariant(sobratVariant()); };
  q('#vi5-reset').onclick = () => { resetVariant(variantTasks); };
  q('#vi5-timer-on').onchange = (e) => {
    timerOn = e.target.checked;
    if (timerOn) startTimer();
    else clearInterval(timerId);
  };

  for(const id of ['#vi5-tasks','#vi5-train-box'])for(const kind of ['input','change','click'])q(id).addEventListener(kind,e=>event(e,kind));
  q('#vi5-check-all').onclick=()=>{schitaem('vprist5');states.forEach(reveal);renderVariant();renderPlan();q('#vi5-summary').scrollIntoView({block:'center'});};
  q('#vi5-train-sel').onchange=e=>{schitaem('vprist5');trainType=e.target.value;trainIdx=0;trainTotal=0;trainOk=0;renderTrain(true);};

  q('#vi5-goal').onchange = () => { schitaem('vprist5'); renderPlan(); };
  q('#vi5-date').onchange = () => { schitaem('vprist5'); renderPlan(); };
  q('#vi5-pane-plan').addEventListener('change', (e) => {
    if (e.target.matches('.vipya-topic-chk')) { schitaem('vprist5'); renderPlan(); }
  });

  q('#vi5-tl-a').addEventListener('input', () => { schitaem('vprist5'); renderTimeline(); });
  q('#vi5-tl-era-a').addEventListener('change', () => { schitaem('vprist5'); renderTimeline(); });
  q('#vi5-tl-b').addEventListener('input', () => { schitaem('vprist5'); renderTimeline(); });
  q('#vi5-tl-era-b').addEventListener('change', () => { schitaem('vprist5'); renderTimeline(); });

  renderVariant();
  renderPlan();
  renderTimeline();
  renderTabs();
  gotovo('vprist5');
}
