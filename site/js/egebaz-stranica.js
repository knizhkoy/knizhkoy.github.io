// Страница «ЕГЭ по математике (базовый уровень, 2027 год)»: три помощника внутри #egebaz.
import { META, TASKS, TYPE_ORDER, VARIANTS } from './engine/egebaz-dannye.js';
import {
  ballySlovo, esc, formatDrobHtml, gotovyyVariant, ocenkaPoBallam,
  podgotovkaPoTemam, proveritOtvet, sklonenie, sobratVariant,
  svgZadaniya, zadaniyaPoTipu,
} from './engine/egebaz.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('egebaz');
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
  const taskTitle = (tp) => TASKS.find((t) => t.type === String(tp))?.title ?? `Задание ${tp}`;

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
      const out = q('#eb-timer-val');
      if (out) out.textContent = fmtTime(timerSec);
    }, 1000);
  }

  function renderTabs() {
    q('#eb-tab-variant').classList.toggle('primary', activeTab === 'variant');
    q('#eb-tab-train').classList.toggle('primary', activeTab === 'train');
    q('#eb-tab-plan').classList.toggle('primary', activeTab === 'plan');
    q('#eb-pane-variant').hidden = activeTab !== 'variant';
    q('#eb-pane-train').hidden = activeTab !== 'train';
    q('#eb-pane-plan').hidden = activeTab !== 'plan';
  }

  function collectMistakes() {
    const list = [];
    variantTasks.forEach((t, idx) => {
      if (checked[idx] && scores[idx] < 1) list.push(t.type);
    });
    return [...new Set(list)];
  }

  function tableHtml(t) {
    if (!t?.data?.table) return '';
    return `<div class="sk-shirokaya"><table class="sheets egebz-tbl"><tbody>${
      t.data.table.map(([a, b]) => `<tr><td><b>${esc(a)}</b></td><td>${esc(b)}</td></tr>`).join('')
    }</tbody></table></div>`;
  }

  function renderVariant() {
    const box = q('#eb-tasks');
    box.innerHTML = variantTasks.map((t, idx) => {
      const svg = svgZadaniya(t);
      const tbl = tableHtml(t);
      let resHtml = '';
      if (checked[idx]) {
        const ok = scores[idx] === 1;
        const steps = t.steps.map((s) => `<li>${formatDrobHtml(s)}</li>`).join('');
        resHtml = `<div class="egebz-res ${ok ? 'egebz-ok' : 'egebz-err'}">
          <p><b>${ok ? 'Верно!' : 'Пока неверно.'}</b> Баллы: ${scores[idx]} из 1. Правильный ответ: <b>${formatDrobHtml(t.displayAnswer)}</b></p>
          <ol class="egebz-steps">${steps}</ol>
          <p class="hint">Правило: ${esc(t.hint)}</p>
        </div>`;
      }

      return `<article class="egebz-card" id="eb-card-${idx}">
        <div class="egebz-head"><h3>Задание ${esc(t.type)} <span class="egebz-badge">1 балл</span></h3><span class="egebz-part">${esc(t.title)}</span></div>
        <p class="egebz-prompt">${formatDrobHtml(t.prompt)}</p>
        ${tbl}
        ${svg}
        <details class="egebz-hint"><summary>Подсказка: какое правило вспомнить</summary><p>${esc(t.hint)}</p></details>
        <div class="egebz-row">
          <label class="egebz-lbl" for="eb-in-${idx}">Ваш ответ</label>
          <input id="eb-in-${idx}" class="egebz-in" data-idx="${idx}" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" value="${esc(answers[idx])}" placeholder="Число, дробь или цифры">
          <button type="button" class="btn primary egebz-chk" data-idx="${idx}">Проверить</button>
        </div>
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
    const out = q('#eb-summary');
    out.innerHTML = `<div class="sk-itogo"><span>Набрано баллов:</span> <b>${sum} из ${META.maxPoints}</b> ${doneCount ? `<span>Отметка: <b>«${mark}»</b></span>` : ''}</div>
      <p>Проверено заданий: ${doneCount} из ${variantTasks.length}. ${mist.length ? `Ошибки в номерах: <b>${mist.join(', ')}</b>.` : doneCount ? 'Пока без ошибок.' : 'Решайте по порядку и нажимайте «Проверить». Шкала перевода: 0–6 – «2», 7–11 – «3», 12–16 – «4», 17–21 – «5» (по 2026 году, на 2027 год ещё не утверждено).'}</p>`;
  }

  function resetVariant(list) {
    variantTasks = list;
    answers = variantTasks.map(() => '');
    checked = variantTasks.map(() => false);
    scores = variantTasks.map(() => 0);
    timerSec = META.minutes * 60;
    const out = q('#eb-timer-val');
    if (out) out.textContent = fmtTime(timerSec);
    renderVariant();
    renderPlan();
  }

  function renderTrain() {
    const pool = zadaniyaPoTipu(trainType);
    const t = pool[trainIdx % pool.length];
    const box = q('#eb-train-box');
    box.innerHTML = `<p class="sk-schet">${trainTotal ? `Решено верно: ${trainOk} из ${trainTotal}` : 'Выберите номер и решите задачу'}</p>
      <article class="egebz-card">
        <div class="egebz-head"><h3>Задание ${esc(t.type)} · ${esc(t.title)}</h3><span class="egebz-badge">1 балл</span></div>
        <p class="egebz-prompt">${formatDrobHtml(t.prompt)}</p>
        ${tableHtml(t)}
        ${svgZadaniya(t)}
        <details class="egebz-hint"><summary>Подсказка: какое правило вспомнить</summary><p>${esc(t.hint)}</p></details>
        <div class="egebz-row">
          <label class="egebz-lbl" for="eb-train-in">Ваш ответ</label>
          <input id="eb-train-in" class="egebz-in" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Число, дробь или цифры">
          <button type="button" class="btn primary" id="eb-train-chk">Проверить</button>
          <button type="button" class="btn" id="eb-train-next">Следующая</button>
        </div>
        <div id="eb-train-res" role="status"></div>
      </article>`;
    trainCounted = false;

    q('#eb-train-chk').onclick = () => {
      schitaem('egebaz');
      const val = q('#eb-train-in').value;
      const r = proveritOtvet(t, val);
      if (!trainCounted) {
        trainCounted = true;
        trainTotal += 1;
        if (r.verno) trainOk += 1;
      }
      const steps = t.steps.map((s) => `<li>${formatDrobHtml(s)}</li>`).join('');
      q('#eb-train-res').innerHTML = `<div class="egebz-res ${r.verno ? 'egebz-ok' : 'egebz-err'}">
        <p><b>${r.verno ? 'Верно!' : 'Пока неверно.'}</b> Правильный ответ: <b>${formatDrobHtml(t.displayAnswer)}</b></p>
        <ol class="egebz-steps">${steps}</ol>
      </div>`;
      q('.sk-schet').textContent = `Решено верно: ${trainOk} из ${trainTotal}`;
    };

    q('#eb-train-next').onclick = () => {
      schitaem('egebaz');
      trainIdx = (trainIdx + 1) % pool.length;
      renderTrain();
    };
  }

  function renderPlan() {
    const mist = collectMistakes();
    const chosen = Array.from(root.querySelectorAll('.egebz-topic-chk:checked')).map((el) => el.value);
    const allWeak = [...new Set([...mist, ...chosen])];
    const targetMark = Number(q('#eb-target').value || 4);
    const dateVal = q('#eb-date').value;
    const { daysLeft, targetPoints, calendar } = podgotovkaPoTemam(allWeak, targetMark, dateVal);
    const out = q('#eb-plan-out');
    out.innerHTML = `<p>Цель: отметка <b>«${targetMark}»</b> (не меньше <b>${targetPoints} ${ballySlovo(targetPoints).split(' ')[1]}</b>). До экзамена осталось <b>${daysLeft} ${sklonenie(daysLeft, 'день', 'дня', 'дней')}</b>.</p>
      <p>${allWeak.length ? 'Подобраны номера по вашим ошибкам и отметкам.' : 'Отметьте трудные номера или решите вариант – пока показан рекомендуемый план.'}</p>
      <ol class="egebz-steps">${calendar.map((w) => `<li><b>Неделя ${w.week}:</b> ${esc(w.text)}</li>`).join('')}</ol>`;
  }

  root.innerHTML = `<div class="egebz-tabs" role="tablist">
    <button type="button" class="btn primary" id="eb-tab-variant">Решить вариант</button>
    <button type="button" class="btn" id="eb-tab-train">Тренировать один номер</button>
    <button type="button" class="btn" id="eb-tab-plan">Мой план</button>
  </div>

  <section id="eb-pane-variant">
    <div class="egebz-controls">
      <label class="egebz-lbl">Вариант
        <select id="eb-variant">
          ${VARIANTS.map((_, i) => `<option value="${i}">Вариант ${i + 1}</option>`).join('')}
        </select>
      </label>
      <button type="button" class="btn" id="eb-new-var">Собрать новый</button>
      <label class="egebz-gal"><input type="checkbox" id="eb-timer-on" checked><span>Таймер <b id="eb-timer-val">${fmtTime(timerSec)}</b></span></label>
    </div>
    <div id="eb-summary" class="sostav-otvet" role="status"></div>
    <div id="eb-tasks"></div>
    <div class="egebz-btns">
      <button type="button" class="btn primary" id="eb-check-all">Проверить весь вариант</button>
      <button type="button" class="btn" id="eb-reset">Очистить ответы</button>
    </div>
  </section>

  <section id="eb-pane-train" hidden>
    <div class="egebz-controls">
      <label class="egebz-lbl">Номер задания
        <select id="eb-train-sel">
          ${TYPE_ORDER.map((tp) => `<option value="${tp}">№ ${tp} – ${esc(taskTitle(tp))}</option>`).join('')}
        </select>
      </label>
    </div>
    <div id="eb-train-box"></div>
  </section>

  <section id="eb-pane-plan" hidden>
    <div class="egebz-controls">
      <label class="egebz-lbl">Нужная отметка
        <select id="eb-target">
          <option value="3">«3» (от 7 баллов)</option>
          <option value="4" selected>«4» (от 12 баллов)</option>
          <option value="5">«5» (от 17 баллов)</option>
        </select>
      </label>
      <label class="egebz-lbl">Дата экзамена
        <input type="date" id="eb-date" value="2027-06-01">
      </label>
    </div>
    <details class="egebz-topics-wrap">
      <summary>Отметить трудные номера (1–21)</summary>
      <div class="egebz-topics">
        ${TYPE_ORDER.map((tp) => `<label class="egebz-gal"><input type="checkbox" class="egebz-topic-chk" value="${tp}"><span>№ ${tp} – ${esc(taskTitle(tp))}</span></label>`).join('')}
      </div>
    </details>
    <div id="eb-plan-out" class="sostav-otvet" role="status"></div>
  </section>`;

  // События вкладок
  q('#eb-tab-variant').onclick = () => { activeTab = 'variant'; renderTabs(); };
  q('#eb-tab-train').onclick = () => { activeTab = 'train'; renderTabs(); renderTrain(); };
  q('#eb-tab-plan').onclick = () => { activeTab = 'plan'; renderTabs(); renderPlan(); };

  // События варианта
  q('#eb-variant').onchange = (e) => { schitaem('egebaz'); resetVariant(gotovyyVariant(e.target.value)); };
  q('#eb-new-var').onclick = () => { schitaem('egebaz'); resetVariant(sobratVariant()); };
  q('#eb-reset').onclick = () => { resetVariant(variantTasks); };
  q('#eb-timer-on').onchange = (e) => {
    timerOn = e.target.checked;
    q('#eb-timer-val').hidden = !timerOn;
    if (timerOn) startTimer();
    else clearInterval(timerId);
  };

  q('#eb-tasks').addEventListener('input', (e) => {
    const idx = e.target.dataset?.idx;
    if (idx !== undefined && e.target.matches('.egebz-in')) {
      schitaem('egebaz');
      answers[Number(idx)] = e.target.value;
    }
  });

  q('#eb-tasks').addEventListener('click', (e) => {
    const btn = e.target.closest('.egebz-chk');
    if (!btn) return;
    schitaem('egebaz');
    const idx = Number(btn.dataset.idx);
    const t = variantTasks[idx];
    checked[idx] = true;
    scores[idx] = proveritOtvet(t, answers[idx]).bally;
    renderVariant();
    renderPlan();
  });

  q('#eb-check-all').onclick = () => {
    schitaem('egebaz');
    variantTasks.forEach((t, idx) => {
      checked[idx] = true;
      scores[idx] = proveritOtvet(t, answers[idx]).bally;
    });
    renderVariant();
    renderPlan();
    q('#eb-summary').scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  // События тренажёра по одному номеру
  q('#eb-train-sel').onchange = (e) => {
    schitaem('egebaz');
    trainType = e.target.value;
    trainIdx = 0;
    renderTrain();
  };

  // События плана подготовки
  q('#eb-target').onchange = () => { schitaem('egebaz'); renderPlan(); };
  q('#eb-date').onchange = () => { schitaem('egebaz'); renderPlan(); };
  q('#eb-pane-plan').addEventListener('change', (e) => {
    if (e.target.matches('.egebz-topic-chk')) { schitaem('egebaz'); renderPlan(); }
  });

  renderVariant();
  renderPlan();
  renderTabs();
  startTimer();
  gotovo('egebaz');
}
