// Страница «ВПР по математике 6 класс»: три помощника внутри #vprma6.
import { META, TASKS, TYPE_ORDER, VARIANTS } from './engine/vprma6-dannye.js';
import {
  ballySlovo, esc, formatDrobHtml, gotovyyVariant, ocenkaPoBallam,
  podgotovkaPoTemam, proveritOtvet, sklonenie, sobratVariant,
  svgZadaniya, zadaniyaPoTipu,
} from './engine/vprma6.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('vprma6');
if (root) {
  let variantTasks = gotovyyVariant(0);
  let answers = variantTasks.map(() => '');
  let checked = variantTasks.map(() => false);
  let scores = variantTasks.map(() => 0);
  let timerOn = true;
  let timerSec = META.minutes * 60;
  let timerId = null;
  let activeTab = 'variant';

  // Состояние тренажёра по одному номеру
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
      const out = q('#vm6-timer-val');
      if (out) out.textContent = fmtTime(timerSec);
    }, 1000);
  }

  function renderTabs() {
    q('#vm6-tab-variant').classList.toggle('primary', activeTab === 'variant');
    q('#vm6-tab-train').classList.toggle('primary', activeTab === 'train');
    q('#vm6-tab-plan').classList.toggle('primary', activeTab === 'plan');
    q('#vm6-pane-variant').hidden = activeTab !== 'variant';
    q('#vm6-pane-train').hidden = activeTab !== 'train';
    q('#vm6-pane-plan').hidden = activeTab !== 'plan';
  }

  function collectMistakes() {
    const list = [];
    variantTasks.forEach((t, idx) => {
      if (checked[idx] && scores[idx] < t.points) list.push(t.type);
    });
    return [...new Set(list)];
  }

  function renderVariant() {
    const box = q('#vm6-tasks');
    box.innerHTML = variantTasks.map((t, idx) => {
      const partLabel = t.auto ? 'Часть 1 · краткий ответ' : 'Часть 2 · развёрнутое решение';
      const svg = svgZadaniya(t);
      const optsHtml = t.options
        ? `<ol class="vprma6-opts">${t.options.map((o) => `<li>${formatDrobHtml(o)}</li>`).join('')}</ol>`
        : '';
      const inputHtml = t.auto
        ? `<div class="vprma6-row"><label class="vprma6-lbl" for="vm6-in-${idx}">Ваш ответ</label><input id="vm6-in-${idx}" class="vprma6-in" data-idx="${idx}" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" value="${esc(answers[idx])}" placeholder="${t.options ? 'Номер 1–4' : 'Число или дробь'}"><button type="button" class="btn primary vprma6-chk" data-idx="${idx}">Проверить</button></div>`
        : `<div class="vprma6-row vprma6-col"><label class="vprma6-lbl" for="vm6-in-${idx}">Черновик решения (оцените себя по образцу ниже)</label><textarea id="vm6-in-${idx}" class="vprma6-area" data-idx="${idx}" rows="3" placeholder="Запишите шаги решения или решите в тетради">${esc(answers[idx])}</textarea><div class="vprma6-btns"><button type="button" class="btn primary vprma6-chk" data-idx="${idx}">Сверить с образцом</button></div></div>`;

      let resHtml = '';
      if (checked[idx]) {
        const steps = t.steps.map((s) => `<li>${formatDrobHtml(s)}</li>`).join('');
        if (t.auto) {
          const ok = scores[idx] === t.points;
          resHtml = `<div class="vprma6-res ${ok ? 'vprma6-ok' : 'vprma6-err'}">
            <p><b>${ok ? 'Верно!' : 'Пока неверно.'}</b> Баллы: ${scores[idx]} из ${t.points}. Правильный ответ: <b>${formatDrobHtml(t.displayAnswer)}</b></p>
            <ol class="vprma6-steps">${steps}</ol>
            <p class="hint">Правило: ${esc(t.hint)}</p>
          </div>`;
        } else {
          resHtml = `<div class="vprma6-res vprma6-sample">
            <p><b>Образец ответа:</b> ${formatDrobHtml(t.displayAnswer)}</p>
            <ol class="vprma6-steps">${steps}</ol>
            <p class="hint">${esc(t.criteria)}</p>
            <label class="vprma6-lbl">Поставьте себе баллы:
              <select class="vprma6-self" data-idx="${idx}">
                <option value="0"${scores[idx] === 0 ? ' selected' : ''}>0 баллов</option>
                <option value="1"${scores[idx] === 1 ? ' selected' : ''}>1 балл</option>
                <option value="2"${scores[idx] === 2 ? ' selected' : ''}>2 балла</option>
              </select>
            </label>
          </div>`;
        }
      }

      return `<article class="vprma6-card" id="vm6-card-${idx}">
        <div class="vprma6-head"><h3>Задание ${esc(t.type)} <span class="vprma6-badge">${ballySlovo(t.points)}</span></h3><span class="vprma6-part">${partLabel}</span></div>
        <p class="vprma6-prompt">${formatDrobHtml(t.prompt)}</p>
        ${svg}
        ${optsHtml}
        <details class="vprma6-hint"><summary>Подсказка: какое правило вспомнить</summary><p>${esc(t.hint)}</p></details>
        ${inputHtml}
        ${resHtml}
      </article>`;
    }).join('');

    updateSummary();
  }

  function updateSummary() {
    const sum = scores.reduce((a, b) => a + b, 0);
    const doneCount = checked.filter(Boolean).length;
    const mark = ocenkaPoBallam(sum);
    const mist = collectMistakes();
    const out = q('#vm6-summary');
    out.innerHTML = `<div class="sk-itogo"><span>Набрано баллов:</span> <b>${sum} из ${META.maxPoints}</b> <span>Отметка: <b>«${mark}»</b></span></div>
      <p>Проверено заданий: ${doneCount} из ${variantTasks.length}. ${mist.length ? `Ошибки в номерах: <b>${mist.join(', ')}</b>.` : doneCount ? 'Пока без ошибок.' : 'Решайте по порядку и нажимайте «Проверить».'}</p>`;
  }

  function resetVariant(list) {
    variantTasks = list;
    answers = variantTasks.map(() => '');
    checked = variantTasks.map(() => false);
    scores = variantTasks.map(() => 0);
    timerSec = META.minutes * 60;
    const out = q('#vm6-timer-val');
    if (out) out.textContent = fmtTime(timerSec);
    renderVariant();
    renderPlan();
  }

  function renderTrain() {
    const pool = zadaniyaPoTipu(trainType);
    const t = pool[trainIdx % pool.length];
    const box = q('#vm6-train-box');
    const optsHtml = t.options
      ? `<ol class="vprma6-opts">${t.options.map((o) => `<li>${formatDrobHtml(o)}</li>`).join('')}</ol>`
      : '';
    box.innerHTML = `<p class="sk-schet">${trainTotal ? `Решено верно: ${trainOk} из ${trainTotal}` : 'Выберите номер и решите задачу'}</p>
      <article class="vprma6-card">
        <div class="vprma6-head"><h3>Задание ${esc(t.type)} · ${esc(t.title)}</h3><span class="vprma6-badge">${ballySlovo(t.points)}</span></div>
        <p class="vprma6-prompt">${formatDrobHtml(t.prompt)}</p>
        ${svgZadaniya(t)}
        ${optsHtml}
        <details class="vprma6-hint"><summary>Подсказка: какое правило вспомнить</summary><p>${esc(t.hint)}</p></details>
        <div class="vprma6-row">
          <label class="vprma6-lbl" for="vm6-train-in">Ваш ответ</label>
          <input id="vm6-train-in" class="vprma6-in" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="${t.options ? 'Номер 1–4' : 'Ответ'}">
          <button type="button" class="btn primary" id="vm6-train-chk">${t.auto ? 'Проверить' : 'Показать образец'}</button>
          <button type="button" class="btn" id="vm6-train-next">Следующая</button>
        </div>
        <div id="vm6-train-res" role="status"></div>
      </article>`;
    trainCounted = false;

    const chkBtn = q('#vm6-train-chk');
    chkBtn.onclick = () => {
      schitaem('vprma6');
      const val = q('#vm6-train-in').value;
      const resBox = q('#vm6-train-res');
      const steps = t.steps.map((s) => `<li>${formatDrobHtml(s)}</li>`).join('');
      if (t.auto) {
        const r = proveritOtvet(t, val);
        if (!trainCounted) {
          trainCounted = true;
          trainTotal += 1;
          if (r.verno) trainOk += 1;
        }
        resBox.innerHTML = `<div class="vprma6-res ${r.verno ? 'vprma6-ok' : 'vprma6-err'}">
          <p><b>${r.verno ? 'Верно!' : 'Пока нет.'}</b> Правильный ответ: <b>${formatDrobHtml(t.displayAnswer)}</b></p>
          <ol class="vprma6-steps">${steps}</ol>
        </div>`;
      } else {
        if (!trainCounted) {
          trainCounted = true;
          trainTotal += 1;
          trainOk += 1;
        }
        resBox.innerHTML = `<div class="vprma6-res vprma6-sample">
          <p><b>Образец ответа:</b> ${formatDrobHtml(t.displayAnswer)}</p>
          <ol class="vprma6-steps">${steps}</ol>
          <p class="hint">${esc(t.criteria)}</p>
        </div>`;
      }
      q('.sk-schet').textContent = `Решено верно: ${trainOk} из ${trainTotal}`;
    };

    q('#vm6-train-next').onclick = () => {
      schitaem('vprma6');
      trainIdx = (trainIdx + 1) % pool.length;
      renderTrain();
    };
  }

  function renderPlan() {
    const mist = collectMistakes();
    const chosen = Array.from(root.querySelectorAll('.vprma6-topic-chk:checked')).map((el) => el.value);
    const allWeak = [...new Set([...mist, ...chosen])];
    const dateVal = q('#vm6-date').value;
    const { daysLeft, topics, plan } = podgotovkaPoTemam(allWeak, dateVal);
    const out = q('#vm6-plan-out');
    out.innerHTML = `<p>До выбранной даты осталось <b>${daysLeft} ${sklonenie(daysLeft, 'день', 'дня', 'дней')}</b>. ${allWeak.length ? 'Отобраны темы по вашим ошибкам и отметкам.' : 'Отметьте трудные темы или решите вариант – пока показан базовый набор.'}</p>
      <p>Темы для повторения: ${topics.map((x) => `<b>№ ${esc(x.type)}</b> (${esc(x.title)})`).join(', ')}.</p>
      <ol class="vprma6-steps">${plan.map((p) => `<li><b>День ${p.day}:</b> № ${esc(p.type)} – ${esc(p.title)}. ${esc(p.note)}</li>`).join('')}</ol>`;
  }

  root.innerHTML = `<div class="vprma6-tabs" role="tablist">
    <button type="button" class="btn primary" id="vm6-tab-variant">Решить вариант</button>
    <button type="button" class="btn" id="vm6-tab-train">Тренировать один номер</button>
    <button type="button" class="btn" id="vm6-tab-plan">Что подтянуть</button>
  </div>

  <section id="vm6-pane-variant">
    <div class="vprma6-controls">
      <label class="vprma6-lbl">Вариант
        <select id="vm6-variant">
          ${VARIANTS.map((_, i) => `<option value="${i}">Вариант ${i + 1}</option>`).join('')}
        </select>
      </label>
      <button type="button" class="btn" id="vm6-new-var">Собрать новый вариант</button>
      <label class="vprma6-gal"><input type="checkbox" id="vm6-timer-on" checked><span>Таймер <b id="vm6-timer-val">${fmtTime(timerSec)}</b></span></label>
    </div>
    <div id="vm6-summary" class="sostav-otvet" role="status"></div>
    <div id="vm6-tasks"></div>
    <div class="vprma6-btns">
      <button type="button" class="btn primary" id="vm6-check-all">Проверить весь вариант</button>
      <button type="button" class="btn" id="vm6-reset">Очистить ответы</button>
    </div>
  </section>

  <section id="vm6-pane-train" hidden>
    <div class="vprma6-controls">
      <label class="vprma6-lbl">Номер задания
        <select id="vm6-train-sel">
          ${TYPE_ORDER.map((tp) => `<option value="${tp}">№ ${tp} – ${esc(taskTitle(tp))}</option>`).join('')}
        </select>
      </label>
    </div>
    <div id="vm6-train-box"></div>
  </section>

  <section id="vm6-pane-plan" hidden>
    <div class="vprma6-controls">
      <label class="vprma6-lbl">Дата вашей работы
        <input type="date" id="vm6-date" value="2027-04-20">
      </label>
    </div>
    <p class="hint">Отметьте темы, которые вызывают трудности, или сначала решите вариант – ошибки добавятся сами.</p>
    <div class="vprma6-topics">
      ${TYPE_ORDER.map((tp) => `<label class="vprma6-gal"><input type="checkbox" class="vprma6-topic-chk" value="${tp}"><span>№ ${tp} – ${esc(taskTitle(tp))}</span></label>`).join('')}
    </div>
    <div id="vm6-plan-out" class="sostav-otvet" role="status"></div>
  </section>`;

  // События вкладок
  q('#vm6-tab-variant').onclick = () => { activeTab = 'variant'; renderTabs(); };
  q('#vm6-tab-train').onclick = () => { activeTab = 'train'; renderTabs(); renderTrain(); };
  q('#vm6-tab-plan').onclick = () => { activeTab = 'plan'; renderTabs(); renderPlan(); };

  // События варианта
  q('#vm6-variant').onchange = (e) => { schitaem('vprma6'); resetVariant(gotovyyVariant(e.target.value)); };
  q('#vm6-new-var').onclick = () => { schitaem('vprma6'); resetVariant(sobratVariant()); };
  q('#vm6-reset').onclick = () => { resetVariant(variantTasks); };
  q('#vm6-timer-on').onchange = (e) => {
    timerOn = e.target.checked;
    q('#vm6-timer-val').hidden = !timerOn;
    if (timerOn) startTimer();
    else clearInterval(timerId);
  };

  q('#vm6-tasks').addEventListener('input', (e) => {
    const idx = e.target.dataset?.idx;
    if (idx === undefined) return;
    if (e.target.matches('.vprma6-in, .vprma6-area')) {
      schitaem('vprma6');
      answers[Number(idx)] = e.target.value;
    }
  });

  q('#vm6-tasks').addEventListener('change', (e) => {
    const idx = e.target.dataset?.idx;
    if (idx !== undefined && e.target.matches('.vprma6-self')) {
      scores[Number(idx)] = Number(e.target.value);
      updateSummary();
      renderPlan();
    }
  });

  q('#vm6-tasks').addEventListener('click', (e) => {
    const btn = e.target.closest('.vprma6-chk');
    if (!btn) return;
    schitaem('vprma6');
    const idx = Number(btn.dataset.idx);
    const t = variantTasks[idx];
    checked[idx] = true;
    if (t.auto) {
      scores[idx] = proveritOtvet(t, answers[idx]).bally;
    }
    renderVariant();
    renderPlan();
  });

  q('#vm6-check-all').onclick = () => {
    schitaem('vprma6');
    variantTasks.forEach((t, idx) => {
      checked[idx] = true;
      if (t.auto) scores[idx] = proveritOtvet(t, answers[idx]).bally;
    });
    renderVariant();
    renderPlan();
    q('#vm6-summary').scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  // События тренажёра по одному номеру
  q('#vm6-train-sel').onchange = (e) => {
    schitaem('vprma6');
    trainType = e.target.value;
    trainIdx = 0;
    renderTrain();
  };

  // События плана подготовки
  q('#vm6-date').onchange = () => { schitaem('vprma6'); renderPlan(); };
  q('#vm6-pane-plan').addEventListener('change', (e) => {
    if (e.target.matches('.vprma6-topic-chk')) { schitaem('vprma6'); renderPlan(); }
  });

  renderVariant();
  renderPlan();
  renderTabs();
  startTimer();
  gotovo('vprma6');
}
