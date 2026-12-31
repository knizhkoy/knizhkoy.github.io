// Страница «ВПР по истории 7 класс 2027»: три помощника внутри #vprist7.
import { META, STRUCTURE, TYPE_ORDER, VARIANTS } from './engine/vprist7-dannye.js';
import {
  ballySlovo, esc, gotovyyVariant, ocenkaPoBallam, podgotovkaPoTemam,
  proveritOtvet, sobratVariant, svgZadaniya, uslovieHtml, zadaniyaPoTipu,
} from './engine/vprist7.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('vprist7');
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
  let trainChecked = false;
  let trainScore = 0;
  let trainInput = '';

  const q = (s) => root.querySelector(s);

  const fmtTime = (s) => {
    const m = Math.floor(Math.max(0, s) / 60);
    const sec = Math.max(0, s) % 60;
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  function updateTimer() {
    clearInterval(timerId);
    const btn = q('#vi7-timer-btn');
    const out = q('#vi7-timer-val');
    if (btn) btn.textContent = timerOn ? 'Выключить таймер' : 'Включить таймер';
    if (out) out.textContent = fmtTime(timerSec);
    if (!timerOn) return;
    timerId = setInterval(() => {
      if (timerSec > 0) timerSec -= 1;
      const el = q('#vi7-timer-val');
      if (el) el.textContent = fmtTime(timerSec);
    }, 1000);
  }

  function renderTabs() {
    q('#vi7-tab-variant').classList.toggle('primary', activeTab === 'variant');
    q('#vi7-tab-train').classList.toggle('primary', activeTab === 'train');
    q('#vi7-tab-plan').classList.toggle('primary', activeTab === 'plan');
    q('#vi7-pane-variant').hidden = activeTab !== 'variant';
    q('#vi7-pane-train').hidden = activeTab !== 'train';
    q('#vi7-pane-plan').hidden = activeTab !== 'plan';
  }

  function renderSummary() {
    const done = checked.filter(Boolean).length;
    const totalPts = scores.reduce((a, b) => a + b, 0);
    const box = q('#vi7-summary');
    if (!done) {
      box.innerHTML = `Проверено: <b>0 из ${variantTasks.length}</b>. Введите ответ и нажмите «Проверить».`;
      return;
    }
    if (done < variantTasks.length) {
      box.innerHTML = `Проверено: <b>${done} из ${variantTasks.length}</b>. Текущие баллы: <b>${ballySlovo(totalPts)} из ${META.maxPoints}</b>. Отметка появится после проверки всех 10 заданий.`;
      return;
    }
    const grade = ocenkaPoBallam(totalPts);
    const mistakes = variantTasks.filter((t, i) => scores[i] < t.maxPoints).map((t) => `№ ${t.type}`);
    box.innerHTML = `Все задания проверены! Итог: <b>${ballySlovo(totalPts)} из ${META.maxPoints}</b>. Отметка по описанию ВПР 2027 года: <b>«${grade}»</b>.${mistakes.length ? ` Ошибки или неполный балл: ${mistakes.join(', ')}.` : ' Отличный результат!'}`;
  }

  function renderVariant() {
    const box = q('#vi7-tasks');
    box.innerHTML = variantTasks.map((t, idx) => {
      const svg = svgZadaniya(t);
      const isOpen = t.kind === 'open';
      let resHtml = '';
      if (checked[idx]) {
        const steps = (t.steps ?? []).map((s) => `<li>${esc(s)}</li>`).join('');
        if (isOpen) {
          const crit = (t.criteria ?? []).map((c) => `<li>${esc(c)}</li>`).join('');
          resHtml = `<div class="visem-res visem-part">
            <p><b>Самооценка:</b> выбрано <b>${scores[idx]} из ${t.maxPoints}</b>. Образец ответа: <b>${esc(t.answer)}</b></p>
            ${steps ? `<ol class="visem-steps">${steps}</ol>` : ''}
            ${crit ? `<p class="hint">Критерии:</p><ul class="visem-steps">${crit}</ul>` : ''}
          </div>`;
        } else {
          const ok = scores[idx] === t.maxPoints;
          const cls = ok ? 'visem-ok' : scores[idx] > 0 ? 'visem-part' : 'visem-err';
          resHtml = `<div class="visem-res ${cls}">
            <p><b>${ok ? 'Верно!' : scores[idx] > 0 ? 'Частично верно.' : 'Пока неверно.'}</b> Баллы: ${scores[idx]} из ${t.maxPoints}. Правильный ответ: <b>${esc(t.displayAnswer)}</b></p>
            ${steps ? `<ol class="visem-steps">${steps}</ol>` : ''}
          </div>`;
        }
      }
      const ctrl = isOpen
        ? `<div class="visem-self">
            <label for="vi7-self-${idx}">Ваши баллы (0–${t.maxPoints})
              <select id="vi7-self-${idx}" data-idx="${idx}">
                ${Array.from({ length: t.maxPoints + 1 }, (_, k) => `<option value="${k}"${scores[idx] === k ? ' selected' : ''}>${ballySlovo(k)}</option>`).join('')}
              </select>
            </label>
            <button type="button" class="btn visem-chk" data-idx="${idx}">Показать образец</button>
          </div>`
        : `<div class="visem-row">
            <label for="vi7-in-${idx}">Ваш ответ
              <input id="vi7-in-${idx}" class="visem-in" data-idx="${idx}" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" value="${esc(answers[idx])}" placeholder="${t.kind === 'match' ? '4 цифры без пробелов' : t.kind === 'multi' ? '2 цифры без пробелов' : '1 цифра'}">
            </label>
            <button type="button" class="btn primary visem-chk" data-idx="${idx}">Проверить</button>
          </div>`;

      return `<article class="visem-card" id="vi7-card-${idx}">
        <div class="visem-head">
          <h3>Задание ${esc(t.type)} <span class="visem-badge">${ballySlovo(t.maxPoints)}</span></h3>
          <span class="visem-meta">Уровень ${esc(t.level)} · ${esc(t.title)}</span>
        </div>
        <p class="visem-prompt">${uslovieHtml(t.prompt)}</p>
        ${svg}
        <details class="visem-hint"><summary>Подсказка</summary><p>${esc(t.hint)}</p></details>
        ${ctrl}
        ${resHtml}
      </article>`;
    }).join('');
    renderSummary();
  }

  function renderTrain() {
    const pool = zadaniyaPoTipu(trainType);
    const t = pool[trainIdx % pool.length];
    const isOpen = t.kind === 'open';
    const stat = trainTotal ? `Решено верно: ${trainOk} из ${trainTotal}` : 'Пока без проверенных ответов';
    let resHtml = '';
    if (trainChecked) {
      const steps = (t.steps ?? []).map((s) => `<li>${esc(s)}</li>`).join('');
      if (isOpen) {
        resHtml = `<div class="visem-res visem-part">
          <p><b>Образец ответа:</b> ${esc(t.answer)}</p>
          ${steps ? `<ol class="visem-steps">${steps}</ol>` : ''}
        </div>`;
      } else {
        const ok = trainScore === t.maxPoints;
        resHtml = `<div class="visem-res ${ok ? 'visem-ok' : trainScore > 0 ? 'visem-part' : 'visem-err'}">
          <p><b>${ok ? 'Верно!' : trainScore > 0 ? 'Частично верно.' : 'Пока неверно.'}</b> Баллы: ${trainScore} из ${t.maxPoints}. Ответ: <b>${esc(t.displayAnswer)}</b></p>
          ${steps ? `<ol class="visem-steps">${steps}</ol>` : ''}
        </div>`;
      }
    }
    q('#vi7-train-box').innerHTML = `<article class="visem-card">
      <div class="visem-head">
        <h3>Задание ${esc(t.type)} (${(trainIdx % pool.length) + 1} из ${pool.length}) <span class="visem-badge">${ballySlovo(t.maxPoints)}</span></h3>
        <span class="visem-meta">${stat}</span>
      </div>
      <p class="visem-prompt">${uslovieHtml(t.prompt)}</p>
      ${svgZadaniya(t)}
      <details class="visem-hint"><summary>Подсказка</summary><p>${esc(t.hint)}</p></details>
      ${isOpen
        ? `<div class="visem-row"><button type="button" class="btn primary" id="vi7-tr-check">Показать образец</button> <button type="button" class="btn" id="vi7-tr-next">Следующее задание</button></div>`
        : `<div class="visem-row">
            <label for="vi7-tr-in">Ваш ответ
              <input id="vi7-tr-in" class="visem-in" type="text" autocomplete="off" value="${esc(trainInput)}" placeholder="Цифра или цифры">
            </label>
            <button type="button" class="btn primary" id="vi7-tr-check">Проверить</button>
            <button type="button" class="btn" id="vi7-tr-next">Следующее задание</button>
          </div>`}
      ${resHtml}
    </article>`;
  }

  function renderPlan() {
    const grade = q('#vi7-plan-grade').value;
    const dateStr = q('#vi7-plan-date').value || '2027-04-15';
    const weak = [...root.querySelectorAll('.vi7-weak:checked')].map((el) => el.value);
    const plan = podgotovkaPoTemam(weak, grade, dateStr);
    const topList = plan.priority.slice(0, 4).map((x) => `<li><b>№ ${x.num}</b> (${ballySlovo(x.pts)}): ${esc(x.topic)}${x.weak ? ' – отмечен вами как сложный' : ''}</li>`).join('');
    const rows = plan.calendar.map((c) => `<tr><td>${esc(c.week)}</td><td>${esc(c.focus)}</td><td>${ballySlovo(c.points)}</td></tr>`).join('');
    q('#vi7-plan-out').innerHTML = `<div class="visem-summary">Цель: отметка <b>«${plan.targetGrade}»</b> (от ${plan.targetPoints} баллов из ${META.maxPoints}). Недель до работы: <b>${plan.weeks}</b>.</div>
      <h3>Что повторить в первую очередь</h3>
      <ol class="visem-steps">${topList}</ol>
      <div class="visem-table-wrap"><table class="visem-table"><thead><tr><th style="width:26%">Неделя</th><th style="width:56%">Темы и задания</th><th style="width:18%">Баллы</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }

  function loadVariant(tasks) {
    variantTasks = tasks;
    answers = tasks.map(() => '');
    checked = tasks.map(() => false);
    scores = tasks.map(() => 0);
    timerSec = META.minutes * 60;
    updateTimer();
    renderVariant();
  }

  root.innerHTML = `<div class="visem-tabs" role="tablist">
      <button type="button" class="btn primary" id="vi7-tab-variant">Решить вариант</button>
      <button type="button" class="btn" id="vi7-tab-train">Тренировать номер</button>
      <button type="button" class="btn" id="vi7-tab-plan">Мой план</button>
    </div>
    <section id="vi7-pane-variant">
      <div class="visem-toolbar">
        <label for="vi7-var-sel">Готовый вариант
          <select id="vi7-var-sel">${VARIANTS.map((_, i) => `<option value="${i}">Вариант ${i + 1}</option>`).join('')}</select>
        </label>
        <button type="button" class="btn" id="vi7-new-var">Собрать новый</button>
        <div class="visem-timer">
          <span class="visem-timer-val" id="vi7-timer-val">${fmtTime(timerSec)}</span>
          <button type="button" class="btn" id="vi7-timer-btn">Включить таймер</button>
        </div>
      </div>
      <div class="visem-summary" id="vi7-summary" role="status"></div>
      <div id="vi7-tasks"></div>
    </section>
    <section id="vi7-pane-train" hidden>
      <div class="visem-toolbar">
        <label for="vi7-train-sel">Номер задания
          <select id="vi7-train-sel">${STRUCTURE.map(([num, topic]) => `<option value="${num}">№ ${num} – ${esc(topic)}</option>`).join('')}</select>
        </label>
      </div>
      <div id="vi7-train-box"></div>
    </section>
    <section id="vi7-pane-plan" hidden>
      <div class="visem-toolbar">
        <label for="vi7-plan-grade">Нужная отметка
          <select id="vi7-plan-grade">
            <option value="3">«3» (от 6 баллов)</option>
            <option value="4" selected>«4» (от 11 баллов)</option>
            <option value="5">«5» (от 16 баллов)</option>
          </select>
        </label>
        <label for="vi7-plan-date">Примерная дата ВПР
          <input id="vi7-plan-date" type="date" value="2027-04-15">
        </label>
      </div>
      <p>Отметьте номера, которые пока даются труднее:</p>
      <div class="visem-checks">${TYPE_ORDER.map((tp) => `<label class="visem-gal"><input type="checkbox" class="vi7-weak" value="${tp}"> № ${tp}</label>`).join('')}</div>
      <div id="vi7-plan-out" class="visem-plan-out"></div>
    </section>`;

  root.addEventListener('click', (e) => {
    const t = e.target.closest('button');
    if (!t) return;
    if (t.id === 'vi7-tab-variant') { activeTab = 'variant'; renderTabs(); return; }
    if (t.id === 'vi7-tab-train') { activeTab = 'train'; renderTabs(); return; }
    if (t.id === 'vi7-tab-plan') { activeTab = 'plan'; renderTabs(); renderPlan(); return; }
    if (t.id === 'vi7-new-var') {
      schitaem('vprist7');
      loadVariant(sobratVariant(Date.now() % 100000));
      return;
    }
    if (t.id === 'vi7-timer-btn') {
      schitaem('vprist7');
      timerOn = !timerOn;
      updateTimer();
      return;
    }
    if (t.classList.contains('visem-chk')) {
      schitaem('vprist7');
      const idx = Number(t.dataset.idx);
      const task = variantTasks[idx];
      if (task.kind === 'open') {
        const sel = q(`#vi7-self-${idx}`);
        scores[idx] = sel ? Number(sel.value) : 0;
      } else {
        const inp = q(`#vi7-in-${idx}`);
        answers[idx] = inp ? inp.value : '';
        scores[idx] = proveritOtvet(task, answers[idx]).bally;
      }
      checked[idx] = true;
      renderVariant();
      return;
    }
    if (t.id === 'vi7-tr-check') {
      schitaem('vprist7');
      const pool = zadaniyaPoTipu(trainType);
      const task = pool[trainIdx % pool.length];
      if (task.kind !== 'open') {
        const inp = q('#vi7-tr-in');
        trainInput = inp ? inp.value : '';
        const res = proveritOtvet(task, trainInput);
        trainScore = res.bally;
        if (!trainCounted) {
          trainCounted = true;
          trainTotal += 1;
          if (res.ok) trainOk += 1;
        }
      }
      trainChecked = true;
      renderTrain();
      return;
    }
    if (t.id === 'vi7-tr-next') {
      schitaem('vprist7');
      trainIdx += 1;
      trainChecked = false;
      trainCounted = false;
      trainScore = 0;
      trainInput = '';
      renderTrain();
    }
  });

  root.addEventListener('change', (e) => {
    const el = e.target;
    if (el.id === 'vi7-var-sel') {
      schitaem('vprist7');
      loadVariant(gotovyyVariant(Number(el.value)));
      return;
    }
    if (el.id === 'vi7-train-sel') {
      schitaem('vprist7');
      trainType = el.value;
      trainIdx = 0;
      trainChecked = false;
      trainCounted = false;
      trainScore = 0;
      trainInput = '';
      renderTrain();
      return;
    }
    if (el.id.startsWith('vi7-self-')) {
      const idx = Number(el.dataset.idx);
      scores[idx] = Number(el.value);
      if (checked[idx]) renderSummary();
      return;
    }
    if (el.id === 'vi7-plan-grade' || el.id === 'vi7-plan-date' || el.classList.contains('vi7-weak')) {
      schitaem('vprist7');
      renderPlan();
    }
  });

  renderTabs();
  renderVariant();
  renderTrain();
  renderPlan();
  gotovo('vprist7');
}
