// Страница тренажёра «ВПР по русскому языку 7 класс 2027».
// Все поля и вывод внутри #vpru7. Без localStorage, cookies и сетевых запросов.

import {
  CHT_TEKSTY,
  MAX_BALLOV,
  SHKALA,
  SPEC,
  VOWELS,
  buildRandomVariant,
  checkTask,
  esc,
  formatStressWord,
  getRecommendations,
  getTasksByNum,
  getVariant,
  mark,
  pointsLabel,
  total,
} from './engine/vpru7.js';
import { gotovo, schitaem } from './engine/zadachka.js';

function isVowel(ch) {
  return VOWELS.indexOf(ch) !== -1;
}

function renderReadingText(readText) {
  return `<div class="vpru7-text-box"><p><b>${esc(readText.title)}</b></p>${readText.sentences
    .map((s, idx) => `<span class="vpru7-sent"><span class="vpru7-sent-num">(${idx + 1})</span>${esc(s)}</span>`)
    .join('')}</div>`;
}

function renderSpisText(task) {
  return `<div class="vpru7-text-box"><p><b>${esc(task.title)}</b></p><p>${esc(task.raw)}</p></div>`;
}

function renderInputArea(task, value, prefix) {
  if (task.mode === 'stress') {
    const picks = Array.isArray(value) ? value : task.words.map(() => -1);
    return `<div class="vpru7-stress-list">${task.words
      .map((w, wi) => {
        const letters = [...w.word]
          .map((ch, li) => {
            if (isVowel(ch)) {
              const active = Number(picks[wi]) === li;
              return `<button type="button" class="vpru7-vowel" data-wi="${wi}" data-li="${li}" aria-pressed="${active ? 'true' : 'false'}" aria-label="Ударение на букву ${esc(ch)}">${esc(ch)}</button>`;
            }
            return `<span class="vpru7-letter">${esc(ch)}</span>`;
          })
          .join('');
        return `<div class="vpru7-stress-row"><span class="vpru7-stress-num">${wi + 1})</span>${letters}</div>`;
      })
      .join('')}</div><p class="hint">Нажмите на ударную гласную в каждом слове.</p>`;
  }

  if (task.mode === 'fields') {
    const vals = Array.isArray(value) ? value : task.fields.map(() => '');
    return `<div class="vpru7-fields">${task.fields
      .map(
        (label, fi) =>
          `<label class="vpru7-field" for="${prefix}-f-${fi}">${esc(label)}<input id="${prefix}-f-${fi}" data-fi="${fi}" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="80" value="${esc(vals[fi] ?? '')}"></label>`
      )
      .join('')}</div>`;
  }

  if (task.mode === 'digits') {
    const val = Array.isArray(value) ? value.join('') : String(value ?? '');
    return `<div class="vpru7-fields"><label class="vpru7-field" for="${prefix}-digits">Номера верных утверждений<input id="${prefix}-digits" data-role="single" type="text" inputmode="numeric" autocomplete="off" spellcheck="false" maxlength="20" placeholder="Например: 13" value="${esc(val)}"></label></div><p class="hint">Запишите цифры подряд или через запятую. Одна ошибка снижает оценку на 1 балл.</p>`;
  }

  if (task.mode === 'word') {
    const val = Array.isArray(value) ? value[0] : String(value ?? '');
    return `<div class="vpru7-fields"><label class="vpru7-field" for="${prefix}-word">Ваш ответ (синоним или значение)<input id="${prefix}-word" data-role="single" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="100" value="${esc(val)}"></label></div>`;
  }

  const val = Array.isArray(value) ? value[0] : String(value ?? '');
  const tall = task.num === 1 || task.num === 13;
  return `<div class="vpru7-fields"><label class="vpru7-field" for="${prefix}-area">Ваш ответ<textarea id="${prefix}-area" data-role="single" class="vpru7-textarea${tall ? ' vpru7-textarea-tall' : ''}" spellcheck="false" placeholder="Напишите ответ здесь или выполните в тетради">${esc(val)}</textarea></label></div>`;
}

