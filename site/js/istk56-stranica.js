// Интерактивная страница тестов по истории для 5 или 6 класса.
import { RISUNKI, imyaTemy, itogi, naborVoprosov, poyasnenie, proveritOtvet, temy } from './engine/istk56.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('istk56');
if (root) {
  const g = Number(root.dataset.klass);
  const el = (k) => document.getElementById(`iz-${k}`);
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

  function pokazatVopros() {
    const pole = el('pole');
    const itog = el('itog');
    if (!nabor.length) {
      pole.innerHTML = '<p>В выбранной теме нет вопросов.</p>';
      itog.innerHTML = '';
      return;
    }
    const q = nabor[tek];
    const done = otvecheno[tek];
    const status = done ? proveritOtvet(q, otvety[tek]) : null;
    const isOne = q.typ === 'one';
    const isTf = q.typ === 'tf';
    const isMulti = q.typ === 'multi';
    const isOrder = q.typ === 'order';

    const risHtml = q.ris && RISUNKI[q.ris]
      ? `<figure class="istk-ris">${RISUNKI[q.ris].svg}<figcaption>${esc(RISUNKI[q.ris].alt)}</figcaption></figure>`
      : '';

    let vnutri = '';
    if (isOne || isTf) {
      const val = otvety[tek];
      vnutri = q.o.map((txt, i) => {
        const checked = isTf ? (typeof val === 'boolean' && ((i === 0 && val === true) || (i === 1 && val === false))) : (val === i);
        const dis = done ? ' disabled' : '';
        const bukva = isOne ? `${'АБВГ'[i]}) ` : '';
        return `<label class="istk-var"><input type="radio" name="iz-v-${tek}" value="${i}"${checked ? ' checked' : ''}${dis}><span>${bukva}${esc(txt)}</span></label>`;
      }).join('');
    } else if (isMulti) {
      const arr = Array.isArray(otvety[tek]) ? otvety[tek] : [];
      vnutri = q.o.map((txt, i) => {
        const checked = arr.includes(i) ? ' checked' : '';
        const dis = done ? ' disabled' : '';
        return `<label class="istk-var"><input type="checkbox" name="iz-m-${tek}" value="${i}"${checked}${dis}><span>${'АБВГ'[i]}) ${esc(txt)}</span></label>`;
      }).join('');
    } else if (isOrder) {
      const orderArr = Array.isArray(otvety[tek]) ? otvety[tek] : [];
      const dostupnye = q.pokaz ?? q.items.map((_, i) => i);
      vnutri = `<p class="istk-podsk">Нажимайте на варианты в нужном порядке (первый, второй, третий).</p>`
        + `<div class="istk-order-list">${dostupnye.map((itemIdx) => {
          const pos = orderArr.indexOf(itemIdx);
          const metka = pos >= 0 ? `<b class="istk-num">${pos + 1}</b>` : '';
          const dis = done ? ' disabled' : '';
          return `<button type="button" class="btn istk-ord-btn${pos >= 0 ? ' istk-ord-on' : ''}" data-ord="${itemIdx}"${dis}>${metka}<span>${esc(q.items[itemIdx])}</span></button>`;
        }).join('')}</div>`
        + (!done && orderArr.length ? `<p><button type="button" class="btn istk-reset-btn" id="iz-ord-reset">Сбросить порядок</button></p>` : '');
    }

    const razborHtml = done
      ? `<div class="istk-razbor ${status.ok ? 'istk-da' : 'istk-net'}" role="status">
          <p><b>${status.ok ? 'Верно!' : 'Неверно.'}</b> ${status.ok ? '' : `Правильный ответ: <b>${esc(status.vernyyTekst)}</b>. `}${esc(poyasnenie(q))}</p>
        </div>`
      : '';

    const podskHtml = q.h
      ? `<details class="istk-hint"><summary>Подсказка</summary><p>${esc(q.h)}</p></details>`
      : '';

    const knopkaProverit = !done
      ? `<button type="button" class="btn primary" id="iz-check">Ответить</button>`
      : (tek < nabor.length - 1
        ? `<button type="button" class="btn primary" id="iz-next">Дальше</button>`
        : `<button type="button" class="btn primary" id="iz-finish">Показать итог</button>`);

    pole.innerHTML = `<div class="istk-karta">
      <p class="istk-meta">Вопрос ${tek + 1} из ${nabor.length} · ${esc(imyaTemy(g, q.t))} · ${tipTekst(q.typ)}</p>
      <p class="istk-vopr">${esc(q.q)}</p>
      ${risHtml}
      <div class="istk-varianty">${vnutri}</div>
      ${podskHtml}
      <div class="istk-knopki">${knopkaProverit} <button type="button" class="btn" id="iz-restart">Начать заново</button></div>
      ${razborHtml}
    </div>`;

    const msgEl = el('msg');
    if (msgEl) msgEl.textContent = '';

    if (isOrder && !done) {
      pole.querySelectorAll('.istk-ord-btn').forEach((btn) => {
        btn.onclick = () => {
          schitaem('istk56');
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
        schitaem('istk56');
        if (isOne) {
          const c = pole.querySelector(`input[name="iz-v-${tek}"]:checked`);
          if (!c) { if (msgEl) msgEl.textContent = 'Выберите один вариант ответа.'; return; }
          otvety[tek] = Number(c.value);
        } else if (isTf) {
          const c = pole.querySelector(`input[name="iz-v-${tek}"]:checked`);
          if (!c) { if (msgEl) msgEl.textContent = 'Выберите «Верно» или «Неверно».'; return; }
          otvety[tek] = Number(c.value) === 0;
        } else if (isMulti) {
          const vals = [...pole.querySelectorAll(`input[name="iz-m-${tek}"]:checked`)].map((x) => Number(x.value));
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
    itog.innerHTML = `<div class="istk-itog-blok">
      <p class="sk-itogo">Верно ${r.verno} из ${r.vsego}</p>
      ${povtHtml}
    </div>`;
  }

  function zapusk() {
    const tema = el('tema')?.value ?? 'all';
    const dlina = Number(el('dlina')?.value ?? 10);
    const seed = !zapusk.gotovo ? g * 100 + 7 : null;
    zapusk.gotovo = true;
    nabor = naborVoprosov(g, tema, dlina, seed);
    otvety = nabor.map((q) => (q.typ === 'multi' || q.typ === 'order' ? [] : null));
    otvecheno = nabor.map(() => false);
    tek = 0;
    const itog = el('itog');
    if (itog) itog.innerHTML = '';
    pokazatVopros();
  }

  /** Тот же тест, что на экране, листами А4: все вопросы, потом ответы. */
  async function skachatPdf(btn) {
    const msgEl = el('msg');
    if (!nabor.length) return;
    btn.disabled = true;
    msgEl.textContent = 'Собираем PDF…';
    try {
      const [{ listyTesta }, { listyPdf }, { shrift }, { savePdf }] = await Promise.all([import('./engine/istk56-list.js'), import('./engine/list-pdf.js'), import('./engine/holst.js'), import('./save-pdf.js')]);
      const shrifty = (await Promise.all([shrift('Regular'), shrift('Bold')])).map((x) => new Uint8Array(x));
      const tema = el('tema').value;
      const nazv = tema === 'all' ? `Тест по истории, ${g} класс` : `${imyaTemy(g, tema)}, ${g} класс`;
      const listy = listyTesta(nabor, nazv).map((l) => [...l, { t: 'книжкой.рф', x: 190, y: 289.6, size: 3.4, c: '#777777' }]);
      const bytes = await listyPdf(listy, shrifty, nazv);
      savePdf(bytes, `istoriya-${g}-klass-test.pdf`, btn);
      msgEl.textContent = 'PDF готов.';
    } catch {
      msgEl.textContent = 'Не удалось собрать PDF. Попробуйте ещё раз или скачайте готовый лист ниже.';
    } finally {
      btn.disabled = false;
    }
  }

  zapolnitTemy();
  el('tema')?.addEventListener('change', () => { schitaem('istk56'); zapusk(); });
  el('dlina')?.addEventListener('change', () => { schitaem('istk56'); zapusk(); });
  el('start')?.addEventListener('click', () => { schitaem('istk56'); zapusk(); });
  el('pdf')?.addEventListener('click', (e) => { schitaem('istk56'); skachatPdf(e.currentTarget); });
  zapusk();
  gotovo('istk56');
}
