// Скрипт страниц контрольных работ (2, 3 или 4 класс определяется атрибутом data-klass).
import { CHETVERTI, proveritRabotu, sobratRabotu } from './engine/konrab.js';
import { skachatRabotuPdf } from './engine/konrab-list.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('konrab');
if (root) {
  const el = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const klass = Number(root.dataset.klass) || 3;
  let partiya = 1;
  let tekushaya = null;
  let speechTimers = [];

  const stopSpeech = () => {
    speechTimers.forEach((t) => clearTimeout(t));
    speechTimers = [];
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  const readParams = () => ({
    klass,
    predmet: el('kr-predmet')?.value || 'math',
    chetvert: el('kr-chetvert')?.value || 'q1',
    variant: Number(el('kr-variant')?.value || 1),
    partiya,
    bezDiktanta: Boolean(el('kr-bez-diktanta')?.checked),
  });

  const updateControlsVisibility = () => {
    const isRus = el('kr-predmet')?.value === 'rus';
    const wrap = el('kr-rus-opt');
    if (wrap) wrap.hidden = !isRus;
  };

  const renderDiktantBlock = (d) => {
    if (!d) return '';
    return `<div class="knrb-diktant">
      <h3>Диктант «${esc(d.nazv)}» (${d.slov}\u00a0слов)</h3>
      <div class="knrb-dikt-knopki">
        <button type="button" class="btn" id="kr-dikt-toggle">Показать текст взрослому</button>
        <button type="button" class="btn" id="kr-dikt-read">Прочитать вслух</button>
      </div>
      <p id="kr-dikt-status" class="knrb-dikt-status" hidden></p>
      <p id="kr-dikt-tekst" class="knrb-dikt-tekst" hidden>${esc(d.tekst)}</p>
    </div>`;
  };

  const bindDiktantControls = (d) => {
    if (!d) return;
    const toggleBtn = el('kr-dikt-toggle');
    const readBtn = el('kr-dikt-read');
    const textEl = el('kr-dikt-tekst');
    const statusEl = el('kr-dikt-status');

    toggleBtn?.addEventListener('click', () => {
      if (!textEl) return;
      const isHidden = textEl.hidden;
      textEl.hidden = !isHidden;
      toggleBtn.textContent = isHidden ? 'Скрыть текст от ребёнка' : 'Показать текст взрослому';
    });

    readBtn?.addEventListener('click', () => {
      stopSpeech();
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        if (statusEl) {
          statusEl.textContent = 'Озвучивание не поддерживается этим браузером. Откройте текст для взрослого и прочитайте его ребёнку.';
          statusEl.hidden = false;
        }
        return;
      }
      const sentences = String(d.tekst)
        .replace(/([.!?])\s+/g, '$1\u0000').split('\u0000')
        .map((s) => s.trim())
        .filter(Boolean);
      if (statusEl) {
        statusEl.textContent = `Читаю по предложениям (всего ${sentences.length}).`;
        statusEl.hidden = false;
      }
      sentences.forEach((sentence, idx) => {
        const u = new SpeechSynthesisUtterance(sentence);
        u.lang = 'ru-RU';
        u.rate = 0.85;
        if (idx === sentences.length - 1) {
          u.onend = () => {
            if (statusEl) statusEl.textContent = 'Чтение диктанта завершено.';
          };
        }
        window.speechSynthesis.speak(u);
      });
    });
  };

  const renderRabota = () => {
    stopSpeech();
    updateControlsVisibility();
    const p = readParams();
    tekushaya = sobratRabotu(p);

    const chName = CHETVERTI.find((c) => c.k === tekushaya.chetvert)?.n ?? '';
    const vText = `Вариант ${tekushaya.variant}, партия №\u00a0${tekushaya.partiya}`;
    const diktantHtml = renderDiktantBlock(tekushaya.diktant);

    const zadaniyaHtml = tekushaya.zadaniya.map((z, i) => `
      <div class="knrb-zadanie" data-zid="${esc(z.id)}">
        <div class="knrb-zad-shapka">
          <span class="knrb-nomer">Задание ${i + 1}</span>
          <span class="knrb-tip">${esc(z.tip)}</span>
          <span class="knrb-ball">${z.bally} ${z.bally === 1 ? 'балл' : 'балла'}</span>
        </div>
        <p class="knrb-vopros">${esc(z.vopros)}</p>
        ${z.svg ? `<div class="knrb-risunok">${z.svg}</div>` : ''}
        <div class="knrb-vvod">
          <label for="kr-inp-${esc(z.id)}">Ответ:</label>
          <input id="kr-inp-${esc(z.id)}" class="knrb-input" type="text" maxlength="60" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" data-zid="${esc(z.id)}">
        </div>
        <details class="knrb-podskazka">
          <summary>Подсказка</summary>
          <p>${esc(z.podskazka)}</p>
        </details>
        <div class="knrb-razbor" id="kr-raz-${esc(z.id)}" hidden></div>
      </div>
    `).join('');

    const box = el('kr-rabota');
    if (box) {
      box.innerHTML = `<div class="knrb-shapka-raboty"><h3>${esc(tekushaya.nazv)}</h3><p class="knrb-meta">${esc(chName)} · ${esc(vText)} · максимум ${tekushaya.maxBally}\u00a0б.</p></div>${diktantHtml}${zadaniyaHtml}`;
    }
    bindDiktantControls(tekushaya.diktant);

    const out = el('kr-otvet');
    if (out) {
      out.innerHTML = `<p class="sk-itogo">Готово к проверке: ${tekushaya.klass}\u00a0класс, заданий ${tekushaya.zadaniya.length}, максимум ${tekushaya.maxBally}\u00a0б.</p><p>Впишите ответы в поля и нажмите «Проверить». Разбор решений откроется после проверки.</p>`;
    }
  };

  const proverit = () => {
    if (!tekushaya) return;
    schitaem('konrab');
    const answers = {};
    root.querySelectorAll('.knrb-input').forEach((inp) => {
      answers[inp.dataset.zid] = inp.value;
    });
    const provereno = proveritRabotu(tekushaya, answers);

    provereno.detali.forEach((d) => {
      const card = root.querySelector(`.knrb-zadanie[data-zid="${d.id}"]`);
      const raz = el(`kr-raz-${d.id}`);
      if (card) {
        card.classList.remove('knrb-da', 'knrb-net');
        card.classList.add(d.verno ? 'knrb-da' : 'knrb-net');
      }
      if (raz) {
        const lines = esc(d.razbor).replace(/\n/g, '<br>');
        raz.innerHTML = `<p class="knrb-itog-stroka"><b>${d.verno ? 'Верно.' : d.userOtvet ? 'Есть ошибка.' : 'Нет ответа.'}</b> Правильный ответ: <b>${esc(d.otvet)}</b> (${d.bally} из ${d.maxBally}\u00a0б.)</p><p class="knrb-shagi">${lines}</p>`;
        raz.hidden = false;
      }
    });

    const out = el('kr-otvet');
    if (out) {
      out.innerHTML = `<p class="sk-itogo">Баллы: ${provereno.nabrano} из ${provereno.maxBally} · примерная отметка «${provereno.otmetka}»</p><p>${esc(provereno.poyasnenie)} Окончательную отметку ставит школа по своим правилам.</p>`;
      out.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  let shriftyCache = null;
  const loadFonts = async () => {
    if (shriftyCache) return shriftyCache;
    const [r1, r2] = await Promise.all([
      fetch('../../fonts/PTSans-Regular.ttf'),
      fetch('../../fonts/PTSans-Bold.ttf'),
    ]);
    shriftyCache = [new Uint8Array(await r1.arrayBuffer()), new Uint8Array(await r2.arrayBuffer())];
    return shriftyCache;
  };

  const onDownloadPdf = async (sOtvety) => {
    if (!tekushaya) return;
    schitaem('konrab');
    const out = el('kr-otvet');
    try {
      const [{ listyPdf }, { savePdf }, shrift] = await Promise.all([import('./engine/list-pdf.js'), import('./save-pdf.js'), loadFonts()]);
      await skachatRabotuPdf(tekushaya, sOtvety, { listyPdf, shrift, savePdf: (bytes, name) => savePdf(bytes, name, el(sOtvety ? 'kr-pdf-otv' : 'kr-pdf')) });
    } catch {
      if (out) out.insertAdjacentHTML('beforeend', '<p>Не удалось собрать PDF. Попробуйте скачать готовый лист в разделе ниже.</p>');
    }
  };

  ['kr-predmet', 'kr-chetvert', 'kr-variant', 'kr-bez-diktanta'].forEach((id) => {
    el(id)?.addEventListener('change', () => {
      schitaem('konrab');
      renderRabota();
    });
  });

  el('kr-novyy')?.addEventListener('click', () => {
    schitaem('konrab');
    partiya += 1;
    renderRabota();
  });

  el('kr-proverit')?.addEventListener('click', proverit);
  el('kr-pdf')?.addEventListener('click', () => onDownloadPdf(false));
  el('kr-pdf-otv')?.addEventListener('click', () => onDownloadPdf(true));

  renderRabota();
  gotovo('konrab');
}
