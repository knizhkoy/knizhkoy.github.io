// Интерактивная часть страницы «ВПР по английскому языку 5, 6, 7, 8 класс 2027».
import {
  CLASSES,
  ballySlovo,
  countWords,
  esc,
  getMeta,
  getVariants,
  gotovyyVariant,
  ocenkaPoBallam,
  podgotovkaPoTemam,
  proveritOtvet,
  sobratVariant,
  summaBallov,
  zadaniyaPoTipu
} from './engine/vprang58.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('vprang58');
if (root) {
  const state = {
    grade: 5,
    tab: 'variant', // 'variant' | 'train' | 'plan'
    variantMode: 'ready', // 'ready' | 'custom'
    variantIdx: 0,
    seed: 101,
    tasks: [],
    answers: {}, // taskId -> { parts: [], text: '', selfScore: '' }
    results: {}, // taskId -> result
    shownHints: {}, // taskId -> bool
    timerOn: false,
    timerSec: 45 * 60,
    timerHandle: null,
    trainType: '1',
    trainIdx: 0,
    trainDone: 0,
    trainFull: 0,
    trainChecked: false,
    trainResult: null,
    trainHint: false,
    trainAnswer: { parts: [], text: '', selfScore: '' },
    planTarget: '4',
    planWeak: { '1': true, '2': true, '3': true, '4': true },
    planDate: '',
    planData: null
  };

  function emptyAnswer(task) {
    const len = task && Array.isArray(task.items) ? task.items.length : 0;
    return {
      parts: Array.from({ length: len }, () => ''),
      text: '',
      selfScore: ''
    };
  }

  function ensureAnswer(store, task) {
    if (!store[task.id]) store[task.id] = emptyAnswer(task);
    return store[task.id];
  }

  function loadVariant() {
    if (state.variantMode === 'ready') {
      state.tasks = gotovyyVariant(state.grade, state.variantIdx);
    } else {
      state.tasks = sobratVariant(state.grade, state.seed);
    }
    state.answers = {};
    state.results = {};
    state.shownHints = {};
    for (const t of state.tasks) {
      state.answers[t.id] = emptyAnswer(t);
    }
  }

  function stopTimer() {
    if (state.timerHandle) {
      clearInterval(state.timerHandle);
      state.timerHandle = null;
    }
    state.timerOn = false;
  }

  function startTimer() {
    stopTimer();
    state.timerOn = true;
    state.timerHandle = setInterval(() => {
      if (state.timerSec > 0) {
        state.timerSec -= 1;
        const el = document.getElementById('va5-timer-val');
        if (el) el.textContent = formatTime(state.timerSec);
      } else {
        stopTimer();
        const el = document.getElementById('va5-timer-val');
        if (el) el.textContent = '00:00 (время вышло)';
      }
    }, 1000);
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function currentTrainTask() {
    const list = zadaniyaPoTipu(state.grade, state.trainType);
    if (!list.length) return null;
    return list[state.trainIdx % list.length];
  }

  function getUserRaw(task, ansObj) {
    if (task.kind === 'open') return ansObj.selfScore;
    return ansObj.parts;
  }

  function renderSubitemsHtml(task, ansObj, resObj, prefix) {
    if (!Array.isArray(task.items) || !task.items.length) return '';
    const partMap = new Map();
    if (resObj && Array.isArray(resObj.parts)) {
      for (const p of resObj.parts) partMap.set(p.index, p);
    }
    return `<div class="vangl-subitems">${task.items.map((item, idx) => {
      const i1 = idx + 1;
      const pRes = partMap.get(i1);
      const cls = pRes ? (pRes.ok ? ' vangl-subitem-ok' : ' vangl-subitem-err') : '';
      const fieldId = `${prefix}-${task.id}-${i1}`;
      let control = '';
      if (task.kind === 'match5') {
        const val = String(ansObj.parts[idx] ?? '');
        const optsHtml = item.opts.map((opt, oi) => {
          const ov = String(oi + 1);
          return `<option value="${ov}"${val === ov ? ' selected' : ''}>${ov}. ${esc(opt)}</option>`;
        }).join('');
        control = `<select id="${fieldId}" class="vangl-select" data-task="${esc(task.id)}" data-idx="${idx}" data-mode="${prefix}">
          <option value="">Выберите вариант</option>
          ${optsHtml}
        </select>`;
      } else {
        const val = String(ansObj.parts[idx] ?? '');
        control = `<input id="${fieldId}" type="text" class="vangl-input" autocomplete="off" spellcheck="false" placeholder="Слово или форма" value="${esc(val)}" data-task="${esc(task.id)}" data-idx="${idx}" data-mode="${prefix}">`;
      }
      const note = pRes
        ? `<p class="vangl-subitem-note">${pRes.ok ? 'Верно (+1 балл).' : `Неверно (0 баллов). Правильно: <b>${esc(String(pRes.expected))}</b>.`}</p>`
        : '';
      return `<div class="vangl-subitem${cls}">
        <p class="vangl-subitem-q"><label for="${fieldId}">${esc(item.q)}</label></p>
        ${control}
        ${note}
      </div>`;
    }).join('')}</div>`;
  }

  function renderTask4Html(task, ansObj, resObj, prefix) {
    const meta = getMeta(state.grade);
    const wc = countWords(ansObj.text);
    const overMax = wc > meta.emailMax;
    const textId = `${prefix}-text-${task.id}`;
    const scoreId = `${prefix}-score-${task.id}`;
    const opts = Array.from({ length: task.maxPoints + 1 }, (_, n) => {
      const sel = String(ansObj.selfScore) === String(n) ? ' selected' : '';
      return `<option value="${n}"${sel}>${n} ${ballySlovo(n)}</option>`;
    }).join('');
    const criteriaHtml = Array.isArray(task.criteria)
      ? `<ul class="vangl-steps">${task.criteria.map(c => `<li>${esc(c)}</li>`).join('')}</ul>`
      : '';
    return `
      <div class="vangl-field">
        <label for="${textId}">Ваш текст письма (для подсчёта слов, никуда не отправляется)</label>
        <textarea id="${textId}" class="vangl-textarea" placeholder="Dear Tom, ..." data-text-task="${esc(task.id)}" data-mode="${prefix}">${esc(ansObj.text)}</textarea>
      </div>
      <p class="vangl-counter${overMax ? ' vangl-counter-warn' : ''}" id="${prefix}-wc-${task.id}">
        Слов: ${wc}. Ориентир для ${state.grade} класса: ${meta.emailLimit}${overMax ? ' (превышен предел, сократите текст)' : ''}.
      </p>
      <details class="vangl-details">
        <summary>Образец ответа и учебные критерии самооценки</summary>
        <p class="vangl-script">${esc(task.sample || '')}</p>
        <p class="vangl-audio-note">Разбивка по критериям учебная: в описании ВПР 2027 её нет.</p>
        ${criteriaHtml}
      </details>
      <div class="vangl-field">
        <label for="${scoreId}">Самооценка по учебным критериям (0–${task.maxPoints} баллов)</label>
        <select id="${scoreId}" class="vangl-select" data-score-task="${esc(task.id)}" data-mode="${prefix}">
          <option value="">Выберите баллы после проверки</option>
          ${opts}
        </select>
      </div>
    `;
  }

  function renderFeedbackHtml(task, resObj) {
    if (!resObj) return '';
    const cls = resObj.ball === resObj.max
      ? 'vangl-feedback-ok'
      : resObj.ball > 0
        ? 'vangl-feedback-part'
        : 'vangl-feedback-err';
    const stepsHtml = Array.isArray(task.steps) && task.steps.length
      ? `<ul class="vangl-steps">${task.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ul>`
      : '';
    return `<div class="vangl-feedback ${cls}" id="va5-fb-${task.id}">
      <strong>${esc(resObj.message)}</strong>
      <div>Баллы: ${resObj.ball} из ${resObj.max}. Ответ: <b>${esc(task.displayAnswer)}</b>.</div>
      ${stepsHtml}
    </div>`;
  }

  // Чтение вслух голосом самого устройства, два раза
  let govorit = 0;
  function zamolchat() { govorit += 1; try { window.speechSynthesis?.cancel(); } catch { /* голоса нет */ } }
  function prochitat(tekst, kuda) {
    zamolchat();
    const moy = govorit;
    const synth = window.speechSynthesis;
    const golosa = synth ? synth.getVoices().filter((v) => /^en/i.test(v.lang) && v.localService) : [];
    const golos = golosa.find((v) => /GB/i.test(v.lang)) || golosa[0];
    if (!golos || !window.SpeechSynthesisUtterance) { kuda.textContent = 'На устройстве нет английского голоса. Попросите взрослого прочитать текст два раза.'; return; }
    const repliki = tekst.split('\n').map((s) => s.replace(/^[A-Z][A-Za-z .]*: /, ''));
    const chitat = (raz) => {
      kuda.textContent = `Чтение ${raz} из 2. Нажмите ещё раз, чтобы начать сначала.`;
      repliki.forEach((s, i) => {
        const u = new window.SpeechSynthesisUtterance(s);
        u.lang = golos.lang; u.voice = golos; u.rate = 0.85;
        if (i === repliki.length - 1) u.onend = () => { if (moy !== govorit) return; if (raz === 1) setTimeout(() => { if (moy === govorit) chitat(2); }, 2500); else kuda.textContent = 'Текст прочитан два раза.'; };
        synth.speak(u);
      });
    };
    chitat(1);
  }

  function renderTaskCard(task, ansObj, resObj, showHint, prefix, showCheckBtn) {
    const audioBlock = task.audioScript
      ? `<div class="vangl-actions"><button type="button" class="vangl-btn vangl-btn-primary" data-listen="${esc(task.id)}" data-mode="${prefix}">Прослушать два раза</button></div>
        <p class="vangl-audio-note" id="${prefix}-golos" role="status"></p>
        <details class="vangl-details">
          <summary>Текст для взрослого, если голоса нет</summary>
          <p class="vangl-audio-note">Прочитайте текст вслух два раза, имена перед репликами не читайте. В школе на ВПР включат аудиозапись.</p>
          <p class="vangl-script">${esc(task.audioScript)}</p>
        </details>`
      : '';
    const body = task.kind === 'open'
      ? renderTask4Html(task, ansObj, resObj, prefix)
      : renderSubitemsHtml(task, ansObj, resObj, prefix);
    const hintHtml = showHint
      ? `<div class="vangl-feedback"><strong>Подсказка:</strong> ${esc(task.hint)}</div>`
      : '';
    return `<section class="vangl-card" id="${prefix}-card-${task.id}">
      <div class="vangl-card-head">
        <h3 class="vangl-card-title">Задание ${esc(task.type)}. ${esc(task.title)}</h3>
        <span class="vangl-badge">до ${task.maxPoints} ${ballySlovo(task.maxPoints)}</span>
      </div>
      <p class="vangl-prompt">${esc(task.prompt)}</p>
      ${audioBlock}
      ${body}
      <div class="vangl-actions">
        ${showCheckBtn ? `<button type="button" class="vangl-btn vangl-btn-primary" data-check-task="${esc(task.id)}" data-mode="${prefix}">Проверить</button>` : ''}
        <button type="button" class="vangl-btn" data-hint-task="${esc(task.id)}" data-mode="${prefix}">Подсказка</button>
      </div>
      ${hintHtml}
      ${renderFeedbackHtml(task, resObj)}
    </section>`;
  }

  function renderVariantTab() {
    const meta = getMeta(state.grade);
    const variants = getVariants(state.grade);
    const vOpts = variants.map((_, i) => `<option value="${i}"${state.variantMode === 'ready' && state.variantIdx === i ? ' selected' : ''}>Вариант ${i + 1}</option>`).join('');
    const checkedCount = state.tasks.filter(t => Boolean(state.results[t.id])).length;
    const totalBalls = summaBallov(state.tasks.map(t => state.results[t.id]?.ball || 0));
    let summaryHtml = `<div class="vangl-summary" id="va5-summary">
      В варианте ${state.tasks.length} задания, максимум ${meta.maxPoints} ${ballySlovo(meta.maxPoints)}. Проверено: ${checkedCount} из ${state.tasks.length}.
      ${checkedCount === state.tasks.length
        ? ` Итог: <b>${totalBalls} из ${meta.maxPoints} ${ballySlovo(meta.maxPoints)}</b>, отметка <b>${ocenkaPoBallam(totalBalls, state.grade).label}</b>.`
        : ' Отметка появится, когда проверите все 4 задания.'}
    </div>`;

    const cards = state.tasks.map(t => renderTaskCard(
      t,
      ensureAnswer(state.answers, t),
      state.results[t.id] || null,
      Boolean(state.shownHints[t.id]),
      'va5v',
      true
    )).join('');

    return `
      <div class="vangl-controls">
        <div class="vangl-field">
          <label for="va5-var-select">Готовый вариант (${state.grade} класс)</label>
          <select id="va5-var-select" class="vangl-select">${vOpts}</select>
        </div>
        <div class="vangl-actions">
          <button type="button" class="vangl-btn" id="va5-new-var">Собрать новый</button>
          <button type="button" class="vangl-btn vangl-btn-primary" id="va5-check-all">Проверить весь вариант</button>
        </div>
      </div>
      <div class="vangl-timer">
        <span>Таймер (45 минут):</span>
        <span class="vangl-timer-val" id="va5-timer-val">${formatTime(state.timerSec)}</span>
        <button type="button" class="vangl-btn" id="va5-timer-toggle">${state.timerOn ? 'Выключить таймер' : 'Включить таймер'}</button>
        <button type="button" class="vangl-btn" id="va5-timer-reset">Сбросить</button>
      </div>
      ${state.variantMode === 'custom' ? `<p class="vangl-audio-note">Собран вариант, номер партии: ${state.seed}.</p>` : ''}
      ${summaryHtml}
      ${cards}
    `;
  }

  function renderTrainTab() {
    const task = currentTrainTask();
    const list = zadaniyaPoTipu(state.grade, state.trainType);
    const card = task
      ? renderTaskCard(task, state.trainAnswer, state.trainResult, state.trainHint, 'va5t', true)
      : '';
    return `
      <div class="vangl-controls">
        <div class="vangl-field">
          <label for="va5-train-type">Выберите номер задания (${state.grade} класс)</label>
          <select id="va5-train-type" class="vangl-select">
            <option value="1"${state.trainType === '1' ? ' selected' : ''}>Задание 1 (аудирование)</option>
            <option value="2"${state.trainType === '2' ? ' selected' : ''}>Задание 2 (чтение)</option>
            <option value="3"${state.trainType === '3' ? ' selected' : ''}>Задание 3 (грамматика и лексика)</option>
            <option value="4"${state.trainType === '4' ? ' selected' : ''}>Задание 4 (электронное письмо)</option>
          </select>
        </div>
        <div class="vangl-actions">
          <button type="button" class="vangl-btn" id="va5-train-next">Следующее задание</button>
        </div>
      </div>
      <div class="vangl-summary" id="va5-train-stat">
        Задание ${(state.trainIdx % Math.max(1, list.length)) + 1} из ${list.length}.
        Проверено в серии: ${state.trainDone}. На максимум: ${state.trainFull}.
      </div>
      ${card}
    `;
  }

  function renderPlanTab() {
    const plan = state.planData || podgotovkaPoTemam(
      Object.keys(state.planWeak).filter(k => state.planWeak[k]),
      state.planTarget,
      state.planDate
    );
    const weeksHtml = plan.plan.map(item => `
      <div class="vangl-plan-item">
        <strong>Неделя ${item.week}.</strong> ${esc(item.topic)} (до ${item.gain} ${ballySlovo(item.gain)}). ${esc(item.action)}
      </div>
    `).join('');
    return `
      <div class="vangl-controls">
        <div class="vangl-field">
          <label for="va5-plan-target">Нужная отметка</label>
          <select id="va5-plan-target" class="vangl-select">
            <option value="3"${String(state.planTarget) === '3' ? ' selected' : ''}>«3» (от 10 баллов)</option>
            <option value="4"${String(state.planTarget) === '4' ? ' selected' : ''}>«4» (от 15 баллов)</option>
            <option value="5"${String(state.planTarget) === '5' ? ' selected' : ''}>«5» (от 22 баллов)</option>
          </select>
        </div>
        <div class="vangl-field">
          <label for="va5-plan-date">Дата работы (необязательно)</label>
          <input id="va5-plan-date" type="date" class="vangl-input" value="${esc(state.planDate)}">
        </div>
      </div>
      <div class="vangl-checks">
        <strong>Какие задания даются сложнее:</strong>
        <label class="vangl-check"><input type="checkbox" data-weak="1"${state.planWeak['1'] ? ' checked' : ''}> Задание 1: аудирование (5 баллов)</label>
        <label class="vangl-check"><input type="checkbox" data-weak="2"${state.planWeak['2'] ? ' checked' : ''}> Задание 2: чтение (5 баллов)</label>
        <label class="vangl-check"><input type="checkbox" data-weak="3"${state.planWeak['3'] ? ' checked' : ''}> Задание 3: грамматика и лексика (5 баллов)</label>
        <label class="vangl-check"><input type="checkbox" data-weak="4"${state.planWeak['4'] ? ' checked' : ''}> Задание 4: электронное письмо (10 баллов)</label>
      </div>
      <div class="vangl-actions">
        <button type="button" class="vangl-btn vangl-btn-primary" id="va5-plan-build">Составить план</button>
      </div>
      <div class="vangl-summary" id="va5-plan-summary">
        Цель: отметка «${plan.targetGrade}» (нужно минимум ${plan.minScore} ${ballySlovo(plan.minScore)} из 25).
        Потенциальный прирост по отмеченным темам: до ${plan.potentialGain} ${ballySlovo(plan.potentialGain)}.
        Недель в плане: ${plan.weeks}.
      </div>
      <div class="vangl-plan-list">${weeksHtml}</div>
    `;
  }

  function render() {
    const meta = getMeta(state.grade);
    const gradeBtns = CLASSES.map(g => `<button type="button" class="vangl-grade-btn" data-grade="${g}" aria-pressed="${state.grade === g ? 'true' : 'false'}">${g} класс</button>`).join('');
    const tabs = [
      ['variant', 'Решить вариант'],
      ['train', 'Тренировать один номер'],
      ['plan', 'Мой план']
    ].map(([k, lbl]) => `<button type="button" class="vangl-tab-btn" data-tab="${k}" aria-pressed="${state.tab === k ? 'true' : 'false'}">${lbl}</button>`).join('');

    let content = '';
    if (state.tab === 'variant') content = renderVariantTab();
    else if (state.tab === 'train') content = renderTrainTab();
    else content = renderPlanTab();

    root.innerHTML = `<div class="vangl-app">
      <div class="vangl-bar" role="group" aria-label="Выбор класса">${gradeBtns}</div>
      <div class="vangl-meta" id="va5-meta">
        <b>${esc(meta.label)}</b>: 4 задания, ${meta.minutes} минут, максимум ${meta.maxPoints} ${ballySlovo(meta.maxPoints)}.
        Шкала: 0–9 «2», 10–14 «3», 15–21 «4», 22–25 «5». Письмо: ${esc(meta.emailLimit)}.
      </div>
      <div class="vangl-bar" role="group" aria-label="Режим работы">${tabs}</div>
      ${content}
    </div>`;

    bindEvents();
  }

  function bindEvents() {
    root.querySelectorAll('[data-grade]').forEach(btn => {
      btn.addEventListener('click', () => {
        const g = Number(btn.getAttribute('data-grade'));
        if (g === state.grade) return;
        zamolchat();
        state.grade = g;
        state.variantMode = 'ready';
        state.variantIdx = 0;
        loadVariant();
        const tt = currentTrainTask();
        state.trainIdx = 0;
        state.trainAnswer = emptyAnswer(tt);
        state.trainResult = null;
        state.trainHint = false;
        stopTimer();
        state.timerSec = 45 * 60;
        render();
      });
    });

    root.querySelectorAll('[data-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.tab = btn.getAttribute('data-tab');
        zamolchat();
        if (state.tab === 'train') {
          const tt = currentTrainTask();
          if (tt && !state.trainAnswer.parts.length && Array.isArray(tt.items) && tt.items.length) {
            state.trainAnswer = emptyAnswer(tt);
          }
        }
        render();
      });
    });

    root.querySelectorAll('[data-listen]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-listen');
        const mode = btn.getAttribute('data-mode');
        const task = state.tasks.find(q => q.id === id) || currentTrainTask();
        const kuda = document.getElementById(`${mode}-golos`);
        if (task && task.audioScript && kuda) prochitat(task.audioScript, kuda);
      });
    });

    const varSelect = document.getElementById('va5-var-select');
    if (varSelect) {
      varSelect.addEventListener('change', () => {
        state.variantMode = 'ready';
        state.variantIdx = Number(varSelect.value) || 0;
        zamolchat();
        loadVariant();
        render();
      });
    }

    const newVarBtn = document.getElementById('va5-new-var');
    if (newVarBtn) {
      newVarBtn.addEventListener('click', () => {
        state.variantMode = 'custom';
        state.seed = state.seed + 17;
        zamolchat();
        loadVariant();
        render();
      });
    }

    const checkAllBtn = document.getElementById('va5-check-all');
    if (checkAllBtn) {
      checkAllBtn.addEventListener('click', () => {
        for (const t of state.tasks) {
          const ansObj = ensureAnswer(state.answers, t);
          state.results[t.id] = proveritOtvet(t, getUserRaw(t, ansObj));
        }
        schitaem();
        render();
      });
    }

    const timerToggle = document.getElementById('va5-timer-toggle');
    if (timerToggle) {
      timerToggle.addEventListener('click', () => {
        if (state.timerOn) stopTimer();
        else startTimer();
        render();
      });
    }

    const timerReset = document.getElementById('va5-timer-reset');
    if (timerReset) {
      timerReset.addEventListener('click', () => {
        stopTimer();
        state.timerSec = 45 * 60;
        render();
      });
    }

    // Ввод подпунктов
    root.querySelectorAll('[data-task][data-idx]').forEach(el => {
      const eventName = el.tagName === 'SELECT' ? 'change' : 'input';
      el.addEventListener(eventName, () => {
        const taskId = el.getAttribute('data-task');
        const idx = Number(el.getAttribute('data-idx'));
        const mode = el.getAttribute('data-mode');
        if (mode === 'va5t') {
          state.trainAnswer.parts[idx] = el.value;
          state.trainResult = null;
        } else {
          if (!state.answers[taskId]) state.answers[taskId] = { parts: [], text: '', selfScore: '' };
          state.answers[taskId].parts[idx] = el.value;
          delete state.results[taskId];
        }
      });
    });

    // Текст письма + живой счётчик слов
    root.querySelectorAll('[data-text-task]').forEach(el => {
      el.addEventListener('input', () => {
        const taskId = el.getAttribute('data-text-task');
        const mode = el.getAttribute('data-mode');
        const meta = getMeta(state.grade);
        if (mode === 'va5t') {
          state.trainAnswer.text = el.value;
        } else if (state.answers[taskId]) {
          state.answers[taskId].text = el.value;
        }
        const wc = countWords(el.value);
        const overMax = wc > meta.emailMax;
        const wcEl = document.getElementById(`${mode}-wc-${taskId}`);
        if (wcEl) {
          wcEl.textContent = `Слов: ${wc}. Ориентир для ${state.grade} класса: ${meta.emailLimit}${overMax ? ' (превышен предел, сократите текст)' : ''}.`;
          wcEl.classList.toggle('vangl-counter-warn', overMax);
        }
      });
    });

    // Самооценка письма
    root.querySelectorAll('[data-score-task]').forEach(el => {
      el.addEventListener('change', () => {
        const taskId = el.getAttribute('data-score-task');
        const mode = el.getAttribute('data-mode');
        if (mode === 'va5t') {
          state.trainAnswer.selfScore = el.value;
          state.trainResult = null;
        } else if (state.answers[taskId]) {
          state.answers[taskId].selfScore = el.value;
          delete state.results[taskId];
        }
      });
    });

    // Кнопки «Проверить»
    root.querySelectorAll('[data-check-task]').forEach(btn => {
      btn.addEventListener('click', () => {
        const taskId = btn.getAttribute('data-check-task');
        const mode = btn.getAttribute('data-mode');
        if (mode === 'va5t') {
          const task = currentTrainTask();
          if (!task) return;
          state.trainResult = proveritOtvet(task, getUserRaw(task, state.trainAnswer));
          state.trainDone += 1;
          if (state.trainResult.ball === state.trainResult.max) state.trainFull += 1;
        } else {
          const task = state.tasks.find(t => t.id === taskId);
          if (!task) return;
          const ansObj = ensureAnswer(state.answers, task);
          state.results[task.id] = proveritOtvet(task, getUserRaw(task, ansObj));
        }
        schitaem();
        render();
      });
    });

    // Кнопки «Подсказка»
    root.querySelectorAll('[data-hint-task]').forEach(btn => {
      btn.addEventListener('click', () => {
        const taskId = btn.getAttribute('data-hint-task');
        const mode = btn.getAttribute('data-mode');
        if (mode === 'va5t') state.trainHint = !state.trainHint;
        else state.shownHints[taskId] = !state.shownHints[taskId];
        render();
      });
    });

    // Тренажёр по номеру
    const trainTypeSel = document.getElementById('va5-train-type');
    if (trainTypeSel) {
      trainTypeSel.addEventListener('change', () => {
        state.trainType = trainTypeSel.value;
        state.trainIdx = 0;
        const tt = currentTrainTask();
        state.trainAnswer = emptyAnswer(tt);
        state.trainResult = null;
        state.trainHint = false;
        render();
      });
    }

    const trainNext = document.getElementById('va5-train-next');
    if (trainNext) {
      trainNext.addEventListener('click', () => {
        state.trainIdx += 1;
        const tt = currentTrainTask();
        state.trainAnswer = emptyAnswer(tt);
        state.trainResult = null;
        state.trainHint = false;
        render();
      });
    }

    // План подготовки
    const planTarget = document.getElementById('va5-plan-target');
    if (planTarget) {
      planTarget.addEventListener('change', () => { state.planTarget = planTarget.value; });
    }
    const planDate = document.getElementById('va5-plan-date');
    if (planDate) {
      planDate.addEventListener('change', () => { state.planDate = planDate.value; });
    }
    root.querySelectorAll('[data-weak]').forEach(cb => {
      cb.addEventListener('change', () => {
        state.planWeak[cb.getAttribute('data-weak')] = cb.checked;
      });
    });
    const planBuild = document.getElementById('va5-plan-build');
    if (planBuild) {
      planBuild.addEventListener('click', () => {
        const weak = Object.keys(state.planWeak).filter(k => state.planWeak[k]);
        state.planData = podgotovkaPoTemam(weak, state.planTarget, state.planDate);
        render();
      });
    }
  }

  loadVariant();
  render();
  gotovo('vprang58');
}
