// Страница «ВПР по информатике 7 класс 2027»: три помощника внутри #vprinf7.
import { META, TASKS, TYPE_ORDER, VARIANTS } from './engine/vprinf7-dannye.js';
import {
  ballySlovo, esc, formatInfHtml, gotovyyVariant, ocenkaPoBallam,
  podgotovkaPoTemam, proveritOtvet, sklonenie, sobratVariant,
  svgZadaniya, uslovieHtml, zadaniyaPoTipu,
} from './engine/vprinf7.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('vprinf7');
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
      const out = q('#vf7-timer-val');
      if (out) out.textContent = fmtTime(timerSec);
    }, 1000);
  }

  function renderTabs() {
    q('#vf7-tab-variant').classList.toggle('primary', activeTab === 'variant');
    q('#vf7-tab-train').classList.toggle('primary', activeTab === 'train');
    q('#vf7-tab-plan').classList.toggle('primary', activeTab === 'plan');
    q('#vf7-pane-variant').hidden = activeTab !== 'variant';
    q('#vf7-pane-train').hidden = activeTab !== 'train';
    q('#vf7-pane-plan').hidden = activeTab !== 'plan';
  }

  function collectMistakes() {
    const list = [];
    variantTasks.forEach((t, idx) => {
      if (checked[idx] && scores[idx] < t.maxPoints) list.push(t.type);
    });
    return [...new Set(list)];
  }

  function renderVariant() {
    const box = q('#vf7-tasks');
    box.innerHTML = variantTasks.map((t, idx) => {
      const svg = svgZadaniya(t);
      const isOpen = t.kind === 'open';

      let resHtml = '';
      if (checked[idx]) {
        const steps = t.steps.map((s) => `<li>${formatInfHtml(s)}</li>`).join('');
        if (isOpen) {
          const crit = (t.criteria ?? []).map((c) => `<li>${esc(c)}</li>`).join('');
          resHtml = `<div class="vfsem-res vfsem-part">
            <p><b>Часть 2 (самооценка).</b> Вы поставили: <b>${ballySlovo(scores[idx])} из ${t.maxPoints}</b>.</p>
            <p><b>Образец ответа:</b> ${formatInfHtml(t.displayAnswer)}</p>
            <ol class="vfsem-steps">${steps}</ol>
            ${crit ? `<p class="hint">Критерии оценивания:</p><ul class="vfsem-steps">${crit}</ul>` : ''}
          </div>`;
        } else {
          const ok = scores[idx] === t.maxPoints;
          const cls = ok ? 'vfsem-ok' : scores[idx] > 0 ? 'vfsem-part' : 'vfsem-err';
          resHtml = `<div class="vfsem-res ${cls}">
            <p><b>${ok ? 'Верно!' : scores[idx] > 0 ? 'Частично верно.' : 'Пока неверно.'}</b> Баллы: ${scores[idx]} из ${t.maxPoints}. Правильный ответ: <b>${formatInfHtml(t.displayAnswer)}</b></p>
            <ol class="vfsem-steps">${steps}</ol>
          </div>`;
        }
      }

      const inputBlock = isOpen
        ? `<div class="vfsem-self">
            <label class="vfsem-lbl" for="vf7-self-${idx}">Ваши баллы (0–${t.maxPoints})</label>
            <select id="vf7-self-${idx}" class="vfsem-self-sel" data-idx="${idx}">
              ${Array.from({ length: t.maxPoints + 1 }, (_, k) => `<option value="${k}"${scores[idx] === k ? ' selected' : ''}>${ballySlovo(k)}</option>`).join('')}
            </select>
            <button type="button" class="btn vfsem-chk" data-idx="${idx}">Показать образец</button>
          </div>`
        : `<div class="vfsem-row">
            <label class="vfsem-lbl" for="vf7-in-${idx}">Ваш ответ</label>
            <input id="vf7-in-${idx}" class="vfsem-in" data-idx="${idx}" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" value="${esc(answers[idx])}" placeholder="${t.kind === 'choice' ? 'Номер ответа (1–4)' : t.kind === 'word' ? 'Слово' : 'Число, буквы или цифры'}">
            <button type="button" class="btn primary vfsem-chk" data-idx="${idx}">Проверить</button>
          </div>`;

      return `<article class="vfsem-card" id="vf7-card-${idx}">
        <div class="vfsem-head">
          <h3>Задание ${esc(t.type)} <span class="vfsem-badge">${ballySlovo(t.maxPoints)}</span></h3>
          <span class="vfsem-meta">Часть ${t.part} · ${esc(t.title)}</span>
        </div>
        <div class="vfsem-prompt">${uslovieHtml(t.prompt)}</div>
        ${svg}
        <details class="vfsem-hint"><summary>Подсказка</summary><p>${esc(t.hint)}</p></details>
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
    const out = q('#vf7-summary');
    if (!doneCount) {
      out.innerHTML = `<p>В варианте 15 заданий: часть 1 (1–12, до 13 баллов) и часть 2 (13–15, до 6 баллов). Максимум <b>${ballySlovo(META.maxPoints)}</b>, время: два урока по ${META.partMinutes} минут.</p>
        <p>Шкала перевода (${META.scaleNote}): 0–5 – «2», 6–10 – «3», 11–15 – «4», 16–19 – «5». Отметка появится, когда проверите все задания варианта.</p>`;
      return;
    }
    out.innerHTML = `<div class="sk-itogo"><span>Набрано:</span> <b>${sum} из ${META.maxPoints}</b> ${doneCount === variantTasks.length ? `<span>Отметка: <b>«${ocenkaPoBallam(sum)}»</b></span>` : ''}</div>
      <p>Проверено заданий: ${doneCount} из ${variantTasks.length}. ${mist.length ? `Стоит повторить номера: <b>${mist.join(', ')}</b>.` : 'Пока без ошибок.'}${doneCount < variantTasks.length ? ' Отметка появится после проверки всех 15 заданий.' : ''}</p>`;
  }

  function resetVariant(list) {
    variantTasks = list;
    answers = variantTasks.map(() => '');
    checked = variantTasks.map(() => false);
    scores = variantTasks.map(() => 0);
    timerSec = META.minutes * 60;
    const out = q('#vf7-timer-val');
    if (out) out.textContent = fmtTime(timerSec);
    renderVariant();
    renderPlan();
  }

  function renderTrain() {
    const pool = zadaniyaPoTipu(trainType);
    const t = pool[trainIdx % pool.length];
    const isOpen = t.kind === 'open';
    const box = q('#vf7-train-box');
    box.innerHTML = `<p class="sk-schet">${trainTotal ? `Решено верно: ${trainOk} из ${trainTotal}` : 'Выберите номер задания и проверьте ответ'}</p>
      <article class="vfsem-card">
        <div class="vfsem-head">
          <h3>Задание ${esc(t.type)} · ${esc(t.title)}</h3>
          <span class="vfsem-badge">${ballySlovo(t.maxPoints)}</span>
        </div>
        <div class="vfsem-prompt">${uslovieHtml(t.prompt)}</div>
        ${svgZadaniya(t)}
        <details class="vfsem-hint"><summary>Подсказка</summary><p>${esc(t.hint)}</p></details>
        <div class="vfsem-row">
          ${isOpen ? '' : `<label class="vfsem-lbl" for="vf7-train-in">Ваш ответ</label><input id="vf7-train-in" class="vfsem-in" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="${t.kind === 'choice' ? 'Номер ответа (1–4)' : t.kind === 'word' ? 'Слово' : 'Число, буквы или цифры'}">`}
          <button type="button" class="btn primary" id="vf7-train-chk">${isOpen ? 'Показать образец' : 'Проверить'}</button>
          <button type="button" class="btn" id="vf7-train-next">Следующая</button>
        </div>
        <div id="vf7-train-res" role="status"></div>
      </article>`;
    trainCounted = false;

    q('#vf7-train-chk').onclick = () => {
      schitaem('vprinf7');
      const steps = t.steps.map((s) => `<li>${formatInfHtml(s)}</li>`).join('');
      if (isOpen) {
        const crit = (t.criteria ?? []).map((c) => `<li>${esc(c)}</li>`).join('');
        q('#vf7-train-res').innerHTML = `<div class="vfsem-res vfsem-part">
          <p><b>Часть 2 (самооценка, до ${ballySlovo(t.maxPoints)}).</b></p>
          <p><b>Образец:</b> ${formatInfHtml(t.displayAnswer)}</p>
          <ol class="vfsem-steps">${steps}</ol>
          ${crit ? `<ul class="vfsem-steps">${crit}</ul>` : ''}
        </div>`;
        return;
      }
      const val = q('#vf7-train-in').value;
      const r = proveritOtvet(t, val);
      if (!trainCounted) {
        trainCounted = true;
        trainTotal += 1;
        if (r.verno) trainOk += 1;
      }
      q('#vf7-train-res').innerHTML = `<div class="vfsem-res ${r.verno ? 'vfsem-ok' : r.bally > 0 ? 'vfsem-part' : 'vfsem-err'}">
        <p><b>${r.verno ? 'Верно!' : r.bally > 0 ? 'Частично верно.' : 'Пока неверно.'}</b> Баллы: ${r.bally} из ${t.maxPoints}. Ответ: <b>${formatInfHtml(t.displayAnswer)}</b></p>
        <ol class="vfsem-steps">${steps}</ol>
      </div>`;
      q('.sk-schet').textContent = `Решено верно: ${trainOk} из ${trainTotal}`;
    };

    q('#vf7-train-next').onclick = () => {
      schitaem('vprinf7');
      trainIdx = (trainIdx + 1) % pool.length;
      renderTrain();
    };
  }

  function renderPlan() {
    const mist = collectMistakes();
    const chosen = Array.from(root.querySelectorAll('.vfsem-topic-chk:checked')).map((el) => el.value);
    const allWeak = [...new Set([...mist, ...chosen])];
    const targetMode = q('#vf7-target').value || '4';
    const dateVal = q('#vf7-date').value;
    const { daysLeft, targetPoints, calendar } = podgotovkaPoTemam(allWeak, targetMode, dateVal);
    const out = q('#vf7-plan-out');
    out.innerHTML = `<p>Цель: <b>отметка «${targetMode}»</b> (не меньше <b>${ballySlovo(targetPoints)}</b> из 19). До выбранной даты осталось <b>${daysLeft} ${sklonenie(daysLeft, 'день', 'дня', 'дней')}</b>.</p>
      <p>${allWeak.length ? 'План собран по вашим ошибкам и отмеченным номерам.' : 'Отметьте сложные номера или решите вариант – пока показан базовый маршрут.'}</p>
      <ol class="vfsem-steps">${calendar.map((w) => `<li><b>Неделя ${w.week}:</b> ${esc(w.text)}</li>`).join('')}</ol>`;
  }

  root.innerHTML = `<div class="vfsem-tabs" role="tablist">
    <button type="button" class="btn primary" id="vf7-tab-variant">Решить вариант</button>
    <button type="button" class="btn" id="vf7-tab-train">Тренировать один номер</button>
    <button type="button" class="btn" id="vf7-tab-plan">Мой план</button>
  </div>

  <section id="vf7-pane-variant">
    <div class="vfsem-controls">
      <label class="vfsem-lbl">Вариант
        <select id="vf7-variant">
          ${VARIANTS.map((_, i) => `<option value="${i}">Вариант ${i + 1}</option>`).join('')}
        </select>
      </label>
      <button type="button" class="btn" id="vf7-new-var">Собрать новый</button>
      <label class="vfsem-gal"><input type="checkbox" id="vf7-timer-on"><span>Таймер <b id="vf7-timer-val" hidden>${fmtTime(timerSec)}</b></span></label>
    </div>
    <div id="vf7-summary" class="sostav-otvet" role="status"></div>
    <div id="vf7-tasks"></div>
    <div class="vfsem-btns">
      <button type="button" class="btn primary" id="vf7-check-all">Проверить весь вариант</button>
      <button type="button" class="btn" id="vf7-reset">Очистить ответы</button>
    </div>
  </section>

  <section id="vf7-pane-train" hidden>
    <div class="vfsem-controls">
      <label class="vfsem-lbl">Номер задания
        <select id="vf7-train-sel">
          ${TYPE_ORDER.map((tp) => `<option value="${tp}">№ ${tp} – ${esc(taskTitle(tp))}</option>`).join('')}
        </select>
      </label>
    </div>
    <div id="vf7-train-box"></div>
  </section>

  <section id="vf7-pane-plan" hidden>
    <div class="vfsem-controls">
      <label class="vfsem-lbl">Нужная отметка
        <select id="vf7-target">
          <option value="3">«3» (от 6 баллов)</option>
          <option value="4" selected>«4» (от 11 баллов)</option>
          <option value="5">«5» (от 16 баллов)</option>
        </select>
      </label>
      <label class="vfsem-lbl">Дата работы (19 апреля – 21 мая)
        <input type="date" id="vf7-date" value="2027-04-26">
      </label>
    </div>
    <details class="vfsem-topics-wrap">
      <summary>Отметить трудные номера (1–15)</summary>
      <div class="vfsem-topics">
        ${TYPE_ORDER.map((tp) => `<label class="vfsem-gal"><input type="checkbox" class="vfsem-topic-chk" value="${tp}"><span>№ ${tp} – ${esc(taskTitle(tp))}</span></label>`).join('')}
      </div>
    </details>
    <div id="vf7-plan-out" class="sostav-otvet" role="status"></div>
  </section>`;

  q('#vf7-tab-variant').onclick = () => { activeTab = 'variant'; renderTabs(); };
  q('#vf7-tab-train').onclick = () => { activeTab = 'train'; renderTabs(); renderTrain(); };
  q('#vf7-tab-plan').onclick = () => { activeTab = 'plan'; renderTabs(); renderPlan(); };

  q('#vf7-variant').onchange = (e) => { schitaem('vprinf7'); resetVariant(gotovyyVariant(e.target.value)); };
  q('#vf7-new-var').onclick = () => { schitaem('vprinf7'); resetVariant(sobratVariant()); };
  q('#vf7-reset').onclick = () => { resetVariant(variantTasks); };
  q('#vf7-timer-on').onchange = (e) => {
    timerOn = e.target.checked;
    q('#vf7-timer-val').hidden = !timerOn;
    if (timerOn) startTimer();
    else clearInterval(timerId);
  };

  q('#vf7-tasks').addEventListener('input', (e) => {
    const idx = e.target.dataset?.idx;
    if (idx !== undefined && e.target.matches('.vfsem-in')) {
      schitaem('vprinf7');
      answers[Number(idx)] = e.target.value;
    }
  });

  q('#vf7-tasks').addEventListener('change', (e) => {
    const idx = e.target.dataset?.idx;
    if (idx !== undefined && e.target.matches('.vfsem-self-sel')) {
      schitaem('vprinf7');
      scores[Number(idx)] = Number(e.target.value);
      if (checked[Number(idx)]) renderVariant();
      renderPlan();
    }
  });

  q('#vf7-tasks').addEventListener('click', (e) => {
    const btn = e.target.closest('.vfsem-chk');
    if (!btn) return;
    schitaem('vprinf7');
    const idx = Number(btn.dataset.idx);
    const t = variantTasks[idx];
    checked[idx] = true;
    if (t.kind !== 'open') {
      scores[idx] = proveritOtvet(t, answers[idx]).bally;
    }
    renderVariant();
    renderPlan();
  });

  q('#vf7-check-all').onclick = () => {
    schitaem('vprinf7');
    variantTasks.forEach((t, idx) => {
      checked[idx] = true;
      if (t.kind !== 'open') scores[idx] = proveritOtvet(t, answers[idx]).bally;
    });
    renderVariant();
    renderPlan();
    q('#vf7-summary').scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  q('#vf7-train-sel').onchange = (e) => {
    schitaem('vprinf7');
    trainType = e.target.value;
    trainIdx = 0;
    renderTrain();
  };

  q('#vf7-target').onchange = () => { schitaem('vprinf7'); renderPlan(); };
  q('#vf7-date').onchange = () => { schitaem('vprinf7'); renderPlan(); };
  q('#vf7-pane-plan').addEventListener('change', (e) => {
    if (e.target.matches('.vfsem-topic-chk')) { schitaem('vprinf7'); renderPlan(); }
  });

  renderTabs();
  renderVariant();
  renderPlan();
  gotovo('vprinf7');
}
