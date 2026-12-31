// Страница «ОГЭ по химии 2027»: три помощника внутри #ogehim.
import {
  ballySlovo, esc, formatHimHtml, gotovyyVariant, META, ocenkaPoBallam,
  podgotovkaPoTemam, proveritOtvet, sklonenie, sobratVariant,
  svgZadaniya, TASKS, TYPE_ORDER, uslovieHtml, VARIANTS, zadaniyaPoTipu,
} from './engine/ogehim.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('ogehim');
if (root) {
  let variantTasks = gotovyyVariant(0);
  let answers = variantTasks.map(() => '');
  let subAnswers = variantTasks.map((t) => (t.subLabels ? t.subLabels.map(() => '') : []));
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
      const out = q('#oh-timer-val');
      if (out) out.textContent = fmtTime(timerSec);
    }, 1000);
  }

  function renderTabs() {
    q('#oh-tab-variant').classList.toggle('primary', activeTab === 'variant');
    q('#oh-tab-train').classList.toggle('primary', activeTab === 'train');
    q('#oh-tab-plan').classList.toggle('primary', activeTab === 'plan');
    q('#oh-pane-variant').hidden = activeTab !== 'variant';
    q('#oh-pane-train').hidden = activeTab !== 'train';
    q('#oh-pane-plan').hidden = activeTab !== 'plan';
  }

  function collectMistakes() {
    const list = [];
    variantTasks.forEach((t, idx) => {
      if (checked[idx] && scores[idx] < t.maxPoints) list.push(t.type);
    });
    return [...new Set(list)];
  }

  function buildInputHtml(t, idx, prefix) {
    if (t.part === 2) {
      return `<div class="oghim-self">
        <label class="oghim-lbl" for="${prefix}-self-${idx}">Ваши баллы (0–${t.maxPoints})</label>
        <select id="${prefix}-self-${idx}" class="oghim-self-sel" data-idx="${idx}">
          ${Array.from({ length: t.maxPoints + 1 }, (_, k) => `<option value="${k}"${scores[idx] === k ? ' selected' : ''}>${ballySlovo(k)}</option>`).join('')}
        </select>
        <button type="button" class="btn oghim-chk" data-idx="${idx}">Показать решение</button>
      </div>`;
    }
    if (t.kind === 'match' && t.subLabels) {
      const cur = subAnswers[idx] || t.subLabels.map(() => '');
      return `<div class="oghim-subs">
        ${t.subLabels.map((lbl, k) => `<label class="oghim-sub-lbl"><span>${formatHimHtml(lbl)}</span>
          <select class="oghim-sub-sel" data-idx="${idx}" data-sub="${k}" id="${prefix}-sub-${idx}-${k}">
            <option value="">– выбрать –</option>
            ${t.subOptions.map(([val, txt]) => `<option value="${val}"${cur[k] === val ? ' selected' : ''}>${val}) ${esc(txt)}</option>`).join('')}
          </select></label>`).join('')}
      </div>
      <div class="oghim-row">
        <button type="button" class="btn primary oghim-chk" data-idx="${idx}">Проверить</button>
      </div>`;
    }
    return `<div class="oghim-row">
      <label class="oghim-lbl" for="${prefix}-in-${idx}">Ваш ответ</label>
      <input id="${prefix}-in-${idx}" class="oghim-in" data-idx="${idx}" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" value="${esc(answers[idx])}" placeholder="${t.kind === 'num' ? 'Число' : 'Цифры'}">
      <button type="button" class="btn primary oghim-chk" data-idx="${idx}">Проверить</button>
    </div>`;
  }

  function renderResultHtml(t, sc) {
    const steps = t.steps.map((s) => `<li>${formatHimHtml(s)}</li>`).join('');
    if (t.part === 2) {
      const crit = (t.criteria ?? []).map((c) => `<li>${esc(c)}</li>`).join('');
      return `<div class="oghim-res oghim-part-ok">
        <p><b>Часть 2 (самопроверка).</b> ${sc === null ? 'Сравните своё решение с образцом и критериями.' : `Вы отметили: <b>${sc} из ${t.maxPoints}</b>.`}</p>
        <p><b>Образец ответа:</b> ${formatHimHtml(t.displayAnswer)}</p>
        <ol class="oghim-steps">${steps}</ol>
        ${crit ? `<p class="hint">Критерии оценивания:</p><ul class="oghim-steps">${crit}</ul>` : ''}
      </div>`;
    }
    const ok = sc === t.maxPoints;
    const cls = ok ? 'oghim-ok' : sc > 0 ? 'oghim-part-ok' : 'oghim-err';
    return `<div class="oghim-res ${cls}">
      <p><b>${ok ? 'Верно!' : sc > 0 ? 'Частично верно.' : 'Пока неверно.'}</b> Баллы: ${sc} из ${t.maxPoints}. Правильный ответ: <b>${formatHimHtml(t.displayAnswer)}</b></p>
      <ol class="oghim-steps">${steps}</ol>
      <p class="hint">Опора: ${formatHimHtml(t.fakt)}</p>
    </div>`;
  }

  function renderVariant() {
    const box = q('#oh-tasks');
    box.innerHTML = variantTasks.map((t, idx) => {
      const svg = svgZadaniya(t);
      const resHtml = checked[idx] ? renderResultHtml(t, scores[idx]) : '';
      return `<article class="oghim-card" id="oh-card-${idx}">
        <div class="oghim-head">
          <h3>Задание ${esc(t.type)} <span class="oghim-badge">${ballySlovo(t.maxPoints)}</span></h3>
          <span class="oghim-part">Часть ${t.part} · ${esc(t.title)}</span>
        </div>
        <p class="oghim-prompt">${uslovieHtml(t.prompt)}</p>
        ${svg}
        <details class="oghim-hint"><summary>Подсказка</summary><p>${formatHimHtml(t.hint)}</p></details>
        ${buildInputHtml(t, idx, 'oh')}
        ${resHtml}
      </article>`;
    }).join('');
    updateSummary();
  }

  function updateSummary() {
    const sum = scores.reduce((a, b) => a + b, 0);
    const doneCount = checked.filter(Boolean).length;
    const mist = collectMistakes();
    const out = q('#oh-summary');
    if (!doneCount) {
      out.innerHTML = `<p>В варианте ${META.taskCount} задания: часть 1 (№ 1–19, максимум ${META.part1Points} балла) и часть 2 (№ 20–23, максимум ${META.part2Points} баллов). Всего <b>${META.maxPoints} ${sklonenie(META.maxPoints, 'балл', 'балла', 'баллов')}</b>, время ${META.minutes} минут.</p>
        <p>Шкала перевода (${META.scaleNote}): 0–9 – «2», 10–20 – «3», 21–30 – «4», 31–38 – «5». Отметка появится, когда проверите все задания.</p>`;
      return;
    }
    out.innerHTML = `<div class="sk-itogo"><span>Набрано:</span> <b>${sum} из ${META.maxPoints}</b> ${doneCount === variantTasks.length ? `<span>Отметка: <b>«${ocenkaPoBallam(sum)}»</b></span>` : ''}</div>
      <p>Проверено заданий: ${doneCount} из ${variantTasks.length}. ${mist.length ? `Повторите номера: <b>${mist.join(', ')}</b>.` : 'Пока без ошибок.'}${doneCount < variantTasks.length ? ' Отметка появится, когда проверите все.' : ''}</p>`;
  }

  function resetVariant(list) {
    variantTasks = list;
    answers = variantTasks.map(() => '');
    subAnswers = variantTasks.map((t) => (t.subLabels ? t.subLabels.map(() => '') : []));
    checked = variantTasks.map(() => false);
    scores = variantTasks.map(() => 0);
    timerSec = META.minutes * 60;
    const out = q('#oh-timer-val');
    if (out) out.textContent = fmtTime(timerSec);
    renderVariant();
    renderPlan();
  }

  function renderTrain() {
    const pool = zadaniyaPoTipu(trainType);
    const t = pool[trainIdx % pool.length];
    const isOpen = t.part === 2;
    const isMatch = t.kind === 'match' && t.subLabels;
    const box = q('#oh-train-box');
    const inputs = isOpen ? '' : isMatch
      ? `<div class="oghim-subs">${t.subLabels.map((lbl, k) => `<label class="oghim-sub-lbl"><span>${formatHimHtml(lbl)}</span>
          <select class="oghim-train-sub" data-sub="${k}" id="oh-tr-sub-${k}">
            <option value="">– выбрать –</option>
            ${t.subOptions.map(([val, txt]) => `<option value="${val}">${val}) ${esc(txt)}</option>`).join('')}
          </select></label>`).join('')}</div>`
      : `<label class="oghim-lbl" for="oh-train-in">Ваш ответ</label><input id="oh-train-in" class="oghim-in" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="${t.kind === 'num' ? 'Число' : 'Цифры'}">`;

    box.innerHTML = `<p class="sk-schet">${trainTotal ? `Решено верно: ${trainOk} из ${trainTotal}` : 'Выберите номер и решите задачу'}</p>
      <article class="oghim-card">
        <div class="oghim-head">
          <h3>Задание ${esc(t.type)} · ${esc(t.title)}</h3>
          <span class="oghim-badge">${ballySlovo(t.maxPoints)}</span>
        </div>
        <p class="oghim-prompt">${uslovieHtml(t.prompt)}</p>
        ${svgZadaniya(t)}
        <details class="oghim-hint"><summary>Подсказка</summary><p>${formatHimHtml(t.hint)}</p></details>
        ${isMatch ? inputs : ''}
        <div class="oghim-row">
          ${isMatch ? '' : inputs}
          <button type="button" class="btn primary" id="oh-train-chk">${isOpen ? 'Показать решение' : 'Проверить'}</button>
          <button type="button" class="btn" id="oh-train-next">Следующая</button>
        </div>
        <div id="oh-train-res" role="status"></div>
      </article>`;
    trainCounted = false;

    q('#oh-train-chk').onclick = () => {
      schitaem('ogehim');
      if (isOpen) {
        q('#oh-train-res').innerHTML = renderResultHtml(t, null);
        return;
      }
      const val = isMatch
        ? Array.from(box.querySelectorAll('.oghim-train-sub')).map((el) => el.value).join('')
        : q('#oh-train-in').value;
      const r = proveritOtvet(t, val);
      if (!trainCounted) {
        trainCounted = true;
        trainTotal += 1;
        if (r.verno) trainOk += 1;
      }
      q('#oh-train-res').innerHTML = renderResultHtml(t, r.bally);
      q('.sk-schet').textContent = `Решено верно: ${trainOk} из ${trainTotal}`;
    };

    q('#oh-train-next').onclick = () => {
      schitaem('ogehim');
      trainIdx = (trainIdx + 1) % pool.length;
      renderTrain();
    };
  }

  function renderPlan() {
    const mist = collectMistakes();
    const chosen = Array.from(root.querySelectorAll('.oghim-topic-chk:checked')).map((el) => el.value);
    const allWeak = [...new Set([...mist, ...chosen])];
    const targetMode = q('#oh-target').value || '4';
    const dateVal = q('#oh-date').value;
    const { daysLeft, targetPoints, calendar } = podgotovkaPoTemam(allWeak, targetMode, dateVal);
    const label = targetMode === 'profile' ? 'профильный класс' : `отметка «${targetMode}»`;
    const out = q('#oh-plan-out');
    out.innerHTML = `<p>Цель: <b>${label}</b> (не меньше <b>${ballySlovo(targetPoints)}</b> из ${META.maxPoints}). До экзамена осталось <b>${daysLeft} ${sklonenie(daysLeft, 'день', 'дня', 'дней')}</b>.</p>
      <p>${allWeak.length ? 'План составлен по вашим ошибкам и отмеченным номерам.' : 'Отметьте трудные номера или решите вариант – пока показан базовый маршрут.'}</p>
      <ol class="oghim-steps">${calendar.map((w) => `<li><b>Неделя ${w.week}:</b> ${esc(w.text)}</li>`).join('')}</ol>`;
  }

  root.innerHTML = `<div class="oghim-tabs" role="tablist">
    <button type="button" class="btn primary" id="oh-tab-variant">Решить вариант</button>
    <button type="button" class="btn" id="oh-tab-train">Тренировать один номер</button>
    <button type="button" class="btn" id="oh-tab-plan">Мой план</button>
  </div>

  <section id="oh-pane-variant">
    <div class="oghim-controls">
      <label class="oghim-lbl">Вариант
        <select id="oh-variant">
          ${VARIANTS.map((_, i) => `<option value="${i}">Вариант ${i + 1}</option>`).join('')}
        </select>
      </label>
      <button type="button" class="btn" id="oh-new-var">Собрать новый</button>
      <label class="oghim-gal"><input type="checkbox" id="oh-timer-on"><span>Таймер <b id="oh-timer-val" hidden>${fmtTime(timerSec)}</b></span></label>
    </div>
    <div id="oh-summary" class="sostav-otvet" role="status"></div>
    <div id="oh-tasks"></div>
    <div class="oghim-btns">
      <button type="button" class="btn primary" id="oh-check-all">Проверить весь вариант</button>
      <button type="button" class="btn" id="oh-reset">Очистить ответы</button>
    </div>
  </section>

  <section id="oh-pane-train" hidden>
    <div class="oghim-controls">
      <label class="oghim-lbl">Номер задания
        <select id="oh-train-sel">
          ${TYPE_ORDER.map((tp) => `<option value="${tp}">№ ${tp} – ${esc(taskTitle(tp))}</option>`).join('')}
        </select>
      </label>
    </div>
    <div id="oh-train-box"></div>
  </section>

  <section id="oh-pane-plan" hidden>
    <div class="oghim-controls">
      <label class="oghim-lbl">Нужная цель
        <select id="oh-target">
          <option value="3">«3» (от 10 баллов)</option>
          <option value="4" selected>«4» (от 21 балла)</option>
          <option value="profile">Профильный класс (от 27 баллов)</option>
          <option value="5">«5» (от 31 балла)</option>
        </select>
      </label>
      <label class="oghim-lbl">Дата экзамена
        <input type="date" id="oh-date" value="2027-06-01">
      </label>
    </div>
    <details class="oghim-topics-wrap">
      <summary>Отметить трудные номера (1–23)</summary>
      <div class="oghim-topics">
        ${TYPE_ORDER.map((tp) => `<label class="oghim-gal"><input type="checkbox" class="oghim-topic-chk" value="${tp}"><span>№ ${tp} – ${esc(taskTitle(tp))}</span></label>`).join('')}
      </div>
    </details>
    <div id="oh-plan-out" class="sostav-otvet" role="status"></div>
  </section>`;

  q('#oh-tab-variant').onclick = () => { activeTab = 'variant'; renderTabs(); };
  q('#oh-tab-train').onclick = () => { activeTab = 'train'; renderTabs(); renderTrain(); };
  q('#oh-tab-plan').onclick = () => { activeTab = 'plan'; renderTabs(); renderPlan(); };

  q('#oh-variant').onchange = (e) => { schitaem('ogehim'); resetVariant(gotovyyVariant(e.target.value)); };
  q('#oh-new-var').onclick = () => { schitaem('ogehim'); resetVariant(sobratVariant()); };
  q('#oh-reset').onclick = () => { resetVariant(variantTasks); };
  q('#oh-timer-on').onchange = (e) => {
    timerOn = e.target.checked;
    q('#oh-timer-val').hidden = !timerOn;
    if (timerOn) startTimer();
    else clearInterval(timerId);
  };

  q('#oh-tasks').addEventListener('input', (e) => {
    const idx = e.target.dataset?.idx;
    if (idx !== undefined && e.target.matches('.oghim-in')) {
      schitaem('ogehim');
      answers[Number(idx)] = e.target.value;
    }
  });

  q('#oh-tasks').addEventListener('change', (e) => {
    const idx = e.target.dataset?.idx;
    if (idx !== undefined && e.target.matches('.oghim-sub-sel')) {
      schitaem('ogehim');
      const i = Number(idx);
      const sub = Number(e.target.dataset.sub);
      subAnswers[i][sub] = e.target.value;
      answers[i] = subAnswers[i].join('');
    }
    if (idx !== undefined && e.target.matches('.oghim-self-sel')) {
      schitaem('ogehim');
      scores[Number(idx)] = Number(e.target.value);
      if (checked[Number(idx)]) renderVariant();
      renderPlan();
    }
  });

  q('#oh-tasks').addEventListener('click', (e) => {
    const btn = e.target.closest('.oghim-chk');
    if (!btn) return;
    schitaem('ogehim');
    const idx = Number(btn.dataset.idx);
    const t = variantTasks[idx];
    checked[idx] = true;
    if (t.part !== 2) {
      scores[idx] = proveritOtvet(t, answers[idx]).bally;
    }
    renderVariant();
    renderPlan();
  });

  q('#oh-check-all').onclick = () => {
    schitaem('ogehim');
    variantTasks.forEach((t, idx) => {
      checked[idx] = true;
      if (t.part !== 2) scores[idx] = proveritOtvet(t, answers[idx]).bally;
    });
    renderVariant();
    renderPlan();
    q('#oh-summary').scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  q('#oh-train-sel').onchange = (e) => {
    schitaem('ogehim');
    trainType = e.target.value;
    trainIdx = 0;
    renderTrain();
  };

  q('#oh-target').onchange = () => { schitaem('ogehim'); renderPlan(); };
  q('#oh-date').onchange = () => { schitaem('ogehim'); renderPlan(); };
  q('#oh-pane-plan').addEventListener('change', (e) => {
    if (e.target.matches('.oghim-topic-chk')) { schitaem('ogehim'); renderPlan(); }
  });

  renderTabs();
  renderVariant();
  renderPlan();
  startTimer();
  gotovo('ogehim');
}
