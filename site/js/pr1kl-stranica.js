// Страница «Проекты для 1 класса»: подбор темы, сборка листа А4, PDF, тренажёр выступления и викторина.
import {
  dneySlovom,
  esc,
  listProekta,
  OFORMLENIYA,
  podborTem,
  predmetImya,
  rasskazTemy,
  shagiVystupleniya,
  slovSlovom,
  sobratProekt,
  temaPoId,
  TEMY,
  VIKTORINA,
} from './engine/pr1kl.js';
import { vSvg } from './engine/list.js';
import { listyPdf } from './engine/list-pdf.js';
import { shrift } from './engine/holst.js';
import { savePdf } from './save-pdf.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('pr1kl');
if (root) {
  const $ = (id) => document.getElementById(id);

  // --- Помощник 1: Выбрать проект ---
  const pPred = $('p1-predmet');
  const pDney = $('p1-dney');
  const pLyub = $('p1-lyubit');
  const pKartochki = $('p1-kartochki');
  const pDetali = $('p1-tema-detali');
  let vybranId = TEMY[0].id;

  function pokazatDetaliTemy(id) {
    vybranId = id;
    const t = temaPoId(id);
    if (!pDetali) return;
    pDetali.innerHTML = `
      <div class="prk1-detal-box">
        <h3>${esc(t.nazv)}</h3>
        <p class="prk1-vopros-rebenku"><strong>Вопрос:</strong> ${esc(t.vopros)}</p>
        <p><strong>Цель:</strong> ${esc(t.cel)}</p>
        <p><strong>Что показать:</strong> ${esc(t.chtoPokazat)}</p>
        <p class="prk1-meta">Вид: ${esc(t.vid)} · Срок: ${esc(dneySlovom(t.dney))} · Предмет: ${esc(predmetImya(t.predmet))}</p>
        <p class="prk1-podzag">Задачи (что узнать и проверить)</p>
        <ul>${t.zadachi.map((z) => `<li>${esc(z)}</li>`).join('')}</ul>
        <p class="prk1-podzag">План по шагам</p>
        <ol>${t.shagi.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
        <p class="prk1-vzrosl"><strong>Подсказка взрослому:</strong> спросите вместе: «${esc(t.spros)}». Под рукой нужны: ${esc(t.nuzhno)}.</p>
        <p class="prk1-podzag">Готовый рассказ (${t.rasskaz.length} предложений)</p>
        <p class="prk1-rasskaz-prim">${esc(t.rasskaz.join(' '))}</p>
        <p><button type="button" class="btn primary" id="p1-vzyat-temu">Взять эту тему в сборщик</button></p>
      </div>`;
    const btn = $('p1-vzyat-temu');
    if (btn) {
      btn.addEventListener('click', () => {
        schitaem('pr1kl');
        if (sTema) sTema.value = t.id;
        zapolnit();
        const target = $('sobrat');
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
    pKartochki?.querySelectorAll('.prk1-karta').forEach((el) => {
      el.classList.toggle('prk1-akt', el.getAttribute('data-id') === id);
    });
  }

  function obnovitPodbor() {
    if (!pKartochki) return;
    const list = podborTem({
      predmet: pPred?.value || 'vse',
      dney: Number(pDney?.value || 0),
      lyubit: pLyub?.value || 'vse',
    });
    pKartochki.innerHTML = list.map((t) => `
      <button type="button" class="prk1-karta${t.id === vybranId ? ' prk1-akt' : ''}" data-id="${esc(t.id)}">
        <span class="prk1-k-nazv">${esc(t.nazv)}</span>
        <span class="prk1-k-vop">${esc(t.vopros)}</span>
        <span class="prk1-k-niz">${esc(t.vid)} · ${esc(dneySlovom(t.dney))}</span>
      </button>`).join('');
    pKartochki.querySelectorAll('.prk1-karta').forEach((btn) => {
      btn.addEventListener('click', () => pokazatDetaliTemy(btn.getAttribute('data-id')));
    });
    if (!list.some((t) => t.id === vybranId)) vybranId = list[0].id;
    pokazatDetaliTemy(vybranId);
  }

  [pPred, pDney, pLyub].forEach((el) => el?.addEventListener('change', obnovitPodbor));

  // --- Помощник 2: Собрать проект ---
  const sImya = $('p1-imya');
  const sKlass = $('p1-klass');
  const sTema = $('p1-tema');
  const sOform = $('p1-oform');
  const sRod = $('p1-rod');
  const sTekst = $('p1-tekst');
  const sPomog = $('p1-pomog');
  const sPokazhu = $('p1-pokazhu');
  const sPreview = $('p1-preview');
  const sRasskaz = $('p1-rasskaz-gotov');
  const sStatus = $('p1-status');
  const sPdfBtn = $('p1-pdf');

  let tekProekt = null;
  let shagiTrenera = [];
  let trenerInd = 0;

  // Заполнение списка всех 80 тем в select
  if (sTema && !sTema.options.length) {
    TEMY.forEach((t) => {
      const opt = document.createElement('option');
      opt.value = t.id;
      opt.textContent = `${t.nazv} (${predmetImya(t.predmet)})`;
      sTema.appendChild(opt);
    });
  }

  function obnovitProekt() {
    tekProekt = sobratProekt({
      imya: sImya?.value,
      klass: sKlass?.value,
      temaId: sTema?.value || TEMY[0].id,
      rod: sRod?.value,
      tekst: sTekst?.value,
      ktoPomog: sPomog?.value,
      chtoPokazhu: sPokazhu?.value,
      oformlenie: sOform?.value || OFORMLENIYA[0].id,
    });
    if (sRasskaz) {
      sRasskaz.innerHTML = `<p class="prk1-itog-rasskaz">${esc(tekProekt.rasskaz)}</p>`;
    }
    if (sPreview) {
      const parts = listProekta(tekProekt);
      sPreview.innerHTML = `<svg class="prk1-svg-list" viewBox="0 0 210 297" role="img" aria-label="Предпросмотр листа проекта А4">${vSvg(parts)}</svg>`;
    }
    shagiTrenera = shagiVystupleniya(tekProekt);
    if (trenerInd >= shagiTrenera.length) trenerInd = 0;
    pokazatShagTrenera();
  }

  /** Новая тема или рассказчик – свежий рассказ этой темы. */
  function zapolnit() {
    const id = sTema?.value || TEMY[0].id;
    if (sTekst) sTekst.value = rasskazTemy(id, sRod?.value).join('\n');
    if (sPokazhu) sPokazhu.value = temaPoId(id).chtoPokazat.replace(/\.$/, '');
    trenerInd = 0;
    obnovitProekt();
  }

  [sImya, sKlass, sTekst, sPomog, sPokazhu].forEach((el) => el?.addEventListener('input', () => { schitaem('pr1kl'); obnovitProekt(); }));
  [sTema, sRod].forEach((el) => el?.addEventListener('change', () => { schitaem('pr1kl'); zapolnit(); }));
  sOform?.addEventListener('change', obnovitProekt);

  if (sPdfBtn) {
    sPdfBtn.addEventListener('click', async () => {
      if (!tekProekt) return;
      sPdfBtn.disabled = true;
      if (sStatus) sStatus.textContent = 'Собираем PDF…';
      try {
        const [reg, bold] = await Promise.all([shrift('Regular'), shrift('Bold')]);
        const list = listProekta(tekProekt);
        const bytes = await listyPdf([list], [new Uint8Array(reg), new Uint8Array(bold)], `Проект: ${tekProekt.tema.nazv}`);
        savePdf(bytes, `proekt-${tekProekt.tema.id}.pdf`, sPdfBtn);
        if (sStatus) sStatus.textContent = 'Готово! Файл PDF сохранён на вашем устройстве.';
      } catch (e) {
        if (sStatus) sStatus.textContent = 'Не удалось собрать PDF. Проверьте, что страница открыта на сайте.';
        console.error(e);
      } finally {
        sPdfBtn.disabled = false;
      }
    });
  }

  // --- Помощник 3: Учимся рассказывать ---
  const tFraza = $('p1-trener-fraza');
  const tSchet = $('p1-trener-schet');
  const tPrev = $('p1-tr-nazad');
  const tNext = $('p1-tr-dalshe');
  const tTimerEl = $('p1-timer');
  const tTimerBtn = $('p1-timer-start');
  const tTimerReset = $('p1-timer-sbros');

  function pokazatShagTrenera() {
    if (!tFraza || !shagiTrenera.length) return;
    const item = shagiTrenera[trenerInd];
    tFraza.innerHTML = `<p class="mr-fraza">${esc(item.tekst)}</p>`;
    if (tSchet) {
      tSchet.textContent = `Предложение ${item.nomer} из ${item.vsego} (${slovSlovom(item.slov)})`;
    }
  }

  tPrev?.addEventListener('click', () => {
    trenerInd = (trenerInd - 1 + shagiTrenera.length) % shagiTrenera.length;
    pokazatShagTrenera();
  });
  tNext?.addEventListener('click', () => {
    trenerInd = (trenerInd + 1) % shagiTrenera.length;
    pokazatShagTrenera();
  });

  let sek = 60;
  let timerId = null;

  function renderTimer() {
    if (!tTimerEl) return;
    const m = String(Math.floor(sek / 60)).padStart(2, '0');
    const s = String(sek % 60).padStart(2, '0');
    tTimerEl.textContent = `${m}:${s}`;
  }

  tTimerBtn?.addEventListener('click', () => {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
      tTimerBtn.textContent = 'Продолжить';
      return;
    }
    if (sek <= 0) sek = 60;
    tTimerBtn.textContent = 'Пауза';
    timerId = setInterval(() => {
      sek -= 1;
      renderTimer();
      if (sek <= 0) {
        clearInterval(timerId);
        timerId = null;
        tTimerBtn.textContent = 'Заново';
      }
    }, 1000);
  });

  tTimerReset?.addEventListener('click', () => {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
    sek = 60;
    renderTimer();
    if (tTimerBtn) tTimerBtn.textContent = 'Старт (1 минута)';
  });

  // --- Викторина «Проверьте себя» (без процентов) ---
  const quizBox = $('p1-quiz');
  let qIdx = 0;

  function renderQuiz() {
    if (!quizBox) return;
    const q = VIKTORINA[qIdx];
    quizBox.innerHTML = `
      <p class="prk1-q-num">Вопрос ${qIdx + 1} из ${VIKTORINA.length}</p>
      <p class="prk1-q-txt">${esc(q.v)}</p>
      <div class="prk1-q-opts">${q.o.map((opt, i) => `<button type="button" class="btn prk1-q-btn" data-i="${i}">${esc(opt)}</button>`).join('')}</div>
      <p id="p1-q-res" class="prk1-q-res" role="status"></p>
      <p><button type="button" class="btn" id="p1-q-next">Следующий вопрос</button></p>`;
    const res = $('p1-q-res');
    quizBox.querySelectorAll('.prk1-q-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.getAttribute('data-i'));
        const ok = i === q.prav;
        if (res) {
          res.textContent = ok ? `Верно! ${q.poyasn}` : `Не совсем. ${q.poyasn}`;
          res.className = `prk1-q-res ${ok ? 'prk1-da' : 'prk1-net'}`;
        }
      });
    });
    $('p1-q-next')?.addEventListener('click', () => {
      qIdx = (qIdx + 1) % VIKTORINA.length;
      renderQuiz();
    });
  }

  // Первичный показ при открытии страницы
  obnovitPodbor();
  zapolnit();
  renderTimer();
  renderQuiz();
  gotovo('pr1kl');
}
