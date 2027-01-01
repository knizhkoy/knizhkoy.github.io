// Скрипт страницы «Контрольные работы, 1 класс».
import { CHETVERTI, proveritRabotu, sobratRabotu } from './engine/konr1.js';
import { skachatRabotuPdf } from './engine/konr1-list.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('konr1');
if (root) {
  const el = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  let partiya = 1;
  let tekushaya = null;

  const stopSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  const readParams = () => ({
    predmet: el('ko-predmet')?.value || 'math',
    chetvert: el('ko-chetvert')?.value || 'q1',
    variant: Number(el('ko-variant')?.value || 1),
    partiya,
    bezDiktanta: Boolean(el('ko-bez-diktanta')?.checked),
  });

  const updateControlsVisibility = () => {
    const pr = el('ko-predmet')?.value;
    const ch = el('ko-chetvert')?.value;
    const showRusOpt = pr === 'rus' && (ch === 'q4' || ch === 'god');
    const wrap = el('ko-rus-opt');
    if (wrap) wrap.hidden = !showRusOpt;
  };

  const renderDiktantBlock = (d) => {
    if (!d) return '';
    return `<div class="knro-diktant">
      <h3>Диктант «${esc(d.nazv)}» (${d.slov}\u00a0слов)</h3>
      <div class="knro-dikt-knopki">
        <button type="button" class="btn" id="ko-dikt-toggle">Показать текст взрослому</button>
        <button type="button" class="btn" id="ko-dikt-read">Прочитать вслух</button>
      </div>
      <p id="ko-dikt-status" class="knro-dikt-status" hidden></p>
      <p id="ko-dikt-tekst" class="knro-dikt-tekst" hidden>${esc(d.tekst)}</p>
    </div>`;
  };

  const bindDiktantControls = (d) => {
    if (!d) return;
    const toggleBtn = el('ko-dikt-toggle');
    const readBtn = el('ko-dikt-read');
    const textEl = el('ko-dikt-tekst');
    const statusEl = el('ko-dikt-status');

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
    const vText = `Вариант ${tekushaya.variant}, набор заданий № ${tekushaya.partiya}`;
    const diktantHtml = renderDiktantBlock(tekushaya.diktant);

    const zadaniyaHtml = tekushaya.zadaniya.map((z, i) => {
      const inputHtml = z.varianty && z.varianty.length
        ? `<div class="knro-varianty">${z.varianty.map((v, vi) => `
            <label class="knro-var-label" for="ko-opt-${esc(z.id)}-${vi}">
              <input id="ko-opt-${esc(z.id)}-${vi}" class="knro-radio" type="radio" name="ko-r-${esc(z.id)}" value="${esc(v)}" data-zid="${esc(z.id)}">
              <span>${esc(v)}</span>
            </label>`).join('')}</div>`
        : `<div class="knro-vvod">
            <label for="ko-inp-${esc(z.id)}">Ответ:</label>
            <input id="ko-inp-${esc(z.id)}" class="knro-input" type="text" maxlength="80" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" data-zid="${esc(z.id)}">
          </div>`;

      return `
      <div class="knro-zadanie" data-zid="${esc(z.id)}">
        <div class="knro-zad-shapka">
          <span class="knro-nomer">Задание ${i + 1}</span>
          <span class="knro-tip">${esc(z.tip)}</span>
        </div>
        <p class="knro-vopros">${esc(z.vopros)}</p>
        ${z.svg ? `<div class="knro-risunok">${z.svg}</div>` : ''}
        ${inputHtml}
        <details class="knro-podskazka">
          <summary>Подсказка</summary>
          <p>${esc(z.podskazka)}</p>
        </details>
        <div class="knro-razbor" id="ko-raz-${esc(z.id)}" hidden></div>
      </div>`;
    }).join('');

    const box = el('ko-rabota');
    if (box) {
      box.innerHTML = `<div class="knro-shapka-raboty"><h3>${esc(tekushaya.nazv)}</h3><p class="knro-meta">${esc(chName)} · ${esc(vText)} · заданий: ${tekushaya.zadaniya.length}</p></div>${diktantHtml}${zadaniyaHtml}`;
    }
    bindDiktantControls(tekushaya.diktant);

    const out = el('ko-otvet');
    if (out) {
      out.innerHTML = `<p class="sk-itogo">Готово к проверке: 1\u00a0класс, заданий ${tekushaya.zadaniya.length}.</p><p>Выберите или впишите ответы и нажмите «Проверить». В 1\u00a0классе отметок не ставят: вы увидите, что получилось, а что стоит повторить.</p>`;
    }
  };

  const proverit = () => {
    if (!tekushaya) return;
    schitaem('konr1');
    const answers = {};
    root.querySelectorAll('.knro-input').forEach((inp) => {
      answers[inp.dataset.zid] = inp.value;
    });
    root.querySelectorAll('.knro-radio:checked').forEach((inp) => {
      answers[inp.dataset.zid] = inp.value;
    });
    const provereno = proveritRabotu(tekushaya, answers);

    provereno.detali.forEach((d) => {
      const card = root.querySelector(`.knro-zadanie[data-zid="${d.id}"]`);
      const raz = el(`ko-raz-${d.id}`);
      if (card) {
        card.classList.remove('knro-da', 'knro-net');
        card.classList.add(d.verno ? 'knro-da' : 'knro-net');
      }
      if (raz) {
        const lines = esc(d.razbor).replace(/\n/g, '<br>');
        raz.innerHTML = `<p class="knro-itog-stroka"><b>${d.verno ? 'Получилось.' : 'Повторить.'}</b> Правильный ответ: <b>${esc(d.otvet)}</b></p><p class="knro-shagi">${lines}</p>`;
        raz.hidden = false;
      }
    });

    const out = el('ko-otvet');
    if (out) {
      out.innerHTML = `<p class="sk-itogo">Получилось: ${provereno.poluchilos} из ${provereno.vsego} · повторить: ${provereno.povtorit}</p><p>${esc(provereno.sovet)}</p>`;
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
    schitaem('konr1');
    const out = el('ko-otvet');
    try {
      const [{ listyPdf }, { savePdf }, shrift] = await Promise.all([
        import('./engine/list-pdf.js'),
        import('./save-pdf.js'),
        loadFonts(),
      ]);
      await skachatRabotuPdf(tekushaya, sOtvety, {
        listyPdf,
        shrift,
        savePdf: (bytes, name) => savePdf(bytes, name, el(sOtvety ? 'ko-pdf-otv' : 'ko-pdf')),
      });
    } catch {
      if (out) out.insertAdjacentHTML('beforeend', '<p>Не удалось собрать PDF. Попробуйте скачать готовый лист в разделе ниже.</p>');
    }
  };

  ['ko-predmet', 'ko-chetvert', 'ko-variant', 'ko-bez-diktanta'].forEach((id) => {
    el(id)?.addEventListener('change', () => {
      schitaem('konr1');
      renderRabota();
    });
  });

  el('ko-novyy')?.addEventListener('click', () => {
    schitaem('konr1');
    partiya += 1;
    renderRabota();
  });

  el('ko-proverit')?.addEventListener('click', proverit);
  el('ko-pdf')?.addEventListener('click', () => onDownloadPdf(false));
  el('ko-pdf-otv')?.addEventListener('click', () => onDownloadPdf(true));

  renderRabota();
  gotovo('konr1');
}
