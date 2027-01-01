// Страница «ОГЭ по географии 2027»: помощники внутри #ogegeo.
import { META, STRUCTURE, TIME_ZONES, TYPE_ORDER, VARIANTS } from './engine/ogegeo-dannye.js';
import {
  ballySlovo, calcScaleDistance, calcZoneTime, esc, gotovyyVariant,
  itogVariantBally, ocenkaPoBallam, podgotovkaPoTemam, proveritOtvet,
  sklonenie, sobratVariant, svgZadaniya, uslovieVVariante, zadaniyaPoTipu,
} from './engine/ogegeo.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('ogegeo');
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

  const tabOptions = ['variant', 'train', 'plan', 'tools'];

  root.innerHTML = `
    <div class="oggev-tabs" role="tablist" aria-label="Режимы тренажёра">
      <button type="button" class="btn primary" id="og-tab-variant">Вариант онлайн</button>
      <button type="button" class="btn" id="og-tab-train">Один номер</button>
      <button type="button" class="btn" id="og-tab-plan">Мой план</button>
      <button type="button" class="btn" id="og-tab-tools">Масштаб и время</button>
    </div>

    <section id="og-pane-variant">
      <div class="oggev-bar">
        <label for="og-var-sel">Вариант:</label>
        <select id="og-var-sel">${VARIANTS.map((_, i) => `<option value="${i}">Вариант ${i + 1}</option>`).join('')}</select>
        <button type="button" class="btn" id="og-new-var">Собрать новый</button>
        <button type="button" class="btn" id="og-timer-btn">Включить таймер</button>
        <span class="oggev-timer" id="og-timer-val">${fmtTime(timerSec)}</span>
      </div>
      <div id="og-summary" role="status"></div>
      <div id="og-tasks"></div>
    </section>

    <section id="og-pane-train" hidden>
      <div class="oggev-bar">
        <label for="og-train-sel">Номер задания:</label>
        <select id="og-train-sel">${STRUCTURE.map(([tp, title]) => `<option value="${tp}">№ ${tp} – ${esc(title)}</option>`).join('')}</select>
      </div>
      <div id="og-train-box"></div>
    </section>

    <section id="og-pane-plan" hidden>
      <div class="oggev-calc-grid">
        <label>Цель (отметка)
          <select id="og-goal">
            <option value="3">«3» (от 12 баллов)</option>
            <option value="4" selected>«4» (от 19 баллов)</option>
            <option value="5">«5» (от 26 баллов)</option>
          </select>
        </label>
        <label>Дата экзамена
          <input id="og-date" type="date" value="2027-06-08">
        </label>
      </div>
      <details>
        <summary>Отметить трудные номера</summary>
        <div class="oggev-topics">
          ${STRUCTURE.map(([tp, title]) => `<label class="oggev-topic"><input type="checkbox" class="oggev-topic-chk" value="${tp}"> № ${tp}: ${esc(title)}</label>`).join('')}
        </div>
      </details>
      <div id="og-plan-out" class="sostav-otvet" role="status"></div>
    </section>

    <section id="og-pane-tools" hidden>
      <div class="oggev-card">
        <h3>Расчёт расстояния по масштабу</h3>
        <div class="oggev-calc-grid">
          <label>В 1 см метров <input id="og-sc-m" type="text" value="100" inputmode="decimal"></label>
          <label>Отрезок на плане, см <input id="og-sc-cm" type="text" value="3,5" inputmode="decimal"></label>
        </div>
        <div id="og-sc-out" role="status"></div>
      </div>
      <div class="oggev-card">
        <h3>Время в часовых зонах России</h3>
        <div class="oggev-calc-grid">
          <label>Час в Москве (0–23) <input id="og-tz-h" type="text" value="12" inputmode="numeric"></label>
          <label>Часовая зона
            <select id="og-tz-off">${TIME_ZONES.map(([name, , cities], idx) => `<option value="${idx - 1}"${idx === 1 ? ' selected' : ''}>${esc(name)} (${esc(cities)})</option>`).join('')}</select>
          </label>
        </div>
        <div id="og-tz-out" role="status"></div>
      </div>
    </section>
  `;

  function startTimer() {
    clearInterval(timerId);
    if (!timerOn) return;
    timerId = setInterval(() => {
      if (timerSec > 0) timerSec -= 1;
      else clearInterval(timerId);
      q('#og-timer-val').textContent = timerSec ? fmtTime(timerSec) : 'время вышло';
    }, 1000);
  }

  function renderTabs() {
    tabOptions.forEach((id) => {
      q(`#og-tab-${id}`).classList.toggle('primary', activeTab === id);
      q(`#og-pane-${id}`).hidden = activeTab !== id;
    });
  }

  function collectMistakes() {
    const list = [];
    variantTasks.forEach((t, idx) => {
      if (checked[idx] && scores[idx] < t.points) list.push(t.type);
    });
    return [...new Set(list)];
  }

  function updateSummary() {
    const sum = itogVariantBally(variantTasks, scores);
    const doneCount = checked.filter(Boolean).length;
    const mark = checked.every(Boolean) ? `«${ocenkaPoBallam(sum)}»` : 'после всех заданий';
    const mist = collectMistakes();
    q('#og-summary').innerHTML = `<div class="sk-itogo"><span>Набрано баллов:</span> <b>${sum} из ${META.maxPoints}</b> <span>Отметка: <b>${mark}</b></span></div>
      <p>Проверено заданий: ${doneCount} из ${variantTasks.length}. ${mist.length ? `Ошибки в номерах: <b>${mist.join(', ')}</b>.` : doneCount ? 'Пока без ошибок.' : 'Решайте по порядку и нажимайте «Проверить».'}</p>`;
  }

  function renderVariant() {
    const box = q('#og-tasks');
    box.innerHTML = variantTasks.map((t, idx) => {
      const typeLabel = t.auto ? 'краткий ответ' : 'развёрнутый ответ';
      const svg = svgZadaniya(t);
      const optsHtml = t.options ? `<ol class="oggev-opts">${t.options.map((o) => `<li>${esc(o)}</li>`).join('')}</ol>` : '';
      const inputHtml = t.auto
        ? `<div class="oggev-row"><label class="oggev-lbl" for="og-in-${idx}">Ваш ответ</label><input id="og-in-${idx}" class="oggev-in" data-idx="${idx}" type="text" autocomplete="off" spellcheck="false" value="${esc(answers[idx])}" placeholder="${t.options ? 'Номер 1–4' : 'Ответ'}"><button type="button" class="btn primary oggev-chk" data-idx="${idx}">Проверить</button></div>`
        : `<div class="oggev-row oggev-col"><label class="oggev-lbl" for="og-in-${idx}">Черновик ответа (сверьте себя с образцом)</label><textarea id="og-in-${idx}" class="oggev-area" data-idx="${idx}" rows="3" placeholder="Запишите ответ и доводы">${esc(answers[idx])}</textarea><div class="oggev-row"><button type="button" class="btn primary oggev-chk" data-idx="${idx}">Сверить с образцом</button></div></div>`;

      let resHtml = '';
      if (checked[idx]) {
        const steps = t.steps.map((s) => `<li>${esc(s)}</li>`).join('');
        if (t.auto) {
          const ok = scores[idx] === t.points;
          resHtml = `<div class="oggev-res ${ok ? 'oggev-ok' : 'oggev-err'}">
            <p><b>${ok ? 'Верно!' : 'Пока неверно.'}</b> Баллы: ${scores[idx]} из ${t.points}. Правильный ответ: <b>${esc(t.displayAnswer)}</b></p>
            <ol class="oggev-steps">${steps}</ol>
            <p class="hint">Основание: ${esc(t.fakt)}</p>
          </div>`;
        } else {
          const optsSel = [];
          for (let b = 0; b <= t.points; b++) {
            optsSel.push(`<option value="${b}"${scores[idx] === b ? ' selected' : ''}>${b} ${sklonenie(b, 'балл', 'балла', 'баллов')}</option>`);
          }
          resHtml = `<div class="oggev-res oggev-sample">
            <p><b>Образец ответа:</b> ${esc(t.displayAnswer)}</p>
            <ol class="oggev-steps">${steps}</ol>
            <p class="hint">${esc(t.criteria)}</p>
            <label class="oggev-lbl">Поставьте себе баллы: <select class="oggev-self" data-idx="${idx}">${optsSel.join('')}</select></label>
          </div>`;
        }
      }

      return `<article class="oggev-card" id="og-card-${idx}">
        <div class="oggev-head"><h3>Задание ${esc(t.type)} <span class="oggev-badge">${ballySlovo(t.points)}</span></h3><span class="oggev-part">${typeLabel}</span></div>
        <p class="oggev-prompt">${esc(uslovieVVariante(t)).replace(/\n/g, '<br>')}</p>
        ${svg}
        ${optsHtml}
        <details class="oggev-hint"><summary>Подсказка</summary><p>${esc(t.hint)}</p></details>
        ${inputHtml}
        ${resHtml}
      </article>`;
    }).join('');
    updateSummary();
  }

  function renderTrain() {
    const pool = zadaniyaPoTipu(trainType);
    const t = pool[trainIdx % pool.length];
    const optsHtml = t.options ? `<ol class="oggev-opts">${t.options.map((o) => `<li>${esc(o)}</li>`).join('')}</ol>` : '';
    q('#og-train-box').innerHTML = `<p class="sk-schet">${trainTotal ? `Решено верно: ${trainOk} из ${trainTotal}` : 'Выберите номер и решите задачу'}</p>
      <article class="oggev-card">
        <div class="oggev-head"><h3>Задание ${esc(t.type)} – ${esc(t.title)}</h3><span class="oggev-badge">${ballySlovo(t.points)}</span></div>
        <p class="oggev-prompt">${esc(t.prompt).replace(/\n/g, '<br>')}</p>
        ${svgZadaniya(t)}
        ${optsHtml}
        <details class="oggev-hint"><summary>Подсказка</summary><p>${esc(t.hint)}</p></details>
        <div class="oggev-row">
          <label class="oggev-lbl" for="og-train-in">Ваш ответ</label>
          <input id="og-train-in" class="oggev-in" type="text" autocomplete="off" spellcheck="false" placeholder="${t.options ? 'Номер 1–4' : 'Ответ'}">
          <button type="button" class="btn primary" id="og-train-chk">${t.auto ? 'Проверить' : 'Показать образец'}</button>
          <button type="button" class="btn" id="og-train-next">Следующая</button>
        </div>
        <div id="og-train-res" role="status"></div>
      </article>`;
    trainCounted = false;

    q('#og-train-chk').onclick = () => {
      schitaem('ogegeo');
      const val = q('#og-train-in').value;
      const steps = t.steps.map((s) => `<li>${esc(s)}</li>`).join('');
      if (t.auto) {
        const r = proveritOtvet(t, val);
        if (!trainCounted) {
          trainCounted = true;
          trainTotal += 1;
          if (r.verno) trainOk += 1;
        }
        q('#og-train-res').innerHTML = `<div class="oggev-res ${r.verno ? 'oggev-ok' : 'oggev-err'}">
          <p><b>${r.verno ? 'Верно!' : 'Пока нет.'}</b> Правильный ответ: <b>${esc(t.displayAnswer)}</b></p>
          <ol class="oggev-steps">${steps}</ol>
        </div>`;
      } else {
        if (!trainCounted) {
          trainCounted = true;
          trainTotal += 1;
          trainOk += 1;
        }
        q('#og-train-res').innerHTML = `<div class="oggev-res oggev-sample">
          <p><b>Образец ответа:</b> ${esc(t.displayAnswer)}</p>
          <ol class="oggev-steps">${steps}</ol>
          <p class="hint">${esc(t.criteria)}</p>
        </div>`;
      }
      q('#og-train-box .sk-schet').textContent = `Решено верно: ${trainOk} из ${trainTotal}`;
    };

    q('#og-train-next').onclick = () => {
      schitaem('ogegeo');
      trainIdx = (trainIdx + 1) % pool.length;
      renderTrain();
    };
  }

  function renderPlan() {
    const mist = collectMistakes();
    const chosen = Array.from(root.querySelectorAll('.oggev-topic-chk:checked')).map((el) => el.value);
    const goalMark = Number(q('#og-goal').value) || 4;
    const goalMin = META.scale.find((s) => s.mark === goalMark)?.min ?? 19;
    const r = podgotovkaPoTemam([...mist, ...chosen], q('#og-date').value);
    q('#og-plan-out').innerHTML = `<p>Цель: отметка <b>«${goalMark}»</b> (от ${goalMin} баллов). До выбранной даты осталось <b>${r.daysLeft} ${sklonenie(r.daysLeft, 'день', 'дня', 'дней')}</b>. Выбранные темы дадут до <b>${r.gainPoints} ${sklonenie(r.gainPoints, 'балла', 'баллов', 'баллов')}</b>.</p>
      <ol class="oggev-steps">${r.plan.map((p) => `<li><b>День ${p.day}:</b> № ${esc(p.type)} – ${esc(p.title)} (${ballySlovo(p.points)}). ${esc(p.note)}</li>`).join('')}</ol>`;
  }

  function renderTools() {
    const sc = calcScaleDistance(q('#og-sc-m').value, q('#og-sc-cm').value);
    q('#og-sc-out').innerHTML = sc.error
      ? `<p class="oggev-err-txt">${esc(sc.error)}</p>`
      : `<p>Расстояние на местности: <b>${String(sc.meters).replace('.', ',')} м</b> (${String(sc.km).replace('.', ',')} км).</p>`;
    const tz = calcZoneTime(q('#og-tz-h').value, q('#og-tz-off').value);
    q('#og-tz-out').innerHTML = tz.error
      ? `<p class="oggev-err-txt">${esc(tz.error)}</p>`
      : `<p>Местное время: <b>${String(tz.localHour).padStart(2, '0')}:00</b> (${esc(tz.dayShift)}).</p>`;
  }

  function resetVariant(list) {
    variantTasks = list;
    answers = variantTasks.map(() => '');
    checked = variantTasks.map(() => false);
    scores = variantTasks.map(() => 0);
    timerSec = META.minutes * 60;
    q('#og-timer-val').textContent = fmtTime(timerSec);
    renderVariant();
    renderPlan();
  }

  tabOptions.forEach((id) => {
    q(`#og-tab-${id}`).addEventListener('click', () => {
      activeTab = id;
      renderTabs();
    });
  });

  q('#og-var-sel').addEventListener('change', (e) => {
    schitaem('ogegeo');
    resetVariant(gotovyyVariant(Number(e.target.value) || 0));
  });

  q('#og-new-var').addEventListener('click', () => {
    schitaem('ogegeo');
    const seed = Math.floor(Math.random() * 1000000) + 1;
    resetVariant(sobratVariant(seed));
  });

  q('#og-timer-btn').addEventListener('click', () => {
    timerOn = !timerOn;
    q('#og-timer-btn').textContent = timerOn ? 'Выключить таймер' : 'Включить таймер';
    startTimer();
  });

  q('#og-tasks').addEventListener('click', (e) => {
    const btn = e.target.closest('.oggev-chk');
    if (!btn) return;
    schitaem('ogegeo');
    const idx = Number(btn.dataset.idx);
    const inp = q(`#og-in-${idx}`);
    if (inp) answers[idx] = inp.value;
    checked[idx] = true;
    const t = variantTasks[idx];
    if (t.auto) {
      scores[idx] = proveritOtvet(t, answers[idx]).verno ? t.points : 0;
    }
    renderVariant();
    renderPlan();
  });

  q('#og-tasks').addEventListener('input', (e) => {
    const inp = e.target.closest('[data-idx]');
    if (!inp || inp.classList.contains('oggev-self')) return;
    answers[Number(inp.dataset.idx)] = inp.value;
  });

  q('#og-tasks').addEventListener('change', (e) => {
    const sel = e.target.closest('.oggev-self');
    if (!sel) return;
    const idx = Number(sel.dataset.idx);
    scores[idx] = Number(sel.value) || 0;
    updateSummary();
    renderPlan();
  });

  q('#og-train-sel').addEventListener('change', (e) => {
    trainType = e.target.value;
    trainIdx = 0;
    renderTrain();
  });

  q('#og-goal').addEventListener('change', renderPlan);
  q('#og-date').addEventListener('change', renderPlan);
  root.addEventListener('change', (e) => {
    if (e.target.classList.contains('oggev-topic-chk')) renderPlan();
  });

  ['#og-sc-m', '#og-sc-cm', '#og-tz-h', '#og-tz-off'].forEach((sel) => {
    q(sel).addEventListener('input', renderTools);
    q(sel).addEventListener('change', renderTools);
  });

  renderTabs();
  renderVariant();
  renderTrain();
  renderPlan();
  renderTools();
  gotovo('ogegeo');
}
