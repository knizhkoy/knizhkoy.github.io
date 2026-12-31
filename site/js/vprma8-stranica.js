// Страница «ВПР по математике 8 класс 2027»: 3 помощника внутри #vprma8.
import {
  VPRMA8_BANK,
  VPRMA8_KURSY,
  VPRMA8_MAX,
  VPRMA8_STRUKTURA,
  VPRMA8_VREMYA,
  VARIANTY,
  drobHtml,
  esc,
  itogVarianta,
  planPoDnyam,
  proverit,
  risunokSvg,
  slovaBally,
  slovaDney,
  sobratVariant,
} from './engine/vprma8.js';
import { gotovo, schitaem } from './engine/zadachka.js';

function mount(root) {
  let tekVariant = VARIANTY[0];
  let idx = 0;
  let scores = tekVariant.map(() => 0);
  let answers = tekVariant.map(() => '');
  let graded = tekVariant.map(() => false);
  let kritCheck = tekVariant.map((t) => (t.kriterii ? t.kriterii.map(() => false) : []));
  let partiya = 1;
  let timerOn = true;
  let secLeft = VPRMA8_VREMYA * 60;
  let timerId = null;
  let vOshibki = new Set();

  // Состояние помощника 2 (тренировка одного номера)
  let trNum = 1;
  let trIdx = 0;
  let trVerno = 0;
  let trVsego = 0;
  let trOtvetShown = false;

  const q = (s) => root.querySelector(s);

  const fmtTime = (s) => {
    const mm = Math.floor(Math.max(0, s) / 60);
    const ss = Math.max(0, s) % 60;
    return `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
  };

  function tick() {
    const out = q('#vm8-timer-out');
    if (!out) return;
    if (!timerOn) {
      out.textContent = 'Таймер выключен';
      return;
    }
    if (secLeft > 0) secLeft -= 1;
    out.textContent = `Осталось: ${fmtTime(secLeft)}`;
  }

  function startTimer() {
    if (timerId) clearInterval(timerId);
    timerId = setInterval(tick, 1000);
    const out = q('#vm8-timer-out');
    if (out) out.textContent = timerOn ? `Осталось: ${fmtTime(secLeft)}` : 'Таймер выключен';
  }

  function renderZadanie(t, prefix, showHint, showRazbor, curAns, curGraded, curScore, curKrit) {
    const meta = VPRMA8_STRUKTURA[t.num - 1];
    const kursNazv = VPRMA8_KURSY[t.kurs].n;
    const isRazv = t.tip === 'razv';
    const bukvy = ['А', 'Б', 'В', 'Г'];
    const optsHtml =
      t.tip === 'vybor' && t.varianty
        ? `<div class="vprma8-opts">${t.varianty
            .map(
              (v, k) =>
                `<button type="button" class="btn vprma8-opt${curAns === bukvy[k] ? ' primary' : ''}" data-opt="${bukvy[k]}"><b>${bukvy[k]})</b> ${esc(v)}</button>`
            )
            .join('')}</div>`
        : '';

    const kritHtml =
      isRazv && showRazbor && t.kriterii
        ? `<div class="vprma8-krit"><p><b>Оцените решение сами (отметьте выполненные признаки):</b></p>${t.kriterii
            .map(
              (kr, k) =>
                `<label class="vprma8-gal"><input type="checkbox" data-krit="${k}"${curKrit[k] ? ' checked' : ''}><span>${esc(kr)}</span></label>`
            )
            .join('')}</div>`
        : '';

    const razborHtml = showRazbor
      ? `<div class="vprma8-razbor">` +
        `<p><b>Ответ:</b> ${drobHtml(t.otvet)}${t.otvetTekst ? ` (${esc(t.otvetTekst)})` : ''}</p>` +
        `<ol class="sk-shagi">${t.shagi.map((s) => `<li>${drobHtml(s)}</li>`).join('')}</ol>` +
        (isRazv
          ? kritHtml
          : curGraded
            ? `<p class="vprma8-ball">Баллы: <b>${curScore} из ${t.bally}</b></p>`
            : '') +
        `</div>`
      : '';

    return (
      `<div class="vprma8-head">` +
      `<span class="vprma8-badge">Задание ${t.num} · ${esc(kursNazv)} · ${slovaBally(t.bally)}</span>` +
      `<span class="vprma8-tema">${esc(meta.tema)}</span>` +
      `</div>` +
      `<p class="vprma8-usl">${drobHtml(t.usl)}</p>` +
      risunokSvg(t.ris, false) +
      optsHtml +
      `<div class="vprma8-pole-row">` +
      `<label for="${prefix}-ans">${isRazv ? 'Черновик ответа (для самопроверки)' : 'Ваш ответ'}</label>` +
      `<input id="${prefix}-ans" type="text" maxlength="60" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(curAns)}" placeholder="${t.tip === 'vybor' ? 'А, Б, В или Г' : 'Например: 2,5'}">` +
      `</div>` +
      `<div class="vprma8-knopki">` +
      `<button type="button" class="btn primary" id="${prefix}-check">${isRazv ? 'Показать образец' : 'Проверить'}</button>` +
      `<button type="button" class="btn" id="${prefix}-hint-btn">Подсказка</button>` +
      `</div>` +
      `<p class="vprma8-hint" id="${prefix}-hint"${showHint ? '' : ' hidden'}><b>Какое правило вспомнить:</b> ${esc(t.pravilo)}</p>` +
      razborHtml
    );
  }

  function renderVariant() {
    const box = q('#vm8-var-box');
    const t = tekVariant[idx];
    const done = graded.filter(Boolean).length;
    box.innerHTML =
      `<p class="vprma8-prog">Задание ${idx + 1} из ${tekVariant.length}. Проверено: ${done} из ${tekVariant.length}.</p>` +
      renderZadanie(t, 'vm8-v', false, graded[idx], answers[idx], graded[idx], scores[idx], kritCheck[idx]) +
      `<div class="vprma8-nav">` +
      `<button type="button" class="btn" id="vm8-prev"${idx === 0 ? ' disabled' : ''}>Назад</button>` +
      `<button type="button" class="btn" id="vm8-next"${idx === tekVariant.length - 1 ? ' disabled' : ''}>Дальше</button>` +
      `<button type="button" class="btn primary" id="vm8-itog-btn">Показать итог</button>` +
      `</div>`;

    const ansInput = q('#vm8-v-ans');
    ansInput.addEventListener('input', () => {
      schitaem('vprma8');
      answers[idx] = ansInput.value;
    });

    box.querySelectorAll('.vprma8-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        schitaem('vprma8');
        answers[idx] = btn.dataset.opt;
        ansInput.value = btn.dataset.opt;
        box.querySelectorAll('.vprma8-opt').forEach((b) => b.classList.remove('primary'));
        btn.classList.add('primary');
      });
    });

    q('#vm8-v-hint-btn').addEventListener('click', () => {
      const h = q('#vm8-v-hint');
      h.hidden = !h.hidden;
    });

    q('#vm8-v-check').addEventListener('click', () => {
      schitaem('vprma8');
      graded[idx] = true;
      if (t.tip !== 'razv') {
        const ok = proverit(t, answers[idx]);
        scores[idx] = ok ? t.bally : 0;
        if (!ok) vOshibki.add(t.num);
        else vOshibki.delete(t.num);
      }
      renderVariant();
      renderPlan();
    });

    box.querySelectorAll('[data-krit]').forEach((cb) => {
      cb.addEventListener('change', () => {
        const k = Number(cb.dataset.krit);
        kritCheck[idx][k] = cb.checked;
        scores[idx] = kritCheck[idx].filter(Boolean).length;
        if (scores[idx] < t.bally) vOshibki.add(t.num);
        else vOshibki.delete(t.num);
        renderItog();
        renderPlan();
      });
    });

    q('#vm8-prev').addEventListener('click', () => {
      if (idx > 0) {
        idx -= 1;
        renderVariant();
      }
    });
    q('#vm8-next').addEventListener('click', () => {
      if (idx < tekVariant.length - 1) {
        idx += 1;
        renderVariant();
      }
    });
    q('#vm8-itog-btn').addEventListener('click', () => {
      schitaem('vprma8');
      renderItog();
      renderPlan();
    });
  }

  function renderItog() {
    const out = q('#vm8-itog');
    const r = itogVarianta(scores, tekVariant);
    const done = graded.filter(Boolean).length;
    const oshText = r.oshibki.length ? `Повторите номера: ${r.oshibki.join(', ')}.` : 'Ошибок пока нет.';
    out.innerHTML =
      `<div class="sk-itogo"><b>${r.total} из ${r.max} баллов</b><span>Проверено: ${done} из 17</span></div>` +
      `<div class="vprma8-marks">` +
      `<span>Алгебра: <b>${r.alg}</b> / 11 (отметка «${r.marks.alg}»)</span>` +
      `<span>Геометрия: <b>${r.geom}</b> / 5 (отметка «${r.marks.geom}»)</span>` +
      `<span>Вероятность и статистика: <b>${r.ver}</b> / 6 (отметка «${r.marks.ver}»)</span>` +
      `</div>` +
      `<p class="vprma8-note">${oshText} Отметки – по рекомендованной шкале, в журнал их ставит школа.</p>`;
  }

  function resetVariant(newTasks) {
    tekVariant = newTasks;
    idx = 0;
    scores = tekVariant.map(() => 0);
    answers = tekVariant.map(() => '');
    graded = tekVariant.map(() => false);
    kritCheck = tekVariant.map((t) => (t.kriterii ? t.kriterii.map(() => false) : []));
    secLeft = VPRMA8_VREMYA * 60;
    renderVariant();
    renderItog();
  }

  function renderTren() {
    const box = q('#vm8-tr-box');
    const list = VPRMA8_BANK[trNum - 1];
    const t = list[trIdx % list.length];
    box.innerHTML =
      `<p class="vprma8-prog">Номер ${trNum}, задача ${(trIdx % list.length) + 1} из ${list.length}. Верно: ${trVerno} из ${trVsego}.</p>` +
      renderZadanie(t, 'vm8-t', false, trOtvetShown, '', trOtvetShown, 0, []) +
      `<p id="vm8-tr-res" class="sk-itog" role="status"></p>` +
      `<div class="vprma8-nav">` +
      `<button type="button" class="btn" id="vm8-tr-next">Следующая задача</button>` +
      `</div>`;

    const ansInput = q('#vm8-t-ans');
    box.querySelectorAll('.vprma8-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        schitaem('vprma8');
        ansInput.value = btn.dataset.opt;
        box.querySelectorAll('.vprma8-opt').forEach((b) => b.classList.remove('primary'));
        btn.classList.add('primary');
      });
    });

    q('#vm8-t-hint-btn').addEventListener('click', () => {
      const h = q('#vm8-t-hint');
      h.hidden = !h.hidden;
    });

    q('#vm8-t-check').addEventListener('click', () => {
      schitaem('vprma8');
      trOtvetShown = true;
      const resEl = q('#vm8-tr-res');
      if (t.tip === 'razv') {
        resEl.textContent = 'Сверьте своё решение с образцом ниже.';
        resEl.className = 'sk-itog';
      } else {
        const ok = proverit(t, ansInput.value);
        trVsego += 1;
        if (ok) {
          trVerno += 1;
          resEl.textContent = 'Верно! Отличная работа.';
          resEl.className = 'sk-itog da';
        } else {
          vOshibki.add(t.num);
          resEl.textContent = `Пока неверно. Правильный ответ: ${t.otvet}.`;
          resEl.className = 'sk-itog net';
          renderPlan();
        }
      }
      renderTren();
      const newRes = q('#vm8-tr-res');
      if (newRes && t.tip !== 'razv') {
        const ok2 = proverit(t, ansInput.value);
        newRes.textContent = ok2 ? 'Верно! Отличная работа.' : `Пока неверно. Правильный ответ: ${t.otvet}.`;
        newRes.className = `sk-itog ${ok2 ? 'da' : 'net'}`;
      }
    });

    q('#vm8-tr-next').addEventListener('click', () => {
      schitaem('vprma8');
      trIdx = (trIdx + 1) % list.length;
      trOtvetShown = false;
      renderTren();
    });
  }

  function renderPlan() {
    const out = q('#vm8-plan-out');
    const dataInput = q('#vm8-data');
    const dataVal = dataInput ? dataInput.value : '';
    const extraNums = [];
    root.querySelectorAll('[data-tema-cb]:checked').forEach((cb) => {
      extraNums.push(Number(cb.dataset.temaCb));
    });
    const combined = [...new Set([...vOshibki, ...extraNums])];
    const p = planPoDnyam(combined, dataVal);
    out.innerHTML =
      `<p><b>До работы:</b> ${slovaDney(p.dney)}. ${combined.length ? `Выбраны номера: ${combined.sort((a, b) => a - b).join(', ')}.` : 'Пока ошибок нет – показан базовый список тем для старта.'}</p>` +
      `<ol class="sk-shagi">${p.dni.map((d) => `<li><b>${esc(d.zagolovok)}:</b> ${esc(d.nomera)} – ${esc(d.temy)}.</li>`).join('')}</ol>`;
  }

  // Начальная разметка внутри #vprma8
  const varOptions = VARIANTY.map((_, i) => `<option value="${i}">Вариант ${i + 1}</option>`).join('');
  const numOptions = VPRMA8_STRUKTURA.map((s) => `<option value="${s.num}">№ ${s.num} – ${esc(s.tema)}</option>`).join('');
  const temaBoxes = VPRMA8_STRUKTURA.map(
    (s) =>
      `<label class="vprma8-gal"><input type="checkbox" data-tema-cb="${s.num}"><span>№ ${s.num}: ${esc(s.tema)}</span></label>`
  ).join('');

  root.innerHTML =
    `<h2 id="variant">Решить вариант онлайн</h2>` +
    `<div class="sostav">` +
    `<div class="sostav-vybor">` +
    `<label>Готовый вариант <select id="vm8-var-sel">${varOptions}</select></label>` +
    `<button type="button" class="btn" id="vm8-new-var">Собрать новый вариант</button>` +
    `</div>` +
    `<div class="vprma8-timer-row">` +
    `<label class="vprma8-gal"><input type="checkbox" id="vm8-timer-cb" checked><span>Включить таймер на 90 минут</span></label>` +
    `<output id="vm8-timer-out">Осталось: 90:00</output>` +
    `</div>` +
    `<div id="vm8-var-box"></div>` +
    `<div id="vm8-itog" class="sostav-otvet" role="status"></div>` +
    `</div>` +
    `<h2 id="trenazher">Тренировать один номер</h2>` +
    `<div class="sostav">` +
    `<div class="vprma8-pole-row">` +
    `<label for="vm8-tr-sel">Выберите номер задания</label>` +
    `<select id="vm8-tr-sel">${numOptions}</select>` +
    `</div>` +
    `<div id="vm8-tr-box"></div>` +
    `</div>` +
    `<h2 id="plan">Что подтянуть</h2>` +
    `<div class="sostav">` +
    `<div class="vprma8-pole-row">` +
    `<label for="vm8-data">Дата проверочной работы (необязательно)</label>` +
    `<input id="vm8-data" type="date" value="">` +
    `</div>` +
    `<details class="vprma8-det"><summary>Отметить темы вручную</summary><div class="vprma8-grid">${temaBoxes}</div></details>` +
    `<div id="vm8-plan-out" class="sostav-otvet" role="status"></div>` +
    `</div>`;

  q('#vm8-var-sel').addEventListener('change', (e) => {
    schitaem('vprma8');
    resetVariant(VARIANTY[Number(e.target.value)]);
  });

  q('#vm8-new-var').addEventListener('click', () => {
    schitaem('vprma8');
    partiya += 1;
    resetVariant(sobratVariant(partiya * 7919 + 42));
  });

  q('#vm8-timer-cb').addEventListener('change', (e) => {
    timerOn = e.target.checked;
    const out = q('#vm8-timer-out');
    out.textContent = timerOn ? `Осталось: ${fmtTime(secLeft)}` : 'Таймер выключен';
  });

  q('#vm8-tr-sel').addEventListener('change', (e) => {
    schitaem('vprma8');
    trNum = Number(e.target.value);
    trIdx = 0;
    trOtvetShown = false;
    renderTren();
  });

  q('#vm8-data').addEventListener('change', () => {
    schitaem('vprma8');
    renderPlan();
  });

  root.querySelectorAll('[data-tema-cb]').forEach((cb) => {
    cb.addEventListener('change', () => {
      schitaem('vprma8');
      renderPlan();
    });
  });

  renderVariant();
  renderItog();
  renderTren();
  renderPlan();
  startTimer();
  gotovo('vprma8');
}

if (typeof document !== 'undefined') {
  const root = document.getElementById('vprma8');
  if (root) mount(root);
}
