// Страница «Тесты 8 класс»: тест с разбором, контрольная в PDF и режим «На время».
import {
  PREDMETY,
  BUKVY,
  VSEGO_VOPROSOV,
  zagrPredmet,
  otmetka,
  vybratVoprosy,
  variantyKontrolnoy,
  listyKontrolnoy,
  sklonenieVoprosov,
} from './engine/test8.js';
import { shrift } from './engine/holst.js';

let goal = () => {};
const $ = (id) => document.getElementById(id);
const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const temyOptions = (predId) => {
  const p = PREDMETY.find((x) => x.id === predId) || PREDMETY[0];
  return (
    '<option value="vse">Всё вместе (' +
    p.vsego +
    ')</option>' +
    p.temy.map(([id, nazv]) => `<option value="${esc(id)}">${esc(nazv)}</option>`).join('')
  );
};

const predmetOptions = (sel = 'fiz') =>
  PREDMETY.map((p) => `<option value="${p.id}"${p.id === sel ? ' selected' : ''}>${esc(p.nazv)} (${p.vsego})</option>`).join('');

function renderQuestionBox(q, idx, total, selectedIdx, showReview) {
  const frazaHtml = q.fraza ? `<p class="mr-fraza">${q.fraza}</p>` : '';
  const btns = q.v
    .map((txt, i) => {
      let cls = 'btn t8-var';
      if (selectedIdx !== null && selectedIdx !== undefined) {
        if (showReview) {
          if (i === q.p) cls += ' t8-da';
          else if (i === selectedIdx) cls += ' t8-net';
        } else if (i === selectedIdx) {
          cls += ' primary';
        }
      }
      const dis = showReview && selectedIdx !== null && selectedIdx !== undefined ? ' disabled' : '';
      return `<button type="button" class="${cls}" data-i="${i}"${dis}><b>${BUKVY[i]}.</b> ${esc(txt)}</button>`;
    })
    .join('');
  const review =
    showReview && selectedIdx !== null && selectedIdx !== undefined
      ? `<div class="t8-razbor ${selectedIdx === q.p ? 't8-ok' : 't8-bad'}"><p><b>${
          selectedIdx === q.p ? 'Верно!' : `Неверно. Правильный ответ: ${BUKVY[q.p]}.`
        }</b> ${esc(q.o)}</p></div>`
      : '';
  return `<p class="t8-schet">Вопрос ${idx + 1} из ${total}</p><p class="t8-vopros">${esc(q.q)}</p>${frazaHtml}<div class="t8-varianty">${btns}</div>${review}`;
}

