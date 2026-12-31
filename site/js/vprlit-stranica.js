// Страница «ВПР по литературе 5, 6, 7, 8 класс 2027»: три помощника внутри #vprlit.
import { CLASSES, CLASS_INFO, META, TYPE_ORDER } from './engine/vprlit-dannye.js';
import {
  ballySlovo, esc, gotovyyVariant, ocenkaPoBallam, podgotovkaPoTemam,
  proveritOtvet, schetSlov, sklonenie, slovaSlovo, sobratVariant,
  VARIANTS, zadaniyaPoTipu,
} from './engine/vprlit.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('vprlit');
if (root) {
  let activeClass = 5;
  let activeTab = 'variant';
  let seedCounter = 1;

  let variantTasks = gotovyyVariant(activeClass, 0);
  // для задания 2 храним массив из 3 строк, для развёрнутых – строку черновика
  let answers = variantTasks.map((t) => (t.type === '2' ? ['', '', ''] : ''));
  let checked = variantTasks.map(() => false);
  let scores = variantTasks.map(() => 0);

  let timerOn = false;
  let timerSec = META.minutes * 60;
  let timerId = null;

  let trainType = '2';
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
      const out = q('#vl5-timer-val');
      if (out) out.textContent = fmtTime(timerSec);
    }, 1000);
  }

  function renderTabs() {
    q('#vl5-tab-variant').classList.toggle('primary', activeTab === 'variant');
    q('#vl5-tab-train').classList.toggle('primary', activeTab === 'train');
    q('#vl5-tab-plan').classList.toggle('primary', activeTab === 'plan');
    q('#vl5-pane-variant').hidden = activeTab !== 'variant';
    q('#vl5-pane-train').hidden = activeTab !== 'train';
    q('#vl5-pane-plan').hidden = activeTab !== 'plan';
  }

  function collectMistakes() {
    const list = [];
    variantTasks.forEach((t, idx) => {
      if (checked[idx] && scores[idx] < t.maxPoints) list.push(t.type);
    });
    return [...new Set(list)];
  }

  function renderTextBox(t, prev) {
    if (!t.text) return '';
    if (prev && prev.text === t.text) return '<p class="hint">Отвечайте по тому же фрагменту, что и в задании 2.</p>';
    return `<div class="vlite-text-box">
      <div class="vlite-src">${esc(t.source)}</div>
      <p>${esc(t.text).replace(/\n/g, '<br>')}</p>
    </div>`;
  }

  function renderVariant() {
    const box = q('#vl5-tasks');
    box.innerHTML = variantTasks.map((t, idx) => {
      const isShort = t.type === '2';
      let resHtml = '';
      if (checked[idx]) {
        const steps = t.steps.map((s) => `<li>${esc(s)}</li>`).join('');
        if (isShort) {
          const r = proveritOtvet(t, answers[idx]);
          const cls = r.bally === t.maxPoints ? 'vlite-ok' : r.bally > 0 ? 'vlite-part' : 'vlite-err';
          const items = t.sub.map((s, si) => {
            const ok = r.subRes[si];
            return `<li>${ok ? 'Верно' : 'Неверно'} (${si + 1}): правильный ответ <b>${esc(s.answer)}</b>. ${esc(s.step)}</li>`;
          }).join('');
          resHtml = `<div class="vlite-res ${cls}">
            <p><b>${r.verno ? 'Верно!' : r.bally > 0 ? 'Частично верно.' : 'Пока неверно.'}</b> Баллы: <b>${r.bally} из ${t.maxPoints}</b>.</p>
            <ul class="vlite-steps">${items}</ul>
          </div>`;
        } else {
          const crit = (t.criteria ?? []).map((c) => `<li>${esc(c)}</li>`).join('');
          const wc = schetSlov(answers[idx]);
          resHtml = `<div class="vlite-res vlite-part">
            <p><b>Самооценка: ${scores[idx]} из ${t.maxPoints}.</b> В вашем черновике: <b>${slovaSlovo(wc)}</b> (рекомендуется не меньше ${t.minWords}).</p>
            <p><b>Образец ответа:</b> ${esc(t.sample)}</p>
            <p class="hint">Примерные критерии для самопроверки:</p>
            <ul class="vlite-steps">${crit}</ul>
            <p class="hint">Ход разбора:</p>
            <ol class="vlite-steps">${steps}</ol>
          </div>`;
        }
      }

      const inputBlock = isShort
        ? `<div class="vlite-subs">
            ${t.sub.map((s, si) => `<div class="vlite-sub-item">
              <label class="vlite-lbl" for="vl5-sub-${idx}-${si}">${esc(s.q)}</label>
              <input id="vl5-sub-${idx}-${si}" class="vlite-in" data-idx="${idx}" data-si="${si}" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" value="${esc(answers[idx][si] ?? '')}" placeholder="Одно слово">
              <details class="vlite-hint"><summary>Подсказка</summary><p>${esc(s.hint)}</p></details>
            </div>`).join('')}
            <button type="button" class="btn primary vlite-chk" data-idx="${idx}">Проверить задание 2</button>
          </div>`
        : `<div class="vlite-open">
            <label class="vlite-lbl" for="vl5-txt-${idx}">Ваш ответ (не меньше ${t.minWords}\u00a0${sklonenie(t.minWords, 'слова', 'слов', 'слов')})</label>
            <textarea id="vl5-txt-${idx}" class="vlite-ta" data-idx="${idx}" placeholder="Напишите свой ответ с опорой на текст...">${esc(answers[idx] ?? '')}</textarea>
            <p class="vlite-wcount" id="vl5-wc-${idx}">Слов: ${schetSlov(answers[idx] ?? '')} из ${t.minWords}</p>
            <div class="vlite-self">
              <label class="vlite-lbl" for="vl5-self-${idx}">Ваши баллы (0–${t.maxPoints})</label>
              <select id="vl5-self-${idx}" class="vlite-sel" data-idx="${idx}">
                ${Array.from({ length: t.maxPoints + 1 }, (_, k) => `<option value="${k}"${scores[idx] === k ? ' selected' : ''}>${ballySlovo(k)}</option>`).join('')}
              </select>
              <button type="button" class="btn primary vlite-chk" data-idx="${idx}">Показать образец</button>
            </div>
          </div>`;

      return `<article class="vlite-card" id="vl5-card-${idx}">
        <div class="vlite-head">
          <h3>Задание ${esc(t.type)} <span class="vlite-badge">${ballySlovo(t.maxPoints)}</span></h3>
          <span class="vlite-meta">Уровень ${esc(t.level)} · ${esc(t.title)}</span>
        </div>
        ${renderTextBox(t, variantTasks[idx - 1])}
        <p class="vlite-prompt">${esc(t.prompt)}</p>
        ${isShort ? '' : `<details class="vlite-hint"><summary>Подсказка</summary><p>${esc(t.hint)}</p></details>`}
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
    const out = q('#vl5-summary');
    const info = CLASS_INFO[activeClass];

    if (!doneCount) {
      out.innerHTML = `<p><b>${info.label}:</b> 4 задания, максимум <b>${META.maxPoints}\u00a0баллов</b>, время – ${META.minutes}\u00a0минут.</p>
        <p>Шкала перевода: 0–8 – «2», 9–12 – «3», 13–16 – «4», 17–20 – «5». Отметка появится, когда вы проверите все 4 задания.</p>`;
      return;
    }
    out.innerHTML = `<div class="sk-itogo"><span>Набрано:</span> <b>${sum} из ${META.maxPoints}</b> ${doneCount === variantTasks.length ? `<span>Отметка: <b>«${ocenkaPoBallam(sum)}»</b></span>` : ''}</div>
      <p>Проверено заданий: ${doneCount} из ${variantTasks.length}. ${mist.length ? `Повторите номера: <b>${mist.join(', ')}</b>.` : 'Отличный результат, ошибок нет.'}${doneCount < variantTasks.length ? ' Отметка появится, когда проверите все задания.' : ''}</p>`;
  }

  function resetVariant(list) {
    variantTasks = list;
    answers = variantTasks.map((t) => (t.type === '2' ? ['', '', ''] : ''));
    checked = variantTasks.map(() => false);
    scores = variantTasks.map(() => 0);
    timerSec = META.minutes * 60;
    const tv = q('#vl5-timer-val');
    if (tv) tv.textContent = fmtTime(timerSec);
    renderVariant();
    renderPlan();
  }

  function renderTrain() {
    const pool = zadaniyaPoTipu(activeClass, trainType);
    const t = pool[trainIdx % pool.length];
    const isShort = t.type === '2';
    const box = q('#vl5-train-box');
    box.innerHTML = `<p class="sk-schet">${trainTotal ? `Решено верно: ${trainOk} из ${trainTotal}` : 'Выберите класс и номер задания'}</p>
      <article class="vlite-card">
        <div class="vlite-head">
          <h3>${CLASS_INFO[activeClass].label} · Задание ${esc(t.type)}</h3>
          <span class="vlite-badge">${ballySlovo(t.maxPoints)}</span>
        </div>
        ${renderTextBox(t)}
        <p class="vlite-prompt">${esc(t.prompt)}</p>
        ${isShort ? '' : `<details class="vlite-hint"><summary>Подсказка</summary><p>${esc(t.hint)}</p></details>`}
        ${isShort
          ? `<div class="vlite-subs">
              ${t.sub.map((s, si) => `<div class="vlite-sub-item">
                <label class="vlite-lbl" for="vl5-tr-${si}">${esc(s.q)}</label>
                <input id="vl5-tr-${si}" class="vlite-in" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Одно слово">
                <details class="vlite-hint"><summary>Подсказка</summary><p>${esc(s.hint)}</p></details>
              </div>`).join('')}
            </div>`
          : `<textarea id="vl5-tr-ta" class="vlite-ta" placeholder="Напишите черновик ответа (от ${t.minWords} слов)..."></textarea>`}
        <div class="vlite-btns">
          <button type="button" class="btn primary" id="vl5-tr-chk">${isShort ? 'Проверить' : 'Показать образец'}</button>
          <button type="button" class="btn" id="vl5-tr-next">Следующее</button>
        </div>
        <div id="vl5-tr-res" role="status"></div>
      </article>`;
    trainCounted = false;

    q('#vl5-tr-chk').onclick = () => {
      schitaem('vprlit');
      if (isShort) {
        const vals = [0, 1, 2].map((si) => q(`#vl5-tr-${si}`).value);
        const r = proveritOtvet(t, vals);
        if (!trainCounted) {
          trainCounted = true;
          trainTotal += 1;
          if (r.verno) trainOk += 1;
        }
        const items = t.sub.map((s, si) => `<li>${r.subRes[si] ? 'Верно' : 'Неверно'} (${si + 1}): <b>${esc(s.answer)}</b>. ${esc(s.step)}</li>`).join('');
        q('#vl5-tr-res').innerHTML = `<div class="vlite-res ${r.verno ? 'vlite-ok' : r.bally > 0 ? 'vlite-part' : 'vlite-err'}">
          <p><b>${r.verno ? 'Верно!' : r.bally > 0 ? 'Частично верно.' : 'Пока неверно.'}</b> Баллы: ${r.bally} из ${t.maxPoints}.</p>
          <ul class="vlite-steps">${items}</ul>
        </div>`;
        q('.sk-schet').textContent = `Решено верно: ${trainOk} из ${trainTotal}`;
      } else {
        const wc = schetSlov(q('#vl5-tr-ta').value);
        const crit = t.criteria.map((c) => `<li>${esc(c)}</li>`).join('');
        q('#vl5-tr-res').innerHTML = `<div class="vlite-res vlite-part">
          <p><b>Слов в ответе:</b> ${wc} (рекомендуется не меньше ${t.minWords}).</p>
          <p><b>Образец ответа:</b> ${esc(t.sample)}</p>
          <p class="hint">Примерные критерии для самопроверки:</p>
          <ul class="vlite-steps">${crit}</ul>
        </div>`;
      }
    };

    q('#vl5-tr-next').onclick = () => {
      schitaem('vprlit');
      trainIdx = (trainIdx + 1) % pool.length;
      renderTrain();
    };
  }

  function renderPlan() {
    const mist = collectMistakes();
    const chosen = Array.from(root.querySelectorAll('.vlite-topic-chk:checked')).map((el) => el.value);
    const allWeak = [...new Set([...mist, ...chosen])];
    const targetMode = q('#vl5-target').value || '4';
    const dateVal = q('#vl5-date').value;
    const { daysLeft, targetPoints, targetGrade, priority, calendar } = podgotovkaPoTemam(allWeak, targetMode, dateVal);
    const out = q('#vl5-plan-out');
    out.innerHTML = `<p>Цель: отметка <b>«${targetGrade}»</b> (не меньше <b>${ballySlovo(targetPoints)}</b> из 20). До работы осталось <b>${daysLeft}\u00a0${sklonenie(daysLeft, 'день', 'дня', 'дней')}</b>.</p>
      ${priority.length ? `<p><b>С чего начать:</b></p><ul class="vlite-steps">${priority.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>` : '<p>Отметьте сложные номера выше или проверьте вариант – ниже показан базовый маршрут.</p>'}
      <ol class="vlite-steps">${calendar.map((w) => `<li><b>${esc(w.label)}:</b> ${esc(w.text)}</li>`).join('')}</ol>`;
  }

  root.innerHTML = `<div class="vlite-class-bar" role="group" aria-label="Выбор класса">
    <span class="vlite-lbl">Класс:</span>
    <select id="vl5-class" class="vlite-sel">
      ${CLASSES.map((k) => `<option value="${k}"${k === activeClass ? ' selected' : ''}>${k} класс</option>`).join('')}
    </select>
  </div>

  <div class="vlite-tabs" role="tablist">
    <button type="button" class="btn primary" id="vl5-tab-variant">Решить вариант</button>
    <button type="button" class="btn" id="vl5-tab-train">Тренировать один номер</button>
    <button type="button" class="btn" id="vl5-tab-plan">Мой план</button>
  </div>

  <section id="vl5-pane-variant">
    <div class="vlite-controls">
      <label class="vlite-lbl" for="vl5-variant">Вариант
        <select id="vl5-variant" class="vlite-sel">
          ${VARIANTS[activeClass].map((_, i) => `<option value="${i}">Вариант ${i + 1}</option>`).join('')}
        </select>
      </label>
      <button type="button" class="btn" id="vl5-new-var">Собрать новый</button>
      <label class="vlite-gal"><input type="checkbox" id="vl5-timer-on"><span>Таймер <b id="vl5-timer-val">${fmtTime(timerSec)}</b></span></label>
    </div>
    <div id="vl5-summary" class="sostav-otvet" role="status"></div>
    <div id="vl5-tasks"></div>
    <div class="vlite-btns">
      <button type="button" class="btn primary" id="vl5-check-all">Проверить весь вариант</button>
      <button type="button" class="btn" id="vl5-reset">Очистить ответы</button>
    </div>
  </section>

  <section id="vl5-pane-train" hidden>
    <div class="vlite-controls">
      <label class="vlite-lbl" for="vl5-train-type">Номер задания
        <select id="vl5-train-type" class="vlite-sel">
          ${TYPE_ORDER.map((tp) => `<option value="${tp}"${tp === trainType ? ' selected' : ''}>Задание ${tp} (${ballySlovo(CLASS_INFO[activeClass].structure[Number(tp) - 1].maxPoints)})</option>`).join('')}
        </select>
      </label>
    </div>
    <div id="vl5-train-box"></div>
  </section>

  <section id="vl5-pane-plan" hidden>
    <div class="vlite-controls">
      <label class="vlite-lbl" for="vl5-target">Желаемая отметка
        <select id="vl5-target" class="vlite-sel">
          <option value="3">«3» (от 9 баллов)</option>
          <option value="4" selected>«4» (от 13 баллов)</option>
          <option value="5">«5» (от 17 баллов)</option>
        </select>
      </label>
      <label class="vlite-lbl" for="vl5-date">Дата ВПР
        <input type="date" id="vl5-date" class="vlite-in">
      </label>
    </div>
    <div class="vlite-topics">
      ${TYPE_ORDER.map((tp) => `<label class="vlite-gal"><input type="checkbox" class="vlite-topic-chk" value="${tp}"><span>Задание ${tp}: ${esc(CLASS_INFO[activeClass].structure[Number(tp) - 1].textType)}</span></label>`).join('')}
    </div>
    <div id="vl5-plan-out" class="sostav-otvet" role="status"></div>
  </section>`;

  // Переключение класса
  q('#vl5-class').addEventListener('change', (e) => {
    schitaem('vprlit');
    activeClass = Number(e.target.value);
    q('#vl5-variant').value = '0';
    trainIdx = 0;
    resetVariant(gotovyyVariant(activeClass, 0));
    renderTrain();
  });

  // Вкладки
  q('#vl5-tab-variant').onclick = () => { activeTab = 'variant'; renderTabs(); };
  q('#vl5-tab-train').onclick = () => { activeTab = 'train'; renderTabs(); renderTrain(); };
  q('#vl5-tab-plan').onclick = () => { activeTab = 'plan'; renderTabs(); renderPlan(); };

  // Вариант
  q('#vl5-variant').addEventListener('change', (e) => {
    schitaem('vprlit');
    resetVariant(gotovyyVariant(activeClass, Number(e.target.value)));
  });

  q('#vl5-new-var').onclick = () => {
    schitaem('vprlit');
    seedCounter += 1;
    resetVariant(sobratVariant(activeClass, seedCounter * 97 + activeClass));
  };

  q('#vl5-timer-on').addEventListener('change', (e) => {
    schitaem('vprlit');
    timerOn = e.target.checked;
    startTimer();
  });

  q('#vl5-tasks').addEventListener('input', (e) => {
    const idx = Number(e.target.dataset.idx);
    if (Number.isNaN(idx)) return;
    schitaem('vprlit');
    if (e.target.classList.contains('vlite-in')) {
      const si = Number(e.target.dataset.si);
      if (!Array.isArray(answers[idx])) answers[idx] = ['', '', ''];
      answers[idx][si] = e.target.value;
    } else if (e.target.classList.contains('vlite-ta')) {
      answers[idx] = e.target.value;
      const wc = q(`#vl5-wc-${idx}`);
      if (wc) wc.textContent = `Слов: ${schetSlov(e.target.value)} из ${variantTasks[idx].minWords}`;
    }
  });

  q('#vl5-tasks').addEventListener('change', (e) => {
    if (e.target.classList.contains('vlite-sel')) {
      const idx = Number(e.target.dataset.idx);
      if (!Number.isNaN(idx)) {
        schitaem('vprlit');
        scores[idx] = Number(e.target.value);
        if (checked[idx]) {
          renderVariant();
          renderPlan();
        }
      }
    }
  });

  q('#vl5-tasks').addEventListener('click', (e) => {
    const btn = e.target.closest('.vlite-chk');
    if (!btn) return;
    schitaem('vprlit');
    const idx = Number(btn.dataset.idx);
    const t = variantTasks[idx];
    checked[idx] = true;
    if (t.type === '2') {
      scores[idx] = proveritOtvet(t, answers[idx]).bally;
    } else {
      const sel = q(`#vl5-self-${idx}`);
      scores[idx] = sel ? Number(sel.value) : 0;
    }
    renderVariant();
    renderPlan();
  });

  q('#vl5-check-all').onclick = () => {
    schitaem('vprlit');
    variantTasks.forEach((t, idx) => {
      checked[idx] = true;
      if (t.type === '2') scores[idx] = proveritOtvet(t, answers[idx]).bally;
    });
    renderVariant();
    renderPlan();
  };

  q('#vl5-reset').onclick = () => {
    resetVariant(gotovyyVariant(activeClass, Number(q('#vl5-variant').value) || 0));
  };

  // Тренировка
  q('#vl5-train-type').addEventListener('change', (e) => {
    schitaem('vprlit');
    trainType = e.target.value;
    trainIdx = 0;
    renderTrain();
  });

  // План
  q('#vl5-target').addEventListener('change', renderPlan);
  q('#vl5-date').addEventListener('change', renderPlan);
  root.querySelectorAll('.vlite-topic-chk').forEach((el) => el.addEventListener('change', renderPlan));

  renderTabs();
  renderVariant();
  renderPlan();
  gotovo('vprlit');
}
