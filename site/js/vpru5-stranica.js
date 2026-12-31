// Страница «ВПР по русскому языку 5 класс 2027» (#vpru5).
// Помощник 1: вариант онлайн (8 готовых + собрать новый). Помощник 2: тренировка одного номера. Помощник 3: что подтянуть.
import {
  MAX_SCORE, SCALE, TASKS_META, esc, pointsLabel, mark, total,
  isVowel, getVariants, randomVariant, getBankByNumber, checkTask, buildStudyPlan,
} from './engine/vpru5.js';
import { gotovo, schitaem } from './engine/zadachka.js';

function mount(root) {
  if (!root) return;
  const variants = getVariants(8);
  let activeTab = 'variant';

  // Состояние Помощника 1 (вариант)
  let currentVariant = variants[0];
  let taskIdx = 0;
  let answers = [];
  let graded = [];
  let scores = [];
  let critScores = [];
  let timerOn = false;
  let startedAt = Date.now();
  let timerHandle = null;

  // Состояние Помощника 2 (тренажёр одного номера)
  let trainNum = 4;
  let trainBank = getBankByNumber(trainNum);
  let trainIdx = 0;
  let trainAns = '';
  let trainStress = [];
  let trainPair = { a: '', b: '' };
  let trainDone = 0;
  let trainRight = 0;
  let trainChecked = false;
  let trainCrit = {};

  function resetVariant(v) {
    currentVariant = v;
    taskIdx = 0;
    answers = v.tasks.map((t) => (t.kind === 'stress' ? t.words.map(() => -1) : t.kind === 'pair' ? { a: '', b: '' } : t.fields ? {} : ''));
    graded = v.tasks.map(() => false);
    scores = v.tasks.map(() => 0);
    critScores = v.tasks.map((t) => (t.criteria ? Object.fromEntries(t.criteria.map((c) => [c.key, 0])) : null));
    startedAt = Date.now();
    renderVariant();
    updateClock();
  }

  function formatClock(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function updateClock() {
    const el = root.querySelector('#vr5-clock');
    if (!el) return;
    el.hidden = !timerOn;
    if (timerOn) {
      const sec = Math.max(0, Math.floor((Date.now() - startedAt) / 1000));
      el.textContent = `Время: ${formatClock(sec)} / 90:00`;
    }
  }

  function stressGridHTML(task, picks, prefix, checkResult) {
    return `<div class="vpru5-stress-grid">${task.words.map((w, wi) => {
      const picked = Number(picks?.[wi] ?? -1);
      const resWord = checkResult?.perWord?.[wi];
      const letters = [...w.w].map((ch, li) => {
        const vow = isVowel(ch);
        let cls = 'vpru5-ch';
        if (!vow) cls += ' vpru5-cons';
        else {
          cls += ' vpru5-vowel';
          if (picked === li) cls += ' vpru5-picked';
          if (resWord) {
            if (li === w.pos) cls += ' vpru5-ok';
            else if (picked === li && picked !== w.pos) cls += ' vpru5-bad';
          }
        }
        const label = picked === li ? `${ch}\u0301` : ch;
        return `<button type="button" class="${cls}" data-stress-w="${wi}" data-stress-l="${li}" data-prefix="${prefix}"${vow ? '' : ' disabled'} aria-label="Буква ${esc(ch)}">${esc(label)}</button>`;
      }).join('');
      const note = resWord
        ? `<p class="vpru5-word-note ${resWord.ok ? 'vpru5-ok-text' : 'vpru5-bad-text'}">${resWord.ok ? 'Верно: ' : 'Нужно: '}${esc(w.note)}</p>`
        : `<p class="vpru5-word-note">Нажмите на ударную гласную.</p>`;
      return `<div class="vpru5-word"><strong>${wi + 1}.</strong><div class="vpru5-letters">${letters}</div>${note}</div>`;
    }).join('')}</div>`;
  }

  function taskInputHTML(task, val, prefix, checkResult) {
    if (task.kind === 'stress') return stressGridHTML(task, val, prefix, checkResult);
    if (task.kind === 'pair') {
      return `
        <label class="vpru5-field">${esc(task.fields[0].label)}
          <input type="text" id="${prefix}-pair-a" value="${esc(val?.a ?? '')}" autocomplete="off" spellcheck="false">
        </label>
        <label class="vpru5-field">${esc(task.fields[1].label)}
          <input type="text" id="${prefix}-pair-b" value="${esc(val?.b ?? '')}" autocomplete="off" spellcheck="false">
        </label>`;
    }
    if (task.kind === 'auto') {
      return `<label class="vpru5-field">Ваш ответ
        <input type="text" id="${prefix}-auto" value="${esc(val ?? '')}" autocomplete="off" spellcheck="false">
      </label>`;
    }
    if (task.fields) {
      return task.fields.map((f) => {
        const cur = val?.[f.key] ?? '';
        const promptLine = f.prompt ? `<span class="hint">${esc(f.prompt)}</span>` : '';
        return `<label class="vpru5-field">${esc(f.label)}${promptLine}
          <textarea data-field-key="${esc(f.key)}" data-prefix="${prefix}" rows="${f.rows || 2}" spellcheck="false">${esc(cur)}</textarea>
        </label>`;
      }).join('');
    }
    return `<label class="vpru5-field">Ваш ответ
      <textarea id="${prefix}-text" class="${task.num === 1 ? 'vpru5-big' : ''}" rows="${task.num === 1 ? 8 : 4}" spellcheck="false">${esc(val ?? '')}</textarea>
    </label>`;
  }

  function taskResultHTML(task, checkResult, critObj, prefix) {
    if (task.kind === 'stress') {
      return `<div class="vpru5-res ${checkResult.score === task.max ? '' : 'vpru5-warn'}">
        <p><strong>Баллы: ${checkResult.score} из ${task.max}</strong> (верно слов: ${checkResult.right} из ${checkResult.total}).</p>
        <p>${esc(task.sample)}</p>
      </div>`;
    }
    if (task.kind === 'pair') {
      return `<div class="vpru5-res ${checkResult.score === task.max ? '' : 'vpru5-warn'}">
        <p><strong>Баллы: ${checkResult.score} из ${task.max}</strong>. Пункт А: ${checkResult.okA ? 'верно (+1)' : 'пока нет (0)'}. Пункт Б: ${checkResult.okB ? 'верно (+1)' : 'пока нет (0)'}.</p>
        <div class="vpru5-sample">${esc(task.sample)}</div>
      </div>`;
    }
    if (task.kind === 'auto') {
      return `<div class="vpru5-res ${checkResult.ok ? '' : 'vpru5-warn'}">
        <p><strong>${checkResult.ok ? 'Верно!' : 'Пока не совпало.'} Баллы: ${checkResult.score} из ${task.max}.</strong></p>
        <div class="vpru5-sample">${esc(task.sample)}</div>
      </div>`;
    }
    const critHTML = task.criteria.map((c) => {
      const opts = Array.from({ length: c.max + 1 }, (_, n) => `<option value="${n}"${Number(critObj?.[c.key] ?? 0) === n ? ' selected' : ''}>${n} из ${c.max}</option>`).join('');
      return `<label>${esc(c.label)}<select data-crit-key="${esc(c.key)}" data-prefix="${prefix}">${opts}</select></label>`;
    }).join('');
    return `<div class="vpru5-res">
      <p><strong>Образец и самооценка (максимум ${pointsLabel(task.max)})</strong></p>
      <div class="vpru5-sample">${esc(task.sample)}</div>
      ${task.note ? `<p class="hint">${esc(task.note)}</p>` : ''}
      <div class="vpru5-crit">${critHTML}</div>
      <p><strong>Поставлено баллов: <span id="${prefix}-self-sum">${checkResult.score}</span> из ${task.max}</strong></p>
    </div>`;
  }

  function renderSummaryHTML() {
    const sum = total(scores, currentVariant.tasks);
    const m = mark(sum, SCALE);
    const checkedCount = graded.filter(Boolean).length;
    const rows = currentVariant.tasks.map((t, i) => `<tr><td>№ ${t.num}</td><td>${esc(t.short)}</td><td>${graded[i] ? `${scores[i]} / ${t.max}` : `не проверено (0 / ${t.max})`}</td></tr>`).join('');
    return `<div class="vpru5-summary" id="vr5-summary">
      <p><strong>Итого: ${sum} из ${MAX_SCORE} (${pointsLabel(sum)}) · Предполагаемая отметка: «${m}»</strong></p>
      <p>Проверено заданий: ${checkedCount} из ${currentVariant.tasks.length}. Шкала: 0–17 «2», 18–23 «3», 24–29 «4», 30–35 «5».</p>
      <div class="vpru5-table-wrap"><table class="vpru5-table"><thead><tr><th>Номер</th><th>Тема</th><th>Баллы</th></tr></thead><tbody>${rows}</tbody></table></div>
    </div>`;
  }

  function renderVariant() {
    const v = currentVariant;
    const t = v.tasks[taskIdx];
    const el = root.querySelector('#vr5-variant-body');
    if (!el) return;
    const checkRes = graded[taskIdx] ? checkTask(t, t.kind === 'self' ? critScores[taskIdx] : answers[taskIdx]) : null;
    const ctxHTML = t.context
      ? `<details class="vpru5-details" open><summary>${esc(t.contextLabel || 'Текст')}: «${esc(t.textTitle)}»</summary><div class="vpru5-text">${esc(t.context)}</div></details>`
      : '';
    const partText = `Часть ${t.part} (${t.part === 1 ? '45 мин' : '45 мин'}) · Максимум: ${pointsLabel(t.max)}`;

    el.innerHTML = `
      <div class="vpru5-card">
        <h3>Задание № ${t.num} – ${esc(t.short)}</h3>
        <p class="vpru5-meta">${partText} · Вопрос ${taskIdx + 1} из ${v.tasks.length} · ${esc(v.title)}</p>
        ${ctxHTML}
        <p class="vpru5-prompt">${esc(t.prompt)}</p>
        ${taskInputHTML(t, answers[taskIdx], 'vr5v', checkRes)}
        <details class="vpru5-details"><summary>Подсказка: какое правило вспомнить</summary><p>${esc(t.hint)}</p></details>
        <details class="vpru5-details"><summary>Ход решения по шагам</summary><p>${esc(t.steps)}</p></details>
        <div class="vpru5-actions">
          <button type="button" class="btn primary" id="vr5-check">${t.kind === 'self' ? 'Сверить с образцом' : 'Проверить'}</button>
          <button type="button" class="btn" id="vr5-prev"${taskIdx === 0 ? ' disabled' : ''}>Назад</button>
          <button type="button" class="btn" id="vr5-next"${taskIdx === v.tasks.length - 1 ? ' disabled' : ''}>Дальше</button>
          <button type="button" class="btn" id="vr5-finish">Подвести итог</button>
        </div>
        ${checkRes ? taskResultHTML(t, checkRes, critScores[taskIdx], 'vr5v') : ''}
      </div>
      <div id="vr5-summary-slot">${renderSummaryHTML()}</div>`;

    bindTaskInputs(el, 'vr5v', t, (newVal) => {
      answers[taskIdx] = newVal;
      if (graded[taskIdx] && t.kind !== 'self') {
        graded[taskIdx] = false;
        scores[taskIdx] = 0;
      }
      schitaem('vpru5');
    }, (critKey, val) => {
      critScores[taskIdx][critKey] = val;
      const res = checkTask(t, critScores[taskIdx]);
      scores[taskIdx] = res.score;
      const sEl = el.querySelector('#vr5v-self-sum');
      if (sEl) sEl.textContent = String(res.score);
      const slot = el.querySelector('#vr5-summary-slot');
      if (slot) slot.innerHTML = renderSummaryHTML();
      schitaem('vpru5');
    });

    el.querySelector('#vr5-check').onclick = () => {
      schitaem('vpru5');
      graded[taskIdx] = true;
      const res = checkTask(t, t.kind === 'self' ? critScores[taskIdx] : answers[taskIdx]);
      scores[taskIdx] = res.score;
      renderVariant();
    };
    el.querySelector('#vr5-prev').onclick = () => { if (taskIdx > 0) { taskIdx--; renderVariant(); } };
    el.querySelector('#vr5-next').onclick = () => { if (taskIdx < v.tasks.length - 1) { taskIdx++; renderVariant(); } };
    el.querySelector('#vr5-finish').onclick = () => {
      schitaem('vpru5');
      const sumEl = el.querySelector('#vr5-summary');
      if (sumEl) sumEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };
  }

  function renderTrain() {
    const el = root.querySelector('#vr5-train-body');
    if (!el) return;
    const t = trainBank[trainIdx % trainBank.length];
    const val = t.kind === 'stress' ? trainStress : t.kind === 'pair' ? trainPair : trainAns;
    const checkRes = trainChecked ? checkTask(t, t.kind === 'self' ? trainCrit : val) : null;
    const ctxHTML = t.context
      ? `<details class="vpru5-details" open><summary>${esc(t.contextLabel || 'Текст')}: «${esc(t.textTitle)}»</summary><div class="vpru5-text">${esc(t.context)}</div></details>`
      : '';

    el.innerHTML = `
      <div class="vpru5-card">
        <h3>Тренировка: № ${t.num} – ${esc(t.short)}</h3>
        <p class="vpru5-meta">Задание ${trainIdx + 1} из ${trainBank.length} · Верных: ${trainRight} из ${trainDone}</p>
        ${ctxHTML}
        <p class="vpru5-prompt">${esc(t.prompt)}</p>
        ${taskInputHTML(t, val, 'vr5t', checkRes)}
        <details class="vpru5-details"><summary>Подсказка: какое правило вспомнить</summary><p>${esc(t.hint)}</p></details>
        <details class="vpru5-details"><summary>Ход решения по шагам</summary><p>${esc(t.steps)}</p></details>
        <div class="vpru5-actions">
          <button type="button" class="btn primary" id="vr5-train-check">${t.kind === 'self' ? 'Сверить с образцом' : 'Проверить'}</button>
          <button type="button" class="btn" id="vr5-train-next">Следующее задание</button>
        </div>
        ${checkRes ? taskResultHTML(t, checkRes, trainCrit, 'vr5t') : ''}
      </div>`;

    bindTaskInputs(el, 'vr5t', t, (newVal) => {
      if (t.kind === 'stress') trainStress = newVal;
      else if (t.kind === 'pair') trainPair = newVal;
      else trainAns = newVal;
      schitaem('vpru5');
    }, (critKey, v) => {
      trainCrit[critKey] = v;
      const res = checkTask(t, trainCrit);
      const sEl = el.querySelector('#vr5t-self-sum');
      if (sEl) sEl.textContent = String(res.score);
      schitaem('vpru5');
    });

    el.querySelector('#vr5-train-check').onclick = () => {
      schitaem('vpru5');
      if (!trainChecked) {
        trainChecked = true;
        const res = checkTask(t, t.kind === 'self' ? trainCrit : val);
        trainDone++;
        if (res.score === t.max) trainRight++;
      }
      renderTrain();
    };
    el.querySelector('#vr5-train-next').onclick = () => {
      trainIdx = (trainIdx + 1) % trainBank.length;
      resetTrainItem();
      renderTrain();
    };
  }

  function resetTrainItem() {
    const t = trainBank[trainIdx % trainBank.length];
    trainAns = t.fields ? {} : '';
    trainStress = t.kind === 'stress' ? t.words.map(() => -1) : [];
    trainPair = { a: '', b: '' };
    trainChecked = false;
    trainCrit = t.criteria ? Object.fromEntries(t.criteria.map((c) => [c.key, 0])) : {};
  }

  function renderPlan() {
    const out = root.querySelector('#vr5-plan-out');
    if (!out) return;
    const checked = [...root.querySelectorAll('.vpru5-weak input:checked')].map((x) => Number(x.value));
    const dateVal = root.querySelector('#vr5-exam-date')?.value || '';
    const plan = buildStudyPlan(checked, dateVal);
    const rows = plan.days.map((d) => `<tr><td>День ${d.day}</td><td>${esc(d.date)}</td><td>${esc(d.topic)}</td></tr>`).join('');
    out.innerHTML = `<p><strong>${esc(plan.summary)}</strong></p>
      <div class="vpru5-table-wrap"><table class="vpru5-table"><thead><tr><th>День</th><th>Дата</th><th>Что повторить</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }

  function switchTab(name) {
    activeTab = name;
    root.querySelectorAll('.vpru5-tab').forEach((btn) => {
      btn.setAttribute('aria-selected', String(btn.dataset.tab === name));
    });
    root.querySelectorAll('.vpru5-panel').forEach((panel) => {
      panel.hidden = panel.dataset.panel !== name;
    });
  }

  function bindTaskInputs(container, prefix, task, onChange, onCrit) {
    if (task.kind === 'stress') {
      container.querySelectorAll(`[data-prefix="${prefix}"][data-stress-w]`).forEach((btn) => {
        btn.onclick = () => {
          const wi = Number(btn.dataset.stressW);
          const li = Number(btn.dataset.stressL);
          const cur = (prefix === 'vr5v' ? answers[taskIdx] : trainStress).slice();
          cur[wi] = li;
          onChange(cur);
          if (prefix === 'vr5v') renderVariant();
          else renderTrain();
        };
      });
    } else if (task.kind === 'pair') {
      const aEl = container.querySelector(`#${prefix}-pair-a`);
      const bEl = container.querySelector(`#${prefix}-pair-b`);
      const sync = () => onChange({ a: aEl?.value ?? '', b: bEl?.value ?? '' });
      if (aEl) aEl.oninput = sync;
      if (bEl) bEl.oninput = sync;
    } else if (task.kind === 'auto') {
      const el = container.querySelector(`#${prefix}-auto`);
      if (el) el.oninput = () => onChange(el.value);
    } else if (task.fields) {
      container.querySelectorAll(`textarea[data-prefix="${prefix}"][data-field-key]`).forEach((ta) => {
        ta.oninput = () => {
          const base = prefix === 'vr5v' ? (answers[taskIdx] || {}) : (typeof trainAns === 'object' ? trainAns : {});
          onChange({ ...base, [ta.dataset.fieldKey]: ta.value });
        };
      });
    } else {
      const el = container.querySelector(`#${prefix}-text`);
      if (el) el.oninput = () => onChange(el.value);
    }
    container.querySelectorAll(`select[data-prefix="${prefix}"][data-crit-key]`).forEach((sel) => {
      sel.onchange = () => onCrit(sel.dataset.critKey, Number(sel.value));
    });
  }

  root.innerHTML = `
    <div class="vpru5-tabs" role="tablist" aria-label="Режимы подготовки">
      <button type="button" class="vpru5-tab" role="tab" data-tab="variant" aria-selected="true" id="vr5-tab-variant">Решить вариант</button>
      <button type="button" class="vpru5-tab" role="tab" data-tab="train" aria-selected="false" id="vr5-tab-train">Тренировать номер</button>
      <button type="button" class="vpru5-tab" role="tab" data-tab="plan" aria-selected="false" id="vr5-tab-plan">Что подтянуть</button>
    </div>

    <div class="vpru5-panel" data-panel="variant">
      <div class="vpru5-controls">
        <label>Выберите вариант
          <select id="vr5-variant-sel">
            ${variants.map((v, i) => `<option value="${i}">${esc(v.title)}: ${esc(v.part1Title)} / ${esc(v.part2Title)}</option>`).join('')}
          </select>
        </label>
        <div class="vpru5-timer-row">
          <label class="vpru5-checkline"><input type="checkbox" id="vr5-timer-chk"> Таймер (90 мин)</label>
          <span class="vpru5-clock" id="vr5-clock">Время: 00:00 / 90:00</span>
        </div>
      </div>
      <div class="vpru5-actions">
        <button type="button" class="btn" id="vr5-new-var">Собрать новый вариант</button>
        <button type="button" class="btn" id="vr5-reset-var">Начать вариант заново</button>
      </div>
      <div id="vr5-variant-body"></div>
    </div>

    <div class="vpru5-panel" data-panel="train" hidden>
      <div class="vpru5-controls">
        <label>Выберите номер задания (1–10)
          <select id="vr5-train-sel">
            ${TASKS_META.map((m) => `<option value="${m.num}"${m.num === trainNum ? ' selected' : ''}>№ ${m.num} – ${esc(m.short)} (${pointsLabel(m.max)})</option>`).join('')}
          </select>
        </label>
      </div>
      <div id="vr5-train-body"></div>
    </div>

    <div class="vpru5-panel" data-panel="plan" hidden>
      <div class="vpru5-controls">
        <label>Дата вашей работы
          <input type="date" id="vr5-exam-date" value="2027-04-28">
        </label>
      </div>
      <p>Отметьте номера заданий, где чаще всего бывают ошибки:</p>
      <div class="vpru5-weak">
        ${TASKS_META.map((m) => `<label><input type="checkbox" value="${m.num}"${[1, 2, 4, 8].includes(m.num) ? ' checked' : ''}> № ${m.num}: ${esc(m.short)}</label>`).join('')}
      </div>
      <div id="vr5-plan-out"></div>
    </div>`;

  root.querySelectorAll('.vpru5-tab').forEach((btn) => {
    btn.onclick = () => switchTab(btn.dataset.tab);
  });

  root.querySelector('#vr5-variant-sel').onchange = (e) => {
    resetVariant(variants[Number(e.target.value)]);
  };
  root.querySelector('#vr5-new-var').onclick = () => {
    schitaem('vpru5');
    resetVariant(randomVariant());
  };
  root.querySelector('#vr5-reset-var').onclick = () => resetVariant(currentVariant);
  root.querySelector('#vr5-timer-chk').onchange = (e) => {
    timerOn = e.target.checked;
    updateClock();
  };

  root.querySelector('#vr5-train-sel').onchange = (e) => {
    trainNum = Number(e.target.value);
    trainBank = getBankByNumber(trainNum);
    trainIdx = 0;
    resetTrainItem();
    renderTrain();
  };

  root.querySelector('#vr5-exam-date').onchange = renderPlan;
  root.querySelectorAll('.vpru5-weak input').forEach((chk) => {
    chk.onchange = renderPlan;
  });

  resetVariant(variants[0]);
  resetTrainItem();
  renderTrain();
  renderPlan();
  timerHandle = setInterval(updateClock, 1000);
  root.addEventListener('DOMNodeRemoved', () => clearInterval(timerHandle));
  gotovo('vpru5');
}

if (typeof document !== 'undefined') {
  const el = document.getElementById('vpru5');
  if (el) mount(el);
}
