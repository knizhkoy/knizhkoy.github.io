// Скрипт страниц контрольных работ (7 или 8 класс – по атрибуту data-klass).
import { FORMAT, proveritRabotu, sobratRabotu, temyDlya } from './engine/konr78.js';
import { skachatRabotuPdf } from './engine/konr78-list.js';
import { html } from './engine/konr78-tekst.js';
import { chertezhSvg } from './engine/konr78-chert.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('konr78');
if (root) {
  const el = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const klass = Number(root.dataset.klass) === 8 ? 8 : 7;
  let partiya = 1;
  let tekushaya = null;

  const populateTemy = () => {
    const list = temyDlya(klass, el('ks-predmet').value);
    const sel = el('ks-tema');
    const prev = sel.value;
    sel.innerHTML = list.map((t) => `<option value="${esc(t.id)}">${esc(t.n)}</option>`).join('');
    if (list.some((t) => t.id === prev)) sel.value = prev;
  };

  const renderRabota = () => {
    tekushaya = sobratRabotu({ klass, predmet: el('ks-predmet').value, tema: el('ks-tema').value, variant: Number(el('ks-variant').value), partiya });
    const bukvy = ['А', 'Б', 'В', 'Г'];
    const zadHtml = tekushaya.zadaniya.map((z, i) => `<div class="knst-zadanie" data-zid="${z.id}">
        <div class="knst-zad-shapka"><span class="knst-nomer">Задание ${i + 1}</span><span class="knst-tip">${z.tip}</span><span class="knst-ball">${z.bally} ${z.bally === 1 ? 'балл' : 'балла'}</span></div>
        <p class="knst-vopros">${html(z.vopros)}</p>
        ${z.chert ? `<div class="knst-risunok">${chertezhSvg(z.chert)}</div>` : ''}
        ${z.varianty ? `<div class="knst-varianty">${z.varianty.map((v, k) => `<button type="button" class="btn knst-var-btn" data-zid="${z.id}" data-val="${esc(v)}">${bukvy[k]}) ${html(v)}</button>`).join('')}</div>` : ''}
        <div class="knst-vvod">
          <label for="ks-inp-${z.id}">Ваш ответ:</label>
          <input id="ks-inp-${z.id}" class="knst-input" type="text" maxlength="90" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" data-zid="${z.id}">
          <span class="knst-format">${esc(FORMAT[z.tipO])}</span>
        </div>
        <details class="knst-podskazka"><summary>Подсказка</summary><p>${html(z.podskazka)}</p></details>
        <div class="knst-razbor" id="ks-raz-${z.id}" hidden></div>
      </div>`).join('');
    el('ks-rabota').innerHTML = `<div class="knst-shapka-raboty"><h3>${esc(tekushaya.nazv)}</h3><p class="knst-meta">Вариант ${tekushaya.variant}, партия ${tekushaya.partiya} · максимум ${tekushaya.maxBally}\u00a0б.</p></div>${zadHtml}`;
    el('ks-otvet').innerHTML = `<p class="sk-itogo">Готово к проверке: ${klass}\u00a0класс, заданий ${tekushaya.zadaniya.length}, максимум ${tekushaya.maxBally}\u00a0б.</p><p>Впишите ответы и нажмите «Проверить». Разбор решений откроется после проверки.</p>`;
  };

  const proverit = () => {
    schitaem('konr78');
    const answers = {};
    root.querySelectorAll('.knst-input').forEach((inp) => { answers[inp.dataset.zid] = inp.value; });
    const res = proveritRabotu(tekushaya, answers);
    res.detali.forEach((d) => {
      const card = root.querySelector(`.knst-zadanie[data-zid="${d.id}"]`);
      card.classList.remove('knst-da', 'knst-net');
      card.classList.add(d.verno ? 'knst-da' : 'knst-net');
      const raz = el(`ks-raz-${d.id}`);
      raz.innerHTML = `<p class="knst-itog-stroka"><b>${d.verno ? 'Верно.' : d.userOtvet ? 'Есть ошибка.' : 'Нет ответа.'}</b> Правильный ответ: <b>${html(d.otvet)}</b> (${d.bally} из ${d.maxBally}\u00a0б.)</p><p class="knst-shagi">${html(d.razbor)}</p>`;
      raz.hidden = false;
    });
    const out = el('ks-otvet');
    out.innerHTML = `<p class="sk-itogo">Баллы: ${res.nabrano} из ${res.maxBally} · примерная отметка «${res.otmetka}»</p><p>${esc(res.poyasnenie)} Итоговую отметку ставит школа по своим правилам.</p>`;
    out.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  let shrifty = null;
  const loadFonts = async () => {
    shrifty ??= await Promise.all(['Regular', 'Bold'].map(async (f) => {
      const r = await fetch(`../../fonts/PTSans-${f}.ttf`);
      if (!r.ok) throw new Error('шрифт');
      return new Uint8Array(await r.arrayBuffer());
    }));
    return shrifty;
  };

  const skachat = async (sOtvety) => {
    schitaem('konr78');
    try {
      const [{ listyPdf }, { savePdf }, shrift] = await Promise.all([import('./engine/list-pdf.js'), import('./save-pdf.js'), loadFonts()]);
      await skachatRabotuPdf(tekushaya, sOtvety, { listyPdf, shrift, savePdf: (bytes, name) => savePdf(bytes, name, el(sOtvety ? 'ks-pdf-otv' : 'ks-pdf')) });
    } catch {
      el('ks-otvet').insertAdjacentHTML('beforeend', '<p>Не удалось собрать PDF. Скачайте готовый лист в разделе ниже.</p>');
    }
  };

  root.addEventListener('click', (e) => {
    const vb = e.target.closest('.knst-var-btn');
    if (!vb) return;
    const zid = vb.dataset.zid;
    el(`ks-inp-${zid}`).value = vb.dataset.val;
    root.querySelectorAll(`.knst-var-btn[data-zid="${zid}"]`).forEach((b) => b.classList.remove('knst-vybran'));
    vb.classList.add('knst-vybran');
  });
  el('ks-predmet').addEventListener('change', () => { schitaem('konr78'); populateTemy(); renderRabota(); });
  for (const id of ['ks-tema', 'ks-variant']) el(id).addEventListener('change', () => { schitaem('konr78'); renderRabota(); });
  el('ks-sobrat').addEventListener('click', () => { schitaem('konr78'); partiya += 1; renderRabota(); });
  el('ks-proverit').addEventListener('click', proverit);
  el('ks-pdf').addEventListener('click', () => skachat(false));
  el('ks-pdf-otv').addEventListener('click', () => skachat(true));

  populateTemy();
  renderRabota();
  gotovo('konr78');
}
