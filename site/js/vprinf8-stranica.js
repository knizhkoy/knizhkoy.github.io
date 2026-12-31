// Страница «ВПР по информатике 8 класс»: пять помощников внутри #vprinf8.
import { META, TASKS, TYPE_ORDER, VARIANTS } from './engine/vprinf8-dannye.js';
import {
  ballySlovo, esc, gotovyyVariant, itogVariantBally, ocenkaPoBallam,
  perevodChisla, podgotovkaPoTemam, proveritOtvet, sklonenie,
  sobratVariant, svgZadaniya, tablicaIstinnosti, zadaniyaPoTipu,
} from './engine/vprinf8.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('vprinf8');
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
  let trainType = '1';
  let trainIdx = 0;
  let trainOk = 0;
  let trainTotal = 0;
  let trainCounted = false;

  const q = (s) => root.querySelector(s);
  const taskTitle = (tp) => TASKS.find((t) => t.type === tp)?.title ?? `Задание ${tp}`;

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
      const out = q('#vi8-timer-val');
      if (out) out.textContent = timerSec ? fmtTime(timerSec) : 'время вышло';
    }, 1000);
  }

  function renderTabs() {
    const tabs = ['variant', 'train', 'plan', 'truth', 'convert'];
    tabs.forEach((id) => {
      q(`#vi8-tab-${id}`).classList.toggle('primary', activeTab === id);
      q(`#vi8-pane-${id}`).hidden = activeTab !== id;
    });
  }

  function formatPrompt(t) {
    if (t.isCode || t.prompt.includes('\n')) {
      const lines = t.prompt.split('\n');
      const head = esc(lines[0]);
      const vopros = lines.length > 2 && /[?]$/.test(lines.at(-1).trim()) ? lines.pop().trim() : '';
      const rest = lines.slice(1).join('\n');
      return `<p class="vprnf-prompt">${head}</p>${rest ? `<pre class="vprnf-code"><code>${esc(rest)}</code></pre>` : ''}${vopros ? `<p class="vprnf-prompt">${esc(vopros)}</p>` : ''}`;
    }
    return `<p class="vprnf-prompt">${esc(t.prompt)}</p>`;
  }

  function collectMistakes() {
    const list = [];
    variantTasks.forEach((t, idx) => {
      if (checked[idx] && scores[idx] < t.points) list.push(t.type);
    });
    return [...new Set(list)];
  }

  function renderVariant() {
    const box = q('#vi8-tasks');
    box.innerHTML = variantTasks.map((t, idx) => {
      const partLabel = Number(t.type) <= 10 ? 'Часть 1' : 'Часть 2';
      const typeLabel = t.auto ? 'краткий ответ' : 'развёрнутый ответ';
      const svg = svgZadaniya(t);
      const optsHtml = t.options
        ? `<ol class="vprnf-opts">${t.options.map((o) => `<li>${esc(o)}</li>`).join('')}</ol>`
        : '';

      const inputHtml = t.auto
        ? `<div class="vprnf-row"><label class="vprnf-lbl" for="vi8-in-${idx}">Ваш ответ</label><input id="vi8-in-${idx}" class="vprnf-in" data-idx="${idx}" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" value="${esc(answers[idx])}" placeholder="${t.options ? 'Номер 1–4' : 'Ответ'}"><button type="button" class="btn primary vprnf-chk" data-idx="${idx}">Проверить</button></div>`
        : `<div class="vprnf-row vprnf-col"><label class="vprnf-lbl" for="vi8-in-${idx}">Черновик решения (сверьте себя с образцом)</label><textarea id="vi8-in-${idx}" class="vprnf-area" data-idx="${idx}" rows="3" placeholder="Запишите шаги решения или код">${esc(answers[idx])}</textarea><div class="vprnf-btns"><button type="button" class="btn primary vprnf-chk" data-idx="${idx}">Сверить с образцом</button></div></div>`;

      let resHtml = '';
      if (checked[idx]) {
        const steps = t.steps.map((s) => `<li>${esc(s)}</li>`).join('');
        if (t.auto) {
          const ok = scores[idx] === t.points;
          resHtml = `<div class="vprnf-res ${ok ? 'vprnf-ok' : 'vprnf-err'}">
            <p><b>${ok ? 'Верно!' : 'Пока неверно.'}</b> Баллы: ${scores[idx]} из ${t.points}. Правильный ответ: <b>${esc(t.displayAnswer)}</b></p>
            <ol class="vprnf-steps">${steps}</ol>
            <p class="hint">Правило: ${esc(t.hint)}</p>
          </div>`;
        } else {
          const maxB = t.points;
          const optsSel = [];
          for (let b = 0; b <= maxB; b++) {
            optsSel.push(`<option value="${b}"${scores[idx] === b ? ' selected' : ''}>${b} ${sklonenie(b, 'балл', 'балла', 'баллов')}</option>`);
          }
          const sampleHtml = t.isCode
            ? `<pre class="vprnf-code"><code>${esc(t.displayAnswer)}</code></pre>`
            : `<b>${esc(t.displayAnswer)}</b>`;
          resHtml = `<div class="vprnf-res vprnf-sample">
            <p><b>Образец ответа:</b> ${sampleHtml}</p>
            <ol class="vprnf-steps">${steps}</ol>
            <p class="hint">${esc(t.criteria)}</p>
            <label class="vprnf-lbl">Поставьте себе баллы:
              <select class="vprnf-self" data-idx="${idx}">${optsSel.join('')}</select>
            </label>
          </div>`;
        }
      }

      return `<article class="vprnf-card" id="vi8-card-${idx}">
        <div class="vprnf-head"><h3>Задание ${esc(t.type)} <span class="vprnf-badge">${ballySlovo(t.points)}</span></h3><span class="vprnf-part">${partLabel} · ${typeLabel}</span></div>
        ${formatPrompt(t)}
        ${svg}
        ${optsHtml}
        <details class="vprnf-hint"><summary>Подсказка: какое правило вспомнить</summary><p>${esc(t.hint)}</p></details>
        ${inputHtml}
        ${resHtml}
      </article>`;
    }).join('');
    updateSummary();
  }

  function updateSummary() {
    const sum = itogVariantBally(variantTasks, scores);
    const doneCount = checked.filter(Boolean).length;
    const mark = checked.some(Boolean) ? `«${ocenkaPoBallam(sum)}»` : 'пока нет';
    const mist = collectMistakes();
    const out = q('#vi8-summary');
    out.innerHTML = `<div class="sk-itogo"><span>Набрано баллов:</span> <b>${sum} из ${META.maxPoints}</b> <span>Отметка: <b>${mark}</b></span></div>
      <p>Проверено заданий: ${doneCount} из ${variantTasks.length}. За 12.1 и 12.2 учитывается больший балл. ${mist.length ? `Ошибки в номерах: <b>${mist.join(', ')}</b>.` : doneCount ? 'Пока без ошибок.' : 'Решайте по порядку и нажимайте «Проверить».'}</p>`;
  }

  function resetVariant(list) {
    variantTasks = list;
    answers = variantTasks.map(() => '');
    checked = variantTasks.map(() => false);
    scores = variantTasks.map(() => 0);
    timerSec = META.minutes * 60;
    const out = q('#vi8-timer-val');
    if (out) out.textContent = fmtTime(timerSec);
    renderVariant();
    renderPlan();
  }

  function renderTrain() {
    const pool = zadaniyaPoTipu(trainType);
    const t = pool[trainIdx % pool.length];
    const box = q('#vi8-train-box');
    const optsHtml = t.options
      ? `<ol class="vprnf-opts">${t.options.map((o) => `<li>${esc(o)}</li>`).join('')}</ol>`
      : '';
    box.innerHTML = `<p class="sk-schet">${trainTotal ? `Решено верно: ${trainOk} из ${trainTotal}` : 'Выберите номер и решите задачу'}</p>
      <article class="vprnf-card">
        <div class="vprnf-head"><h3>Задание ${esc(t.type)} · ${esc(t.title)}</h3><span class="vprnf-badge">${ballySlovo(t.points)}</span></div>
        ${formatPrompt(t)}
        ${svgZadaniya(t)}
        ${optsHtml}
        <details class="vprnf-hint"><summary>Подсказка: какое правило вспомнить</summary><p>${esc(t.hint)}</p></details>
        <div class="vprnf-row">
          <label class="vprnf-lbl" for="vi8-train-in">Ваш ответ</label>
          <input id="vi8-train-in" class="vprnf-in" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="${t.options ? 'Номер 1–4' : 'Ответ'}">
          <button type="button" class="btn primary" id="vi8-train-chk">${t.auto ? 'Проверить' : 'Показать образец'}</button>
          <button type="button" class="btn" id="vi8-train-next">Следующая</button>
        </div>
        <div id="vi8-train-res" role="status"></div>
      </article>`;
    trainCounted = false;

    q('#vi8-train-chk').onclick = () => {
      schitaem('vprinf8');
      const val = q('#vi8-train-in').value;
      const resBox = q('#vi8-train-res');
      const steps = t.steps.map((s) => `<li>${esc(s)}</li>`).join('');
      if (t.auto) {
        const r = proveritOtvet(t, val);
        if (!trainCounted) {
          trainCounted = true;
          trainTotal += 1;
          if (r.verno) trainOk += 1;
        }
        resBox.innerHTML = `<div class="vprnf-res ${r.verno ? 'vprnf-ok' : 'vprnf-err'}">
          <p><b>${r.verno ? 'Верно!' : 'Пока нет.'}</b> Правильный ответ: <b>${esc(t.displayAnswer)}</b></p>
          <ol class="vprnf-steps">${steps}</ol>
        </div>`;
      } else {
        if (!trainCounted) {
          trainCounted = true;
          trainTotal += 1;
          trainOk += 1;
        }
        const sampleHtml = t.isCode
          ? `<pre class="vprnf-code"><code>${esc(t.displayAnswer)}</code></pre>`
          : `<b>${esc(t.displayAnswer)}</b>`;
        resBox.innerHTML = `<div class="vprnf-res vprnf-sample">
          <p><b>Образец ответа:</b> ${sampleHtml}</p>
          <ol class="vprnf-steps">${steps}</ol>
          <p class="hint">${esc(t.criteria)}</p>
        </div>`;
      }
      q('.sk-schet').textContent = `Решено верно: ${trainOk} из ${trainTotal}`;
    };

    q('#vi8-train-next').onclick = () => {
      schitaem('vprinf8');
      trainIdx = (trainIdx + 1) % pool.length;
      renderTrain();
    };
  }

  function renderPlan() {
    const mist = collectMistakes();
    const chosen = Array.from(root.querySelectorAll('.vprnf-topic-chk:checked')).map((el) => el.value);
    const allWeak = [...new Set([...mist, ...chosen])];
    const dateVal = q('#vi8-date').value;
    const { daysLeft, topics, plan } = podgotovkaPoTemam(allWeak, dateVal);
    const out = q('#vi8-plan-out');
    out.innerHTML = `<p>До выбранной даты осталось <b>${daysLeft} ${sklonenie(daysLeft, 'день', 'дня', 'дней')}</b>. ${allWeak.length ? 'Отобраны темы по вашим ошибкам и отметкам.' : 'Отметьте трудные темы или решите вариант – пока показан базовый набор.'}</p>
      <p>Темы для повторения: ${topics.map((x) => `<b>№ ${esc(x.type)}</b> (${esc(x.title)})`).join(', ')}.</p>
      <ol class="vprnf-steps">${plan.map((p) => `<li><b>День ${p.day}:</b> № ${esc(p.type)} – ${esc(p.title)}. ${esc(p.note)}</li>`).join('')}</ol>`;
  }

  function renderTruth() {
    const expr = q('#vi8-tt-in').value;
    const out = q('#vi8-tt-out');
    const r = tablicaIstinnosti(expr);
    if (r.error) {
      out.innerHTML = `<p class="vprnf-err-txt">${esc(r.error)}</p>`;
      return;
    }
    const thead = `<tr>${r.headers.map((h, i) => `<th${i === r.headers.length - 1 ? ' class="vprnf-tt-last"' : ''}>${esc(h)}</th>`).join('')}</tr>`;
    const tbody = r.rows.map((row) => `<tr>${row.map((v, i) => `<td class="${i === row.length - 1 ? (v === 1 ? 'vprnf-tt-1' : 'vprnf-tt-0') : ''}">${v}</td>`).join('')}</tr>`).join('');
    out.innerHTML = `<p>Истинных строк (1): <b>${r.trueCount}</b>. Ложных строк (0): <b>${r.falseCount}</b>.</p>
      <div class="sk-shirokaya"><table class="sheets vprnf-tt-tbl"><thead>${thead}</thead><tbody>${tbody}</tbody></table></div>`;
  }

  function renderConvert() {
    const val = q('#vi8-cv-in').value;
    const fB = q('#vi8-cv-from').value;
    const tB = q('#vi8-cv-to').value;
    const out = q('#vi8-cv-out');
    const r = perevodChisla(val, fB, tB);
    if (r.error) {
      out.innerHTML = `<p class="vprnf-err-txt">${esc(r.error)}</p>`;
      return;
    }
    out.innerHTML = `<div class="sk-itogo"><span>${esc(r.input)}<sub>${r.fromBase}</sub> =</span> <b>${esc(r.result)}<sub>${r.toBase}</sub></b></div>
      <p><b>Шаг 1.</b> Переводим в десятичную систему: ${r.expanded.join('; ')} = <b>${esc(r.decimal)}<sub>10</sub></b>.</p>
      <p><b>Шаг 2.</b> Делим ${esc(r.decimal)} с остатком на ${r.toBase}:</p>
      <ol class="vprnf-steps">${r.divSteps.map((st) => `<li>${esc(st)}</li>`).join('')}</ol>
      <p>Выписываем остатки снизу вверх и получаем <b>${esc(r.result)}<sub>${r.toBase}</sub></b>.</p>`;
  }

  root.innerHTML = `<div class="vprnf-tabs" role="tablist">
    <button type="button" class="btn primary" id="vi8-tab-variant">Вариант</button>
    <button type="button" class="btn" id="vi8-tab-train">Один номер</button>
    <button type="button" class="btn" id="vi8-tab-plan">План</button>
    <button type="button" class="btn" id="vi8-tab-truth">Таблица истинности</button>
    <button type="button" class="btn" id="vi8-tab-convert">Перевод чисел</button>
  </div>

  <section id="vi8-pane-variant">
    <div class="vprnf-controls">
      <label class="vprnf-lbl">Вариант
        <select id="vi8-variant">
          ${VARIANTS.map((_, i) => `<option value="${i}">Вариант ${i + 1}</option>`).join('')}
        </select>
      </label>
      <button type="button" class="btn" id="vi8-new-var">Собрать новый вариант</button>
      <label class="vprnf-gal"><input type="checkbox" id="vi8-timer-on"><span>Таймер <b id="vi8-timer-val">${fmtTime(timerSec)}</b></span></label>
    </div>
    <div id="vi8-summary" class="sostav-otvet" role="status"></div>
    <div id="vi8-tasks"></div>
    <div class="vprnf-btns">
      <button type="button" class="btn primary" id="vi8-check-all">Проверить весь вариант</button>
      <button type="button" class="btn" id="vi8-reset">Очистить ответы</button>
    </div>
  </section>

  <section id="vi8-pane-train" hidden>
    <div class="vprnf-controls">
      <label class="vprnf-lbl">Номер задания
        <select id="vi8-train-sel">
          ${TYPE_ORDER.map((tp) => `<option value="${tp}">№ ${tp} – ${esc(taskTitle(tp))}</option>`).join('')}
        </select>
      </label>
    </div>
    <div id="vi8-train-box"></div>
  </section>

  <section id="vi8-pane-plan" hidden>
    <div class="vprnf-controls">
      <label class="vprnf-lbl">Дата вашей работы
        <input type="date" id="vi8-date" value="2027-04-20">
      </label>
    </div>
    <p class="hint">Отметьте темы, которые вызывают трудности, или сначала решите вариант – ошибки добавятся сами.</p>
    <div class="vprnf-topics">
      ${TYPE_ORDER.map((tp) => `<label class="vprnf-gal"><input type="checkbox" class="vprnf-topic-chk" value="${tp}"><span>№ ${tp} – ${esc(taskTitle(tp))}</span></label>`).join('')}
    </div>
    <div id="vi8-plan-out" class="sostav-otvet" role="status"></div>
  </section>

  <section id="vi8-pane-truth" hidden>
    <div class="vprnf-controls vprnf-col">
      <label class="vprnf-lbl" for="vi8-tt-in">Логическое выражение (буквы A, B, C, D и операции И, ИЛИ, НЕ)</label>
      <input id="vi8-tt-in" class="vprnf-in" type="text" autocomplete="off" spellcheck="false" value="(A И B) ИЛИ НЕ C">
    </div>
    <div id="vi8-tt-out" class="sostav-otvet" role="status"></div>
  </section>

  <section id="vi8-pane-convert" hidden>
    <div class="vprnf-controls">
      <label class="vprnf-lbl" for="vi8-cv-in">Число
        <input id="vi8-cv-in" class="vprnf-in" type="text" autocomplete="off" spellcheck="false" value="156">
      </label>
      <label class="vprnf-lbl" for="vi8-cv-from">Из системы
        <select id="vi8-cv-from">
          ${Array.from({ length: 15 }, (_, k) => k + 2).map((b) => `<option value="${b}"${b === 10 ? ' selected' : ''}>${b}</option>`).join('')}
        </select>
      </label>
      <label class="vprnf-lbl" for="vi8-cv-to">В систему
        <select id="vi8-cv-to">
          ${Array.from({ length: 15 }, (_, k) => k + 2).map((b) => `<option value="${b}"${b === 2 ? ' selected' : ''}>${b}</option>`).join('')}
        </select>
      </label>
    </div>
    <div id="vi8-cv-out" class="sostav-otvet" role="status"></div>
  </section>`;

  // События вкладок
  q('#vi8-tab-variant').onclick = () => { activeTab = 'variant'; renderTabs(); };
  q('#vi8-tab-train').onclick = () => { activeTab = 'train'; renderTabs(); renderTrain(); };
  q('#vi8-tab-plan').onclick = () => { activeTab = 'plan'; renderTabs(); renderPlan(); };
  q('#vi8-tab-truth').onclick = () => { activeTab = 'truth'; renderTabs(); renderTruth(); };
  q('#vi8-tab-convert').onclick = () => { activeTab = 'convert'; renderTabs(); renderConvert(); };

  // События варианта
  q('#vi8-variant').onchange = (e) => { schitaem('vprinf8'); resetVariant(gotovyyVariant(e.target.value)); };
  q('#vi8-new-var').onclick = () => { schitaem('vprinf8'); resetVariant(sobratVariant()); };
  q('#vi8-reset').onclick = () => { resetVariant(variantTasks); };
  q('#vi8-timer-on').onchange = (e) => {
    timerOn = e.target.checked;
        if (timerOn) startTimer();
    else clearInterval(timerId);
  };

  q('#vi8-tasks').addEventListener('input', (e) => {
    const idx = e.target.dataset?.idx;
    if (idx === undefined) return;
    if (e.target.matches('.vprnf-in, .vprnf-area')) {
      schitaem('vprinf8');
      answers[Number(idx)] = e.target.value;
    }
  });

  q('#vi8-tasks').addEventListener('change', (e) => {
    const idx = e.target.dataset?.idx;
    if (idx !== undefined && e.target.matches('.vprnf-self')) {
      scores[Number(idx)] = Number(e.target.value);
      updateSummary();
      renderPlan();
    }
  });

  q('#vi8-tasks').addEventListener('click', (e) => {
    const btn = e.target.closest('.vprnf-chk');
    if (!btn) return;
    schitaem('vprinf8');
    const idx = Number(btn.dataset.idx);
    const t = variantTasks[idx];
    checked[idx] = true;
    if (t.auto) scores[idx] = proveritOtvet(t, answers[idx]).bally;
    renderVariant();
    renderPlan();
  });

  q('#vi8-check-all').onclick = () => {
    schitaem('vprinf8');
    variantTasks.forEach((t, idx) => {
      checked[idx] = true;
      if (t.auto) scores[idx] = proveritOtvet(t, answers[idx]).bally;
    });
    renderVariant();
    renderPlan();
    q('#vi8-summary').scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  // Тренажёр одного номера
  q('#vi8-train-sel').onchange = (e) => {
    schitaem('vprinf8');
    trainType = e.target.value;
    trainIdx = 0;
    renderTrain();
  };

  // План подготовки
  q('#vi8-date').onchange = () => { schitaem('vprinf8'); renderPlan(); };
  q('#vi8-pane-plan').addEventListener('change', (e) => {
    if (e.target.matches('.vprnf-topic-chk')) { schitaem('vprinf8'); renderPlan(); }
  });

  // Таблица истинности и перевод чисел (живой пересчёт при вводе)
  q('#vi8-tt-in').addEventListener('input', () => { schitaem('vprinf8'); renderTruth(); });
  q('#vi8-cv-in').addEventListener('input', () => { schitaem('vprinf8'); renderConvert(); });
  q('#vi8-cv-from').addEventListener('change', () => { schitaem('vprinf8'); renderConvert(); });
  q('#vi8-cv-to').addEventListener('change', () => { schitaem('vprinf8'); renderConvert(); });

  renderVariant();
  renderPlan();
  renderTruth();
  renderConvert();
  renderTabs();
  startTimer();
  gotovo('vprinf8');
}
