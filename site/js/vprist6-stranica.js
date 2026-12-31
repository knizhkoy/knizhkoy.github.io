// Страница «ВПР по истории 6 класс»: три помощника внутри #vprist6.
import { META, TASKS, TYPE_ORDER, VARIANTS } from './engine/vprist6-dannye.js';
import {
  ballySlovo, esc, gotovyyVariant, itogVariantBally, ocenkaPoBallam,
  podgotovkaPoTemam, proveritOtvet, sklonenie, sobratVariant, svgZadaniya,
  zadaniyaPoTipu,
} from './engine/vprist6.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('vprist6');
if (root) {
  let variantTasks = gotovyyVariant(0);
  let answers = variantTasks.map((t) => (t.mapQuiz ? [] : t.match ? ['', '', '', ''] : ''));
  let checked = variantTasks.map(() => false);
  let scores = variantTasks.map(() => 0);
  let timerOn = false;
  let timerSec = META.minutes * 60;
  let timerId = null;
  let activeTab = 'variant';
  let counted = false;

  let trainType = '1';
  let trainIdx = 0;
  let trainOk = 0;
  let trainTotal = 0;
  let trainMapPts = [];

  const q = (s) => root.querySelector(s);
  const taskTitle = (tp) => TASKS.find((t) => t.type === tp)?.title ?? `Задание ${tp}`;

  const markCount = () => {
    if (!counted) {
      counted = true;
      schitaem('vprist6');
    }
  };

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
      const out = q('#vi6-timer-val');
      if (out) out.textContent = timerSec ? fmtTime(timerSec) : 'время вышло';
    }, 1000);
  }

  function renderTabs() {
    ['variant', 'train', 'plan'].forEach((id) => {
      const btn = q(`#vi6-tab-${id}`);
      const pane = q(`#vi6-pane-${id}`);
      if (btn) btn.classList.toggle('primary', activeTab === id);
      if (pane) pane.hidden = activeTab !== id;
    });
  }

  function updateSummary() {
    const box = q('#vi6-summary');
    if (!box) return;
    const done = checked.filter(Boolean).length;
    if (done === 0) {
      box.textContent = 'Проверьте хотя бы одно задание. Отметка появится только после проверки всех 9 заданий варианта.';
      return;
    }
    const pts = itogVariantBally(variantTasks, scores);
    if (done < variantTasks.length) {
      box.textContent = `Проверено ${done} из ${variantTasks.length}. Текущий результат: ${ballySlovo(pts)} из ${META.maxPoints}. Отметка появится после проверки всех заданий.`;
      return;
    }
    const mark = ocenkaPoBallam(pts);
    const weak = variantTasks.filter((t, i) => scores[i] < t.points).map((t) => `№ ${t.type}`);
    box.innerHTML = `<strong>Итог: ${ballySlovo(pts)} из ${META.maxPoints} · отметка «${mark}»</strong>`
      + (weak.length ? `<br>Повторите номера: ${esc(weak.join(', '))}.` : '<br>Все задания выполнены на максимум.');
  }

  function renderFeedbackHtml(t, score, extra = '') {
    if (t.auto) {
      const full = score === t.points;
      const part = score > 0 && score < t.points;
      const cls = full ? 'is-ok' : part ? 'is-part' : 'is-bad';
      const word = full ? 'Верно' : part ? 'Частично верно' : 'Неверно';
      return {
        cls,
        html: `<strong>${word} · ${ballySlovo(score)} из ${t.points}.</strong> ${extra}`
          + `Правильный ответ: ${esc(t.displayAnswer)}.`
          + `<ol class="vishe-criteria">${t.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>`,
      };
    }
    return {
      cls: '',
      html: `<strong>Засчитано: ${ballySlovo(score)} из ${t.points}.</strong> `
        + `Образец ответа: ${esc(t.displayAnswer)}`
        + `<ul class="vishe-criteria">${t.criteria.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>`,
    };
  }

  function renderTaskFeedback(idx) {
    const t = variantTasks[idx];
    const fb = q(`#vi6-fb-${idx}`);
    if (!fb || !checked[idx]) return;
    const f = renderFeedbackHtml(t, scores[idx]);
    fb.className = `vishe-feedback ${f.cls}`.trim();
    fb.innerHTML = f.html;
  }

  function svgToViewBoxPoint(svgEl, clientX, clientY) {
    const rect = svgEl.getBoundingClientRect();
    const vb = svgEl.viewBox?.baseVal;
    const w = vb && vb.width ? vb.width : 360;
    const h = vb && vb.height ? vb.height : 230;
    const x = ((clientX - rect.left) / Math.max(1, rect.width)) * w;
    const y = ((clientY - rect.top) / Math.max(1, rect.height)) * h;
    return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
  }

  function controlHtml(t, scope, idx, curVal, isChecked, curScore) {
    if (t.match) {
      const letters = ['А', 'Б', 'В', 'Г'];
      const arr = Array.isArray(curVal) ? curVal : ['', '', '', ''];
      return `<ol class="vishe-match-list">${t.options.map((o) => `<li>${esc(o)}</li>`).join('')}</ol>`
        + `<div class="vishe-match-row">${letters.map((lt, li) => `<label>${lt} <select data-match="${scope}" data-idx="${idx}" data-pos="${li}"><option value="">–</option>${[1, 2, 3, 4].map((d) => `<option value="${d}"${String(arr[li]) === String(d) ? ' selected' : ''}>${d}</option>`).join('')}</select></label>`).join('')}</div>`
        + `<div class="vishe-actions"><button type="button" class="btn primary" data-check-${scope}="${idx}">Проверить</button><button type="button" class="btn" data-hint-${scope}="${idx}">Подсказка</button></div>`;
    }
    if (t.mapQuiz) {
      const pts = Array.isArray(curVal) ? curVal : [];
      return `<p class="vishe-map-status">Поставлено точек: ${pts.length} из 2 (нажмите на карту, чтобы отметить первый и второй объект).</p>`
        + `<div class="vishe-actions"><button type="button" class="btn primary" data-check-${scope}="${idx}">Проверить</button><button type="button" class="btn" data-reset-map-${scope}="${idx}">Сбросить точки</button><button type="button" class="btn" data-hint-${scope}="${idx}">Подсказка</button></div>`;
    }
    if (t.multiCheck) {
      const picked = String(curVal || '').split('');
      return `<div class="vishe-opts">${t.options.map((opt, oi) => {
        const val = String(oi + 1);
        const chk = picked.includes(val) ? ' checked' : '';
        return `<label class="vishe-opt"><input type="checkbox" name="vi6-${scope}-chk-${idx}" value="${val}"${chk}><span>${val}) ${esc(opt)}</span></label>`;
      }).join('')}</div>`
        + `<div class="vishe-actions"><button type="button" class="btn primary" data-check-${scope}="${idx}">Проверить</button><button type="button" class="btn" data-hint-${scope}="${idx}">Подсказка</button></div>`;
    }
    if (t.auto && t.options) {
      return `<div class="vishe-opts">${t.options.map((opt, oi) => {
        const val = String(oi + 1);
        const chk = String(curVal) === val ? ' checked' : '';
        return `<label class="vishe-opt"><input type="radio" name="vi6-${scope}-q-${idx}" value="${val}"${chk}><span>${val}) ${esc(opt)}</span></label>`;
      }).join('')}</div>`
        + `<div class="vishe-actions"><button type="button" class="btn primary" data-check-${scope}="${idx}">Проверить</button><button type="button" class="btn" data-hint-${scope}="${idx}">Подсказка</button></div>`;
    }
    // Развёрнутый ответ
    const termSelect = t.termTask && t.options
      ? `<div class="vishe-opts">${t.options.map((opt, oi) => `<label class="vishe-opt"><input type="radio" name="vi6-${scope}-term-${idx}" value="${oi + 1}"><span>${oi + 1}) ${esc(opt)}</span></label>`).join('')}</div>`
      : '';
    const btns = Array.from({ length: t.points + 1 }, (_, b) => `<button type="button" class="btn${isChecked && curScore === b ? ' primary' : ''}" data-self-${scope}="${idx}" data-pts="${b}">${b}</button>`).join('');
    return `${termSelect}<p class="vishe-prompt"><em>Напишите ответ в тетради, затем сверьте с образцом и отметьте свой балл:</em></p>`
      + `<div class="vishe-self-row"><span>Балл:</span>${btns}<button type="button" class="btn" data-hint-${scope}="${idx}">Подсказка</button></div>`;
  }

  function renderVariant() {
    const box = q('#vi6-tasks');
    if (!box) return;
    box.innerHTML = variantTasks.map((t, idx) => {
      const svg = svgZadaniya(t, t.mapQuiz ? {
        interactive: true,
        userPoints: (answers[idx] || []).map((p, k) => ({ ...p, n: k + 1 })),
        showAnswer: checked[idx],
      } : {});
      const head = `<div class="vishe-card-head"><strong>Задание ${esc(t.type)} · ${esc(t.title)}</strong><span>${ballySlovo(t.points)}</span></div>`;
      const prompt = `<p class="vishe-prompt">${esc(t.prompt)}</p>`;
      const ctrl = controlHtml(t, 'v', idx, answers[idx], checked[idx], scores[idx]);
      return `<article class="vishe-card" data-card-idx="${idx}">${head}${prompt}<div id="vi6-svg-${idx}">${svg}</div>${ctrl}<div id="vi6-hint-${idx}" class="vishe-feedback" hidden>${esc(t.hint)}</div><div id="vi6-fb-${idx}"></div></article>`;
    }).join('');
    variantTasks.forEach((_, idx) => renderTaskFeedback(idx));
    updateSummary();
  }

  function loadVariant(list) {
    variantTasks = list;
    answers = list.map((t) => (t.mapQuiz ? [] : t.match ? ['', '', '', ''] : ''));
    checked = list.map(() => false);
    scores = list.map(() => 0);
    timerSec = META.minutes * 60;
    const tv = q('#vi6-timer-val');
    if (tv) tv.textContent = fmtTime(timerSec);
    renderVariant();
  }

  function redrawMapCard(idx) {
    const t = variantTasks[idx];
    const wrap = q(`#vi6-svg-${idx}`);
    if (wrap && t?.mapQuiz) {
      wrap.innerHTML = svgZadaniya(t, {
        interactive: true,
        userPoints: (answers[idx] || []).map((p, k) => ({ ...p, n: k + 1 })),
        showAnswer: checked[idx],
      });
    }
    const status = root.querySelector(`[data-card-idx="${idx}"] .vishe-map-status`);
    if (status) {
      status.textContent = `Поставлено точек: ${(answers[idx] || []).length} из 2 (нажмите на карту, чтобы отметить первый и второй объект).`;
    }
  }

  function renderTrain() {
    const pool = zadaniyaPoTipu(trainType);
    const t = pool[trainIdx % pool.length];
    const box = q('#vi6-train-box');
    const stat = q('#vi6-train-stat');
    if (!box) return;
    if (stat) {
      stat.textContent = trainTotal
        ? `Решено: ${trainTotal}, верно на максимум: ${trainOk} из ${trainTotal}.`
        : 'Выберите ответ или отметьте точки на карте, чтобы проверить себя.';
    }
    const svg = svgZadaniya(t, t.mapQuiz ? {
      interactive: true,
      userPoints: trainMapPts.map((p, k) => ({ ...p, n: k + 1 })),
      showAnswer: false,
    } : {});
    let body = `<div class="vishe-card-head"><strong>Номер ${esc(t.type)} · ${esc(t.title)}</strong><span>${ballySlovo(t.points)}</span></div>`
      + `<p class="vishe-prompt">${esc(t.prompt)}</p><div id="vi6-tr-svg">${svg}</div>`;
    if (t.match) {
      const letters = ['А', 'Б', 'В', 'Г'];
      body += `<ol class="vishe-match-list">${t.options.map((o) => `<li>${esc(o)}</li>`).join('')}</ol>`
        + `<div class="vishe-match-row">${letters.map((lt, li) => `<label>${lt} <select id="vi6-tr-m-${li}"><option value="">–</option>${[1, 2, 3, 4].map((d) => `<option value="${d}">${d}</option>`).join('')}</select></label>`).join('')}</div>`
        + `<div class="vishe-actions"><button type="button" class="btn primary" id="vi6-tr-check">Проверить</button><button type="button" class="btn" id="vi6-tr-hint">Подсказка</button><button type="button" class="btn" id="vi6-tr-next">Следующее</button></div>`;
    } else if (t.mapQuiz) {
      body += `<p class="vishe-map-status" id="vi6-tr-map-st">Поставлено точек: ${trainMapPts.length} из 2.</p>`
        + `<div class="vishe-actions"><button type="button" class="btn primary" id="vi6-tr-check">Проверить</button><button type="button" class="btn" id="vi6-tr-reset-map">Сбросить точки</button><button type="button" class="btn" id="vi6-tr-hint">Подсказка</button><button type="button" class="btn" id="vi6-tr-next">Следующее</button></div>`;
    } else if (t.multiCheck) {
      body += `<div class="vishe-opts">${t.options.map((opt, oi) => `<label class="vishe-opt"><input type="checkbox" name="vi6-tr-chk" value="${oi + 1}"><span>${oi + 1}) ${esc(opt)}</span></label>`).join('')}</div>`
        + `<div class="vishe-actions"><button type="button" class="btn primary" id="vi6-tr-check">Проверить</button><button type="button" class="btn" id="vi6-tr-hint">Подсказка</button><button type="button" class="btn" id="vi6-tr-next">Следующее</button></div>`;
    } else if (t.auto && t.options) {
      body += `<div class="vishe-opts">${t.options.map((opt, oi) => `<label class="vishe-opt"><input type="radio" name="vi6-tr-opt" value="${oi + 1}"><span>${oi + 1}) ${esc(opt)}</span></label>`).join('')}</div>`
        + `<div class="vishe-actions"><button type="button" class="btn primary" id="vi6-tr-check">Проверить</button><button type="button" class="btn" id="vi6-tr-hint">Подсказка</button><button type="button" class="btn" id="vi6-tr-next">Следующее</button></div>`;
    } else {
      body += `<div class="vishe-actions"><button type="button" class="btn primary" id="vi6-tr-show">Показать образец</button><button type="button" class="btn" id="vi6-tr-hint">Подсказка</button><button type="button" class="btn" id="vi6-tr-next">Следующее</button></div>`;
    }
    body += `<div id="vi6-tr-hint-box" class="vishe-feedback" hidden>${esc(t.hint)}</div><div id="vi6-tr-fb"></div>`;
    box.innerHTML = `<article class="vishe-card">${body}</article>`;

    const hintBtn = q('#vi6-tr-hint');
    if (hintBtn) hintBtn.onclick = () => { const hb = q('#vi6-tr-hint-box'); if (hb) hb.hidden = !hb.hidden; };
    const nextBtn = q('#vi6-tr-next');
    if (nextBtn) nextBtn.onclick = () => { trainIdx += 1; trainMapPts = []; renderTrain(); };
    const resetMapBtn = q('#vi6-tr-reset-map');
    if (resetMapBtn) {
      resetMapBtn.onclick = () => {
        trainMapPts = [];
        const wrap = q('#vi6-tr-svg');
        if (wrap) wrap.innerHTML = svgZadaniya(t, { interactive: true, userPoints: [], showAnswer: false });
        const st = q('#vi6-tr-map-st');
        if (st) st.textContent = 'Поставлено точек: 0 из 2.';
      };
    }

    const trSvgWrap = q('#vi6-tr-svg');
    if (trSvgWrap && t.mapQuiz) {
      trSvgWrap.onclick = (e) => {
        const svgEl = e.target.closest('svg.vishe-map.is-interactive');
        if (!svgEl) return;
        const pt = svgToViewBoxPoint(svgEl, e.clientX, e.clientY);
        if (trainMapPts.length >= 2) trainMapPts = [trainMapPts[1], pt];
        else trainMapPts.push(pt);
        trSvgWrap.innerHTML = svgZadaniya(t, {
          interactive: true,
          userPoints: trainMapPts.map((p, k) => ({ ...p, n: k + 1 })),
          showAnswer: false,
        });
        const st = q('#vi6-tr-map-st');
        if (st) st.textContent = `Поставлено точек: ${trainMapPts.length} из 2.`;
      };
    }

    const checkBtn = q('#vi6-tr-check');
    if (checkBtn) {
      checkBtn.onclick = () => {
        markCount();
        const fb = q('#vi6-tr-fb');
        let raw = '';
        if (t.match) {
          raw = [0, 1, 2, 3].map((li) => q(`#vi6-tr-m-${li}`)?.value || '').join('');
        } else if (t.mapQuiz) {
          raw = trainMapPts;
        } else if (t.multiCheck) {
          raw = [...box.querySelectorAll('input[name="vi6-tr-chk"]:checked')].map((el) => el.value).join('');
        } else {
          raw = box.querySelector('input[name="vi6-tr-opt"]:checked')?.value || '';
        }
        const res = proveritOtvet(t, raw);
        if (res.pusto) {
          fb.className = 'vishe-feedback';
          fb.textContent = t.mapQuiz ? 'Сначала отметьте на карте хотя бы одну точку.' : 'Сначала выберите ответ.';
          return;
        }
        trainTotal += 1;
        if (res.verno) trainOk += 1;
        if (t.mapQuiz && trSvgWrap) {
          trSvgWrap.innerHTML = svgZadaniya(t, {
            interactive: true,
            userPoints: trainMapPts.map((p, k) => ({ ...p, n: k + 1 })),
            showAnswer: true,
          });
        }
        const f = renderFeedbackHtml(t, res.bally);
        fb.className = `vishe-feedback ${f.cls}`.trim();
        fb.innerHTML = f.html;
        if (stat) stat.textContent = `Решено: ${trainTotal}, верно на максимум: ${trainOk} из ${trainTotal}.`;
      };
    }

    const showBtn = q('#vi6-tr-show');
    if (showBtn) {
      showBtn.onclick = () => {
        markCount();
        const fb = q('#vi6-tr-fb');
        fb.className = 'vishe-feedback';
        fb.innerHTML = `<strong>Образец:</strong> ${esc(t.displayAnswer)}<ul class="vishe-criteria">${t.criteria.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>`;
      };
    }
  }

  function renderPlan() {
    const out = q('#vi6-plan-out');
    if (!out) return;
    const goal = Number(q('#vi6-goal')?.value || 4);
    const weak = [...root.querySelectorAll('.vishe-weak:checked')].map((el) => el.value);
    const dateVal = q('#vi6-plan-date')?.value || '';
    const res = podgotovkaPoTemam(weak, dateVal);
    const gain = res.topics.reduce((s, tp) => s + (TASKS.find((t) => t.type === tp.type)?.points ?? 0), 0);
    const needMin = goal === 5 ? 14 : goal === 4 ? 9 : 5;
    out.innerHTML = `<p><strong>Цель:</strong> отметка «${goal}» (от ${needMin} баллов из ${META.maxPoints}). Выбрано номеров: ${res.topics.length} (потенциальный прирост до ${ballySlovo(gain)}). До работы ${res.daysLeft} ${sklonenie(res.daysLeft, 'день', 'дня', 'дней')}.</p>`
      + `<ol>${res.plan.slice(0, 12).map((d) => `<li><strong>День ${d.day} · № ${esc(d.type)} (${esc(d.title)}):</strong> ${esc(d.note)}</li>`).join('')}</ol>`;
  }

  // Обработчики вкладок
  ['variant', 'train', 'plan'].forEach((id) => {
    const btn = q(`#vi6-tab-${id}`);
    if (btn) btn.onclick = () => { activeTab = id; renderTabs(); };
  });

  // Выбор варианта
  const varSel = q('#vi6-variant-sel');
  if (varSel) {
    varSel.innerHTML = VARIANTS.map((_, i) => `<option value="${i}">Вариант ${i + 1}</option>`).join('');
    varSel.onchange = () => { markCount(); loadVariant(gotovyyVariant(Number(varSel.value))); };
  }
  const newBtn = q('#vi6-new-var');
  if (newBtn) newBtn.onclick = () => { markCount(); loadVariant(sobratVariant()); };

  // Таймер (выключен по умолчанию)
  const timerChk = q('#vi6-timer-chk');
  if (timerChk) {
    timerChk.checked = false;
    timerChk.onchange = () => {
      timerOn = timerChk.checked;
      startTimer();
    };
  }

  // Делегирование событий внутри карточек варианта
  const tasksBox = q('#vi6-tasks');
  if (tasksBox) {
    tasksBox.addEventListener('change', (e) => {
      const mRadio = /^vi6-v-q-(\d+)$/.exec(e.target.name || '');
      if (mRadio) {
        answers[Number(mRadio[1])] = e.target.value;
        return;
      }
      const mChk = /^vi6-v-chk-(\d+)$/.exec(e.target.name || '');
      if (mChk) {
        const idx = Number(mChk[1]);
        answers[idx] = [...tasksBox.querySelectorAll(`input[name="vi6-v-chk-${idx}"]:checked`)].map((el) => el.value).join('');
        return;
      }
      if (e.target.dataset.match === 'v') {
        const idx = Number(e.target.dataset.idx);
        const pos = Number(e.target.dataset.pos);
        if (!Array.isArray(answers[idx])) answers[idx] = ['', '', '', ''];
        answers[idx][pos] = e.target.value;
      }
    });

    tasksBox.addEventListener('click', (e) => {
      const svgMap = e.target.closest('svg.vishe-map.is-interactive');
      if (svgMap) {
        const card = svgMap.closest('[data-card-idx]');
        if (!card) return;
        const idx = Number(card.dataset.cardIdx);
        if (!Array.isArray(answers[idx])) answers[idx] = [];
        const pt = svgToViewBoxPoint(svgMap, e.clientX, e.clientY);
        if (answers[idx].length >= 2) answers[idx] = [answers[idx][1], pt];
        else answers[idx].push(pt);
        redrawMapCard(idx);
        return;
      }
      const resetMap = e.target.closest('[data-reset-map-v]');
      if (resetMap) {
        const idx = Number(resetMap.dataset.resetMapV);
        answers[idx] = [];
        checked[idx] = false;
        scores[idx] = 0;
        redrawMapCard(idx);
        const fb = q(`#vi6-fb-${idx}`);
        if (fb) { fb.className = ''; fb.innerHTML = ''; }
        updateSummary();
        return;
      }
      const hintBtn = e.target.closest('[data-hint-v]');
      if (hintBtn) {
        const hb = q(`#vi6-hint-${hintBtn.dataset.hintV}`);
        if (hb) hb.hidden = !hb.hidden;
        return;
      }
      const checkBtn = e.target.closest('[data-check-v]');
      if (checkBtn) {
        markCount();
        const idx = Number(checkBtn.dataset.checkV);
        const t = variantTasks[idx];
        const raw = t.match ? (answers[idx] || []).join('') : answers[idx];
        const res = proveritOtvet(t, raw);
        if (res.pusto) {
          const fb = q(`#vi6-fb-${idx}`);
          fb.className = 'vishe-feedback';
          fb.textContent = t.mapQuiz ? 'Сначала отметьте на карте хотя бы одну точку.' : 'Сначала выберите ответ.';
          return;
        }
        checked[idx] = true;
        scores[idx] = res.bally;
        if (t.mapQuiz) redrawMapCard(idx);
        renderTaskFeedback(idx);
        updateSummary();
        return;
      }
      const selfBtn = e.target.closest('[data-self-v]');
      if (selfBtn) {
        markCount();
        const idx = Number(selfBtn.dataset.selfV);
        const pts = Number(selfBtn.dataset.pts);
        checked[idx] = true;
        scores[idx] = pts;
        const row = selfBtn.closest('.vishe-self-row');
        if (row) row.querySelectorAll('[data-self-v]').forEach((b) => b.classList.toggle('primary', b === selfBtn));
        renderTaskFeedback(idx);
        updateSummary();
      }
    });
  }

  // Тренажёр по одному номеру
  const trSel = q('#vi6-train-sel');
  if (trSel) {
    trSel.innerHTML = TYPE_ORDER.map((tp) => `<option value="${tp}">№ ${tp} – ${esc(taskTitle(tp))}</option>`).join('');
    trSel.onchange = () => { trainType = trSel.value; trainIdx = 0; trainMapPts = []; renderTrain(); };
  }

  // План подготовки
  const weakGrid = q('#vi6-weak-grid');
  if (weakGrid) {
    weakGrid.innerHTML = TYPE_ORDER.map((tp) => `<label class="vishe-chk"><input type="checkbox" class="vishe-weak" value="${tp}"${['1', '3', '6'].includes(tp) ? ' checked' : ''}><span>№ ${tp} – ${esc(taskTitle(tp))}</span></label>`).join('');
    weakGrid.onchange = () => { markCount(); renderPlan(); };
  }
  const goalSel = q('#vi6-goal');
  if (goalSel) goalSel.onchange = () => { markCount(); renderPlan(); };
  const dateInp = q('#vi6-plan-date');
  if (dateInp) dateInp.onchange = () => { markCount(); renderPlan(); };

  renderTabs();
  renderVariant();
  renderTrain();
  renderPlan();
  gotovo('vprist6');
}
