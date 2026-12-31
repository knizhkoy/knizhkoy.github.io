// Скрипт страниц контрольных работ (5 или 6 класс определяется атрибутом data-klass).
import { CHETVERTI, proveritRabotu, sobratRabotu } from './engine/konr56.js';
import { skachatRabotuPdf } from './engine/konr56-list.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('konr56');
if (root) {
  const el = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const klass = Number(root.dataset.klass) === 6 ? 6 : 5;
  let partiya = 1;
  let tekushaya = null;

  const readParams = () => ({
    klass,
    predmet: el('kv-predmet')?.value || 'math',
    chetvert: el('kv-chetvert')?.value || 'q1',
    variant: Number(el('kv-variant')?.value || 1),
    partiya,
    bezTeksta: Boolean(el('kv-bez-teksta')?.checked),
  });

  const updateControlsVisibility = () => {
    const isRus = el('kv-predmet')?.value === 'rus';
    const wrap = el('kv-rus-opt');
    if (wrap) wrap.hidden = !isRus;
  };

  const renderDiktantBlock = (d) => {
    if (!d) return '';
    return `<div class="knrv-diktant">
      <h3>Диктант «${esc(d.nazv)}» (${d.slov}\u00a0слов)</h3>
      <div class="knrv-dikt-knopki">
        <button type="button" class="btn" id="kv-dikt-toggle">Показать текст взрослому</button>
      </div>
      <p id="kv-dikt-tekst" class="knrv-dikt-tekst" hidden>${esc(d.tekst)}</p>
    </div>`;
  };

  const bindDiktantControls = (d) => {
    if (!d) return;
    const toggleBtn = el('kv-dikt-toggle');
    const textEl = el('kv-dikt-tekst');
    toggleBtn?.addEventListener('click', () => {
      if (!textEl) return;
      const isHidden = textEl.hidden;
      textEl.hidden = !isHidden;
      toggleBtn.textContent = isHidden ? 'Скрыть текст' : 'Показать текст взрослому';
    });
  };

  const renderRabota = () => {
    updateControlsVisibility();
    const p = readParams();
    tekushaya = sobratRabotu(p);

    const chName = CHETVERTI.find((c) => c.k === tekushaya.chetvert)?.n ?? '';
    const vText = `Вариант ${tekushaya.variant}, партия №\u00a0${tekushaya.partiya}`;
    const diktantHtml = renderDiktantBlock(tekushaya.diktant);

    const zadaniyaHtml = tekushaya.zadaniya.map((z, i) => `
      <div class="knrv-zadanie" data-zid="${esc(z.id)}">
        <div class="knrv-zad-shapka">
          <span class="knrv-nomer">Задание ${i + 1}</span>
          <span class="knrv-tip">${esc(z.tip)}</span>
          <span class="knrv-ball">${z.bally} ${z.bally === 1 ? 'балл' : (z.bally < 5 ? 'балла' : 'баллов')}</span>
        </div>
        <p class="knrv-vopros">${esc(z.vopros)}</p>
        ${z.svg ? `<div class="knrv-risunok">${z.svg}</div>` : ''}
        <div class="knrv-vvod">
          <label for="kv-inp-${esc(z.id)}">Ответ:</label>
          <input id="kv-inp-${esc(z.id)}" class="knrv-input" type="text" maxlength="60" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" data-zid="${esc(z.id)}">
        </div>
        <details class="knrv-podskazka">
          <summary>Подсказка</summary>
          <p>${esc(z.podskazka)}</p>
        </details>
        <div class="knrv-razbor" id="kv-raz-${esc(z.id)}" hidden></div>
      </div>
    `).join('');

    const box = el('kv-rabota');
    if (box) {
      box.innerHTML = `<div class="knrv-shapka-raboty"><h3>${esc(tekushaya.nazv)}</h3><p class="knrv-meta">${esc(chName)} · ${esc(vText)} · максимум ${tekushaya.maxBally}\u00a0б.</p></div>${diktantHtml}${zadaniyaHtml}`;
    }
    bindDiktantControls(tekushaya.diktant);

    const out = el('kv-otvet');
    if (out) {
      out.innerHTML = `<p class="sk-itogo">Готово к проверке: ${tekushaya.klass}\u00a0класс, заданий ${tekushaya.zadaniya.length}, максимум ${tekushaya.maxBally}\u00a0б.</p><p>Впишите ответы в поля и нажмите «Проверить». Разбор решений откроется после проверки.</p>`;
    }
  };

  const proverit = () => {
    if (!tekushaya) return;
    schitaem('konr56');
    const answers = {};
    root.querySelectorAll('.knrv-input').forEach((inp) => {
      answers[inp.dataset.zid] = inp.value;
    });
    const provereno = proveritRabotu(tekushaya, answers);

    provereno.detali.forEach((d) => {
      const card = root.querySelector(`.knrv-zadanie[data-zid="${d.id}"]`);
      const raz = el(`kv-raz-${d.id}`);
      if (card) {
        card.classList.remove('knrv-da', 'knrv-net');
        card.classList.add(d.verno ? 'knrv-da' : 'knrv-net');
      }
      if (raz) {
        const lines = esc(d.razbor).replace(/\n/g, '<br>');
        raz.innerHTML = `<p class="knrv-itog-stroka"><b>${d.verno ? 'Верно.' : (d.userOtvet ? 'Есть ошибка.' : 'Нет ответа.')}</b> Правильный ответ: <b>${esc(d.otvet)}</b> (${d.bally} из ${d.maxBally}\u00a0б.)</p><p class="knrv-shagi">${lines}</p>`;
        raz.hidden = false;
      }
    });

    const out = el('kv-otvet');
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
    schitaem('konr56');
    const out = el('kv-otvet');
    try {
      const [{ listyPdf }, { savePdf }, shrift] = await Promise.all([import('./engine/list-pdf.js'), import('./save-pdf.js'), loadFonts()]);
      await skachatRabotuPdf(tekushaya, sOtvety, { listyPdf, shrift, savePdf: (bytes, name) => savePdf(bytes, name, el(sOtvety ? 'kv-pdf-otv' : 'kv-pdf')) });
    } catch {
      if (out) out.insertAdjacentHTML('beforeend', '<p>Не удалось собрать PDF. Попробуйте скачать готовый лист в разделе ниже.</p>');
    }
  };

  ['kv-predmet', 'kv-chetvert', 'kv-variant', 'kv-bez-teksta'].forEach((id) => {
    el(id)?.addEventListener('change', () => {
      schitaem('konr56');
      renderRabota();
    });
  });

  el('kv-novyy')?.addEventListener('click', () => {
    schitaem('konr56');
    partiya += 1;
    renderRabota();
  });

  el('kv-proverit')?.addEventListener('click', proverit);
  el('kv-pdf')?.addEventListener('click', () => onDownloadPdf(false));
  el('kv-pdf-otv')?.addEventListener('click', () => onDownloadPdf(true));

  renderRabota();
  gotovo('konr56');
}