function renderTaskBody(task, variant) {
  const parts = [];
  if (task.num === 1) {
    parts.push(renderSpisText(task));
  } else if (task.num === 2 && variant) {
    parts.push(`<div class="vpru7-text-box"><p><b>Текст: ${esc(variant.spisText.title)}</b></p><p>${esc(variant.spisText.raw)}</p></div>`);
  } else if (task.num >= 8 && variant) {
    parts.push(renderReadingText(variant.readText));
  }

  parts.push(`<p>${esc(task.prompt)}</p>`);

  if (task.sentence) {
    parts.push(
      `<div class="vpru7-text-box">${task.sentence
        .split('\n')
        .map((line) => `<p>${esc(line)}</p>`)
        .join('')}</div>`
    );
  }
  if (task.items) {
    parts.push(`<ul class="vpru7-items">${task.items.map((it) => `<li>${esc(it)}</li>`).join('')}</ul>`);
  }
  return parts.join('');
}

function renderSolutionHTML(task, score, selfSelectId, checkRes) {
  const parts = [];
  if (task.mode === 'self') {
    parts.push(`<p><b>Образец ответа:</b></p><p>${esc(task.sample)}</p>`);
    if (task.criteria?.length) {
      parts.push(`<p><b>Критерии оценивания:</b></p><ul class="vpru7-crit">${task.criteria.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>`);
    }
    if (task.steps?.length) {
      parts.push(`<p><b>Ход проверки:</b></p><ol class="vpru7-crit">${task.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>`);
    }
    parts.push(
      `<label class="vpru7-field" for="${selfSelectId}">Самооценка (выставьте баллы по критериям)<select id="${selfSelectId}">${Array.from(
        { length: task.points + 1 },
        (_, j) => `<option value="${j}"${Number(score) === j ? ' selected' : ''}>${j} из ${task.points}</option>`
      ).join('')}</select></label>`
    );
    return { cls: 'vpru7-feedback', html: parts.join('') };
  }

  let cls = 'vpru7-feedback vpru7-feedback-bad';
  if (checkRes?.ok) cls = 'vpru7-feedback vpru7-feedback-ok';
  else if (checkRes && checkRes.score > 0) cls = 'vpru7-feedback vpru7-feedback-part';

  parts.push(`<p><b>${esc(checkRes?.message || '')}</b></p>`);
  if (task.mode === 'stress') {
    parts.push(`<p><b>Верные ударения:</b> ${task.words.map((w) => esc(formatStressWord(w))).join(', ')}</p>`);
  } else if (task.mode === 'fields') {
    parts.push(`<p><b>Верные ответы:</b> ${task.answers.map((a, idx) => `${idx + 1}) ${esc(a)}`).join('; ')}</p>`);
  } else {
    parts.push(`<p><b>Верный ответ:</b> ${esc(task.answer)}</p>`);
  }
  if (task.steps?.length) {
    parts.push(`<p><b>Ход решения:</b></p><ol class="vpru7-crit">${task.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>`);
  }
  parts.push(`<p><b>Баллы: ${checkRes ? checkRes.score : 0} из ${task.points}</b></p>`);
  return { cls, html: parts.join('') };
}

function emptyAnswerFor(task) {
  if (task.mode === 'stress') return task.words.map(() => -1);
  if (task.mode === 'fields') return task.fields.map(() => '');
  return '';
}

