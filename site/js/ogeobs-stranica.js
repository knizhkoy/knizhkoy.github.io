// Страница «ОГЭ по обществознанию 2027»: три помощника внутри #ogeobs.
import { META, TASKS, TYPE_ORDER, VARIANTS, WEEKLY_PLAN } from './engine/ogeobs-dannye.js';
import {
  ballySlovo, esc, gotovyyVariant, itogVariantBally, podgotovkaPoTemam,
  proveritOtvet, sklonenie, sobratVariant, svgZadaniya, tekstPoId, zadaniyaPoTipu,
} from './engine/ogeobs.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('ogeobs');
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
  let trainType = '4';
  let trainIdx = 0;
  let trainOk = 0;
  let trainTotal = 0;
  let trainCounted = false;

  const q = (s) => root.querySelector(s);
  const taskTitle = (tp) => TASKS.find((t) => t.type === tp)?.title ?? `Задание ${tp}`;

  const fmtTime = (s) => {
    const h = Math.floor(Math.max(0, s) / 3600);
    const m = Math.floor((Math.max(0, s) % 3600) / 60);
    const sec = Math.max(0, s) % 60;
    return `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  function startTimer() {
    clearInterval(timerId);
    if (!timerOn) return;
    timerId = setInterval(() => {
      if (timerSec > 0) timerSec -= 1;
      else clearInterval(timerId);
      const out = q('#oo-timer-val');
      if (out) out.textContent = timerSec ? fmtTime(timerSec) : 'время вышло';
    }, 1000);
  }

  function renderTabs() {
    ['variant', 'train', 'plan'].forEach((id) => {
      q(`#oo-tab-${id}`).classList.toggle('primary', activeTab === id);
      q(`#oo-pane-${id}`).hidden = activeTab !== id;
    });
  }

  function formatPrompt(t) {
    const lines = t.prompt.split('\n');
    return lines.map((ln) => `<p class="ogobv-prompt">${esc(ln)}</p>`).join('');
  }

  function textBlockHtml(textId) {
    const txt = tekstPoId(textId);
    if (!txt) return '';
    const pars = txt.body.split('\n\n').map((p) => `<p>${esc(p)}</p>`).join('');
    return `<div class="ogobv-text-box"><h4>Текст к заданиям 18–20: «${esc(txt.title)}»</h4>${pars}</div>`;
  }

  function collectMistakes() {
    const list = [];
    variantTasks.forEach((t, idx) => {
      if (checked[idx] && scores[idx] < t.points) list.push(t.type);
    });
    return [...new Set(list)];
  }

  function renderVariant() {
    const box = q('#oo-tasks');
    let textShown = false;
    box.innerHTML = variantTasks.map((t, idx) => {
      const kindLabel = t.auto ? 'краткий ответ' : 'развёрнутый ответ';
      const svg = svgZadaniya(t);
      const optsHtml = t.options
        ? `<ol class="ogobv-opts">${t.options.map((o) => `<li>${esc(o)}</li>`).join('')}</ol>`
        : '';

      let preText = '';
      if (t.textId && !textShown) {
        textShown = true;
        preText = textBlockHtml(t.textId);
      }

      const inputHtml = t.auto
        ? `<div class="ogobv-row"><label class="ogobv-lbl" for="oo-in-${idx}">Ваш ответ</label><input id="oo-in-${idx}" class="ogobv-in" data-idx="${idx}" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" value="${esc(answers[idx])}" placeholder="${t.options ? 'Номер 1–4' : 'Ответ'}"><button type="button" class="btn primary ogobv-chk" data-idx="${idx}">Проверить</button></div>`
        : `<div class="ogobv-row ogobv-col"><label class="ogobv-lbl" for="oo-in-${idx}">Черновик ответа (сверьте себя с образцом)</label><textarea id="oo-in-${idx}" class="ogobv-area" data-idx="${idx}" rows="3" placeholder="Запишите ответ по пунктам">${esc(answers[idx])}</textarea><div class="ogobv-btns"><button type="button" class="btn primary ogobv-chk" data-idx="${idx}">Сверить с образцом</button></div></div>`;

      let resHtml = '';
      if (checked[idx]) {
        const steps = t.steps.map((s) => `<li>${esc(s)}</li>`).join('');
        if (t.auto) {
          const ok = scores[idx] === t.points;
          resHtml = `<div class="ogobv-res ${ok ? 'ogobv-ok' : 'ogobv-err'}">
            <p><b>${ok ? 'Верно!' : scores[idx] > 0 ? 'Частично верно.' : 'Пока неверно.'}</b> Баллы: ${scores[idx]} из ${t.points}. Правильный ответ: <b>${esc(t.displayAnswer).replace(/\n/g, '<br>')}</b></p>
            <ol class="ogobv-steps">${steps}</ol>
            <p class="hint">Основа: ${esc(t.fakt)}</p>
          </div>`;
        } else {
          const optsSel = [];
          for (let b = 0; b <= t.points; b++) {
            optsSel.push(`<option value="${b}"${scores[idx] === b ? ' selected' : ''}>${b} ${sklonenie(b, 'балл', 'балла', 'баллов')}</option>`);
          }
          const sampleHtml = t.displayAnswer.split('\n').map((ln) => `<p>${esc(ln)}</p>`).join('');
          resHtml = `<div class="ogobv-res ogobv-sample">
            <p><b>Образец ответа:</b></p>${sampleHtml}
            <ol class="ogobv-steps">${steps}</ol>
            <p class="hint">${esc(t.criteria)}</p>
            <label class="ogobv-lbl">Поставьте себе баллы:
              <select class="ogobv-self" data-idx="${idx}">${optsSel.join('')}</select>
            </label>
          </div>`;
        }
      }

      return `${preText}<article class="ogobv-card" id="oo-card-${idx}">
        <div class="ogobv-head"><h3>Задание ${esc(t.type)} <span class="ogobv-badge">${ballySlovo(t.points)}</span></h3><span class="ogobv-part">${kindLabel}</span></div>
        ${formatPrompt(t)}
        ${svg}
        ${optsHtml}
        <details class="ogobv-hint"><summary>Подсказка</summary><p>${esc(t.hint)}</p></details>
        ${inputHtml}
        ${resHtml}
      </article>`;
    }).join('');
    updateSummary();
  }

  function updateSummary() {
    const sum = itogVariantBally(variantTasks, scores);
    const doneCount = checked.filter(Boolean).length;
    const mist = collectMistakes();
    const out = q('#oo-summary');
    out.innerHTML = `<div class="sk-itogo"><span>Набрано баллов:</span> <b>${sum} из ${META.maxPoints}</b></div>
      <p>Проверено заданий: ${doneCount} из ${variantTasks.length}. Официальная шкала отметок для модели 2027 года (из 32 баллов) на ${META.checkedDate} ещё не утверждена. ${mist.length ? `Ошибки в номерах: <b>${mist.join(', ')}</b>.` : doneCount ? 'Пока без ошибок.' : 'Решайте по порядку и нажимайте «Проверить».'}</p>`;
  }

  function resetVariant(list) {
    variantTasks = list;
    answers = variantTasks.map(() => '');
    checked = variantTasks.map(() => false);
    scores = variantTasks.map(() => 0);
    timerSec = META.minutes * 60;
    const out = q('#oo-timer-val');
    if (out) out.textContent = fmtTime(timerSec);
    renderVariant();
    renderPlan();
  }

  function renderTrain() {
    const pool = zadaniyaPoTipu(trainType);
    const t = pool[trainIdx % pool.length];
    const box = q('#oo-train-box');
    const preText = t.textId ? textBlockHtml(t.textId) : '';
    const optsHtml = t.options
      ? `<ol class="ogobv-opts">${t.options.map((o) => `<li>${esc(o)}</li>`).join('')}</ol>`
      : '';
    box.innerHTML = `<p class="sk-schet">${trainTotal ? `Решено верно: ${trainOk} из ${trainTotal}` : 'Выберите номер и решите задание'}</p>
      ${preText}
      <article class="ogobv-card">
        <div class="ogobv-head"><h3>Задание ${esc(t.type)} · ${esc(t.title)}</h3><span class="ogobv-badge">${ballySlovo(t.points)}</span></div>
        ${formatPrompt(t)}
        ${svgZadaniya(t)}
        ${optsHtml}
        <details class="ogobv-hint"><summary>Подсказка</summary><p>${esc(t.hint)}</p></details>
        <div class="ogobv-row">
          <label class="ogobv-lbl" for="oo-train-in">Ваш ответ</label>
          <input id="oo-train-in" class="ogobv-in" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="${t.options ? 'Номер 1–4' : 'Ответ'}">
          <button type="button" class="btn primary" id="oo-train-chk">${t.auto ? 'Проверить' : 'Показать образец'}</button>
          <button type="button" class="btn" id="oo-train-next">Следующее</button>
        </div>
        <div id="oo-train-res" role="status"></div>
      </article>`;
    trainCounted = false;

    q('#oo-train-chk').onclick = () => {
      schitaem('ogeobs');
      const val = q('#oo-train-in').value;
      const resBox = q('#oo-train-res');
      const steps = t.steps.map((s) => `<li>${esc(s)}</li>`).join('');
      if (t.auto) {
        const r = proveritOtvet(t, val);
        if (!trainCounted) {
          trainCounted = true;
          trainTotal += 1;
          if (r.verno) trainOk += 1;
        }
        resBox.innerHTML = `<div class="ogobv-res ${r.verno ? 'ogobv-ok' : 'ogobv-err'}">
          <p><b>${r.verno ? 'Верно!' : 'Пока неверно.'}</b> Правильный ответ: <b>${esc(t.displayAnswer).replace(/\n/g, '<br>')}</b></p>
          <ol class="ogobv-steps">${steps}</ol>
          <p class="hint">Основа: ${esc(t.fakt)}</p>
        </div>`;
      } else {
        if (!trainCounted) {
          trainCounted = true;
          trainTotal += 1;
          trainOk += 1;
        }
        const sampleHtml = t.displayAnswer.split('\n').map((ln) => `<p>${esc(ln)}</p>`).join('');
        resBox.innerHTML = `<div class="ogobv-res ogobv-sample">
          <p><b>Образец ответа:</b></p>${sampleHtml}
          <ol class="ogobv-steps">${steps}</ol>
          <p class="hint">${esc(t.criteria)}</p>
        </div>`;
      }
      const sch = q('.sk-schet');
      if (sch) sch.textContent = `Решено верно: ${trainOk} из ${trainTotal}`;
    };

    q('#oo-train-next').onclick = () => {
      schitaem('ogeobs');
      trainIdx = (trainIdx + 1) % pool.length;
      renderTrain();
    };
  }

  function renderPlan() {
    const mist = collectMistakes();
    const chosen = Array.from(root.querySelectorAll('.ogobv-topic-chk:checked')).map((el) => el.value);
    const allWeak = [...new Set([...mist, ...chosen])];
    const targetMark = q('#oo-goal').value;
    const { potential, plan } = podgotovkaPoTemam(allWeak, targetMark);
    const out = q('#oo-plan-out');
    const weeks = WEEKLY_PLAN.map(([w, txt]) => `<li><b>${esc(w)}:</b> ${esc(txt)}</li>`).join('');
    out.innerHTML = `<p>Цель: отметка <b>«${esc(targetMark)}»</b>. Отмеченные номера могут принести до <b>${ballySlovo(potential)}</b> из ${META.maxPoints}.</p>
      <p><b>С чего начать:</b></p>
      <ol class="ogobv-steps">${plan.map((p) => `<li><b>№ ${esc(p.type)} (${ballySlovo(p.points)})</b> – ${esc(p.title)}. ${esc(p.note)}</li>`).join('')}</ol>
      <details class="ogobv-hint"><summary>Календарь подготовки на 8 недель</summary><ol class="ogobv-steps">${weeks}</ol></details>`;
  }

  root.innerHTML = `<div class="ogobv-tabs" role="tablist">
    <button type="button" class="btn primary" id="oo-tab-variant">Решить вариант</button>
    <button type="button" class="btn" id="oo-tab-train">Один номер</button>
    <button type="button" class="btn" id="oo-tab-plan">Мой план</button>
  </div>

  <section id="oo-pane-variant">
    <div class="ogobv-controls">
      <label class="ogobv-lbl">Вариант
        <select id="oo-variant">
          ${VARIANTS.map((_, i) => `<option value="${i}">Вариант ${i + 1}</option>`).join('')}
        </select>
      </label>
      <button type="button" class="btn" id="oo-new-var">Собрать новый</button>
      <label class="ogobv-gal"><input type="checkbox" id="oo-timer-on"><span>Таймер <b id="oo-timer-val">${fmtTime(timerSec)}</b></span></label>
    </div>
    <div id="oo-summary" class="sostav-otvet" role="status"></div>
    <div id="oo-tasks"></div>
    <div class="ogobv-btns">
      <button type="button" class="btn primary" id="oo-check-all">Проверить весь вариант</button>
      <button type="button" class="btn" id="oo-reset">Очистить ответы</button>
    </div>
  </section>

  <section id="oo-pane-train" hidden>
    <div class="ogobv-controls">
      <label class="ogobv-lbl">Номер задания
        <select id="oo-train-sel">
          ${TYPE_ORDER.map((tp) => `<option value="${tp}"${tp === '4' ? ' selected' : ''}>№ ${tp} – ${esc(taskTitle(tp))}</option>`).join('')}
        </select>
      </label>
    </div>
    <div id="oo-train-box"></div>
  </section>

  <section id="oo-pane-plan" hidden>
    <div class="ogobv-controls">
      <label class="ogobv-lbl">Какая отметка нужна
        <select id="oo-goal">
          <option value="3">«3» (сдать экзамен)</option>
          <option value="4" selected>«4» (хорошо)</option>
          <option value="5">«5» (отлично)</option>
        </select>
      </label>
    </div>
    <p class="hint">Отметьте номера, которые даются сложнее всего, или сначала решите вариант – ошибки добавятся сами.</p>
    <div class="ogobv-topics">
      ${TYPE_ORDER.map((tp) => `<label class="ogobv-gal"><input type="checkbox" class="ogobv-topic-chk" value="${tp}"><span>№ ${tp} – ${esc(taskTitle(tp))}</span></label>`).join('')}
    </div>
    <div id="oo-plan-out" class="sostav-otvet" role="status"></div>
  </section>`;

  // События вкладок
  q('#oo-tab-variant').onclick = () => { activeTab = 'variant'; renderTabs(); };
  q('#oo-tab-train').onclick = () => { activeTab = 'train'; renderTabs(); renderTrain(); };
  q('#oo-tab-plan').onclick = () => { activeTab = 'plan'; renderTabs(); renderPlan(); };

  // События варианта
  q('#oo-variant').onchange = (e) => { schitaem('ogeobs'); resetVariant(gotovyyVariant(e.target.value)); };
  q('#oo-new-var').onclick = () => { schitaem('ogeobs'); resetVariant(sobratVariant()); };
  q('#oo-reset').onclick = () => { resetVariant(variantTasks); };
  q('#oo-timer-on').onchange = (e) => {
    timerOn = e.target.checked;
    if (timerOn) startTimer();
    else clearInterval(timerId);
  };

  q('#oo-tasks').addEventListener('input', (e) => {
    const idx = e.target.dataset?.idx;
    if (idx === undefined) return;
    if (e.target.matches('.ogobv-in, .ogobv-area')) {
      schitaem('ogeobs');
      answers[Number(idx)] = e.target.value;
    }
  });

  q('#oo-tasks').addEventListener('change', (e) => {
    const idx = e.target.dataset?.idx;
    if (idx !== undefined && e.target.matches('.ogobv-self')) {
      scores[Number(idx)] = Number(e.target.value);
      updateSummary();
      renderPlan();
    }
  });

  q('#oo-tasks').addEventListener('click', (e) => {
    const btn = e.target.closest('.ogobv-chk');
    if (!btn) return;
    schitaem('ogeobs');
    const idx = Number(btn.dataset.idx);
    const t = variantTasks[idx];
    checked[idx] = true;
    if (t.auto) scores[idx] = proveritOtvet(t, answers[idx]).bally;
    renderVariant();
    renderPlan();
  });

  q('#oo-check-all').onclick = () => {
    schitaem('ogeobs');
    variantTasks.forEach((t, idx) => {
      checked[idx] = true;
      if (t.auto) scores[idx] = proveritOtvet(t, answers[idx]).bally;
    });
    renderVariant();
    renderPlan();
    q('#oo-summary').scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  // Тренажёр одного номера
  q('#oo-train-sel').onchange = (e) => {
    schitaem('ogeobs');
    trainType = e.target.value;
    trainIdx = 0;
    renderTrain();
  };

  // План подготовки
  q('#oo-goal').onchange = () => { schitaem('ogeobs'); renderPlan(); };
  q('#oo-pane-plan').addEventListener('change', (e) => {
    if (e.target.matches('.ogobv-topic-chk')) { schitaem('ogeobs'); renderPlan(); }
  });

  renderVariant();
  renderPlan();
  renderTabs();
  gotovo('ogeobs');
}
