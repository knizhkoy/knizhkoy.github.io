// Страница «Тесты 7 класс»: тренажёр по 8 предметам, контрольная для печати (PDF) и тест на время.
import {
  PREDMETY,
  findPredmet,
  zagruzitPredmet,
  vzyatVoprosy,
  proveritOtvet,
  ocenkaPoVernym,
  slovoOtmetki,
  slovoVoprosov,
  slovoVariantov,
  sobratKontrolnuyu,
  peremesh,
} from './engine/test7.js';
import { shrift } from './engine/holst.js';

let goal = () => {};
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const $ = (id) => document.getElementById(id);

function fillTemy(selectEl, predmetId) {
  const p = findPredmet(predmetId);
  const opts = [['vse', 'Всё вместе'], ...p.temy];
  selectEl.innerHTML = opts.map(([k, n]) => `<option value="${esc(k)}">${esc(n)}</option>`).join('');
}

function temaLabel(predmetId, temaId) {
  if (!temaId || temaId === 'vse') return 'Все темы';
  const p = findPredmet(predmetId);
  return p.temy.find(([k]) => k === temaId)?.[1] || 'Все темы';
}

function formatQuestionHtml(q) {
  const f = q.fraza ? `<p class="mr-fraza">${q.fraza}</p>` : '';
  return `${f}<p class="t7-vopros">${esc(q.q)}</p>`;
}

