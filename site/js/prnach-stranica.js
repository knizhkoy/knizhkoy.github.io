// Общий скрипт страниц «Проекты 2, 3 и 4 класс»: подбор 3 тем, сборка 6 листов А4 в PDF и мини-викторина.
import {
  dneySlovom,
  esc,
  formatImya,
  listyProekta,
  OFORMLENIYA,
  podborTem,
  predmetImya,
  sobratProekt,
  temaPoId,
  temyKlassa,
  voprosyKlassa,
} from './engine/prnach.js';
import { vSvg } from './engine/list.js';
import { listyPdf } from './engine/list-pdf.js';
import { shrift } from './engine/holst.js';
import { savePdf } from './save-pdf.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('prnach');
if (root) {
  const klass = Number(root.getAttribute('data-klass')) || 2;
  const temy = temyKlassa(klass);
  const voprosy = voprosyKlassa(klass);
  const $ = (id) => document.getElementById(id);

  // --- Помощник 1: Подбор 3 тем и план ---
  const pPred = $('pn-predmet');
  const pSrok = $('pn-srok');
  const pFmt = $('pn-format');
  const pKart = $('pn-kartochki');
  const pDet = $('pn-detali');
  let vybranId = temy[0].id;

  function pokazatPlan(id) {
    vybranId = id;
    const t = temaPoId(klass, id);
    if (!pDet) return;
    pDet.innerHTML = `
      <div class="prnh-detal">
        <h3>${esc(t.nazv)}</h3>
        <p class="prnh-vop"><strong>Вопрос проекта:</strong> ${esc(t.vopros)}</p>
        <p><strong>Цель:</strong> ${esc(t.cel)}</p>
        <p><strong>Что сделать:</strong> ${esc(t.chtoSdelat)}</p>
        <p><strong>Что показать:</strong> ${esc(t.chtoPokazat)}</p>
        <p class="prnh-meta">${esc(predmetImya(t.predmet))} · ${esc(formatImya(t.format))} · ${esc(dneySlovom(t.dney))}</p>
        <p class="prnh-podzag">Задачи</p>
        <ul>${t.zadachi.map((z) => `<li>${esc(z)}</li>`).join('')}</ul>
        <p class="prnh-podzag">План по шагам</p>
        <ol>${t.shagi.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
        <p class="prnh-ist"><strong>Источники:</strong> ${esc(t.istochnik)}</p>
        <p><button type="button" class="btn primary" id="pn-vzyat">Взять тему в сборщик листов</button></p>
      </div>`;
    $('pn-vzyat')?.addEventListener('click', () => {
      schitaem('prnach');
      if (sTema) sTema.value = t.id;
      zapolnitIzTemy();
      const target = $('sobrat');
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    pKart?.querySelectorAll('.prnh-karta').forEach((el) => {
      el.classList.toggle('prnh-akt', el.getAttribute('data-id') === id);
    });
  }

  function obnovitPodbor() {
    if (!pKart) return;
    const list = podborTem(klass, {
      predmet: pPred?.value || 'vse',
      srok: pSrok?.value || 'vse',
      format: pFmt?.value || 'vse',
    });
    pKart.innerHTML = list.map((t) => `
      <button type="button" class="prnh-karta${t.id === vybranId ? ' prnh-akt' : ''}" data-id="${esc(t.id)}">
        <span class="prnh-k-nazv">${esc(t.nazv)}</span>
        <span class="prnh-k-vop">${esc(t.vopros)}</span>
        <span class="prnh-k-niz">${esc(formatImya(t.format))} · ${esc(dneySlovom(t.dney))}</span>
      </button>`).join('');
    pKart.querySelectorAll('.prnh-karta').forEach((btn) => {
      btn.addEventListener('click', () => {
        schitaem('prnach');
        pokazatPlan(btn.getAttribute('data-id'));
      });
    });
    if (!list.some((t) => t.id === vybranId)) vybranId = list[0].id;
    pokazatPlan(vybranId);
  }

  [pPred, pSrok, pFmt].forEach((el) => el?.addEventListener('change', () => {
    schitaem('prnach');
    obnovitPodbor();
  }));

  // --- Помощник 2: Собрать проект на 6 листах А4 ---
  const sTema = $('pn-tema');
  const sImya = $('pn-imya');
  const sKlass = $('pn-klass');
  const sCel = $('pn-cel');
  const sUznal = $('pn-uznal');
  const sVyvod = $('pn-vyvod');
  const sIst = $('pn-ist');
  const sOform = $('pn-oform');
  const sVid = $('pn-vid');
  const sPreview = $('pn-preview');
  const sTabs = $('pn-list-tabs');
  const sStatus = $('pn-status');
  const sPdfBtn = $('pn-pdf');

  const NAZV_LISTOV = ['1. Титул', '2. Цель и план', '3. Что узнал', '4. Исследование', '5. Вывод', '6. Источники'];
  let tekList = 0;
  let tekProekt = null;
  let tekParts = [];

  if (sTema && !sTema.options.length) {
    temy.forEach((t) => {
      const opt = document.createElement('option');
      opt.value = t.id;
      opt.textContent = `${t.nazv} (${predmetImya(t.predmet)})`;
      sTema.appendChild(opt);
    });
  }

  function pokazatList(idx) {
    tekList = Math.max(0, Math.min(5, idx));
    if (sPreview && tekParts[tekList]) {
      sPreview.innerHTML = `<svg class="prnh-svg-list" viewBox="0 0 210 297" role="img" aria-label="Предпросмотр листа ${tekList + 1} из 6">${vSvg(tekParts[tekList])}</svg>`;
    }
    sTabs?.querySelectorAll('.prnh-tab').forEach((btn) => {
      btn.classList.toggle('prnh-akt', Number(btn.getAttribute('data-i')) === tekList);
    });
  }

  if (sTabs && !sTabs.children.length) {
    sTabs.innerHTML = NAZV_LISTOV.map((n, i) => `<button type="button" class="btn prnh-tab${i === 0 ? ' prnh-akt' : ''}" data-i="${i}">${esc(n)}</button>`).join('');
    sTabs.querySelectorAll('.prnh-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        schitaem('prnach');
        pokazatList(Number(btn.getAttribute('data-i')));
      });
    });
  }

  function obnovitProekt() {
    tekProekt = sobratProekt(klass, {
      temaId: sTema?.value || temy[0].id,
      imya: sImya?.value,
      bukvaKlassa: sKlass?.value,
      cel: sCel?.value,
      uznal: sUznal?.value,
      vyvod: sVyvod?.value,
      istochniki: sIst?.value,
      oformlenie: sOform?.value || OFORMLENIYA[0].id,
      vidIssled: sVid?.value || 'tablica',
    });
    tekParts = listyProekta(tekProekt);
    pokazatList(tekList);
  }

  function zapolnitIzTemy() {
    const t = temaPoId(klass, sTema?.value || temy[0].id);
    if (sCel) sCel.value = t.cel;
    if (sIst) sIst.value = t.istochnik;
    obnovitProekt();
  }

  [sImya, sKlass, sCel, sUznal, sVyvod, sIst].forEach((el) => el?.addEventListener('input', () => {
    schitaem('prnach');
    obnovitProekt();
  }));
  sTema?.addEventListener('change', () => {
    schitaem('prnach');
    zapolnitIzTemy();
  });
  [sOform, sVid].forEach((el) => el?.addEventListener('change', () => {
    schitaem('prnach');
    obnovitProekt();
  }));

  sPdfBtn?.addEventListener('click', async () => {
    if (!tekProekt) return;
    schitaem('prnach');
    sPdfBtn.disabled = true;
    if (sStatus) sStatus.textContent = 'Собираем PDF (6 листов А4)…';
    try {
      const [reg, bold] = await Promise.all([shrift('Regular'), shrift('Bold')]);
      const pages = listyProekta(tekProekt);
      const bytes = await listyPdf(pages, [new Uint8Array(reg), new Uint8Array(bold)], `Проект: ${tekProekt.tema.nazv}`);
      await savePdf(bytes, `proekt-${klass}kl-${tekProekt.tema.id}.pdf`, sPdfBtn);
      if (sStatus) sStatus.textContent = 'Готово! Файл PDF из 6 листов сохранён на вашем устройстве.';
    } catch (e) {
      if (sStatus) sStatus.textContent = 'Не получилось собрать PDF. Попробуйте ещё раз.';
      console.error(e);
    } finally {
      sPdfBtn.disabled = false;
    }
  });

  // --- Викторина «Проверьте себя» (без процентов) ---
  const quizBox = $('pn-quiz');
  let qIdx = 0;

  function renderQuiz() {
    if (!quizBox) return;
    const q = voprosy[qIdx];
    quizBox.innerHTML = `
      <p class="prnh-q-num">Вопрос ${qIdx + 1} из ${voprosy.length}</p>
      <p class="prnh-q-txt">${esc(q.v)}</p>
      <div class="prnh-q-opts">${q.o.map((opt, i) => [opt, i]).sort((a, b) => ((a[1] + qIdx) % 3) - ((b[1] + qIdx) % 3)).map(([opt, i]) => `<button type="button" class="btn prnh-q-btn" data-i="${i}">${esc(opt)}</button>`).join('')}</div>
      <p id="pn-q-res" class="prnh-q-res" role="status"></p>
      <p><button type="button" class="btn" id="pn-q-next">Следующий вопрос</button></p>`;
    const res = $('pn-q-res');
    quizBox.querySelectorAll('.prnh-q-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        schitaem('prnach');
        const i = Number(btn.getAttribute('data-i'));
        const ok = i === q.prav;
        if (res) {
          res.textContent = ok ? `Верно! ${q.poyasn}` : `Не совсем. ${q.poyasn}`;
          res.className = `prnh-q-res ${ok ? 'prnh-da' : 'prnh-net'}`;
        }
      });
    });
    $('pn-q-next')?.addEventListener('click', () => {
      schitaem('prnach');
      qIdx = (qIdx + 1) % voprosy.length;
      renderQuiz();
    });
  }

  obnovitPodbor();
  zapolnitIzTemy();
  renderQuiz();
  gotovo('prnach');
}
