// Интерактивная страница ВПР по русскому языку для 8 класса (по описанию 2027 года).
import { gotovo, schitaem } from './engine/zadachka.js';
import {
  BANKI,
  MAX_BALL,
  ZADANIYA_META,
  esc,
  gotovyyVariant,
  otmetka,
  planPodgotovki,
  pointsLabel,
  proveritOtvet,
  shemaSvg5,
  shemaSvg6,
  sobratVariant,
  summaBallov
} from './engine/vpru8.js';

function renderTextBox(title, body, open = true) {
  return `<details${open ? ' open' : ''}><summary>${esc(title)}</summary><div class="vpru8-text-box">${body}</div></details>`;
}

function renderReadingHtml(ch) {
  return ch.predlozheniya.map((p, i) => `(${i + 1}) ${esc(p)}`).join(' ');
}

function renderInputs(task, valStr, prefix) {
  if (task.fields && task.fields.length) {
    const vals = String(valStr ?? '').split('\n');
    return `<div class="vpru8-grid2">${task.fields
      .map((f, k) => `<div class="vpru8-field"><label for="${prefix}-f${k}">${esc(f)}</label><input id="${prefix}-f${k}" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" value="${esc(vals[k] || '')}"></div>`)
      .join('')}</div>`;
  }
  if (task.tip === 'razv') {
    const rows = task.num === 1 ? 7 : task.num === 11 ? 6 : 4;
    return `<div class="vpru8-field"><label for="${prefix}-ans">Ваш ответ (можно писать в тетради и сверить с образцом)</label><textarea id="${prefix}-ans" rows="${rows}" spellcheck="false">${esc(valStr || '')}</textarea></div>`;
  }
  const ph = task.num === 8 || task.num === 9 ? 'Например: 13' : task.num === 5 || task.num === 10 ? 'Одна цифра' : 'Введите ответ';
  return `<div class="vpru8-field"><label for="${prefix}-ans">Ваш ответ</label><input id="${prefix}-ans" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="${ph}" value="${esc(valStr || '')}"></div>`;
}

function renderTaskContent(task, variant) {
  let html = `<p class="vpru8-meta">Часть ${task.chast} · ${pointsLabel(task.ball)} · ${esc(ZADANIYA_META[task.num - 1].tema)}</p>`;
  if (variant && task.num >= 8 && task.num <= 11) {
    html += renderTextBox(`Текст к заданиям 8–11: «${variant.chtenie.tema}»`, renderReadingHtml(variant.chtenie), task.num === 8);
  }
  html += `<p>${esc(task.prompt).replace(/\n/g, '<br>')}</p>`;
  if (task.num === 5) html += `<div class="vpru8-svg">${shemaSvg5(task.scheme)}</div>`;
  if (task.num === 6) html += `<div class="vpru8-svg">${shemaSvg6(task.kind, task.pered)}</div>`;
  if (task.options) {
    html += `<ul class="vpru8-opts">${task.options.map((o) => `<li>${esc(o)}</li>`).join('')}</ul>`;
  }
  return html;
}

function renderSolution(task, score, prefix) {
  const isRazv = task.tip === 'razv';
  let h = '';
  if (!isRazv) {
    const ok = score === task.ball;
    const cls = ok ? 'vpru8-res vpru8-res-ok' : score > 0 ? 'vpru8-res' : 'vpru8-res vpru8-res-bad';
    const ansText = Array.isArray(task.answer) ? task.answer.join(' · ') : task.answer;
    h += `<div class="${cls}">`;
    h += `<p><b>Баллы: ${score} из ${task.ball}</b></p>`;
    h += `<p>Правильный ответ: <b>${esc(ansText)}</b></p>`;
    h += `<p>${esc(task.hod).replace(/\n/g, '<br>')}</p>`;
    h += '</div>';
  } else {
    h += '<div class="vpru8-res">';
    h += `<p><b>Образец ответа</b></p><p>${esc(task.sample || task.corrected || '')}</p>`;
    if (task.errorNote) h += `<p>${esc(task.errorNote)}</p>`;
    if (task.hod) h += `<p>${esc(task.hod).replace(/\n/g, '<br>')}</p>`;
    if (task.criteria && task.criteria.length) {
      h += `<ul class="vpru8-crit">${task.criteria.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>`;
    }
    const opts = Array.from({ length: task.ball + 1 }, (_, k) => `<option value="${k}"${score === k ? ' selected' : ''}>${k} из ${task.ball}</option>`).join('');
    h += `<div class="vpru8-field"><label for="${prefix}-pts">Самооценка по критериям</label><select id="${prefix}-pts">${opts}</select></div>`;
    h += '</div>';
  }
  return h;
}

function mount(root) {
  let mode = 'var'; // var | tren | plan
  let variant = gotovyyVariant(0);
  let idx = 0;
  let answers = variant.tasks.map(() => '');
  let scores = variant.tasks.map(() => 0);
  let graded = variant.tasks.map(() => false);
  let mistakes = new Set();

  let timerOn = false;
  let started = Date.now();
  let timerId = null;

  let trenNum = 2;
  let trenPos = 0;
  let trenOk = 0;
  let trenAll = 0;
  let trenAns = '';
  let trenGraded = false;
  let trenScore = 0;

  let planDate = '';

  root.innerHTML = `
    <div class="vpru8-tabs" role="tablist">
      <button type="button" class="btn vpru8-tab-act" id="vr8-tab-var" role="tab" aria-selected="true">Решить вариант</button>
      <button type="button" class="btn" id="vr8-tab-tren" role="tab" aria-selected="false">Тренировать номер</button>
      <button type="button" class="btn" id="vr8-tab-plan" role="tab" aria-selected="false">Что подтянуть</button>
    </div>
    <div id="vr8-pane-var">
      <fieldset class="vpru8-controls">
        <legend>Тренировочный вариант ВПР</legend>
        <label for="vr8-variant">Вариант
          <select id="vr8-variant">
            ${Array.from({ length: 8 }, (_, k) => `<option value="${k}">Вариант ${k + 1}</option>`).join('')}
          </select>
        </label>
        <button type="button" class="btn" id="vr8-new-var">Собрать новый вариант</button>
        <label class="vpru8-chk" for="vr8-timer"><input type="checkbox" id="vr8-timer"> Таймер (45 мин на часть)</label>
        <output id="vr8-time" class="vpru8-time vpru8-hidden">0:00</output>
        <button type="button" class="btn" id="vr8-reset">Начать заново</button>
      </fieldset>
      <div id="vr8-task-box" class="vpru8-card"></div>
      <div class="vpru8-nav">
        <button type="button" class="btn" id="vr8-prev">Назад</button>
        <button type="button" class="btn primary" id="vr8-next">Дальше</button>
        <button type="button" class="btn" id="vr8-finish">Показать итог</button>
      </div>
      <p id="vr8-live" class="vpru8-live" role="status">Вариант 1 из 8. Отвечено: 0 из 12. Итого: 0 из 34 баллов.</p>
      <div id="vr8-summary"></div>
    </div>
    <div id="vr8-pane-tren" class="vpru8-hidden">
      <fieldset class="vpru8-controls">
        <legend>Тренировка одного номера</legend>
        <label for="vr8-tren-num">Номер задания
          <select id="vr8-tren-num">
            ${ZADANIYA_META.filter((m) => m.num >= 2).map((m) => `<option value="${m.num}"${m.num === 2 ? ' selected' : ''}>№ ${m.num}: ${esc(m.tema.slice(0, 28))}</option>`).join('')}
          </select>
        </label>
      </fieldset>
      <p id="vr8-tren-stat" class="vpru8-meta">Выбрано задание № 2. Решено верно: 0 из 0.</p>
      <div id="vr8-tren-box" class="vpru8-card"></div>
      <div class="vpru8-nav">
        <button type="button" class="btn" id="vr8-tren-next">Следующее задание</button>
      </div>
    </div>
    <div id="vr8-pane-plan" class="vpru8-hidden">
      <div class="vpru8-card">
        <h3>План подготовки до работы</h3>
        <div class="vpru8-field">
          <label for="vr8-date">Дата вашей работы</label>
          <input type="date" id="vr8-date" value="">
        </div>
        <div id="vr8-plan-out"></div>
      </div>
    </div>
  `;

  const q = (s) => root.querySelector(s);

  function updateClock() {
    const out = q('#vr8-time');
    if (!timerOn) {
      out.classList.add('vpru8-hidden');
      return;
    }
    out.classList.remove('vpru8-hidden');
    const sec = Math.floor((Date.now() - started) / 1000);
    out.textContent = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
  }

  function updateLive() {
    const s = summaBallov(scores);
    const done = graded.filter(Boolean).length;
    q('#vr8-live').textContent = `Вариант ${variant.nomer}. Проверено: ${done} из 12. Итого: ${s} из ${MAX_BALL} баллов.${done ? ` Тренировочная отметка: «${otmetka(s)}».` : ''}`;
  }

  function renderVarTask() {
    const task = variant.tasks[idx];
    const box = q('#vr8-task-box');
    box.innerHTML = `
      <h3 id="vr8-task-title">Задание ${task.num} из 12</h3>
      ${renderTaskContent(task, variant)}
      <details><summary>Подсказка: какое правило вспомнить</summary><p>${esc(task.podskazka)}</p></details>
      ${renderInputs(task, answers[idx], 'vr8-v')}
      <div class="vpru8-nav">
        <button type="button" class="btn primary" id="vr8-check">${task.tip === 'razv' ? 'Сверить с образцом' : 'Проверить'}</button>
      </div>
      <div id="vr8-res">${graded[idx] ? renderSolution(task, scores[idx], 'vr8-v') : ''}</div>
    `;
    const inputs = [...box.querySelectorAll('input[type="text"], textarea')];
    for (const el of inputs) {
      el.addEventListener('input', () => {
        schitaem('vpru8');
        answers[idx] = inputs.map((x) => x.value).join('\n');
        if (graded[idx]) {
          graded[idx] = false;
          scores[idx] = 0;
          q('#vr8-res').innerHTML = '';
          updateLive();
        }
      });
    }
    const checkBtn = q('#vr8-check');
    checkBtn.addEventListener('click', () => {
      schitaem('vpru8');
      graded[idx] = true;
      if (task.tip !== 'razv') {
        const val = task.fields ? inputs.map((x) => x.value) : (inputs[0]?.value ?? '');
        const sc = proveritOtvet(task, val);
        scores[idx] = sc;
        if (sc < task.ball) mistakes.add(task.num);
        else mistakes.delete(task.num);
      }
      q('#vr8-res').innerHTML = renderSolution(task, scores[idx], 'vr8-v');
      bindPts();
      updateLive();
    });
    function bindPts() {
      const sel = q('#vr8-v-pts');
      if (sel) {
        sel.addEventListener('change', (e) => {
          scores[idx] = Number(e.target.value) || 0;
          if (scores[idx] < task.ball) mistakes.add(task.num);
          else mistakes.delete(task.num);
          updateLive();
        });
      }
    }
    bindPts();
    q('#vr8-prev').disabled = idx === 0;
    q('#vr8-next').disabled = idx === variant.tasks.length - 1;
    updateLive();
  }

  function resetVariant(v) {
    variant = v;
    idx = 0;
    answers = variant.tasks.map(() => '');
    scores = variant.tasks.map(() => 0);
    graded = variant.tasks.map(() => false);
    started = Date.now();
    q('#vr8-summary').innerHTML = '';
    updateClock();
    renderVarTask();
  }

  function showSummary() {
    const s = summaBallov(scores);
    const m = otmetka(s);
    const rows = variant.tasks
      .map((t, k) => `<tr><td class="vpru8-tbl-num">${t.num}</td><td>${esc(ZADANIYA_META[k].tema)}</td><td class="vpru8-tbl-bal">${graded[k] ? `${scores[k]}/${t.ball}` : '–'}</td></tr>`)
      .join('');
    q('#vr8-summary').innerHTML = `
      <div class="vpru8-card">
        <h3>Разбор варианта: ${s} из ${MAX_BALL} баллов${graded.some(Boolean) ? ` (отметка «${m}»)` : ''}</h3>
        <table class="vpru8-tbl">
          <thead><tr><th class="vpru8-tbl-num">№</th><th>Тема</th><th class="vpru8-tbl-bal">Балл</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
  }

  function getTrenTask() {
    const list = BANKI[trenNum] || BANKI[2];
    const item = list[trenPos % list.length];
    const meta = ZADANIYA_META[trenNum - 1];
    return { ...item, num: trenNum, chast: meta.chast, ball: meta.ball, tip: meta.tip };
  }

  function renderTren() {
    const task = getTrenTask();
    const vr = task.textId ? { chtenie: gotovyyVariant(0).chtenie } : null;
    // Match exact reading text if task has textId
    let vMatch = null;
    if (task.textId) {
      for (let k = 0; k < 8; k++) {
        const cand = gotovyyVariant(k);
        if (cand.chtenie.id === task.textId) {
          vMatch = cand;
          break;
        }
      }
    }
    q('#vr8-tren-stat').textContent = `Выбрано задание № ${trenNum}. Решено верно: ${trenOk} из ${trenAll}.`;
    const box = q('#vr8-tren-box');
    box.innerHTML = `
      <h3>Тренировка: задание № ${trenNum}</h3>
      ${renderTaskContent(task, vMatch || vr)}
      <details><summary>Подсказка: какое правило вспомнить</summary><p>${esc(task.podskazka)}</p></details>
      ${renderInputs(task, trenAns, 'vr8-t')}
      <div class="vpru8-nav">
        <button type="button" class="btn primary" id="vr8-tren-check">${task.tip === 'razv' ? 'Сверить с образцом' : 'Проверить'}</button>
      </div>
      <div id="vr8-tren-res">${trenGraded ? renderSolution(task, trenScore, 'vr8-t') : ''}</div>
    `;
    const inputs = [...box.querySelectorAll('input[type="text"], textarea')];
    for (const el of inputs) {
      el.addEventListener('input', () => {
        schitaem('vpru8');
        trenAns = inputs.map((x) => x.value).join('\n');
      });
    }
    q('#vr8-tren-check').addEventListener('click', () => {
      schitaem('vpru8');
      if (task.tip !== 'razv') {
        const val = task.fields ? inputs.map((x) => x.value) : (inputs[0]?.value ?? '');
        const sc = proveritOtvet(task, val);
        if (!trenGraded) {
          trenAll++;
          if (sc === task.ball) trenOk++;
          if (sc < task.ball) mistakes.add(trenNum);
        }
        trenScore = sc;
      }
      trenGraded = true;
      q('#vr8-tren-res').innerHTML = renderSolution(task, trenScore, 'vr8-t');
      q('#vr8-tren-stat').textContent = `Выбрано задание № ${trenNum}. Решено верно: ${trenOk} из ${trenAll}.`;
    });
  }

  function renderPlan() {
    let days = 14;
    if (planDate) {
      const target = new Date(`${planDate}T00:00:00`);
      const now = new Date();
      now.setHours(0, 0, 0, 0);
      const diff = Math.ceil((target - now) / 86400000);
      if (diff >= 1) days = Math.min(90, diff);
    }
    const plan = planPodgotovki([...mistakes], days);
    const intro = mistakes.size
      ? `В текущей сессии были ошибки или неполные ответы в заданиях: ${[...mistakes].sort((a, b) => a - b).join(', ')}.`
      : 'Ошибок пока нет. Ниже базовый план повторения ключевых тем.';
    const listHtml = plan.steps
      .slice(0, 14)
      .map((s) => `<li>День ${s.den} – № ${s.num}: ${esc(s.tema)}.</li>`)
      .join('');
    q('#vr8-plan-out').innerHTML = `
      <p>${esc(intro)}</p>
      <p><b>Дней до работы: ${days}</b> (показаны ближайшие ${Math.min(14, plan.steps.length)} дн.):</p>
      <ol class="vpru8-plan-list">${listHtml}</ol>
    `;
  }

  function switchMode(next) {
    mode = next;
    for (const m of ['var', 'tren', 'plan']) {
      q(`#vr8-pane-${m}`).classList.toggle('vpru8-hidden', m !== mode);
      const btn = q(`#vr8-tab-${m}`);
      btn.classList.toggle('vpru8-tab-act', m === mode);
      btn.setAttribute('aria-selected', String(m === mode));
    }
    if (mode === 'tren') renderTren();
    if (mode === 'plan') renderPlan();
  }

  q('#vr8-tab-var').addEventListener('click', () => switchMode('var'));
  q('#vr8-tab-tren').addEventListener('click', () => switchMode('tren'));
  q('#vr8-tab-plan').addEventListener('click', () => switchMode('plan'));

  q('#vr8-variant').addEventListener('change', (e) => {
    schitaem('vpru8');
    resetVariant(gotovyyVariant(Number(e.target.value) || 0));
  });
  q('#vr8-new-var').addEventListener('click', () => {
    schitaem('vpru8');
    resetVariant(sobratVariant(Date.now()));
  });
  q('#vr8-reset').addEventListener('click', () => resetVariant(variant));
  q('#vr8-timer').addEventListener('change', (e) => {
    timerOn = e.target.checked;
    if (timerOn) started = Date.now();
    updateClock();
  });
  q('#vr8-prev').addEventListener('click', () => {
    if (idx > 0) {
      idx--;
      renderVarTask();
    }
  });
  q('#vr8-next').addEventListener('click', () => {
    if (idx < variant.tasks.length - 1) {
      idx++;
      renderVarTask();
    }
  });
  q('#vr8-finish').addEventListener('click', () => {
    schitaem('vpru8');
    showSummary();
  });
  q('#vr8-tren-num').addEventListener('change', (e) => {
    trenNum = Number(e.target.value) || 2;
    trenPos = 0;
    trenAns = '';
    trenGraded = false;
    trenScore = 0;
    renderTren();
  });
  q('#vr8-tren-next').addEventListener('click', () => {
    trenPos++;
    trenAns = '';
    trenGraded = false;
    trenScore = 0;
    renderTren();
  });
  q('#vr8-date').addEventListener('input', (e) => {
    planDate = e.target.value;
    renderPlan();
  });

  if (timerId) clearInterval(timerId);
  timerId = setInterval(updateClock, 1000);

  renderVarTask();
  renderPlan();
  gotovo('vpru8');
}

if (typeof document !== 'undefined') {
  const root = document.getElementById('vpru8');
  if (root) mount(root);
}
