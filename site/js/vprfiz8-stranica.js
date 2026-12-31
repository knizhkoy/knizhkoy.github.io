// Страница «ВПР по физике 8 класс»: три помощника внутри #vprfiz8.
import { META, TASKS, TYPE_ORDER, VARIANTS, WEEKLY_PLAN } from './engine/vprfiz8-dannye.js';
import {
  ballySlovo, esc, fizHtml, gotovyyVariant, itogVariantBally, ocenkaPoBallam,
  podgotovkaPoTemam, proveritOtvet, sklonenie, sobratVariant, svgZadaniya,
  zadaniyaPoTipu,
} from './engine/vprfiz8.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('vprfiz8');
if (root) {
  let variantTasks = gotovyyVariant(0);
  let answers = variantTasks.map(() => '');
  let checked = variantTasks.map(() => false);
  let scores = variantTasks.map(() => 0);
  let timerOn = false;
  let timerSec = META.minutes * 60;
  let timerId = null;
  let activeTab = 'variant';

  // Тренажёр одного номера
  let trainType = '1';
  let trainIdx = 0;
  let trainOk = 0;
  let trainTotal = 0;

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
      else clearInterval(timerId);
      const out = q('#vf8-timer-val');
      if (out) out.textContent = timerSec ? fmtTime(timerSec) : 'время вышло';
    }, 1000);
  }

  function renderTabs() {
    ['variant', 'train', 'plan'].forEach((id) => {
      q(`#vf8-tab-${id}`).classList.toggle('primary', activeTab === id);
      q(`#vf8-pane-${id}`).hidden = activeTab !== id;
    });
  }

  function formatPrompt(t) {
    const lines = t.prompt.split('\n');
    const head = `<p class="vfzvo-prompt">${fizHtml(lines[0])}</p>`;
    const rest = lines.slice(1).map((l) => `<p class="vfzvo-sub">${fizHtml(l)}</p>`).join('');
    return head + rest;
  }

  function renderSummary() {
    const box = q('#vf8-summary');
    const anyChecked = checked.some(Boolean);
    if (!anyChecked) {
      box.innerHTML = 'Решите задания и нажмите «Проверить» – здесь появятся баллы и разбор.';
      return;
    }
    const total = itogVariantBally(variantTasks, scores);
    const mark = ocenkaPoBallam(total);
    const done = checked.filter(Boolean).length;
    const missed = variantTasks
      .map((t, i) => (checked[i] && scores[i] < t.points ? `№ ${t.type}` : null))
      .filter(Boolean);
    const missedHtml = missed.length
      ? `<p>Стоит повторить: <b>${missed.join(', ')}</b>.</p>`
      : '<p>Пока без ошибок.</p>';
    box.innerHTML = `<p>Проверено заданий: <b>${done} из ${variantTasks.length}</b>. Набрано: <b>${total} из ${META.maxPoints}</b>. ${done === variantTasks.length ? `Отметка по шкале 2026 года: <b>«${mark}»</b>.` : 'Отметка появится, когда проверите все задания.'}</p>${missedHtml}`;
  }

  function renderVariant() {
    const box = q('#vf8-tasks');
    box.innerHTML = variantTasks.map((t, idx) => {
      const part = Number(t.type) <= 5 ? 'Часть 1' : 'Часть 2';
      const kind = t.auto ? 'краткий ответ' : 'развёрнутый ответ';
      const svg = svgZadaniya(t);
      const isChecked = checked[idx];

      let ctrl;
      if (t.auto) {
        const res = isChecked ? proveritOtvet(t, answers[idx]) : null;
        ctrl = `<div class="vfzvo-ans-row">
          <input class="vfzvo-in" type="text" data-idx="${idx}" value="${esc(answers[idx])}" placeholder="Ваш ответ" aria-label="Ответ на задание ${t.type}">
          ${t.unit ? `<span class="vfzvo-unit">${esc(t.unit)}</span>` : ''}
          <button type="button" class="btn vfzvo-chk" data-idx="${idx}">Проверить</button>
        </div>
        ${res ? `<p class="vfzvo-res ${res.verno ? 'vfzvo-ok' : 'vfzvo-bad'}">${res.verno ? `Верно (+${ballySlovo(res.bally)})` : `Неверно (0 баллов). Правильный ответ: ${fizHtml(t.answer)}${t.unit ? ' ' + esc(t.unit) : ''}`}</p>` : ''}`;
      } else {
        const opts = Array.from({ length: t.points + 1 }, (_, p) => `<option value="${p}"${scores[idx] === p ? ' selected' : ''}>${ballySlovo(p)}</option>`).join('');
        ctrl = `<textarea class="vfzvo-area" data-idx="${idx}" placeholder="Запишите свой ответ или план решения для самопроверки">${esc(answers[idx])}</textarea>
        <div class="vfzvo-ans-row">
          <button type="button" class="btn vfzvo-chk" data-idx="${idx}"${isChecked ? ' hidden' : ''}>Показать решение и критерии</button>
          ${isChecked ? `<label>Моя оценка: <select class="vfzvo-self" data-idx="${idx}">${opts}</select></label>` : ''}
        </div>`;
      }

      const hintHtml = `<details class="vfzvo-hint"><summary>Подсказка</summary><p>${fizHtml(t.hint)}</p></details>`;
      let solHtml = '';
      if (isChecked) {
        const steps = t.steps.map((s) => `<li>${fizHtml(s)}</li>`).join('');
        const rubric = t.rubric ? `<div class="vfzvo-rubric">${t.rubric.map((r) => `<p>${fizHtml(r)}</p>`).join('')}</div>` : '';
        solHtml = `<div class="vfzvo-rubric"><p><b>Решение по шагам:</b></p><ol class="vfzvo-steps">${steps}</ol>${!t.auto ? `<p><b>Эталонный ответ:</b> ${fizHtml(t.answer)}</p>` : ''}</div>${rubric}`;
      }

      return `<article class="vfzvo-card">
        <div class="vfzvo-head"><span><b>Задание ${t.type}.</b> ${esc(t.title)}</span><span>${part} · ${kind} · ${ballySlovo(t.points)}</span></div>
        ${formatPrompt(t)}
        ${svg}
        ${ctrl}
        ${hintHtml}
        ${solHtml}
      </article>`;
    }).join('');
    renderSummary();
  }

  function renderTrain() {
    const pool = zadaniyaPoTipu(trainType);
    const t = pool[trainIdx % pool.length];
    const svg = svgZadaniya(t);
    const box = q('#vf8-train-box');
    const stat = trainTotal ? `Решено: ${trainTotal}, верно: ${trainOk} (доля верных: ${Math.round((trainOk / trainTotal) * 100)} %).` : 'Пока нет проверенных ответов.';
    q('#vf8-train-stat').textContent = stat;

    box.innerHTML = `<article class="vfzvo-card">
      <div class="vfzvo-head"><span><b>Номер ${t.type}.</b> ${esc(t.title)}</span><span>Задача ${(trainIdx % pool.length) + 1} из ${pool.length} · ${ballySlovo(t.points)}</span></div>
      ${formatPrompt(t)}
      ${svg}
      ${t.auto
        ? `<div class="vfzvo-ans-row">
            <input id="vf8-tr-in" class="vfzvo-in" type="text" placeholder="Ваш ответ" aria-label="Ответ на задачу тренажёра">
            ${t.unit ? `<span class="vfzvo-unit">${esc(t.unit)}</span>` : ''}
            <button type="button" id="vf8-tr-chk" class="btn primary">Проверить</button>
            <button type="button" id="vf8-tr-next" class="btn">Следующая</button>
          </div>
          <div id="vf8-tr-res"></div>`
        : `<p><b>Самопроверка:</b> распишите решение на черновике, затем откройте разбор.</p>
           <div class="vfzvo-ans-row">
             <button type="button" id="vf8-tr-next" class="btn primary">Следующая</button>
           </div>
           <details class="vfzvo-hint"><summary>Показать решение и критерии</summary>
             <ol class="vfzvo-steps">${t.steps.map((s) => `<li>${fizHtml(s)}</li>`).join('')}</ol>
             <p><b>Ответ:</b> ${fizHtml(t.answer)}</p>
             ${(t.rubric ?? []).map((r) => `<p>${fizHtml(r)}</p>`).join('')}
           </details>`}
      <details class="vfzvo-hint"><summary>Подсказка</summary><p>${fizHtml(t.hint)}</p></details>
    </article>`;

    const chkBtn = q('#vf8-tr-chk');
    if (chkBtn) {
      chkBtn.onclick = () => {
        schitaem('vprfiz8');
        const val = q('#vf8-tr-in').value;
        const r = proveritOtvet(t, val);
        const out = q('#vf8-tr-res');
        if (r.pusto) {
          out.innerHTML = '<p class="vfzvo-res vfzvo-bad">Введите число, прежде чем проверять.</p>';
          return;
        }
        trainTotal += 1;
        if (r.verno) trainOk += 1;
        out.innerHTML = `<p class="vfzvo-res ${r.verno ? 'vfzvo-ok' : 'vfzvo-bad'}">${r.verno ? 'Верно!' : `Неверно. Правильный ответ: ${fizHtml(t.answer)}${t.unit ? ' ' + esc(t.unit) : ''}`}</p>
          <ol class="vfzvo-steps">${t.steps.map((s) => `<li>${fizHtml(s)}</li>`).join('')}</ol>`;
        q('#vf8-train-stat').textContent = `Решено: ${trainTotal}, верно: ${trainOk} (доля верных: ${Math.round((trainOk / trainTotal) * 100)} %).`;
      };
    }
    const nextBtn = q('#vf8-tr-next');
    if (nextBtn) {
      nextBtn.onclick = () => {
        schitaem('vprfiz8');
        trainIdx += 1;
        renderTrain();
      };
    }
  }

  function renderPlan() {
    const targetMark = Number(q('#vf8-target').value) || 4;
    const minNeed = targetMark === 5 ? 15 : targetMark === 4 ? 10 : 5;
    const known = [...root.querySelectorAll('.vfzvo-topic-chk:checked')].map((el) => el.value);
    const plan = podgotovkaPoTemam(known);
    const gap = Math.max(0, minNeed - plan.gotPoints);
    const todoHtml = plan.todo.length
      ? plan.todo.slice(0, 5).map((x) => `<div class="vfzvo-plan-item"><b>№ ${x.type} (${ballySlovo(x.points)}):</b> ${esc(x.title)}</div>`).join('')
      : '<p>Все темы отмечены как освоенные – решайте полные варианты на время.</p>';
    const weeksHtml = WEEKLY_PLAN.map(([w, t]) => `<li><b>${esc(w)}:</b> ${esc(t)}</li>`).join('');
    q('#vf8-plan-out').innerHTML = `<div class="vfzvo-summary">
      <p>Сейчас вы уверенно набираете примерно <b>${ballySlovo(plan.gotPoints)} из ${META.maxPoints}</b>. Для отметки «${targetMark}» нужно минимум <b>${ballySlovo(minNeed)}</b>${gap ? ` (добрать ещё ${ballySlovo(gap)})` : ' – цель уже достигнута!'}</p>
    </div>
    <h3>Какие номера учить первыми</h3>
    ${todoHtml}
    <h3>План на 6 недель</h3>
    <ol class="vfzvo-steps">${weeksHtml}</ol>`;
  }

  function loadVariant(list) {
    variantTasks = list;
    answers = list.map(() => '');
    checked = list.map(() => false);
    scores = list.map(() => 0);
    timerSec = META.minutes * 60;
    const tv = q('#vf8-timer-val');
    if (tv) tv.textContent = fmtTime(timerSec);
    renderVariant();
  }

  // Переключение вкладок
  ['variant', 'train', 'plan'].forEach((id) => {
    q(`#vf8-tab-${id}`).onclick = () => {
      activeTab = id;
      renderTabs();
    };
  });

  // Выбор готового варианта и сборка нового
  const varSel = q('#vf8-var-sel');
  if (varSel) {
    varSel.innerHTML = VARIANTS.map((_, i) => `<option value="${i}">Вариант ${i + 1}</option>`).join('');
    varSel.onchange = () => {
      schitaem('vprfiz8');
      loadVariant(gotovyyVariant(varSel.value));
    };
  }
  q('#vf8-var-new').onclick = () => {
    schitaem('vprfiz8');
    loadVariant(sobratVariant());
  };
  q('#vf8-timer-on').onchange = (e) => {
    timerOn = e.target.checked;
    if (timerOn) startTimer();
    else clearInterval(timerId);
  };

  q('#vf8-tasks').addEventListener('input', (e) => {
    const idx = e.target.dataset?.idx;
    if (idx === undefined) return;
    if (e.target.matches('.vfzvo-in, .vfzvo-area')) {
      schitaem('vprfiz8');
      answers[Number(idx)] = e.target.value;
    }
  });

  q('#vf8-tasks').addEventListener('change', (e) => {
    const idx = e.target.dataset?.idx;
    if (idx !== undefined && e.target.matches('.vfzvo-self')) {
      scores[Number(idx)] = Number(e.target.value);
      renderSummary();
    }
  });

  q('#vf8-tasks').addEventListener('click', (e) => {
    const btn = e.target.closest('.vfzvo-chk');
    if (!btn) return;
    schitaem('vprfiz8');
    const idx = Number(btn.dataset.idx);
    const t = variantTasks[idx];
    if (t.auto) {
      const r = proveritOtvet(t, answers[idx]);
      if (r.pusto) { q(`.vfzvo-in[data-idx="${idx}"]`).focus(); return; }
      scores[idx] = r.bally;
    }
    checked[idx] = true;
    renderVariant();
  });

  q('#vf8-check-all').onclick = () => {
    schitaem('vprfiz8');
    variantTasks.forEach((t, idx) => {
      checked[idx] = true;
      if (t.auto) scores[idx] = proveritOtvet(t, answers[idx]).bally;
    });
    renderVariant();
    q('#vf8-summary').scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  // Тренажёр одного номера
  const trSel = q('#vf8-train-sel');
  if (trSel) {
    trSel.innerHTML = TYPE_ORDER.map((tp) => {
      const sample = TASKS.find((x) => x.type === tp);
      return `<option value="${tp}">№ ${tp}. ${sample ? sample.title : ''}</option>`;
    }).join('');
    trSel.onchange = (e) => {
      schitaem('vprfiz8');
      trainType = e.target.value;
      trainIdx = 0;
      renderTrain();
    };
  }

  // План подготовки
  const tWrap = q('#vf8-topics');
  if (tWrap) {
    tWrap.innerHTML = TYPE_ORDER.map((tp) => {
      const sample = TASKS.find((x) => x.type === tp);
      return `<label class="vfzvo-chk-lbl"><input class="vfzvo-topic-chk" type="checkbox" value="${tp}"> <span>№ ${tp}: ${esc(sample ? sample.title : '')} (${sample ? sample.points : 1} ${sklonenie(sample ? sample.points : 1, 'б.', 'б.', 'б.')})</span></label>`;
    }).join('');
    tWrap.addEventListener('change', () => { schitaem('vprfiz8'); renderPlan(); });
  }
  q('#vf8-target').onchange = () => { schitaem('vprfiz8'); renderPlan(); };

  renderVariant();
  renderTrain();
  renderPlan();
  renderTabs();
  gotovo('vprfiz8');
}
