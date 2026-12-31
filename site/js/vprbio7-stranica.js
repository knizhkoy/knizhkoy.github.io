// Страница «ВПР по биологии 7 класс»: три помощника внутри #vprbio7.
import { META, TYPE_ORDER, WEEKLY_PLAN } from './engine/vprbio7-dannye.js';
import {
  ballySlovo, esc, gotovyyVariant, itogChasti, itogVariantBally,
  ocenkaPoBallam, podgotovkaPoTemam, proveritOtvet, sklonenie,
  sobratVariant, svgZadaniya, zadaniyaPoTipu, zagolovokTipa,
} from './engine/vprbio7.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('vprbio7');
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
  let trainType = '1.1';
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
      else clearInterval(timerId);
      const out = q('#vb7-timer-val');
      if (out) out.textContent = timerSec ? fmtTime(timerSec) : 'время вышло';
    }, 1000);
  }

  function renderTabs() {
    ['variant', 'train', 'plan'].forEach((id) => {
      const btn = q(`#vb7-tab-${id}`);
      const pane = q(`#vb7-pane-${id}`);
      if (btn) btn.classList.toggle('primary', activeTab === id);
      if (pane) pane.hidden = activeTab !== id;
    });
  }

  function formatPrompt(t) {
    const lines = String(t.prompt).split('\n');
    const head = `<p class="vbsem-prompt">${esc(lines[0])}</p>`;
    if (lines.length === 1) return head;
    const rest = lines.slice(1).map((l) => `<p class="vbsem-line">${esc(l)}</p>`).join('');
    return `${head}<div class="vbsem-list">${rest}</div>`;
  }

  function kindLabel(t) {
    if (!t.auto) return 'развёрнутый ответ';
    if (t.kind === 'seq') return 'последовательность цифр';
    if (t.kind === 'set') return 'выбор нескольких цифр';
    if (t.kind === 'terms') return 'термины в тексте';
    return 'краткий ответ';
  }

  function placeholderFor(t) {
    if (t.options) return 'Номер 1–4';
    if (t.kind === 'seq' || t.kind === 'terms') return 'Цифры по порядку';
    if (t.kind === 'set') return 'Три цифры (например, 135)';
    return 'Краткий ответ';
  }

  function renderVariant() {
    const box = q('#vb7-tasks');
    if (!box) return;
    box.innerHTML = variantTasks.map((t, idx) => {
      const partTxt = t.part === 1 ? 'Часть 1' : 'Часть 2';
      const svg = svgZadaniya(t);
      const optsHtml = t.options
        ? `<ol class="vbsem-opts">${t.options.map((o) => `<li>${esc(o)}</li>`).join('')}</ol>`
        : '';

      const inputHtml = t.auto
        ? `<div class="vbsem-row">
            <label class="vbsem-lbl" for="vb7-in-${idx}">Ваш ответ</label>
            <input id="vb7-in-${idx}" class="vbsem-in" data-idx="${idx}" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" value="${esc(answers[idx])}" placeholder="${placeholderFor(t)}">
            <button type="button" class="btn primary vbsem-chk" data-idx="${idx}">Проверить</button>
          </div>`
        : `<div class="vbsem-row vbsem-col">
            <label class="vbsem-lbl" for="vb7-in-${idx}">Ваш ответ (сверьте себя с образцом)</label>
            <textarea id="vb7-in-${idx}" class="vbsem-area" data-idx="${idx}" rows="3" placeholder="Запишите развёрнутый ответ">${esc(answers[idx])}</textarea>
            <div class="vbsem-btns"><button type="button" class="btn primary vbsem-chk" data-idx="${idx}">Сверить с образцом</button></div>
          </div>`;

      let resHtml = '';
      if (checked[idx]) {
        const steps = t.steps.map((s) => `<li>${esc(s)}</li>`).join('');
        if (t.auto) {
          const full = scores[idx] === t.points;
          const part = scores[idx] > 0 && scores[idx] < t.points;
          const cls = full ? 'vbsem-ok' : part ? 'vbsem-part' : 'vbsem-err';
          const lead = full ? 'Верно!' : part ? 'Частично верно.' : 'Пока неверно.';
          resHtml = `<div class="vbsem-res ${cls}">
            <p><b>${lead}</b> Баллы: ${scores[idx]} из ${t.points}. Правильный ответ: <b>${esc(t.displayAnswer)}</b></p>
            <ol class="vbsem-steps">${steps}</ol>
            <p class="hint">Основание: ${esc(t.fakt)}</p>
          </div>`;
        } else {
          const optsSel = [];
          for (let b = 0; b <= t.points; b++) {
            optsSel.push(`<option value="${b}"${scores[idx] === b ? ' selected' : ''}>${b} ${sklonenie(b, 'балл', 'балла', 'баллов')}</option>`);
          }
          resHtml = `<div class="vbsem-res vbsem-sample">
            <p><b>Образец ответа:</b> ${esc(t.displayAnswer)}</p>
            <ol class="vbsem-steps">${steps}</ol>
            <p class="hint">Критерии: ${esc(t.criteria)}</p>
            <label class="vbsem-lbl">Поставьте себе баллы:
              <select class="vbsem-self" data-idx="${idx}">${optsSel.join('')}</select>
            </label>
          </div>`;
        }
      }

      const partHeading = idx === 0
        ? '<h3 class="vbsem-part-h">Часть 1 · задания 1–10 (45 минут, до 22 баллов)</h3>'
        : t.type === '11.1'
          ? '<h3 class="vbsem-part-h">Часть 2 · задания 11–18 (45 минут, до 20 баллов)</h3>'
          : '';

      return `${partHeading}<article class="vbsem-card" id="vb7-card-${idx}">
        <div class="vbsem-head">
          <h4>Задание ${esc(t.type)} <span class="vbsem-badge">${ballySlovo(t.points)}</span></h4>
          <span class="vbsem-meta">${partTxt} · ${kindLabel(t)}</span>
        </div>
        ${formatPrompt(t)}
        ${svg}
        ${optsHtml}
        <details class="vbsem-hint"><summary>Подсказка</summary><p>${esc(t.hint)}</p></details>
        ${inputHtml}
        ${resHtml}
      </article>`;
    }).join('');
    updateSummary();
  }

  function updateSummary() {
    const out = q('#vb7-summary');
    if (!out) return;
    const sum = itogVariantBally(variantTasks, scores);
    const p1 = itogChasti(variantTasks, scores, 1);
    const p2 = itogChasti(variantTasks, scores, 2);
    const doneCount = checked.filter(Boolean).length;
    const allDone = doneCount === variantTasks.length;
    const mark = allDone ? `«${ocenkaPoBallam(sum)}»` : 'после всех заданий';
    const mistakes = [...new Set(variantTasks.filter((t, i) => checked[i] && scores[i] < t.points).map((t) => t.type))];

    out.innerHTML = `<div class="sk-itogo"><span>Набрано баллов:</span> <b>${sum} из ${META.maxPoints}</b> <span>Отметка: <b>${mark}</b></span></div>
      <p>Часть 1: ${p1} из ${META.part1Max} · Часть 2: ${p2} из ${META.part2Max} · Проверено пунктов: ${doneCount} из ${variantTasks.length}.</p>
      <p>${mistakes.length ? `Стоит повторить: <b>${mistakes.join(', ')}</b>.` : doneCount ? 'Пока без ошибок.' : 'По описанию ВПР 2027 года: на отметку «3» нужно 11, на «4» – 23, на «5» – 34 балла.'}</p>`;
  }

  function resetVariant(list) {
    variantTasks = list;
    answers = variantTasks.map(() => '');
    checked = variantTasks.map(() => false);
    scores = variantTasks.map(() => 0);
    timerSec = META.minutes * 60;
    const out = q('#vb7-timer-val');
    if (out) out.textContent = fmtTime(timerSec);
    renderVariant();
    renderPlan();
  }

  function renderTrain() {
    const pool = zadaniyaPoTipu(trainType);
    const t = pool[trainIdx % pool.length];
    const box = q('#vb7-train-box');
    if (!box) return;
    const optsHtml = t.options
      ? `<ol class="vbsem-opts">${t.options.map((o) => `<li>${esc(o)}</li>`).join('')}</ol>`
      : '';
    box.innerHTML = `<p class="vbsem-stat">${trainTotal ? `Решено верно: ${trainOk} из ${trainTotal}` : 'Выберите номер задания и проверьте себя'}</p>
      <article class="vbsem-card">
        <div class="vbsem-head">
          <h4>Задание ${esc(t.type)} · ${esc(zagolovokTipa(t.type))}</h4>
          <span class="vbsem-badge">${ballySlovo(t.points)}</span>
        </div>
        ${formatPrompt(t)}
        ${svgZadaniya(t)}
        ${optsHtml}
        <details class="vbsem-hint"><summary>Подсказка</summary><p>${esc(t.hint)}</p></details>
        <div class="vbsem-row">
          <label class="vbsem-lbl" for="vb7-train-in">Ваш ответ</label>
          ${t.auto
            ? `<input id="vb7-train-in" class="vbsem-in" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="${placeholderFor(t)}">`
            : `<textarea id="vb7-train-in" class="vbsem-area" rows="3" placeholder="Запишите ответ для самопроверки"></textarea>`}
        </div>
        <div class="vbsem-btns">
          <button type="button" class="btn primary" id="vb7-train-chk">${t.auto ? 'Проверить' : 'Показать образец'}</button>
          <button type="button" class="btn" id="vb7-train-next">Следующая задача</button>
        </div>
        <div id="vb7-train-res" role="status"></div>
      </article>`;
    trainCounted = false;

    q('#vb7-train-chk').onclick = () => {
      schitaem('vprbio7');
      const val = q('#vb7-train-in').value;
      const resBox = q('#vb7-train-res');
      const steps = t.steps.map((s) => `<li>${esc(s)}</li>`).join('');
      if (t.auto) {
        const r = proveritOtvet(t, val);
        if (!trainCounted) {
          trainCounted = true;
          trainTotal += 1;
          if (r.verno) trainOk += 1;
        }
        const cls = r.verno ? 'vbsem-ok' : r.partial ? 'vbsem-part' : 'vbsem-err';
        const lead = r.verno ? 'Верно!' : r.partial ? `Частично верно (${ballySlovo(r.bally)}).` : 'Пока нет.';
        resBox.innerHTML = `<div class="vbsem-res ${cls}">
          <p><b>${lead}</b> Правильный ответ: <b>${esc(t.displayAnswer)}</b></p>
          <ol class="vbsem-steps">${steps}</ol>
        </div>`;
      } else {
        resBox.innerHTML = `<div class="vbsem-res vbsem-sample">
          <p><b>Образец ответа:</b> ${esc(t.displayAnswer)}</p>
          <ol class="vbsem-steps">${steps}</ol>
          <p class="hint">Критерии: ${esc(t.criteria)}</p>
        </div>`;
      }
      const stat = box.querySelector('.vbsem-stat');
      if (stat && trainTotal) stat.textContent = `Решено верно: ${trainOk} из ${trainTotal}`;
    };

    q('#vb7-train-next').onclick = () => {
      trainIdx += 1;
      renderTrain();
    };
  }

  function renderPlan() {
    const out = q('#vb7-plan-out');
    const goalSel = q('#vb7-goal');
    if (!out || !goalSel) return;
    const plan = podgotovkaPoTemam(goalSel.value, variantTasks, scores);
    const listHtml = plan.lost.length
      ? `<ol class="vbsem-plan-list">${plan.lost.slice(0, 6).map((x) =>
        `<li><b>Задание ${esc(x.type)}</b> (${esc(x.title)}) – можно добрать ${ballySlovo(x.diff)}.</li>`
      ).join('')}</ol>`
      : '<p>Все проверенные задания решены на максимум.</p>';
    const weeksHtml = WEEKLY_PLAN.map(([w, txt]) => `<li><b>${esc(w)}:</b> ${esc(txt)}</li>`).join('');
    out.innerHTML = `<div class="sk-itogo"><span>Цель «${plan.mark}»: нужно ${ballySlovo(plan.need)}</span> <span>Не хватает: <b>${ballySlovo(plan.gap)}</b></span></div>
      <p>Сначала подтяните задания, которые дают больше всего баллов:</p>
      ${listHtml}
      <h4>План на 6 недель</h4>
      <ul class="vbsem-weeks">${weeksHtml}</ul>`;
  }

  // Навигация по вкладкам
  ['variant', 'train', 'plan'].forEach((id) => {
    const btn = q(`#vb7-tab-${id}`);
    if (btn) btn.onclick = () => { activeTab = id; renderTabs(); };
  });

  // Выбор варианта и сборка нового
  const varSel = q('#vb7-var-sel');
  if (varSel) {
    varSel.onchange = () => {
      schitaem('vprbio7');
      resetVariant(gotovyyVariant(varSel.value));
    };
  }
  const newBtn = q('#vb7-new-var');
  if (newBtn) {
    newBtn.onclick = () => {
      schitaem('vprbio7');
      resetVariant(sobratVariant());
    };
  }

  // Секундомер (по умолчанию выключен)
  const timerChk = q('#vb7-timer-on');
  if (timerChk) {
    timerChk.onchange = () => {
      timerOn = timerChk.checked;
      startTimer();
    };
  }

  // Проверка заданий и самооценка
  const tasksBox = q('#vb7-tasks');
  if (tasksBox) {
    tasksBox.addEventListener('click', (e) => {
      const btn = e.target.closest('.vbsem-chk');
      if (!btn) return;
      schitaem('vprbio7');
      const idx = Number(btn.dataset.idx);
      const inp = q(`#vb7-in-${idx}`);
      answers[idx] = inp ? inp.value : '';
      const t = variantTasks[idx];
      checked[idx] = true;
      if (t.auto) {
        const r = proveritOtvet(t, answers[idx]);
        scores[idx] = r.bally;
      }
      renderVariant();
      renderPlan();
    });

    tasksBox.addEventListener('input', (e) => {
      const el = e.target.closest('.vbsem-in, .vbsem-area');
      if (!el) return;
      const idx = Number(el.dataset.idx);
      answers[idx] = el.value;
    });

    tasksBox.addEventListener('change', (e) => {
      const sel = e.target.closest('.vbsem-self');
      if (!sel) return;
      const idx = Number(sel.dataset.idx);
      scores[idx] = Number(sel.value) || 0;
      updateSummary();
      renderPlan();
    });
  }

  // Тренажёр по номеру
  const trainSel = q('#vb7-train-type');
  if (trainSel) {
    trainSel.onchange = () => {
      trainType = trainSel.value;
      trainIdx = 0;
      renderTrain();
    };
  }

  // План
  const goalSel = q('#vb7-goal');
  if (goalSel) goalSel.onchange = () => renderPlan();

  renderTabs();
  renderVariant();
  renderTrain();
  renderPlan();
  gotovo('vprbio7');
}
