// Страница-тренажёр ВПР по математике 5 класс (2027). Без сети, localStorage и cookies.
import { gotovo, schitaem } from './engine/zadachka.js';
import {
  MAX_BALLOV,
  SPEC,
  VARIANTY_8,
  VREMYA_MIN,
  esc,
  formatTextHtml,
  izBanka,
  ocenkaPoBallam,
  proveritZadanie,
  razborOshibok,
  risovatFiguruSvg,
  sklonenieBall,
  sobratVariant,
  summaBallov,
} from './engine/vprma5.js';

const KEY = 'vprma5';

function tablicaHtml(tab) {
  if (!tab) return '';
  return `<div class="vprma5-tabwrap"><table class="vprma5-tab"><thead><tr>${tab.sh.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${tab.st.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

function zadachaHtml(t, prefix, values, graded) {
  const partLabel = t.part === 1 ? 'Часть 1 · краткий ответ' : 'Часть 2 · полное решение';
  const head = `<div class="vprma5-meta"><b>Задание ${t.nomer}</b><span>${partLabel}</span><span>${sklonenieBall(t.points)}</span><span>Уровень: ${t.level === 'Б' ? 'базовый' : 'повышенный'}</span></div>`;
  const body = `<p class="vprma5-vopros">${formatTextHtml(t.vopros)}</p>${risovatFiguruSvg(t.figura)}${tablicaHtml(t.tablica)}`;
  let input = '';
  if (t.polya) {
    input = `<div class="vprma5-polya">${t.polya.map((lbl, k) => `<div class="vprma5-pole"><label for="${prefix}-ans-${k}">${esc(lbl)}</label><input id="${prefix}-ans-${k}" data-k="${k}" type="text" autocomplete="off" spellcheck="false" value="${esc(values[k] ?? '')}"></div>`).join('')}</div>`;
  } else if (t.part === 2) {
    input = `<div class="vprma5-pole"><label for="${prefix}-ans-0">Запишите решение на черновике или здесь</label><textarea id="${prefix}-ans-0" data-k="0" spellcheck="false">${esc(values[0] ?? '')}</textarea></div>`;
  } else {
    input = `<div class="vprma5-pole"><label for="${prefix}-ans-0">Ваш ответ</label><input id="${prefix}-ans-0" data-k="0" type="text" autocomplete="off" spellcheck="false" value="${esc(values[0] ?? '')}"></div>`;
  }
  const btnTxt = t.part === 1 ? 'Проверить ответ' : 'Показать образец и критерии';
  const res = graded ? '' : '';
  return `<div class="vprma5-card">${head}${body}${input}<div class="vprma5-nav"><button type="button" class="btn primary" id="${prefix}-check">${btnTxt}</button><button type="button" class="btn" id="${prefix}-hint">Подсказка</button></div><div id="${prefix}-hint-box" class="vprma5-itog" hidden></div><div id="${prefix}-res" role="status">${res}</div></div>`;
}

function razborHtml(t, score, isAuto, prefix) {
  const otvStr = Array.isArray(t.otvet) ? t.otvet.join('; ') : t.otvet;
  const status = isAuto
    ? (score === t.points
      ? `<p class="vprma5-ok">Верно! ${sklonenieBall(score)} из ${t.points}.</p>`
      : score > 0
        ? `<p class="vprma5-ok">Частично верно: ${sklonenieBall(score)} из ${t.points}.</p>`
        : `<p class="vprma5-bad">Пока неверно: 0 из ${t.points}.</p>`)
    : '<p class="hint">Сверьте своё решение с образцом и отметьте балл сами.</p>';
  const steps = `<ol class="sk-shagi">${t.shagi.map((s) => `<li>${formatTextHtml(s)}</li>`).join('')}</ol>`;
  let sam = '';
  if (t.part === 2) {
    const krit = (t.kriterii ?? []).map((k, idx) => `<li><label class="vprma5-checkrow"><input type="checkbox" data-krit="${idx}"> <span>${esc(k)}</span></label></li>`).join('');
    sam = `<ul class="vprma5-kriterii">${krit}</ul><div class="vprma5-sam"><label for="${prefix}-sam-pts">Ваша оценка за задание:</label><select id="${prefix}-sam-pts"><option value="0"${score === 0 ? ' selected' : ''}>0 баллов</option><option value="1"${score === 1 ? ' selected' : ''}>1 балл</option><option value="2"${score === 2 ? ' selected' : ''}>2 балла</option></select></div>`;
  }
  return `<div class="vprma5-itog">${status}<p><b>Ответ:</b> ${formatTextHtml(otvStr)}</p>${steps}${sam}</div>`;
}

function mount(root) {
  const q = (id) => root.querySelector(`#${id}`);
  let currentVariant = VARIANTY_8[0];
  let customSeed = 100;
  let idx = 0;
  let answers = currentVariant.zadaniya.map((t) => (t.polya ? t.polya.map(() => '') : ['']));
  let scores = currentVariant.zadaniya.map(() => 0);
  let graded = currentVariant.zadaniya.map(() => false);
  let timerOn = true;
  let startedAt = Date.now();
  let intervalId = null;

  // Тренажёр одного номера
  let trNomer = 1;
  let trIdx = 0;
  let trRight = 0;
  let trTotal = 0;
  let trGraded = false;
  let trVal = [''];
  let trScore = 0;

  // Ошибки, накопленные в текущей сессии (номера заданий)
  const oshibkiSet = new Set();

  function updateClock() {
    const out = q('vm5-timer-out');
    if (!out) return;
    out.hidden = !timerOn;
    if (!timerOn) return;
    const elapsed = Math.floor((Date.now() - startedAt) / 1000);
    const left = Math.max(0, VREMYA_MIN * 60 - elapsed);
    const mm = Math.floor(left / 60);
    const ss = String(left % 60).padStart(2, '0');
    out.textContent = left > 0 ? `Осталось ${mm}:${ss}` : 'Время вышло';
  }

  function resetVariant(v) {
    currentVariant = v;
    idx = 0;
    answers = v.zadaniya.map((t) => (t.polya ? t.polya.map(() => '') : ['']));
    scores = v.zadaniya.map(() => 0);
    graded = v.zadaniya.map(() => false);
    startedAt = Date.now();
    updateClock();
    renderVariantTask();
    renderPlan();
    const itog = q('vm5-itog');
    if (itog) itog.innerHTML = '';
  }

  function renderVariantTask() {
    const box = q('vm5-task');
    if (!box) return;
    const t = currentVariant.zadaniya[idx];
    const head = q('vm5-var-status');
    if (head) head.textContent = `${currentVariant.nazvanie}: задание ${idx + 1} из 17 (всего ${MAX_BALLOV} балла)`;
    box.innerHTML = zadachaHtml(t, 'vm5-v', answers[idx], graded[idx]);

    box.querySelectorAll('input[data-k], textarea[data-k]').forEach((el) => {
      el.addEventListener('input', () => {
        schitaem(KEY);
        const k = Number(el.dataset.k);
        answers[idx][k] = el.value;
        if (graded[idx]) {
          graded[idx] = false;
          scores[idx] = 0;
          const res = q('vm5-v-res');
          if (res) res.innerHTML = '';
        }
      });
    });

    q('vm5-v-hint').addEventListener('click', () => {
      schitaem(KEY);
      const hb = q('vm5-v-hint-box');
      hb.hidden = !hb.hidden;
      hb.textContent = `Подсказка: ${t.podskazka}`;
    });

    const showResult = () => {
      const res = q('vm5-v-res');
      res.innerHTML = razborHtml(t, scores[idx], t.part === 1, "vm5-v");
      const samSel = q('vm5-v-sam-pts');
      if (samSel) {
        samSel.addEventListener('change', () => {
          scores[idx] = Number(samSel.value);
          if (scores[idx] < t.points) oshibkiSet.add(t.nomer);
          else oshibkiSet.delete(t.nomer);
          renderPlan();
        });
      }
    };

    q('vm5-v-check').addEventListener('click', () => {
      schitaem(KEY);
      graded[idx] = true;
      if (t.part === 1) {
        const val = t.polya ? answers[idx] : answers[idx][0];
        scores[idx] = proveritZadanie(t, val);
        if (scores[idx] < t.points) oshibkiSet.add(t.nomer);
      }
      showResult();
      renderPlan();
    });

    if (graded[idx]) showResult();
    q('vm5-prev').disabled = idx === 0;
    q('vm5-next').disabled = idx === currentVariant.zadaniya.length - 1;
  }

  function finishVariant() {
    schitaem(KEY);
    const sum = summaBallov(scores, currentVariant.zadaniya);
    const mark = ocenkaPoBallam(sum);
    const checkedCount = graded.filter(Boolean).length;
    const wrongNums = currentVariant.zadaniya
      .filter((t, i) => graded[i] && scores[i] < t.points)
      .map((t) => t.nomer);
    wrongNums.forEach((n) => oshibkiSet.add(n));
    const rows = currentVariant.zadaniya.map((t, i) => {
      const st = !graded[i] ? 'не проверено' : scores[i] === t.points ? 'верно' : scores[i] > 0 ? 'частично' : 'ошибка';
      return `<tr><td>${t.nomer}</td><td>${scores[i]} / ${t.points}</td><td>${st}</td></tr>`;
    }).join('');
    q('vm5-itog').innerHTML = `<div class="vprma5-itog"><p class="sk-itogo"><b>${sklonenieBall(sum)} из ${MAX_BALLOV}</b> · отметка «${mark}»</p><p>Проверено заданий: ${checkedCount} из 17. Непроверенные задания дают 0 баллов.</p><div class="vprma5-tabwrap"><table class="vprma5-tab"><thead><tr><th>№</th><th>Баллы</th><th>Итог</th></tr></thead><tbody>${rows}</tbody></table></div></div>`;
    renderPlan();
  }

  function renderTrainer() {
    const pool = izBanka(trNomer);
    const t = pool[trIdx % pool.length];
    const box = q('vm5-tr-task');
    if (!box) return;
    q('vm5-tr-schet').textContent = trTotal ? `Верно: ${trRight} из ${trTotal}` : 'Решите задание и проверьте ответ';
    box.innerHTML = zadachaHtml(t, 'vm5-t', trVal, trGraded);

    box.querySelectorAll('input[data-k], textarea[data-k]').forEach((el) => {
      el.addEventListener('input', () => {
        schitaem(KEY);
        const k = Number(el.dataset.k);
        trVal[k] = el.value;
      });
    });

    q('vm5-t-hint').addEventListener('click', () => {
      schitaem(KEY);
      const hb = q('vm5-t-hint-box');
      hb.hidden = !hb.hidden;
      hb.textContent = `Подсказка: ${t.podskazka}`;
    });

    const showTrRes = () => {
      q('vm5-t-res').innerHTML = razborHtml(t, trScore, t.part === 1, "vm5-t");
      const samSel = q('vm5-t-sam-pts');
      if (samSel) {
        samSel.addEventListener('change', () => {
          const prev = trScore;
          trScore = Number(samSel.value);
          if (trScore === t.points && prev < t.points) trRight++;
          if (trScore < t.points && prev === t.points) trRight = Math.max(0, trRight - 1);
          q('vm5-tr-schet').textContent = `Верно: ${trRight} из ${trTotal}`;
          if (trScore < t.points) oshibkiSet.add(t.nomer);
          renderPlan();
        });
      }
    };

    q('vm5-t-check').addEventListener('click', () => {
      schitaem(KEY);
      if (!trGraded) {
        trGraded = true;
        trTotal++;
        if (t.part === 1) {
          trScore = proveritZadanie(t, t.polya ? trVal : trVal[0]);
          if (trScore === t.points) trRight++;
          else oshibkiSet.add(t.nomer);
        } else {
          trScore = 0;
        }
      }
      q('vm5-tr-schet').textContent = `Верно: ${trRight} из ${trTotal}`;
      showTrRes();
      renderPlan();
    });

    if (trGraded) showTrRes();
  }

  function renderPlan() {
    const out = q('vm5-plan-out');
    if (!out) return;
    const dateInput = q('vm5-data');
    let dney = 14;
    if (dateInput && dateInput.value) {
      const target = new Date(`${dateInput.value}T00:00:00`);
      const now = new Date();
      now.setHours(0, 0, 0, 0);
      const diff = Math.ceil((target.getTime() - now.getTime()) / 86400000);
      if (diff >= 1) dney = diff;
    }
    const { temy, plan } = razborOshibok([...oshibkiSet], dney);
    const temyHtml = temy.length
      ? `<p><b>Темы с ошибками:</b> ${temy.map((t) => `№${t.nomer} (${esc(t.topic)})`).join(', ')}.</p>`
      : '<p>Пока ошибок не отмечено. Решите вариант или несколько заданий в тренажёре – здесь появится личный план.</p>';
    const planHtml = `<ol class="vprma5-plan">${plan.map((p) => `<li><b>День ${p.den}.</b> ${esc(p.tekst)}</li>`).join('')}</ol>`;
    out.innerHTML = `<div class="vprma5-itog">${temyHtml}<p>Дней до работы (в плане показано до 14): <b>${dney}</b>.</p>${planHtml}</div>`;
  }

  // Навешиваем обработчики на разметку внутри #vprma5
  q('vm5-variant').addEventListener('change', (e) => {
    schitaem(KEY);
    resetVariant(VARIANTY_8[Number(e.target.value)]);
  });
  q('vm5-new').addEventListener('click', () => {
    schitaem(KEY);
    customSeed += 17;
    const v = sobratVariant(customSeed);
    v.nazvanie = `Новый вариант №${customSeed - 100}`;
    resetVariant(v);
  });
  q('vm5-timer').addEventListener('change', (e) => {
    timerOn = e.target.checked;
    if (timerOn) startedAt = Date.now();
    updateClock();
  });
  q('vm5-prev').addEventListener('click', () => {
    if (idx > 0) {
      idx--;
      renderVariantTask();
    }
  });
  q('vm5-next').addEventListener('click', () => {
    if (idx < currentVariant.zadaniya.length - 1) {
      idx++;
      renderVariantTask();
    }
  });
  q('vm5-finish').addEventListener('click', finishVariant);

  q('vm5-tr-nomer').addEventListener('change', (e) => {
    schitaem(KEY);
    trNomer = Number(e.target.value);
    trIdx = 0;
    trGraded = false;
    trVal = izBanka(trNomer)[0].polya ? izBanka(trNomer)[0].polya.map(() => '') : [''];
    renderTrainer();
  });
  q('vm5-tr-next').addEventListener('click', () => {
    schitaem(KEY);
    trIdx++;
    trGraded = false;
    const pool = izBanka(trNomer);
    const nextT = pool[trIdx % pool.length];
    trVal = nextT.polya ? nextT.polya.map(() => '') : [''];
    renderTrainer();
  });
  q('vm5-data').addEventListener('change', () => {
    schitaem(KEY);
    renderPlan();
  });

  intervalId = setInterval(updateClock, 1000);
  window.addEventListener('pagehide', () => clearInterval(intervalId));

  resetVariant(VARIANTY_8[0]);
  renderTrainer();
  renderPlan();
  gotovo(KEY);
}

if (typeof document !== 'undefined') {
  const root = document.getElementById(KEY);
  if (root) mount(root);
}
