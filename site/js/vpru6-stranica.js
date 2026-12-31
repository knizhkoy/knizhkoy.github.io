// Страница ВПР по русскому языку 6 класс (по описанию 2027 года).
import {
  buildVariantTasks,
  checkTask,
  esc,
  mark,
  MAX_SCORE,
  planByDays,
  pointsLabel,
  randomVariant,
  TASK_META,
  topicBank,
  total,
  VARIANTS,
  VOWELS,
  weakTopics,
} from './engine/vpru6.js';
import { gotovo, schitaem } from './engine/zadachka.js';

function stressHTML(task, saved, prefix) {
  const words = task.words ?? [];
  return `<div class="vpru6-stress-list">${words.map((w, wi) => {
    const sel = saved?.[wi] ?? -1;
    const chars = [...w.word].map((ch, ci) => {
      if (VOWELS.includes(ch)) {
        const active = Number(sel) === ci;
        return `<button type="button" class="vpru6-vowel${active ? ' vpru6-active' : ''}" data-wi="${wi}" data-ci="${ci}" aria-pressed="${active ? 'true' : 'false'}">${esc(ch)}${active ? '\u0301' : ''}</button>`;
      }
      return `<span class="vpru6-cons">${esc(ch)}</span>`;
    }).join('');
    return `<div class="vpru6-stress-row" id="${prefix}-w-${wi}"><span>${wi + 1}.</span><span class="vpru6-word">${chars}</span></div>`;
  }).join('')}</div>`;
}

function criteriaListFor(task) {
  if (Array.isArray(task.criteriaList) && task.criteriaList.length) return task.criteriaList;
  if (task.n === 1 && Array.isArray(task.criteria) && typeof task.criteria[0] === 'object') return task.criteria;
  return [{ label: `Баллы по критериям (0–${task.points})`, max: task.points }];
}

