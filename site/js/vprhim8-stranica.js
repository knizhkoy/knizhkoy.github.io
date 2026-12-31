// Страница «ВПР по химии 8 класс 2027»: три помощника внутри #vprhim8.
import { META, TASKS, TYPE_ORDER, VARIANTS } from './engine/vprhim8-dannye.js';
import {
  ballySlovo, esc, formatHimHtml, gotovyyVariant, ocenkaPoBallam,
  podgotovkaPoTemam, proveritOtvet, sklonenie, sobratVariant,
  svgZadaniya, uslovieHtml, zadaniyaPoTipu,
} from './engine/vprhim8.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('vprhim8');
if (root) {
  let variantTasks = gotovyyVariant(0);
  let answers = variantTasks.map(() => ({}));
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
  let trainAns = {};
  let trainChecked = false;

  const q = (s) => root.querySelector(s);
  const taskTitle = (tp) => TASKS.find((t) => t.type === String(tp))?.title ?? `Задание ${tp}`;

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
      const out = q('#vh8-timer-val');
      if (out) out.textContent = fmtTime(timerSec);
    }, 1000);
  }

  function renderTabs() {
    q('#vh8-tab-variant').classList.toggle('primary', activeTab === 'variant');
    q('#vh8-tab-train').classList.toggle('primary', activeTab === 'train');
    q('#vh8-tab-plan').classList.toggle('primary', activeTab === 'plan');
    q('#vh8-pane-variant').hidden = activeTab !== 'variant';
    q('#vh8-pane-train').hidden = activeTab !== 'train';
    q('#vh8-pane-plan').hidden = activeTab !== 'plan';
  }

  function collectMistakes() {
    const list = [];
    variantTasks.forEach((t, idx) => {
      if (checked[idx] && scores[idx] < t.maxPoints) list.push(t.type);
    });
    return [...new Set(list)];
  }

  const attrs = 'autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"';

  // Подпункты задания: поля ответа, а после проверки – разбор по каждому подпункту
  function partsHtml(t, ans, res, pref) {
    return t.parts.map((p) => {
      const id = `${pref}-${p.key.replace('.', '_')}`;
      const nomer = t.parts.length > 1 ? `<b>${p.key}.</b> ` : '';
      let body = '';
      if (p.kind === 'self') {
        body = `<label class="vhvos-sublbl" for="${id}-t">Ваше решение (можно писать и на бумаге)
          <textarea id="${id}-t" class="vhvos-text" data-key="${p.key}" data-text="1" rows="3" ${attrs}>${esc(ans[`${p.key}_text`] ?? '')}</textarea></label>`;
        if (res) {
          body += `<div class="vhvos-res vhvos-part-ok"><p>Образец ответа: <b>${formatHimHtml(p.sample)}</b></p>
            <ul class="vhvos-steps">${p.criteria.map((c) => `<li>${formatHimHtml(c)}</li>`).join('')}</ul>
            <label class="vhvos-lbl" for="${id}">Сравните и поставьте себе баллы
              <select id="${id}" class="vhvos-self-sel" data-key="${p.key}">${Array.from({ length: p.pts + 1 }, (_, k) => `<option value="${k}"${Number(ans[p.key] ?? 0) === k ? ' selected' : ''}>${ballySlovo(k)}</option>`).join('')}</select></label></div>`;
        }
      } else {
        body = `<div class="vhvos-subgrid">${p.fields.map((f, i) => `<label class="vhvos-sublbl" for="${id}-${i}">${formatHimHtml(f.label)}
          <input id="${id}-${i}" class="vhvos-in vhvos-subin" data-key="${p.key}" data-i="${i}" type="text" ${attrs} value="${esc(ans[p.key]?.[i] ?? '')}" placeholder="Ответ"></label>`).join('')}</div>`;
        if (res) {
          const r = res.parts[p.key];
          const cls = r.verno ? 'vhvos-ok' : r.bally > 0 ? 'vhvos-part-ok' : 'vhvos-err';
          body += `<div class="vhvos-res ${cls}"><p><b>${r.verno ? 'Верно!' : r.bally > 0 ? 'Частично верно.' : 'Пока неверно.'}</b> Баллы: ${r.bally} из ${p.pts}. Правильный ответ: <b>${formatHimHtml(p.fields.map((f) => (p.fields.length > 1 ? `${f.label}: ` : '') + (f.show ?? f.accept[0])).join('; '))}</b></p></div>`;
        }
      }
      return `<div class="vhvos-podpunkt"><p class="vhvos-prompt">${nomer}${uslovieHtml(p.text)} <span class="vhvos-badge">${ballySlovo(p.pts)}</span></p>${body}</div>`;
    }).join('');
  }

  const razborSteps = (t) => `<div class="vhvos-res"><p><b>Разбор задания</b></p><ol class="vhvos-steps">${t.steps.map((s) => `<li>${formatHimHtml(s)}</li>`).join('')}</ol></div>`;

  const cardBody = (t, ans, res, pref) => `<p class="vhvos-prompt">${uslovieHtml(t.prompt)}</p>
    ${svgZadaniya(t)}
    <details class="vhvos-hint"><summary>Подсказка</summary><p>${formatHimHtml(t.hint)}</p></details>
    ${partsHtml(t, ans, res, pref)}
    ${res ? razborSteps(t) : ''}`;

  // Запомнить введённое: значение поля, текст решения или балл самооценки
  function zapomnit(ans, el) {
    const { key, i, text } = el.dataset;
    if (key === undefined) return false;
    if (text) ans[`${key}_text`] = el.value;
    else if (i !== undefined) {
      if (!Array.isArray(ans[key])) ans[key] = [];
      ans[key][Number(i)] = el.value;
    } else ans[key] = Number(el.value);
    return true;
  }

  function renderVariant() {
    const box = q('#vh8-tasks');
    box.innerHTML = variantTasks.map((t, idx) => {
      const res = checked[idx] ? proveritOtvet(t, answers[idx]) : null;
      return `<article class="vhvos-card" id="vh8-card-${idx}" data-idx="${idx}">
        <div class="vhvos-head">
          <h3>Задание ${esc(t.type)} <span class="vhvos-badge">${ballySlovo(t.maxPoints)}</span></h3>
          <span class="vhvos-part">Часть ${t.part} · ${esc(t.title)}</span>
        </div>
        ${cardBody(t, answers[idx], res, `vh8-${idx}`)}
        <div class="vhvos-row">
          <button type="button" class="btn primary vhvos-chk" data-idx="${idx}">Проверить</button>
          ${res ? `<span>Итого за задание: <b>${res.bally} из ${t.maxPoints}</b></span>` : ''}
        </div>
      </article>`;
    }).join('');

    updateSummary();
  }
  function updateSummary() {
    const sum = scores.reduce((a, b) => a + b, 0);
    const doneCount = checked.filter(Boolean).length;
    const mist = collectMistakes();
    const out = q('#vh8-summary');
    if (!doneCount) {
      out.innerHTML = `<p>В варианте 10 заданий: часть 1 (1–5, до 24 баллов) и часть 2 (6–10, до 20 баллов). Всего <b>${META.maxPoints} ${sklonenie(META.maxPoints, 'балл', 'балла', 'баллов')}</b>, время 90 минут.</p>
        <p>Шкала перевода (${META.scaleNote}): 0–15 – «2», 16–27 – «3», 28–37 – «4», 38–44 – «5». Отметка появится, когда проверите все задания. Развёрнутые ответы вы оцениваете сами по образцу.</p>`;
      return;
    }
    out.innerHTML = `<div class="sk-itogo"><span>Набрано:</span> <b>${sum} из ${META.maxPoints}</b> ${doneCount === variantTasks.length ? `<span>Отметка: <b>«${ocenkaPoBallam(sum)}»</b></span>` : ''}</div>
      <p>Проверено заданий: ${doneCount} из ${variantTasks.length}. ${mist.length ? `Повторите номера: <b>${mist.join(', ')}</b>.` : 'Пока без ошибок.'}${doneCount < variantTasks.length ? ' Отметка появится, когда проверите все.' : ''}</p>`;
  }

  function resetVariant(list) {
    variantTasks = list;
    answers = variantTasks.map(() => ({}));
    checked = variantTasks.map(() => false);
    scores = variantTasks.map(() => 0);
    timerSec = META.minutes * 60;
    const out = q('#vh8-timer-val');
    if (out) out.textContent = fmtTime(timerSec);
    renderVariant();
    renderPlan();
  }

  function renderTrain(novoe = true) {
    const pool = zadaniyaPoTipu(trainType);
    const t = pool[trainIdx % pool.length];
    const box = q('#vh8-train-box');
    if (novoe) {
      trainAns = {};
      trainChecked = false;
      trainCounted = false;
    }
    const res = trainChecked ? proveritOtvet(t, trainAns) : null;

    box.innerHTML = `<p class="sk-schet">${trainTotal ? `Решено на полный балл без самооценки: ${trainOk} из ${trainTotal}` : 'Выберите номер и решите задание'}</p>
      <article class="vhvos-card">
        <div class="vhvos-head">
          <h3>Задание ${esc(t.type)} · ${esc(t.title)}</h3>
          <span class="vhvos-badge">${ballySlovo(t.maxPoints)}</span>
        </div>
        ${cardBody(t, trainAns, res, 'vh8-tr')}
        <div class="vhvos-row">
          <button type="button" class="btn primary" id="vh8-train-chk">Проверить</button>
          <button type="button" class="btn" id="vh8-train-next">Следующее</button>
        </div>
      </article>`;

    q('#vh8-train-chk').onclick = () => {
      schitaem('vprhim8');
      trainChecked = true;
      // в счёт идут только подпункты, которые программа проверяет сама
      const avto = t.parts.filter((p) => p.kind !== 'self');
      if (!trainCounted && avto.length) {
        const r = proveritOtvet(t, trainAns);
        trainCounted = true;
        trainTotal += 1;
        if (avto.every((p) => r.parts[p.key].verno)) trainOk += 1;
      }
      renderTrain(false);
    };

    q('#vh8-train-next').onclick = () => {
      schitaem('vprhim8');
      trainIdx = (trainIdx + 1) % pool.length;
      renderTrain();
    };
  }
  function renderPlan() {
    const mist = collectMistakes();
    const chosen = Array.from(root.querySelectorAll('.vhvos-topic-chk:checked')).map((el) => el.value);
    const allWeak = [...new Set([...mist, ...chosen])];
    const targetMode = q('#vh8-target').value || '4';
    const dateVal = q('#vh8-date').value;
    const { daysLeft, targetPoints, calendar } = podgotovkaPoTemam(allWeak, targetMode, dateVal);
    const label = `отметка «${targetMode}»`;
    const out = q('#vh8-plan-out');
    out.innerHTML = `<p>Цель: <b>${label}</b> (не меньше <b>${ballySlovo(targetPoints)}</b> из 44). До работы осталось <b>${daysLeft} ${sklonenie(daysLeft, 'день', 'дня', 'дней')}</b>.</p>
      <p>${allWeak.length ? 'План составлен по вашим ошибкам и отмеченным номерам.' : 'Отметьте трудные номера или решите вариант – пока показан базовый маршрут.'}</p>
      <ol class="vhvos-steps">${calendar.map((w) => `<li><b>Неделя ${w.week}:</b> ${esc(w.text)}</li>`).join('')}</ol>`;
  }

  root.innerHTML = `<div class="vhvos-tabs" role="tablist">
    <button type="button" class="btn primary" id="vh8-tab-variant">Решить вариант</button>
    <button type="button" class="btn" id="vh8-tab-train">Тренировать один номер</button>
    <button type="button" class="btn" id="vh8-tab-plan">Мой план</button>
  </div>

  <section id="vh8-pane-variant">
    <div class="vhvos-controls">
      <label class="vhvos-lbl">Вариант
        <select id="vh8-variant">
          ${VARIANTS.map((_, i) => `<option value="${i}">Вариант ${i + 1}</option>`).join('')}
        </select>
      </label>
      <button type="button" class="btn" id="vh8-new-var">Собрать новый</button>
      <label class="vhvos-gal"><input type="checkbox" id="vh8-timer-on"><span>Таймер <b id="vh8-timer-val" hidden>${fmtTime(timerSec)}</b></span></label>
    </div>
    <div id="vh8-summary" class="sostav-otvet" role="status"></div>
    <div id="vh8-tasks"></div>
    <div class="vhvos-btns">
      <button type="button" class="btn primary" id="vh8-check-all">Проверить весь вариант</button>
      <button type="button" class="btn" id="vh8-reset">Очистить ответы</button>
    </div>
  </section>

  <section id="vh8-pane-train" hidden>
    <div class="vhvos-controls">
      <label class="vhvos-lbl">Номер задания
        <select id="vh8-train-sel">
          ${TYPE_ORDER.map((tp) => `<option value="${tp}">№ ${tp} – ${esc(taskTitle(tp))}</option>`).join('')}
        </select>
      </label>
    </div>
    <div id="vh8-train-box"></div>
  </section>

  <section id="vh8-pane-plan" hidden>
    <div class="vhvos-controls">
      <label class="vhvos-lbl">Нужная отметка
        <select id="vh8-target">
          <option value="3">«3» (от 16 баллов)</option>
          <option value="4" selected>«4» (от 28 баллов)</option>
          <option value="5">«5» (от 38 баллов)</option>
        </select>
      </label>
      <label class="vhvos-lbl">Дата работы
        <input type="date" id="vh8-date" value="2027-04-20">
      </label>
    </div>
    <details class="vhvos-topics-wrap">
      <summary>Отметить трудные номера (1–10)</summary>
      <div class="vhvos-topics">
        ${TYPE_ORDER.map((tp) => `<label class="vhvos-gal"><input type="checkbox" class="vhvos-topic-chk" value="${tp}"><span>№ ${tp} – ${esc(taskTitle(tp))}</span></label>`).join('')}
      </div>
    </details>
    <div id="vh8-plan-out" class="sostav-otvet" role="status"></div>
  </section>`;

  q('#vh8-tab-variant').onclick = () => { activeTab = 'variant'; renderTabs(); };
  q('#vh8-tab-train').onclick = () => { activeTab = 'train'; renderTabs(); renderTrain(); };
  q('#vh8-tab-plan').onclick = () => { activeTab = 'plan'; renderTabs(); renderPlan(); };

  q('#vh8-variant').onchange = (e) => { schitaem('vprhim8'); resetVariant(gotovyyVariant(e.target.value)); };
  q('#vh8-new-var').onclick = () => { schitaem('vprhim8'); resetVariant(sobratVariant()); };
  q('#vh8-reset').onclick = () => { resetVariant(variantTasks); };
  q('#vh8-timer-on').onchange = (e) => {
    timerOn = e.target.checked;
    q('#vh8-timer-val').hidden = !timerOn;
    if (timerOn) startTimer();
    else clearInterval(timerId);
  };

  q('#vh8-tasks').addEventListener('input', (e) => {
    const card = e.target.closest('.vhvos-card');
    if (!card || e.target.matches('.vhvos-self-sel')) return;
    if (zapomnit(answers[Number(card.dataset.idx)], e.target)) schitaem('vprhim8');
  });

  q('#vh8-tasks').addEventListener('change', (e) => {
    const card = e.target.closest('.vhvos-card');
    if (!card || !e.target.matches('.vhvos-self-sel')) return;
    schitaem('vprhim8');
    const idx = Number(card.dataset.idx);
    zapomnit(answers[idx], e.target);
    scores[idx] = proveritOtvet(variantTasks[idx], answers[idx]).bally;
    renderVariant();
    renderPlan();
  });

  q('#vh8-tasks').addEventListener('click', (e) => {
    const btn = e.target.closest('.vhvos-chk');
    if (!btn) return;
    schitaem('vprhim8');
    const idx = Number(btn.dataset.idx);
    checked[idx] = true;
    scores[idx] = proveritOtvet(variantTasks[idx], answers[idx]).bally;
    renderVariant();
    renderPlan();
  });

  q('#vh8-train-box').addEventListener('input', (e) => { zapomnit(trainAns, e.target); });
  q('#vh8-train-box').addEventListener('change', (e) => {
    if (e.target.matches('.vhvos-self-sel')) zapomnit(trainAns, e.target);
  });
  q('#vh8-check-all').onclick = () => {
    schitaem('vprhim8');
    variantTasks.forEach((t, idx) => {
      checked[idx] = true;
      scores[idx] = proveritOtvet(t, answers[idx]).bally;
    });
    renderVariant();
    renderPlan();
    q('#vh8-summary').scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  q('#vh8-train-sel').onchange = (e) => {
    schitaem('vprhim8');
    trainType = e.target.value;
    trainIdx = 0;
    renderTrain();
  };

  q('#vh8-target').onchange = () => { schitaem('vprhim8'); renderPlan(); };
  q('#vh8-date').onchange = () => { schitaem('vprhim8'); renderPlan(); };
  q('#vh8-pane-plan').addEventListener('change', (e) => {
    if (e.target.matches('.vhvos-topic-chk')) { schitaem('vprhim8'); renderPlan(); }
  });

  renderTabs();
  renderVariant();
  renderPlan();
  startTimer();
  gotovo('vprhim8');
}
