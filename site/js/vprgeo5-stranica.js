// Страница «ВПР по географии 5 класс»: четыре помощника внутри #vprgeo5.
import { META, STRUCTURE, TYPE_ORDER, VARIANTS } from './engine/vprgeo5-dannye.js';
import {
  ballySlovo, esc, gotovyyVariant, itogVariantBally, ocenkaPoBallam,
  podgotovkaPoTemam, proveritOtvet, schitatRasstoyanie, sklonenie,
  sobratVariant, svgZadaniya, zadaniyaPoTipu,
} from './engine/vprgeo5.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('vprgeo5');
if (root) {
  let variantTasks = gotovyyVariant(0);
  let answers = variantTasks.map(() => '');
  let checked = variantTasks.map(() => false);
  let revealed = variantTasks.map(() => false);
  let scores = variantTasks.map(() => 0);
  let timerOn = false;
  let timerSec = 45 * 60;
  let timerId = null;
  let activeTab = 'variant';

  let trainType = '1';
  let trainIdx = 0;
  let trainOk = 0;
  let trainTotal = 0;
  let trainCounted = false;

  const q = (s) => root.querySelector(s);
  const taskTitle = (tp) => STRUCTURE.find((r) => r[0] === tp)?.[1] ?? `Задание ${tp}`;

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
      const out = q('#vg5-timer-val');
      if (out) out.textContent = timerSec ? fmtTime(timerSec) : 'время вышло';
    }, 1000);
  }

  function renderTabs() {
    ['variant', 'train', 'plan', 'dist'].forEach((id) => {
      q(`#vg5-tab-${id}`).classList.toggle('primary', activeTab === id);
      q(`#vg5-pane-${id}`).hidden = activeTab !== id;
    });
  }

  function collectMistakes() {
    const list = [];
    variantTasks.forEach((t, idx) => {
      if (checked[idx] && scores[idx] < t.points) list.push(t.type);
    });
    return [...new Set(list)];
  }

  function updateSummary() {
    const sum = itogVariantBally(variantTasks, scores);
    const doneCount = checked.filter(Boolean).length;
    const allDone = doneCount === variantTasks.length;
    const mark = allDone ? `<span>Отметка: <b>«${ocenkaPoBallam(sum)}»</b></span>` : '';
    const mist = collectMistakes();
    const out = q('#vg5-summary');
    out.innerHTML = `<div class="sk-itogo"><span>Набрано баллов:</span> <b>${sum} из ${META.maxPoints}</b> ${mark}</div>
      <p>Проверено заданий: ${doneCount} из ${variantTasks.length}. ${mist.length ? `Ошибки в номерах: <b>${mist.join(', ')}</b>.` : doneCount ? 'Пока без ошибок.' : 'Отметка появится после проверки всех 16 заданий, включая самооценку.'}</p>`;
  }

  const tableHtml=t=>t.table?`<table class="vgpya-tbl"><thead><tr>${t.table[0].map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${t.table.slice(1).map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`:'';
  const mapHtml=t=>['world','crust'].includes(t.svgType)?`<div class="vgpya-map"><button type="button" class="btn vgpya-zoom">Увеличить карту</button><div class="vgpya-scroll">${svgZadaniya(t)}</div></div>`:svgZadaniya(t);
  function renderVariant() {
    const box = q('#vg5-tasks');
    box.innerHTML = variantTasks.map((t, idx) => {
      const partLabel = Number(t.type) <= 9 ? 'Часть 1' : 'Часть 2';
      const typeLabel = t.auto ? 'краткий ответ' : 'развёрнутый ответ';
      const svg = ['8','9'].includes(t.type)?'<p><a href="#vg5-card-6">План к заданиям 7–9</a></p>':mapHtml(t);
      const optsHtml = t.options && t.mode!=='bank'
        ? `<ol class="vgpya-opts">${t.options.map((o) => `<li>${esc(o)}</li>`).join('')}</ol>`
        : '';

      const inputHtml = t.auto
        ? `<div class="vgpya-row"><label class="vgpya-lbl" for="vg5-in-${idx}">Ваш ответ</label><input id="vg5-in-${idx}" class="vgpya-in" data-idx="${idx}" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" value="${esc(answers[idx])}" placeholder="Ответ" ${checked[idx]?'disabled':''}><button type="button" class="btn primary vgpya-chk" data-idx="${idx}" ${checked[idx]?"hidden":""}>Проверить</button></div>`
        : `<div class="vgpya-row vgpya-col"><label class="vgpya-lbl" for="vg5-in-${idx}">Ваш ответ (сверьте себя с образцом)</label><textarea id="vg5-in-${idx}" class="vgpya-area" data-idx="${idx}" rows="3" placeholder="Запишите решение или объяснение" ${revealed[idx]?"disabled":""}>${esc(answers[idx])}</textarea><div><button type="button" class="btn primary vgpya-chk" data-idx="${idx}" ${revealed[idx]?"hidden":""}>Сверить с образцом</button></div></div>`;

      let resHtml = '';
      if (checked[idx] || revealed[idx]) {
        const steps = t.steps.map((s) => `<li>${esc(s)}</li>`).join('');
        if (t.auto) {
          const ok = scores[idx] === t.points;
          const partial = !ok && scores[idx] > 0;
          resHtml = `<div class="vgpya-res ${ok ? 'vgpya-ok' : 'vgpya-err'}">
            <p><b>${ok ? 'Верно!' : partial ? 'Частично верно.' : 'Пока неверно.'}</b> Баллы: ${scores[idx]} из ${t.points}. Правильный ответ: <b>${esc(t.displayAnswer)}</b></p>
            <ol class="vgpya-steps">${steps}</ol>
            <p class="hint">Правило: ${esc(t.hint)}</p>
          </div>`;
        } else {
          const optsSel = [`<option value=""${checked[idx]?'':' selected'}>Выберите баллы</option>`];
          for (let b = 0; b <= t.points; b++) {
            optsSel.push(`<option value="${b}"${checked[idx] && scores[idx] === b ? ' selected' : ''}>${b} ${sklonenie(b, 'балл', 'балла', 'баллов')}</option>`);
          }
          resHtml = `<div class="vgpya-res vgpya-sample">
            <p><b>Образец ответа:</b> ${esc(t.displayAnswer)}</p>
            <ol class="vgpya-steps">${steps}</ol>
            <p class="hint">${esc(t.criteria)}</p>
            <label class="vgpya-lbl">Поставьте себе баллы:
              <select class="vgpya-self" data-idx="${idx}">${optsSel.join('')}</select>
            </label>
          </div>`;
        }
      }

      return `<article class="vgpya-card" id="vg5-card-${idx}">
        <div class="vgpya-head"><h3>Задание ${esc(t.type)} <span class="vgpya-badge">${ballySlovo(t.points)}</span></h3><span class="vgpya-part">${partLabel} · ${typeLabel}</span></div>
        <p class="vgpya-prompt">${esc(t.prompt)}</p>
        ${svg}
        ${tableHtml(t)}
        ${optsHtml}
        <details class="vgpya-hint"><summary>Подсказка</summary><p>${esc(t.hint)}</p></details>
        ${inputHtml}
        ${resHtml}
      </article>`;
    }).join('');
    updateSummary();
  }

  function resetVariant(list) {
    variantTasks = list;
    answers = variantTasks.map(() => '');
    checked = variantTasks.map(() => false);
    revealed=variantTasks.map(()=>false);
    scores = variantTasks.map(() => 0);
    timerSec = 45 * 60;
    const out = q('#vg5-timer-val');
    if (out) out.textContent = fmtTime(timerSec);
    if(timerOn)startTimer();
    renderVariant();
    renderPlan();
  }

  function renderTrain() {
    const pool = zadaniyaPoTipu(trainType);
    const t = pool[trainIdx % pool.length];
    const box = q('#vg5-train-box');
    const optsHtml = t.options && t.mode!=='bank'
      ? `<ol class="vgpya-opts">${t.options.map((o) => `<li>${esc(o)}</li>`).join('')}</ol>`
      : '';
    box.innerHTML = `<p class="sk-schet">${trainTotal ? `Решено верно: ${trainOk} из ${trainTotal}` : 'Выберите номер и решите задачу'}</p>
      <article class="vgpya-card">
        <div class="vgpya-head"><h3>Задание ${esc(t.type)} · ${esc(t.title)}</h3><span class="vgpya-badge">${ballySlovo(t.points)}</span></div>
        <p class="vgpya-prompt">${esc(t.prompt)}</p>
        ${mapHtml(t)}
        ${tableHtml(t)}
        ${optsHtml}
        <details class="vgpya-hint"><summary>Подсказка</summary><p>${esc(t.hint)}</p></details>
        <div class="vgpya-row">
          <label class="vgpya-lbl" for="vg5-train-in">Ваш ответ</label>
          ${t.auto?`<input id="vg5-train-in" class="vgpya-in" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Ответ">`:`<textarea id="vg5-train-in" class="vgpya-area" rows="3" placeholder="Запишите решение или объяснение"></textarea>`}
          <button type="button" class="btn primary" id="vg5-train-chk">${t.auto ? 'Проверить' : 'Показать образец'}</button>
          <button type="button" class="btn" id="vg5-train-next">Следующая</button>
        </div>
        <div id="vg5-train-res" role="status"></div>
      </article>`;
    trainCounted = false;

    q('#vg5-train-chk').onclick = () => {
      schitaem('vprgeo5');
      const val = q('#vg5-train-in').value;
      const resBox = q('#vg5-train-res');
      const steps = t.steps.map((s) => `<li>${esc(s)}</li>`).join('');
      if (t.auto) {
        const r = proveritOtvet(t, val);
        if (!trainCounted) {
          trainCounted = true;
          trainTotal += 1;
          if (r.verno) trainOk += 1;
        }
        resBox.innerHTML = `<div class="vgpya-res ${r.verno ? 'vgpya-ok' : 'vgpya-err'}">
          <p><b>${r.verno ? 'Верно!' : 'Пока нет.'}</b> Правильный ответ: <b>${esc(t.displayAnswer)}</b></p>
          <ol class="vgpya-steps">${steps}</ol>
        </div>`;
      } else {
        resBox.innerHTML = `<div class="vgpya-res vgpya-sample"><p><b>Образец ответа:</b> ${esc(t.displayAnswer)}</p>
          <ol class="vgpya-steps">${steps}</ol><p>${esc(t.criteria)}</p>
          <label>Поставьте себе баллы<select id="vg5-train-self"><option value="">Выберите</option>${Array.from({length:t.points+1},(_,n)=>`<option value="${n}">${ballySlovo(n)}</option>`).join('')}</select></label></div>`;
        q('#vg5-train-self').onchange=e=>{if(!trainCounted&&e.target.value!==''){trainCounted=true;trainTotal++;if(+e.target.value===t.points)trainOk++;e.target.disabled=true;q('.sk-schet').textContent=`Решено верно: ${trainOk} из ${trainTotal}`;}};
      }
      q('.sk-schet').textContent = `Решено верно: ${trainOk} из ${trainTotal}`;
    };

    q('#vg5-train-next').onclick = () => {
      schitaem('vprgeo5');
      trainIdx = (trainIdx + 1) % pool.length;
      renderTrain();
    };
  }

  function renderPlan() {
    const mist = collectMistakes();
    const chosen = Array.from(root.querySelectorAll('.vgpya-topic-chk:checked')).map((el) => el.value);
    const allWeak = [...new Set([...mist, ...chosen])];
    const dateVal = q('#vg5-date').value;
    const { daysLeft, topics, plan } = podgotovkaPoTemam(allWeak, dateVal);
    const out = q('#vg5-plan-out');
    out.innerHTML = `<p>${dateVal?'До выбранной даты осталось ':'План без заданной даты: '}<b>${daysLeft} ${sklonenie(daysLeft, 'день', 'дня', 'дней')}</b>. ${allWeak.length ? 'Учтены ваши ошибки и выбранные темы.' : 'Отметьте трудные номера или решите вариант – пока показан базовый план.'}</p>
      <p>Темы для повторения: ${topics.map((x) => `<b>№ ${esc(x.type)}</b> (${esc(x.title)})`).join(', ')}.</p>
      <ol class="vgpya-steps">${plan.map((p) => `<li><b>День ${p.day}:</b> № ${esc(p.type)} – ${esc(p.title)}. ${esc(p.note)}</li>`).join('')}</ol>`;
  }

  function renderDist() {
    const r = schitatRasstoyanie(
      q('#vg5-d1').value, q('#vg5-h1').value,
      q('#vg5-d2').value, q('#vg5-h2').value,
      q('#vg5-dk').value
    );
    const out = q('#vg5-dist-out');
    if (r.error) {
      out.innerHTML = `<p class="vgpya-err-txt">${esc(r.error)}</p>`;
      return;
    }
    const kmStr = String(r.km).replace('.', ',');
    out.innerHTML = `<div class="sk-itogo"><span>Расстояние:</span> <b>= ${kmStr} км</b></div>
      <p><b>Шаг 1.</b> ${r.same ? 'Точки в одном полушарии – вычитаем:' : 'Точки в разных полушариях – складываем:'} ${esc(r.formula)}.</p>
      <p><b>Шаг 2.</b> Умножаем ${r.diff}° на ${esc(q('#vg5-dk').value)} км = <b>${kmStr} км</b>.</p>`;
  }

  root.innerHTML = `<div class="vgpya-tabs" role="tablist">
    <button type="button" class="btn primary" id="vg5-tab-variant">Вариант</button>
    <button type="button" class="btn" id="vg5-tab-train">Один номер</button>
    <button type="button" class="btn" id="vg5-tab-plan">Мой план</button>
    <button type="button" class="btn" id="vg5-tab-dist">Расстояние</button>
  </div>

  <section id="vg5-pane-variant">
    <div class="vgpya-controls">
      <label class="vgpya-lbl">Вариант
        <select id="vg5-variant">
          ${VARIANTS.map((_, i) => `<option value="${i}">Вариант ${i + 1}</option>`).join('')}
        </select>
      </label>
      <button type="button" class="btn" id="vg5-new-var">Собрать новый</button>
      <label class="vgpya-gal"><input type="checkbox" id="vg5-timer-on"><span>Таймер части (45 минут) <b id="vg5-timer-val">${fmtTime(timerSec)}</b></span></label>
    </div>
    <button class="btn" type="button" id="vg5-part2">Перейти к части 2</button><div id="vg5-summary" class="sostav-otvet" role="status"></div>
    <div id="vg5-tasks"></div>
  </section>

  <section id="vg5-pane-train" hidden>
    <div class="vgpya-controls">
      <label class="vgpya-lbl">Номер задания
        <select id="vg5-train-type">
          ${TYPE_ORDER.map((tp) => `<option value="${tp}">№ ${tp} – ${esc(taskTitle(tp))}</option>`).join('')}
        </select>
      </label>
    </div>
    <div id="vg5-train-box"></div>
  </section>

  <section id="vg5-pane-plan" hidden>
    <div class="vgpya-controls">
      <label class="vgpya-lbl">Дата ВПР
        <input id="vg5-date" class="vgpya-in" type="date" value="">
      </label>
    </div>
    <p>Отметьте номера, которые вызывают трудности:</p>
    <div class="vgpya-topics">
      ${TYPE_ORDER.map((tp) => `<label class="vgpya-gal"><input type="checkbox" class="vgpya-topic-chk" value="${tp}"><span>№ ${tp}</span></label>`).join('')}
    </div>
    <div id="vg5-plan-out" class="sostav-otvet" role="status"></div>
  </section>

  <section id="vg5-pane-dist" hidden>
    <p>Расчёт расстояния вдоль дуги по заданной длине 1°. По меридиану 1° ≈ 111 км.</p>
    <div class="vgpya-grid2">
      <label class="vgpya-lbl">Первая точка (°) <input id="vg5-d1" class="vgpya-in" type="number" min="0" max="180" value="20"></label>
      <label class="vgpya-lbl">Полушарие 1
        <select id="vg5-h1"><option value="N" selected>северная / восточная</option><option value="S">южная / западная</option></select>
      </label>
      <label class="vgpya-lbl">Вторая точка (°) <input id="vg5-d2" class="vgpya-in" type="number" min="0" max="180" value="45"></label>
      <label class="vgpya-lbl">Полушарие 2
        <select id="vg5-h2"><option value="N" selected>северная / восточная</option><option value="S">южная / западная</option></select>
      </label>
    </div>
    <label class="vgpya-lbl">Длина 1° (км) <input id="vg5-dk" class="vgpya-in" type="number" min="1" step="0.1" value="111"></label>
    <div id="vg5-dist-out" class="sostav-otvet" role="status"></div>
  </section>`;

  // Обработчики вкладок
  ['variant', 'train', 'plan', 'dist'].forEach((id) => {
    q(`#vg5-tab-${id}`).addEventListener('click', () => {
      activeTab = id;
      renderTabs();
    });
  });

  // Смена варианта
  q('#vg5-variant').addEventListener('change', (e) => {
    schitaem('vprgeo5');
    resetVariant(gotovyyVariant(e.target.value));
  });
  q('#vg5-new-var').addEventListener('click', () => {
    schitaem('vprgeo5');
    resetVariant(sobratVariant());
  });
  q('#vg5-timer-on').addEventListener('change', (e) => {
    timerOn = e.target.checked;
    startTimer();
  });

  q('#vg5-part2').onclick=()=>{timerSec=45*60;q('#vg5-timer-val').textContent=fmtTime(timerSec);if(timerOn)startTimer();q('#vg5-card-9').scrollIntoView({block:'start'});};
  root.addEventListener('click',e=>{const z=e.target.closest('.vgpya-zoom');if(z){const box=z.closest('.vgpya-map');const on=box.classList.toggle('vgpya-large');z.textContent=on?'Уменьшить карту':'Увеличить карту';}});
  q('#vg5-tasks').addEventListener('input',e=>{if(e.target.matches('.vgpya-in,.vgpya-area'))answers[Number(e.target.dataset.idx)]=e.target.value;});
  // Проверка заданий варианта (делегирование)
  q('#vg5-tasks').addEventListener('click', (e) => {
    const btn = e.target.closest('.vgpya-chk');
    if (!btn) return;
    schitaem('vprgeo5');
    const idx = Number(btn.dataset.idx);
    const inp = q(`#vg5-in-${idx}`);
    answers[idx] = inp ? inp.value : '';
    const t = variantTasks[idx];
    if(t.auto){checked[idx]=true;scores[idx]=proveritOtvet(t,answers[idx]).bally;}else{revealed[idx]=true;checked[idx]=false;scores[idx]=0;}
    renderVariant();
    renderPlan();
  });

  q('#vg5-tasks').addEventListener('change', (e) => {
    const sel = e.target.closest('.vgpya-self');
    if (!sel) return;
    const idx = Number(sel.dataset.idx);
    checked[idx]=sel.value!==''; scores[idx] = Number(sel.value) || 0;
    updateSummary();
    renderPlan();
  });

  // Тренажёр
  q('#vg5-train-type').addEventListener('change', (e) => {
    trainType = e.target.value;
    trainIdx = 0; trainTotal=0;trainOk=0;
    renderTrain();
  });

  // План
  q('#vg5-date').addEventListener('change', renderPlan);
  root.querySelectorAll('.vgpya-topic-chk').forEach((el) => el.addEventListener('change', renderPlan));

  // Калькулятор расстояний
  ['#vg5-d1', '#vg5-h1', '#vg5-d2', '#vg5-h2', '#vg5-dk'].forEach((sel) => {
    q(sel).addEventListener('input', renderDist);
    q(sel).addEventListener('change', renderDist);
  });

  renderTabs();
  renderVariant();
  renderTrain();
  renderPlan();
  renderDist();
  gotovo('vprgeo5');
}
