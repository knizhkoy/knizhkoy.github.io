// Страница «ВПР по биологии 8 класс 2027»: три помощника внутри #vprbio8.
import { META, SUB_ORDER, TASKS, VARIANTS } from './engine/vprbio8-dannye.js';
import {
  ballySlovo, esc, formatBioHtml, gotovyyVariant, ocenkaPoBallam,
  podgotovkaPoTemam, proveritOtvet, sklonenie, sobratVariant,
  svgZadaniya, uslovieHtml, zadaniyaPoTipu,
} from './engine/vprbio8.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('vprbio8');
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
      const out = q('#vb8-timer-val');
      if (out) out.textContent = fmtTime(timerSec);
    }, 1000);
  }

  function renderTabs() {
    q('#vb8-tab-variant').classList.toggle('primary', activeTab === 'variant');
    q('#vb8-tab-train').classList.toggle('primary', activeTab === 'train');
    q('#vb8-tab-plan').classList.toggle('primary', activeTab === 'plan');
    q('#vb8-pane-variant').hidden = activeTab !== 'variant';
    q('#vb8-pane-train').hidden = activeTab !== 'train';
    q('#vb8-pane-plan').hidden = activeTab !== 'plan';
  }

  function collectMistakes() {
    const list = [];
    variantTasks.forEach((t, idx) => {
      if (checked[idx] && scores[idx] < t.maxPoints) list.push(t.type);
    });
    return [...new Set(list)];
  }

  function optionsHtml(t) {
    if (!t.options || !t.options.length) return '';
    return `<ol class="vbvos-opts">${t.options.map((opt) => `<li>${esc(opt)}</li>`).join('')}</ol>`;
  }

  function renderVariant() {
    const box = q('#vb8-tasks');
    box.innerHTML = variantTasks.map((t, idx) => {
      const svg = svgZadaniya(t);
      const isOpen = t.kind === 'open';
      const partLabel = t.part === 1 ? 'Часть 1' : 'Часть 2';
      const partialNote = t.partial ? ' · 2/1/0' : '';

      let resHtml = '';
      if (checked[idx]) {
        const steps = t.steps.map((s) => `<li>${formatBioHtml(s)}</li>`).join('');
        if (isOpen) {
          const crit = (t.criteria ?? []).map((c) => `<li>${esc(c)}</li>`).join('');
          resHtml = `<div class="vbvos-res vbvos-part-ok">
            <p><b>Самопроверка.</b> Вы поставили: <b>${scores[idx]} из ${t.maxPoints}</b>.</p>
            <ol class="vbvos-steps">${steps}</ol>
            ${crit ? `<p class="hint">Критерии оценивания:</p><ul class="vbvos-steps">${crit}</ul>` : ''}
          </div>`;
        } else {
          const ok = scores[idx] === t.maxPoints;
          const cls = ok ? 'vbvos-ok' : scores[idx] > 0 ? 'vbvos-part-ok' : 'vbvos-err';
          resHtml = `<div class="vbvos-res ${cls}">
            <p><b>${ok ? 'Верно!' : scores[idx] > 0 ? 'Частично верно.' : 'Пока неверно.'}</b> Баллы: ${scores[idx]} из ${t.maxPoints}. Ответ: <b>${formatBioHtml(t.displayAnswer)}</b></p>
            <ol class="vbvos-steps">${steps}</ol>
          </div>`;
        }
      }

      const inputBlock = isOpen
        ? `<div class="vbvos-self">
            <label class="vbvos-lbl" for="vb8-self-${idx}">Ваши баллы (0–${t.maxPoints})</label>
            <select id="vb8-self-${idx}" class="vbvos-self-sel" data-idx="${idx}">
              ${Array.from({ length: t.maxPoints + 1 }, (_, k) => `<option value="${k}"${scores[idx] === k ? ' selected' : ''}>${ballySlovo(k)}</option>`).join('')}
            </select>
            <button type="button" class="btn vbvos-chk" data-idx="${idx}">Показать ответ</button>
          </div>`
        : `<div class="vbvos-row">
            <label class="vbvos-lbl" for="vb8-in-${idx}">Ваш ответ</label>
            <input id="vb8-in-${idx}" class="vbvos-in" data-idx="${idx}" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" value="${esc(answers[idx])}" placeholder="${t.kind === 'choice' ? 'Цифра 1–4' : t.kind === 'num' ? 'Число' : 'Цифры или слово'}">
            <button type="button" class="btn primary vbvos-chk" data-idx="${idx}">Проверить</button>
          </div>`;

      return `<article class="vbvos-card" id="vb8-card-${idx}">
        <div class="vbvos-head">
          <h3>Задание ${esc(t.type)} <span class="vbvos-badge">${ballySlovo(t.maxPoints)}${partialNote}</span></h3>
          <span class="vbvos-part">${partLabel} · ${esc(t.title)}</span>
        </div>
        <div class="vbvos-prompt">${uslovieHtml(t.prompt)}</div>
        ${optionsHtml(t)}
        ${svg}
        <details class="vbvos-hint"><summary>Подсказка</summary><p>${esc(t.hint)}</p></details>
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
    const out = q('#vb8-summary');
    if (!doneCount) {
      out.innerHTML = `<p>В варианте 17 заданий (28 полей ответа): часть 1 (1–9, 45 минут, максимум 23 балла) и часть 2 (10–17, 45 минут, максимум 22 балла). Всего <b>${META.maxPoints} ${sklonenie(META.maxPoints, 'балл', 'балла', 'баллов')}</b>.</p>
        <p>Шкала перевода (${META.scaleNote}): 0–12 – «2», 13–24 – «3», 25–35 – «4», 36–45 – «5». Отметка появится, когда проверите все задания.</p>`;
      return;
    }
    out.innerHTML = `<div class="sk-itogo"><span>Набрано:</span> <b>${sum} из ${META.maxPoints}</b> ${doneCount === variantTasks.length ? `<span>Отметка: <b>«${ocenkaPoBallam(sum)}»</b></span>` : ''}</div>
      <p>Проверено полей: ${doneCount} из ${variantTasks.length}. ${mist.length ? `Повторите номера: <b>${mist.join(', ')}</b>.` : 'Пока без ошибок.'}${doneCount < variantTasks.length ? ' Отметка появится, когда проверите все.' : ''}</p>`;
  }

  function resetVariant(list) {
    variantTasks = list;
    answers = variantTasks.map(() => '');
    checked = variantTasks.map(() => false);
    scores = variantTasks.map(() => 0);
    timerSec = META.minutes * 60;
    const out = q('#vb8-timer-val');
    if (out) out.textContent = fmtTime(timerSec);
    renderVariant();
    renderPlan();
  }

  function renderTrain() {
    const pool = zadaniyaPoTipu(trainType);
    const t = pool[trainIdx % pool.length];
    const isOpen = t.kind === 'open';
    const box = q('#vb8-train-box');
    box.innerHTML = `<p class="sk-schet">${trainTotal ? `Решено верно: ${trainOk} из ${trainTotal}` : 'Выберите номер и решите задание'}</p>
      <article class="vbvos-card">
        <div class="vbvos-head">
          <h3>Задание ${esc(t.type)} · ${esc(t.title)}</h3>
          <span class="vbvos-badge">${ballySlovo(t.maxPoints)}</span>
        </div>
        <div class="vbvos-prompt">${uslovieHtml(t.prompt)}</div>
        ${optionsHtml(t)}
        ${svgZadaniya(t)}
        <details class="vbvos-hint"><summary>Подсказка</summary><p>${esc(t.hint)}</p></details>
        <div class="vbvos-row">
          ${isOpen ? '' : '<label class="vbvos-lbl" for="vb8-train-in">Ваш ответ</label><input id="vb8-train-in" class="vbvos-in" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Цифры или слово">'}
          <button type="button" class="btn primary" id="vb8-train-chk">${isOpen ? 'Показать ответ' : 'Проверить'}</button>
          <button type="button" class="btn" id="vb8-train-next">Следующее</button>
        </div>
        <div id="vb8-train-res" role="status"></div>
      </article>`;
    trainCounted = false;

    q('#vb8-train-chk').onclick = () => {
      schitaem('vprbio8');
      const steps = t.steps.map((s) => `<li>${formatBioHtml(s)}</li>`).join('');
      if (isOpen) {
        const crit = (t.criteria ?? []).map((c) => `<li>${esc(c)}</li>`).join('');
        q('#vb8-train-res').innerHTML = `<div class="vbvos-res vbvos-part-ok">
          <p><b>Самопроверка (до ${ballySlovo(t.maxPoints)}).</b></p>
          <ol class="vbvos-steps">${steps}</ol>
          ${crit ? `<ul class="vbvos-steps">${crit}</ul>` : ''}
        </div>`;
        return;
      }
      const val = q('#vb8-train-in').value;
      const r = proveritOtvet(t, val);
      if (!trainCounted) {
        trainCounted = true;
        trainTotal += 1;
        if (r.verno) trainOk += 1;
      }
      q('#vb8-train-res').innerHTML = `<div class="vbvos-res ${r.verno ? 'vbvos-ok' : r.bally > 0 ? 'vbvos-part-ok' : 'vbvos-err'}">
        <p><b>${r.verno ? 'Верно!' : r.bally > 0 ? 'Частично верно.' : 'Пока неверно.'}</b> Баллы: ${r.bally} из ${t.maxPoints}. Ответ: <b>${formatBioHtml(t.displayAnswer)}</b></p>
        <ol class="vbvos-steps">${steps}</ol>
      </div>`;
      q('.sk-schet').textContent = `Решено верно: ${trainOk} из ${trainTotal}`;
    };

    q('#vb8-train-next').onclick = () => {
      schitaem('vprbio8');
      trainIdx = (trainIdx + 1) % pool.length;
      renderTrain();
    };
  }

  function renderPlan() {
    const mist = collectMistakes();
    const chosen = Array.from(root.querySelectorAll('.vbvos-topic-chk:checked')).map((el) => el.value);
    const allWeak = [...new Set([...mist, ...chosen])];
    const targetMode = q('#vb8-target').value || '4';
    const dateVal = q('#vb8-date').value;
    const { daysLeft, targetPoints, potentialPoints, calendar } = podgotovkaPoTemam(allWeak, targetMode, dateVal);
    const out = q('#vb8-plan-out');
    out.innerHTML = `<p>Цель: <b>отметка «${targetMode}»</b> (не меньше <b>${ballySlovo(targetPoints)}</b> из 45). До работы осталось <b>${daysLeft} ${sklonenie(daysLeft, 'день', 'дня', 'дней')}</b>.</p>
      <p>${allWeak.length ? `Отмеченные номера дают до <b>${ballySlovo(potentialPoints)}</b>.` : 'Отметьте сложные номера или решите вариант – пока показан общий план.'}</p>
      <ol class="vbvos-steps">${calendar.map((w) => `<li><b>${esc(w.label)}:</b> ${esc(w.text)}</li>`).join('')}</ol>`;
  }

  root.innerHTML = `<div class="vbvos-tabs" role="tablist">
    <button type="button" class="btn primary" id="vb8-tab-variant">Решить вариант</button>
    <button type="button" class="btn" id="vb8-tab-train">Тренировать один номер</button>
    <button type="button" class="btn" id="vb8-tab-plan">Мой план</button>
  </div>

  <section id="vb8-pane-variant">
    <div class="vbvos-controls">
      <label class="vbvos-lbl">Вариант
        <select id="vb8-variant">
          ${VARIANTS.map((_, i) => `<option value="${i}">Вариант ${i + 1}</option>`).join('')}
        </select>
      </label>
      <button type="button" class="btn" id="vb8-new-var">Собрать новый</button>
      <label class="vbvos-gal"><input type="checkbox" id="vb8-timer-on"><span>Таймер <b id="vb8-timer-val" hidden>${fmtTime(timerSec)}</b></span></label>
    </div>
    <div id="vb8-summary" class="sostav-otvet" role="status"></div>
    <div id="vb8-tasks"></div>
    <div class="vbvos-btns">
      <button type="button" class="btn primary" id="vb8-check-all">Проверить весь вариант</button>
      <button type="button" class="btn" id="vb8-reset">Очистить ответы</button>
    </div>
  </section>

  <section id="vb8-pane-train" hidden>
    <div class="vbvos-controls">
      <label class="vbvos-lbl">Номер задания
        <select id="vb8-train-sel">
          ${SUB_ORDER.map((tp) => `<option value="${tp}">№ ${tp} – ${esc(taskTitle(tp))}</option>`).join('')}
        </select>
      </label>
    </div>
    <div id="vb8-train-box"></div>
  </section>

  <section id="vb8-pane-plan" hidden>
    <div class="vbvos-controls">
      <label class="vbvos-lbl">Нужная отметка
        <select id="vb8-target">
          <option value="3">«3» (от 13 баллов)</option>
          <option value="4" selected>«4» (от 25 баллов)</option>
          <option value="5">«5» (от 36 баллов)</option>
        </select>
      </label>
      <label class="vbvos-lbl">Дата работы
        <input type="date" id="vb8-date" value="2027-04-15">
      </label>
    </div>
    <details class="vbvos-topics-wrap">
      <summary>Отметить трудные номера (1–17)</summary>
      <div class="vbvos-topics">
        ${SUB_ORDER.map((tp) => `<label class="vbvos-gal"><input type="checkbox" class="vbvos-topic-chk" value="${tp}"><span>№ ${tp} – ${esc(taskTitle(tp))}</span></label>`).join('')}
      </div>
    </details>
    <div id="vb8-plan-out" class="sostav-otvet" role="status"></div>
  </section>`;

  q('#vb8-tab-variant').onclick = () => { activeTab = 'variant'; renderTabs(); };
  q('#vb8-tab-train').onclick = () => { activeTab = 'train'; renderTabs(); renderTrain(); };
  q('#vb8-tab-plan').onclick = () => { activeTab = 'plan'; renderTabs(); renderPlan(); };

  q('#vb8-variant').onchange = (e) => { schitaem('vprbio8'); resetVariant(gotovyyVariant(e.target.value)); };
  q('#vb8-new-var').onclick = () => { schitaem('vprbio8'); resetVariant(sobratVariant()); };
  q('#vb8-reset').onclick = () => { resetVariant(variantTasks); };
  q('#vb8-timer-on').onchange = (e) => {
    timerOn = e.target.checked;
    q('#vb8-timer-val').hidden = !timerOn;
    if (timerOn) startTimer();
    else clearInterval(timerId);
  };

  q('#vb8-tasks').addEventListener('input', (e) => {
    const idx = e.target.dataset?.idx;
    if (idx !== undefined && e.target.matches('.vbvos-in')) {
      schitaem('vprbio8');
      answers[Number(idx)] = e.target.value;
    }
  });

  q('#vb8-tasks').addEventListener('change', (e) => {
    const idx = e.target.dataset?.idx;
    if (idx !== undefined && e.target.matches('.vbvos-self-sel')) {
      schitaem('vprbio8');
      scores[Number(idx)] = Number(e.target.value);
      if (checked[Number(idx)]) renderVariant();
      renderPlan();
    }
  });

  q('#vb8-tasks').addEventListener('click', (e) => {
    const btn = e.target.closest('.vbvos-chk');
    if (!btn) return;
    schitaem('vprbio8');
    const idx = Number(btn.dataset.idx);
    const t = variantTasks[idx];
    checked[idx] = true;
    if (t.kind !== 'open') {
      scores[idx] = proveritOtvet(t, answers[idx]).bally;
    }
    renderVariant();
    renderPlan();
  });

  q('#vb8-check-all').onclick = () => {
    schitaem('vprbio8');
    variantTasks.forEach((t, idx) => {
      checked[idx] = true;
      if (t.kind !== 'open') scores[idx] = proveritOtvet(t, answers[idx]).bally;
    });
    renderVariant();
    renderPlan();
    q('#vb8-summary').scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  q('#vb8-train-sel').onchange = (e) => {
    schitaem('vprbio8');
    trainType = e.target.value;
    trainIdx = 0;
    renderTrain();
  };

  q('#vb8-target').onchange = () => { schitaem('vprbio8'); renderPlan(); };
  q('#vb8-date').onchange = () => { schitaem('vprbio8'); renderPlan(); };
  q('#vb8-pane-plan').addEventListener('change', (e) => {
    if (e.target.matches('.vbvos-topic-chk')) { schitaem('vprbio8'); renderPlan(); }
  });

  renderTabs();
  renderVariant();
  renderPlan();
  startTimer();
  gotovo('vprbio8');
}
