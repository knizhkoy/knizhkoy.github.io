// Страница «ОГЭ по физике 2027»: три помощника внутри #ogefiz.
import { META, READING_TEXT, TASKS, TYPE_ORDER, VARIANTS } from './engine/ogefiz-dannye.js';
import {
  ballySlovo, esc, formatFizHtml, gotovyyVariant, ocenkaPoBallam,
  podgotovkaPoTemam, proveritOtvet, sklonenie, sobratVariant,
  svgZadaniya, uslovieHtml, zadaniyaPoTipu,
} from './engine/ogefiz.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('ogefiz');
if (root) {
  let variantTasks = gotovyyVariant(0);
  let answers = variantTasks.map(() => '');
  let checked = variantTasks.map(() => false);
  let scores = variantTasks.map(() => 0);
  let timerOn = false;
  let timerSec = META.minutes * 60;
  let timerId = null;
  let activeTab = 'variant';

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
      const out = q('#of-timer-val');
      if (out) out.textContent = fmtTime(timerSec);
    }, 1000);
  }

  function renderTabs() {
    q('#of-tab-variant').classList.toggle('primary', activeTab === 'variant');
    q('#of-tab-train').classList.toggle('primary', activeTab === 'train');
    q('#of-tab-plan').classList.toggle('primary', activeTab === 'plan');
    q('#of-pane-variant').hidden = activeTab !== 'variant';
    q('#of-pane-train').hidden = activeTab !== 'train';
    q('#of-pane-plan').hidden = activeTab !== 'plan';
  }

  function collectMistakes() {
    const list = [];
    variantTasks.forEach((t, idx) => {
      if (checked[idx] && scores[idx] < t.maxPoints) list.push(t.type);
    });
    return [...new Set(list)];
  }

  function renderVariant() {
    const box = q('#of-tasks');
    box.innerHTML = variantTasks.map((t, idx) => {
      const svg = svgZadaniya(t);
      const isOpen = t.part === 2;
      const readBox = t.type === '18'
        ? `<details class="ogefz-hint"><summary>Текст к заданию 18</summary><div class="ogefz-text-box">${esc(READING_TEXT).replace(/\n/g, '<br>')}</div></details>`
        : '';

      let resHtml = '';
      if (checked[idx]) {
        const steps = t.steps.map((s) => `<li>${formatFizHtml(s)}</li>`).join('');
        if (isOpen) {
          const crit = (t.criteria ?? []).map((c) => `<li>${esc(c)}</li>`).join('');
          resHtml = `<div class="ogefz-res ogefz-part-ok">
            <p><b>Часть 2 (самопроверка).</b> Вы поставили: <b>${scores[idx]} из ${t.maxPoints}</b>.</p>
            <ol class="ogefz-steps">${steps}</ol>
            ${crit ? `<p class="hint">Критерии: </p><ul class="ogefz-steps">${crit}</ul>` : ''}
          </div>`;
        } else {
          const ok = scores[idx] === t.maxPoints;
          const cls = ok ? 'ogefz-ok' : scores[idx] > 0 ? 'ogefz-part-ok' : 'ogefz-err';
          resHtml = `<div class="ogefz-res ${cls}">
            <p><b>${ok ? 'Верно!' : scores[idx] > 0 ? 'Частично верно.' : 'Пока неверно.'}</b> Баллы: ${scores[idx]} из ${t.maxPoints}. Правильный ответ: <b>${formatFizHtml(t.displayAnswer)}</b></p>
            <ol class="ogefz-steps">${steps}</ol>
            
          </div>`;
        }
      }

      const inputBlock = isOpen
        ? `<div class="ogefz-self">
            <label class="ogefz-lbl" for="of-self-${idx}">Ваши баллы (0–${t.maxPoints})</label>
            <select id="of-self-${idx}" class="ogefz-self-sel" data-idx="${idx}">
              ${Array.from({ length: t.maxPoints + 1 }, (_, k) => `<option value="${k}"${scores[idx] === k ? ' selected' : ''}>${ballySlovo(k)}</option>`).join('')}
            </select>
            <button type="button" class="btn ogefz-chk" data-idx="${idx}">Показать решение</button>
          </div>`
        : `<div class="ogefz-row">
            <label class="ogefz-lbl" for="of-in-${idx}">Ваш ответ</label>
            <input id="of-in-${idx}" class="ogefz-in" data-idx="${idx}" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" value="${esc(answers[idx])}" placeholder="Число или цифры">
            <button type="button" class="btn primary ogefz-chk" data-idx="${idx}">Проверить</button>
          </div>`;

      return `<article class="ogefz-card" id="of-card-${idx}">
        <div class="ogefz-head">
          <h3>Задание ${esc(t.type)} <span class="ogefz-badge">${ballySlovo(t.maxPoints)}</span></h3>
          <span class="ogefz-part">Часть ${t.part} · ${esc(t.title)}</span>
        </div>
        ${readBox}
        <p class="ogefz-prompt">${uslovieHtml(t.prompt)}</p>
        ${svg}
        <details class="ogefz-hint"><summary>Подсказка</summary><p>${esc(t.hint)}</p></details>
        ${inputBlock}
        ${resHtml}
      </article>`;
    }).join('');

    updateSummary();
  }

  function updateSummary() {
    const sum = scores.reduce((a, b) => a + b, 0);
    const doneCount = checked.filter(Boolean).length;
    const mist = collectMistakes();
    const out = q('#of-summary');
    if (!doneCount) {
      out.innerHTML = `<p>В варианте 22 задания: часть 1 (1–16, максимум 23 балла) и часть 2 (17–22, максимум 16 баллов). Всего <b>${META.maxPoints} ${sklonenie(META.maxPoints, 'балл', 'балла', 'баллов')}</b>, время 180 минут.</p>
        <p>Шкала перевода (${META.scaleNote}): 0–9 – «2», 10–19 – «3», 20–29 – «4», 30–39 – «5». Отметка появится, когда проверите все задания.</p>`;
      return;
    }
    out.innerHTML = `<div class="sk-itogo"><span>Набрано:</span> <b>${sum} из ${META.maxPoints}</b> ${doneCount === variantTasks.length ? `<span>Отметка: <b>«${ocenkaPoBallam(sum)}»</b></span>` : ''}</div>
      <p>Проверено заданий: ${doneCount} из ${variantTasks.length}. ${mist.length ? `Повторите номера: <b>${mist.join(', ')}</b>.` : 'Пока без ошибок.'}${doneCount < variantTasks.length ? ' Отметка появится, когда проверите все.' : ''}</p>`;
  }

  function resetVariant(list) {
    variantTasks = list;
    answers = variantTasks.map(() => '');
    checked = variantTasks.map(() => false);
    scores = variantTasks.map(() => 0);
    timerSec = META.minutes * 60;
    const out = q('#of-timer-val');
    if (out) out.textContent = fmtTime(timerSec);
    renderVariant();
    renderPlan();
  }

  function renderTrain() {
    const pool = zadaniyaPoTipu(trainType);
    const t = pool[trainIdx % pool.length];
    const isOpen = t.part === 2;
    const readBox = t.type === '18'
      ? `<details class="ogefz-hint"><summary>Текст к заданию 18</summary><div class="ogefz-text-box">${esc(READING_TEXT).replace(/\n/g, '<br>')}</div></details>`
      : '';
    const box = q('#of-train-box');
    box.innerHTML = `<p class="sk-schet">${trainTotal ? `Решено верно: ${trainOk} из ${trainTotal}` : 'Выберите номер и решите задачу'}</p>
      <article class="ogefz-card">
        <div class="ogefz-head">
          <h3>Задание ${esc(t.type)} · ${esc(t.title)}</h3>
          <span class="ogefz-badge">${ballySlovo(t.maxPoints)}</span>
        </div>
        ${readBox}
        <p class="ogefz-prompt">${uslovieHtml(t.prompt)}</p>
        ${svgZadaniya(t)}
        <details class="ogefz-hint"><summary>Подсказка</summary><p>${esc(t.hint)}</p></details>
        <div class="ogefz-row">
          ${isOpen ? '' : '<label class="ogefz-lbl" for="of-train-in">Ваш ответ</label><input id="of-train-in" class="ogefz-in" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Число или цифры">'}
          <button type="button" class="btn primary" id="of-train-chk">${isOpen ? 'Показать решение' : 'Проверить'}</button>
          <button type="button" class="btn" id="of-train-next">Следующая</button>
        </div>
        <div id="of-train-res" role="status"></div>
      </article>`;
    trainCounted = false;

    q('#of-train-chk').onclick = () => {
      schitaem('ogefiz');
      const steps = t.steps.map((s) => `<li>${formatFizHtml(s)}</li>`).join('');
      if (isOpen) {
        const crit = (t.criteria ?? []).map((c) => `<li>${esc(c)}</li>`).join('');
        q('#of-train-res').innerHTML = `<div class="ogefz-res ogefz-part-ok">
          <p><b>Часть 2 (самопроверка, до ${t.maxPoints} баллов).</b></p>
          <ol class="ogefz-steps">${steps}</ol>
          ${crit ? `<ul class="ogefz-steps">${crit}</ul>` : ''}
        </div>`;
        return;
      }
      const val = q('#of-train-in').value;
      const r = proveritOtvet(t, val);
      if (!trainCounted) {
        trainCounted = true;
        trainTotal += 1;
        if (r.verno) trainOk += 1;
      }
      q('#of-train-res').innerHTML = `<div class="ogefz-res ${r.verno ? 'ogefz-ok' : r.bally > 0 ? 'ogefz-part-ok' : 'ogefz-err'}">
        <p><b>${r.verno ? 'Верно!' : r.bally > 0 ? 'Частично верно.' : 'Пока неверно.'}</b> Баллы: ${r.bally} из ${t.maxPoints}. Ответ: <b>${formatFizHtml(t.displayAnswer)}</b></p>
        <ol class="ogefz-steps">${steps}</ol>
      </div>`;
      q('.sk-schet').textContent = `Решено верно: ${trainOk} из ${trainTotal}`;
    };

    q('#of-train-next').onclick = () => {
      schitaem('ogefiz');
      trainIdx = (trainIdx + 1) % pool.length;
      renderTrain();
    };
  }

  function renderPlan() {
    const mist = collectMistakes();
    const chosen = Array.from(root.querySelectorAll('.ogefz-topic-chk:checked')).map((el) => el.value);
    const allWeak = [...new Set([...mist, ...chosen])];
    const targetMode = q('#of-target').value || '4';
    const dateVal = q('#of-date').value;
    const { daysLeft, targetPoints, calendar } = podgotovkaPoTemam(allWeak, targetMode, dateVal);
    const label = targetMode === 'profile' ? 'профильный класс' : `отметка «${targetMode}»`;
    const out = q('#of-plan-out');
    out.innerHTML = `<p>Цель: <b>${label}</b> (не меньше <b>${ballySlovo(targetPoints)}</b> из 39). До экзамена осталось <b>${daysLeft} ${sklonenie(daysLeft, 'день', 'дня', 'дней')}</b>.</p>
      <p>${allWeak.length ? 'План составлен по вашим ошибкам и отмеченным номерам.' : 'Отметьте сложные номера или решите вариант – пока показан базовый маршрут.'}</p>
      <ol class="ogefz-steps">${calendar.map((w) => `<li><b>Неделя ${w.week}:</b> ${esc(w.text)}</li>`).join('')}</ol>`;
  }

  root.innerHTML = `<div class="ogefz-tabs" role="tablist">
    <button type="button" class="btn primary" id="of-tab-variant">Решить вариант</button>
    <button type="button" class="btn" id="of-tab-train">Тренировать один номер</button>
    <button type="button" class="btn" id="of-tab-plan">Мой план</button>
  </div>

  <section id="of-pane-variant">
    <div class="ogefz-controls">
      <label class="ogefz-lbl">Вариант
        <select id="of-variant">
          ${VARIANTS.map((_, i) => `<option value="${i}">Вариант ${i + 1}</option>`).join('')}
        </select>
      </label>
      <button type="button" class="btn" id="of-new-var">Собрать новый</button>
      <label class="ogefz-gal"><input type="checkbox" id="of-timer-on"><span>Таймер <b id="of-timer-val">${fmtTime(timerSec)}</b></span></label>
    </div>
    <div id="of-summary" class="sostav-otvet" role="status"></div>
    <div id="of-tasks"></div>
    <div class="ogefz-btns">
      <button type="button" class="btn primary" id="of-check-all">Проверить весь вариант</button>
      <button type="button" class="btn" id="of-reset">Очистить ответы</button>
    </div>
  </section>

  <section id="of-pane-train" hidden>
    <div class="ogefz-controls">
      <label class="ogefz-lbl">Номер задания
        <select id="of-train-sel">
          ${TYPE_ORDER.map((tp) => `<option value="${tp}">№ ${tp} – ${esc(taskTitle(tp))}</option>`).join('')}
        </select>
      </label>
    </div>
    <div id="of-train-box"></div>
  </section>

  <section id="of-pane-plan" hidden>
    <div class="ogefz-controls">
      <label class="ogefz-lbl">Нужная цель
        <select id="of-target">
          <option value="3">«3» (от 10 баллов)</option>
          <option value="4" selected>«4» (от 20 баллов)</option>
          <option value="profile">Профильный класс (от 26 баллов)</option>
          <option value="5">«5» (от 30 баллов)</option>
        </select>
      </label>
      <label class="ogefz-lbl">Дата экзамена (8 или 16 июня)
        <input type="date" id="of-date" value="2027-06-08">
      </label>
    </div>
    <details class="ogefz-topics-wrap">
      <summary>Отметить трудные номера (1–22)</summary>
      <div class="ogefz-topics">
        ${TYPE_ORDER.map((tp) => `<label class="ogefz-gal"><input type="checkbox" class="ogefz-topic-chk" value="${tp}"><span>№ ${tp} – ${esc(taskTitle(tp))}</span></label>`).join('')}
      </div>
    </details>
    <div id="of-plan-out" class="sostav-otvet" role="status"></div>
  </section>`;

  q('#of-tab-variant').onclick = () => { activeTab = 'variant'; renderTabs(); };
  q('#of-tab-train').onclick = () => { activeTab = 'train'; renderTabs(); renderTrain(); };
  q('#of-tab-plan').onclick = () => { activeTab = 'plan'; renderTabs(); renderPlan(); };

  q('#of-variant').onchange = (e) => { schitaem('ogefiz'); resetVariant(gotovyyVariant(e.target.value)); };
  q('#of-new-var').onclick = () => { schitaem('ogefiz'); resetVariant(sobratVariant()); };
  q('#of-reset').onclick = () => { resetVariant(variantTasks); };
  q('#of-timer-on').onchange = (e) => {
    timerOn = e.target.checked;
    q('#of-timer-val').hidden = !timerOn;
    if (timerOn) startTimer();
    else clearInterval(timerId);
  };

  q('#of-tasks').addEventListener('input', (e) => {
    const idx = e.target.dataset?.idx;
    if (idx !== undefined && e.target.matches('.ogefz-in')) {
      schitaem('ogefiz');
      answers[Number(idx)] = e.target.value;
    }
  });

  q('#of-tasks').addEventListener('change', (e) => {
    const idx = e.target.dataset?.idx;
    if (idx !== undefined && e.target.matches('.ogefz-self-sel')) {
      schitaem('ogefiz');
      scores[Number(idx)] = Number(e.target.value);
      if (checked[Number(idx)]) renderVariant();
      renderPlan();
    }
  });

  q('#of-tasks').addEventListener('click', (e) => {
    const btn = e.target.closest('.ogefz-chk');
    if (!btn) return;
    schitaem('ogefiz');
    const idx = Number(btn.dataset.idx);
    const t = variantTasks[idx];
    checked[idx] = true;
    if (t.part !== 2) {
      scores[idx] = proveritOtvet(t, answers[idx]).bally;
    }
    renderVariant();
    renderPlan();
  });

  q('#of-check-all').onclick = () => {
    schitaem('ogefiz');
    variantTasks.forEach((t, idx) => {
      checked[idx] = true;
      if (t.part !== 2) scores[idx] = proveritOtvet(t, answers[idx]).bally;
    });
    renderVariant();
    renderPlan();
    q('#of-summary').scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  q('#of-train-sel').onchange = (e) => {
    schitaem('ogefiz');
    trainType = e.target.value;
    trainIdx = 0;
    renderTrain();
  };

  q('#of-target').onchange = () => { schitaem('ogefiz'); renderPlan(); };
  q('#of-date').onchange = () => { schitaem('ogefiz'); renderPlan(); };
  q('#of-pane-plan').addEventListener('change', (e) => {
    if (e.target.matches('.ogefz-topic-chk')) { schitaem('ogefiz'); renderPlan(); }
  });

  renderTabs();
  renderVariant();
  renderPlan();
  startTimer();
  gotovo('ogefiz');
}