function mount(root) {
  root.classList.add('ym-hide-content', 'ym-disable-keys');
  root.innerHTML = `
    <div class="vpru7-tabs" role="tablist" aria-label="Режимы тренажёра">
      <button type="button" class="vpru7-tab" id="vr7-tab-var" role="tab" aria-selected="true" aria-controls="vr7-panel-var">Решить вариант</button>
      <button type="button" class="vpru7-tab" id="vr7-tab-one" role="tab" aria-selected="false" aria-controls="vr7-panel-one">Тренировать номер</button>
      <button type="button" class="vpru7-tab" id="vr7-tab-plan" role="tab" aria-selected="false" aria-controls="vr7-panel-plan">Что подтянуть</button>
    </div>

    <section id="vr7-panel-var" class="vpru7-panel" role="tabpanel" aria-labelledby="vr7-tab-var">
      <div class="vpru7-controls">
        <label class="vpru7-field" for="vr7-variant">Выберите вариант
          <select id="vr7-variant">
            ${Array.from({ length: 8 }, (_, j) => `<option value="${j}">Вариант ${j + 1}</option>`).join('')}
          </select>
        </label>
        <div class="vpru7-actions">
          <button type="button" class="btn" id="vr7-random">Собрать новый вариант</button>
        </div>
        <div class="vpru7-controls-wide">
          <label class="vpru7-checkline" for="vr7-timer-on"><input type="checkbox" id="vr7-timer-on"> Показывать таймер (90 мин)</label>
          <output id="vr7-timer" class="vpru7-timer" hidden>90:00</output>
          <button type="button" class="btn" id="vr7-reset">Начать заново</button>
        </div>
      </div>
      <div id="vr7-task-box" class="vpru7-card"></div>
      <div id="vr7-summary" class="vpru7-summary" role="status"></div>
    </section>

    <section id="vr7-panel-one" class="vpru7-panel" role="tabpanel" aria-labelledby="vr7-tab-one" hidden>
      <div class="vpru7-controls">
        <label class="vpru7-field" for="vr7-one-num">Выберите номер задания
          <select id="vr7-one-num">
            ${SPEC.map((s) => `<option value="${s.num}">№ ${s.num}: ${esc(s.short)} (${pointsLabel(s.points)})</option>`).join('')}
          </select>
        </label>
        <div class="vpru7-field">
          <span>Результат</span>
          <output id="vr7-one-score" class="vpru7-timer">Верно: 0 из 0</output>
        </div>
      </div>
      <div id="vr7-one-box" class="vpru7-card"></div>
    </section>

    <section id="vr7-panel-plan" class="vpru7-panel" role="tabpanel" aria-labelledby="vr7-tab-plan" hidden>
      <p>Отметьте номера заданий, в которых были ошибки (они подставляются автоматически после проверки варианта), и при желании укажите дату работы.</p>
      <div class="vpru7-controls">
        <label class="vpru7-field" for="vr7-exam-date">Дата работы (необязательно)
          <input id="vr7-exam-date" type="date">
        </label>
        <div class="vpru7-actions">
          <button type="button" class="btn primary" id="vr7-build-plan">Составить план</button>
        </div>
      </div>
      <div id="vr7-topics" class="vpru7-topics-grid">
        ${SPEC.map(
          (s) =>
            `<label class="vpru7-checkline" for="vr7-weak-${s.num}"><input type="checkbox" id="vr7-weak-${s.num}" data-weak="${s.num}"> № ${s.num}: ${esc(s.short)}</label>`
        ).join('')}
      </div>
      <div id="vr7-plan-out" class="vpru7-summary" role="status"></div>
    </section>
  `;

  const q = (s) => root.querySelector(s);

  // Переключение вкладок
  const tabs = [
    ['vr7-tab-var', 'vr7-panel-var'],
    ['vr7-tab-one', 'vr7-panel-one'],
    ['vr7-tab-plan', 'vr7-panel-plan'],
  ];
  function showTab(tabId) {
    for (const [tId, pId] of tabs) {
      const active = tId === tabId;
      q('#' + tId).setAttribute('aria-selected', active ? 'true' : 'false');
      q('#' + pId).hidden = !active;
    }
    if (tabId === 'vr7-tab-plan') renderPlan();
  }
  for (const [tId] of tabs) {
    q('#' + tId).addEventListener('click', () => {
      schitaem('vpru7');
      showTab(tId);
    });
  }

  // ---------- Помощник 1: Вариант ----------
  let variant = getVariant(0);
  let idx = 0;
  let answers = variant.tasks.map(emptyAnswerFor);
  let scores = variant.tasks.map(() => 0);
  let checked = variant.tasks.map(() => false);
  let results = variant.tasks.map(() => null);
  let timerOn = false;
  let startedAt = Date.now();
  let customSeed = 1001;

  function updateClock() {
    const out = q('#vr7-timer');
    out.hidden = !timerOn;
    if (!timerOn) return;
    const elapsed = Math.floor((Date.now() - startedAt) / 1000);
    const left = Math.max(0, 90 * 60 - elapsed);
    const mm = String(Math.floor(left / 60)).padStart(2, '0');
    const ss = String(left % 60).padStart(2, '0');
    out.textContent = left > 0 ? `${mm}:${ss}` : 'Время вышло';
  }

  function resetVariant(newVar) {
    variant = newVar;
    idx = 0;
    answers = variant.tasks.map(emptyAnswerFor);
    scores = variant.tasks.map(() => 0);
    checked = variant.tasks.map(() => false);
    results = variant.tasks.map(() => null);
    startedAt = Date.now();
    updateClock();
    renderVariantTask();
    renderSummary();
  }

  function renderSummary() {
    const sum = total(scores, variant.tasks);
    const done = checked.filter(Boolean).length;
    const gr = mark(sum, SHKALA);
    const weak = [];
    variant.tasks.forEach((t, k) => {
      if (checked[k] && scores[k] < t.points) weak.push(t.num);
    });
    // Синхронизируем галочки в разделе «Что подтянуть»
    if (done > 0) {
      SPEC.forEach((s) => {
        const cb = q(`#vr7-weak-${s.num}`);
        if (cb && weak.includes(s.num)) cb.checked = true;
      });
    }
    q('#vr7-summary').innerHTML = `
      <p class="vpru7-score-big">Баллы: ${sum} из ${MAX_BALLOV}${done ? ` · Отметка: «${gr}»` : ''}</p>
      <p>Проверено заданий: ${done} из ${variant.tasks.length}. Несверенные задания пока дают 0 баллов.</p>
      ${
        weak.length
          ? `<p>Есть ошибки в заданиях: ${weak.map((n) => `№ ${n}`).join(', ')}. Откройте вкладку «Что подтянуть», чтобы получить план повторения.</p>`
          : done === variant.tasks.length
            ? '<p>Все задания проверены без ошибок.</p>'
            : ''
      }
    `;
  }

  function renderVariantTask() {
    const task = variant.tasks[idx];
    const partLabel = task.part === 1 ? 'Часть 1 (45 мин)' : 'Часть 2 (45 мин)';
    const sol = checked[idx] ? renderSolutionHTML(task, scores[idx], 'vr7-self-pts', results[idx]) : null;
    q('#vr7-task-box').innerHTML = `
      <div class="vpru7-head">
        <h3>Задание ${task.num} из ${variant.tasks.length} · ${esc(task.short)}</h3>
        <span class="vpru7-badge">${partLabel} · ${pointsLabel(task.points)}</span>
      </div>
      ${renderTaskBody(task, variant)}
      <details class="vpru7-hint-box">
        <summary>Подсказка (какое правило вспомнить)</summary>
        <p class="vpru7-hint-body">${esc(task.hint)}</p>
      </details>
      ${renderInputArea(task, answers[idx], 'vr7-v')}
      <div class="vpru7-actions">
        <button type="button" class="btn primary" id="vr7-check">${task.mode === 'self' ? 'Сверить с образцом' : 'Проверить'}</button>
      </div>
      ${sol ? `<div class="${sol.cls}" id="vr7-fb" role="status">${sol.html}</div>` : ''}
      <div class="vpru7-nav">
        <button type="button" class="btn" id="vr7-prev"${idx === 0 ? ' disabled' : ''}>Назад</button>
        <button type="button" class="btn" id="vr7-next"${idx === variant.tasks.length - 1 ? ' disabled' : ''}>Дальше</button>
        <button type="button" class="btn" id="vr7-finish">Итог</button>
      </div>
    `;

    const box = q('#vr7-task-box');
    const clearCheck = () => {
      if (checked[idx]) {
        checked[idx] = false;
        scores[idx] = 0;
        results[idx] = null;
        const fb = q('#vr7-fb');
        if (fb) fb.remove();
        renderSummary();
      }
    };

    box.querySelectorAll('input, textarea').forEach((el) => {
      el.addEventListener('input', () => {
        schitaem('vpru7');
        if (task.mode === 'fields') {
          const arr = Array.isArray(answers[idx]) ? answers[idx].slice() : task.fields.map(() => '');
          arr[Number(el.dataset.fi)] = el.value;
          answers[idx] = arr;
        } else {
          answers[idx] = el.value;
        }
        clearCheck();
      });
    });

    box.querySelectorAll('.vpru7-vowel').forEach((btn) => {
      btn.addEventListener('click', () => {
        schitaem('vpru7');
        const wi = Number(btn.dataset.wi);
        const li = Number(btn.dataset.li);
        const arr = Array.isArray(answers[idx]) ? answers[idx].slice() : task.words.map(() => -1);
        arr[wi] = li;
        answers[idx] = arr;
        const row = btn.closest('.vpru7-stress-row');
        row.querySelectorAll('.vpru7-vowel').forEach((b) => {
          b.setAttribute('aria-pressed', Number(b.dataset.li) === li ? 'true' : 'false');
        });
        clearCheck();
      });
    });

    q('#vr7-check').addEventListener('click', () => {
      schitaem('vpru7');
      checked[idx] = true;
      if (task.mode !== 'self') {
        const res = checkTask(task, answers[idx]);
        results[idx] = res;
        scores[idx] = res.score;
      }
      renderVariantTask();
      renderSummary();
    });

    const selSelf = q('#vr7-self-pts');
    if (selSelf) {
      selSelf.addEventListener('change', () => {
        scores[idx] = Number(selSelf.value) || 0;
        renderSummary();
      });
    }

    q('#vr7-prev').addEventListener('click', () => {
      if (idx > 0) {
        idx -= 1;
        renderVariantTask();
      }
    });
    q('#vr7-next').addEventListener('click', () => {
      if (idx < variant.tasks.length - 1) {
        idx += 1;
        renderVariantTask();
      }
    });
    q('#vr7-finish').addEventListener('click', () => {
      schitaem('vpru7');
      renderSummary();
      q('#vr7-summary').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }

  q('#vr7-variant').addEventListener('change', (e) => {
    schitaem('vpru7');
    resetVariant(getVariant(Number(e.target.value) || 0));
  });
  q('#vr7-random').addEventListener('click', () => {
    schitaem('vpru7');
    customSeed += 37;
    resetVariant(buildRandomVariant(customSeed));
  });
  q('#vr7-reset').addEventListener('click', () => {
    schitaem('vpru7');
    resetVariant(variant);
  });
  q('#vr7-timer-on').addEventListener('change', (e) => {
    timerOn = e.target.checked;
    if (timerOn) startedAt = Date.now();
    updateClock();
  });
  setInterval(updateClock, 1000);

  // ---------- Помощник 2: Тренировка одного номера ----------
  let oneNum = 1;
  let oneTasks = getTasksByNum(oneNum);
  let oneIdx = 0;
  let oneAnswer = emptyAnswerFor(oneTasks[0]);
  let oneChecked = false;
  let oneResult = null;
  let oneSelfScore = 0;
  let oneRight = 0;
  let oneTotal = 0;

  function renderOneScore() {
    q('#vr7-one-score').textContent = `Верно: ${oneRight} из ${oneTotal}`;
  }

  function renderOneTask() {
    const task = oneTasks[oneIdx];
    const fakeVariant = { spisText: getVariant(oneIdx).spisText, readText: getVariant(oneIdx).readText };
    // Для текстов № 2 и № 8–13 подбираем точный текст по textId
    if (task.textId) {
      const mSpis = task.num === 2 ? getTasksByNum(1).find((x) => x.textId === task.textId) : null;
      if (mSpis) fakeVariant.spisText = { title: mSpis.title, raw: mSpis.raw };
      if (task.num >= 8) {
        const rt = CHT_TEKSTY.find((x) => x.id === task.textId);
        if (rt) fakeVariant.readText = rt;
      }
    }
    const sol = oneChecked ? renderSolutionHTML(task, oneSelfScore, 'vr7-one-self', oneResult) : null;
    q('#vr7-one-box').innerHTML = `
      <div class="vpru7-head">
        <h3>Задание № ${task.num} · карточка ${oneIdx + 1} из ${oneTasks.length}</h3>
        <span class="vpru7-badge">${pointsLabel(task.points)}</span>
      </div>
      ${renderTaskBody(task, fakeVariant)}
      <details class="vpru7-hint-box">
        <summary>Подсказка (какое правило вспомнить)</summary>
        <p class="vpru7-hint-body">${esc(task.hint)}</p>
      </details>
      ${renderInputArea(task, oneAnswer, 'vr7-o')}
      <div class="vpru7-actions">
        <button type="button" class="btn primary" id="vr7-one-check">${task.mode === 'self' ? 'Сверить с образцом' : 'Проверить'}</button>
        <button type="button" class="btn" id="vr7-one-next">Следующее</button>
      </div>
      ${sol ? `<div class="${sol.cls}" id="vr7-one-fb" role="status">${sol.html}</div>` : ''}
    `;

    const box = q('#vr7-one-box');
    box.querySelectorAll('input, textarea').forEach((el) => {
      el.addEventListener('input', () => {
        schitaem('vpru7');
        if (task.mode === 'fields') {
          const arr = Array.isArray(oneAnswer) ? oneAnswer.slice() : task.fields.map(() => '');
          arr[Number(el.dataset.fi)] = el.value;
          oneAnswer = arr;
        } else {
          oneAnswer = el.value;
        }
      });
    });

    box.querySelectorAll('.vpru7-vowel').forEach((btn) => {
      btn.addEventListener('click', () => {
        schitaem('vpru7');
        const wi = Number(btn.dataset.wi);
        const li = Number(btn.dataset.li);
        const arr = Array.isArray(oneAnswer) ? oneAnswer.slice() : task.words.map(() => -1);
        arr[wi] = li;
        oneAnswer = arr;
        const row = btn.closest('.vpru7-stress-row');
        row.querySelectorAll('.vpru7-vowel').forEach((b) => {
          b.setAttribute('aria-pressed', Number(b.dataset.li) === li ? 'true' : 'false');
        });
      });
    });

    q('#vr7-one-check').addEventListener('click', () => {
      schitaem('vpru7');
      if (!oneChecked) {
        oneChecked = true;
        if (task.mode !== 'self') {
          oneResult = checkTask(task, oneAnswer);
          oneTotal += 1;
          if (oneResult.ok) oneRight += 1;
          renderOneScore();
        }
      } else if (task.mode !== 'self') {
        oneResult = checkTask(task, oneAnswer);
      }
      renderOneTask();
    });

    const selOneSelf = q('#vr7-one-self');
    if (selOneSelf) {
      selOneSelf.addEventListener('change', () => {
        oneSelfScore = Number(selOneSelf.value) || 0;
        if (oneTotal === 0 || !selOneSelf.dataset.counted) {
          selOneSelf.dataset.counted = '1';
          oneTotal += 1;
          if (oneSelfScore === task.points) oneRight += 1;
          renderOneScore();
        }
      });
    }

    q('#vr7-one-next').addEventListener('click', () => {
      schitaem('vpru7');
      oneIdx = (oneIdx + 1) % oneTasks.length;
      oneAnswer = emptyAnswerFor(oneTasks[oneIdx]);
      oneChecked = false;
      oneResult = null;
      oneSelfScore = 0;
      renderOneTask();
    });
  }

  q('#vr7-one-num').addEventListener('change', (e) => {
    schitaem('vpru7');
    oneNum = Number(e.target.value) || 1;
    oneTasks = getTasksByNum(oneNum);
    oneIdx = 0;
    oneAnswer = emptyAnswerFor(oneTasks[0]);
    oneChecked = false;
    oneResult = null;
    oneSelfScore = 0;
    renderOneTask();
  });

  // ---------- Помощник 3: Что подтянуть ----------
  function renderPlan() {
    const weak = Array.from(root.querySelectorAll('[data-weak]:checked')).map((cb) => Number(cb.dataset.weak));
    const dateVal = q('#vr7-exam-date').value;
    if (!weak.length) {
      q('#vr7-plan-out').innerHTML = '<p>Выберите хотя бы одно задание выше, чтобы получить список тем и план по дням.</p>';
      return;
    }
    const rec = getRecommendations(weak, dateVal);
    q('#vr7-plan-out').innerHTML = `
      <p><b>Темы для повторения (${rec.topics.length}):</b></p>
      <ul class="vpru7-err-list">${rec.topics.map((t) => `<li>№ ${t.num} – ${esc(t.topic)}</li>`).join('')}</ul>
      <p><b>План на ${rec.plan.length} дней</b> (дней до работы: ${rec.days}):</p>
      <ol class="vpru7-plan-list">${rec.plan.map((p) => `<li>День ${p.day}: <b>${esc(p.title)}</b> – ${esc(p.action)}</li>`).join('')}</ol>
    `;
  }

  q('#vr7-build-plan').addEventListener('click', () => {
    schitaem('vpru7');
    renderPlan();
  });

  // Первичная отрисовка
  renderVariantTask();
  renderSummary();
  renderOneTask();
  renderPlan();
  gotovo('vpru7');
}

if (typeof document !== 'undefined') {
  const root = document.getElementById('vpru7');
  if (root) mount(root);
}
