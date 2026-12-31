// Страница «ЕГЭ по географии 2027»: три помощника внутри #egegeo.
import {
  uslovieHtml,
  META, READING_TEXTS, STRUCTURE, TASKS, TYPE_ORDER, VARIANTS,
  ballySlovo, esc, gotovyyVariant, ocenkaPoBallam, podgotovkaPoTemam,
  proveritOtvet, sklonenie, sobratVariant, svgZadaniya, testovyyBall, zadaniyaPoTipu,
} from './engine/egegeo.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('egegeo');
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
      const out = q('#eg2-timer-val');
      if (out) out.textContent = fmtTime(timerSec);
    }, 1000);
  }

  function renderTabs() {
    q('#eg2-tab-variant').classList.toggle('primary', activeTab === 'variant');
    q('#eg2-tab-train').classList.toggle('primary', activeTab === 'train');
    q('#eg2-tab-plan').classList.toggle('primary', activeTab === 'plan');
    q('#eg2-pane-variant').hidden = activeTab !== 'variant';
    q('#eg2-pane-train').hidden = activeTab !== 'train';
    q('#eg2-pane-plan').hidden = activeTab !== 'plan';
  }

  function renderTableHtml(tbl) {
    if (!tbl) return '';
    return `<div class="eggeo-tbl-wrap"><table class="sheets eggeo-tbl"><thead><tr>${tbl.head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${tbl.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }

  function renderTextBox(t) {
    if (!t.textKey || !READING_TEXTS[t.textKey]) return '';
    const rt = READING_TEXTS[t.textKey];
    return `<details class="eggeo-hint"><summary>Текст «${esc(rt.title)}»</summary><div class="eggeo-text-box">${esc(rt.text)}</div></details>`;
  }

  function renderVariant() {
    const box = q('#eg2-tasks');
    box.innerHTML = variantTasks.map((t, idx) => {
      const svg = svgZadaniya(t);
      const isOpen = t.part === 2;
      const tbl = renderTableHtml(t.table);
      const readBox = renderTextBox(t);

      let resHtml = '';
      if (checked[idx]) {
        const steps = t.steps.map((s) => `<li>${esc(s)}</li>`).join('');
        if (isOpen) {
          const crit = (t.criteria ?? []).map((c) => `<li>${esc(c)}</li>`).join('');
          resHtml = `<div class="eggeo-res eggeo-part-ok">
            <p><b>Часть 2 (самооценка).</b> Ваш балл: <b>${scores[idx]} из ${t.maxPoints}</b>.</p>
            <ol class="eggeo-steps">${steps}</ol>
            ${crit ? `<p class="hint">Критерии:</p><ul class="eggeo-steps">${crit}</ul>` : ''}
          </div>`;
        } else {
          const cls = scores[idx] === t.maxPoints ? 'eggeo-ok' : scores[idx] > 0 ? 'eggeo-part-ok' : 'eggeo-err';
          const lbl = scores[idx] === t.maxPoints ? 'Верно' : scores[idx] > 0 ? 'Частично верно' : 'Ошибка';
          resHtml = `<div class="eggeo-res ${cls}">
            <p><b>${lbl}: ${scores[idx]} из ${t.maxPoints}.</b> Верный ответ: <b>${esc(t.displayAnswer)}</b></p>
            <ol class="eggeo-steps">${steps}</ol>
          </div>`;
        }
      }

      const inputHtml = isOpen
        ? `<div class="eggeo-open-box">
            <label for="eg2-ans-${idx}">Ваш ответ (самопроверка, на сервер не отправляется):</label>
            <textarea id="eg2-ans-${idx}" class="eggeo-ta" data-idx="${idx}" rows="3" placeholder="Запишите ответ и сравните с образцом">${esc(answers[idx])}</textarea>
            <label class="eggeo-self-lbl" for="eg2-self-${idx}">Самооценка (0–${t.maxPoints}):
              <select id="eg2-self-${idx}" data-self="${idx}">
                ${Array.from({ length: t.maxPoints + 1 }, (_, n) => `<option value="${n}"${scores[idx] === n ? ' selected' : ''}>${ballySlovo(n)}</option>`).join('')}
              </select>
            </label>
          </div>`
        : `<div class="eggeo-row">
            <label for="eg2-ans-${idx}">Ответ:</label>
            <input id="eg2-ans-${idx}" type="text" data-idx="${idx}" value="${esc(answers[idx])}" autocomplete="off" spellcheck="false" placeholder="Введите ответ">
            <button type="button" class="btn" data-check="${idx}">Проверить</button>
          </div>`;

      return `<article class="eggeo-card" id="eg2-card-${idx}">
        <div class="eggeo-head">
          <span class="eggeo-num">№ ${esc(t.type)}</span>
          <span class="eggeo-meta">Часть ${t.part} · ${ballySlovo(t.maxPoints)}</span>
        </div>
        <p class="eggeo-prompt">${uslovieHtml(t)}</p>
        ${readBox}
        ${tbl}
        ${svg ? `<div class="eggeo-svg">${svg}</div>` : ''}
        <details class="eggeo-hint"><summary>Подсказка</summary><p>${esc(t.hint)}</p></details>
        ${inputHtml}
        ${resHtml}
      </article>`;
    }).join('');
    renderSummary();
  }

  function renderSummary() {
    const out = q('#eg2-summary');
    const done = checked.filter(Boolean).length;
    const sum = scores.reduce((a, b) => a + b, 0);
    const allDone = done === variantTasks.length;
    const mistakes = [];
    variantTasks.forEach((t, i) => {
      if (checked[i] && scores[i] < t.maxPoints) mistakes.push(`№ ${t.type}`);
    });
    if (done === 0) {
      out.innerHTML = `<p>Решите задания варианта и нажмите «Проверить всё». Всего заданий: <b>${META.taskCount}</b>, максимум: <b>${META.maxPoints}</b> первичных баллов.</p>`;
      return;
    }
    const testPts = testovyyBall(sum);
    const grade = ocenkaPoBallam(sum);
    const markHtml = allDone
      ? ` Тестовый балл (по шкале 2026 года): <b>${testPts} из 100</b>, школьная отметка: <b>«${grade}»</b>.`
      : ' Отметка появится, когда проверены все задания варианта.';
    out.innerHTML = `<p>Проверено: <b>${done} из ${variantTasks.length}</b>. Набрано первичных баллов: <b>${sum} из ${META.maxPoints}</b>.${markHtml}</p>${mistakes.length ? `<p class="hint">Стоит повторить: ${[...new Set(mistakes)].join(', ')}.</p>` : ''}`;
  }

  function loadVariant(list) {
    variantTasks = list;
    answers = variantTasks.map(() => '');
    checked = variantTasks.map(() => false);
    scores = variantTasks.map(() => 0);
    renderVariant();
  }

  // Тренировка одного номера
  function renderTrain() {
    const pool = zadaniyaPoTipu(trainType);
    const t = pool[trainIdx % pool.length];
    const svg = svgZadaniya(t);
    const tbl = renderTableHtml(t.table);
    const readBox = renderTextBox(t);
    q('#eg2-train-stat').textContent = trainTotal
      ? `Решено: ${trainTotal}, верно: ${trainOk} (${Math.round((trainOk / trainTotal) * 100)} %)`
      : 'Выберите номер и начните тренировку.';
    q('#eg2-train-box').innerHTML = `<article class="eggeo-card">
      <div class="eggeo-head">
        <span class="eggeo-num">№ ${esc(t.type)}</span>
        <span class="eggeo-meta">Задача ${(trainIdx % pool.length) + 1} из ${pool.length} · ${ballySlovo(t.maxPoints)}</span>
      </div>
      <p class="eggeo-prompt">${uslovieHtml(t)}</p>
      ${readBox}
      ${tbl}
      ${svg ? `<div class="eggeo-svg">${svg}</div>` : ''}
      <details class="eggeo-hint"><summary>Подсказка</summary><p>${esc(t.hint)}</p></details>
      ${t.part === 2
        ? `<details class="eggeo-hint"><summary>Показать образец и критерии</summary><p><b>Образец:</b> ${esc(t.displayAnswer)}</p><ul class="eggeo-steps">${(t.criteria ?? []).map((c) => `<li>${esc(c)}</li>`).join('')}</ul></details>`
        : `<div class="eggeo-row">
            <label for="eg2-tr-ans">Ответ:</label>
            <input id="eg2-tr-ans" type="text" autocomplete="off" spellcheck="false" placeholder="Введите ответ">
            <button type="button" class="btn primary" id="eg2-tr-check">Проверить</button>
          </div>`}
      <div id="eg2-tr-res"></div>
    </article>`;
    const btn = q('#eg2-tr-check');
    if (btn) {
      btn.addEventListener('click', () => {
        schitaem('egegeo');
        const val = q('#eg2-tr-ans').value;
        const r = proveritOtvet(t, val);
        if (!trainCounted) {
          trainTotal += 1;
          if (r.bally === r.max) trainOk += 1;
          trainCounted = true;
        }
        q('#eg2-train-stat').textContent = `Решено: ${trainTotal}, верно: ${trainOk} (${Math.round((trainOk / trainTotal) * 100)} %)`;
        q('#eg2-tr-res').innerHTML = `<div class="eggeo-res ${r.ok ? 'eggeo-ok' : r.bally > 0 ? 'eggeo-part-ok' : 'eggeo-err'}">
          <p><b>${r.ok ? 'Верно' : r.bally > 0 ? `Частично: ${r.bally} из ${r.max}` : 'Ошибка'}.</b> Ответ: <b>${esc(t.displayAnswer)}</b></p>
          <ol class="eggeo-steps">${t.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
        </div>`;
      });
    }
  }

  // План подготовки
  function renderPlan() {
    const target = Number(q('#eg2-plan-target').value) || 60;
    const dt = q('#eg2-plan-date').value || '2027-06-01';
    const weak = [...root.querySelectorAll('input[data-weak]:checked')].map((el) => el.dataset.weak);
    const plan = podgotovkaPoTemam(weak, target, dt);
    q('#eg2-plan-out').innerHTML = `<div class="eggeo-res eggeo-ok">
      <p>Цель: <b>${plan.targetTest} тестовых баллов</b> (не менее <b>${plan.targetPrimary}</b> из ${META.maxPoints} первичных). До экзамена около <b>${plan.weeks} ${sklonenie(plan.weeks, 'недели', 'недель', 'недель')}</b>.</p>
      <p>Приоритетные номера (дадут до <b>${plan.gain}</b> ${sklonenie(plan.gain, 'балла', 'баллов', 'баллов')}): ${plan.priority.map((x) => `№ ${x.type}`).join(', ')}.</p>
      <div class="eggeo-tbl-wrap"><table class="sheets eggeo-tbl"><thead><tr><th>Неделя</th><th>Что делать</th></tr></thead><tbody>
      ${plan.calendar.map(([w, txt]) => `<tr><td>${esc(w)}</td><td>${esc(txt)}</td></tr>`).join('')}
      </tbody></table></div>
    </div>`;
  }

  // Инициализация селекторов и обработчиков
  q('#eg2-variant-sel').innerHTML = VARIANTS.map((_, i) => `<option value="${i}">Вариант ${i + 1}</option>`).join('');
  q('#eg2-train-sel').innerHTML = STRUCTURE.map(([tp, nm]) => `<option value="${tp}">№ ${tp} – ${esc(nm)}</option>`).join('');
  q('#eg2-weak-list').innerHTML = STRUCTURE.map(([tp, nm]) => `<label class="eggeo-chk"><input type="checkbox" data-weak="${tp}"> <span>№ ${tp} – ${esc(nm)}</span></label>`).join('');

  q('#eg2-tab-variant').addEventListener('click', () => { activeTab = 'variant'; renderTabs(); });
  q('#eg2-tab-train').addEventListener('click', () => { activeTab = 'train'; renderTabs(); renderTrain(); });
  q('#eg2-tab-plan').addEventListener('click', () => { activeTab = 'plan'; renderTabs(); renderPlan(); });

  q('#eg2-variant-sel').addEventListener('change', (e) => {
    schitaem('egegeo');
    loadVariant(gotovyyVariant(Number(e.target.value)));
  });
  q('#eg2-new-var').addEventListener('click', () => {
    schitaem('egegeo');
    const seed = Math.floor(Math.random() * 100000) + 1;
    loadVariant(sobratVariant(seed));
  });
  q('#eg2-timer-toggle').addEventListener('change', (e) => {
    timerOn = e.target.checked;
    if (timerOn) startTimer();
    else clearInterval(timerId);
  });
  q('#eg2-check-all').addEventListener('click', () => {
    schitaem('egegeo');
    variantTasks.forEach((t, idx) => {
      if (t.part === 1) {
        const r = proveritOtvet(t, answers[idx]);
        scores[idx] = r.bally;
      }
      checked[idx] = true;
    });
    renderVariant();
  });

  q('#eg2-tasks').addEventListener('input', (e) => {
    if (e.target.dataset.idx !== undefined) {
      schitaem('egegeo');
      const idx = Number(e.target.dataset.idx);
      answers[idx] = e.target.value;
    }
  });
  q('#eg2-tasks').addEventListener('change', (e) => {
    if (e.target.dataset.self !== undefined) {
      schitaem('egegeo');
      const idx = Number(e.target.dataset.self);
      scores[idx] = Number(e.target.value) || 0;
      checked[idx] = true;
      renderVariant();
    }
  });
  q('#eg2-tasks').addEventListener('click', (e) => {
    if (e.target.dataset.check !== undefined) {
      schitaem('egegeo');
      const idx = Number(e.target.dataset.check);
      const t = variantTasks[idx];
      const r = proveritOtvet(t, answers[idx]);
      scores[idx] = r.bally;
      checked[idx] = true;
      renderVariant();
    }
  });

  q('#eg2-train-sel').addEventListener('change', (e) => {
    trainType = e.target.value;
    trainIdx = 0;
    trainCounted = false;
    renderTrain();
  });
  q('#eg2-train-next').addEventListener('click', () => {
    trainIdx += 1;
    trainCounted = false;
    renderTrain();
  });

  q('#eg2-plan-target').addEventListener('change', renderPlan);
  q('#eg2-plan-date').addEventListener('change', renderPlan);
  q('#eg2-weak-list').addEventListener('change', renderPlan);

  renderTabs();
  renderVariant();
  gotovo('egegeo');
}
