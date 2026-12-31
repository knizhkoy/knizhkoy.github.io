// Страница «ЕГЭ по английскому языку 2027»: три помощника внутри #egeang.
import {
  ballySlovo, esc, gotovyyVariant, META, ocenkaPoBallam,
  podgotovkaPoTemam, podschetSlov, proveritOtvet, slovoSlov,
  sobratVariant, STRUCTURE, svgDiagramma, testovyyBall, TYPE_ORDER,
  zadaniyaPoTipu,
} from './engine/egeang.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('egeang');
if (root) {
  let variantTasks = gotovyyVariant(0);
  let answers = variantTasks.map(() => '');
  let checked = variantTasks.map(() => false);
  let scores = variantTasks.map(() => 0);
  let timerOn = false;
  let timerSec = META.writtenMinutes * 60;
  let timerId = null;
  let activeTab = 'variant';
  let seedCounter = 1;

  let trainType = '19';
  let trainIdx = 0;
  let trainOk = 0;
  let trainTotal = 0;
  let trainChecked = false;
  let trainAns = '';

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
      const el = q('#ea-timer-val');
      if (el) el.textContent = fmtTime(timerSec);
    }, 1000);
  }

  function renderTabs() {
    q('#ea-tab-variant').classList.toggle('primary', activeTab === 'variant');
    q('#ea-tab-train').classList.toggle('primary', activeTab === 'train');
    q('#ea-tab-plan').classList.toggle('primary', activeTab === 'plan');
    q('#ea-pane-variant').hidden = activeTab !== 'variant';
    q('#ea-pane-train').hidden = activeTab !== 'train';
    q('#ea-pane-plan').hidden = activeTab !== 'plan';
  }

  function wordRangeNote(task, count) {
    if (task.type === '37') {
      if (count === 0) return 'Рекомендуется 100–140 слов (допуск 90–154).';
      if (count < 90) return `Сейчас ${slovoSlov(count)}: меньше 90 – на экзамене ставят 0 баллов.`;
      if (count > 154) return `Сейчас ${slovoSlov(count)}: больше 154 – проверят только первые 140.`;
      return `Сейчас ${slovoSlov(count)}: объём в допустимых пределах.`;
    }
    if (task.type === '38') {
      if (count === 0) return 'Рекомендуется 200–250 слов (допуск 180–275).';
      if (count < 180) return `Сейчас ${slovoSlov(count)}: меньше 180 – на экзамене ставят 0 баллов.`;
      if (count > 275) return `Сейчас ${slovoSlov(count)}: больше 275 – проверят только первые 250.`;
      return `Сейчас ${slovoSlov(count)}: объём в допустимых пределах.`;
    }
    return '';
  }

  function taskCardHtml(t, idx, scope) {
    const idBase = `${scope}-${idx}`;
    const audioBlock = t.audioScript
      ? `<details class="egang-details"><summary>Текст для чтения вслух (на экзамене включают аудиозапись)</summary><pre class="egang-script">${esc(t.audioScript)}</pre></details>`
      : '';
    const chartBlock = t.chart
      ? `<div class="egang-chart">${svgDiagramma(t.chart)}</div>`
      : '';
    const optionsBlock = t.kind === 'choice' && Array.isArray(t.options)
      ? `<ol class="egang-opts">${t.options.map((o) => `<li>${esc(o)}</li>`).join('')}</ol>`
      : '';

    let inputHtml = '';
    if (t.part === 1) {
      if (t.kind === 'choice') {
        const cur = scope === 'v' ? answers[idx] : trainAns;
        inputHtml = `<div class="egang-choice-row">${(t.options ?? []).map((_, oi) => {
          const val = String(oi + 1);
          return `<button type="button" class="btn egang-opt-btn${cur === val ? ' primary' : ''}" data-scope="${scope}" data-idx="${idx}" data-val="${val}">${val}</button>`;
        }).join('')}</div>`;
      } else {
        const val = scope === 'v' ? answers[idx] : trainAns;
        const placeholder = t.kind === 'match' ? 'Цифры без пробелов' : 'Ответ на английском';
        inputHtml = `<input class="egang-input" id="ea-in-${idBase}" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" data-scope="${scope}" data-idx="${idx}" value="${esc(val)}" placeholder="${placeholder}">`;
      }
    } else {
      const val = scope === 'v' ? answers[idx] : trainAns;
      const wc = podschetSlov(val);
      const showWc = t.type === '37' || t.type === '38';
      inputHtml = `<textarea class="egang-area" id="ea-in-${idBase}" rows="${t.type === '38' ? 7 : 5}" data-scope="${scope}" data-idx="${idx}" placeholder="Напишите свой черновик или заметки для самопроверки">${esc(val)}</textarea>`
        + (showWc ? `<p class="egang-wc" id="ea-wc-${idBase}">${esc(wordRangeNote(t, wc))}</p>` : '')
        + `<div class="egang-self"><label>Самооценка (0–${t.maxPoints}): <input class="egang-score-in" id="ea-sc-${idBase}" type="number" min="0" max="${t.maxPoints}" step="1" data-scope="${scope}" data-idx="${idx}" value="${scope === 'v' ? scores[idx] : 0}"></label></div>`;
    }

    const isChecked = scope === 'v' ? checked[idx] : trainChecked;
    let feedbackHtml = '';
    if (isChecked) {
      if (t.part === 1) {
        const res = proveritOtvet(t, scope === 'v' ? answers[idx] : trainAns);
        const cls = res.ok ? 'da' : res.bally > 0 ? 'part' : 'net';
        feedbackHtml = `<div class="egang-fb ${cls}"><b>${esc(res.msg)}</b> (${ballySlovo(res.bally)} из ${t.maxPoints})`
          + `<details class="egang-details"><summary>Ход решения</summary><ol class="egang-steps">${(t.steps ?? []).map((s) => `<li>${esc(s)}</li>`).join('')}</ol><p class="egang-fakt">${esc(t.fakt ?? '')}</p></details></div>`;
      } else {
        const critRows = (t.criteria ?? []).map(([name, pts, desc]) => `<li><b>${esc(name)}</b> (до ${ballySlovo(pts)}): ${esc(desc)}</li>`).join('');
        feedbackHtml = `<div class="egang-fb info"><b>Проверьте себя по критериям</b> (самооценка: ${ballySlovo(scope === 'v' ? scores[idx] : 0)} из ${t.maxPoints})`
          + `<details class="egang-details" open><summary>Образец и критерии</summary><pre class="egang-sample">${esc(t.sample ?? '')}</pre><ul class="egang-steps">${critRows}</ul><p class="egang-fakt">${esc(t.fakt ?? '')}</p></details></div>`;
      }
    }

    const hintBtn = `<details class="egang-hint"><summary class="btn egang-hint-btn">Подсказка</summary><p>${esc(t.hint ?? '')}</p></details>`;

    return `<article class="egang-card" id="ea-card-${idBase}">
      <div class="egang-card-head"><span class="egang-badge">№ ${esc(t.type)}</span><span class="egang-lvl">${esc(t.level)}</span><span class="egang-pts">${ballySlovo(t.maxPoints)}</span></div>
      <h3 class="egang-card-title">${esc(t.title)}</h3>
      <div class="egang-prompt">${esc(t.prompt).replace(/\n/g, '<br>')}</div>
      ${chartBlock}
      ${audioBlock}
      ${optionsBlock}
      <div class="egang-act">${inputHtml}</div>
      <div class="egang-tools">
        <button type="button" class="btn egang-check-one" data-scope="${scope}" data-idx="${idx}">${t.part === 1 ? 'Проверить' : 'Показать образец'}</button>
        ${hintBtn}
      </div>
      ${feedbackHtml}
    </article>`;
  }

  function renderSummary() {
    const anyChecked = checked.some(Boolean);
    const allChecked = checked.every(Boolean);
    const box = q('#ea-summary');
    if (!anyChecked) {
      box.innerHTML = '<p class="hint">Проверьте хотя бы одно задание, чтобы увидеть набранные баллы.</p>';
      return;
    }
    const primary = scores.reduce((s, x) => s + (Number(x) || 0), 0);
    const testPt = testovyyBall(primary);
    const mark = ocenkaPoBallam(testPt, true);
    const doneCount = checked.filter(Boolean).length;
    const statusLine = allChecked
      ? `<p class="sk-itogo"><b>${primary}</b> из ${META.maxPoints} первичных · <b>${testPt}</b> из 100 тестовых · ориентировочная оценка <b>«${mark}»</b></p><p class="hint">Перевод в тестовые баллы приведён ${META.scaleYearNote}.</p>`
      : `<p class="sk-itogo">Проверено ${doneCount} из ${variantTasks.length}: <b>${ballySlovo(primary)}</b> (оценка появится после проверки всего варианта)</p>`;
    box.innerHTML = statusLine;
  }

  function renderVariant() {
    q('#ea-variant-list').innerHTML = variantTasks.map((t, idx) => taskCardHtml(t, idx, 'v')).join('');
    renderSummary();
  }

  function renderTrain() {
    const pool = zadaniyaPoTipu(trainType);
    const t = pool[trainIdx % pool.length];
    q('#ea-train-stat').textContent = `Задание ${trainIdx % pool.length + 1} из ${pool.length} · Верно: ${trainOk} из ${trainTotal}`;
    q('#ea-train-box').innerHTML = taskCardHtml(t, trainIdx % pool.length, 't');
  }

  function renderPlan() {
    const targetTest = Number(q('#ea-target').value) || 70;
    const dateVal = q('#ea-date').value || '';
    const mastered = new Set([...root.querySelectorAll('.egang-topic-chk:checked')].map((el) => el.value));
    const weak = TYPE_ORDER.filter((tp) => !mastered.has(tp));
    const plan = podgotovkaPoTemam(weak, targetTest, dateVal);
    const prioHtml = plan.priority.slice(0, 8).map((p) => `<li>№ ${esc(p.num)}: ${esc(p.topic)} (${ballySlovo(p.pts)})</li>`).join('');
    const calHtml = plan.calendar.map((w) => `<tr><td>${esc(w.week)}</td><td>${esc(w.text)}</td></tr>`).join('');
    q('#ea-plan-out').innerHTML = `<p>Цель: <b>${plan.targetTest} тестовых баллов</b> (≈ ${ballySlovo(plan.targetPrimary)} первичных). До экзамена ориентировочно ${plan.weeks} нед.</p>`
      + (plan.priority.length ? `<p>Потенциал роста по неотмеченным номерам: <b>+${ballySlovo(plan.potentialGain)}</b>. Начните с самых дорогих заданий:</p><ul>${prioHtml}</ul>` : '<p>Все номера отмечены как освоенные – решайте полные варианты по таймеру.</p>')
      + `<div class="sk-shirokaya"><table class="sheets"><thead><tr><th>Неделя</th><th>Темы</th></tr></thead><tbody>${calHtml}</tbody></table></div>`;
  }

  function resetVariant(list) {
    variantTasks = list;
    answers = variantTasks.map(() => '');
    checked = variantTasks.map(() => false);
    scores = variantTasks.map(() => 0);
    timerSec = META.writtenMinutes * 60;
    const tv = q('#ea-timer-val');
    if (tv) tv.textContent = fmtTime(timerSec);
    renderVariant();
  }

  // Навигация вкладок
  q('#ea-tab-variant').onclick = () => { activeTab = 'variant'; renderTabs(); };
  q('#ea-tab-train').onclick = () => { activeTab = 'train'; renderTabs(); renderTrain(); };
  q('#ea-tab-plan').onclick = () => { activeTab = 'plan'; renderTabs(); renderPlan(); };

  // Выбор варианта и сбор нового
  q('#ea-variant-sel').onchange = (e) => {
    schitaem('egeang');
    resetVariant(gotovyyVariant(Number(e.target.value)));
  };
  q('#ea-new-variant').onclick = () => {
    schitaem('egeang');
    seedCounter += 1;
    resetVariant(sobratVariant(seedCounter * 37));
  };

  // Таймер
  q('#ea-timer-toggle').onchange = (e) => {
    timerOn = e.target.checked;
    startTimer();
  };

  // Проверить весь вариант
  q('#ea-check-all').onclick = () => {
    schitaem('egeang');
    variantTasks.forEach((t, idx) => {
      checked[idx] = true;
      if (t.part === 1) scores[idx] = proveritOtvet(t, answers[idx]).bally;
    });
    renderVariant();
    q('#ea-summary').scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  // Делегирование событий внутри #egeang
  root.addEventListener('click', (e) => {
    const optBtn = e.target.closest('.egang-opt-btn');
    if (optBtn) {
      schitaem('egeang');
      const scope = optBtn.dataset.scope;
      const idx = Number(optBtn.dataset.idx);
      const val = optBtn.dataset.val;
      if (scope === 'v') {
        answers[idx] = val;
        renderVariant();
      } else {
        trainAns = val;
        renderTrain();
      }
      return;
    }
    const chkBtn = e.target.closest('.egang-check-one');
    if (chkBtn) {
      schitaem('egeang');
      const scope = chkBtn.dataset.scope;
      const idx = Number(chkBtn.dataset.idx);
      if (scope === 'v') {
        checked[idx] = true;
        const t = variantTasks[idx];
        if (t.part === 1) scores[idx] = proveritOtvet(t, answers[idx]).bally;
        renderVariant();
      } else {
        const pool = zadaniyaPoTipu(trainType);
        const t = pool[trainIdx % pool.length];
        if (!trainChecked && t.part === 1) {
          const res = proveritOtvet(t, trainAns);
          trainTotal += 1;
          if (res.ok) trainOk += 1;
        }
        trainChecked = true;
        renderTrain();
      }
    }
  });

  root.addEventListener('input', (e) => {
    const el = e.target;
    if (el.matches('.egang-input, .egang-area')) {
      schitaem('egeang');
      const scope = el.dataset.scope;
      const idx = Number(el.dataset.idx);
      if (scope === 'v') {
        answers[idx] = el.value;
        const t = variantTasks[idx];
        const wcEl = q(`#ea-wc-v-${idx}`);
        if (wcEl && (t.type === '37' || t.type === '38')) {
          wcEl.textContent = wordRangeNote(t, podschetSlov(el.value));
        }
      } else {
        trainAns = el.value;
        const pool = zadaniyaPoTipu(trainType);
        const t = pool[trainIdx % pool.length];
        const wcEl = q(`#ea-wc-t-${idx}`);
        if (wcEl && (t.type === '37' || t.type === '38')) {
          wcEl.textContent = wordRangeNote(t, podschetSlov(el.value));
        }
      }
      return;
    }
    if (el.matches('.egang-score-in')) {
      schitaem('egeang');
      const scope = el.dataset.scope;
      const idx = Number(el.dataset.idx);
      if (scope === 'v') {
        const max = variantTasks[idx].maxPoints;
        const v = Math.max(0, Math.min(max, Math.round(Number(el.value) || 0)));
        scores[idx] = v;
        renderSummary();
      }
    }
  });

  // Тренажёр
  q('#ea-train-sel').onchange = (e) => {
    schitaem('egeang');
    trainType = e.target.value;
    trainIdx = 0;
    trainChecked = false;
    trainAns = '';
    renderTrain();
  };
  q('#ea-train-next').onclick = () => {
    schitaem('egeang');
    trainIdx += 1;
    trainChecked = false;
    trainAns = '';
    renderTrain();
  };

  // План
  q('#ea-target').onchange = () => { schitaem('egeang'); renderPlan(); };
  q('#ea-date').onchange = () => { schitaem('egeang'); renderPlan(); };
  q('#ea-pane-plan').addEventListener('change', (e) => {
    if (e.target.matches('.egang-topic-chk')) { schitaem('egeang'); renderPlan(); }
  });

  renderTabs();
  renderVariant();
  renderPlan();
  gotovo('egeang');
}