function mount(root) {
  if (!root) return;
  let activeTab = 'var';
  let curVariant = { ...VARIANTS[0], tasks: buildVariantTasks(VARIANTS[0]) };
  let taskIdx = 0;
  let answers = Array(11).fill('');
  let stressSel = Array(11).fill(null);
  let multiSel = Array(11).fill(null);
  let critScores = Array(11).fill(null);
  let scores = Array(11).fill(0);
  let checked = Array(11).fill(false);
  let timerOn = false;
  let started = Date.now();
  let timerId = null;

  // Состояние помощника 2 (тренировка одного номера)
  let trainNum = 1;
  let trainIdx = 0;
  let trainRight = 0;
  let trainDone = 0;
  let trainBank = topicBank(1);
  let trainStress = [];
  let trainChecked = false;
  let trainScore = 0;

  root.innerHTML = `
    <div class="vpru6-tabs" role="tablist" aria-label="Режимы подготовки">
      <button type="button" class="btn primary" id="vr6-tab-var" role="tab" aria-selected="true">Решить вариант</button>
      <button type="button" class="btn" id="vr6-tab-train" role="tab" aria-selected="false">Тренировать один номер</button>
      <button type="button" class="btn" id="vr6-tab-plan" role="tab" aria-selected="false">Что подтянуть</button>
    </div>

    <section id="vr6-panel-var" class="vpru6-panel" role="tabpanel">
      <div class="vpru6-controls">
        <label>Вариант
          <select id="vr6-variant">
            ${VARIANTS.map((v, i) => `<option value="${i}">Вариант ${v.id}: ${esc(v.tema)}</option>`).join('')}
          </select>
        </label>
        <label>Быстрый переход
          <select id="vr6-jump">
            ${TASK_META.map((m) => `<option value="${m.n - 1}">№ ${m.n} (${pointsLabel(m.points)})</option>`).join('')}
          </select>
        </label>
        <label class="vpru6-check"><input type="checkbox" id="vr6-timer"> Показывать таймер (45 мин на часть)</label>
        <div class="vpru6-timer" id="vr6-time" aria-live="polite"></div>
        <button type="button" class="btn" id="vr6-new-var">Собрать новый вариант</button>
        <button type="button" class="btn" id="vr6-reset">Начать заново</button>
      </div>
      <div id="vr6-status" class="vpru6-meta" role="status"></div>
      <div id="vr6-task" class="vpru6-card"></div>
      <div class="vpru6-nav">
        <button type="button" class="btn" id="vr6-prev">Назад</button>
        <button type="button" class="btn primary" id="vr6-next">Дальше</button>
        <button type="button" class="btn" id="vr6-finish">Итог</button>
      </div>
      <div id="vr6-summary" class="vpru6-summary" hidden></div>
    </section>

    <section id="vr6-panel-train" class="vpru6-panel" role="tabpanel" hidden>
      <div class="vpru6-controls">
        <label>Номер задания
          <select id="vr6-train-num">
            ${TASK_META.map((m) => `<option value="${m.n}">№ ${m.n} – ${esc(m.topic)} (${pointsLabel(m.points)})</option>`).join('')}
          </select>
        </label>
        <div id="vr6-train-score" class="vpru6-meta">Решено: 0 из 0</div>
      </div>
      <div id="vr6-train-card" class="vpru6-card"></div>
      <div class="vpru6-nav">
        <button type="button" class="btn primary" id="vr6-train-next">Следующее задание</button>
      </div>
    </section>

    <section id="vr6-panel-plan" class="vpru6-panel" role="tabpanel" hidden>
      <div class="vpru6-controls">
        <label>Дата вашей ВПР
          <input type="date" id="vr6-date" value="">
        </label>
        <button type="button" class="btn primary" id="vr6-build-plan">Обновить план</button>
      </div>
      <p class="hint">План строится по результатам текущего варианта. Если вы ещё не начинали, откроется список всех 11 тем по порядку.</p>
      <div id="vr6-plan-out"></div>
    </section>
  `;

  const q = (s) => root.querySelector(s);

  function updateClock() {
    const out = q('#vr6-time');
    if (!timerOn) {
      out.textContent = '';
      return;
    }
    const sec = Math.floor((Date.now() - started) / 1000);
    const min = Math.floor(sec / 60);
    const rem = String(sec % 60).padStart(2, '0');
    out.textContent = `Прошло времени: ${min}:${rem}`;
  }

  function switchTab(tab) {
    activeTab = tab;
    for (const k of ['var', 'train', 'plan']) {
      q(`#vr6-panel-${k}`).hidden = k !== tab;
      const btn = q(`#vr6-tab-${k}`);
      btn.classList.toggle('primary', k === tab);
      btn.setAttribute('aria-selected', k === tab ? 'true' : 'false');
    }
    if (tab === 'train') renderTrain();
    if (tab === 'plan') renderPlan();
  }

  function resetState(variantObj) {
    curVariant = { ...variantObj, tasks: variantObj.tasks ?? buildVariantTasks(variantObj) };
    taskIdx = 0;
    answers = Array(11).fill('');
    stressSel = Array(11).fill(null);
    multiSel = Array(11).fill(null);
    critScores = Array(11).fill(null);
    scores = Array(11).fill(0);
    checked = Array(11).fill(false);
    started = Date.now();
    q('#vr6-summary').hidden = true;
    q('#vr6-summary').innerHTML = '';
    updateClock();
    renderTask();
  }

  function renderContext(task) {
    if (task.n === 1) return `<div class="vpru6-reading">${esc(task.text)}</div>`;
    if (task.n >= 2 && task.n <= 4) {
      return `<details class="vpru6-details"><summary>Текст для списывания</summary><div class="vpru6-reading">${esc(curVariant.copyText)}</div></details>`;
    }
    if (task.n >= 6 && task.n <= 9) {
      return `<details class="vpru6-details" open><summary>Текст для чтения</summary><div class="vpru6-reading">${esc(curVariant.readText)}</div></details>`;
    }
    return '';
  }

  function renderTask() {
    const t = curVariant.tasks[taskIdx];
    const partLabel = t.part === 1 ? 'Часть 1' : 'Часть 2';
    const label = String(curVariant.id).startsWith('gen-') ? 'Собранный вариант' : `Вариант ${curVariant.id}`;
    q('#vr6-status').textContent = `${label} · Задание ${t.n} из 11 · ${partLabel} · ${pointsLabel(t.points)}`;
    q('#vr6-jump').value = String(taskIdx);
    q('#vr6-prev').disabled = taskIdx === 0;
    q('#vr6-next').disabled = taskIdx === 10;

    let inputHTML = '';
    if (t.kind === 'short') {
      inputHTML = `<div class="vpru6-field"><label for="vr6-answer">Ваш ответ</label><input id="vr6-answer" type="text" autocomplete="off" spellcheck="false" value="${esc(answers[taskIdx])}"></div>`;
    } else if (t.kind === 'multi') {
      const vals = multiSel[taskIdx] ?? t.fields.map(() => '');
      inputHTML = t.fields.map((f, fi) => `<div class="vpru6-field"><label for="vr6-sub-${fi}">${esc(f.label)}</label><input id="vr6-sub-${fi}" data-sub="${fi}" type="text" autocomplete="off" spellcheck="false" value="${esc(vals[fi] ?? '')}"></div>`).join('');
    } else if (t.kind === 'stress') {
      inputHTML = `<p class="hint">Нажмите на ударную гласную в каждом слове.</p>${stressHTML(t, stressSel[taskIdx], 'vr6-s')}`;
    } else {
      const cls = t.n === 1 ? ' class="vpru6-copy-area"' : '';
      inputHTML = `<div class="vpru6-field"><label for="vr6-answer">Ваш ответ (можно записать в тетрадь)</label><textarea id="vr6-answer"${cls} spellcheck="false">${esc(answers[taskIdx])}</textarea></div>`;
    }

    const hintHTML = `<details class="vpru6-details"><summary>Подсказка (какое правило вспомнить)</summary><p>${esc(t.hint)}</p></details>`;
    const btnText = t.kind === 'open' ? 'Сверить с образцом' : 'Проверить';

    q('#vr6-task').innerHTML = `
      <div class="vpru6-meta"><span class="vpru6-badge">№ ${t.n}</span><span>${esc(t.topic)}</span></div>
      <p>${esc(t.prompt)}</p>
      ${renderContext(t)}
      ${inputHTML}
      ${hintHTML}
      <div class="vpru6-nav"><button type="button" class="btn primary" id="vr6-check">${btnText}</button></div>
      <div id="vr6-result"></div>
    `;

    const card = q('#vr6-task');
    if (t.kind === 'short' || t.kind === 'open') {
      card.querySelector('#vr6-answer')?.addEventListener('input', (e) => {
        schitaem('vpru6');
        answers[taskIdx] = e.target.value;
        checked[taskIdx] = false;
        card.querySelector('#vr6-result').innerHTML = '';
      });
    } else if (t.kind === 'multi') {
      card.querySelectorAll('[data-sub]').forEach((inp) => {
        inp.addEventListener('input', () => {
          schitaem('vpru6');
          const arr = multiSel[taskIdx] ? [...multiSel[taskIdx]] : t.fields.map(() => '');
          arr[Number(inp.dataset.sub)] = inp.value;
          multiSel[taskIdx] = arr;
          checked[taskIdx] = false;
          card.querySelector('#vr6-result').innerHTML = '';
        });
      });
    } else if (t.kind === 'stress') {
      card.querySelectorAll('.vpru6-vowel').forEach((btn) => {
        btn.addEventListener('click', () => {
          schitaem('vpru6');
          const wi = Number(btn.dataset.wi);
          const ci = Number(btn.dataset.ci);
          const arr = stressSel[taskIdx] ? [...stressSel[taskIdx]] : t.words.map(() => -1);
          arr[wi] = ci;
          stressSel[taskIdx] = arr;
          checked[taskIdx] = false;
          renderTask();
        });
      });
    }

    card.querySelector('#vr6-check').addEventListener('click', () => {
      schitaem('vpru6');
      checked[taskIdx] = true;
      if (t.kind === 'short') scores[taskIdx] = checkTask(t, answers[taskIdx]).score;
      if (t.kind === 'multi') scores[taskIdx] = checkTask(t, multiSel[taskIdx] ?? []).score;
      if (t.kind === 'stress') scores[taskIdx] = checkTask(t, stressSel[taskIdx] ?? []).score;
      renderResult();
    });

    if (checked[taskIdx]) renderResult();
  }

  function renderResult() {
    const t = curVariant.tasks[taskIdx];
    const box = q('#vr6-result');
    if (!box) return;
    if (t.kind === 'short') {
      const r = checkTask(t, answers[taskIdx]);
      box.className = `vpru6-result ${r.ok ? 'vpru6-ok' : 'vpru6-bad'}`;
      box.innerHTML = `<p><b>${r.ok ? 'Верно' : 'Пока неверно'}: ${r.score} из ${r.max}.</b> Правильный ответ: <b>${esc(t.answer)}</b>.</p><p>${esc(t.razbor)}</p>`;
      return;
    }
    if (t.kind === 'multi') {
      const r = checkTask(t, multiSel[taskIdx] ?? []);
      box.className = `vpru6-result ${r.score === r.max ? 'vpru6-ok' : r.score > 0 ? '' : 'vpru6-bad'}`;
      box.innerHTML = `<p><b>Баллы: ${r.score} из ${r.max}.</b></p><ul>${r.details.map((d, i) => `<li>Пункт ${i + 1}: ${d.ok ? 'верно' : `ошибка (нужно: <b>${esc(d.answer)}</b>)`}. ${esc(d.note)}</li>`).join('')}</ul>`;
      return;
    }
    if (t.kind === 'stress') {
      const r = checkTask(t, stressSel[taskIdx] ?? []);
      box.className = `vpru6-result ${r.score === r.max ? 'vpru6-ok' : r.score > 0 ? '' : 'vpru6-bad'}`;
      box.innerHTML = `<p><b>Баллы: ${r.score} из ${r.max} (верных слов: ${r.right} из ${r.total}).</b></p><ul>${r.details.map((d) => `<li><b>${esc(d.stress)}</b> – ${d.ok ? 'верно' : 'проверьте ударение'}. ${esc(d.note)}</li>`).join('')}</ul>`;
      return;
    }
    // Развёрнутое задание: образец + критерии + самооценка
    const crits = criteriaListFor(t);
    const saved = critScores[taskIdx] ?? crits.map(() => 0);
    critScores[taskIdx] = saved;
    const sum = saved.reduce((a, b) => a + b, 0);
    scores[taskIdx] = Math.min(t.points, sum);
    const extraCrit = Array.isArray(t.criteria) && typeof t.criteria[0] === 'string'
      ? `<ul>${t.criteria.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>`
      : '';
    box.className = 'vpru6-result';
    box.innerHTML = `
      <p><b>Образец ответа</b></p>
      <div class="vpru6-sample">${esc(t.sample)}</div>
      ${extraCrit}
      <p><b>Самооценка по критериям</b> (отметьте ваши баллы):</p>
      <div class="vpru6-crit">${crits.map((c, ci) => `
        <div class="vpru6-crit-row">
          <label for="vr6-crit-${ci}">${esc(c.label)} (до ${c.max})</label>
          <select id="vr6-crit-${ci}" data-crit="${ci}">
            ${Array.from({ length: c.max + 1 }, (_, v) => `<option value="${v}"${saved[ci] === v ? ' selected' : ''}>${v}</option>`).join('')}
          </select>
        </div>`).join('')}</div>
      <p id="vr6-self-sum"><b>Поставлено: ${scores[taskIdx]} из ${t.points}.</b></p>
    `;
    box.querySelectorAll('[data-crit]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const ci = Number(sel.dataset.crit);
        critScores[taskIdx][ci] = Number(sel.value);
        scores[taskIdx] = Math.min(t.points, critScores[taskIdx].reduce((a, b) => a + b, 0));
        box.querySelector('#vr6-self-sum').innerHTML = `<b>Поставлено: ${scores[taskIdx]} из ${t.points}.</b>`;
      });
    });
  }

  function showSummary() {
    const sum = total(scores);
    const m = mark(sum);
    const weak = weakTopics(scores);
    const box = q('#vr6-summary');
    box.hidden = false;
    box.innerHTML = `
      <h3>Итог варианта: ${sum} из ${MAX_SCORE} (${pointsLabel(sum)})</h3>
      <p>Предполагаемая отметка по шкале ВПР 2027 года: <b>«${m}»</b>. Сверено заданий: ${checked.filter(Boolean).length} из 11.</p>
      <table class="vpru6-table">
        <thead><tr><th>№</th><th>Тема</th><th>Баллы</th></tr></thead>
        <tbody>${TASK_META.map((meta, i) => `<tr><td>${meta.n}</td><td>${esc(meta.topic)}</td><td>${scores[i]} / ${meta.points}</td></tr>`).join('')}</tbody>
      </table>
      ${weak.length ? `<p>Стоит повторить: ${weak.slice(0, 4).map((w) => `№ ${w.n} (${esc(w.topic)})`).join(', ')}.</p>` : '<p>Все задания набрали максимум баллов.</p>'}
    `;
  }

  // Помощник 2: Тренировать один номер
  function renderTrain() {
    const t = trainBank[trainIdx % trainBank.length];
    q('#vr6-train-score').textContent = `Решено: ${trainRight} из ${trainDone}`;
    let inp = '';
    if (t.kind === 'short') {
      inp = `<div class="vpru6-field"><label for="vr6-t-ans">Ваш ответ</label><input id="vr6-t-ans" type="text" autocomplete="off" spellcheck="false"></div>`;
    } else if (t.kind === 'multi') {
      inp = t.fields.map((f, fi) => `<div class="vpru6-field"><label for="vr6-t-sub-${fi}">${esc(f.label)}</label><input id="vr6-t-sub-${fi}" data-tsub="${fi}" type="text" autocomplete="off" spellcheck="false"></div>`).join('');
    } else if (t.kind === 'stress') {
      inp = `<p class="hint">Нажмите на ударную гласную в каждом слове.</p>${stressHTML(t, trainStress, 'vr6-t')}`;
    } else {
      inp = `<div class="vpru6-field"><label for="vr6-t-ans">Ваш ответ</label><textarea id="vr6-t-ans" spellcheck="false"></textarea></div>`;
    }
    const ctx = t.contextText ? `<details class="vpru6-details"><summary>Текст к заданию</summary><div class="vpru6-reading">${esc(t.contextText)}</div></details>` : '';
    const card = q('#vr6-train-card');
    card.innerHTML = `
      <div class="vpru6-meta"><span class="vpru6-badge">№ ${t.n}</span><span>Задание ${(trainIdx % trainBank.length) + 1} из ${trainBank.length}</span></div>
      <p>${esc(t.prompt)}</p>
      ${ctx}
      ${inp}
      <details class="vpru6-details"><summary>Подсказка</summary><p>${esc(t.hint)}</p></details>
      <div class="vpru6-nav"><button type="button" class="btn primary" id="vr6-t-check">${t.kind === 'open' ? 'Показать образец' : 'Проверить'}</button></div>
      <div id="vr6-t-res"></div>
    `;
    if (t.kind === 'stress') {
      card.querySelectorAll('.vpru6-vowel').forEach((btn) => {
        btn.addEventListener('click', () => {
          schitaem('vpru6');
          const wi = Number(btn.dataset.wi);
          const ci = Number(btn.dataset.ci);
          if (!trainStress.length) trainStress = t.words.map(() => -1);
          trainStress[wi] = ci;
          renderTrain();
        });
      });
    }
    card.querySelector('#vr6-t-check').addEventListener('click', () => {
      schitaem('vpru6');
      const res = card.querySelector('#vr6-t-res');
      if (t.kind === 'short') {
        const r = checkTask(t, card.querySelector('#vr6-t-ans').value);
        if (!trainChecked) { trainChecked = true; trainDone += 1; if (r.ok) trainRight += 1; }
        res.className = `vpru6-result ${r.ok ? 'vpru6-ok' : 'vpru6-bad'}`;
        res.innerHTML = `<p><b>${r.ok ? 'Верно' : 'Ошибка'}.</b> Ответ: <b>${esc(t.answer)}</b>. ${esc(t.razbor)}</p>`;
      } else if (t.kind === 'multi') {
        const vals = t.fields.map((_, fi) => card.querySelector(`#vr6-t-sub-${fi}`).value);
        const r = checkTask(t, vals);
        if (!trainChecked) { trainChecked = true; trainDone += 1; if (r.score === r.max) trainRight += 1; }
        res.className = `vpru6-result ${r.score === r.max ? 'vpru6-ok' : ''}`;
        res.innerHTML = `<p><b>Баллы: ${r.score} из ${r.max}.</b></p><ul>${r.details.map((d, i) => `<li>Пункт ${i + 1}: ${d.ok ? 'верно' : `нужно: <b>${esc(d.answer)}</b>`}. ${esc(d.note)}</li>`).join('')}</ul>`;
      } else if (t.kind === 'stress') {
        const r = checkTask(t, trainStress);
        if (!trainChecked) { trainChecked = true; trainDone += 1; if (r.score === r.max) trainRight += 1; }
        res.className = `vpru6-result ${r.score === r.max ? 'vpru6-ok' : ''}`;
        res.innerHTML = `<p><b>Баллы: ${r.score} из ${r.max} (${r.right} из ${r.total} слов).</b></p><ul>${r.details.map((d) => `<li><b>${esc(d.stress)}</b> – ${d.ok ? 'верно' : 'неверно'}. ${esc(d.note)}</li>`).join('')}</ul>`;
      } else {
        if (!trainChecked) { trainChecked = true; trainDone += 1; trainScore = t.points; }
        res.className = 'vpru6-result';
        res.innerHTML = `<p><b>Образец ответа (до ${trainScore} б.):</b></p><div class="vpru6-sample">${esc(t.sample)}</div>`;
      }
      q('#vr6-train-score').textContent = `Решено: ${trainRight} из ${trainDone}`;
    });
  }

  // Помощник 3: Что подтянуть
  function renderPlan() {
    const val = q('#vr6-date').value;
    let daysLeft = 14;
    if (val) {
      const diff = Math.ceil((new Date(`${val}T00:00:00`) - new Date()) / 86400000);
      if (Number.isFinite(diff) && diff > 0) daysLeft = Math.min(90, diff);
    }
    const weak = weakTopics(scores);
    const list = planByDays(weak, daysLeft);
    q('#vr6-plan-out').innerHTML = `
      <p>Дней до работы (для расчёта плана): <b>${daysLeft}</b>. Тем для повторения: <b>${weak.length}</b>.</p>
      <ul class="vpru6-plan">${list.map((d) => `<li><b>${esc(d.title)}.</b> ${esc(d.text)}</li>`).join('')}</ul>
    `;
  }

  // Обработчики событий
  q('#vr6-tab-var').addEventListener('click', () => switchTab('var'));
  q('#vr6-tab-train').addEventListener('click', () => switchTab('train'));
  q('#vr6-tab-plan').addEventListener('click', () => switchTab('plan'));
  q('#vr6-variant').addEventListener('change', (e) => { schitaem('vpru6'); resetState(VARIANTS[Number(e.target.value)]); });
  q('#vr6-jump').addEventListener('change', (e) => { taskIdx = Number(e.target.value); renderTask(); });
  q('#vr6-prev').addEventListener('click', () => { if (taskIdx > 0) { taskIdx -= 1; renderTask(); } });
  q('#vr6-next').addEventListener('click', () => { if (taskIdx < 10) { taskIdx += 1; renderTask(); } });
  q('#vr6-finish').addEventListener('click', () => { schitaem('vpru6'); showSummary(); });
  q('#vr6-new-var').addEventListener('click', () => { schitaem('vpru6'); resetState(randomVariant(Date.now())); });
  q('#vr6-reset').addEventListener('click', () => resetState(curVariant));
  q('#vr6-timer').addEventListener('change', (e) => {
    timerOn = e.target.checked;
    if (timerOn) {
      started = Date.now();
      clearInterval(timerId);
      timerId = setInterval(updateClock, 1000);
    } else {
      clearInterval(timerId);
      timerId = null;
    }
    updateClock();
  });
  q('#vr6-train-num').addEventListener('change', (e) => {
    trainNum = Number(e.target.value);
    trainBank = topicBank(trainNum);
    trainIdx = 0;
    trainStress = [];
    trainChecked = false;
    renderTrain();
  });
  q('#vr6-train-next').addEventListener('click', () => {
    schitaem('vpru6');
    trainIdx = (trainIdx + 1) % trainBank.length;
    trainStress = [];
    trainChecked = false;
    renderTrain();
  });
  q('#vr6-build-plan').addEventListener('click', () => { schitaem('vpru6'); renderPlan(); });

  resetState(VARIANTS[0]);
  gotovo('vpru6');
}

if (typeof document !== 'undefined') {
  mount(document.getElementById('vpru6'));
}
