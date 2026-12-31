// Страница «ВПР по географии 6 класс 2027»: четыре вкладки внутри #vprgeo6.
import { META, TASKS } from './engine/vprgeo6-dannye.js';
import {
  ballySlovo, esc, gotovyyVariant, itogVariantBally, mapCoordFromSvg,
  ocenitChastichno, ocenkaPoBallam, podgotovkaPoTemam, proveritOtvet,
  raschetTemperatury, sklonenie, sobratVariant, svgZadaniya, zadaniyaPoTipu,
} from './engine/vprgeo6.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('vprgeo6');
if (root) {
  let variantTasks = gotovyyVariant(0);
  let answers = variantTasks.map(() => '');
  let pins = variantTasks.map(() => null);
  let checked = variantTasks.map(() => false);
  let scores = variantTasks.map(() => 0);
  let timerOn = false;
  let timerSec = META.minutes * 60;
  let timerId = null;
  let activeTab = 'variant';

  // Тренажёр по одному номеру
  let trainType = '1';
  let trainIdx = 0;
  let trainOk = 0;
  let trainTotal = 0;
  let trainCounted = false;
  let trainPin = null;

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
      const out = q('#vg6-timer-val');
      if (out) out.textContent = timerSec ? fmtTime(timerSec) : 'время вышло';
    }, 1000);
  }

  function renderTabs() {
    const tabs = ['variant', 'train', 'plan', 'temp'];
    tabs.forEach((id) => {
      const btn = q(`#vg6-tab-${id}`);
      const pane = q(`#vg6-pane-${id}`);
      if (btn) btn.classList.toggle('primary', activeTab === id);
      if (pane) pane.hidden = activeTab !== id;
    });
  }

  function collectMistakes() {
    const list = [];
    variantTasks.forEach((t, idx) => {
      if (checked[idx] && scores[idx] < t.points) list.push(t.type);
    });
    return [...new Set(list)];
  }

  function pinText(p) {
    if (!p) return 'Нажмите на карту, чтобы поставить метку.';
    return `Отмечено: ${Math.abs(p.lat)}° ${p.lat >= 0 ? 'с.ш.' : 'ю.ш.'}, ${Math.abs(p.lon)}° ${p.lon >= 0 ? 'в.д.' : 'з.д.'}`;
  }

  function renderVariant() {
    const box = q('#vg6-tasks');
    box.innerHTML = variantTasks.map((t, idx) => {
      const partLabel = t.part === 1 ? 'Часть 1' : 'Часть 2';
      const typeLabel = t.kind === 'map'
        ? 'метка на карте'
        : t.auto
          ? 'краткий ответ'
          : 'развёрнутый ответ';
      const svg = svgZadaniya(t, t.kind === 'map' ? pins[idx] : null);
      const optsHtml = t.options
        ? `<ol class="vgshe-opts">${t.options.map((o) => `<li>${esc(o)}</li>`).join('')}</ol>`
        : '';

      let inputHtml = '';
      if (t.kind === 'map') {
        inputHtml = `<div class="vgshe-row">
          <span class="vgshe-lbl" id="vg6-map-st-${idx}">${esc(pinText(pins[idx]))}</span>
          <input id="vg6-in-${idx}" class="vgshe-in" data-idx="${idx}" type="hidden" value="${esc(answers[idx])}">
          <button type="button" class="btn primary vgshe-chk" data-idx="${idx}">Проверить</button>
        </div>`;
      } else if (t.auto) {
        inputHtml = `<div class="vgshe-row"><label class="vgshe-lbl" for="vg6-in-${idx}">Ваш ответ</label><input id="vg6-in-${idx}" class="vgshe-in" data-idx="${idx}" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" value="${esc(answers[idx])}" placeholder="${t.options ? 'Номер 1–4' : 'Ответ'}"><button type="button" class="btn primary vgshe-chk" data-idx="${idx}">Проверить</button></div>`;
      } else {
        inputHtml = `<div class="vgshe-row vgshe-col"><label class="vgshe-lbl" for="vg6-in-${idx}">Черновик ответа (сверьте себя с образцом и критериями)</label><textarea id="vg6-in-${idx}" class="vgshe-area" data-idx="${idx}" rows="3" placeholder="Запишите свой ответ">${esc(answers[idx])}</textarea><div class="vgshe-btns"><button type="button" class="btn primary vgshe-chk" data-idx="${idx}">Сверить с образцом</button></div></div>`;
      }

      let resHtml = '';
      if (checked[idx]) {
        const steps = t.steps.map((s) => `<li>${esc(s)}</li>`).join('');
        if (t.auto) {
          const ok = scores[idx] === t.points;
          resHtml = `<div class="vgshe-res ${ok ? 'vgshe-ok' : 'vgshe-err'}">
            <p><b>${ok ? 'Верно!' : 'Пока неверно.'}</b> Баллы: ${scores[idx]} из ${t.points}. Правильный ответ: <b>${esc(t.displayAnswer)}</b></p>
            <ol class="vgshe-steps">${steps}</ol>
            <p class="hint">Правило: ${esc(t.fakt)}</p>
          </div>`;
        } else {
          const optsSel = [];
          for (let b = 0; b <= t.points; b++) {
            optsSel.push(`<option value="${b}"${scores[idx] === b ? ' selected' : ''}>${b} ${sklonenie(b, 'балл', 'балла', 'баллов')}</option>`);
          }
          const selfList = Array.isArray(t.selfCheck) && t.selfCheck.length
            ? `<ul class="vgshe-steps">${t.selfCheck.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`
            : '';
          resHtml = `<div class="vgshe-res vgshe-sample">
            <p><b>Образец ответа:</b> ${esc(t.displayAnswer)}</p>
            <ol class="vgshe-steps">${steps}</ol>
            <p class="hint"><b>Критерии (0–${t.points} балла):</b> ${esc(t.criteria)}</p>
            ${selfList}
            <label class="vgshe-lbl">Самооценка:
              <select class="vgshe-self" data-idx="${idx}">${optsSel.join('')}</select>
            </label>
          </div>`;
        }
      }

      const figClass = t.svgType === 'worldMap' ? 'vgshe-fig vgshe-fig-wide' : 'vgshe-fig';
      const figData = t.kind === 'map' ? ` data-map-idx="${idx}"` : '';
      return `<article class="vgshe-card" id="vg6-card-${idx}">
        <div class="vgshe-head"><h3>Задание ${esc(t.type)} <span class="vgshe-badge">${ballySlovo(t.points)}</span></h3><span class="vgshe-part">${partLabel} · уровень ${esc(t.level)} · ${typeLabel}</span></div>
        <p class="vgshe-prompt">${esc(t.prompt)}</p>
        ${svg ? `<div class="${figClass}"${figData}>${svg}</div>` : ''}
        ${optsHtml}
        ${inputHtml}
        <details class="vgshe-hintbox"><summary>Подсказка</summary><p>${esc(t.hint)}</p></details>
        ${resHtml}
      </article>`;
    }).join('');
    updateSummary();
  }

  function updateSummary() {
    const out = q('#vg6-summary');
    const done = checked.filter(Boolean).length;
    if (done === 0) {
      out.innerHTML = `<p>Решено заданий: <b>0 из ${variantTasks.length}</b>. Отметка появится после проверки всех заданий варианта.</p>`;
      return;
    }
    const pts = itogVariantBally(variantTasks, scores);
    if (done < variantTasks.length) {
      out.innerHTML = `<p>Проверено заданий: <b>${done} из ${variantTasks.length}</b>. Набрано: <b>${ballySlovo(pts)} из ${META.maxPoints}</b>. Отметка появится после проверки всех заданий.</p>`;
      return;
    }
    const mark = ocenkaPoBallam(pts);
    const bad = collectMistakes();
    const badHtml = bad.length
      ? `<p>Стоит повторить номера: <b>${bad.join(', ')}</b>.</p>`
      : '<p>Все задания выполнены на максимум баллов!</p>';
    out.innerHTML = `<div class="vgshe-itog">
      <p class="sk-itogo">Итог: ${ballySlovo(pts)} из ${META.maxPoints} · отметка «${mark}»</p>
      <p>Шкала по описанию ВПР 2027 года: ${META.scaleText}.</p>
      ${badHtml}
    </div>`;
  }

  function loadVariant(tasks) {
    variantTasks = tasks;
    answers = variantTasks.map(() => '');
    pins = variantTasks.map(() => null);
    checked = variantTasks.map(() => false);
    scores = variantTasks.map(() => 0);
    renderVariant();
  }

  function svgCoordsFromEvent(svgEl, ev) {
    const rect = svgEl.getBoundingClientRect();
    const vb = (svgEl.getAttribute('viewBox') || '0 0 404 198').split(/\s+/).map(Number);
    const sx = ((ev.clientX - rect.left) / rect.width) * vb[2];
    const sy = ((ev.clientY - rect.top) / rect.height) * vb[3];
    return mapCoordFromSvg(sx, sy);
  }

  // ---------- Тренажёр одного номера ----------
  function renderTrain() {
    const pool = zadaniyaPoTipu(trainType);
    if (trainIdx >= pool.length) trainIdx = 0;
    const t = pool[trainIdx];
    const svg = svgZadaniya(t, t.kind === 'map' ? trainPin : null);
    const optsHtml = t.options
      ? `<ol class="vgshe-opts">${t.options.map((o) => `<li>${esc(o)}</li>`).join('')}</ol>`
      : '';
    const figClass = t.svgType === 'worldMap' ? 'vgshe-fig vgshe-fig-wide' : 'vgshe-fig';
    const box = q('#vg6-train-box');
    box.innerHTML = `<div class="vgshe-card">
      <div class="vgshe-head"><h3>№ ${esc(t.type)} · ${esc(t.title)}</h3><span class="vgshe-part">Задача ${trainIdx + 1} из ${pool.length}</span></div>
      <p class="vgshe-prompt">${esc(t.prompt)}</p>
      ${svg ? `<div class="${figClass}" id="vg6-train-fig">${svg}</div>` : ''}
      ${optsHtml}
      ${t.kind === 'map'
        ? `<div class="vgshe-row"><span class="vgshe-lbl" id="vg6-train-map-st">${esc(pinText(trainPin))}</span><input id="vg6-train-in" type="hidden" value="${trainPin ? `${trainPin.lat},${trainPin.lon}` : ''}"><button type="button" class="btn primary" id="vg6-train-chk">Проверить</button><button type="button" class="btn" id="vg6-train-next">Дальше</button></div>`
        : t.auto
          ? `<div class="vgshe-row"><label class="vgshe-lbl" for="vg6-train-in">Ответ</label><input id="vg6-train-in" class="vgshe-in" type="text" autocomplete="off" placeholder="${t.options ? 'Номер 1–4' : 'Ответ'}"><button type="button" class="btn primary" id="vg6-train-chk">Проверить</button><button type="button" class="btn" id="vg6-train-next">Дальше</button></div>`
          : `<div class="vgshe-row vgshe-col"><label class="vgshe-lbl" for="vg6-train-in">Ваш ответ</label><textarea id="vg6-train-in" class="vgshe-area" rows="3" placeholder="Запишите ответ"></textarea><div class="vgshe-btns"><button type="button" class="btn primary" id="vg6-train-chk">Сверить с образцом</button><button type="button" class="btn" id="vg6-train-next">Дальше</button></div></div>`}
      <details class="vgshe-hintbox"><summary>Подсказка</summary><p>${esc(t.hint)}</p></details>
      <div id="vg6-train-res"></div>
    </div>
    <p class="vgshe-score">Верно: <b>${trainOk}</b> из <b>${trainTotal}</b></p>`;
    trainCounted = false;

    if (t.kind === 'map') {
      const fig = q('#vg6-train-fig');
      if (fig) {
        fig.addEventListener('click', (ev) => {
          const svgEl = fig.querySelector('svg');
          if (!svgEl) return;
          trainPin = svgCoordsFromEvent(svgEl, ev);
          fig.innerHTML = svgZadaniya(t, trainPin);
          q('#vg6-train-in').value = `${trainPin.lat},${trainPin.lon}`;
          q('#vg6-train-map-st').textContent = pinText(trainPin);
        });
      }
    }

    const chkBtn = q('#vg6-train-chk');
    if (chkBtn) {
      chkBtn.addEventListener('click', () => {
        schitaem('vprgeo6');
        const val = q('#vg6-train-in').value;
        const rBox = q('#vg6-train-res');
        if (t.auto) {
          const r = proveritOtvet(t, val);
          if (!trainCounted && !r.pusto) {
            trainTotal += 1;
            if (r.verno) trainOk += 1;
            trainCounted = true;
          }
          rBox.innerHTML = `<div class="vgshe-res ${r.verno ? 'vgshe-ok' : 'vgshe-err'}">
            <p><b>${r.pusto ? 'Сначала введите ответ или отметьте точку на карте.' : r.verno ? 'Верно!' : 'Пока неверно.'}</b> Правильный ответ: <b>${esc(t.displayAnswer)}</b></p>
            <ol class="vgshe-steps">${t.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
          </div>`;
        } else {
          rBox.innerHTML = `<div class="vgshe-res vgshe-sample">
            <p><b>Образец ответа:</b> ${esc(t.displayAnswer)}</p>
            <ol class="vgshe-steps">${t.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
            <p class="hint"><b>Критерии (0–${t.points} балла):</b> ${esc(t.criteria)}</p>
          </div>`;
        }
        const scEl = q('.vgshe-score');
        if (scEl) scEl.innerHTML = `Верно: <b>${trainOk}</b> из <b>${trainTotal}</b>`;
      });
    }
    const nextBtn = q('#vg6-train-next');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        trainIdx = (trainIdx + 1) % pool.length;
        trainPin = null;
        renderTrain();
      });
    }
  }

  // ---------- План подготовки ----------
  function renderPlan() {
    const goal = Number(q('#vg6-plan-goal').value) || 4;
    const dateVal = q('#vg6-plan-date').value;
    const checkedWeak = [...root.querySelectorAll('.vgshe-weak:checked')].map((el) => el.value);
    const { daysLeft, topics, plan } = podgotovkaPoTemam(checkedWeak, dateVal);
    const needMin = goal === 5 ? 16 : goal === 4 ? 10 : 5;
    const out = q('#vg6-plan-out');
    out.innerHTML = `<div class="sostav-otvet">
      <p><b>Цель:</b> отметка «${goal}» (не меньше ${needMin} из ${META.maxPoints} баллов по описанию ВПР 2027 года). До выбранной даты: <b>${daysLeft} ${sklonenie(daysLeft, 'день', 'дня', 'дней')}</b>.</p>
      <p>В приоритете номера: ${topics.map((x) => `<b>№ ${esc(x.type)}</b> (${esc(x.title)})`).join(', ')}.</p>
      <ol class="vgshe-steps">${plan.slice(0, 14).map((p) => `<li><b>День ${p.day}</b> – № ${esc(p.type)} (${esc(p.title)}): ${esc(p.note)}</li>`).join('')}</ol>
    </div>`;
  }

  // ---------- Помощник температуры ----------
  function renderTempCalc() {
    const raw = q('#vg6-temp-in').value;
    const res = raschetTemperatury(raw);
    const out = q('#vg6-temp-out');
    if (res.error) {
      out.innerHTML = `<p class="hint">${esc(res.error)}</p>`;
      return;
    }
    const sign = res.exactMean ? '=' : '≈';
    out.innerHTML = `<p class="sk-itogo">Амплитуда = ${res.amp} °C · Средняя ${sign} ${res.mean} °C</p>
      <ol class="vgshe-steps">
        <li>Минимум = ${res.min} °C, максимум = ${res.max} °C.</li>
        <li>Амплитуда = ${res.max} − (${res.min}) = ${res.amp} °C.</li>
        <li>Сумма = ${res.sum} °C, измерений = ${res.count}.</li>
        <li>Средняя ${sign} ${res.sum} : ${res.count} ${sign} ${res.mean} °C.</li>
      </ol>`;
  }

  // ---------- События ----------
  ['variant', 'train', 'plan', 'temp'].forEach((id) => {
    const b = q(`#vg6-tab-${id}`);
    if (b) {
      b.addEventListener('click', () => {
        activeTab = id;
        renderTabs();
      });
    }
  });

  q('#vg6-var-sel').addEventListener('change', (e) => {
    schitaem('vprgeo6');
    loadVariant(gotovyyVariant(Number(e.target.value)));
  });

  q('#vg6-var-new').addEventListener('click', () => {
    schitaem('vprgeo6');
    loadVariant(sobratVariant());
  });

  q('#vg6-timer-toggle').addEventListener('change', (e) => {
    timerOn = e.target.checked;
    if (timerOn) {
      if (timerSec <= 0) timerSec = META.minutes * 60;
      startTimer();
    } else {
      clearInterval(timerId);
    }
  });

  q('#vg6-timer-reset').addEventListener('click', () => {
    timerSec = META.minutes * 60;
    const out = q('#vg6-timer-val');
    if (out) out.textContent = fmtTime(timerSec);
    if (timerOn) startTimer();
  });

  q('#vg6-tasks').addEventListener('input', (e) => {
    const idx = e.target.dataset?.idx;
    if (idx !== undefined && (e.target.classList.contains('vgshe-in') || e.target.classList.contains('vgshe-area'))) {
      answers[Number(idx)] = e.target.value;
    }
  });

  q('#vg6-tasks').addEventListener('click', (e) => {
    const mapWrap = e.target.closest('[data-map-idx]');
    if (mapWrap) {
      const svgEl = mapWrap.querySelector('svg');
      if (svgEl) {
        const idx = Number(mapWrap.dataset.mapIdx);
        const t = variantTasks[idx];
        const pin = svgCoordsFromEvent(svgEl, e);
        pins[idx] = pin;
        answers[idx] = `${pin.lat},${pin.lon}`;
        mapWrap.innerHTML = svgZadaniya(t, pin);
        const st = q(`#vg6-map-st-${idx}`);
        if (st) st.textContent = pinText(pin);
        const inp = q(`#vg6-in-${idx}`);
        if (inp) inp.value = answers[idx];
        return;
      }
    }

    const btn = e.target.closest('.vgshe-chk');
    if (!btn) return;
    schitaem('vprgeo6');
    const idx = Number(btn.dataset.idx);
    const t = variantTasks[idx];
    const inp = q(`#vg6-in-${idx}`);
    if (inp) answers[idx] = inp.value;
    checked[idx] = true;
    if (t.auto) {
      const r = proveritOtvet(t, answers[idx]);
      scores[idx] = r.bally;
    }
    renderVariant();
  });

  q('#vg6-tasks').addEventListener('change', (e) => {
    if (e.target.classList.contains('vgshe-self')) {
      const idx = Number(e.target.dataset.idx);
      scores[idx] = ocenitChastichno(variantTasks[idx], e.target.value);
      updateSummary();
    }
  });

  q('#vg6-train-sel').addEventListener('change', (e) => {
    trainType = e.target.value;
    trainIdx = 0;
    trainPin = null;
    renderTrain();
  });

  q('#vg6-plan-goal').addEventListener('change', renderPlan);
  q('#vg6-plan-date').addEventListener('change', renderPlan);
  root.querySelectorAll('.vgshe-weak').forEach((cb) => cb.addEventListener('change', renderPlan));

  q('#vg6-temp-in').addEventListener('input', () => {
    schitaem('vprgeo6');
    renderTempCalc();
  });

  const planPdfBtn = q('#vg6-plan-pdf');
  if (planPdfBtn) {
    planPdfBtn.addEventListener('click', () => {
      const msg = q('#vg6-plan-pdf-msg');
      if (msg) msg.textContent = 'Для печати плана подготовки воспользуйтесь кнопкой «Печать» в браузере (Ctrl+P) или скачайте готовый лист «План на 6 недель» ниже.';
    });
  }

  q('#vg6-timer-val').textContent = fmtTime(timerSec);
  renderTabs();
  renderVariant();
  renderTrain();
  renderPlan();
  renderTempCalc();
  gotovo('vprgeo6');
}