function init(root) {
  root.classList.add('ym-hide-content');
  let started = false;
  const nachali = () => {
    if (!started) {
      started = true;
      goal('play', { igra: 'test8' });
    }
  };
  const best = {};

  root.innerHTML =
    `<div class="t8-vkladki" role="tablist" aria-label="Режимы">` +
    `<button type="button" class="btn primary" role="tab" aria-selected="true" data-tab="test">Пройти тест</button>` +
    `<button type="button" class="btn" role="tab" aria-selected="false" data-tab="pdf">Контрольная в PDF</button>` +
    `<button type="button" class="btn" role="tab" aria-selected="false" data-tab="timer">На время</button>` +
    `</div>` +
    // Панель 1: тест
    `<div id="t8-panel-test" class="sostav t8-panel">` +
    `<div class="sostav-vybor">` +
    `<label>Предмет <select id="t8-pred">${predmetOptions('fiz')}</select></label>` +
    `<label>Тема <select id="t8-tema">${temyOptions('fiz')}</select></label>` +
    `<label>Сколько вопросов <select id="t8-skolko"><option value="10" selected>10</option><option value="20">20</option></select></label>` +
    `<label class="t8-check"><input id="t8-srazu" type="checkbox" checked> Разбор сразу после ответа</label>` +
    `</div>` +
    `<p class="t8-knopki"><button type="button" class="btn primary" id="t8-start">Начать тест</button></p>` +
    `<div id="t8-status" class="sostav-otvet" role="status">В базе ${sklonenieVoprosov(VSEGO_VOPROSOV)} по 9 предметам. Выберите предмет и нажмите «Начать тест».</div>` +
    `<div id="t8-ekran" class="t8-ekran" hidden></div>` +
    `<p id="t8-nav" class="t8-knopki" hidden></p>` +
    `</div>` +
    // Панель 2: контрольная PDF
    `<div id="t8-panel-pdf" class="sostav t8-panel" hidden>` +
    `<div class="sostav-vybor">` +
    `<label>Предмет <select id="t8-k-pred">${predmetOptions('fiz')}</select></label>` +
    `<label>Тема <select id="t8-k-tema">${temyOptions('fiz')}</select></label>` +
    `<label>Вопросов в варианте <select id="t8-k-skolko"><option value="10" selected>10</option><option value="15">15</option><option value="20">20</option></select></label>` +
    `<label>Вариантов <select id="t8-k-var"><option value="1">1</option><option value="2" selected>2</option><option value="3">3</option><option value="4">4</option></select></label>` +
    `</div>` +
    `<p class="t8-knopki"><button type="button" class="btn primary" id="t8-k-pdf">Скачать PDF</button></p>` +
    `<p id="t8-k-note" class="hint" role="status">В файл войдут варианты, отдельный бланк ответов и лист ответов для проверки.</p>` +
    `</div>` +
    // Панель 3: на время
    `<div id="t8-panel-timer" class="sostav t8-panel" hidden>` +
    `<div class="sostav-vybor">` +
    `<label>Предмет <select id="t8-m-pred">${predmetOptions('fiz')}</select></label>` +
    `<label>Тема <select id="t8-m-tema">${temyOptions('fiz')}</select></label>` +
    `</div>` +
    `<p class="t8-knopki"><button type="button" class="btn primary" id="t8-m-start">Старт на 1 минуту</button><span id="t8-m-time" class="t8-taymer" hidden>60 с</span></p>` +
    `<div id="t8-m-ekran" class="t8-ekran" hidden></div>` +
    `<p id="t8-m-status" class="hint" role="status">За 60 секунд постарайтесь дать как можно больше верных ответов.</p>` +
    `</div>`;

  // Переключение вкладок
  const tabs = [...root.querySelectorAll('[data-tab]')];
  const panels = { test: $('t8-panel-test'), pdf: $('t8-panel-pdf'), timer: $('t8-panel-timer') };
  tabs.forEach((btn) =>
    btn.addEventListener('click', () => {
      const t = btn.dataset.tab;
      tabs.forEach((b) => {
        const active = b.dataset.tab === t;
        b.classList.toggle('primary', active);
        b.setAttribute('aria-selected', String(active));
      });
      Object.entries(panels).forEach(([k, el]) => {
        el.hidden = k !== t;
      });
    }),
  );

  // Обновление списка тем
  for (const [pId, tId] of [
    ['t8-pred', 't8-tema'],
    ['t8-k-pred', 't8-k-tema'],
    ['t8-m-pred', 't8-m-tema'],
  ]) {
    $(pId).addEventListener('change', () => {
      $(tId).innerHTML = temyOptions($(pId).value);
    });
  }

  // --- Режим 1: Тест ---
  let quiz = null;
  const ekran = $('t8-ekran');
  const nav = $('t8-nav');
  const status = $('t8-status');

  function showQuizQuestion() {
    const q = quiz.list[quiz.i];
    const ans = quiz.ans[quiz.i];
    ekran.hidden = false;
    ekran.innerHTML = renderQuestionBox(q, quiz.i, quiz.list.length, ans, quiz.srazu);
    nav.hidden = false;
    const isLast = quiz.i === quiz.list.length - 1;
    nav.innerHTML =
      ans !== null
        ? `<button type="button" class="btn primary" id="t8-next">${isLast ? 'Показать итог' : 'Следующий вопрос'}</button>`
        : '<span class="hint">Выберите один из четырёх вариантов.</span>';
    const nextBtn = $('t8-next');
    if (nextBtn) nextBtn.addEventListener('click', () => {
      if (isLast) finishQuiz();
      else {
        quiz.i++;
        showQuizQuestion();
      }
    });
  }

  function finishQuiz() {
    let verno = 0;
    const wrong = [];
    quiz.list.forEach((q, i) => {
      if (quiz.ans[i] === q.p) verno++;
      else wrong.push({ q, user: quiz.ans[i] });
    });
    const res = otmetka(verno, quiz.list.length);
    const key = `${quiz.pred}:${quiz.tema}`;
    if (!best[key] || verno > best[key].verno) best[key] = { verno, vsego: quiz.list.length };
    const b = best[key];
    const wrongHtml = wrong.length
      ? `<h3>Разбор ошибок (${wrong.length})</h3><ol class="t8-spisok">${wrong
          .map(
            (w) =>
              `<li><b>${esc(w.q.q)}</b><br>Ваш ответ: ${w.user !== null ? esc(w.q.v[w.user]) : 'нет'}. Верно: <b>${esc(
                w.q.v[w.q.p],
              )}</b>.<br><span class="hint">${esc(w.q.o)}</span></li>`,
          )
          .join('')}</ol>`
      : '<p>Все ответы верны, ошибок нет!</p>';
    status.innerHTML =
      `<p class="sk-itogo"><b>Отметка ${res.ocenka}</b> <span>${verno} из ${quiz.list.length} (${res.tekst})</span></p>` +
      `<p class="hint">Лучший результат в этой теме за текущее открытие страницы: ${b.verno} из ${b.vsego}.</p>` +
      wrongHtml;
    ekran.hidden = true;
    nav.hidden = false;
    nav.innerHTML =
      `<button type="button" class="btn primary" id="t8-again">Пройти ещё раз</button>` +
      (wrong.length ? ` <button type="button" class="btn" id="t8-retry">Повторить ошибки (${wrong.length})</button>` : '');
    $('t8-again').addEventListener('click', () => startQuiz());
    const retry = $('t8-retry');
    if (retry) {
      retry.addEventListener('click', () => {
        quiz = {
          pred: quiz.pred,
          tema: quiz.tema,
          srazu: $('t8-srazu').checked,
          list: wrong.map((w) => w.q),
          ans: wrong.map(() => null),
          i: 0,
        };
        status.textContent = 'Повтор ошибок.';
        showQuizQuestion();
      });
    }
  }

  async function startQuiz() {
    nachali();
    const pred = $('t8-pred').value;
    const tema = $('t8-tema').value;
    const skolko = Number($('t8-skolko').value) || 10;
    status.textContent = 'Загружаем вопросы...';
    try {
      const bank = await zagrPredmet(pred);
      const list = vybratVoprosy(bank, tema, skolko);
      quiz = { pred, tema, srazu: $('t8-srazu').checked, list, ans: list.map(() => null), i: 0 };
      const pName = PREDMETY.find((x) => x.id === pred)?.nazv || pred;
      status.textContent = `${pName}: ${sklonenieVoprosov(list.length)}.`;
      showQuizQuestion();
    } catch {
      status.textContent = 'Не получилось загрузить вопросы. Попробуйте выбрать предмет ещё раз.';
    }
  }

  ekran.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-i]');
    if (!btn || !quiz) return;
    if (quiz.srazu && quiz.ans[quiz.i] !== null) return;
    quiz.ans[quiz.i] = Number(btn.dataset.i);
    showQuizQuestion();
  });
  $('t8-start').addEventListener('click', startQuiz);

  // --- Режим 2: Контрольная PDF ---
  $('t8-k-pdf').addEventListener('click', async () => {
    nachali();
    const btn = $('t8-k-pdf');
    const note = $('t8-k-note');
    btn.disabled = true;
    note.textContent = 'Собираем PDF...';
    try {
      const predId = $('t8-k-pred').value;
      const temaId = $('t8-k-tema').value;
      const skolko = Number($('t8-k-skolko').value) || 10;
      const kolVar = Number($('t8-k-var').value) || 2;
      const predObj = PREDMETY.find((x) => x.id === predId);
      const temaNazv = temaId === 'vse' ? 'Всё вместе' : predObj.temy.find(([id]) => id === temaId)?.[1] || '';
      const bank = await zagrPredmet(predId);
      const varianty = variantyKontrolnoy(bank, temaId, skolko, kolVar);
      const pages = listyKontrolnoy(predObj.nazv, temaNazv, varianty);
      const [{ listyPdf }, { savePdf }, fReg, fBold] = await Promise.all([
        import('./engine/list-pdf.js'),
        import('./save-pdf.js'),
        shrift('Regular'),
        shrift('Bold'),
      ]);
      const name = `Контрольная-8-класс-${predId}`;
      const bytes = await listyPdf(pages, [new Uint8Array(fReg), new Uint8Array(fBold)], `Контрольная: ${predObj.nazv}`);
      await savePdf(bytes, `${name}.pdf`, btn);
      note.textContent = `Готово: ${pages.length} стр. (${kolVar} вар., бланк и ответы).`;
      goal('download', { mode: `test8-${predId}`, pages: pages.length });
    } catch {
      note.textContent = 'Не получилось собрать PDF. Попробуйте ещё раз.';
    } finally {
      btn.disabled = false;
    }
  });

  // --- Режим 3: На время ---
  let mState = null;
  let mTimer = null;
  const mEkran = $('t8-m-ekran');
  const mStatus = $('t8-m-status');
  const mTime = $('t8-m-time');

  function stopTimer() {
    if (mTimer) {
      clearInterval(mTimer);
      mTimer = null;
    }
  }

  function showTimerQ() {
    const q = mState.pool[mState.idx % mState.pool.length];
    mEkran.hidden = false;
    mEkran.innerHTML = renderQuestionBox(q, mState.done, mState.done + 1, null, false);
    mStatus.textContent = `Верно: ${mState.ok} из ${mState.done}`;
  }

  function finishTimer() {
    stopTimer();
    mTime.textContent = '0 с';
    mEkran.hidden = true;
    const res = otmetka(mState.ok, mState.done);
    mStatus.innerHTML = `Время вышло! Верно <b>${mState.ok} из ${mState.done}</b> (${res.tekst}).`;
    mState = null;
  }

  $('t8-m-start').addEventListener('click', async () => {
    nachali();
    stopTimer();
    const predId = $('t8-m-pred').value;
    const temaId = $('t8-m-tema').value;
    try {
      const bank = await zagrPredmet(predId);
      const pool = vybratVoprosy(bank, temaId, bank.length);
      mState = { pool, idx: 0, ok: 0, done: 0, left: 60 };
      mTime.hidden = false;
      mTime.textContent = '60 с';
      showTimerQ();
      mTimer = setInterval(() => {
        if (!mState) return stopTimer();
        mState.left--;
        mTime.textContent = `${mState.left} с`;
        if (mState.left <= 0) finishTimer();
      }, 1000);
    } catch {
      mStatus.textContent = 'Не получилось загрузить вопросы.';
    }
  });

  mEkran.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-i]');
    if (!btn || !mState) return;
    const q = mState.pool[mState.idx % mState.pool.length];
    mState.done++;
    if (Number(btn.dataset.i) === q.p) mState.ok++;
    mState.idx++;
    showTimerQ();
  });

  root.dataset.gotovo = '1';
}

if (typeof document !== 'undefined') {
  const root = $('test8');
  if (root) {
    import('./stats.js')
      .then((m) => {
        goal = m.goal;
      })
      .catch(() => {})
      .finally(() => init(root));
  }
}
