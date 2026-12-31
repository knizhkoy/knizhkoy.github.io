// Страница «ВПР по географии 7 класс»: три помощника внутри #vprgeo7.
import { META, TASKS, TYPE_ORDER, VARIANTS } from './engine/vprgeo7-dannye.js';
import {
  ballySlovo, esc, gotovyyVariant, itogVariantBally, ocenkaPoBallam,
  podgotovkaPoTemam, proveritOtvet, sklonenie, sobratVariant,
  svgZadaniya, zadaniyaPoTipu,
} from './engine/vprgeo7.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('vprgeo7');
if (root) {
  let variantTasks = gotovyyVariant(0);
  let answers = variantTasks.map((t) => (Number(t.type) === 7 ? { tJan: '', tJul: '', amp: '', prec: '', month: '' } : ''));
  let checked = variantTasks.map(() => false);
  let scores = variantTasks.map(() => 0);
  let timerOn = false;
  let timerSec = META.minutes * 60;
  let timerId = null;
  let activeTab = 'variant';

  // Тренажёр одного номера
  let trainType = '1';
  let trainIdx = 0;
  let trainOk = 0;
  let trainTotal = 0;
  let trainCounted = false;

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
      else clearInterval(timerId);
      const out = q('#vg7-timer-val');
      if (out) out.textContent = timerSec ? fmtTime(timerSec) : 'время вышло';
    }, 1000);
  }

  function renderTabs() {
    const tabs = ['variant', 'train', 'plan'];
    tabs.forEach((id) => {
      q(`#vg7-tab-${id}`).classList.toggle('primary', activeTab === id);
      q(`#vg7-pane-${id}`).hidden = activeTab !== id;
    });
  }

  function extraDataHtml(t) {
    if (t.svgType === 'table_pop' && t.data?.rows) {
      return `<div class="vgsem-tbl-wrap"><table class="sheets vgsem-tbl">
        <thead><tr><th>№</th><th>Страна</th><th>Население, млн чел.</th></tr></thead>
        <tbody>${t.data.rows.map((r) => `<tr><td>${r.num}</td><td>${esc(r.name)}</td><td>${r.pop}</td></tr>`).join('')}</tbody>
      </table></div>`;
    }
    if (t.svgType === 'pie_age' && t.data?.rows) {
      return `<div class="vgsem-tbl-wrap"><table class="sheets vgsem-tbl">
        <thead><tr><th>Страна</th><th>До 15 лет</th><th>15–64</th><th>65+</th></tr></thead>
        <tbody>${t.data.rows.map((r) => `<tr><td>${esc(r.name)}</td><td>${r.young}%</td><td>${r.adult}%</td><td>${r.old}%</td></tr>`).join('')}</tbody>
      </table></div>`;
    }
    return '';
  }

  function climatTableInputs(t, idx, valObj, isTrain = false) {
    const pfx = isTrain ? 'vg7-tr7' : `vg7-c7-${idx}`;
    const mLbl = esc(t.data?.monthLabel || 'Месяц осадков');
    const v = valObj || { tJan: '', tJul: '', amp: '', prec: '', month: '' };
    return `<div class="vgsem-c7-grid">
      <label class="vgsem-lbl" for="${pfx}-jan">Темп. января, °C
        <input id="${pfx}-jan" class="vgsem-in vgsem-c7" data-idx="${idx}" data-field="tJan" type="text" autocomplete="off" value="${esc(v.tJan)}" placeholder="напр. +26 или −12">
      </label>
      <label class="vgsem-lbl" for="${pfx}-jul">Темп. июля, °C
        <input id="${pfx}-jul" class="vgsem-in vgsem-c7" data-idx="${idx}" data-field="tJul" type="text" autocomplete="off" value="${esc(v.tJul)}" placeholder="напр. +25">
      </label>
      <label class="vgsem-lbl" for="${pfx}-amp">Амплитуда, °C
        <input id="${pfx}-amp" class="vgsem-in vgsem-c7" data-idx="${idx}" data-field="amp" type="text" autocomplete="off" value="${esc(v.amp)}" placeholder="разница макс. и мин.">
      </label>
      <label class="vgsem-lbl" for="${pfx}-prec">Осадки за год, мм
        <input id="${pfx}-prec" class="vgsem-in vgsem-c7" data-idx="${idx}" data-field="prec" type="text" autocomplete="off" value="${esc(v.prec)}" placeholder="число с графика">
      </label>
      <label class="vgsem-lbl vgsem-span2" for="${pfx}-mon">${mLbl}
        <input id="${pfx}-mon" class="vgsem-in vgsem-c7" data-idx="${idx}" data-field="month" type="text" autocomplete="off" value="${esc(v.month)}" placeholder="название месяца">
      </label>
    </div>`;
  }

  function collectMistakes() {
    const list = [];
    variantTasks.forEach((t, idx) => {
      if (checked[idx] && scores[idx] < t.points) list.push(t.type);
    });
    return [...new Set(list)];
  }

  function renderVariant() {
    const box = q('#vg7-tasks');
    box.innerHTML = variantTasks.map((t, idx) => {
      const tpNum = Number(t.type);
      const partLabel = tpNum <= 9 ? 'Часть 1' : 'Часть 2';
      const typeLabel = !t.auto ? 'развёрнутый ответ' : tpNum === 7 ? 'таблица (2/1/0 б.)' : 'краткий ответ';
      const svg = svgZadaniya(t);
      const extra = extraDataHtml(t);
      const optsHtml = t.options
        ? `<ol class="vgsem-opts">${t.options.map((o) => `<li>${esc(o)}</li>`).join('')}</ol>`
        : '';

      let inputHtml = '';
      if (tpNum === 7) {
        inputHtml = `${climatTableInputs(t, idx, answers[idx], false)}
          <div class="vgsem-btns"><button type="button" class="btn primary vgsem-chk" data-idx="${idx}">Проверить таблицу</button></div>`;
      } else if (tpNum === 2) {
        const cur = String(answers[idx] || '');
        inputHtml = `<div class="vgsem-map-btns">${['1', '2', '3', '4'].map((n) => `<button type="button" class="btn${cur === n ? ' primary' : ''} vgsem-pick" data-idx="${idx}" data-val="${n}">Точка ${n}</button>`).join('')}</div>
          <div class="vgsem-row"><label class="vgsem-lbl" for="vg7-in-${idx}">Выбранная точка</label><input id="vg7-in-${idx}" class="vgsem-in" data-idx="${idx}" type="text" autocomplete="off" value="${esc(cur)}" placeholder="1–4"><button type="button" class="btn primary vgsem-chk" data-idx="${idx}">Проверить</button></div>`;
      } else if (t.auto) {
        inputHtml = `<div class="vgsem-row"><label class="vgsem-lbl" for="vg7-in-${idx}">Ваш ответ</label><input id="vg7-in-${idx}" class="vgsem-in" data-idx="${idx}" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" value="${esc(answers[idx])}" placeholder="${t.options ? 'Номер 1–4' : 'Ответ'}"><button type="button" class="btn primary vgsem-chk" data-idx="${idx}">Проверить</button></div>`;
      } else {
        inputHtml = `<div class="vgsem-row vgsem-col"><label class="vgsem-lbl" for="vg7-in-${idx}">Ваш развёрнутый ответ (сверьте с образцом)</label><textarea id="vg7-in-${idx}" class="vgsem-area" data-idx="${idx}" rows="3" placeholder="Запишите объяснение">${esc(answers[idx])}</textarea><div class="vgsem-btns"><button type="button" class="btn primary vgsem-chk" data-idx="${idx}">Сверить с образцом</button></div></div>`;
      }

      let resHtml = '';
      if (checked[idx]) {
        const steps = t.steps.map((s) => `<li>${esc(s)}</li>`).join('');
        if (t.auto) {
          const ok = scores[idx] === t.points;
          const partial = tpNum === 7 && scores[idx] === 1;
          const cls = ok ? 'vgsem-ok' : partial ? 'vgsem-part' : 'vgsem-err';
          const lbl = ok ? 'Верно!' : partial ? 'Частично верно (1 ошибка).' : 'Пока неверно.';
          resHtml = `<div class="vgsem-res ${cls}">
            <p><b>${lbl}</b> Баллы: ${scores[idx]} из ${t.points}. Правильный ответ: <b>${esc(t.displayAnswer)}</b></p>
            <ol class="vgsem-steps">${steps}</ol>
            <p class="hint">Основание: ${esc(t.fakt)}</p>
          </div>`;
        } else {
          resHtml = `<div class="vgsem-res vgsem-sample">
            <p><b>Образец ответа:</b> ${esc(t.displayAnswer)}</p>
            <ol class="vgsem-steps">${steps}</ol>
            <p class="hint">${esc(t.criteria)}</p>
            <label class="vgsem-lbl">Поставьте себе баллы:
              <select class="vgsem-self" data-idx="${idx}">
                <option value="0"${scores[idx] === 0 ? ' selected' : ''}>0 баллов</option>
                <option value="1"${scores[idx] === 1 ? ' selected' : ''}>1 балл</option>
              </select>
            </label>
          </div>`;
        }
      }

      return `<article class="vgsem-card" id="vg7-card-${idx}">
        <div class="vgsem-head"><h3>Задание ${esc(t.type)} <span class="vgsem-badge">${ballySlovo(t.points)}</span></h3><span class="vgsem-part-lbl">${partLabel} · ${typeLabel}</span></div>
        <p class="vgsem-prompt">${esc(t.prompt)}</p>
        ${svg}
        ${extra}
        ${optsHtml}
        <details class="vgsem-hint"><summary>Подсказка</summary><p>${esc(t.hint)}</p></details>
        ${inputHtml}
        ${resHtml}
      </article>`;
    }).join('');
    updateSummary();
  }

  function updateSummary() {
    const sum = itogVariantBally(variantTasks, scores);
    const doneCount = checked.filter(Boolean).length;
    const allDone = doneCount === variantTasks.length;
    const mark = allDone ? `«${ocenkaPoBallam(sum)}»` : 'после проверки всех 17';
    const mist = collectMistakes();
    const out = q('#vg7-summary');
    out.innerHTML = `<div class="sk-itogo"><span>Набрано баллов:</span> <b>${sum} из ${META.maxPoints}</b> <span>Отметка: <b>${mark}</b></span></div>
      <p>Проверено заданий: ${doneCount} из ${variantTasks.length} (часть 1: № 1–9, часть 2: № 10–17). ${mist.length ? `Есть ошибки в номерах: <b>${mist.join(', ')}</b>.` : doneCount ? 'Пока без ошибок.' : 'По описанию ВПР 2027 года: максимум 18 баллов, шкала 0–4 / 5–9 / 10–15 / 16–18.'}</p>`;
  }

  function resetVariant(list) {
    variantTasks = list;
    answers = variantTasks.map((t) => (Number(t.type) === 7 ? { tJan: '', tJul: '', amp: '', prec: '', month: '' } : ''));
    checked = variantTasks.map(() => false);
    scores = variantTasks.map(() => 0);
    timerSec = META.minutes * 60;
    const out = q('#vg7-timer-val');
    if (out) out.textContent = fmtTime(timerSec);
    renderVariant();
    renderPlan();
  }

  function renderTrain() {
    const pool = zadaniyaPoTipu(trainType);
    const t = pool[trainIdx % pool.length];
    const tpNum = Number(t.type);
    const box = q('#vg7-train-box');
    const optsHtml = t.options
      ? `<ol class="vgsem-opts">${t.options.map((o) => `<li>${esc(o)}</li>`).join('')}</ol>`
      : '';
    const extra = extraDataHtml(t);
    const trainInput = tpNum === 7
      ? climatTableInputs(t, 0, { tJan: '', tJul: '', amp: '', prec: '', month: '' }, true)
      : `<input id="vg7-train-in" class="vgsem-in" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="${t.options ? 'Номер 1–4' : 'Ответ'}">`;

    box.innerHTML = `<p class="sk-schet">${trainTotal ? `Решено верно: ${trainOk} из ${trainTotal}` : 'Выберите номер и решите задание'}</p>
      <article class="vgsem-card">
        <div class="vgsem-head"><h3>Задание ${esc(t.type)} · ${esc(t.title)}</h3><span class="vgsem-badge">${ballySlovo(t.points)}</span></div>
        <p class="vgsem-prompt">${esc(t.prompt)}</p>
        ${svgZadaniya(t)}
        ${extra}
        ${optsHtml}
        <details class="vgsem-hint"><summary>Подсказка</summary><p>${esc(t.hint)}</p></details>
        <div class="vgsem-row ${tpNum === 7 ? 'vgsem-col' : ''}">
          ${tpNum === 7 ? '' : '<label class="vgsem-lbl" for="vg7-train-in">Ваш ответ</label>'}
          ${trainInput}
          <div class="vgsem-btns">
            <button type="button" class="btn primary" id="vg7-train-chk">${t.auto ? 'Проверить' : 'Показать образец'}</button>
            <button type="button" class="btn" id="vg7-train-next">Следующее</button>
          </div>
        </div>
        <div id="vg7-train-res" role="status"></div>
      </article>`;
    trainCounted = false;

    q('#vg7-train-chk').onclick = () => {
      schitaem('vprgeo7');
      const resBox = q('#vg7-train-res');
      const steps = t.steps.map((s) => `<li>${esc(s)}</li>`).join('');
      if (t.auto) {
        let rawVal;
        if (tpNum === 7) {
          rawVal = {
            tJan: q('#vg7-tr7-jan').value,
            tJul: q('#vg7-tr7-jul').value,
            amp: q('#vg7-tr7-amp').value,
            prec: q('#vg7-tr7-prec').value,
            month: q('#vg7-tr7-mon').value,
          };
        } else {
          rawVal = q('#vg7-train-in').value;
        }
        const r = proveritOtvet(t, rawVal);
        if (!trainCounted) {
          trainCounted = true;
          trainTotal += 1;
          if (r.verno) trainOk += 1;
        }
        const partial = tpNum === 7 && r.bally === 1;
        resBox.innerHTML = `<div class="vgsem-res ${r.verno ? 'vgsem-ok' : partial ? 'vgsem-part' : 'vgsem-err'}">
          <p><b>${r.verno ? 'Верно!' : partial ? 'Частично верно (1 из 2 баллов).' : 'Пока нет.'}</b> Правильный ответ: <b>${esc(t.displayAnswer)}</b></p>
          <ol class="vgsem-steps">${steps}</ol>
        </div>`;
      } else {
        if (!trainCounted) {
          trainCounted = true;
          trainTotal += 1;
          trainOk += 1;
        }
        resBox.innerHTML = `<div class="vgsem-res vgsem-sample">
          <p><b>Образец ответа:</b> ${esc(t.displayAnswer)}</p>
          <ol class="vgsem-steps">${steps}</ol>
          <p class="hint">${esc(t.criteria)}</p>
        </div>`;
      }
      q('.sk-schet').textContent = `Решено верно: ${trainOk} из ${trainTotal}`;
    };

    q('#vg7-train-next').onclick = () => {
      schitaem('vprgeo7');
      trainIdx = (trainIdx + 1) % pool.length;
      renderTrain();
    };
  }

  function renderPlan() {
    const mist = collectMistakes();
    const chosen = Array.from(root.querySelectorAll('.vgsem-topic-chk:checked')).map((el) => el.value);
    const allWeak = [...new Set([...mist, ...chosen])];
    const targetGrade = Number(q('#vg7-goal').value) || 4;
    const goalMin = targetGrade === 5 ? 16 : targetGrade === 4 ? 10 : 5;
    const dateVal = q('#vg7-date').value;
    const { daysLeft, potentialPts, topics, plan } = podgotovkaPoTemam(allWeak, dateVal);
    const out = q('#vg7-plan-out');
    out.innerHTML = `<p>Цель: отметка <b>«${targetGrade}»</b> (от ${goalMin} баллов из 18). До выбранной даты осталось <b>${daysLeft} ${sklonenie(daysLeft, 'день', 'дня', 'дней')}</b>. Выбранные темы дадут до <b>+${ballySlovo(potentialPts)}</b>.</p>
      <p>Приоритет (сначала задания с 2 баллами): ${topics.map((x) => `<b>№ ${esc(x.type)}</b> (${esc(x.title)}, ${ballySlovo(x.points)})`).join(', ')}.</p>
      <ol class="vgsem-steps">${plan.map((p) => `<li><b>День ${p.day}:</b> № ${esc(p.type)} – ${esc(p.title)}. ${esc(p.note)}</li>`).join('')}</ol>`;
  }

  root.innerHTML = `<div class="vgsem-tabs" role="tablist">
    <button type="button" class="btn primary" id="vg7-tab-variant">Вариант</button>
    <button type="button" class="btn" id="vg7-tab-train">Один номер</button>
    <button type="button" class="btn" id="vg7-tab-plan">Мой план</button>
  </div>

  <section id="vg7-pane-variant">
    <div class="vgsem-controls">
      <label class="vgsem-lbl">Вариант
        <select id="vg7-variant">
          ${VARIANTS.map((_, i) => `<option value="${i}">Вариант ${i + 1}</option>`).join('')}
        </select>
      </label>
      <button type="button" class="btn" id="vg7-new-var">Собрать новый</button>
      <label class="vgsem-gal"><input type="checkbox" id="vg7-timer-on"><span>Таймер <b id="vg7-timer-val">${fmtTime(timerSec)}</b></span></label>
    </div>
    <div id="vg7-summary" class="sostav-otvet" role="status"></div>
    <div id="vg7-tasks"></div>
    <div class="vgsem-btns">
      <button type="button" class="btn primary" id="vg7-check-all">Проверить весь вариант</button>
      <button type="button" class="btn" id="vg7-reset">Очистить ответы</button>
    </div>
  </section>

  <section id="vg7-pane-train" hidden>
    <div class="vgsem-controls">
      <label class="vgsem-lbl">Номер задания
        <select id="vg7-train-sel">
          ${TYPE_ORDER.map((tp) => `<option value="${tp}">№ ${tp} – ${esc(taskTitle(tp))}</option>`).join('')}
        </select>
      </label>
    </div>
    <div id="vg7-train-box"></div>
  </section>

  <section id="vg7-pane-plan" hidden>
    <div class="vgsem-controls">
      <label class="vgsem-lbl" for="vg7-goal">Нужная отметка
        <select id="vg7-goal">
          <option value="3">«3» (от 5 баллов)</option>
          <option value="4" selected>«4» (от 10 баллов)</option>
          <option value="5">«5» (от 16 баллов)</option>
        </select>
      </label>
      <label class="vgsem-lbl" for="vg7-date">Дата работы
        <input type="date" id="vg7-date" value="2027-04-20">
      </label>
    </div>
    <p class="hint">Отметьте темы, которые вызывают трудности, или сначала решите вариант – ошибки добавятся сами.</p>
    <div class="vgsem-topics">
      ${TYPE_ORDER.map((tp) => `<label class="vgsem-gal"><input type="checkbox" class="vgsem-topic-chk" value="${tp}"><span>№ ${tp} – ${esc(taskTitle(tp))}</span></label>`).join('')}
    </div>
    <div id="vg7-plan-out" class="sostav-otvet" role="status"></div>
  </section>`;

  // Вкладки
  q('#vg7-tab-variant').onclick = () => { activeTab = 'variant'; renderTabs(); };
  q('#vg7-tab-train').onclick = () => { activeTab = 'train'; renderTabs(); renderTrain(); };
  q('#vg7-tab-plan').onclick = () => { activeTab = 'plan'; renderTabs(); renderPlan(); };

  // Вариант
  q('#vg7-variant').onchange = (e) => { schitaem('vprgeo7'); resetVariant(gotovyyVariant(e.target.value)); };
  q('#vg7-new-var').onclick = () => { schitaem('vprgeo7'); resetVariant(sobratVariant()); };
  q('#vg7-reset').onclick = () => { resetVariant(variantTasks); };
  q('#vg7-timer-on').onchange = (e) => {
    timerOn = e.target.checked;
    if (timerOn) startTimer();
    else clearInterval(timerId);
  };

  q('#vg7-tasks').addEventListener('input', (e) => {
    const idx = e.target.dataset?.idx;
    if (idx === undefined) return;
    schitaem('vprgeo7');
    if (e.target.matches('.vgsem-c7')) {
      const f = e.target.dataset.field;
      answers[Number(idx)][f] = e.target.value;
    } else if (e.target.matches('.vgsem-in, .vgsem-area')) {
      answers[Number(idx)] = e.target.value;
    }
  });

  q('#vg7-tasks').addEventListener('change', (e) => {
    const idx = e.target.dataset?.idx;
    if (idx !== undefined && e.target.matches('.vgsem-self')) {
      scores[Number(idx)] = Number(e.target.value);
      updateSummary();
      renderPlan();
    }
  });

  q('#vg7-tasks').addEventListener('click', (e) => {
    const pickBtn = e.target.closest('.vgsem-pick');
    if (pickBtn) {
      schitaem('vprgeo7');
      const idx = Number(pickBtn.dataset.idx);
      answers[idx] = pickBtn.dataset.val;
      renderVariant();
      return;
    }
    const btn = e.target.closest('.vgsem-chk');
    if (!btn) return;
    schitaem('vprgeo7');
    const idx = Number(btn.dataset.idx);
    const t = variantTasks[idx];
    checked[idx] = true;
    if (t.auto) scores[idx] = proveritOtvet(t, answers[idx]).bally;
    renderVariant();
    renderPlan();
  });

  q('#vg7-check-all').onclick = () => {
    schitaem('vprgeo7');
    variantTasks.forEach((t, idx) => {
      checked[idx] = true;
      if (t.auto) scores[idx] = proveritOtvet(t, answers[idx]).bally;
    });
    renderVariant();
    renderPlan();
    q('#vg7-summary').scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  // Тренажёр
  q('#vg7-train-sel').onchange = (e) => {
    schitaem('vprgeo7');
    trainType = e.target.value;
    trainIdx = 0;
    renderTrain();
  };

  // План
  q('#vg7-goal').onchange = () => { schitaem('vprgeo7'); renderPlan(); };
  q('#vg7-date').onchange = () => { schitaem('vprgeo7'); renderPlan(); };
  q('#vg7-pane-plan').addEventListener('change', (e) => {
    if (e.target.matches('.vgsem-topic-chk')) { schitaem('vprgeo7'); renderPlan(); }
  });

  renderVariant();
  renderPlan();
  renderTabs();
  gotovo('vprgeo7');
}
