// Скрипт страниц самостоятельных работ (2, 3 или 4 класс берётся из data-klass).
import { CHETVERTI, poluchitTemy, proveritVariant, sobratRabotu } from './engine/samkl.js';
import { skachatRabotuPdf } from './engine/samkl-list.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('samkl');
if (root) {
  const el = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const klass = Number(root.dataset.klass) || 3;
  let partiya = 1;
  let tekushaya = null;

  const fillTemySelect = () => {
    const sel = el('sm-tema');
    const pr = el('sm-predmet')?.value || 'math';
    if (!sel) return;
    const temy = poluchitTemy(klass, pr);
    const prev = sel.value;
    const groupsHtml = CHETVERTI.map((ch) => {
      const items = temy.filter((t) => t.q === ch.k);
      if (!items.length) return '';
      const opts = items.map((t) => `<option value="${esc(t.k)}"${t.k === prev ? ' selected' : ''}>${esc(t.n)}</option>`).join('');
      return `<optgroup label="${esc(ch.n)}">${opts}</optgroup>`;
    }).join('');
    sel.innerHTML = groupsHtml;
    if (!temy.some((t) => t.k === sel.value) && temy[0]) {
      sel.value = temy[0].k;
    }
  };

  const readParams = () => ({
    klass,
    predmet: el('sm-predmet')?.value || 'math',
    tema: el('sm-tema')?.value || '',
    varianti: Number(el('sm-varianti')?.value || 2),
    partiya,
  });

  const renderRabota = () => {
    const p = readParams();
    tekushaya = sobratRabotu(p);

    const chName = CHETVERTI.find((c) => c.k === tekushaya.chetvert)?.n ?? '';
    const vCount = tekushaya.varianti.length;
    const activeVar = tekushaya.varianti[0];

    const zadaniyaHtml = activeVar.zadaniya.map((z, i) => {
      const star = z.zvezdochka ? ' *' : '';
      const optsHtml = z.varianty && z.varianty.length
        ? `<div class="smkl-opts">${z.varianty.map((opt) => `<button type="button" class="btn smkl-opt" data-zid="${esc(z.id)}" data-val="${esc(opt)}">${esc(opt)}</button>`).join('')}</div>`
        : '';
      return `
        <div class="smkl-zadanie" data-zid="${esc(z.id)}">
          <div class="smkl-zad-shapka">
            <span class="smkl-nomer">Задание ${i + 1}${star}</span>
            <span class="smkl-tip">${esc(z.tip)}</span>
            <span class="smkl-ball">${z.bally} ${z.bally === 1 ? 'балл' : 'балла'}</span>
          </div>
          <p class="smkl-vopros">${esc(z.vopros)}</p>
          ${optsHtml}
          <div class="smkl-vvod">
            <label class="smkl-podpis" for="sm-inp-${esc(z.id)}">Ваш ответ:</label>
            <input id="sm-inp-${esc(z.id)}" class="smkl-input" type="text" maxlength="60" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" data-zid="${esc(z.id)}">
          </div>
          <details class="smkl-podskazka">
            <summary>Подсказка</summary>
            <p>${esc(z.podskazka)}</p>
          </details>
          <div class="smkl-razbor" id="sm-raz-${esc(z.id)}" hidden></div>
        </div>
      `;
    }).join('');

    const box = el('sm-rabota');
    if (box) {
      box.innerHTML = `<div class="smkl-shapka-raboty"><h3>${esc(tekushaya.temaNazv)}</h3><p class="smkl-meta">${esc(chName)} · на экране показан вариант 1 (для печати собрано вариантов: ${vCount}, номер партии ${tekushaya.partiya}) · максимум ${activeVar.maxBally}\u00a0б.</p></div>${zadaniyaHtml}`;
    }

    const out = el('sm-otvet');
    if (out) {
      out.innerHTML = `<p class="sk-itogo">Готово: ${tekushaya.klass}\u00a0класс, заданий ${activeVar.zadaniya.length}, максимум ${activeVar.maxBally}\u00a0б.</p><p>Впишите ответы (или выберите кнопкой) и нажмите «Проверить». Разбор откроется после проверки.</p>`;
    }
  };

  const proverit = () => {
    if (!tekushaya) return;
    schitaem('samkl');
    const activeVar = tekushaya.varianti[0];
    const answers = {};
    root.querySelectorAll('.smkl-input').forEach((inp) => {
      answers[inp.dataset.zid] = inp.value;
    });
    const res = proveritVariant(activeVar, answers);

    res.detali.forEach((d) => {
      const card = root.querySelector(`.smkl-zadanie[data-zid="${d.id}"]`);
      const raz = el(`sm-raz-${d.id}`);
      if (card) {
        card.classList.remove('smkl-da', 'smkl-net');
        card.classList.add(d.verno ? 'smkl-da' : 'smkl-net');
      }
      if (raz) {
        raz.innerHTML = `<p class="smkl-itog-stroka"><b>${d.verno ? 'Верно.' : d.userOtvet ? 'Есть ошибка.' : 'Нет ответа.'}</b> Правильный ответ: <b>${esc(d.otvet)}</b> (${d.bally} из ${d.maxBally}\u00a0б.)</p><p class="smkl-shagi">${esc(d.razbor)}</p>`;
        raz.hidden = false;
      }
    });

    const out = el('sm-otvet');
    if (out) {
      out.innerHTML = `<p class="sk-itogo">Баллы: ${res.nabrano} из ${res.maxBally} · верно ${res.vernoCnt} из ${res.vsego} · ориентир «${res.otmetka}»</p><p>${esc(res.poyasnenie)}</p>`;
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
    if (!r1.ok || !r2.ok) throw new Error('шрифт не загрузился');
    shriftyCache = [new Uint8Array(await r1.arrayBuffer()), new Uint8Array(await r2.arrayBuffer())];
    return shriftyCache;
  };

  // Сборщик PDF и шрифты грузятся только по нажатию кнопки.
  const onDownloadPdf = async (sOtvety, knopka) => {
    if (!tekushaya) return;
    schitaem('samkl');
    const out = el('sm-otvet');
    try {
      const [{ listyPdf }, { savePdf }, shrift] = await Promise.all([
        import('./engine/list-pdf.js'),
        import('./save-pdf.js'),
        loadFonts(),
      ]);
      await skachatRabotuPdf(tekushaya, sOtvety, { listyPdf, shrift, savePdf, near: knopka });
    } catch {
      if (out) out.insertAdjacentHTML('beforeend', '<p>Не удалось собрать PDF. Попробуйте скачать готовый лист в разделе ниже.</p>');
    }
  };

  el('sm-predmet')?.addEventListener('change', () => {
    schitaem('samkl');
    fillTemySelect();
    renderRabota();
  });

  ['sm-tema', 'sm-varianti'].forEach((id) => {
    el(id)?.addEventListener('change', () => {
      schitaem('samkl');
      renderRabota();
    });
  });

  el('sm-novyy')?.addEventListener('click', () => {
    schitaem('samkl');
    partiya += 1;
    renderRabota();
  });

  el('sm-rabota')?.addEventListener('click', (e) => {
    const btn = e.target.closest('.smkl-opt');
    if (!btn) return;
    const zid = btn.dataset.zid;
    const val = btn.dataset.val;
    const inp = el(`sm-inp-${zid}`);
    if (inp) {
      inp.value = val;
      schitaem('samkl');
    }
    btn.closest('.smkl-opts')?.querySelectorAll('.smkl-opt').forEach((b) => b.classList.remove('smkl-opt-sel'));
    btn.classList.add('smkl-opt-sel');
  });

  el('sm-proverit')?.addEventListener('click', proverit);
  el('sm-pdf')?.addEventListener('click', (e) => onDownloadPdf(false, e.currentTarget));
  el('sm-pdf-otv')?.addEventListener('click', (e) => onDownloadPdf(true, e.currentTarget));

  fillTemySelect();
  renderRabota();
  gotovo('samkl');
}
