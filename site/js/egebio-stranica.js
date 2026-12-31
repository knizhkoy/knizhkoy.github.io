// Интерактивная страница «ЕГЭ по биологии 2027».
import {
  META, SCALE_2026, STRUCTURE, TYPE_ORDER, VARIANTS, WEEKLY_PLAN,
  ballySlovo, esc, gotovyyVariant, ocenkaPoBallam, podgotovkaPoTemam,
  proveritOtvet, sklonenie, sobratVariant, summaBallov, svgZadaniya,
  testovyyBall, zadaniyaPoTipu,
} from './engine/egebio.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('egebio');
if (root) {
  let counted = false;
  const ping = () => {
    if (!counted) {
      counted = true;
      schitaem('egebio');
    }
  };

  /* ---------- Перевод баллов (виден сразу при открытии) ---------- */
  const primInput = document.getElementById('eb-prim');
  const primOut = document.getElementById('eb-prim-out');
  function renderScaleCalc() {
    if (!primInput || !primOut) return;
    const raw = String(primInput.value ?? '').trim().replace(',', '.');
    if (raw === '') {
      primOut.innerHTML = 'Введите первичный балл от 0 до 57.';
      return;
    }
    const val = Number(raw);
    if (!Number.isFinite(val) || !Number.isInteger(val) || val < 0 || val > META.maxPoints) {
      primOut.innerHTML = `Укажите целое число от 0 до ${META.maxPoints}.`;
      return;
    }
    const test = testovyyBall(val);
    const grade = ocenkaPoBallam(val);
    const status = test >= META.minScoreMinobrnauki2026
      ? 'Выше порога вузов Минобрнауки (40) и порога Рособрнадзора (36).'
      : test >= META.minScoreRosobrnadzor
        ? 'Выше минимального порога Рособрнадзора (36), но ниже порога вузов Минобрнауки (40).'
        : 'Ниже минимального порога (36 тестовых баллов).';
    primOut.innerHTML = `<p class="sk-itogo">${val} перв. → ${test} тестовых ${sklonenie(test, 'балл', 'балла', 'баллов')}</p><p>Ориентировочная школьная отметка: «${grade}». ${status} Шкала приведена по 2026 году (на 2027 год ещё не утверждена).</p>`;
  }
  if (primInput) {
    primInput.addEventListener('input', () => { ping(); renderScaleCalc(); });
    renderScaleCalc();
  }

  /* ---------- Помощник 1: Решить вариант онлайн ---------- */
  const varSelect = document.getElementById('eb-var-sel');
  const varNewBtn = document.getElementById('eb-var-new');
  const varBox = document.getElementById('eb-var-box');
  const varCheckBtn = document.getElementById('eb-var-check');
  const varSummary = document.getElementById('eb-var-summary');
  const timerToggle = document.getElementById('eb-timer-on');
  const timerEl = document.getElementById('eb-timer');

  let currentVariant = gotovyyVariant(0);
  let seedCounter = 10;
  let timerId = null;
  let secondsLeft = META.minutes * 60;
  let variantAnswers = {};
  let variantSelf = {};
  let checkedSet = new Set();

  function formatTime(sec) {
    const s = Math.max(0, sec);
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    return `${h}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function updateTimerDisplay() {
    if (timerEl) timerEl.textContent = formatTime(secondsLeft);
  }

  if (timerToggle) {
    timerToggle.checked = false;
    timerToggle.addEventListener('change', () => {
      ping();
      if (timerToggle.checked) {
        if (!timerId) {
          timerId = setInterval(() => {
            secondsLeft = Math.max(0, secondsLeft - 1);
            updateTimerDisplay();
            if (secondsLeft === 0) {
              clearInterval(timerId);
              timerId = null;
            }
          }, 1000);
        }
      } else if (timerId) {
        clearInterval(timerId);
        timerId = null;
      }
    });
    updateTimerDisplay();
  }

  function taskHtml(t, prefix, showSelfControls = true) {
    const svg = t.svgType ? `<div class="egbio-svg">${svgZadaniya(t)}</div>` : '';
    const opts = t.options
      ? `<ol class="egbio-options">${t.options.map((o) => `<li>${esc(o)}</li>`).join('')}</ol>`
      : '';
    const head = `<div class="egbio-task-head"><span>Задание ${esc(t.type)}</span><span class="egbio-badge">${ballySlovo(t.maxPoints)} · уровень ${esc(t.level)}</span></div>`;
    let controls = '';
    if (t.auto) {
      const val = esc(variantAnswers[t.id] ?? '');
      controls = `<label class="egbio-field-label" for="${prefix}-in-${t.id}">Ваш ответ</label>`
        + `<div class="egbio-controls">`
        + `<input id="${prefix}-in-${t.id}" class="egbio-input" type="text" data-tid="${t.id}" value="${val}" autocomplete="off" spellcheck="false" placeholder="Ответ">`
        + `<button type="button" class="btn" data-hint="${t.id}">Подсказка</button>`
        + `<button type="button" class="btn" data-check-one="${t.id}">Проверить</button>`
        + `</div>`;
    } else if (showSelfControls) {
      const cur = Number(variantSelf[t.id] ?? 0);
      controls = `<div class="egbio-controls">`
        + `<button type="button" class="btn" data-hint="${t.id}">Подсказка</button>`
        + `<button type="button" class="btn" data-show-ans="${t.id}">Образец и критерии</button>`
        + `</div>`
        + `<label class="egbio-field-label" for="${prefix}-self-${t.id}">Самооценка (0–${t.maxPoints})</label>`
        + `<select id="${prefix}-self-${t.id}" class="egbio-input" data-self="${t.id}">`
        + Array.from({ length: t.maxPoints + 1 }, (_, k) => `<option value="${k}"${k === cur ? ' selected' : ''}>${ballySlovo(k)}</option>`).join('')
        + `</select>`;
    } else {
      controls = `<div class="egbio-controls">`
        + `<button type="button" class="btn" data-hint="${t.id}">Подсказка</button>`
        + `<button type="button" class="btn" data-show-ans="${t.id}">Образец и критерии</button>`
        + `</div>`;
    }
    return `<div class="egbio-task" id="${prefix}-card-${t.id}">`
      + head
      + `<p class="egbio-prompt">${esc(t.prompt)}</p>`
      + svg
      + opts
      + controls
      + `<div id="${prefix}-hint-${t.id}" hidden class="egbio-hint-box"></div>`
      + `<div id="${prefix}-res-${t.id}" hidden></div>`
      + `</div>`;
  }

  function renderResultBox(box, t, res) {
    if (!box) return;
    box.hidden = false;
    if (t.auto) {
      const cls = res.status === 'full' ? 'egbio-res-ok' : res.status === 'partial' ? 'egbio-res-part' : 'egbio-res-bad';
      const label = res.status === 'full' ? 'Верно' : res.status === 'partial' ? 'Частично верно' : 'Неверно';
      box.className = cls;
      box.innerHTML = `<p><strong>${label}:</strong> ${ballySlovo(res.points)} из ${res.maxPoints}. Правильный ответ: <strong>${esc(t.displayAnswer)}</strong>.</p>`
        + `<ol class="sk-shagi">${t.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>`
        + `<p><em>Основание:</em> ${esc(t.fakt)}</p>`;
    } else {
      box.className = 'egbio-hint-box';
      box.innerHTML = `<p><strong>Образец ответа:</strong> ${esc(t.displayAnswer)}</p>`
        + `<p><strong>Критерии оценивания (макс. ${ballySlovo(t.maxPoints)}):</strong></p>`
        + `<ol class="sk-shagi">${(t.criteria ?? t.steps).map((s) => `<li>${esc(s)}</li>`).join('')}</ol>`
        + `<p><em>Основание:</em> ${esc(t.fakt)}</p>`;
    }
  }

  function renderVariantSummary() {
    if (!varSummary) return;
    if (checkedSet.size === 0) {
      varSummary.hidden = true;
      varSummary.innerHTML = '';
      return;
    }
    const allAutoChecked = currentVariant.filter((t) => t.auto).every((t) => checkedSet.has(t.id));
    const sum = summaBallov(currentVariant, variantAnswers, variantSelf);
    varSummary.hidden = false;
    const gradeLine = allAutoChecked
      ? `<p>Ориентировочный тестовый балл (по шкале 2026 года): <strong>${sum.testScore}</strong> из 100, школьная отметка: «${ocenkaPoBallam(sum.total)}».</p>`
      : `<p>Проверено заданий части 1: ${currentVariant.filter((t) => t.auto && checkedSet.has(t.id)).length} из ${META.part1Count}. Отметка появится после проверки всей части 1.</p>`;
    const errors = sum.details.filter((d) => d.part === 1 && checkedSet.has(d.id) && d.points < d.maxPoints);
    const errLine = errors.length
      ? `<p>Ошибки или неполные баллы в номерах: ${errors.map((e) => `№ ${e.type} (${e.points}/${e.maxPoints})`).join(', ')}.</p>`
      : (allAutoChecked ? '<p>В первой части ошибок нет.</p>' : '');
    varSummary.innerHTML = `<p class="sk-itogo">Итог: ${sum.total} из ${sum.max} первичных (часть 1: ${sum.part1}, часть 2 по самооценке: ${sum.part2}).</p>${gradeLine}${errLine}`;
  }

  function renderVariant() {
    if (!varBox) return;
    varBox.innerHTML = currentVariant.map((t) => taskHtml(t, 'eb-v')).join('');
    renderVariantSummary();
  }

  if (varBox) {
    varBox.addEventListener('input', (e) => {
      const tid = e.target.getAttribute('data-tid');
      if (tid) {
        ping();
        variantAnswers[tid] = e.target.value;
      }
    });
    varBox.addEventListener('change', (e) => {
      const sid = e.target.getAttribute('data-self');
      if (sid) {
        ping();
        variantSelf[sid] = Number(e.target.value);
        checkedSet.add(sid);
        renderVariantSummary();
      }
    });
    varBox.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      ping();
      const hid = btn.getAttribute('data-hint');
      if (hid) {
        const t = currentVariant.find((x) => x.id === hid);
        const box = document.getElementById(`eb-v-hint-${hid}`);
        if (t && box) {
          box.hidden = !box.hidden;
          box.textContent = `Подсказка: ${t.hint}`;
        }
        return;
      }
      const cid = btn.getAttribute('data-check-one');
      if (cid) {
        const t = currentVariant.find((x) => x.id === cid);
        if (!t) return;
        const inp = document.getElementById(`eb-v-in-${cid}`);
        if (inp) variantAnswers[cid] = inp.value;
        checkedSet.add(cid);
        renderResultBox(document.getElementById(`eb-v-res-${cid}`), t, proveritOtvet(t, variantAnswers[cid] ?? ''));
        renderVariantSummary();
        return;
      }
      const aid = btn.getAttribute('data-show-ans');
      if (aid) {
        const t = currentVariant.find((x) => x.id === aid);
        if (!t) return;
        checkedSet.add(aid);
        renderResultBox(document.getElementById(`eb-v-res-${aid}`), t, { status: 'self' });
        renderVariantSummary();
      }
    });
  }

  if (varSelect) {
    varSelect.addEventListener('change', () => {
      ping();
      currentVariant = gotovyyVariant(Number(varSelect.value));
      variantAnswers = {};
      variantSelf = {};
      checkedSet = new Set();
      secondsLeft = META.minutes * 60;
      updateTimerDisplay();
      renderVariant();
    });
  }

  if (varNewBtn) {
    varNewBtn.addEventListener('click', () => {
      ping();
      seedCounter += 17;
      currentVariant = sobratVariant(seedCounter);
      variantAnswers = {};
      variantSelf = {};
      checkedSet = new Set();
      secondsLeft = META.minutes * 60;
      updateTimerDisplay();
      renderVariant();
    });
  }

  if (varCheckBtn) {
    varCheckBtn.addEventListener('click', () => {
      ping();
      currentVariant.forEach((t) => {
        if (t.auto) {
          const inp = document.getElementById(`eb-v-in-${t.id}`);
          if (inp) variantAnswers[t.id] = inp.value;
          checkedSet.add(t.id);
          renderResultBox(document.getElementById(`eb-v-res-${t.id}`), t, proveritOtvet(t, variantAnswers[t.id] ?? ''));
        }
      });
      renderVariantSummary();
    });
  }

  renderVariant();

  /* ---------- Помощник 2: Тренировать один номер ---------- */
  const trSel = document.getElementById('eb-tr-num');
  const trNextBtn = document.getElementById('eb-tr-next');
  const trBox = document.getElementById('eb-tr-box');
  const trStat = document.getElementById('eb-tr-stat');
  let trIndex = 0;
  let trOk = 0;
  let trPart = 0;
  let trTotal = 0;
  let trCurTask = null;

  function renderTrainer() {
    if (!trBox || !trSel) return;
    const pool = zadaniyaPoTipu(trSel.value);
    if (!pool.length) return;
    trCurTask = pool[trIndex % pool.length];
    trBox.innerHTML = taskHtml(trCurTask, 'eb-t', false);
    if (trStat) {
      trStat.textContent = trTotal
        ? `Решено: ${trTotal}. Полный балл: ${trOk}, частичный: ${trPart}.`
        : 'Выберите номер и начните тренировку.';
    }
  }

  if (trSel) {
    trSel.addEventListener('change', () => {
      ping();
      trIndex = 0;
      trOk = 0;
      trPart = 0;
      trTotal = 0;
      renderTrainer();
    });
  }
  if (trNextBtn) {
    trNextBtn.addEventListener('click', () => {
      ping();
      trIndex += 1;
      renderTrainer();
    });
  }
  if (trBox) {
    trBox.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn || !trCurTask) return;
      ping();
      if (btn.getAttribute('data-hint')) {
        const box = document.getElementById(`eb-t-hint-${trCurTask.id}`);
        if (box) {
          box.hidden = !box.hidden;
          box.textContent = `Подсказка: ${trCurTask.hint}`;
        }
      } else if (btn.getAttribute('data-check-one')) {
        const inp = document.getElementById(`eb-t-in-${trCurTask.id}`);
        const res = proveritOtvet(trCurTask, inp ? inp.value : '');
        trTotal += 1;
        if (res.status === 'full') trOk += 1;
        else if (res.status === 'partial') trPart += 1;
        renderResultBox(document.getElementById(`eb-t-res-${trCurTask.id}`), trCurTask, res);
        if (trStat) trStat.textContent = `Решено: ${trTotal}. Полный балл: ${trOk}, частичный: ${trPart}.`;
      } else if (btn.getAttribute('data-show-ans')) {
        renderResultBox(document.getElementById(`eb-t-res-${trCurTask.id}`), trCurTask, { status: 'self' });
      }
    });
  }
  renderTrainer();

  /* ---------- Помощник 3: Мой план ---------- */
  const plTarget = document.getElementById('eb-pl-target');
  const plOut = document.getElementById('eb-pl-out');
  const plChecks = root.querySelectorAll('input[name="eb-pl-weak"]');

  function renderPlan() {
    if (!plOut || !plTarget) return;
    const target = Number(plTarget.value) || 70;
    const weak = [...plChecks].filter((c) => c.checked).map((c) => c.value);
    const plan = podgotovkaPoTemam(target, weak);
    const top = plan.order.slice(0, 6);
    plOut.innerHTML = `<p>Для цели <strong>${plan.targetTest} тестовых</strong> баллов нужно примерно <strong>${plan.neededPrimary} из ${META.maxPoints}</strong> первичных баллов (по шкале 2026 года).</p>`
      + `<p><strong>С каких номеров начать:</strong></p>`
      + `<ol class="egbio-plan-list">${top.map((it) => `<li>№ ${it.num} (${ballySlovo(it.pts)}) – ${esc(it.topic)}</li>`).join('')}</ol>`
      + `<p>Распечатать календарь по неделям можно в разделе <a href="#listy">«Листы для печати»</a>.</p>`;
  }

  if (plTarget) {
    plTarget.addEventListener('change', () => { ping(); renderPlan(); });
    plChecks.forEach((c) => c.addEventListener('change', () => { ping(); renderPlan(); }));
    renderPlan();
  }

  gotovo('egebio');
}
