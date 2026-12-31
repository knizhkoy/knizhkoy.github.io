// Интерактивная страница тестов по окружающему миру для 2, 3 или 4 класса.
import { imyaTemy, itogi, naborVoprosov, proveritOtvet, temy } from './engine/okrkl.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('okrkl');
if (root) {
  const g = Number(root.dataset.klass);
  const el = (k) => document.getElementById(`ok-${k}`);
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

    let vnutri = '';
    if (isOne || isTf) {
      const val = otvety[tek];
      vnutri = q.o.map((txt, i) => {
        const checked = isTf ? (typeof val === 'boolean' && ((i === 0 && val === true) || (i === 1 && val === false))) : (val === i);
        const dis = done ? ' disabled' : '';
        const bukva = isOne ? `${'АБВГ'[i]}) ` : '';
        return `<label class="okrk-var"><input type="radio" name="ok-v-${tek}" value="${i}"${checked ? ' checked' : ''}${dis}><span>${bukva}${esc(txt)}</span></label>`;
      }).join('');
    } else if (isMulti) {
      const arr = Array.isArray(otvety[tek]) ? otvety[tek] : [];
      vnutri = q.o.map((txt, i) => {
        const checked = arr.includes(i) ? ' checked' : '';
        const dis = done ? ' disabled' : '';
        return `<label class="okrk-var"><input type="checkbox" name="ok-m-${tek}" value="${i}"${checked}${dis}><span>${'АБВГ'[i]}) ${esc(txt)}</span></label>`;
      }).join('');
    } else if (isOrder) {
      const orderArr = Array.isArray(otvety[tek]) ? otvety[tek] : [];
      const dostupnye = q.pokaz ?? q.items.map((_, i) => i);
      vnutri = `<p class="okrk-podsk">Нажимайте на варианты в нужном порядке (первый, второй, третий…).</p>`
        + `<div class="okrk-order-list">${dostupnye.map((itemIdx) => {
          const pos = orderArr.indexOf(itemIdx);
          const metka = pos >= 0 ? `<b class="okrk-num">${pos + 1}</b>` : '';
          const dis = done ? ' disabled' : '';
          return `<button type="button" class="btn okrk-ord-btn${pos >= 0 ? ' okrk-ord-on' : ''}" data-ord="${itemIdx}"${dis}>${metka}${esc(q.items[itemIdx])}</button>`;
        }).join('')}</div>`
        + (!done && orderArr.length ? `<p><button type="button" class="btn okrk-reset-btn" id="ok-ord-reset">Сбросить порядок</button></p>` : '');
    }

    const razborHtml = done
      ? `<div class="okrk-razbor ${status.ok ? 'okrk-da' : 'okrk-net'}" role="status">
          <p><b>${status.ok ? 'Верно!' : 'Неверно.'}</b> ${status.ok ? '' : `Правильный ответ: <b>${esc(status.vernyyTekst)}</b>. `}${esc(q.e)}</p>
        </div>`
      : '';

    const podskHtml = q.h
      ? `<details class="okrk-hint"><summary>Подсказка</summary><p>${esc(q.h)}</p></details>`
      : '';

    const knopkaProverit = !done
      ? `<button type="button" class="btn primary" id="ok-check">Ответить</button>`
      : (tek < nabor.length - 1
        ? `<button type="button" class="btn primary" id="ok-next">Дальше</button>`
        : `<button type="button" class="btn primary" id="ok-finish">Показать итог</button>`);

    pole.innerHTML = `<div class="okrk-karta">
      <p class="okrk-meta">Вопрос ${tek + 1} из ${nabor.length} · ${esc(imyaTemy(g, q.t))} · ${tipTekst(q.typ)}</p>
      <p class="okrk-vopr">${esc(q.q)}</p>
      <div class="okrk-varianty">${vnutri}</div>
      ${podskHtml}
      <div class="okrk-knopki">${knopkaProverit} <button type="button" class="btn" id="ok-restart">Начать заново</button></div>
      ${razborHtml}
    </div>`;

    const msgEl = el('msg');
    if (msgEl) msgEl.textContent = '';

    // Навешиваем события
    if (isOrder && !done) {
      pole.querySelectorAll('.okrk-ord-btn').forEach((btn) => {
        btn.onclick = () => {
          schitaem('okrkl');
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
        schitaem('okrkl');
        if (isOne) {
          const c = pole.querySelector(`input[name="ok-v-${tek}"]:checked`);
          if (!c) { if (msgEl) msgEl.textContent = 'Выберите один вариант ответа.'; return; }
          otvety[tek] = Number(c.value);
        } else if (isTf) {
          const c = pole.querySelector(`input[name="ok-v-${tek}"]:checked`);
          if (!c) { if (msgEl) msgEl.textContent = 'Выберите «Верно» или «Неверно».'; return; }
          otvety[tek] = Number(c.value) === 0;
        } else if (isMulti) {
          const vals = [...pole.querySelectorAll(`input[name="ok-m-${tek}"]:checked`)].map((x) => Number(x.value));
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
    itog.innerHTML = `<div class="okrk-itog-blok">
      <p class="sk-itogo">Верно ${r.verno} из ${r.vsego}</p>
      ${povtHtml}
    </div>`;
  }

  function zapusk() {
    const tema = el('tema')?.value ?? 'all';
    const dlina = Number(el('dlina')?.value ?? 10);
    // При первом открытии используем фиксированный seed по классу для стабильного примера.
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

  zapolnitTemy();
  el('tema')?.addEventListener('change', () => { schitaem('okrkl'); zapusk(); });
  el('dlina')?.addEventListener('change', () => { schitaem('okrkl'); zapusk(); });
  el('start')?.addEventListener('click', () => { schitaem('okrkl'); zapusk(); });
  zapusk();
  gotovo('okrkl');
}
