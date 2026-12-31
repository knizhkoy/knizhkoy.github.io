// Страница «ВПР по физике 7 класс»: три помощника внутри #vprfiz7.
import { META, TASKS, TYPE_ORDER, VARIANTS } from './engine/vprfiz7-dannye.js';
import {
  ballySlovo, esc, fizHtml, gotovyyVariant, itogVariantBally, ocenkaPoBallam,
  podgotovkaPoTemam, proveritOtvet, sklonenie, sobratVariant,
  svgZadaniya, zadaniyaPoTipu,
} from './engine/vprfiz7.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('vprfiz7');
if (root) {
  let variantTasks = gotovyyVariant(0);
  let answers = variantTasks.map(() => '');
  let checked = variantTasks.map(() => false);
  let scores = variantTasks.map(() => 0);
  let timerOn = false;
  let timerSec = META.minutes * 60;
  let timerId = null;
  let activeTab = 'variant';

  // Тренажёр по одному номеру
  let trainType = '1';
  let trainIdx = 0;
  let trainOk = 0;
  let trainTotal = 0;
  let trainCounted = false;

  const q = (s) => root.querySelector(s);
  const taskTitle = (tp) => TASKS.find((t) => t.type === tp)?.title ?? `Задание ${tp}`;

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
      const out = q('#vf7-timer-val');
      if (out) out.textContent = timerSec ? fmtTime(timerSec) : 'время вышло';
    }, 1000);
  }

  function renderTabs() {
    ['variant', 'train', 'plan'].forEach((id) => {
      q(`#vf7-tab-${id}`).classList.toggle('primary', activeTab === id);
      q(`#vf7-pane-${id}`).hidden = activeTab !== id;
    });
  }

  function formatPrompt(t) {
    return t.prompt
      .split('\n')
      .map((line) => `<p class="vfzsm-prompt">${fizHtml(line)}</p>`)
      .join('');
  }

  function collectMistakes() {
    const list = [];
    variantTasks.forEach((t, idx) => {
      if (checked[idx] && scores[idx] < t.points) list.push(t.type);
    });
    return [...new Set(list)];
  }

  function renderVariant() {
    const box = q('#vf7-tasks');
    box.innerHTML = variantTasks.map((t, idx) => {
      const partLabel = Number(t.type) <= 5 ? 'Часть 1' : 'Часть 2';
      const typeLabel = t.auto ? 'краткий ответ' : 'развёрнутый ответ';
      const svg = svgZadaniya(t);

      const inputHtml = t.auto
        ? `<div class="vfzsm-row"><label class="vfzsm-lbl" for="vf7-in-${idx}">Ваш ответ</label><input id="vf7-in-${idx}" class="vfzsm-in" data-idx="${idx}" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" value="${esc(answers[idx])}" placeholder="Число"><button type="button" class="btn primary vfzsm-chk" data-idx="${idx}">Проверить</button></div>`
        : `<div class="vfzsm-row vfzsm-col"><label class="vfzsm-lbl" for="vf7-in-${idx}">Черновик решения (сверьте себя с образцом)</label><textarea id="vf7-in-${idx}" class="vfzsm-area" data-idx="${idx}" rows="3" placeholder="Дано, формула, расчёт и ответ">${esc(answers[idx])}</textarea><div class="vfzsm-btns"><button type="button" class="btn primary vfzsm-chk" data-idx="${idx}">Сверить с образцом</button></div></div>`;

      let resHtml = '';
      if (checked[idx]) {
        const steps = t.steps.map((s) => `<li>${fizHtml(s)}</li>`).join('');
        if (t.auto) {
          const ok = scores[idx] === t.points;
          resHtml = `<div class="vfzsm-res ${ok ? 'vfzsm-ok' : 'vfzsm-err'}">
            <p><b>${ok ? 'Верно!' : 'Пока неверно.'}</b> Баллы: ${scores[idx]} из ${t.points}. Правильный ответ: <b>${fizHtml(t.displayAnswer)}</b></p>
            <ol class="vfzsm-steps">${steps}</ol>
          </div>`;
        } else {
          const maxB = t.points;
          const optsSel = [];
          for (let b = 0; b <= maxB; b++) {
            optsSel.push(`<option value="${b}"${scores[idx] === b ? ' selected' : ''}>${b} ${sklonenie(b, 'балл', 'балла', 'баллов')}</option>`);
          }
          resHtml = `<div class="vfzsm-res vfzsm-sample">
            <p><b>Образец ответа:</b> <b>${fizHtml(t.displayAnswer)}</b></p>
            <ol class="vfzsm-steps">${steps}</ol>
            <p class="hint">${esc(t.criteria)}</p>
            <label class="vfzsm-lbl">Поставьте себе баллы:
              <select class="vfzsm-self" data-idx="${idx}">${optsSel.join('')}</select>
            </label>
          </div>`;
        }
      }

      return `<article class="vfzsm-card" id="vf7-card-${idx}">
        <div class="vfzsm-head"><h3>Задание ${esc(t.type)} <span class="vfzsm-badge">${ballySlovo(t.points)}</span></h3><span class="vfzsm-part">${partLabel} · ${typeLabel}</span></div>
        ${formatPrompt(t)}
        ${svg}
        <details class="vfzsm-hint"><summary>Подсказка</summary><p>${fizHtml(t.hint)}</p></details>
        ${inputHtml}
        ${resHtml}
      </article>`;
    }).join('');
    updateSummary();
  }

  function updateSummary() {
    const sum = itogVariantBally(variantTasks, scores);
    const doneCount = checked.filter(Boolean).length;
    const mark = checked.some(Boolean) ? `«${ocenkaPoBallam(sum)}»` : 'пока нет';
    const mist = collectMistakes();
    const out = q('#vf7-summary');
    out.innerHTML = `<div class="sk-itogo"><span>Набрано баллов:</span> <b>${sum} из ${META.maxPoints}</b> <span>Отметка: <b>${mark}</b></span></div>
      <p>Проверено заданий: ${doneCount} из ${variantTasks.length}. ${mist.length ? `Стоит повторить номера: <b>${mist.join(', ')}</b>.` : doneCount ? 'Пока без ошибок.' : 'Решайте по порядку и нажимайте «Проверить».'}</p>`;
  }

  function resetVariant(list) {
    variantTasks = list;
    answers = variantTasks.map(() => '');
    checked = variantTasks.map(() => false);
    scores = variantTasks.map(() => 0);
    timerSec = META.minutes * 60;
    const out = q('#vf7-timer-val');
    if (out) out.textContent = fmtTime(timerSec);
    renderVariant();
    renderPlan();
  }

  function renderTrain() {
    const pool = zadaniyaPoTipu(trainType);
    const t = pool[trainIdx % pool.length];
    const box = q('#vf7-train-box');
    box.innerHTML = `<p class="sk-schet">${trainTotal ? `Решено верно: ${trainOk} из ${trainTotal}` : 'Выберите номер и решите задачу'}</p>
      <article class="vfzsm-card">
        <div class="vfzsm-head"><h3>Задание ${esc(t.type)} · ${esc(t.title)}</h3><span class="vfzsm-badge">${ballySlovo(t.points)}</span></div>
        ${formatPrompt(t)}
        ${svgZadaniya(t)}
        <details class="vfzsm-hint"><summary>Подсказка</summary><p>${fizHtml(t.hint)}</p></details>
        <div class="vfzsm-row">
          <label class="vfzsm-lbl" for="vf7-train-in">Ваш ответ</label>
          <input id="vf7-train-in" class="vfzsm-in" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Число">
          <button type="button" class="btn primary" id="vf7-train-chk">${t.auto ? 'Проверить' : 'Показать образец'}</button>
          <button type="button" class="btn" id="vf7-train-next">Следующая</button>
        </div>
        <div id="vf7-train-res" role="status"></div>
      </article>`;
    trainCounted = false;

    q('#vf7-train-chk').onclick = () => {
      schitaem('vprfiz7');
      const val = q('#vf7-train-in').value;
      const resBox = q('#vf7-train-res');
      const steps = t.steps.map((s) => `<li>${fizHtml(s)}</li>`).join('');
      if (t.auto) {
        const r = proveritOtvet(t, val);
        if (!trainCounted) {
          trainCounted = true;
          trainTotal += 1;
          if (r.verno) trainOk += 1;
        }
        resBox.innerHTML = `<div class="vfzsm-res ${r.verno ? 'vfzsm-ok' : 'vfzsm-err'}">
          <p><b>${r.verno ? 'Верно!' : 'Пока нет.'}</b> Правильный ответ: <b>${fizHtml(t.displayAnswer)}</b></p>
          <ol class="vfzsm-steps">${steps}</ol>
        </div>`;
      } else {
        if (!trainCounted) {
          trainCounted = true;
          trainTotal += 1;
          trainOk += 1;
        }
        resBox.innerHTML = `<div class="vfzsm-res vfzsm-sample">
          <p><b>Образец ответа:</b> <b>${fizHtml(t.displayAnswer)}</b></p>
          <ol class="vfzsm-steps">${steps}</ol>
          <p class="hint">${esc(t.criteria)}</p>
        </div>`;
      }
      q('.sk-schet').textContent = `Решено верно: ${trainOk} из ${trainTotal}`;
    };

    q('#vf7-train-next').onclick = () => {
      schitaem('vprfiz7');
      trainIdx = (trainIdx + 1) % pool.length;
      renderTrain();
    };
  }

  function renderPlan() {
    const mist = collectMistakes();
    const chosen = Array.from(root.querySelectorAll('.vfzsm-topic-chk:checked')).map((el) => el.value);
    const allWeak = [...new Set([...mist, ...chosen])];
    const dateVal = q('#vf7-date').value;
    const goalMark = q('#vf7-goal').value;
    const { daysLeft, potential, topics, plan } = podgotovkaPoTemam(allWeak, dateVal);
    const out = q('#vf7-plan-out');
    out.innerHTML = `<p>Цель: отметка <b>«${esc(goalMark)}»</b>. До выбранной даты осталось <b>${daysLeft} ${sklonenie(daysLeft, 'день', 'дня', 'дней')}</b>. Выбранные номера дают до <b>${ballySlovo(potential)}</b>.</p>
      <p>Начните с этих номеров: ${topics.map((x) => `<b>№ ${esc(x.type)}</b> (${esc(x.title)})`).join(', ')}.</p>
      <ol class="vfzsm-steps">${plan.map((p) => `<li><b>День ${p.day}:</b> № ${esc(p.type)} – ${esc(p.title)} (${ballySlovo(p.points)}). ${esc(p.note)}</li>`).join('')}</ol>`;
  }

  root.innerHTML = `<div class="vfzsm-tabs" role="tablist">
    <button type="button" class="btn primary" id="vf7-tab-variant">Вариант</button>
    <button type="button" class="btn" id="vf7-tab-train">Один номер</button>
    <button type="button" class="btn" id="vf7-tab-plan">Мой план</button>
  </div>

  <section id="vf7-pane-variant">
    <div class="vfzsm-controls">
      <label class="vfzsm-lbl">Вариант
        <select id="vf7-variant">
          ${VARIANTS.map((_, i) => `<option value="${i}">Вариант ${i + 1}</option>`).join('')}
        </select>
      </label>
      <button type="button" class="btn" id="vf7-new-var">Собрать новый</button>
      <label class="vfzsm-gal"><input type="checkbox" id="vf7-timer-on"><span>Таймер <b id="vf7-timer-val">${fmtTime(timerSec)}</b></span></label>
    </div>
    <div id="vf7-summary" class="sostav-otvet" role="status"></div>
    <div id="vf7-tasks"></div>
    <div class="vfzsm-btns">
      <button type="button" class="btn primary" id="vf7-check-all">Проверить весь вариант</button>
      <button type="button" class="btn" id="vf7-reset">Очистить ответы</button>
    </div>
  </section>

  <section id="vf7-pane-train" hidden>
    <div class="vfzsm-controls">
      <label class="vfzsm-lbl">Номер задания
        <select id="vf7-train-sel">
          ${TYPE_ORDER.map((tp) => `<option value="${tp}">№ ${tp} – ${esc(taskTitle(tp))}</option>`).join('')}
        </select>
      </label>
    </div>
    <div id="vf7-train-box"></div>
  </section>

  <section id="vf7-pane-plan" hidden>
    <div class="vfzsm-controls">
      <label class="vfzsm-lbl">Желаемая отметка
        <select id="vf7-goal">
          <option value="3">«3» (от 5 баллов)</option>
          <option value="4" selected>«4» (от 10 баллов)</option>
          <option value="5">«5» (от 15 баллов)</option>
        </select>
      </label>
      <label class="vfzsm-lbl">Дата вашей работы
        <input type="date" id="vf7-date" value="2027-04-20">
      </label>
    </div>
    <p class="hint">Отметьте темы, которые вызывают трудности, или сначала решите вариант – ошибки добавятся сами.</p>
    <div class="vfzsm-topics">
      ${TYPE_ORDER.map((tp) => `<label class="vfzsm-gal"><input type="checkbox" class="vfzsm-topic-chk" value="${tp}"><span>№ ${tp} – ${esc(taskTitle(tp))}</span></label>`).join('')}
    </div>
    <div id="vf7-plan-out" class="sostav-otvet" role="status"></div>
  </section>`;

  // События вкладок
  q('#vf7-tab-variant').onclick = () => { activeTab = 'variant'; renderTabs(); };
  q('#vf7-tab-train').onclick = () => { activeTab = 'train'; renderTabs(); renderTrain(); };
  q('#vf7-tab-plan').onclick = () => { activeTab = 'plan'; renderTabs(); renderPlan(); };

  // События варианта
  q('#vf7-variant').onchange = (e) => { schitaem('vprfiz7'); resetVariant(gotovyyVariant(e.target.value)); };
  q('#vf7-new-var').onclick = () => { schitaem('vprfiz7'); resetVariant(sobratVariant()); };
  q('#vf7-reset').onclick = () => { resetVariant(variantTasks); };
  q('#vf7-timer-on').onchange = (e) => {
    timerOn = e.target.checked;
    if (timerOn) startTimer();
    else clearInterval(timerId);
  };

  q('#vf7-tasks').addEventListener('input', (e) => {
    const idx = e.target.dataset?.idx;
    if (idx === undefined) return;
    if (e.target.matches('.vfzsm-in, .vfzsm-area')) {
      schitaem('vprfiz7');
      answers[Number(idx)] = e.target.value;
    }
  });

  q('#vf7-tasks').addEventListener('change', (e) => {
    const idx = e.target.dataset?.idx;
    if (idx !== undefined && e.target.matches('.vfzsm-self')) {
      scores[Number(idx)] = Number(e.target.value);
      updateSummary();
      renderPlan();
    }
  });

  q('#vf7-tasks').addEventListener('click', (e) => {
    const btn = e.target.closest('.vfzsm-chk');
    if (!btn) return;
    schitaem('vprfiz7');
    const idx = Number(btn.dataset.idx);
    const t = variantTasks[idx];
    checked[idx] = true;
    if (t.auto) scores[idx] = proveritOtvet(t, answers[idx]).bally;
    renderVariant();
    renderPlan();
  });

  q('#vf7-check-all').onclick = () => {
    schitaem('vprfiz7');
    variantTasks.forEach((t, idx) => {
      checked[idx] = true;
      if (t.auto) scores[idx] = proveritOtvet(t, answers[idx]).bally;
    });
    renderVariant();
    renderPlan();
    q('#vf7-summary').scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  // Тренажёр одного номера
  q('#vf7-train-sel').onchange = (e) => {
    schitaem('vprfiz7');
    trainType = e.target.value;
    trainIdx = 0;
    renderTrain();
  };

  // План подготовки
  q('#vf7-date').onchange = () => { schitaem('vprfiz7'); renderPlan(); };
  q('#vf7-goal').onchange = () => { schitaem('vprfiz7'); renderPlan(); };
  q('#vf7-pane-plan').addEventListener('change', (e) => {
    if (e.target.matches('.vfzsm-topic-chk')) { schitaem('vprfiz7'); renderPlan(); }
  });

  renderVariant();
  renderPlan();
  renderTabs();
  gotovo('vprfiz7');
}
