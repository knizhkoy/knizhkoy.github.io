// Интерактивная страница тестов по географии для 8 или 9 класса.
import { imyaTemy, itogi, naborVoprosov, proveritOtvet, temy } from './engine/geok89.js';
import { listyTesta } from './engine/geok89-list.js';
import { shemaSvg } from './engine/geok89-shemy.js';
import { shrift } from './engine/holst.js';
import { listyPdf } from './engine/list-pdf.js';
import { gotovo, schitaem } from './engine/zadachka.js';
import { savePdf } from './save-pdf.js';

const root = document.getElementById('geok89');
if (root) {
  const g = Number(root.dataset.klass);
  const el = (k) => document.getElementById(`gy-${k}`);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  let nabor = [];
  let otvety = [];
  let tek = 0;
  let otvecheno = [];

  const tipTekst = (typ) => ({
    one: 'Один верный ответ',
    multi: 'Несколько верных ответов',
    order: 'Установите порядок',
    tf: 'Верно или неверно',
  }[typ] ?? '');

  function zapolnitTemy() {
    const sel = el('tema');
    if (!sel || sel.options.length > 1) return;
    for (const [k, n] of temy(g)) {
      const o = document.createElement('option');
      o.value = k;
      o.textContent = n;
      sel.appendChild(o);
    }
  }

  async function skachatPdf() {
    const btn = el('pdf');
    const msg = el('msg');
    btn.disabled = true;
    msg.textContent = 'Собираем файл…';
    try {
      const tema = el('tema').value;
      const zag = tema === 'all' ? `Тест по географии, ${g} класс` : `${imyaTemy(g, tema)}, ${g} класс`;
      const bytes = await listyPdf(listyTesta(nabor, zag), await Promise.all([shrift('Regular'), shrift('Bold')]), zag);
      savePdf(bytes, `geografiya-${g}-klass.pdf`, btn);
      msg.textContent = 'Файл готов: в нём вопросы этого теста и листы с ответами.';
    } catch {
      msg.textContent = 'Не удалось собрать файл. Проверьте интернет и попробуйте ещё раз.';
    } finally {
      btn.disabled = false;
    }
  }

  function pokazatVopros() {
    const pole = el('pole');
    const itog = el('itog');
    if (!pole) return;
    if (!nabor.length) {
      pole.innerHTML = '<p>В выбранной теме нет вопросов.</p>';
      if (itog) itog.innerHTML = '';
      return;
    }
    const q = nabor[tek];
    const done = otvecheno[tek];
    const status = done ? proveritOtvet(q, otvety[tek]) : null;
    const isOne = q.typ === 'one';
    const isTf = q.typ === 'tf';
    const isMulti = q.typ === 'multi';
    const isOrder = q.typ === 'order';

    let vnutri = '';
    if (isOne || isTf) {
      const val = otvety[tek];
      vnutri = q.o.map((txt, i) => {
        const checked = isTf ? (typeof val === 'boolean' && ((i === 0 && val === true) || (i === 1 && val === false))) : (val === i);
        const dis = done ? ' disabled' : '';
        const bukva = isOne ? `${'АБВГ'[i]}) ` : '';
        return `<label class="geoy-var"><input type="radio" name="gy-v-${tek}" value="${i}"${checked ? ' checked' : ''}${dis}><span>${bukva}${esc(txt)}</span></label>`;
      }).join('');
    } else if (isMulti) {
      const arr = Array.isArray(otvety[tek]) ? otvety[tek] : [];
      vnutri = q.o.map((txt, i) => {
        const checked = arr.includes(i) ? ' checked' : '';
        const dis = done ? ' disabled' : '';
        return `<label class="geoy-var"><input type="checkbox" name="gy-m-${tek}" value="${i}"${checked}${dis}><span>${'АБВГ'[i]}) ${esc(txt)}</span></label>`;
      }).join('');
    } else if (isOrder) {
      const orderArr = Array.isArray(otvety[tek]) ? otvety[tek] : [];
      const dostupnye = q.pokaz ?? q.items.map((_, i) => i);
      vnutri = `<p class="geoy-podsk">Нажимайте на пункты в правильном порядке. Ещё одно нажатие снимает номер.</p>`
        + `<div class="geoy-order-list">${dostupnye.map((itemIdx) => {
          const pos = orderArr.indexOf(itemIdx);
          const metka = pos >= 0 ? `<b class="geoy-num">${pos + 1}</b>` : '';
          const dis = done ? ' disabled' : '';
          return `<button type="button" class="btn geoy-ord-btn${pos >= 0 ? ' geoy-ord-on' : ''}" data-ord="${itemIdx}"${dis}>${metka}${esc(q.items[itemIdx])}</button>`;
        }).join('')}</div>`
        + (!done && orderArr.length ? `<p><button type="button" class="btn geoy-reset-btn" id="gy-ord-reset">Сбросить порядок</button></p>` : '');
    }

    const svgHtml = q.shema ? `<div class="geoy-shema">${shemaSvg(q.shema)}</div>` : '';
    const razborHtml = done
      ? `<div class="geoy-razbor ${status.ok ? 'geoy-da' : 'geoy-net'}" role="status">
          <p><b>${status.ok ? 'Верно!' : 'Неверно.'}</b> ${status.ok ? '' : `Правильный ответ: <b>${esc(status.vernyyTekst)}</b>. `}${esc(q.e)}</p>
        </div>`
      : '';

    const podskHtml = q.h
      ? `<details class="geoy-hint"><summary>Подсказка</summary><p>${esc(q.h)}</p></details>`
      : '';

    const knopkaProverit = !done
      ? `<button type="button" class="btn primary" id="gy-check">Ответить</button>`
      : (tek < nabor.length - 1
        ? `<button type="button" class="btn primary" id="gy-next">Дальше</button>`
        : `<button type="button" class="btn primary" id="gy-finish">Показать итог</button>`);

    pole.innerHTML = `<div class="geoy-karta">
      <p class="geoy-meta">Вопрос ${tek + 1} из ${nabor.length} · ${esc(imyaTemy(g, q.t))} · ${tipTekst(q.typ)}</p>
      <p class="geoy-vopr">${esc(q.q)}</p>
      ${svgHtml}
      <div class="geoy-varianty">${vnutri}</div>
      ${podskHtml}
      <div class="geoy-knopki">${knopkaProverit} <button type="button" class="btn" id="gy-restart">Начать заново</button></div>
      ${razborHtml}
    </div>`;

    const msgEl = el('msg');
    if (msgEl) msgEl.textContent = '';

    if (isOrder && !done) {
      pole.querySelectorAll('.geoy-ord-btn').forEach((btn) => {
        btn.onclick = () => {
          schitaem('geok89');
          const idx = Number(btn.dataset.ord);
          const cur = Array.isArray(otvety[tek]) ? otvety[tek].slice() : [];
          const p = cur.indexOf(idx);
          if (p >= 0) cur.splice(p, 1);
          else cur.push(idx);
          otvety[tek] = cur;
          pokazatVopros();
        };
      });
      const rBtn = el('ord-reset');
      if (rBtn) rBtn.onclick = () => { otvety[tek] = []; pokazatVopros(); };
    }

    const chkBtn = el('check');
    if (chkBtn) {
      chkBtn.onclick = () => {
        schitaem('geok89');
        if (isOne) {
          const c = pole.querySelector(`input[name="gy-v-${tek}"]:checked`);
          if (!c) { if (msgEl) msgEl.textContent = 'Выберите один вариант ответа.'; return; }
          otvety[tek] = Number(c.value);
        } else if (isTf) {
          const c = pole.querySelector(`input[name="gy-v-${tek}"]:checked`);
          if (!c) { if (msgEl) msgEl.textContent = 'Выберите «Верно» или «Неверно».'; return; }
          otvety[tek] = Number(c.value) === 0;
        } else if (isMulti) {
          const vals = [...pole.querySelectorAll(`input[name="gy-m-${tek}"]:checked`)].map((x) => Number(x.value));
          if (!vals.length) { if (msgEl) msgEl.textContent = 'Отметьте хотя бы один вариант.'; return; }
          otvety[tek] = vals;
        } else if (isOrder) {
          const cur = Array.isArray(otvety[tek]) ? otvety[tek] : [];
          if (cur.length !== q.items.length) { if (msgEl) msgEl.textContent = 'Расставьте все пункты по порядку.'; return; }
        }
        otvecheno[tek] = true;
        pokazatVopros();
        if (otvecheno.every(Boolean)) pokazatItog();
      };
    }

    const nxtBtn = el('next');
    if (nxtBtn) nxtBtn.onclick = () => { tek++; pokazatVopros(); };
    const finBtn = el('finish');
    if (finBtn) finBtn.onclick = () => { pokazatItog(); el('itog')?.scrollIntoView({ block: 'center' }); };
    const resBtn = el('restart');
    if (resBtn) resBtn.onclick = () => zapusk();
  }

  function pokazatItog() {
    const itog = el('itog');
    if (!itog) return;
    const r = itogi(g, nabor, otvety);
    const povtHtml = r.povtorit.length
      ? `<p>Темы, которые стоит повторить:</p><ul>${r.povtorit.map((x) => `<li>${esc(x.imya)}: ${x.verno} из ${x.vsego}</li>`).join('')}</ul>`
      : '<p>Все ответы верные! Можно выбрать другую тему или увеличить число вопросов.</p>';
    itog.innerHTML = `<div class="geoy-itog-blok">
      <p class="sk-itogo">Верно ${r.verno} из ${r.vsego}</p>
      ${povtHtml}
    </div>`;
  }

  function zapusk() {
    const tema = el('tema')?.value ?? 'all';
    const dlina = Number(el('dlina')?.value ?? 10);
    const seed = !zapusk.gotovo ? g * 100 + 13 : null;
    zapusk.gotovo = true;
    nabor = naborVoprosov(g, tema, dlina, seed);
    otvety = nabor.map((q) => (q.typ === 'multi' || q.typ === 'order' ? [] : null));
    otvecheno = nabor.map(() => false);
    tek = 0;
    const itog = el('itog');
    if (itog) itog.innerHTML = '';
    pokazatVopros();
  }

  zapolnitTemy();
  el('tema')?.addEventListener('change', () => { schitaem('geok89'); zapusk(); });
  el('dlina')?.addEventListener('change', () => { schitaem('geok89'); zapusk(); });
  el('start')?.addEventListener('click', () => { schitaem('geok89'); zapusk(); });
  el('pdf')?.addEventListener('click', () => { schitaem('geok89'); skachatPdf(); });
  zapusk();
  gotovo('geok89');
}
