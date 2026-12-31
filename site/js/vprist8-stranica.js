// Страница «ВПР по истории 8 класс 2027»: три помощника внутри #vprist8.
import {
  ballySlovo, esc, gotovyyVariant, META, monumentSvgs, ocenkaPoBallam,
  podgotovkaPoTemam, proveritKartu, proveritOtvet, sobratVariant,
  STRUCTURE, svgZadaniya, TYPE_ORDER, unprojectXY, VARIANTS, WEEKLY_PLAN,
  zadaniyaPoTipu,
} from './engine/vprist8.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('vprist8');
if (root) {
  let activeTab = 'variant';
  let currentVariantIdx = 0;
  let variantTasks = gotovyyVariant(0);
  let answers = variantTasks.map(() => '');
  let mapPoints = variantTasks.map(() => []);
  let checked = variantTasks.map(() => false);
  let scores = variantTasks.map(() => 0);

  let timerOn = false;
  let timerSec = META.minutes * 60;
  let timerId = null;

  let trainType = '1';
  let trainIdx = 0;
  let trainOk = 0;
  let trainTotal = 0;
  let trainCounted = false;
  let trainMapPts = [];

  let planTarget = 4;
  let planDone = new Set(['1', '2']);

  const q = (s) => root.querySelector(s);

  const fmtTime = (s) => {
    const m = Math.floor(Math.max(0, s) / 60);
    const sec = Math.max(0, s) % 60;
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  function updateTimerUi() {
    const el = q('#vi8-timer-val');
    if (el) el.textContent = fmtTime(timerSec);
  }

  function startTimer() {
    clearInterval(timerId);
    if (!timerOn) return;
    timerId = setInterval(() => {
      if (timerSec > 0) timerSec -= 1;
      updateTimerUi();
    }, 1000);
  }

  function promptHtml(text) {
    return esc(text).replace(/\n/g, '<br>');
  }

  function mediaHtml(task, pts = [], showAns = false, interactive = false, dataAttr = '') {
    if (task.svgKind === 'monuments4') {
      const list = monumentSvgs(task);
      return `<div class="vivos-mon-grid">${list.map((m) =>
        `<div class="vivos-mon-item">${m.svg}<div class="vivos-mon-num">${m.num}</div></div>`
      ).join('')}</div>`;
    }
    if (task.type === '4') {
      const svg = svgZadaniya(task, { userPoints: pts, showAnswers: showAns });
      const cls = interactive ? 'vivos-svg-box vivos-map-interactive' : 'vivos-svg-box';
      return `<div class="${cls}" ${dataAttr}>${svg}</div>`;
    }
    const svg = svgZadaniya(task);
    return svg ? `<div class="vivos-svg-box">${svg}</div>` : '';
  }

  function renderTabs() {
    q('#vi8-tab-variant').classList.toggle('primary', activeTab === 'variant');
    q('#vi8-tab-train').classList.toggle('primary', activeTab === 'train');
    q('#vi8-tab-plan').classList.toggle('primary', activeTab === 'plan');
    q('#vi8-pane-variant').hidden = activeTab !== 'variant';
    q('#vi8-pane-train').hidden = activeTab !== 'train';
    q('#vi8-pane-plan').hidden = activeTab !== 'plan';
  }

  function renderSummary() {
    const box = q('#vi8-summary');
    const doneCount = checked.filter(Boolean).length;
    const totalPts = scores.reduce((a, b) => a + b, 0);
    if (doneCount === 0) {
      box.innerHTML = `<p>Проверено заданий: <b>0 из ${variantTasks.length}</b>. В работе 10 заданий, максимум ${META.maxPoints}\u00a0баллов, время – ${META.minutes}\u00a0минут.</p>`;
      return;
    }
    if (doneCount < variantTasks.length) {
      box.innerHTML = `<p>Проверено заданий: <b>${doneCount} из ${variantTasks.length}</b>. Набрано пока: <b>${ballySlovo(totalPts)}</b>. Отметка появится после проверки всех 10 заданий.</p>`;
      return;
    }
    const mark = ocenkaPoBallam(totalPts);
    const bad = variantTasks.filter((t, i) => scores[i] < t.maxPoints).map((t) => `№\u00a0${t.type}`);
    box.innerHTML = `<p class="vivos-mark">Итог: ${totalPts} из ${META.maxPoints}\u00a0баллов · отметка «${mark}»</p>
      <p>${bad.length ? `Стоит повторить задания: ${bad.join(', ')}.` : 'Отличный результат: все задания выполнены на максимум.'}</p>`;
  }

  function renderVariant() {
    const box = q('#vi8-tasks');
    box.innerHTML = variantTasks.map((t, idx) => {
      const isOpen = t.type === '5' || t.type === '6' || t.type === '9' || t.type === '10';
      const isMap = t.type === '4';
      const levelLbl = t.level === 'П' ? 'повыш.' : 'базовый';
      const excerpt = t.excerpt ? `<div class="vivos-excerpt">${esc(t.excerpt)}</div>` : '';
      const media = mediaHtml(t, mapPoints[idx], checked[idx] && isMap, isMap && !checked[idx], `data-map-idx="${idx}"`);

      let controls = '';
      if (isMap) {
        controls = `<div class="vivos-map-actions">
          <span>Отмечено точек: <b>${mapPoints[idx].length} из 2</b></span>
          <button type="button" class="btn" data-reset-map="${idx}">Сбросить точки</button>
          <button type="button" class="btn primary" data-check="${idx}">Проверить карту</button>
        </div>`;
      } else if (isOpen) {
        const selfBtns = Array.from({ length: t.maxPoints + 1 }, (_, b) =>
          `<button type="button" class="btn${checked[idx] && scores[idx] === b ? ' primary' : ''}" data-self="${idx}" data-pts="${b}">${b}</button>`
        ).join(' ');
        controls = `<textarea class="vivos-textarea" data-ans="${idx}" placeholder="Запишите свой ответ для самопроверки">${esc(answers[idx])}</textarea>
          <div class="vivos-self-row">
            <button type="button" class="btn primary" data-check="${idx}">Показать образец и критерии</button>
            <span class="hint">Ваша самооценка (баллы):</span> ${selfBtns}
          </div>`;
      } else {
        controls = `<div class="vivos-input-row">
          <label>Ваш ответ <input type="text" data-ans="${idx}" value="${esc(answers[idx])}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" maxlength="30"></label>
          <button type="button" class="btn primary" data-check="${idx}">Проверить</button>
        </div>`;
      }

      let resHtml = '';
      if (checked[idx]) {
        const cls = scores[idx] === t.maxPoints ? 'vivos-res-ok' : scores[idx] > 0 ? 'vivos-res-part' : 'vivos-res-bad';
        const steps = t.steps.map((s) => `<li>${esc(s)}</li>`).join('');
        if (isOpen) {
          const crit = (t.criteria ?? []).map((c) => `<li>${esc(c)}</li>`).join('');
          resHtml = `<div class="vivos-res ${cls}">
            <p><b>Самооценка: ${scores[idx]} из ${t.maxPoints}.</b></p>
            <p><b>Образец ответа:</b> ${esc(t.sample)}</p>
            <p class="hint"><b>Критерии:</b></p>
            <ul class="vivos-steps">${crit}</ul>
            <p class="hint"><b>Факт:</b> ${esc(t.fakt)}</p>
          </div>`;
        } else {
          resHtml = `<div class="vivos-res ${cls}">
            <p><b>Результат: ${scores[idx]} из ${t.maxPoints}.</b> Правильный ответ: <b>${esc(t.displayAnswer)}</b>.</p>
            <ol class="vivos-steps">${steps}</ol>
            <p class="hint"><b>Факт:</b> ${esc(t.fakt)}</p>
          </div>`;
        }
      }

      return `<div class="vivos-card" id="vi8-task-${idx}">
        <div class="vivos-card-head">
          <span class="vivos-num">Задание ${t.type}. ${esc(t.title)}</span>
          <span class="vivos-meta">${levelLbl} · ${ballySlovo(t.maxPoints)}</span>
        </div>
        ${excerpt}
        <p class="vivos-prompt">${promptHtml(t.prompt)}</p>
        ${media}
        <details class="vivos-hint"><summary>Подсказка</summary><p>${esc(t.hint)}</p></details>
        ${controls}
        ${resHtml}
      </div>`;
    }).join('');
    renderSummary();
  }

  function renderTrain() {
    const pool = zadaniyaPoTipu(trainType);
    const t = pool[trainIdx % pool.length];
    const isOpen = t.type === '5' || t.type === '6' || t.type === '9' || t.type === '10';
    const isMap = t.type === '4';
    const box = q('#vi8-train-card');
    const excerpt = t.excerpt ? `<div class="vivos-excerpt">${esc(t.excerpt)}</div>` : '';
    const media = mediaHtml(t, trainMapPts, false, isMap, 'data-train-map="1"');
    const stat = trainTotal ? `Решено: ${trainOk} из ${trainTotal}` : 'Выберите номер и начните тренировку';

    let ctrl = '';
    if (isMap) {
      ctrl = `<div class="vivos-map-actions">
        <span>Точек на карте: <b>${trainMapPts.length} из 2</b></span>
        <button type="button" class="btn" id="vi8-tr-reset-map">Сбросить</button>
        <button type="button" class="btn primary" id="vi8-tr-check">Проверить</button>
        <button type="button" class="btn" id="vi8-tr-next">Следующее</button>
      </div>`;
    } else if (isOpen) {
      ctrl = `<textarea class="vivos-textarea" id="vi8-tr-ans" placeholder="Запишите свой ответ"></textarea>
        <div class="vivos-self-row">
          <button type="button" class="btn primary" id="vi8-tr-check">Показать образец</button>
          <button type="button" class="btn" id="vi8-tr-next">Следующее</button>
        </div>`;
    } else {
      ctrl = `<div class="vivos-input-row">
        <label>Ваш ответ <input type="text" id="vi8-tr-ans" autocomplete="off" spellcheck="false" maxlength="30"></label>
        <button type="button" class="btn primary" id="vi8-tr-check">Проверить</button>
        <button type="button" class="btn" id="vi8-tr-next">Следующее</button>
      </div>`;
    }

    q('#vi8-train-stat').textContent = stat;
    box.innerHTML = `<div class="vivos-card">
      <div class="vivos-card-head">
        <span class="vivos-num">Задание ${t.type} (${(trainIdx % pool.length) + 1} из ${pool.length})</span>
        <span class="vivos-meta">${t.level === 'П' ? 'повыш.' : 'базовый'} · ${ballySlovo(t.maxPoints)}</span>
      </div>
      ${excerpt}
      <p class="vivos-prompt">${promptHtml(t.prompt)}</p>
      ${media}
      <details class="vivos-hint"><summary>Подсказка</summary><p>${esc(t.hint)}</p></details>
      ${ctrl}
      <div id="vi8-tr-res"></div>
    </div>`;

    const trMap = box.querySelector('[data-train-map]');
    if (trMap) {
      trMap.addEventListener('click', (e) => {
        const svgEl = trMap.querySelector('svg');
        if (!svgEl || trainMapPts.length >= 2) return;
        const rect = svgEl.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 420;
        const y = ((e.clientY - rect.top) / rect.height) * 268;
        const [lon, lat] = unprojectXY(x, y);
        trainMapPts.push({ lon, lat, num: trainMapPts.length + 1 });
        schitaem('vprist8');
        renderTrain();
      });
    }
    const rm = q('#vi8-tr-reset-map');
    if (rm) rm.addEventListener('click', () => { trainMapPts = []; renderTrain(); });
    const chk = q('#vi8-tr-check');
    if (chk) {
      chk.addEventListener('click', () => {
        schitaem('vprist8');
        const out = q('#vi8-tr-res');
        if (isMap) {
          const r = proveritKartu(t, trainMapPts);
          if (!trainCounted) { trainCounted = true; trainTotal += 1; if (r.score === 2) trainOk += 1; }
          const cls = r.score === 2 ? 'vivos-res-ok' : r.score === 1 ? 'vivos-res-part' : 'vivos-res-bad';
          out.innerHTML = `<div class="vivos-res ${cls}"><p><b>${esc(r.feedback)}</b></p>${mediaHtml(t, trainMapPts, true, false)}<p class="hint"><b>Ответ:</b> ${esc(t.displayAnswer)}</p></div>`;
        } else if (isOpen) {
          const crit = (t.criteria ?? []).map((c) => `<li>${esc(c)}</li>`).join('');
          out.innerHTML = `<div class="vivos-res vivos-res-part"><p><b>Образец:</b> ${esc(t.sample)}</p><ul class="vivos-steps">${crit}</ul></div>`;
        } else {
          const val = q('#vi8-tr-ans')?.value ?? '';
          const r = proveritOtvet(t, val);
          if (!trainCounted) { trainCounted = true; trainTotal += 1; if (r.score === t.maxPoints) trainOk += 1; }
          const cls = r.score === t.maxPoints ? 'vivos-res-ok' : r.score > 0 ? 'vivos-res-part' : 'vivos-res-bad';
          out.innerHTML = `<div class="vivos-res ${cls}"><p><b>${esc(r.feedback)}</b> Ответ: <b>${esc(t.displayAnswer)}</b>.</p><ol class="vivos-steps">${t.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol></div>`;
        }
        q('#vi8-train-stat').textContent = `Решено: ${trainOk} из ${trainTotal}`;
      });
    }
    const nxt = q('#vi8-tr-next');
    if (nxt) nxt.addEventListener('click', () => { trainIdx += 1; trainCounted = false; trainMapPts = []; renderTrain(); });
  }

  function renderPlan() {
    const info = podgotovkaPoTemam([...planDone], planTarget);
    const checks = STRUCTURE.map(([tp, title, pts]) => {
      const ch = planDone.has(tp) ? ' checked' : '';
      return `<label class="vivos-check"><input type="checkbox" data-plan-tp="${tp}"${ch}> №\u00a0${tp} · ${esc(title)} (${pts}\u00a0б.)</label>`;
    }).join('');
    const pickHtml = info.pick.length
      ? `<ol class="vivos-steps">${info.pick.map((r) => `<li><b>№\u00a0${r.type}</b> – ${esc(r.title)} (${ballySlovo(r.pts)})</li>`).join('')}</ol>`
      : '<p>Вы уже набрали достаточно баллов для выбранной отметки.</p>';
    const weeks = WEEKLY_PLAN.map(([w, txt]) => `<tr><td>${esc(w)}</td><td>${esc(txt)}</td></tr>`).join('');
    q('#vi8-plan-out').innerHTML = `
      <div class="vivos-bar">
        <label>Желаемая отметка <select id="vi8-plan-target">
          <option value="3"${planTarget === 3 ? ' selected' : ''}>«3» (от 5 б.)</option>
          <option value="4"${planTarget === 4 ? ' selected' : ''}>«4» (от 10 б.)</option>
          <option value="5"${planTarget === 5 ? ' selected' : ''}>«5» (от 15 б.)</option>
        </select></label>
      </div>
      <p>Отметьте номера, которые уже уверенно решаете:</p>
      <div class="vivos-plan-grid">${checks}</div>
      <div class="vivos-summary">
        <p>Сейчас набираете примерно <b>${info.already} из ${META.maxPoints}\u00a0баллов</b>. Для отметки «${info.targetMark}» нужно от <b>${info.need}\u00a0баллов</b> (не хватает: <b>${info.missing}\u00a0б.</b>).</p>
        <p><b>Какие номера учить первыми:</b></p>
        ${pickHtml}
      </div>
      <div class="vivos-tabl-wrap"><table class="vivos-tabl"><thead><tr><th>Неделя</th><th>Что разобрать</th></tr></thead><tbody>${weeks}</tbody></table></div>
    `;
    const sel = q('#vi8-plan-target');
    if (sel) sel.addEventListener('change', () => { planTarget = Number(sel.value); renderPlan(); });
    q('#vi8-plan-out').querySelectorAll('[data-plan-tp]').forEach((el) => {
      el.addEventListener('change', () => {
        const tp = el.dataset.planTp;
        if (el.checked) planDone.add(tp); else planDone.delete(tp);
        schitaem('vprist8');
        renderPlan();
      });
    });
  }

  function resetVariant(tasks) {
    variantTasks = tasks;
    answers = variantTasks.map(() => '');
    mapPoints = variantTasks.map(() => []);
    checked = variantTasks.map(() => false);
    scores = variantTasks.map(() => 0);
    timerSec = META.minutes * 60;
    updateTimerUi();
    renderVariant();
  }

  // Первоначальная разметка каркаса
  const varOptions = VARIANTS.map((_, i) => `<option value="${i}">Вариант ${i + 1}</option>`).join('');
  const typeOptions = TYPE_ORDER.map((tp) => {
    const row = STRUCTURE.find((r) => r[0] === tp);
    return `<option value="${tp}">№\u00a0${tp} – ${esc(row ? row[1] : '')}</option>`;
  }).join('');

  root.innerHTML = `
    <div class="vivos-tabs">
      <button type="button" class="btn primary" id="vi8-tab-variant">Решить вариант</button>
      <button type="button" class="btn" id="vi8-tab-train">Тренировать номер</button>
      <button type="button" class="btn" id="vi8-tab-plan">Мой план</button>
    </div>
    <div id="vi8-pane-variant">
      <div class="vivos-bar">
        <label>Вариант <select id="vi8-variant-select">${varOptions}</select></label>
        <button type="button" class="btn" id="vi8-new-variant">Собрать новый</button>
        <label class="vivos-check"><input type="checkbox" id="vi8-timer-toggle"> Таймер 45\u00a0мин</label>
        <span class="vivos-timer" id="vi8-timer-val">${fmtTime(timerSec)}</span>
      </div>
      <div id="vi8-summary" class="vivos-summary"></div>
      <div id="vi8-tasks"></div>
    </div>
    <div id="vi8-pane-train" hidden>
      <div class="vivos-bar">
        <label>Номер задания <select id="vi8-train-select">${typeOptions}</select></label>
        <span id="vi8-train-stat" class="hint"></span>
      </div>
      <div id="vi8-train-card"></div>
    </div>
    <div id="vi8-pane-plan" hidden>
      <div id="vi8-plan-out"></div>
    </div>
  `;

  q('#vi8-tab-variant').addEventListener('click', () => { activeTab = 'variant'; renderTabs(); });
  q('#vi8-tab-train').addEventListener('click', () => { activeTab = 'train'; renderTabs(); renderTrain(); });
  q('#vi8-tab-plan').addEventListener('click', () => { activeTab = 'plan'; renderTabs(); renderPlan(); });

  q('#vi8-variant-select').addEventListener('change', (e) => {
    currentVariantIdx = Number(e.target.value);
    schitaem('vprist8');
    resetVariant(gotovyyVariant(currentVariantIdx));
  });
  q('#vi8-new-variant').addEventListener('click', () => {
    schitaem('vprist8');
    resetVariant(sobratVariant());
  });
  q('#vi8-timer-toggle').addEventListener('change', (e) => {
    timerOn = e.target.checked;
    if (timerOn) startTimer(); else clearInterval(timerId);
  });
  q('#vi8-train-select').addEventListener('change', (e) => {
    trainType = e.target.value;
    trainIdx = 0;
    trainCounted = false;
    trainMapPts = [];
    renderTrain();
  });

  // Делегирование событий для карточек варианта
  q('#vi8-tasks').addEventListener('input', (e) => {
    const el = e.target.closest('[data-ans]');
    if (!el) return;
    answers[Number(el.dataset.ans)] = el.value;
  });

  q('#vi8-tasks').addEventListener('click', (e) => {
    const mapBox = e.target.closest('[data-map-idx]');
    if (mapBox) {
      const idx = Number(mapBox.dataset.mapIdx);
      if (checked[idx] || mapPoints[idx].length >= 2) return;
      const svgEl = mapBox.querySelector('svg');
      if (!svgEl) return;
      const rect = svgEl.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 420;
      const y = ((e.clientY - rect.top) / rect.height) * 268;
      const [lon, lat] = unprojectXY(x, y);
      mapPoints[idx].push({ lon, lat, num: mapPoints[idx].length + 1 });
      schitaem('vprist8');
      renderVariant();
      return;
    }
    const rm = e.target.closest('[data-reset-map]');
    if (rm) {
      const idx = Number(rm.dataset.resetMap);
      mapPoints[idx] = [];
      checked[idx] = false;
      scores[idx] = 0;
      renderVariant();
      return;
    }
    const selfBtn = e.target.closest('[data-self]');
    if (selfBtn) {
      const idx = Number(selfBtn.dataset.self);
      scores[idx] = Number(selfBtn.dataset.pts);
      checked[idx] = true;
      schitaem('vprist8');
      renderVariant();
      return;
    }
    const chk = e.target.closest('[data-check]');
    if (chk) {
      const idx = Number(chk.dataset.check);
      const t = variantTasks[idx];
      schitaem('vprist8');
      if (t.type === '4') {
        const r = proveritKartu(t, mapPoints[idx]);
        scores[idx] = r.score;
        checked[idx] = true;
      } else if (t.type === '5' || t.type === '6' || t.type === '9' || t.type === '10') {
        checked[idx] = true;
      } else {
        const r = proveritOtvet(t, answers[idx]);
        scores[idx] = r.score;
        checked[idx] = true;
      }
      renderVariant();
    }
  });

  renderTabs();
  renderVariant();
  gotovo('vprist8');
}