function init(root) {
  let started = false;
  const nachali = () => {
    if (!started) {
      started = true;
      goal('play', { igra: 'test7' });
    }
  };

  // Лучшие результаты хранятся только в памяти вкладки (без localStorage и cookies)
  const bestScores = new Map();

  const pSel = $('t7-predmet');
  const tSel = $('t7-tema');
  const sSel = $('t7-skolko');
  const rSel = $('t7-rezhim');
  const startBtn = $('t7-start');
  const schetEl = $('t7-schet');
  const poleEl = $('t7-pole');
  const optsEl = $('t7-opts');
  const statusEl = $('t7-status');
  const razborEl = $('t7-razbor');
  const itogEl = $('t7-itog');
  const knopkiEl = $('t7-knopki');
  const bestEl = $('t7-best');

  fillTemy(tSel, pSel.value);

  let session = null;

  function updateBest(key, verno, vsego) {
    const prev = bestScores.get(key);
    if (!prev || verno / vsego > prev.verno / prev.vsego) {
      bestScores.set(key, { verno, vsego });
    }
    const b = bestScores.get(key);
    if (b) {
      bestEl.textContent = `Лучший результат в этой теме: ${b.verno} из ${b.vsego} (отметка ${ocenkaPoVernym(b.verno, b.vsego)}).`;
    } else {
      bestEl.textContent = '';
    }
  }

  function renderCurrent() {
    if (!session) return;
    const { list, idx, verno, mode, answered } = session;
    itogEl.hidden = true;
    razborEl.hidden = true;
    if (idx >= list.length) {
      renderFinish();
      return;
    }
    const q = list[idx];
    const p = findPredmet(session.predmet);
    schetEl.innerHTML = `<span>${esc(p.n)}: вопрос ${idx + 1} из ${list.length}</span><span>Верно: ${verno}</span>`;
    poleEl.innerHTML = formatQuestionHtml(q);
    statusEl.textContent = '';
    statusEl.className = 't7-status';
    optsEl.innerHTML = q.v
      .map((t, i) => `<button type="button" class="btn t7-opt" data-i="${i}">${esc(t)}</button>`)
      .join('');
    knopkiEl.innerHTML = '<button type="button" class="btn" data-act="skip">Пропустить</button>';
    if (answered) {
      showAnswerState(q, session.lastPick);
    }
  }

  function showAnswerState(q, pick) {
    const ok = proveritOtvet(q, pick);
    [...optsEl.querySelectorAll('.t7-opt')].forEach((btn) => {
      const i = Number(btn.dataset.i);
      btn.disabled = true;
      if (i === q.o) btn.classList.add('t7-ok');
      else if (i === pick && !ok) btn.classList.add('t7-bad');
    });
    if (session.mode === 'srazu') {
      statusEl.textContent = ok ? 'Верно!' : `Неверно. Правильный ответ: ${q.v[q.o]}.`;
      statusEl.className = `t7-status ${ok ? 't7-da' : 't7-net'}`;
      razborEl.hidden = false;
      razborEl.innerHTML = `<p>${esc(q.e)}</p>`;
    } else {
      statusEl.textContent = 'Ответ принят. Разбор будет в конце теста.';
      statusEl.className = 't7-status';
    }
    knopkiEl.innerHTML = `<button type="button" class="btn primary" data-act="next">${session.idx + 1 < session.list.length ? 'Дальше' : 'К итогу'}</button>`;
  }

  function renderFinish() {
    const { list, verno, errors, predmet, tema, mode, answers } = session;
    const ball = ocenkaPoVernym(verno, list.length);
    const key = `${predmet}:${tema}`;
    updateBest(key, verno, list.length);

    schetEl.innerHTML = `<span>Итог: ${verno} из ${list.length}</span><span>Отметка: ${ball}</span>`;
    poleEl.innerHTML = '';
    optsEl.innerHTML = '';
    statusEl.textContent = '';
    razborEl.hidden = true;

    let reviewHtml = '';
    if (mode === 'konca' || errors.length > 0) {
      const showList = mode === 'konca' ? list.map((q, i) => ({ q, pick: answers[i] })) : errors.map((e) => e);
      if (showList.length) {
        reviewHtml = `<details class="t7-details"${errors.length ? ' open' : ''}><summary>Разбор ответов (${showList.length})</summary><div class="t7-razbor">` +
          showList.map(({ q, pick }) => {
            const ok = pick !== null && proveritOtvet(q, pick);
            return `<p><b>${ok ? 'Верно' : 'Ошибка'}:</b> ${esc(q.q)}<br>Ответ: <b>${esc(q.v[q.o])}</b>. ${esc(q.e)}</p>`;
          }).join('') + '</div></details>';
      }
    }

    itogEl.hidden = false;
    itogEl.innerHTML = `<p class="t7-itog-ball">Отметка ${ball}: ${verno} из ${list.length}</p><p>${esc(slovoOtmetki(ball))}</p>${reviewHtml}`;
    knopkiEl.innerHTML = `<button type="button" class="btn primary" data-act="restart">Новый тест</button>${errors.length ? ' <button type="button" class="btn" data-act="retry">Повторить ошибки</button>' : ''}`;
  }

  async function startTest(customList = null) {
    nachali();
    const predmet = pSel.value;
    const tema = tSel.value;
    const skolko = Number(sSel.value) || 10;
    const mode = rSel.value;
    let list;
    if (customList) {
      list = customList;
    } else {
      schetEl.textContent = 'Загружаем вопросы…';
      try {
        const bank = await zagruzitPredmet(predmet);
        list = vzyatVoprosy(bank, tema, skolko);
      } catch {
        schetEl.textContent = 'Не получилось загрузить вопросы. Попробуйте ещё раз.';
        return;
      }
    }
    session = { predmet, tema, mode, list, idx: 0, verno: 0, errors: [], answers: [], answered: false, lastPick: null };
    const b = bestScores.get(`${predmet}:${tema}`);
    bestEl.textContent = b ? `Лучший результат в этой теме: ${b.verno} из ${b.vsego} (отметка ${ocenkaPoVernym(b.verno, b.vsego)}).` : '';
    renderCurrent();
  }

  pSel.addEventListener('change', () => {
    fillTemy(tSel, pSel.value);
    nachali();
    startTest();
  });
  tSel.addEventListener('change', () => { nachali(); startTest(); });
  sSel.addEventListener('change', () => { nachali(); startTest(); });
  rSel.addEventListener('change', () => { nachali(); startTest(); });
  startBtn.addEventListener('click', () => startTest());

  optsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-i]');
    if (!btn || !session || session.answered) return;
    nachali();
    const pick = Number(btn.dataset.i);
    const q = session.list[session.idx];
    const ok = proveritOtvet(q, pick);
    session.answered = true;
    session.lastPick = pick;
    session.answers[session.idx] = pick;
    if (ok) session.verno++;
    else session.errors.push({ q, pick });
    showAnswerState(q, pick);
  });

  knopkiEl.addEventListener('click', (e) => {
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (!act) return;
    nachali();
    if (act === 'next') {
      session.idx++;
      session.answered = false;
      session.lastPick = null;
      renderCurrent();
    } else if (act === 'skip') {
      const q = session.list[session.idx];
      session.errors.push({ q, pick: null });
      session.answers[session.idx] = null;
      session.idx++;
      session.answered = false;
      session.lastPick = null;
      renderCurrent();
    } else if (act === 'restart') {
      startTest();
    } else if (act === 'retry') {
      const errList = session.errors.map((x) => x.q);
      startTest(peremesh(errList));
    }
  });

  // Сразу показываем первый вопрос по умолчанию, чтобы ответ/тест был виден при открытии
  startTest();

  /* ---------- Помощник 2: Контрольная для класса (PDF) ---------- */
  const kpSel = $('t7-k-predmet');
  const ktSel = $('t7-k-tema');
  const ksSel = $('t7-k-skolko');
  const kvSel = $('t7-k-var');
  const kBtn = $('t7-k-pdf');
  const kStatus = $('t7-k-status');

  fillTemy(ktSel, kpSel.value);
  kpSel.addEventListener('change', () => fillTemy(ktSel, kpSel.value));

  kBtn.addEventListener('click', async () => {
    nachali();
    kBtn.disabled = true;
    const predmetId = kpSel.value;
    const temaId = ktSel.value;
    const skolko = Number(ksSel.value) || 10;
    const varianty = Number(kvSel.value) || 2;
    const p = findPredmet(predmetId);
    kStatus.textContent = `Готовим PDF (${slovoVariantov(varianty)}, по ${slovoVoprosov(skolko)})…`;
    try {
      const bank = await zagruzitPredmet(predmetId);
      const pool = temaId === 'vse' ? bank : bank.filter((q) => q.k === temaId);
      const pages = sobratKontrolnuyu(pool, {
        predmetNazv: p.n,
        temaNazv: temaLabel(predmetId, temaId),
        skolko,
        varianty,
      });
      const [{ listyPdf }, { savePdf }, regBuf, boldBuf] = await Promise.all([
        import('./engine/list-pdf.js'),
        import('./save-pdf.js'),
        shrift('Regular'),
        shrift('Bold'),
      ]);
      const pdfBytes = await listyPdf(
        pages,
        [new Uint8Array(regBuf), new Uint8Array(boldBuf)],
        `Контрольная работа 7 класс: ${p.n}`,
      );
      await savePdf(pdfBytes, `kontrolnaya-7-${predmetId}.pdf`, kBtn);
      kStatus.textContent = `Готово: листов ${pages.length} (${slovoVariantov(varianty)}, бланк ответов и ключи для учителя).`;
      goal('download', { mode: 'test7-kontrolnaya', pages: pages.length });
    } catch {
      kStatus.textContent = 'Не получилось собрать PDF. Попробуйте ещё раз.';
    } finally {
      kBtn.disabled = false;
    }
  });

  /* ---------- Помощник 3: На время (60 секунд) ---------- */
  const mPredmet = $('t7-m-predmet');
  const mStart = $('t7-m-start');
  const mHud = $('t7-m-hud');
  const mPole = $('t7-m-pole');
  const mOpts = $('t7-m-opts');
  const mStatus = $('t7-m-status');

  let mTimer = null;
  let mState = null;

  function stopMinute(text) {
    if (mTimer) {
      clearInterval(mTimer);
      mTimer = null;
    }
    const v = mState ? mState.verno : 0;
    const total = mState ? mState.total : 0;
    mHud.innerHTML = `<span class="t7-timer">00:00</span><span>Верно: ${v} из ${total}</span>`;
    mPole.innerHTML = '';
    mOpts.innerHTML = '';
    mStatus.textContent = text || `Время вышло! Вы ответили верно на ${slovoVoprosov(v)} из ${total}.`;
    mStart.disabled = false;
    mStart.textContent = 'Ещё раз (1 минута)';
    mState = null;
  }

  function showMinuteQuestion() {
    if (!mState) return;
    if (mState.idx >= mState.list.length) {
      mState.list = peremesh(mState.bank);
      mState.idx = 0;
    }
    const q = mState.list[mState.idx];
    mPole.innerHTML = formatQuestionHtml(q);
    mOpts.innerHTML = q.v
      .map((t, i) => `<button type="button" class="btn t7-opt" data-mi="${i}">${esc(t)}</button>`)
      .join('');
  }

  mStart.addEventListener('click', async () => {
    nachali();
    if (mTimer) clearInterval(mTimer);
    mStart.disabled = true;
    mStatus.textContent = 'Загружаем вопросы…';
    try {
      const bank = await zagruzitPredmet(mPredmet.value);
      mState = { bank, list: peremesh(bank), idx: 0, verno: 0, total: 0, sec: 60 };
      mStatus.textContent = 'Отвечайте быстро и внимательно.';
      mHud.innerHTML = `<span class="t7-timer">01:00</span><span>Верно: 0</span>`;
      showMinuteQuestion();
      mTimer = setInterval(() => {
        if (!mState) return;
        mState.sec--;
        const s = String(Math.max(0, mState.sec)).padStart(2, '0');
        mHud.innerHTML = `<span class="t7-timer">00:${s}</span><span>Верно: ${mState.verno}</span>`;
        if (mState.sec <= 0) stopMinute();
      }, 1000);
    } catch {
      mStatus.textContent = 'Не получилось загрузить вопросы.';
      mStart.disabled = false;
    }
  });

  mOpts.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-mi]');
    if (!btn || !mState) return;
    const q = mState.list[mState.idx];
    const ok = proveritOtvet(q, Number(btn.dataset.mi));
    mState.total++;
    if (ok) {
      mState.verno++;
      mStatus.textContent = 'Верно!';
      mStatus.className = 't7-status t7-da';
    } else {
      mStatus.textContent = `Ошибка. Верный ответ: ${q.v[q.o]}.`;
      mStatus.className = 't7-status t7-net';
    }
    mState.idx++;
    const s = String(Math.max(0, mState.sec)).padStart(2, '0');
    mHud.innerHTML = `<span class="t7-timer">00:${s}</span><span>Верно: ${mState.verno}</span>`;
    showMinuteQuestion();
  });

  root.dataset.gotovo = '1';
}

if (typeof document !== 'undefined') {
  const root = $('test7');
  if (root) {
    import('./stats.js')
      .then((m) => { goal = m.goal; })
      .catch(() => {})
      .finally(() => init(root));
  }
}
