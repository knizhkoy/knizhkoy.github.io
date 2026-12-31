// Страница «ЕГЭ по химии 2027»: три помощника внутри #egehim.
import {
  ballySlovo, esc, formatHimHtml, gotovyyVariant, META,
  ocenkaPoBallam, podgotovkaPoTemam, proveritOtvet, sklonenie,
  sobratVariant, STRUCTURE, svgZadaniya, TASKS, testovyyBall,
  TYPE_ORDER, uslovieHtml, VARIANTS, zadaniyaPoTipu,
} from './engine/egehim.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('egehim');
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
  const taskTitle = (tp) => STRUCTURE.find((r) => r[0] === String(tp))?.[1] ?? `Задание ${tp}`;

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
      const out = q('#eh-timer-val');
      if (out) out.textContent = fmtTime(timerSec);
    }, 1000);
  }

  function renderTabs() {
    q('#eh-tab-variant').classList.toggle('primary', activeTab === 'variant');
    q('#eh-tab-train').classList.toggle('primary', activeTab === 'train');
    q('#eh-tab-plan').classList.toggle('primary', activeTab === 'plan');
    q('#eh-pane-variant').hidden = activeTab !== 'variant';
    q('#eh-pane-train').hidden = activeTab !== 'train';
    q('#eh-pane-plan').hidden = activeTab !== 'plan';
  }

  function collectMistakes() {
    const list = [];
    variantTasks.forEach((t, idx) => {
      if (checked[idx] && scores[idx] < t.maxPoints) list.push(t.type);
    });
    return [...new Set(list)];
  }

  function renderVariant() {
    const box = q('#eh-tasks');
    box.innerHTML = variantTasks.map((t, idx) => {
      const svg = svgZadaniya(t);
      const isOpen = t.part === 2;
      let resHtml = '';
      if (checked[idx]) {
        const steps = t.steps.map((s) => `<li>${formatHimHtml(s)}</li>`).join('');
        if (isOpen) {
          const crit = (t.criteria ?? []).map((c) => `<li>${esc(c)}</li>`).join('');
          resHtml = `<div class="eghim-res eghim-part-ok">
            <p><b>Часть 2 (самооценка).</b> Вы поставили: <b>${scores[idx]} из ${t.maxPoints}</b>.</p>
            <p>Образец: <b>${formatHimHtml(t.displayAnswer)}</b></p>
            <ol class="eghim-steps">${steps}</ol>
            ${crit ? `<p class="hint">Критерии оценивания:</p><ul class="eghim-steps">${crit}</ul>` : ''}
          </div>`;
        } else {
          const ok = scores[idx] === t.maxPoints;
          const cls = ok ? 'eghim-ok' : scores[idx] > 0 ? 'eghim-part-ok' : 'eghim-err';
          resHtml = `<div class="eghim-res ${cls}">
            <p><b>${ok ? 'Верно!' : scores[idx] > 0 ? 'Частично верно.' : 'Пока неверно.'}</b> Баллы: ${scores[idx]} из ${t.maxPoints}. Правильный ответ: <b>${formatHimHtml(t.displayAnswer)}</b></p>
            <ol class="eghim-steps">${steps}</ol>
          </div>`;
        }
      }

      const subMatch = !isOpen && t.kind === 'match' && String(t.answer).length >= 2;
      let inputBlock = '';
      if (isOpen) {
        inputBlock = `<div class="eghim-self">
          <label class="eghim-lbl" for="eh-self-${idx}">Ваши баллы (0–${t.maxPoints})</label>
          <select id="eh-self-${idx}" class="eghim-self-sel" data-idx="${idx}">
            ${Array.from({ length: t.maxPoints + 1 }, (_, k) => `<option value="${k}"${scores[idx] === k ? ' selected' : ''}>${ballySlovo(k)}</option>`).join('')}
          </select>
          <button type="button" class="btn eghim-chk" data-idx="${idx}">Показать решение</button>
        </div>`;
      } else if (subMatch) {
        const len = String(t.answer).length;
        const letters = (t.type === '6' ? ['X', 'Y'] : ['А', 'Б', 'В', 'Г']).slice(0, len);
        const cur = String(answers[idx] || '');
        inputBlock = `<div class="eghim-sub-row">
          ${letters.map((lt, k) => `<label class="eghim-sub-lbl" for="eh-in-${idx}-${k}">${lt} <input id="eh-in-${idx}-${k}" class="eghim-sub-in" data-idx="${idx}" data-pos="${k}" type="text" maxlength="1" inputmode="numeric" value="${esc(cur[k] || '')}" placeholder="–"></label>`).join('')}
          <button type="button" class="btn primary eghim-chk" data-idx="${idx}">Проверить</button>
        </div>`;
      } else {
        inputBlock = `<div class="eghim-row">
          <label class="eghim-lbl" for="eh-in-${idx}">Ваш ответ</label>
          <input id="eh-in-${idx}" class="eghim-in" data-idx="${idx}" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" value="${esc(answers[idx])}" placeholder="Цифры или число">
          <button type="button" class="btn primary eghim-chk" data-idx="${idx}">Проверить</button>
        </div>`;
      }

      return `<article class="eghim-card" id="eh-card-${idx}">
        <div class="eghim-head">
          <h3>Задание ${esc(t.type)} <span class="eghim-badge">${ballySlovo(t.maxPoints)}</span></h3>
          <span class="eghim-part">Часть ${t.part} · ${esc(t.title)}</span>
        </div>
        <p class="eghim-prompt">${uslovieHtml(t.prompt)}</p>
        ${svg}
        <details class="eghim-hint"><summary>Подсказка</summary><p>${esc(t.hint)}</p></details>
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
    const out = q('#eh-summary');
    if (!doneCount) {
      out.innerHTML = `<p>В варианте ${META.taskCount} задания: часть 1 (1–28, максимум ${META.part1Points} баллов) и часть 2 (29–34, максимум ${META.part2Points} баллов). Всего <b>${META.maxPoints} ${sklonenie(META.maxPoints, 'балл', 'балла', 'баллов')}</b>, время ${META.minutes} минут.</p>
        <p>Порог сдачи (аттестат): ${META.minTestAttestat} тестовых (${META.minPrimaryAttestat} первичных). В вузы Минобрнауки: от ${META.minTestVuz} тестовых (${META.minPrimaryVuz} первичных). Шкала приведена ${META.scaleNote}.</p>`;
      return;
    }
    const tb = testovyyBall(sum);
    const allDone = doneCount === variantTasks.length;
    out.innerHTML = `<div class="sk-itogo"><span>Набрано:</span> <b>${sum} из ${META.maxPoints}</b> <span>(≈ ${tb} тестовых)</span>${allDone ? ` <span>Отметка: <b>«${ocenkaPoBallam(sum)}»</b></span>` : ''}</div>
      <p>Проверено заданий: ${doneCount} из ${variantTasks.length}. ${mist.length ? `Повторите номера: <b>${mist.join(', ')}</b>.` : 'Пока без ошибок.'}${allDone ? '' : ' Отметка появится, когда проверите все задания.'}</p>`;
  }

  function resetVariant(list) {
    variantTasks = list;
    answers = variantTasks.map(() => '');
    checked = variantTasks.map(() => false);
    scores = variantTasks.map(() => 0);
    timerSec = META.minutes * 60;
    const out = q('#eh-timer-val');
    if (out) out.textContent = fmtTime(timerSec);
    renderVariant();
    renderPlan();
  }

  function renderTrain() {
    const pool = zadaniyaPoTipu(trainType);
    const t = pool[trainIdx % pool.length];
    const isOpen = t.part === 2;
    const box = q('#eh-train-box');
    box.innerHTML = `<p class="sk-schet">${trainTotal ? `Решено верно: ${trainOk} из ${trainTotal}` : 'Выберите номер и решите задание'}</p>
      <article class="eghim-card">
        <div class="eghim-head">
          <h3>Задание ${esc(t.type)} · ${esc(t.title)}</h3>
          <span class="eghim-badge">${ballySlovo(t.maxPoints)}</span>
        </div>
        <p class="eghim-prompt">${uslovieHtml(t.prompt)}</p>
        ${svgZadaniya(t)}
        <details class="eghim-hint"><summary>Подсказка</summary><p>${esc(t.hint)}</p></details>
        <div class="eghim-row">
          ${isOpen ? '' : '<label class="eghim-lbl" for="eh-train-in">Ваш ответ</label><input id="eh-train-in" class="eghim-in" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Цифры или число">'}
          <button type="button" class="btn primary" id="eh-train-chk">${isOpen ? 'Показать решение' : 'Проверить'}</button>
          <button type="button" class="btn" id="eh-train-next">Следующая</button>
        </div>
        <div id="eh-train-res" role="status"></div>
      </article>`;
    trainCounted = false;

    q('#eh-train-chk').onclick = () => {
      schitaem('egehim');
      const steps = t.steps.map((s) => `<li>${formatHimHtml(s)}</li>`).join('');
      if (isOpen) {
        const crit = (t.criteria ?? []).map((c) => `<li>${esc(c)}</li>`).join('');
        q('#eh-train-res').innerHTML = `<div class="eghim-res eghim-part-ok">
          <p><b>Часть 2 (самооценка, до ${t.maxPoints} баллов).</b></p>
          <p>Образец: <b>${formatHimHtml(t.displayAnswer)}</b></p>
          <ol class="eghim-steps">${steps}</ol>
          ${crit ? `<ul class="eghim-steps">${crit}</ul>` : ''}
        </div>`;
        return;
      }
      const val = q('#eh-train-in').value;
      const r = proveritOtvet(t, val);
      if (!trainCounted) {
        trainCounted = true;
        trainTotal += 1;
        if (r.verno) trainOk += 1;
      }
      q('#eh-train-res').innerHTML = `<div class="eghim-res ${r.verno ? 'eghim-ok' : r.bally > 0 ? 'eghim-part-ok' : 'eghim-err'}">
        <p><b>${r.verno ? 'Верно!' : r.bally > 0 ? 'Частично верно.' : 'Пока неверно.'}</b> Баллы: ${r.bally} из ${t.maxPoints}. Ответ: <b>${formatHimHtml(t.displayAnswer)}</b></p>
        <ol class="eghim-steps">${steps}</ol>
      </div>`;
      const sc = q('.sk-schet');
      if (sc) sc.textContent = `Решено верно: ${trainOk} из ${trainTotal}`;
    };

    q('#eh-train-next').onclick = () => {
      trainIdx += 1;
      renderTrain();
    };
  }

  function renderPlan() {
    const goal = Number(q('#eh-plan-goal')?.value) || 70;
    const examDate = q('#eh-plan-date')?.value || '2027-06-04';
    const weak = collectMistakes();
    const res = podgotovkaPoTemam(weak, goal, examDate, new Date());
    const prioHtml = res.priority.map((r) => `<li><b>№ ${esc(r.num)}</b> – ${esc(r.topic)} (${ballySlovo(r.pts)})</li>`).join('');
    const calHtml = res.calendar.map((c) => `<tr><td>${esc(c.week)}</td><td>${esc(c.text)}</td></tr>`).join('');
    q('#eh-plan-out').innerHTML = `<div class="sk-itogo"><span>Цель:</span> <b>${res.targetTestScore} тестовых</b> <span>(≈ ${res.targetPrimary} первичных из 56)</span></div>
      <p>${weak.length ? `По итогам проверенного варианта уделите внимание номерам: <b>${weak.join(', ')}</b>.` : 'Пока ошибок в варианте нет – начните с номеров по порядку с 1-й недели.'}</p>
      <details class="eghim-hint" open><summary>С каких номеров начать (по весу баллов)</summary><ul class="eghim-steps">${prioHtml}</ul></details>
      <details class="eghim-hint"><summary>Календарь подготовки по неделям</summary>
        <div class="sk-shirokaya"><table class="sheets eghim-tbl"><thead><tr><th>Неделя</th><th>Темы и задания</th></tr></thead><tbody>${calHtml}</tbody></table></div>
      </details>`;
  }

  // Wire up tabs
  q('#eh-tab-variant').onclick = () => { activeTab = 'variant'; renderTabs(); };
  q('#eh-tab-train').onclick = () => { activeTab = 'train'; renderTabs(); renderTrain(); };
  q('#eh-tab-plan').onclick = () => { activeTab = 'plan'; renderTabs(); renderPlan(); };

  // Wire up variant controls
  const varSel = q('#eh-var-sel');
  if (varSel) {
    varSel.innerHTML = VARIANTS.map((_, i) => `<option value="${i}">Вариант ${i + 1}</option>`).join('');
    varSel.onchange = () => {
      schitaem('egehim');
      resetVariant(gotovyyVariant(Number(varSel.value)));
    };
  }
  const btnNew = q('#eh-var-new');
  if (btnNew) {
    btnNew.onclick = () => {
      schitaem('egehim');
      resetVariant(sobratVariant());
    };
  }
  const timerChk = q('#eh-timer-chk');
  if (timerChk) {
    timerChk.onchange = () => {
      timerOn = timerChk.checked;
      startTimer();
    };
  }

  // Delegate variant task events
  q('#eh-tasks').addEventListener('input', (ev) => {
    const el = ev.target;
    if (el.classList.contains('eghim-in')) {
      answers[Number(el.dataset.idx)] = el.value;
    } else if (el.classList.contains('eghim-sub-in')) {
      const idx = Number(el.dataset.idx);
      const inputs = q(`#eh-card-${idx}`).querySelectorAll('.eghim-sub-in');
      answers[idx] = [...inputs].map((inp) => inp.value.trim()).join('');
    }
  });
  q('#eh-tasks').addEventListener('change', (ev) => {
    const el = ev.target;
    if (el.classList.contains('eghim-self-sel')) {
      const idx = Number(el.dataset.idx);
      scores[idx] = Number(el.value) || 0;
      if (checked[idx]) updateSummary();
    }
  });
  q('#eh-tasks').addEventListener('click', (ev) => {
    const btn = ev.target.closest('.eghim-chk');
    if (!btn) return;
    schitaem('egehim');
    const idx = Number(btn.dataset.idx);
    const t = variantTasks[idx];
    if (t.part === 2) {
      const sel = q(`#eh-self-${idx}`);
      scores[idx] = sel ? (Number(sel.value) || 0) : 0;
      checked[idx] = true;
    } else {
      const r = proveritOtvet(t, answers[idx]);
      scores[idx] = r.bally;
      checked[idx] = true;
    }
    renderVariant();
    renderPlan();
  });

  // Wire up trainer select
  const trainSel = q('#eh-train-sel');
  if (trainSel) {
    trainSel.innerHTML = TYPE_ORDER.map((tp) => `<option value="${tp}">№ ${tp} – ${esc(taskTitle(tp))}</option>`).join('');
    trainSel.onchange = () => {
      trainType = trainSel.value;
      trainIdx = 0;
      renderTrain();
    };
  }

  // Wire up plan controls
  const planGoal = q('#eh-plan-goal');
  const planDate = q('#eh-plan-date');
  if (planGoal) planGoal.onchange = renderPlan;
  if (planDate) planDate.onchange = renderPlan;

  // Initial render
  renderTabs();
  renderVariant();
  renderTrain();
  renderPlan();
  gotovo('egehim');
}
