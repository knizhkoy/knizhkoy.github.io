// Страница «ВПР по биологии 6 класс» (по описанию 2027 года): 3 помощника внутри #vprbio6.
import { META, TASKS, TYPE_ORDER, VARIANTS, WEEKLY_PLAN } from './engine/vprbio6-dannye.js';
import {
  ballySlovo, esc, gotovyyVariant, itogVariantBally, ocenkaPoBallam,
  podgotovkaPoTemam, proveritOtvet, sobratVariant, svgZadaniya, zadaniyaPoTipu,
} from './engine/vprbio6.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('vprbio6');
if (root) {
  let variantIdx = 0;
  let variantTasks = gotovyyVariant(0);
  let answers = variantTasks.map(() => '');
  let checked = variantTasks.map(() => false);
  let scores = variantTasks.map(() => 0);
  let hintsOpen = variantTasks.map(() => false);
  let timerOn = false;
  let timerSec = META.minutes * 60;
  let timerId = null;
  let activeTab = 'variant';
  let seedCounter = 101;
  let counted = false;

  // Тренажёр по одному номеру
  let trainType = '1.1';
  let trainIdx = 0;
  let trainOk = 0;
  let trainTotal = 0;
  let trainDone = false;
  let trainHint = false;
  let trainInput = '';

  // План подготовки
  let targetMark = 4;
  const weakSet = new Set(['3', '6', '11.1', '12']);

  const markCount = () => {
    if (!counted) {
      counted = true;
      schitaem('vprbio6');
    }
  };

  const stopTimer = () => {
    if (timerId) { clearInterval(timerId); timerId = null; }
  };

  const formatTime = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  const updateTimerText = () => {
    const el = document.getElementById('vb6-timer-val');
    if (el) el.textContent = formatTime(timerSec);
  };

  const toggleTimer = () => {
    timerOn = !timerOn;
    if (timerOn) {
      stopTimer();
      timerId = setInterval(() => {
        if (timerSec > 0) timerSec -= 1;
        else stopTimer();
        updateTimerText();
      }, 1000);
    } else {
      stopTimer();
    }
    const btn = document.getElementById('vb6-timer-btn');
    if (btn) btn.textContent = timerOn ? 'Выключить таймер' : 'Включить таймер';
  };

  const renderTable = (tbl) => {
    if (!tbl) return '';
    return `<div class="vbshe-tbl-wrap"><table class="vbshe-tbl"><thead><tr>${tbl.head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${tbl.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  };

  const renderSummary = () => {
    const totalChecked = checked.filter(Boolean).length;
    const sum = itogVariantBally(variantTasks, scores);
    if (totalChecked === 0) {
      return `Проверено 0 из ${variantTasks.length} пунктов · всего ${META.maxPoints} баллов (часть 1: 18 б., часть 2: 23 б.). Отметка появится после проверки всех заданий варианта.`;
    }
    if (totalChecked < variantTasks.length) {
      return `Проверено ${totalChecked} из ${variantTasks.length} пунктов · текущая сумма: ${ballySlovo(sum)} из ${META.maxPoints}.`;
    }
    const mark = ocenkaPoBallam(sum);
    return `Итог варианта: ${ballySlovo(sum)} из ${META.maxPoints} · отметка «${mark}» (по описанию ВПР 2027 года).`;
  };

  const renderVariant = () => {
    let lastPart = 0;
    const cards = variantTasks.map((t, i) => {
      const partHeader = t.part !== lastPart
        ? `<h3 class="vbshe-part">${t.part === 1 ? 'Часть 1 · задания 1–8 (45 минут, 18 баллов)' : 'Часть 2 · задания 9–16 (45 минут, 23 балла)'}</h3>`
        : '';
      lastPart = t.part;

      const svg = svgZadaniya(t);
      const tbl = renderTable(t.table);
      const resHtml = checked[i]
        ? (t.auto
          ? `<div class="vbshe-res ${scores[i] === t.points ? 'vbshe-ok' : scores[i] > 0 ? 'vbshe-mid' : 'vbshe-bad'}">${scores[i] === t.points ? 'Верно' : scores[i] > 0 ? 'Частично верно (1 ошибка)' : 'Неверно'} · ${ballySlovo(scores[i])} из ${t.points}. Правильный ответ: <b>${esc(t.displayAnswer)}</b></div>`
          : `<div class="vbshe-res vbshe-open-res">Отмечено: <b>${ballySlovo(scores[i])} из ${t.points}</b>. Образец: ${esc(t.displayAnswer)}<br><small>${esc(t.criteria)}</small></div>`)
        : '';

      const controls = t.auto
        ? `<div class="vbshe-row">
            <label class="vbshe-lbl" for="vb6-inp-${i}">Ответ (${t.type}):</label>
            <input id="vb6-inp-${i}" class="vbshe-inp" type="text" data-idx="${i}" value="${esc(answers[i])}" autocomplete="off" spellcheck="false" placeholder="${t.kind === 'seq' ? 'цифры без пробелов' : 'слово или число'}">
            <button type="button" class="btn primary vbshe-chk" data-idx="${i}">Проверить</button>
          </div>`
        : `<div class="vbshe-row">
            <textarea id="vb6-inp-${i}" class="vbshe-area" rows="2" data-idx="${i}" placeholder="Запишите свой ответ для самопроверки">${esc(answers[i])}</textarea>
          </div>
          <div class="vbshe-self">
            <span>Самооценка:</span>
            ${Array.from({ length: t.points + 1 }, (_, p) => `<button type="button" class="btn vbshe-mark" data-idx="${i}" data-pts="${p}">${p} б.</button>`).join('')}
          </div>`;

      const hintBtn = `<button type="button" class="btn vbshe-hint-btn" data-idx="${i}">Подсказка</button>`;
      const hintBox = hintsOpen[i] ? `<p class="vbshe-hint"><b>Подсказка:</b> ${esc(t.hint)}</p>` : '';

      return `${partHeader}<div class="vbshe-card" data-q="${t.type}">
        <div class="vbshe-card-head">
          <span class="vbshe-num">Задание ${esc(t.type)}</span>
          <span class="vbshe-pts">${ballySlovo(t.points)}</span>
        </div>
        <p class="vbshe-prompt">${esc(t.prompt).replace(/\n/g, '<br>')}</p>
        ${svg ? `<div class="vbshe-svg">${svg}</div>` : ''}
        ${tbl}
        ${controls}
        <div class="vbshe-actions">${hintBtn}</div>
        ${hintBox}
        ${resHtml}
      </div>`;
    }).join('');

    const options = VARIANTS.map((_, i) => `<option value="${i}"${i === variantIdx ? ' selected' : ''}>Вариант ${i + 1}</option>`).join('');

    return `<div class="vbshe-bar">
      <div class="vbshe-var-pick">
        <label for="vb6-variant-select">Вариант</label>
        <select id="vb6-variant-select">${options}</select>
      </div>
      <button type="button" class="btn" id="vb6-new-btn">Собрать новый</button>
      <button type="button" class="btn" id="vb6-timer-btn">${timerOn ? 'Выключить таймер' : 'Включить таймер'}</button>
      <span class="vbshe-timer" id="vb6-timer-val">${formatTime(timerSec)}</span>
    </div>
    <div id="vb6-otvet" class="sostav-otvet vbshe-summary" role="status">${renderSummary()}</div>
    <div class="vbshe-list">${cards}</div>
    <div class="vbshe-bottom">
      <button type="button" class="btn primary" id="vb6-check-all">Проверить краткие ответы</button>
      <button type="button" class="btn" id="vb6-reset-btn">Очистить ответы</button>
    </div>`;
  };

  const renderTrain = () => {
    const list = zadaniyaPoTipu(trainType);
    const t = list[trainIdx % list.length];
    const svg = svgZadaniya(t);
    const tbl = renderTable(t.table);
    const opts = TYPE_ORDER.map((tp) => `<option value="${tp}"${tp === trainType ? ' selected' : ''}>Задание ${tp}</option>`).join('');
    const stat = trainTotal ? `Верно: ${trainOk} из ${trainTotal}` : 'Выберите номер и начните тренировку';

    let resultHtml = '';
    if (trainDone) {
      if (t.auto) {
        const pr = proveritOtvet(t, trainInput);
        resultHtml = `<div class="vbshe-res ${pr.verno ? 'vbshe-ok' : pr.bally > 0 ? 'vbshe-mid' : 'vbshe-bad'}">${pr.verno ? 'Верно' : pr.bally > 0 ? 'Частично верно' : 'Неверно'} (${ballySlovo(pr.bally)} из ${t.points}). Ответ: <b>${esc(t.displayAnswer)}</b><br><small>${t.steps.map(esc).join(' ')}</small></div>`;
      } else {
        resultHtml = `<div class="vbshe-res vbshe-open-res"><b>Образец ответа:</b> ${esc(t.displayAnswer)}<br><small>${esc(t.criteria)}</small></div>`;
      }
    }

    return `<div class="vbshe-bar">
      <div class="vbshe-var-pick">
        <label for="vb6-train-select">Номер</label>
        <select id="vb6-train-select">${opts}</select>
      </div>
      <span class="vbshe-stat" id="vb6-train-stat">${stat}</span>
    </div>
    <div class="vbshe-card">
      <div class="vbshe-card-head">
        <span class="vbshe-num">Задание ${esc(t.type)} · ${trainIdx + 1} из ${list.length}</span>
        <span class="vbshe-pts">${ballySlovo(t.points)}</span>
      </div>
      <p class="vbshe-prompt">${esc(t.prompt).replace(/\n/g, '<br>')}</p>
      ${svg ? `<div class="vbshe-svg">${svg}</div>` : ''}
      ${tbl}
      <div class="vbshe-row">
        <input id="vb6-train-inp" class="vbshe-inp" type="text" value="${esc(trainInput)}" autocomplete="off" spellcheck="false" placeholder="${t.auto ? 'Введите ответ' : 'Ваш черновой ответ'}">
        <button type="button" class="btn primary" id="vb6-train-check">${t.auto ? 'Проверить' : 'Показать образец'}</button>
      </div>
      <div class="vbshe-actions">
        <button type="button" class="btn" id="vb6-train-hint">Подсказка</button>
        <button type="button" class="btn" id="vb6-train-next">Следующее задание</button>
      </div>
      ${trainHint ? `<p class="vbshe-hint"><b>Подсказка:</b> ${esc(t.hint)}</p>` : ''}
      ${resultHtml}
    </div>`;
  };

  const renderPlan = () => {
    const { items, totalGain } = podgotovkaPoTemam([...weakSet]);
    const needMin = META.scale.find((s) => s.mark === targetMark)?.min ?? 23;
    const topicsHtml = TYPE_ORDER.map((tp) => {
      const checkedAttr = weakSet.has(tp) ? ' checked' : '';
      return `<label class="vbshe-check"><input type="checkbox" class="vbshe-weak" value="${tp}"${checkedAttr}> <span>№ ${tp}</span></label>`;
    }).join('');

    const planRows = items.length
      ? items.map((x) => `<li><b>№ ${esc(x.type)}</b> (${ballySlovo(x.points)}) – ${esc(x.topic)}</li>`).join('')
      : '<li>Все номера отмечены как уверенные. Решайте полные варианты на время.</li>';

    const weeks = WEEKLY_PLAN.map(([w, txt]) => `<tr><td>${esc(w)}</td><td>${esc(txt)}</td></tr>`).join('');

    return `<div class="vbshe-bar">
      <div class="vbshe-var-pick">
        <label for="vb6-target-mark">Цель</label>
        <select id="vb6-target-mark">
          <option value="3"${targetMark === 3 ? ' selected' : ''}>Отметка «3» (от 11 баллов)</option>
          <option value="4"${targetMark === 4 ? ' selected' : ''}>Отметка «4» (от 23 баллов)</option>
          <option value="5"${targetMark === 5 ? ' selected' : ''}>Отметка «5» (от 34 баллов)</option>
        </select>
      </div>
    </div>
    <p>Отметьте номера, в которых пока есть ошибки. Выбрано баллов для повторения: <b>${totalGain}</b>. Порог для отметки «${targetMark}» – <b>${needMin}</b> из ${META.maxPoints}.</p>
    <div class="vbshe-checks">${topicsHtml}</div>
    <div class="vbshe-card">
      <h3 class="vbshe-plan-h">Что учить в первую очередь</h3>
      <ul class="vbshe-plan-list">${planRows}</ul>
    </div>
    <div class="vbshe-tbl-wrap">
      <table class="vbshe-tbl"><thead><tr><th>Неделя</th><th>Темы</th></tr></thead><tbody>${weeks}</tbody></table>
    </div>
    <p class="vbshe-hint">План на 6 недель в PDF доступен ниже в разделе <a href="#listy">«Листы для печати»</a>.</p>`;
  };

  const render = () => {
    const tabs = `<div class="vbshe-tabs" role="tablist">
      <button type="button" class="btn${activeTab === 'variant' ? ' primary' : ''}" data-tab="variant">Решить вариант</button>
      <button type="button" class="btn${activeTab === 'train' ? ' primary' : ''}" data-tab="train">Тренировать номер</button>
      <button type="button" class="btn${activeTab === 'plan' ? ' primary' : ''}" data-tab="plan">Мой план</button>
    </div>`;
    const body = activeTab === 'variant' ? renderVariant() : activeTab === 'train' ? renderTrain() : renderPlan();
    root.innerHTML = `${tabs}<div class="vbshe-body">${body}</div>`;
    bindEvents();
  };

  const bindEvents = () => {
    root.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.tab;
        render();
      });
    });

    if (activeTab === 'variant') {
      const sel = document.getElementById('vb6-variant-select');
      if (sel) sel.addEventListener('change', () => {
        variantIdx = Number(sel.value) || 0;
        variantTasks = gotovyyVariant(variantIdx);
        answers = variantTasks.map(() => '');
        checked = variantTasks.map(() => false);
        scores = variantTasks.map(() => 0);
        hintsOpen = variantTasks.map(() => false);
        timerSec = META.minutes * 60;
        stopTimer();
        timerOn = false;
        render();
      });

      const newBtn = document.getElementById('vb6-new-btn');
      if (newBtn) newBtn.addEventListener('click', () => {
        seedCounter += 17;
        variantTasks = sobratVariant(seedCounter);
        answers = variantTasks.map(() => '');
        checked = variantTasks.map(() => false);
        scores = variantTasks.map(() => 0);
        hintsOpen = variantTasks.map(() => false);
        timerSec = META.minutes * 60;
        stopTimer();
        timerOn = false;
        markCount();
        render();
      });

      const timerBtn = document.getElementById('vb6-timer-btn');
      if (timerBtn) timerBtn.addEventListener('click', toggleTimer);

      root.querySelectorAll('.vbshe-inp, .vbshe-area').forEach((inp) => {
        inp.addEventListener('input', () => {
          const i = Number(inp.dataset.idx);
          answers[i] = inp.value;
          if (checked[i]) { checked[i] = false; scores[i] = 0; }
        });
      });

      root.querySelectorAll('.vbshe-chk').forEach((btn) => {
        btn.addEventListener('click', () => {
          const i = Number(btn.dataset.idx);
          const inp = document.getElementById(`vb6-inp-${i}`);
          answers[i] = inp ? inp.value : answers[i];
          const res = proveritOtvet(variantTasks[i], answers[i]);
          checked[i] = true;
          scores[i] = res.bally;
          markCount();
          render();
        });
      });

      root.querySelectorAll('.vbshe-mark').forEach((btn) => {
        btn.addEventListener('click', () => {
          const i = Number(btn.dataset.idx);
          const pts = Number(btn.dataset.pts) || 0;
          checked[i] = true;
          scores[i] = pts;
          markCount();
          render();
        });
      });

      root.querySelectorAll('.vbshe-hint-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const i = Number(btn.dataset.idx);
          hintsOpen[i] = !hintsOpen[i];
          render();
        });
      });

      const chkAll = document.getElementById('vb6-check-all');
      if (chkAll) chkAll.addEventListener('click', () => {
        variantTasks.forEach((t, i) => {
          if (t.auto) {
            const inp = document.getElementById(`vb6-inp-${i}`);
            if (inp) answers[i] = inp.value;
            const res = proveritOtvet(t, answers[i]);
            checked[i] = true;
            scores[i] = res.bally;
          }
        });
        markCount();
        render();
      });

      const resetBtn = document.getElementById('vb6-reset-btn');
      if (resetBtn) resetBtn.addEventListener('click', () => {
        answers = variantTasks.map(() => '');
        checked = variantTasks.map(() => false);
        scores = variantTasks.map(() => 0);
        hintsOpen = variantTasks.map(() => false);
        render();
      });
    } else if (activeTab === 'train') {
      const sel = document.getElementById('vb6-train-select');
      if (sel) sel.addEventListener('change', () => {
        trainType = sel.value;
        trainIdx = 0;
        trainDone = false;
        trainHint = false;
        trainInput = '';
        render();
      });

      const inp = document.getElementById('vb6-train-inp');
      if (inp) inp.addEventListener('input', () => {
        trainInput = inp.value;
      });

      const chk = document.getElementById('vb6-train-check');
      if (chk) chk.addEventListener('click', () => {
        const list = zadaniyaPoTipu(trainType);
        const t = list[trainIdx % list.length];
        if (!trainDone && t.auto) {
          trainTotal += 1;
          if (proveritOtvet(t, trainInput).verno) trainOk += 1;
        }
        trainDone = true;
        markCount();
        render();
      });

      const hBtn = document.getElementById('vb6-train-hint');
      if (hBtn) hBtn.addEventListener('click', () => {
        trainHint = !trainHint;
        render();
      });

      const nBtn = document.getElementById('vb6-train-next');
      if (nBtn) nBtn.addEventListener('click', () => {
        trainIdx += 1;
        trainDone = false;
        trainHint = false;
        trainInput = '';
        render();
      });
    } else if (activeTab === 'plan') {
      const sel = document.getElementById('vb6-target-mark');
      if (sel) sel.addEventListener('change', () => {
        targetMark = Number(sel.value) || 4;
        render();
      });

      root.querySelectorAll('.vbshe-weak').forEach((cb) => {
        cb.addEventListener('change', () => {
          if (cb.checked) weakSet.add(cb.value);
          else weakSet.delete(cb.value);
          render();
        });
      });
    }
  };

  render();
  gotovo('vprbio6');
}
