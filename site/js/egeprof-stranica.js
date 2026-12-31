// Страница «ЕГЭ по математике 2027 (профиль)»: три помощника внутри #egeprof.
import { META, TASKS, TYPE_ORDER, VARIANTS } from './engine/egeprof-dannye.js';
import {
  ballySlovo, esc, formatDrobHtml, gotovyyVariant, podgotovkaPoTemam,
  proveritOtvet, sklonenie, sobratVariant, svgZadaniya,
  testovyyBall, urovenPoBallam, zadaniyaPoTipu,
} from './engine/egeprof.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('egeprof');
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
      const out = q('#ep-timer-val');
      if (out) out.textContent = fmtTime(timerSec);
    }, 1000);
  }

  function renderTabs() {
    q('#ep-tab-variant').classList.toggle('primary', activeTab === 'variant');
    q('#ep-tab-train').classList.toggle('primary', activeTab === 'train');
    q('#ep-tab-plan').classList.toggle('primary', activeTab === 'plan');
    q('#ep-pane-variant').hidden = activeTab !== 'variant';
    q('#ep-pane-train').hidden = activeTab !== 'train';
    q('#ep-pane-plan').hidden = activeTab !== 'plan';
  }

  function collectMistakes() {
    const list = [];
    variantTasks.forEach((t, idx) => {
      if (checked[idx] && scores[idx] < t.maxPoints) list.push(t.type);
    });
    return [...new Set(list)];
  }

  function renderCriteria(t) {
    if (!t.criteria?.length) return '';
    return `<div class="egepf-crit"><p><b>Критерии оценивания:</b></p><ul>${
      t.criteria.map(([pts, desc]) => `<li><b>${ballySlovo(pts)}:</b> ${esc(desc)}</li>`).join('')
    }</ul></div>`;
  }

  function renderVariant() {
    const box = q('#ep-tasks');
    box.innerHTML = variantTasks.map((t, idx) => {
      const svg = svgZadaniya(t);
      const isP1 = t.part === 1;
      let resHtml = '';
      if (checked[idx]) {
        const ok = scores[idx] === t.maxPoints;
        const steps = t.steps.map((s) => `<li>${formatDrobHtml(s)}</li>`).join('');
        resHtml = `<div class="egepf-res ${ok ? 'egepf-ok' : 'egepf-err'}">
          <p><b>${isP1 ? (ok ? 'Верно!' : 'Пока неверно.') : 'Самооценка сохранена.'}</b> Баллы: ${scores[idx]} из ${t.maxPoints}. Ответ: <b>${formatDrobHtml(t.displayAnswer)}</b></p>
          <ol class="egepf-steps">${steps}</ol>
          ${isP1 ? '' : renderCriteria(t)}
        </div>`;
      }

      const controls = isP1
        ? `<div class="egepf-row">
            <label class="egepf-lbl" for="ep-in-${idx}">Ваш ответ</label>
            <input id="ep-in-${idx}" class="egepf-in" data-idx="${idx}" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" value="${esc(answers[idx])}" placeholder="Целое число или десятичная дробь">
            <button type="button" class="btn primary egepf-chk" data-idx="${idx}">Проверить</button>
          </div>`
        : `<div class="egepf-row">
            <label class="egepf-lbl" for="ep-self-${idx}">Самооценка (0–${t.maxPoints})</label>
            <select id="ep-self-${idx}" class="egepf-self" data-idx="${idx}">
              ${Array.from({ length: t.maxPoints + 1 }, (_, pts) => `<option value="${pts}"${scores[idx] === pts ? ' selected' : ''}>${ballySlovo(pts)}</option>`).join('')}
            </select>
            <button type="button" class="btn primary egepf-chk" data-idx="${idx}">Показать решение</button>
          </div>`;

      return `<article class="egepf-card" id="ep-card-${idx}">
        <div class="egepf-head"><h3>Задание ${esc(t.type)} <span class="egepf-badge">${ballySlovo(t.maxPoints)}</span></h3><span class="egepf-part">Часть ${t.part} · ${esc(t.title)}</span></div>
        <p class="egepf-prompt">${formatDrobHtml(t.prompt).replace(/\n/g, '<br>')}</p>
        ${svg}
        <details class="egepf-hint"><summary>Подсказка</summary><p>${esc(t.hint)}</p></details>
        ${controls}
        ${resHtml}
      </article>`;
    }).join('');

    updateSummary();
  }

  function updateSummary() {
    const sum = scores.reduce((a, b) => a + b, 0);
    const doneCount = checked.filter(Boolean).length;
    const mist = collectMistakes();
    const out = q('#ep-summary');
    const gotovo1 = variantTasks.every((t, i) => t.part !== 1 || checked[i]);
    const scoreBadge = gotovo1
      ? `<span>Тестовый балл: <b>${testovyyBall(sum)}</b></span>`
      : '';
    const detail = doneCount
      ? `${gotovo1 ? `${urovenPoBallam(sum)}. ` : 'Тестовый балл появится, когда проверите всю первую часть. '}${mist.length ? `Стоит разобрать номера: <b>${mist.join(', ')}</b>.` : 'Пока без ошибок.'}`
      : 'Решайте часть 1 и нажимайте «Проверить». Задания части 2 (№ 13–19) оцениваются вручную по критериям. Тестовый балл считается по шкале 2026 года (на 2027 год ещё не утверждено).';
    out.innerHTML = `<div class="sk-itogo"><span>Первичные баллы:</span> <b>${sum} из ${META.maxPoints}</b> ${scoreBadge}</div>
      <p>Проверено заданий: ${doneCount} из ${variantTasks.length}. ${detail}</p>`;
  }

  function resetVariant(list) {
    variantTasks = list;
    answers = variantTasks.map(() => '');
    checked = variantTasks.map(() => false);
    scores = variantTasks.map(() => 0);
    timerSec = META.minutes * 60;
    const out = q('#ep-timer-val');
    if (out) out.textContent = fmtTime(timerSec);
    renderVariant();
    renderPlan();
  }

  function renderTrain() {
    const pool = zadaniyaPoTipu(trainType);
    const t = pool[trainIdx % pool.length];
    const isP1 = t.part === 1;
    const box = q('#ep-train-box');
    const headMsg = isP1
      ? (trainTotal ? `Решено верно: ${trainOk} из ${trainTotal}` : 'Выберите номер и решите задачу')
      : 'Часть 2: решите на бумаге, затем откройте решение и критерии';
    const rowHtml = isP1
      ? `<div class="egepf-row">
          <label class="egepf-lbl" for="ep-train-in">Ваш ответ</label>
          <input id="ep-train-in" class="egepf-in" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Целое число или десятичная дробь">
          <button type="button" class="btn primary" id="ep-train-chk">Проверить</button>
          <button type="button" class="btn" id="ep-train-next">Следующая</button>
        </div>`
      : `<div class="egepf-row">
          <button type="button" class="btn primary" id="ep-train-chk">Показать решение</button>
          <button type="button" class="btn" id="ep-train-next">Следующая</button>
        </div>`;

    box.innerHTML = `<p class="sk-schet" id="ep-train-score">${headMsg}</p>
      <article class="egepf-card">
        <div class="egepf-head"><h3>Задание ${esc(t.type)} · ${esc(t.title)}</h3><span class="egepf-badge">${ballySlovo(t.maxPoints)}</span></div>
        <p class="egepf-prompt">${formatDrobHtml(t.prompt).replace(/\n/g, '<br>')}</p>
        ${svgZadaniya(t)}
        <details class="egepf-hint"><summary>Подсказка</summary><p>${esc(t.hint)}</p></details>
        ${rowHtml}
        <div id="ep-train-res" role="status"></div>
      </article>`;
    trainCounted = false;

    q('#ep-train-chk').onclick = () => {
      schitaem('egeprof');
      const steps = t.steps.map((s) => `<li>${formatDrobHtml(s)}</li>`).join('');
      if (isP1) {
        const val = q('#ep-train-in').value;
        const r = proveritOtvet(t, val);
        if (!trainCounted) {
          trainCounted = true;
          trainTotal += 1;
          if (r.verno) trainOk += 1;
        }
        q('#ep-train-res').innerHTML = `<div class="egepf-res ${r.verno ? 'egepf-ok' : 'egepf-err'}">
          <p><b>${r.verno ? 'Верно!' : 'Пока неверно.'}</b> Правильный ответ: <b>${formatDrobHtml(t.displayAnswer)}</b></p>
          <ol class="egepf-steps">${steps}</ol>
        </div>`;
        q('#ep-train-score').textContent = `Решено верно: ${trainOk} из ${trainTotal}`;
      } else {
        q('#ep-train-res').innerHTML = `<div class="egepf-res egepf-ok">
          <p><b>Ответ: ${formatDrobHtml(t.displayAnswer)}</b></p>
          <ol class="egepf-steps">${steps}</ol>
          ${renderCriteria(t)}
        </div>`;
      }
    };

    q('#ep-train-next').onclick = () => {
      schitaem('egeprof');
      trainIdx = (trainIdx + 1) % pool.length;
      renderTrain();
    };
  }

  function renderPlan() {
    const mist = collectMistakes();
    const chosen = Array.from(root.querySelectorAll('.egepf-topic-chk:checked')).map((el) => el.value);
    const allWeak = [...new Set([...mist, ...chosen])];
    const targetTest = Number(q('#ep-target').value || 70);
    const dateVal = q('#ep-date').value;
    const { daysLeft, targetPrimary, calendar } = podgotovkaPoTemam(allWeak, targetTest, dateVal);
    const out = q('#ep-plan-out');
    out.innerHTML = `<p>Цель: <b>${targetTest} тестовых баллов</b> (не меньше <b>${ballySlovo(targetPrimary)}</b> первичных по шкале 2026 года). До экзамена осталось <b>${daysLeft} ${sklonenie(daysLeft, 'день', 'дня', 'дней')}</b>.</p>
      <p>${allWeak.length ? 'Подобраны номера по вашим ошибкам и отметкам.' : 'Отметьте трудные номера или решите вариант – пока показан рекомендуемый план.'}</p>
      <ol class="egepf-steps">${calendar.map((w) => `<li><b>Неделя ${w.week}:</b> ${esc(w.text)}</li>`).join('')}</ol>`;
  }

  root.innerHTML = `<div class="egepf-tabs" role="tablist">
    <button type="button" class="btn primary" id="ep-tab-variant">Решить вариант</button>
    <button type="button" class="btn" id="ep-tab-train">Тренировать один номер</button>
    <button type="button" class="btn" id="ep-tab-plan">Мой план</button>
  </div>

  <section id="ep-pane-variant">
    <div class="egepf-controls">
      <label class="egepf-lbl">Вариант
        <select id="ep-variant">
          ${VARIANTS.map((_, i) => `<option value="${i}">Вариант ${i + 1}</option>`).join('')}
        </select>
      </label>
      <button type="button" class="btn" id="ep-new-var">Собрать новый</button>
      <label class="egepf-gal"><input type="checkbox" id="ep-timer-on"><span>Таймер <b id="ep-timer-val">${fmtTime(timerSec)}</b></span></label>
    </div>
    <div id="ep-summary" class="sostav-otvet" role="status"></div>
    <div id="ep-tasks"></div>
    <div class="egepf-btns">
      <button type="button" class="btn primary" id="ep-check-all">Проверить весь вариант</button>
      <button type="button" class="btn" id="ep-reset">Очистить ответы</button>
    </div>
  </section>

  <section id="ep-pane-train" hidden>
    <div class="egepf-controls">
      <label class="egepf-lbl">Номер задания
        <select id="ep-train-sel">
          ${TYPE_ORDER.map((tp) => `<option value="${tp}">№ ${tp} – ${esc(taskTitle(tp))}</option>`).join('')}
        </select>
      </label>
    </div>
    <div id="ep-train-box"></div>
  </section>

  <section id="ep-pane-plan" hidden>
    <div class="egepf-controls">
      <label class="egepf-lbl">Нужный результат
        <select id="ep-target">
          <option value="60">60 баллов (11 первичных)</option>
          <option value="70" selected>70 баллов (12 первичных)</option>
          <option value="80">80 баллов (17 первичных)</option>
          <option value="90">90+ баллов (от 22 первичных)</option>
        </select>
      </label>
      <label class="egepf-lbl">Дата экзамена
        <input type="date" id="ep-date" value="2027-06-07">
      </label>
    </div>
    <details class="egepf-topics-wrap">
      <summary>Отметить трудные номера (1–19)</summary>
      <div class="egepf-topics">
        ${TYPE_ORDER.map((tp) => `<label class="egepf-gal"><input type="checkbox" class="egepf-topic-chk" value="${tp}"><span>№ ${tp} – ${esc(taskTitle(tp))}</span></label>`).join('')}
      </div>
    </details>
    <div id="ep-plan-out" class="sostav-otvet" role="status"></div>
  </section>`;

  q('#ep-tab-variant').onclick = () => { activeTab = 'variant'; renderTabs(); };
  q('#ep-tab-train').onclick = () => { activeTab = 'train'; renderTabs(); renderTrain(); };
  q('#ep-tab-plan').onclick = () => { activeTab = 'plan'; renderTabs(); renderPlan(); };

  q('#ep-variant').onchange = (e) => { schitaem('egeprof'); resetVariant(gotovyyVariant(e.target.value)); };
  q('#ep-new-var').onclick = () => { schitaem('egeprof'); resetVariant(sobratVariant()); };
  q('#ep-reset').onclick = () => { resetVariant(variantTasks); };
  q('#ep-timer-on').onchange = (e) => {
    timerOn = e.target.checked;
    q('#ep-timer-val').hidden = !timerOn;
    if (timerOn) startTimer();
    else clearInterval(timerId);
  };

  q('#ep-tasks').addEventListener('input', (e) => {
    const idx = e.target.dataset?.idx;
    if (idx !== undefined && e.target.matches('.egepf-in')) {
      schitaem('egeprof');
      answers[Number(idx)] = e.target.value;
    }
  });

  q('#ep-tasks').addEventListener('change', (e) => {
    const idx = e.target.dataset?.idx;
    if (idx !== undefined && e.target.matches('.egepf-self')) {
      schitaem('egeprof');
      scores[Number(idx)] = Number(e.target.value);
      checked[Number(idx)] = true;
      updateSummary();
      renderPlan();
    }
  });

  q('#ep-tasks').addEventListener('click', (e) => {
    const btn = e.target.closest('.egepf-chk');
    if (!btn) return;
    schitaem('egeprof');
    const idx = Number(btn.dataset.idx);
    const t = variantTasks[idx];
    checked[idx] = true;
    if (t.part === 1) {
      scores[idx] = proveritOtvet(t, answers[idx]).bally;
    } else {
      const sel = q(`#ep-self-${idx}`);
      scores[idx] = sel ? Number(sel.value) : 0;
    }
    renderVariant();
    renderPlan();
  });

  q('#ep-check-all').onclick = () => {
    schitaem('egeprof');
    variantTasks.forEach((t, idx) => {
      checked[idx] = true;
      if (t.part === 1) scores[idx] = proveritOtvet(t, answers[idx]).bally;
    });
    renderVariant();
    renderPlan();
    q('#ep-summary').scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  q('#ep-train-sel').onchange = (e) => {
    schitaem('egeprof');
    trainType = e.target.value;
    trainIdx = 0;
    renderTrain();
  };

  q('#ep-target').onchange = () => { schitaem('egeprof'); renderPlan(); };
  q('#ep-date').onchange = () => { schitaem('egeprof'); renderPlan(); };
  q('#ep-pane-plan').addEventListener('change', (e) => {
    if (e.target.matches('.egepf-topic-chk')) { schitaem('egeprof'); renderPlan(); }
  });

  renderVariant();
  renderPlan();
  renderTabs();
  startTimer();
  gotovo('egeprof');
}
