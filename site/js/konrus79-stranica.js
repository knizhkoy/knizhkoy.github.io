// Скрипт страниц контрольных работ по русскому языку (7, 8 или 9 класс определяется атрибутом data-klass).
import { plural, proveritRabotu, sobratRabotu } from './engine/konrus79.js';
import { skachatRabotuPdf } from './engine/konrus79-list.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('konrus79');
if (root) {
  const el = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const klassRaw = Number(root.dataset.klass);
  const klass = klassRaw === 8 ? 8 : klassRaw === 9 ? 9 : 7;
  let tekushaya = null;

  const readParams = () => ({
    klass,
    tema: el('kq-tema')?.value || 'q1',
    variant: Number(el('kq-variant')?.value || 1),
  });

  const updateDiktOpt = () => {
    const wrap = el('kq-dikt-opt');
    if (!wrap || !tekushaya) return;
    wrap.hidden = tekushaya.tip !== 'dikt';
  };

  const renderDiktantBlock = (d) => {
    if (!d) return '';
    return `<div class="knrs-diktant">
      <h3>Диктант «${esc(d.nazv)}» (${d.slov}\u00a0${plural(d.slov, 'слово', 'слова', 'слов')})</h3>
      <div class="knrs-dikt-knopki">
        <button type="button" class="btn" id="kq-dikt-toggle">Показать текст взрослому</button>
      </div>
      <p id="kq-dikt-tekst" class="knrs-dikt-tekst" hidden>${esc(d.tekst)}</p>
    </div>`;
  };

  const bindDiktantControls = (d) => {
    if (!d) return;
    const toggleBtn = el('kq-dikt-toggle');
    const textEl = el('kq-dikt-tekst');
    toggleBtn?.addEventListener('click', () => {
      if (!textEl) return;
      const isHidden = textEl.hidden;
      textEl.hidden = !isHidden;
      toggleBtn.textContent = isHidden ? 'Скрыть текст' : 'Показать текст взрослому';
    });
  };

  const renderRabota = () => {
    const p = readParams();
    tekushaya = sobratRabotu(p);
    updateDiktOpt();

    const vidLabel = tekushaya.tip === 'dikt' ? 'Диктант и 6 заданий' : 'Тест: 12 заданий';
    const diktantHtml = renderDiktantBlock(tekushaya.diktant);

    const zadaniyaHtml = tekushaya.zadaniya.map((q, i) => `
      <div class="knrs-zadanie" data-zid="${esc(q.id)}">
        <div class="knrs-zad-shapka">
          <span class="knrs-nomer">Задание ${i + 1}</span>
          <span class="knrs-tip">${esc(q.tip)}</span>
          <span class="knrs-ball">${q.bally}\u00a0${plural(q.bally, 'балл', 'балла', 'баллов')}</span>
        </div>
        <p class="knrs-vopros">${esc(q.vopros)}</p>
        <div class="knrs-vvod">
          <label for="kq-inp-${esc(q.id)}">Ответ:</label>
          <input id="kq-inp-${esc(q.id)}" class="knrs-input" type="text" maxlength="80" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" data-zid="${esc(q.id)}">
        </div>
        <details class="knrs-podskazka">
          <summary>Подсказка</summary>
          <p>${esc(q.podskazka)}</p>
        </details>
        <div class="knrs-razbor" id="kq-raz-${esc(q.id)}" hidden></div>
      </div>
    `).join('');

    const box = el('kq-rabota');
    if (box) {
      box.innerHTML = `<div class="knrs-shapka-raboty"><h3>${esc(tekushaya.nazv)}</h3><p class="knrs-meta">${esc(vidLabel)} · Вариант ${tekushaya.variant} · максимум ${tekushaya.maxBally}\u00a0б.</p></div>${diktantHtml}${zadaniyaHtml}<div class="knrs-knopki"><button type="button" class="btn primary" id="kq-proverit-2">Проверить</button></div>`;
      el('kq-proverit-2')?.addEventListener('click', proverit);
    }
    bindDiktantControls(tekushaya.diktant);

    const out = el('kq-otvet');
    if (out) {
      out.innerHTML = `<p class="sk-itogo">Готово: ${tekushaya.klass}\u00a0класс, ${esc(vidLabel.toLowerCase())}, максимум ${tekushaya.maxBally}\u00a0б.</p><p>Впишите ответы в поля ниже и нажмите «Проверить». После проверки под каждым заданием откроется разбор.</p>`;
    }
  };

  const renderRazbory = (provereno) => {
    provereno.detali.forEach((d) => {
      const card = root.querySelector(`.knrs-zadanie[data-zid="${d.id}"]`);
      const raz = el(`kq-raz-${d.id}`);
      if (card) {
        card.classList.remove('knrs-da', 'knrs-net');
        card.classList.add(d.verno ? 'knrs-da' : 'knrs-net');
      }
      if (raz) {
        const status = d.verno ? 'Верно.' : (d.userOtvet ? 'Есть ошибка.' : 'Нет ответа.');
        raz.innerHTML = `<p class="knrs-itog-stroka"><b>${status}</b> Правильный ответ: <b>${esc(d.otvet)}</b> (${d.bally}\u00a0из\u00a0${d.maxBally}\u00a0б.)</p><p class="knrs-shagi">${esc(d.razbor)}</p>`;
        raz.hidden = false;
      }
    });
  };

  const proverit = () => {
    if (!tekushaya) return;
    schitaem('konrus79');
    const answers = {};
    root.querySelectorAll('.knrs-input').forEach((inp) => {
      answers[inp.dataset.zid] = inp.value;
    });
    const provereno = proveritRabotu(tekushaya, answers);
    renderRazbory(provereno);

    const out = el('kq-otvet');
    if (out) {
      out.innerHTML = `<p class="sk-itogo">Баллы: ${provereno.nabrano} из ${provereno.maxBally} · ориентир «${provereno.otmetka}»</p><p>${esc(provereno.poyasnenie)} Нормы оценивания устанавливает школа.</p>`;
      out.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const pokazatOtvety = () => {
    if (!tekushaya) return;
    schitaem('konrus79');
    tekushaya.zadaniya.forEach((q) => {
      const raz = el(`kq-raz-${q.id}`);
      if (raz) {
        raz.innerHTML = `<p class="knrs-itog-stroka">Правильный ответ: <b>${esc(q.otvet)}</b> (${q.bally}\u00a0б.)</p><p class="knrs-shagi">${esc(q.razbor)}</p>`;
        raz.hidden = false;
      }
    });
    const out = el('kq-otvet');
    if (out) {
      out.innerHTML = `<p class="sk-itogo">Показаны ответы и разбор для всех заданий (${tekushaya.zadaniya.length}).</p><p>Сверьте свои решения с разбором в карточках ниже.</p>`;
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
    schitaem('konrus79');
    const out = el('kq-otvet');
    try {
      const [{ listyPdf }, { savePdf }, shrift] = await Promise.all([
        import('./engine/list-pdf.js'),
        import('./save-pdf.js'),
        loadFonts(),
      ]);
      // Галочка убирает лист для диктанта только из работы: в ответах текст нужен всегда.
      const bezTeksta = !sOtvety && Boolean(el('kq-bez-teksta')?.checked);
      await skachatRabotuPdf(sobratRabotu({ ...readParams(), bezTeksta }), sOtvety, {
        listyPdf,
        shrift,
        savePdf: (bytes, name) => savePdf(bytes, name, el(sOtvety ? 'kq-pdf-otv' : 'kq-pdf')),
      });
    } catch {
      if (out) out.insertAdjacentHTML('beforeend', '<p>Не удалось собрать PDF. Попробуйте скачать готовый лист в разделе ниже.</p>');
    }
  };

  ['kq-tema', 'kq-variant'].forEach((id) => {
    el(id)?.addEventListener('change', () => {
      schitaem('konrus79');
      renderRabota();
    });
  });

  el('kq-proverit')?.addEventListener('click', proverit);
  el('kq-otvety')?.addEventListener('click', pokazatOtvety);
  el('kq-pdf')?.addEventListener('click', () => onDownloadPdf(false));
  el('kq-pdf-otv')?.addEventListener('click', () => onDownloadPdf(true));

  renderRabota();
  gotovo('konrus79');
}
