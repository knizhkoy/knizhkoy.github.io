// Страница «ОГЭ по информатике 2027»: три помощника внутри #ogeinf.
import { META, STRUCTURE, TYPE_ORDER, VARIANTS } from './engine/ogeinf-slova.js';
import {
  ballySlovo, csvTablicy, esc, gotovyyVariant, ocenkaPoBallam,
  podgotovkaPoTemam, proveritOtvet, sklonenie, sobratVariant,
  svgZadaniya, zadaniyaPoTipu,
} from './engine/ogeinf.js';
import { listyPdf } from './engine/list-pdf.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('ogeinf');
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
  const taskTitle = (tp) => STRUCTURE.find((r) => r[0] === tp)?.[1] ?? `Задание ${tp}`;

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
      const out = q('#oi-timer-val');
      if (out) out.textContent = timerSec ? fmtTime(timerSec) : 'время вышло';
    }, 1000);
  }

  function downloadCsv() {
    schitaem('ogeinf');
    const blob = new Blob([csvTablicy()], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'oge-informatika-14.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function renderTabs() {
    q('#oi-tab-variant').classList.toggle('primary', activeTab === 'variant');
    q('#oi-tab-train').classList.toggle('primary', activeTab === 'train');
    q('#oi-tab-plan').classList.toggle('primary', activeTab === 'plan');
    q('#oi-pane-variant').hidden = activeTab !== 'variant';
    q('#oi-pane-train').hidden = activeTab !== 'train';
    q('#oi-pane-plan').hidden = activeTab !== 'plan';
  }

  function collectMistakes() {
    const list = [];
    variantTasks.forEach((t, idx) => {
      if (checked[idx] && scores[idx] < t.points) list.push(t.type);
    });
    return [...new Set(list)];
  }

  function renderVariant() {
    const box = q('#oi-tasks');
    box.innerHTML = variantTasks.map((t, idx) => {
      const partLabel = Number(t.type) <= 10 ? 'Часть 1 · краткий ответ' : 'Часть 2 · на компьютере';
      const svg = svgZadaniya(t);
      const csvBtn = t.csvDemo
        ? `<p><button type="button" class="btn ogenf-csv-btn">Скачать учебный файл CSV</button></p>`
        : '';
      const inputHtml = t.auto
        ? `<div class="ogenf-row"><label class="ogenf-lbl" for="oi-in-${idx}">Ваш ответ</label><input id="oi-in-${idx}" class="ogenf-in" data-idx="${idx}" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" value="${esc(answers[idx])}" placeholder="Введите ответ"><button type="button" class="btn primary ogenf-chk" data-idx="${idx}">Проверить</button></div>`
        : `<div class="ogenf-row ogenf-col"><label class="ogenf-lbl" for="oi-in-${idx}">Черновик ответа (оцените себя по критериям ниже)</label><textarea id="oi-in-${idx}" class="ogenf-area" data-idx="${idx}" rows="2" placeholder="Запишите ответ или заметки о выполнении на компьютере">${esc(answers[idx])}</textarea><div class="ogenf-btns"><button type="button" class="btn primary ogenf-chk" data-idx="${idx}">Сверить с образцом</button></div></div>`;

      let resHtml = '';
      if (checked[idx]) {
        const steps = t.steps.map((s) => `<li>${esc(s)}</li>`).join('');
        if (t.auto) {
          const ok = scores[idx] === t.points;
          resHtml = `<div class="ogenf-res ${ok ? 'ogenf-ok' : 'ogenf-err'}">
            <p><b>${ok ? 'Верно!' : 'Пока неверно.'}</b> Баллы: ${scores[idx]} из ${t.points}. Правильный ответ: <b>${esc(t.displayAnswer)}</b></p>
            <ol class="ogenf-steps">${steps}</ol>
            <p class="hint">Правило: ${esc(t.hint)}</p>
          </div>`;
        } else {
          const opts = Array.from({ length: t.points + 1 }, (_, p) => `<option value="${p}"${scores[idx] === p ? ' selected' : ''}>${ballySlovo(p)}</option>`).join('');
          resHtml = `<div class="ogenf-res ogenf-sample">
            <p><b>Образец ответа:</b> ${esc(t.displayAnswer)}</p>
            <ol class="ogenf-steps">${steps}</ol>
            <p class="hint">${esc(t.criteria)}</p>
            <label class="ogenf-lbl">Поставьте себе баллы:
              <select class="ogenf-self" data-idx="${idx}">${opts}</select>
            </label>
          </div>`;
        }
      }

      return `<article class="ogenf-card" id="oi-card-${idx}">
        <div class="ogenf-head"><h3>Задание ${esc(t.type)} <span class="ogenf-badge">${ballySlovo(t.points)}</span></h3><span class="ogenf-part">${partLabel}</span></div>
        <p class="ogenf-prompt">${esc(t.prompt)}</p>
        ${svg}
        ${csvBtn}
        <details class="ogenf-hint"><summary>Подсказка: какое правило вспомнить</summary><p>${esc(t.hint)}</p></details>
        ${inputHtml}
        ${resHtml}
      </article>`;
    }).join('');
    updateSummary();
  }

  function updateSummary() {
    const sum = scores.reduce((a, b) => a + b, 0);
    const doneCount = checked.filter(Boolean).length;
    const mark = checked.some(Boolean) ? `«${ocenkaPoBallam(sum)}»` : 'пока нет';
    const mist = collectMistakes();
    const out = q('#oi-summary');
    out.innerHTML = `<div class="sk-itogo"><span>Набрано баллов:</span> <b>${sum} из ${META.maxPoints}</b> <span>Отметка: <b>${mark}</b></span></div>
      <p>Проверено заданий: ${doneCount} из ${variantTasks.length}. ${mist.length ? `Ошибки в номерах: <b>${mist.join(', ')}</b>.` : doneCount ? 'Пока без ошибок.' : 'Решайте по порядку и нажимайте «Проверить».'}</p>`;
  }

  function resetVariant(list) {
    variantTasks = list;
    answers = variantTasks.map(() => '');
    checked = variantTasks.map(() => false);
    scores = variantTasks.map(() => 0);
    timerSec = META.minutes * 60;
    const out = q('#oi-timer-val');
    if (out) out.textContent = fmtTime(timerSec);
    renderVariant();
    renderPlan();
  }

  function renderTrain() {
    const pool = zadaniyaPoTipu(trainType);
    const t = pool[trainIdx % pool.length];
    const box = q('#oi-train-box');
    const csvBtn = t.csvDemo ? `<p><button type="button" class="btn ogenf-csv-btn">Скачать учебный файл CSV</button></p>` : '';
    box.innerHTML = `<p class="sk-schet" id="oi-train-score">${trainTotal ? `Решено верно: ${trainOk} из ${trainTotal}` : 'Выберите номер и решите задачу'}</p>
      <article class="ogenf-card">
        <div class="ogenf-head"><h3>Задание ${esc(t.type)} · ${esc(t.title)}</h3><span class="ogenf-badge">${ballySlovo(t.points)}</span></div>
        <p class="ogenf-prompt">${esc(t.prompt)}</p>
        ${svgZadaniya(t)}
        ${csvBtn}
        <details class="ogenf-hint"><summary>Подсказка: какое правило вспомнить</summary><p>${esc(t.hint)}</p></details>
        <div class="ogenf-row">
          <label class="ogenf-lbl" for="oi-train-in">Ваш ответ</label>
          <input id="oi-train-in" class="ogenf-in" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Ответ">
          <button type="button" class="btn primary" id="oi-train-chk">${t.auto ? 'Проверить' : 'Показать образец'}</button>
          <button type="button" class="btn" id="oi-train-next">Следующая</button>
        </div>
        <div id="oi-train-res" role="status"></div>
      </article>`;
    trainCounted = false;

    q('#oi-train-chk').onclick = () => {
      schitaem('ogeinf');
      const val = q('#oi-train-in').value;
      const resBox = q('#oi-train-res');
      const steps = t.steps.map((s) => `<li>${esc(s)}</li>`).join('');
      if (t.auto) {
        const r = proveritOtvet(t, val);
        if (!trainCounted) {
          trainCounted = true;
          trainTotal += 1;
          if (r.verno) trainOk += 1;
        }
        resBox.innerHTML = `<div class="ogenf-res ${r.verno ? 'ogenf-ok' : 'ogenf-err'}">
          <p><b>${r.verno ? 'Верно!' : 'Пока нет.'}</b> Правильный ответ: <b>${esc(t.displayAnswer)}</b></p>
          <ol class="ogenf-steps">${steps}</ol>
        </div>`;
      } else {
        if (!trainCounted) {
          trainCounted = true;
          trainTotal += 1;
          trainOk += 1;
        }
        resBox.innerHTML = `<div class="ogenf-res ogenf-sample">
          <p><b>Образец ответа:</b> ${esc(t.displayAnswer)}</p>
          <ol class="ogenf-steps">${steps}</ol>
          <p class="hint">${esc(t.criteria)}</p>
        </div>`;
      }
      q('#oi-train-score').textContent = `Решено верно: ${trainOk} из ${trainTotal}`;
    };

    q('#oi-train-next').onclick = () => {
      schitaem('ogeinf');
      trainIdx = (trainIdx + 1) % pool.length;
      renderTrain();
    };
  }

  function getCurrentPlan() {
    const mist = collectMistakes();
    const chosen = Array.from(root.querySelectorAll('.ogenf-topic-chk:checked')).map((el) => el.value);
    const allWeak = [...new Set([...mist, ...chosen])];
    const targetMark = Number(q('#oi-mark').value) || 4;
    const dateVal = q('#oi-date').value;
    return podgotovkaPoTemam(allWeak, targetMark, dateVal);
  }

  function renderPlan() {
    const p = getCurrentPlan();
    const out = q('#oi-plan-out');
    out.innerHTML = `<p>Цель: отметка <b>«${p.targetMark}»</b> (нужно от ${p.needPoints} баллов). До даты экзамена осталось <b>${p.daysLeft} ${sklonenie(p.daysLeft, 'день', 'дня', 'дней')}</b> – ниже план на ${p.weeksCount} ${sklonenie(p.weeksCount, 'неделю', 'недели', 'недель')}.</p>
      <p>Эти номера в сумме дают <b>${ballySlovo(p.potentialPoints)}</b>: ${p.topics.map((x) => `<b>№ ${esc(x.type)}</b> (${esc(x.title)})`).join(', ')}.</p>
      <ol class="ogenf-steps">${p.plan.map((w) => `<li><b>Неделя ${w.week}:</b> ${w.topics.map((x) => `№ ${esc(x.type)} – ${esc(x.title)}`).join(', ')} (${ballySlovo(w.points)}). ${esc(w.note)}</li>`).join('')}</ol>`;
  }

  async function downloadPlanPdf() {
    schitaem('ogeinf');
    const btn = q('#oi-plan-pdf');
    btn.disabled = true;
    const prev = btn.textContent;
    btn.textContent = 'Собираю PDF…';
    try {
      const p = getCurrentPlan();
      const [regRes, boldRes] = await Promise.all([
        fetch('../../fonts/PTSans-Regular.ttf'),
        fetch('../../fonts/PTSans-Bold.ttf'),
      ]);
      const shrifty = [
        new Uint8Array(await regRes.arrayBuffer()),
        new Uint8Array(await boldRes.arrayBuffer()),
      ];
      const items = [
        { t: 'План подготовки к ОГЭ по информатике 2027', x: 105, y: 20, size: 6.4 },
        { t: `Цель: отметка «${p.targetMark}» (от ${p.needPoints} баллов из 21)`, x: 105, y: 29, size: 4.4, c: '#444' },
      ];
      let y = 44;
      for (const w of p.plan) {
        if (y > 272) break;
        const line = `Неделя ${w.week}: ${w.topics.map((x) => `№ ${x.type} (${x.title})`).join(', ')} – ${ballySlovo(w.points)}`;
        items.push({ t: line, x: 14, y, size: 3.8, sleva: true, zhirno: true });
        items.push({ t: w.note, x: 18, y: y + 6.5, size: 3.9, sleva: true, c: '#555' });
        y += 17;
      }
      const bytes = await listyPdf([items], shrifty, 'План подготовки ОГЭ по информатике 2027');
      const blob = new Blob([bytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'plan-oge-informatika-2027.pdf';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      btn.textContent = 'Не удалось собрать PDF – откройте раздел «Листы для печати»';
      return;
    } finally {
      btn.disabled = false;
      if (btn.textContent === 'Собираю PDF…') btn.textContent = prev;
    }
  }

  root.innerHTML = `<div class="ogenf-tabs" role="tablist">
    <button type="button" class="btn primary" id="oi-tab-variant">Решить вариант</button>
    <button type="button" class="btn" id="oi-tab-train">Тренировать один номер</button>
    <button type="button" class="btn" id="oi-tab-plan">Мой план</button>
  </div>

  <section id="oi-pane-variant">
    <div class="ogenf-controls">
      <label class="ogenf-lbl">Вариант
        <select id="oi-variant">
          ${VARIANTS.map((_, i) => `<option value="${i}">Вариант ${i + 1}</option>`).join('')}
        </select>
      </label>
      <button type="button" class="btn" id="oi-new-var">Собрать новый вариант</button>
      <label class="ogenf-gal"><input type="checkbox" id="oi-timer-on"><span>Таймер <b id="oi-timer-val">${fmtTime(timerSec)}</b></span></label>
    </div>
    <div id="oi-summary" class="sostav-otvet" role="status"></div>
    <div id="oi-tasks"></div>
    <div class="ogenf-btns">
      <button type="button" class="btn primary" id="oi-check-all">Проверить весь вариант</button>
      <button type="button" class="btn" id="oi-reset">Очистить ответы</button>
    </div>
  </section>

  <section id="oi-pane-train" hidden>
    <div class="ogenf-controls">
      <label class="ogenf-lbl">Номер задания
        <select id="oi-train-sel">
          ${TYPE_ORDER.map((tp) => `<option value="${tp}">№ ${tp} – ${esc(taskTitle(tp))}</option>`).join('')}
        </select>
      </label>
    </div>
    <div id="oi-train-box"></div>
  </section>

  <section id="oi-pane-plan" hidden>
    <div class="ogenf-controls">
      <label class="ogenf-lbl">Какая отметка нужна
        <select id="oi-mark">
          <option value="3">«3» (от 5 баллов)</option>
          <option value="4" selected>«4» (от 11 баллов)</option>
          <option value="5">«5» (от 17 баллов)</option>
        </select>
      </label>
      <label class="ogenf-lbl">Дата экзамена
        <input type="date" id="oi-date" value="2027-06-05">
      </label>
      <button type="button" class="btn primary" id="oi-plan-pdf">Скачать PDF</button>
    </div>
    <p class="hint">Отметьте сложные номера или решите вариант – ошибки попадут сюда сами.</p>
    <div class="ogenf-topics">
      ${TYPE_ORDER.map((tp) => `<label class="ogenf-gal"><input type="checkbox" class="ogenf-topic-chk" value="${tp}"><span>№ ${tp} – ${esc(taskTitle(tp))}</span></label>`).join('')}
    </div>
    <div id="oi-plan-out" class="sostav-otvet" role="status"></div>
  </section>`;

  q('#oi-tab-variant').onclick = () => { activeTab = 'variant'; renderTabs(); };
  q('#oi-tab-train').onclick = () => { activeTab = 'train'; renderTabs(); renderTrain(); };
  q('#oi-tab-plan').onclick = () => { activeTab = 'plan'; renderTabs(); renderPlan(); };

  q('#oi-variant').onchange = (e) => { schitaem('ogeinf'); resetVariant(gotovyyVariant(e.target.value)); };
  q('#oi-new-var').onclick = () => { schitaem('ogeinf'); resetVariant(sobratVariant()); };
  q('#oi-reset').onclick = () => { resetVariant(variantTasks); };
  q('#oi-timer-on').onchange = (e) => {
    timerOn = e.target.checked;
        if (timerOn) startTimer();
    else clearInterval(timerId);
  };

  root.addEventListener('click', (e) => {
    if (e.target.closest('.ogenf-csv-btn')) {
      downloadCsv();
    }
  });

  q('#oi-tasks').addEventListener('input', (e) => {
    const idx = e.target.dataset?.idx;
    if (idx === undefined) return;
    if (e.target.matches('.ogenf-in, .ogenf-area')) {
      schitaem('ogeinf');
      answers[Number(idx)] = e.target.value;
    }
  });

  q('#oi-tasks').addEventListener('change', (e) => {
    const idx = e.target.dataset?.idx;
    if (idx !== undefined && e.target.matches('.ogenf-self')) {
      scores[Number(idx)] = Number(e.target.value);
      updateSummary();
      renderPlan();
    }
  });

  q('#oi-tasks').addEventListener('click', (e) => {
    const btn = e.target.closest('.ogenf-chk');
    if (!btn) return;
    schitaem('ogeinf');
    const idx = Number(btn.dataset.idx);
    const t = variantTasks[idx];
    checked[idx] = true;
    if (t.auto) scores[idx] = proveritOtvet(t, answers[idx]).bally;
    renderVariant();
    renderPlan();
  });

  q('#oi-check-all').onclick = () => {
    schitaem('ogeinf');
    variantTasks.forEach((t, idx) => {
      checked[idx] = true;
      if (t.auto) scores[idx] = proveritOtvet(t, answers[idx]).bally;
    });
    renderVariant();
    renderPlan();
    q('#oi-summary').scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  q('#oi-train-sel').onchange = (e) => {
    schitaem('ogeinf');
    trainType = e.target.value;
    trainIdx = 0;
    renderTrain();
  };

  q('#oi-mark').onchange = () => { schitaem('ogeinf'); renderPlan(); };
  q('#oi-date').onchange = () => { schitaem('ogeinf'); renderPlan(); };
  q('#oi-plan-pdf').onclick = downloadPlanPdf;
  q('#oi-pane-plan').addEventListener('change', (e) => {
    if (e.target.matches('.ogenf-topic-chk')) { schitaem('ogeinf'); renderPlan(); }
  });

  renderVariant();
  renderPlan();
  renderTabs();
  startTimer();
  gotovo('ogeinf');
}
