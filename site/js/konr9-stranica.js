// Скрипт страницы «Контрольные работы, 9 класс».
import { FORMAT, ballWord, proveritRabotu, sobratRabotu, temyPoPredmetu } from './engine/konr9.js';
import { skachatRabotuPdf } from './engine/konr78-list.js';
import { html } from './engine/konr78-tekst.js';
import { chertezhSvg } from './engine/konr78-chert.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('konr9');
if (root) {
  const el = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let partiya = 1;
  let tekushaya = null;

  const populateTemy = () => {
    const sel = el('kd-tema');
    const prev = sel.value;
    const list = temyPoPredmetu(el('kd-predmet').value);
    sel.innerHTML = list.map((t) => `<option value="${esc(t.k)}">${esc(t.n)}</option>`).join('');
    if (list.some((t) => t.k === prev)) sel.value = prev;
  };

  const renderRabota = () => {
    tekushaya = sobratRabotu({ predmet: el('kd-predmet').value, tema: el('kd-tema').value, variant: Number(el('kd-variant').value), partiya });
    const zadHtml = tekushaya.zadaniya.map((z, i) => `<div class="kndv-zadanie" data-zid="${z.id}">
        <div class="kndv-zad-shapka"><span class="kndv-nomer">Задание ${i + 1}</span><span class="kndv-tip">${esc(z.tip)}</span><span class="kndv-ball">${z.bally}\u00a0${ballWord(z.bally)}</span></div>
        <p class="kndv-vopros">${html(z.vopros)}</p>
        ${z.chert ? `<div class="kndv-risunok">${chertezhSvg(z.chert)}</div>` : ''}
        <div class="kndv-vvod">
          <label for="kd-inp-${z.id}">Ваш ответ:</label>
          <input id="kd-inp-${z.id}" class="kndv-input" type="text" maxlength="60" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" data-zid="${z.id}">
          <span class="kndv-format">${esc(FORMAT[z.tipO])}</span>
        </div>
        <details class="kndv-podskazka"><summary>Подсказка</summary><p>${html(z.podskazka)}</p></details>
        <div class="kndv-razbor" id="kd-raz-${z.id}" hidden></div>
      </div>`).join('');
    el('kd-rabota').innerHTML = `<div class="kndv-shapka-raboty"><h3>${esc(tekushaya.predmetNazv)}: ${esc(tekushaya.temaNazv)}</h3><p class="kndv-meta">Вариант ${tekushaya.variant}, набор ${tekushaya.partiya} · максимум ${tekushaya.maxBally}\u00a0${ballWord(tekushaya.maxBally)}</p></div>${zadHtml}`;
    el('kd-otvet').innerHTML = `<p class="sk-itogo">Готово к проверке: 9\u00a0класс, заданий ${tekushaya.zadaniya.length}, максимум ${tekushaya.maxBally}\u00a0${ballWord(tekushaya.maxBally)}.</p><p>Впишите ответы и нажмите «Проверить». Разбор решений откроется после проверки.</p>`;
  };

  const proverit = () => {
    schitaem('konr9');
    const answers = {};
    root.querySelectorAll('.kndv-input').forEach((inp) => { answers[inp.dataset.zid] = inp.value; });
    const res = proveritRabotu(tekushaya, answers);
    res.detali.forEach((d) => {
      const card = root.querySelector(`.kndv-zadanie[data-zid="${d.id}"]`);
      card.classList.remove('kndv-da', 'kndv-net');
      card.classList.add(d.verno ? 'kndv-da' : 'kndv-net');
      const raz = el(`kd-raz-${d.id}`);
      raz.innerHTML = `<p class="kndv-itog-stroka"><b>${d.verno ? 'Верно.' : d.userOtvet ? 'Есть ошибка.' : 'Нет ответа.'}</b> Правильный ответ: <b>${html(d.otvet)}</b> (${d.bally} из ${d.maxBally}\u00a0б.)</p><p class="kndv-shagi">${html(d.razbor)}</p>`;
      raz.hidden = false;
    });
    const out = el('kd-otvet');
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
    schitaem('konr9');
    try {
      const [{ listyPdf }, { savePdf }, shrift] = await Promise.all([import('./engine/list-pdf.js'), import('./save-pdf.js'), loadFonts()]);
      await skachatRabotuPdf(tekushaya, sOtvety, { listyPdf, shrift, savePdf: (bytes, name) => savePdf(bytes, name, el(sOtvety ? 'kd-pdf-otv' : 'kd-pdf')) });
    } catch {
      el('kd-otvet').insertAdjacentHTML('beforeend', '<p>Не удалось собрать PDF. Скачайте готовый лист в разделе ниже.</p>');
    }
  };

  el('kd-predmet').addEventListener('change', () => { schitaem('konr9'); populateTemy(); renderRabota(); });
  for (const id of ['kd-tema', 'kd-variant']) el(id).addEventListener('change', () => { schitaem('konr9'); renderRabota(); });
  el('kd-sobrat').addEventListener('click', () => { schitaem('konr9'); partiya += 1; renderRabota(); });
  el('kd-proverit').addEventListener('click', proverit);
  el('kd-pdf').addEventListener('click', () => skachat(false));
  el('kd-pdf-otv').addEventListener('click', () => skachat(true));

  populateTemy();
  renderRabota();
  gotovo('konr9');
}
