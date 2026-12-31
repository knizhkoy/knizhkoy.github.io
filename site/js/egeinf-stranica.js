// Страница «ЕГЭ по информатике 2027»: три помощника внутри #egeinf.
import { META, TYPE_ORDER, VARIANTS } from './engine/egeinf-dannye.js';
import {
  ballySlovo, esc, faylyZadachi, gotovyyVariant, maxBallovNomera, nachaloFayla, nazvanieNomera,
  podgotovkaPoTemam, porogStatus, proveritOtvet, sklonenie, soderzhimoe,
  sobratVariant, svgPolya, svgZadaniya, tablicaUsloviya, testovyyBall, zadaniyaPoTipu,
} from './engine/egeinf.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('egeinf');
if (root) {
  let variantTasks = gotovyyVariant(0);
  let answers = variantTasks.map(() => '');
  let checked = variantTasks.map(() => false);
  let scores = variantTasks.map(() => 0);
  let timerOn = false;
  let timerSec = META.minutes * 60;
  let timerId = null;
  let activeTab = 'variant';

  // Состояние тренажёра по одному номеру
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
      const out = q('#ei-timer-val');
      if (out) out.textContent = fmtTime(timerSec);
    }, 1000);
  }

  function downloadFile(t, n) {
    const file = faylyZadachi(t)[n];
    if (!file) return;
    const blob = new Blob([soderzhimoe(t, file)], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function renderTabs() {
    q('#ei-tab-variant').classList.toggle('primary', activeTab === 'variant');
    q('#ei-tab-train').classList.toggle('primary', activeTab === 'train');
    q('#ei-tab-plan').classList.toggle('primary', activeTab === 'plan');
    q('#ei-pane-variant').hidden = activeTab !== 'variant';
    q('#ei-pane-train').hidden = activeTab !== 'train';
    q('#ei-pane-plan').hidden = activeTab !== 'plan';
  }

  function collectMistakes() {
    const list = [];
    variantTasks.forEach((t, idx) => {
      if (checked[idx] && scores[idx] < maxBallovNomera(t.type)) list.push(t.type);
    });
    return [...new Set(list)];
  }

  function fileBtnHtml(t, prefix, idx) {
    const l = faylyZadachi(t);
    if (!l.length) return '';
    return `<p class="egenf-file">${l.map((f, n) => `<button type="button" class="btn egenf-dl" data-pref="${prefix}" data-idx="${idx}" data-n="${n}">Скачать ${esc(f.name)}</button>`).join('')}</p>
      <details class="egenf-hint egenf-nachalo" data-id="${esc(t.id)}"><summary>${t.type === '18' ? 'Показать поле' : 'Как выглядит файл'}</summary><div></div></details>`;
  }

  const uslovie = (t, prefix, idx) => `<p class="egenf-prompt">${esc(t.prompt)}</p>
        ${svgZadaniya(t)}
        ${tablicaUsloviya(t)}
        ${fileBtnHtml(t, prefix, idx)}
        ${t.type === '27' ? '<p class="hint">На ЕГЭ 2027 года в ответ на № 27 пишут одну строку из двух чисел. Здесь пар две: первая – для небольшого файла A, вторая – для файла B, как на экзамене. Одна верная пара – 1 балл.</p>' : ''}`;

  function resBlockHtml(t, score, isOk) {
    const maxP = maxBallovNomera(t.type);
    const steps = t.steps.map((s) => `<li>${esc(s)}</li>`).join('');
    const py = t.python ? `<details class="egenf-code-wrap"><summary>Решение на Python</summary><pre class="egenf-code"><code>${esc(t.python)}</code></pre></details>` : '';
    return `<div class="egenf-res ${isOk ? 'egenf-ok' : 'egenf-err'}">
      <p><b>${isOk ? 'Верно!' : score ? 'Верно частично.' : 'Пока неверно.'}</b> Баллы: ${score} из ${maxP}. Правильный ответ: <b>${esc(t.displayAnswer)}</b></p>
      <ol class="egenf-steps">${steps}</ol>
      ${py}
    </div>`;
  }

  function renderVariant() {
    const box = q('#ei-tasks');
    box.innerHTML = variantTasks.map((t, idx) => {
      const maxP = maxBallovNomera(t.type);
      const resHtml = checked[idx] ? resBlockHtml(t, scores[idx], scores[idx] === maxP) : '';
      return `<article class="egenf-card" id="ei-card-${idx}">
        <div class="egenf-head"><h3>Задание ${esc(t.type)} <span class="egenf-badge">${ballySlovo(maxP)}</span></h3><span class="egenf-part">${esc(t.title)}</span></div>
        ${uslovie(t, 'v', idx)}
        <details class="egenf-hint"><summary>Подсказка</summary><p>${esc(t.hint)}</p></details>
        <div class="egenf-row">
          <label class="egenf-lbl" for="ei-in-${idx}">Ваш ответ</label>
          <input id="ei-in-${idx}" class="egenf-in" data-idx="${idx}" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" value="${esc(answers[idx])}" placeholder="Число или строка">
          <button type="button" class="btn primary egenf-chk" data-idx="${idx}">Проверить</button>
        </div>
        ${resHtml}
      </article>`;
    }).join('');
    updateSummary();
  }

  function updateSummary() {
    const sum = scores.reduce((a, b) => a + b, 0);
    const doneCount = checked.filter(Boolean).length;
    const mist = collectMistakes();
    const out = q('#ei-summary');
    if (!doneCount) {
      out.innerHTML = `<div class="sk-itogo"><span>Максимум за вариант:</span> <b>${META.maxPoints} ${ballySlovo(META.maxPoints).split(' ')[1]}</b></div>
        <p>Проверено заданий: 0 из ${variantTasks.length}. Решайте по порядку и нажимайте «Проверить». Тестовый балл появится, когда проверены все задания.</p>`;
      return;
    }
    const tScore = testovyyBall(sum);
    const vse = doneCount === variantTasks.length;
    out.innerHTML = `<div class="sk-itogo"><span>Первичных:</span> <b>${sum} из ${META.maxPoints}</b> <span>${vse ? `Тестовый балл: <b>${tScore} из 100</b>` : 'Тестовый балл – после проверки всех заданий'}</span></div>
      <p>Проверено заданий: ${doneCount} из ${variantTasks.length}${vse ? ` (${porogStatus(tScore)})` : ''}. ${mist.length ? `Ошибки в номерах: <b>${mist.join(', ')}</b>.` : 'Пока без ошибок.'} ${esc(META.scaleNote)}</p>`;
  }

  function resetVariant(list) {
    variantTasks = list;
    answers = variantTasks.map(() => '');
    checked = variantTasks.map(() => false);
    scores = variantTasks.map(() => 0);
    timerSec = META.minutes * 60;
    const out = q('#ei-timer-val');
    if (out) out.textContent = fmtTime(timerSec);
    renderVariant();
    renderPlan();
  }

  function renderTrain() {
    const pool = zadaniyaPoTipu(trainType);
    const t = pool[trainIdx % pool.length];
    const maxP = maxBallovNomera(t.type);
    const box = q('#ei-train-box');
    box.innerHTML = `<p class="sk-schet">${trainTotal ? `Решено верно: ${trainOk} из ${trainTotal}` : 'Выберите номер и решите задачу'}</p>
      <article class="egenf-card">
        <div class="egenf-head"><h3>Задание ${esc(t.type)} · ${esc(t.title)}</h3><span class="egenf-badge">${ballySlovo(maxP)}</span></div>
        ${uslovie(t, 't', trainIdx % pool.length)}
        <details class="egenf-hint"><summary>Подсказка</summary><p>${esc(t.hint)}</p></details>
        <div class="egenf-row">
          <label class="egenf-lbl" for="ei-train-in">Ваш ответ</label>
          <input id="ei-train-in" class="egenf-in" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Число или строка">
          <button type="button" class="btn primary" id="ei-train-chk">Проверить</button>
          <button type="button" class="btn" id="ei-train-next">Следующая</button>
        </div>
        <div id="ei-train-res" role="status"></div>
      </article>`;
    trainCounted = false;

    box.querySelectorAll('.egenf-dl').forEach((b) => { b.onclick = () => downloadFile(t, Number(b.dataset.n)); });

    q('#ei-train-chk').onclick = () => {
      schitaem('egeinf');
      const r = proveritOtvet(t, q('#ei-train-in').value);
      if (!trainCounted) {
        trainCounted = true;
        trainTotal += 1;
        if (r.verno) trainOk += 1;
      }
      q('#ei-train-res').innerHTML = resBlockHtml(t, r.bally, r.verno);
      q('.sk-schet').textContent = `Решено верно: ${trainOk} из ${trainTotal}`;
    };

    q('#ei-train-next').onclick = () => {
      schitaem('egeinf');
      trainIdx = (trainIdx + 1) % pool.length;
      renderTrain();
    };
  }

  function renderPlan() {
    const mist = collectMistakes();
    const chosen = Array.from(root.querySelectorAll('.egenf-topic-chk:checked')).map((el) => el.value);
    const allWeak = [...new Set([...mist, ...chosen])];
    const targetScore = Number(q('#ei-target').value || 80);
    const dateVal = q('#ei-date').value;
    const { daysLeft, targetPrimary, calendar } = podgotovkaPoTemam(allWeak, targetScore, dateVal);
    const out = q('#ei-plan-out');
    out.innerHTML = `<p>Цель: <b>${targetScore} тестовых баллов</b> (около <b>${ballySlovo(targetPrimary)}</b> по шкале 2026 года). До экзамена осталось <b>${daysLeft} ${sklonenie(daysLeft, 'день', 'дня', 'дней')}</b>.</p>
      <p>${allWeak.length ? 'Подобраны номера по вашим ошибкам и отметкам.' : 'Отметьте трудные номера или решите вариант – пока показан рекомендуемый план.'}</p>
      <ol class="egenf-steps">${calendar.map((w) => `<li><b>Неделя ${w.week}:</b> ${esc(w.text)}</li>`).join('')}</ol>`;
  }

  root.innerHTML = `<div class="egenf-tabs" role="tablist">
    <button type="button" class="btn primary" id="ei-tab-variant">Решить вариант</button>
    <button type="button" class="btn" id="ei-tab-train">Тренировать один номер</button>
    <button type="button" class="btn" id="ei-tab-plan">Мой план</button>
  </div>

  <section id="ei-pane-variant">
    <div class="egenf-controls">
      <label class="egenf-lbl">Вариант
        <select id="ei-variant">
          ${VARIANTS.map((_, i) => `<option value="${i}">Вариант ${i + 1}</option>`).join('')}
        </select>
      </label>
      <button type="button" class="btn" id="ei-new-var">Собрать новый</button>
      <label class="egenf-gal"><input type="checkbox" id="ei-timer-on"><span>Таймер <b id="ei-timer-val" hidden>${fmtTime(timerSec)}</b></span></label>
    </div>
    <div id="ei-summary" class="sostav-otvet" role="status"></div>
    <div id="ei-tasks"></div>
    <div class="egenf-btns">
      <button type="button" class="btn primary" id="ei-check-all">Проверить весь вариант</button>
      <button type="button" class="btn" id="ei-reset">Очистить ответы</button>
    </div>
  </section>

  <section id="ei-pane-train" hidden>
    <div class="egenf-controls">
      <label class="egenf-lbl">Номер задания
        <select id="ei-train-sel">
          ${TYPE_ORDER.map((tp) => `<option value="${tp}">№ ${tp} – ${esc(nazvanieNomera(tp))}</option>`).join('')}
        </select>
      </label>
    </div>
    <div id="ei-train-box"></div>
  </section>

  <section id="ei-pane-plan" hidden>
    <div class="egenf-controls">
      <label class="egenf-lbl">Целевой балл
        <select id="ei-target">
          <option value="60">60 баллов (около 14 первичных)</option>
          <option value="80" selected>80 баллов (около 21 первичного)</option>
          <option value="90">90+ баллов (от 25 первичных)</option>
        </select>
      </label>
      <label class="egenf-lbl">Дата экзамена
        <input type="date" id="ei-date" value="2027-06-18">
      </label>
    </div>
    <details class="egenf-topics-wrap">
      <summary>Отметить трудные номера (1–27)</summary>
      <div class="egenf-topics">
        ${TYPE_ORDER.map((tp) => `<label class="egenf-gal"><input type="checkbox" class="egenf-topic-chk" value="${tp}"><span>№ ${tp} – ${esc(nazvanieNomera(tp))}</span></label>`).join('')}
      </div>
    </details>
    <div id="ei-plan-out" class="sostav-otvet" role="status"></div>
  </section>`;

  q('#ei-tab-variant').onclick = () => { activeTab = 'variant'; renderTabs(); };
  q('#ei-tab-train').onclick = () => { activeTab = 'train'; renderTabs(); renderTrain(); };
  q('#ei-tab-plan').onclick = () => { activeTab = 'plan'; renderTabs(); renderPlan(); };

  q('#ei-variant').onchange = (e) => { schitaem('egeinf'); resetVariant(gotovyyVariant(e.target.value)); };
  q('#ei-new-var').onclick = () => { schitaem('egeinf'); resetVariant(sobratVariant()); };
  q('#ei-reset').onclick = () => { resetVariant(variantTasks); };
  q('#ei-timer-on').onchange = (e) => {
    timerOn = e.target.checked;
    q('#ei-timer-val').hidden = !timerOn;
    if (timerOn) startTimer();
    else clearInterval(timerId);
  };

  q('#ei-tasks').addEventListener('input', (e) => {
    const idx = e.target.dataset?.idx;
    if (idx !== undefined && e.target.matches('.egenf-in')) {
      schitaem('egeinf');
      answers[Number(idx)] = e.target.value;
    }
  });

  q('#ei-tasks').addEventListener('click', (e) => {
    const dl = e.target.closest('.egenf-dl');
    if (dl && dl.dataset.pref === 'v') {
      const t = variantTasks[Number(dl.dataset.idx)];
      downloadFile(t, Number(dl.dataset.n));
      return;
    }
    const btn = e.target.closest('.egenf-chk');
    if (!btn) return;
    schitaem('egeinf');
    const idx = Number(btn.dataset.idx);
    const t = variantTasks[idx];
    checked[idx] = true;
    scores[idx] = proveritOtvet(t, answers[idx]).bally;
    renderVariant();
    renderPlan();
  });

  // начало файла и поле Робота строим только когда их открыли
  root.addEventListener('toggle', (e) => {
    const el = e.target;
    if (!el.classList?.contains('egenf-nachalo') || !el.open || el.lastElementChild.childElementCount) return;
    const t = [...variantTasks, ...zadaniyaPoTipu(trainType)].find((x) => x.id === el.dataset.id);
    if (t) el.lastElementChild.innerHTML = t.type === '18' ? svgPolya(t) : faylyZadachi(t).map((f) => nachaloFayla(t, f)).join('');
  }, true);

  q('#ei-check-all').onclick = () => {
    schitaem('egeinf');
    variantTasks.forEach((t, idx) => {
      checked[idx] = true;
      scores[idx] = proveritOtvet(t, answers[idx]).bally;
    });
    renderVariant();
    renderPlan();
    q('#ei-summary').scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  q('#ei-train-sel').onchange = (e) => {
    schitaem('egeinf');
    trainType = e.target.value;
    trainIdx = 0;
    renderTrain();
  };

  q('#ei-target').onchange = () => { schitaem('egeinf'); renderPlan(); };
  q('#ei-date').onchange = () => { schitaem('egeinf'); renderPlan(); };
  q('#ei-pane-plan').addEventListener('change', (e) => {
    if (e.target.matches('.egenf-topic-chk')) { schitaem('egeinf'); renderPlan(); }
  });

  renderVariant();
  renderPlan();
  renderTabs();
  startTimer();
  gotovo('egeinf');
}
