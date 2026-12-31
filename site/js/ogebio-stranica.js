// Страница «ОГЭ по биологии 2027»: 3 помощника внутри #ogebio.
// Введённое никуда не отправляется и не сохраняется.
import { FOOD_TABLE, META, STRUCTURE, TYPE_ORDER } from './engine/ogebio-dannye.js';
import {
  ballySlovo,
  esc,
  gotovyyVariant,
  itogVariantBally,
  ocenkaPoBallam,
  planPodgotovki,
  proveritOtvet,
  schitatRacion,
  sobratVariant,
  svgZadaniya,
  zadaniyaPoTipu,
} from './engine/ogebio.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('ogebio');
if (root) {
  let started = false;
  const markStart = () => {
    if (!started) {
      started = true;
      schitaem('ogebio');
    }
  };

  // ---------- Вкладки ----------
  const tabBtns = [...root.querySelectorAll('[data-ob-tab]')];
  const panels = [...root.querySelectorAll('[data-ob-panel]')];
  function showTab(name) {
    tabBtns.forEach((b) => b.classList.toggle('active', b.dataset.obTab === name));
    panels.forEach((p) => p.classList.toggle('ogbiv-hidden', p.dataset.obPanel !== name));
  }
  tabBtns.forEach((b) => b.addEventListener('click', () => {
    markStart();
    showTab(b.dataset.obTab);
  }));

  // ---------- Помощник 1: Вариант онлайн ----------
  const selVar = document.getElementById('ob-var-select');
  const btnNew = document.getElementById('ob-var-new');
  const btnCheckAll = document.getElementById('ob-check-all');
  const chkTimer = document.getElementById('ob-timer-on');
  const elTimer = document.getElementById('ob-timer-val');
  const elSummary = document.getElementById('ob-var-summary');
  const elList = document.getElementById('ob-var-list');

  let curTasks = gotovyyVariant(0);
  let curScores = curTasks.map(() => 0);
  let curChecked = curTasks.map(() => false);
  let timerId = null;
  let secondsLeft = META.durationMin * 60;

  function fmtTime(sec) {
    const s = Math.max(0, sec);
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    return `${h}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function updateTimerUI() {
    if (!elTimer) return;
    if (!chkTimer?.checked) {
      elTimer.textContent = 'Таймер выключен';
      return;
    }
    elTimer.textContent = `Осталось: ${fmtTime(secondsLeft)}`;
  }

  function toggleTimer() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
    if (chkTimer?.checked) {
      timerId = setInterval(() => {
        if (secondsLeft > 0) secondsLeft -= 1;
        updateTimerUI();
      }, 1000);
    }
    updateTimerUI();
  }

  function updateSummary() {
    if (!elSummary) return;
    const anyChecked = curChecked.some(Boolean);
    if (!anyChecked) {
      elSummary.innerHTML = `<p class="ogbiv-score">Проверено: 0 из ${curTasks.length}</p><p>Решите задания и нажмите «Проверить». Отметка появится, когда будут проверены все 26 заданий.</p>`;
      return;
    }
    const pts = itogVariantBally(curTasks, curScores);
    const grade = ocenkaPoBallam(pts);
    const cnt = curChecked.filter(Boolean).length;
    const vse = cnt === curTasks.length;
    elSummary.innerHTML = `<p class="ogbiv-score">${ballySlovo(pts)} из ${META.maxPoints}${vse ? ` · отметка «${grade}»` : ''}</p><p>Проверено заданий: ${cnt} из ${curTasks.length}. ${vse ? `Шкала ${META.scaleYear} года: на 2027 год она ещё не утверждена.` : 'Отметка появится, когда будут проверены все. Для части 2 откройте образец и выберите балл.'}</p>`;
  }

  function renderVariant() {
    if (!elList) return;
    elList.innerHTML = curTasks.map((t, i) => {
      const svg = svgZadaniya(t);
      const opts = t.options
        ? `<ol class="ogbiv-opts">${t.options.map((o) => `<li>${esc(o)}</li>`).join('')}</ol>`
        : '';
      if (t.auto) {
        return `<article class="ogbiv-card" data-idx="${i}">
          <div class="ogbiv-head"><span>№ ${t.type}. ${esc(t.topic)}</span><span class="ogbiv-pts">${ballySlovo(t.points)}</span></div>
          <div class="ogbiv-prompt">${esc(t.prompt)}</div>
          ${svg}${opts}
          <div class="ogbiv-input-row">
            <input type="text" id="ob-ans-${i}" placeholder="${t.options ? 'Номер ответа (1–4)' : 'Ваш ответ'}" aria-label="Ответ на задание ${t.type}">
            <button type="button" class="btn" data-ob-chk="${i}">Проверить</button>
          </div>
          <div id="ob-res-${i}" class="ogbiv-res ogbiv-hidden"></div>
          <details class="ogbiv-det"><summary>Подсказка</summary><p>${esc(t.hint)}</p></details>
        </article>`;
      }
      const crit = (t.criteria || []).map((c) => `<li>${esc(c)}</li>`).join('');
      const selOpts = Array.from({ length: t.points + 1 }, (_, k) => `<option value="${k}">${ballySlovo(k)}</option>`).join('');
      return `<article class="ogbiv-card" data-idx="${i}">
        <div class="ogbiv-head"><span>№ ${t.type}. ${esc(t.topic)} (часть 2)</span><span class="ogbiv-pts">до ${ballySlovo(t.points)}</span></div>
        <div class="ogbiv-prompt">${esc(t.prompt)}</div>
        ${svg}
        <p class="hint">Развёрнутый ответ программа не проверяет: сравните своё решение с образцом и выберите балл.</p>
        <div class="ogbiv-input-row">
          <label class="ogbiv-check">Самооценка: <select id="ob-self-${i}" data-ob-self="${i}">${selOpts}</select></label>
        </div>
        <details class="ogbiv-det"><summary>Образец ответа и критерии</summary><p>${esc(t.displayAnswer)}</p><ul>${crit}</ul></details>
      </article>`;
    }).join('');
    curScores = curTasks.map(() => 0);
    curChecked = curTasks.map(() => false);
    updateSummary();
  }

  function checkOne(i) {
    const t = curTasks[i];
    const inp = document.getElementById(`ob-ans-${i}`);
    const out = document.getElementById(`ob-res-${i}`);
    if (!t || !inp || !out) return;
    const r = proveritOtvet(t, inp.value);
    if (!r.pusto) curChecked[i] = true;
    curScores[i] = r.bally;
    out.classList.remove('ogbiv-hidden', 'ogbiv-ok', 'ogbiv-err', 'ogbiv-info');
    if (r.pusto) {
      out.classList.add('ogbiv-info');
      out.textContent = 'Введите ответ перед проверкой.';
    } else if (r.verno) {
      out.classList.add('ogbiv-ok');
      out.textContent = `Верно! +${ballySlovo(r.bally)}. ${t.steps}`;
    } else {
      out.classList.add('ogbiv-err');
      out.textContent = `${r.bally ? `Одна ошибка: ${ballySlovo(r.bally)} из ${t.points}.` : 'Неверно.'} Правильный ответ: ${t.displayAnswer}. ${t.steps}`;
    }
    updateSummary();
  }

  elList?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-ob-chk]');
    if (!btn) return;
    markStart();
    checkOne(Number(btn.dataset.obChk));
  });

  elList?.addEventListener('change', (e) => {
    const sel = e.target.closest('[data-ob-self]');
    if (!sel) return;
    markStart();
    const i = Number(sel.dataset.obSelf);
    curChecked[i] = true;
    curScores[i] = Number(sel.value) || 0;
    updateSummary();
  });

  selVar?.addEventListener('change', () => {
    markStart();
    curTasks = gotovyyVariant(Number(selVar.value) || 0);
    secondsLeft = META.durationMin * 60;
    updateTimerUI();
    renderVariant();
  });

  btnNew?.addEventListener('click', () => {
    markStart();
    curTasks = sobratVariant();
    secondsLeft = META.durationMin * 60;
    updateTimerUI();
    renderVariant();
  });

  btnCheckAll?.addEventListener('click', () => {
    markStart();
    curTasks.forEach((t, i) => {
      if (t.auto) checkOne(i);
    });
  });

  chkTimer?.addEventListener('change', () => {
    markStart();
    toggleTimer();
  });

  renderVariant();
  updateTimerUI();

  // ---------- Помощник 2: Тренировать один номер ----------
  const trType = document.getElementById('ob-tr-type');
  const trCard = document.getElementById('ob-tr-card');
  const trStat = document.getElementById('ob-tr-stat');
  let trPool = [];
  let trPos = 0;
  let trDone = 0;
  let trOk = 0;

  function renderTrainer() {
    if (!trCard || !trType) return;
    const tp = trType.value || '1';
    if (!trPool.length || trPool[0].type !== tp) {
      trPool = zadaniyaPoTipu(tp);
      trPos = 0;
    }
    const t = trPool[trPos % trPool.length];
    const svg = svgZadaniya(t);
    const opts = t.options
      ? `<ol class="ogbiv-opts">${t.options.map((o) => `<li>${esc(o)}</li>`).join('')}</ol>`
      : '';
    trCard.innerHTML = `<article class="ogbiv-card">
      <div class="ogbiv-head"><span>№ ${t.type}. ${esc(t.topic)}</span><span class="ogbiv-pts">${ballySlovo(t.points)}</span></div>
      <div class="ogbiv-prompt">${esc(t.prompt)}</div>
      ${svg}${opts}
      <div class="ogbiv-input-row">
        <input type="text" id="ob-tr-ans" placeholder="${t.options ? 'Номер ответа (1–4)' : 'Ваш ответ'}" aria-label="Ответ в тренажёре">
        <button type="button" class="btn primary" id="ob-tr-chk">Проверить</button>
        <button type="button" class="btn" id="ob-tr-next">Следующее</button>
      </div>
      <div id="ob-tr-res" class="ogbiv-res ogbiv-hidden"></div>
      <details class="ogbiv-det"><summary>Подсказка</summary><p>${esc(t.hint)}</p></details>
    </article>`;
    if (trStat) {
      const share = trDone ? ` (верно ${Math.round((trOk / trDone) * 100)}%)` : '';
      trStat.textContent = `Решено: ${trDone}, верно: ${trOk}${share}`;
    }
  }

  trType?.addEventListener('change', () => {
    markStart();
    trPool = zadaniyaPoTipu(trType.value);
    trPos = 0;
    renderTrainer();
  });

  trCard?.addEventListener('click', (e) => {
    if (e.target.closest('#ob-tr-next')) {
      markStart();
      trPos += 1;
      renderTrainer();
      return;
    }
    if (e.target.closest('#ob-tr-chk')) {
      markStart();
      const inp = document.getElementById('ob-tr-ans');
      const out = document.getElementById('ob-tr-res');
      const t = trPool[trPos % trPool.length];
      if (!t || !inp || !out) return;
      const r = proveritOtvet(t, inp.value);
      out.classList.remove('ogbiv-hidden', 'ogbiv-ok', 'ogbiv-err', 'ogbiv-info');
      if (r.pusto) {
        out.classList.add('ogbiv-info');
        out.textContent = 'Введите ответ.';
        return;
      }
      trDone += 1;
      if (r.verno) {
        trOk += 1;
        out.classList.add('ogbiv-ok');
        out.textContent = `Верно! ${t.steps}`;
      } else {
        out.classList.add('ogbiv-err');
        out.textContent = `${r.bally ? `Одна ошибка: ${ballySlovo(r.bally)} из ${t.points}.` : 'Неверно.'} Ответ: ${t.displayAnswer}. ${t.steps}`;
      }
      if (trStat) {
        const share = trDone ? ` (верно ${Math.round((trOk / trDone) * 100)}%)` : '';
        trStat.textContent = `Решено: ${trDone}, верно: ${trOk}${share}`;
      }
    }
  });

  renderTrainer();

  // ---------- Помощник 3: Мой план ----------
  const plGoal = document.getElementById('ob-plan-goal');
  const plKnownWrap = document.getElementById('ob-plan-known');
  const plOut = document.getElementById('ob-plan-out');
  const plPdfBtn = document.getElementById('ob-plan-pdf');

  function getKnownTypes() {
    if (!plKnownWrap) return [];
    return [...plKnownWrap.querySelectorAll('input[type="checkbox"]:checked')].map((x) => x.value);
  }

  function renderPlan() {
    if (!plOut || !plGoal) return;
    const plan = planPodgotovki(plGoal.value, getKnownTypes());
    const prio = plan.priority.length
      ? `<ol>${plan.priority.map((x) => `<li>№ ${x.num} (${esc(x.topic)}) – ${ballySlovo(x.pts)}</li>`).join('')}</ol>`
      : '<p>Все выбранные цели уже перекрыты.</p>';
    const rows = plan.weeks.map(([w, nums, topics, pts]) => `<tr><td>Нед. ${w}</td><td>${esc(nums)}</td><td>${esc(topics)}</td><td>${esc(pts)}</td></tr>`).join('');
    plOut.innerHTML = `<div class="ogbiv-summary">
      <p class="ogbiv-score">Цель: ${esc(plan.goalLabel)} (нужно ${plan.need} б.)</p>
      <p>Сейчас отмечено: ${ballySlovo(plan.currentPoints)}. Не хватает: ${ballySlovo(plan.gap)}. Приоритетный набор даст до ${ballySlovo(plan.gain)}.</p>
    </div>
    <h3>Какие номера учить первыми</h3>${prio}
    <h3>Календарь по неделям</h3>
    <div class="sk-shirokaya" tabindex="0" role="region" aria-label="Календарь по неделям"><table class="sheets"><thead><tr><th>Неделя</th><th>Номера</th><th>Темы</th><th>Баллы</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }

  plGoal?.addEventListener('change', () => {
    markStart();
    renderPlan();
  });
  plKnownWrap?.addEventListener('change', () => {
    markStart();
    renderPlan();
  });
  renderPlan();

  plPdfBtn?.addEventListener('click', async () => {
    markStart();
    try {
      const { listyPdf } = await import('./engine/list-pdf.js');
      const [reg, bold] = await Promise.all([
        fetch('../../fonts/PTSans-Regular.ttf').then((r) => r.arrayBuffer()),
        fetch('../../fonts/PTSans-Bold.ttf').then((r) => r.arrayBuffer()),
      ]);
      const plan = planPodgotovki(plGoal?.value || '4', getKnownTypes());
      const lines = [
        { t: 'План подготовки: ОГЭ по биологии 2027', x: 105, y: 20, size: 6.4, zhirno: true },
        { t: `Цель: ${plan.goalLabel} (${plan.need} баллов)`, x: 14, y: 34, size: 4.5, sleva: true },
        { t: `Отмечено сейчас: ${plan.currentPoints} б. | Не хватает: ${plan.gap} б.`, x: 14, y: 42, size: 4.2, sleva: true },
        { t: 'Первые номера для разбора:', x: 14, y: 54, size: 4.5, sleva: true, zhirno: true },
        ...plan.priority.slice(0, 8).map((item, i) => ({
          t: `${i + 1}. Номер ${item.num} (${item.topic}) – ${ballySlovo(item.pts)}`,
          x: 16,
          y: 62 + i * 8,
          size: 4.0,
          sleva: true,
        })),
        { t: 'Календарь на 8 недель:', x: 14, y: 138, size: 4.5, sleva: true, zhirno: true },
        ...plan.weeks.map(([w, nums, topics, pts], i) => ({
          t: `Неделя ${w}: ${nums} – ${topics} (${pts})`,
          x: 16,
          y: 146 + i * 8.5,
          size: 3.9,
          sleva: true,
        })),
      ];
      const bytes = await listyPdf([lines], [new Uint8Array(reg), new Uint8Array(bold)], 'План подготовки к ОГЭ по биологии');
      const blob = new Blob([bytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'plan-oge-biologiya.pdf';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      // Без сети или вне сайта: подсказка словами
      if (plOut) {
        const note = document.createElement('p');
        note.className = 'ogbiv-res ogbiv-info';
        note.textContent = 'Не удалось собрать PDF. Откройте страницу на сайте и повторите попытку.';
        plOut.prepend(note);
      }
    }
  });

  // ---------- Расчёт рациона (помощник к заданию 26) ----------
  const racBox = document.getElementById('ob-racion-list');
  const racOut = document.getElementById('ob-racion-out');
  function updateRacion() {
    if (!racBox || !racOut) return;
    const idxs = [...racBox.querySelectorAll('input[type="checkbox"]:checked')].map((x) => Number(x.value));
    const res = schitatRacion(idxs);
    if (!idxs.length) {
      racOut.textContent = 'Отметьте блюда из меню, чтобы увидеть сумму калорий и БЖУ.';
      return;
    }
    racOut.innerHTML = `<strong>${res.kcal} ккал</strong> · Белки: ${res.protein} г · Жиры: ${res.fat} г · Углеводы: ${res.carb} г`;
  }
  racBox?.addEventListener('change', () => {
    markStart();
    updateRacion();
  });
  updateRacion();

  // Наполнение списка номеров для отметки (если пуст)
  if (plKnownWrap && !plKnownWrap.children.length) {
    plKnownWrap.innerHTML = STRUCTURE.map(([num, , pts]) => `<div class="ogbiv-grid-item"><label class="ogbiv-check"><input type="checkbox" value="${num}">№ ${num} (${pts} б.)</label></div>`).join('');
  }
  if (trType && !trType.children.length) {
    trType.innerHTML = TYPE_ORDER.slice(0, 21).map((tp) => `<option value="${tp}">№ ${tp}</option>`).join('');
  }
  if (racBox && !racBox.children.length) {
    racBox.innerHTML = FOOD_TABLE.map((row, idx) => `<label class="ogbiv-check"><input type="checkbox" value="${idx}">${esc(row.name)} – ${row.kcal} ккал</label>`).join('');
  }

  gotovo('ogebio');
}
