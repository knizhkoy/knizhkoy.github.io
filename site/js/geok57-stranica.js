// Интерактивная страница тестов по географии для 5, 6 или 7 класса.
import { imyaTemy, itogi, naborVoprosov, proveritOtvet, shemaSvg, temy } from './engine/geok57.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('geok57');
if (root) {
  const g = Number(root.dataset.klass);
  const el = (k) => document.getElementById(`gz-${k}`);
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

    const svgHtml = q.shema ? `<div class="geok-shema">${shemaSvg(q.shema)}</div>` : '';

    let vnutri = '';
    if (isOne || isTf) {
      const val = otvety[tek];
      vnutri = q.o.map((txt, i) => {
        const checked = isTf
          ? (typeof val === 'boolean' && ((i === 0 && val === true) || (i === 1 && val === false)))
          : (val === i);
        const dis = done ? ' disabled' : '';
        const bukva = isOne ? `${'АБВГ'[i]}) ` : '';
        return `<label class="geok-var"><input type="radio" name="gz-v-${tek}" value="${i}"${checked ? ' checked' : ''}${dis}><span>${bukva}${esc(txt)}</span></label>`;
      }).join('');
    } else if (isMulti) {
      const arr = Array.isArray(otvety[tek]) ? otvety[tek] : [];
      vnutri = q.o.map((txt, i) => {
        const checked = arr.includes(i) ? ' checked' : '';
        const dis = done ? ' disabled' : '';
        return `<label class="geok-var"><input type="checkbox" name="gz-m-${tek}" value="${i}"${checked}${dis}><span>${'АБВГ'[i]}) ${esc(txt)}</span></label>`;
      }).join('');
    } else if (isOrder) {
      const orderArr = Array.isArray(otvety[tek]) ? otvety[tek] : [];
      const dostupnye = q.pokaz ?? q.items.map((_, i) => i);
      vnutri = '<p class="geok-podsk">Нажимайте на пункты в нужном порядке (первый, второй, третий…).</p>'
        + `<div class="geok-order-list">${dostupnye.map((itemIdx) => {
          const pos = orderArr.indexOf(itemIdx);
          const metka = pos >= 0 ? `<b class="geok-num">${pos + 1}</b>` : '';
          const dis = done ? ' disabled' : '';
          return `<button type="button" class="btn geok-ord-btn${pos >= 0 ? ' geok-ord-on' : ''}" data-ord="${itemIdx}"${dis}>${metka}${esc(q.items[itemIdx])}</button>`;
        }).join('')}</div>`
        + (!done && orderArr.length ? '<p><button type="button" class="btn geok-reset-btn" id="gz-ord-reset">Сбросить порядок</button></p>' : '');
    }

    const razborHtml = done
      ? `<div class="geok-razbor ${status.ok ? 'geok-da' : 'geok-net'}" role="status">
          <p><b>${status.ok ? 'Правильно!' : 'Ошибка.'}</b> ${status.ok ? '' : `Верный ответ: <b>${esc(status.vernyyTekst)}</b>. `}${esc(q.e)}</p>
        </div>`
      : '';

    const podskHtml = q.h
      ? `<details class="geok-hint"><summary>Подсказка</summary><p>${esc(q.h)}</p></details>`
      : '';

    const knopkaProverit = !done
      ? '<button type="button" class="btn primary" id="gz-check">Ответить</button>'
      : (tek < nabor.length - 1
        ? '<button type="button" class="btn primary" id="gz-next">Дальше</button>'
        : '<button type="button" class="btn primary" id="gz-finish">Показать итог</button>');

    pole.innerHTML = `<div class="geok-karta">
      <p class="geok-meta">Вопрос ${tek + 1} из ${nabor.length} · ${esc(imyaTemy(g, q.t))} · ${tipTekst(q.typ)}</p>
      ${svgHtml}
      <p class="geok-vopr">${esc(q.q)}</p>
      <div class="geok-varianty">${vnutri}</div>
      ${podskHtml}
      <div class="geok-knopki">${knopkaProverit} <button type="button" class="btn" id="gz-restart">Начать заново</button></div>
      ${razborHtml}
    </div>`;

    const msgEl = el('msg');
    if (msgEl) msgEl.textContent = '';

    if (isOrder && !done) {
      pole.querySelectorAll('.geok-ord-btn').forEach((btn) => {
        btn.onclick = () => {
          schitaem('geok57');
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
        schitaem('geok57');
        if (isOne) {
          const c = pole.querySelector(`input[name="gz-v-${tek}"]:checked`);
          if (!c) { if (msgEl) msgEl.textContent = 'Выберите один вариант ответа.'; return; }
          otvety[tek] = Number(c.value);
        } else if (isTf) {
          const c = pole.querySelector(`input[name="gz-v-${tek}"]:checked`);
          if (!c) { if (msgEl) msgEl.textContent = 'Выберите «Верно» или «Неверно».'; return; }
          otvety[tek] = Number(c.value) === 0;
        } else if (isMulti) {
          const vals = [...pole.querySelectorAll(`input[name="gz-m-${tek}"]:checked`)].map((x) => Number(x.value));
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
      : '<p>Все ответы верные! Выберите другую тему или увеличьте длину теста.</p>';
    itog.innerHTML = `<div class="geok-itog-blok">
      <p class="sk-itogo">Верно ${r.verno} из ${r.vsego}</p>
      ${povtHtml}
    </div>`;
  }

  /** Тот же тест, что на экране, листами А4: все вопросы, потом ответы. */
  async function skachatPdf(btn) {
    const msgEl = el('msg');
    if (!nabor.length) return;
    btn.disabled = true;
    msgEl.textContent = 'Собираем PDF…';
    try {
      const [{ listyTesta }, { listyPdf }, { shrift }, { savePdf }] = await Promise.all([import('./engine/geok57-list.js'), import('./engine/list-pdf.js'), import('./engine/holst.js'), import('./save-pdf.js')]);
      const shrifty = (await Promise.all([shrift('Regular'), shrift('Bold')])).map((x) => new Uint8Array(x));
      const tema = el('tema').value;
      const nazv = tema === 'all' ? `Тест по географии, ${g} класс` : `${imyaTemy(g, tema)}, ${g} класс`;
      const listy = listyTesta(nabor, nazv).map((l) => [...l, { t: 'книжкой.рф', x: 190, y: 289.6, size: 3.4, c: '#777777' }]);
      const bytes = await listyPdf(listy, shrifty, nazv);
      savePdf(bytes, `geografiya-${g}-klass-test.pdf`, btn);
      msgEl.textContent = 'PDF готов.';
    } catch {
      msgEl.textContent = 'Не удалось собрать PDF. Попробуйте ещё раз или скачайте готовый лист ниже.';
    } finally {
      btn.disabled = false;
    }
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
    if (nabor.length < dlina && el('msg')) el('msg').textContent = `Вопросов в этой теме: ${nabor.length}. В тест вошли все.`;
  }

  zapolnitTemy();
  el('tema')?.addEventListener('change', () => { schitaem('geok57'); zapusk(); });
  el('dlina')?.addEventListener('change', () => { schitaem('geok57'); zapusk(); });
  el('start')?.addEventListener('click', () => { schitaem('geok57'); zapusk(); });
  el('pdf')?.addEventListener('click', (e) => { schitaem('geok57'); skachatPdf(e.currentTarget); });
  zapusk();
  gotovo('geok57');
}
