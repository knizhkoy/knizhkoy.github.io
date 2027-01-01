// Интерактивная страница тестов по биологии для 5, 6 или 7 класса.
import { imyaTemy, itogi, naborVoprosov, naVy, proveritOtvet, shemaSvg, temy } from './engine/biok57.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('biok57');
if (root) {
  const g = Number(root.dataset.klass);
  const el = (k) => document.getElementById(`bz-${k}`);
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

    const shemaHtml = q.shema
      ? `<div class="biok-shema">${shemaSvg(q.shema, q.mark || 0)}</div>`
      : '';

    let vnutri = '';
    if (isOne || isTf) {
      const val = otvety[tek];
      vnutri = q.o.map((txt, i) => {
        const checked = isTf
          ? (typeof val === 'boolean' && ((i === 0 && val === true) || (i === 1 && val === false)))
          : (val === i);
        const dis = done ? ' disabled' : '';
        const bukva = isOne ? `${'АБВГ'[i]}) ` : '';
        return `<label class="biok-var"><input type="radio" name="bz-v-${tek}" value="${i}"${checked ? ' checked' : ''}${dis}><span>${bukva}${esc(txt)}</span></label>`;
      }).join('');
    } else if (isMulti) {
      const arr = Array.isArray(otvety[tek]) ? otvety[tek] : [];
      vnutri = q.o.map((txt, i) => {
        const checked = arr.includes(i) ? ' checked' : '';
        const dis = done ? ' disabled' : '';
        return `<label class="biok-var"><input type="checkbox" name="bz-m-${tek}" value="${i}"${checked}${dis}><span>${'АБВГ'[i]}) ${esc(txt)}</span></label>`;
      }).join('');
    } else if (isOrder) {
      const orderArr = Array.isArray(otvety[tek]) ? otvety[tek] : [];
      const dostupnye = q.pokaz ?? q.items.map((_, i) => i);
      vnutri = `<p class="biok-podsk">Нажимайте на пункты по порядку (первый, второй, третий…).</p>`
        + `<div class="biok-order-list">${dostupnye.map((itemIdx) => {
          const pos = orderArr.indexOf(itemIdx);
          const metka = pos >= 0 ? `<b class="biok-num">${pos + 1}</b>` : '';
          const dis = done ? ' disabled' : '';
          return `<button type="button" class="btn biok-ord-btn${pos >= 0 ? ' biok-ord-on' : ''}" data-ord="${itemIdx}"${dis}>${metka}${esc(q.items[itemIdx])}</button>`;
        }).join('')}</div>`
        + (!done && orderArr.length ? `<p><button type="button" class="btn biok-reset-btn" id="bz-ord-reset">Сбросить порядок</button></p>` : '');
    }

    const razborHtml = done
      ? `<div class="biok-razbor ${status.ok ? 'biok-da' : 'biok-net'}" role="status">
          <p><b>${status.ok ? 'Верно!' : 'Неверно.'}</b> ${status.ok ? '' : `Правильный ответ: <b>${esc(status.vernyyTekst)}</b>. `}${esc(q.e)}</p>
        </div>`
      : '';

    const podskHtml = q.h
      ? `<details class="biok-hint"><summary>Подсказка</summary><p>${esc(naVy(q.h))}</p></details>`
      : '';

    const knopkaProverit = !done
      ? `<button type="button" class="btn primary" id="bz-check">Ответить</button>`
      : (tek < nabor.length - 1
        ? `<button type="button" class="btn primary" id="bz-next">Дальше</button>`
        : `<button type="button" class="btn primary" id="bz-finish">Показать итог</button>`);

    pole.innerHTML = `<div class="biok-karta">
      <p class="biok-meta">Вопрос ${tek + 1} из ${nabor.length} · ${esc(imyaTemy(g, q.t))} · ${tipTekst(q.typ)}</p>
      <p class="biok-vopr">${esc(naVy(q.q))}</p>
      ${shemaHtml}
      <div class="biok-varianty">${vnutri}</div>
      ${podskHtml}
      <div class="biok-knopki">${knopkaProverit} <button type="button" class="btn" id="bz-restart">Начать заново</button></div>
      ${razborHtml}
    </div>`;

    const msgEl = el('msg');
    if (msgEl) msgEl.textContent = '';

    if (isOrder && !done) {
      pole.querySelectorAll('.biok-ord-btn').forEach((btn) => {
        btn.onclick = () => {
          schitaem('biok57');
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
        schitaem('biok57');
        if (isOne) {
          const c = pole.querySelector(`input[name="bz-v-${tek}"]:checked`);
          if (!c) { if (msgEl) msgEl.textContent = 'Выберите один вариант ответа.'; return; }
          otvety[tek] = Number(c.value);
        } else if (isTf) {
          const c = pole.querySelector(`input[name="bz-v-${tek}"]:checked`);
          if (!c) { if (msgEl) msgEl.textContent = 'Выберите «Верно» или «Неверно».'; return; }
          otvety[tek] = Number(c.value) === 0;
        } else if (isMulti) {
          const vals = [...pole.querySelectorAll(`input[name="bz-m-${tek}"]:checked`)].map((x) => Number(x.value));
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
    itog.innerHTML = `<div class="biok-itog-blok">
      <p class="sk-itogo">Верно ${r.verno} из ${r.vsego}</p>
      ${povtHtml}
    </div>`;
  }

  function zapusk() {
    const tema = el('tema')?.value ?? 'all';
    const dlina = Number(el('dlina')?.value ?? 10);
    const seed = !zapusk.gotovo ? g * 101 + 11 : null;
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
  el('tema')?.addEventListener('change', () => { schitaem('biok57'); zapusk(); });
  el('dlina')?.addEventListener('change', () => { schitaem('biok57'); zapusk(); });
  el('start')?.addEventListener('click', () => { schitaem('biok57'); zapusk(); });
  zapusk();
  gotovo('biok57');
}
