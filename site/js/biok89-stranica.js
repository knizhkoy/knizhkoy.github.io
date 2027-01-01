// Интерактивная страница тестов по биологии для 8 или 9 класса.
import { imyaTemy, itogi, naborVoprosov, peremeshat, proveritOtvet, schemaSvg, shemaPoId, shemyKlassa, temy } from './engine/biok89.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('biok89');
if (root) {
  const g = Number(root.dataset.klass);
  const el = (k) => document.getElementById(`by-${k}`);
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

    const nomer = Number(/цифрой\s(\d)/.exec(q.q)?.[1] ?? 0);
    const shemaHtml = q.s ? `<div class="bioy-shema-box">${schemaSvg(q.s, { highlight: nomer })}</div>` : '';

    let vnutri = '';
    if (isOne || isTf) {
      const val = otvety[tek];
      vnutri = q.o.map((txt, i) => {
        const checked = isTf
          ? (typeof val === 'boolean' && ((i === 0 && val === true) || (i === 1 && val === false)))
          : (val === i);
        const dis = done ? ' disabled' : '';
        const bukva = isOne ? `${'АБВГ'[i]}) ` : '';
        return `<label class="bioy-var"><input type="radio" name="by-v-${tek}" value="${i}"${checked ? ' checked' : ''}${dis}><span>${bukva}${esc(txt)}</span></label>`;
      }).join('');
    } else if (isMulti) {
      const arr = Array.isArray(otvety[tek]) ? otvety[tek] : [];
      vnutri = q.o.map((txt, i) => {
        const checked = arr.includes(i) ? ' checked' : '';
        const dis = done ? ' disabled' : '';
        return `<label class="bioy-var"><input type="checkbox" name="by-m-${tek}" value="${i}"${checked}${dis}><span>${'АБВГ'[i]}) ${esc(txt)}</span></label>`;
      }).join('');
    } else if (isOrder) {
      const orderArr = Array.isArray(otvety[tek]) ? otvety[tek] : [];
      const dostupnye = q.pokaz ?? q.items.map((_, i) => i);
      vnutri = '<p class="bioy-podsk">Нажимайте на пункты в правильном порядке. Ещё одно нажатие снимает номер.</p>'
        + `<div class="bioy-order-list">${dostupnye.map((itemIdx) => {
          const pos = orderArr.indexOf(itemIdx);
          const metka = pos >= 0 ? `<b class="bioy-num">${pos + 1}</b>` : '';
          const dis = done ? ' disabled' : '';
          return `<button type="button" class="btn bioy-ord-btn${pos >= 0 ? ' bioy-ord-on' : ''}" data-ord="${itemIdx}"${dis}>${metka}${esc(q.items[itemIdx])}</button>`;
        }).join('')}</div>`
        + (!done && orderArr.length ? '<p><button type="button" class="btn bioy-reset-btn" id="by-ord-reset">Сбросить порядок</button></p>' : '');
    }

    const razborHtml = done
      ? `<div class="bioy-razbor ${status.ok ? 'bioy-da' : 'bioy-net'}" role="status">
          <p><b>${status.ok ? 'Верно!' : 'Неверно.'}</b> ${status.ok ? '' : `Правильный ответ: <b>${esc(status.vernyyTekst)}</b>. `}${esc(q.e)}</p>
        </div>`
      : '';

    const podskHtml = q.h
      ? `<details class="bioy-hint"><summary>Подсказка</summary><p>${esc(q.h)}</p></details>`
      : '';

    const knopkaProverit = !done
      ? '<button type="button" class="btn primary" id="by-check">Ответить</button>'
      : (tek < nabor.length - 1
        ? '<button type="button" class="btn primary" id="by-next">Дальше</button>'
        : '<button type="button" class="btn primary" id="by-finish">Показать итог</button>');

    pole.innerHTML = `<div class="bioy-karta">
      <p class="bioy-meta">Вопрос ${tek + 1} из ${nabor.length} · ${esc(imyaTemy(g, q.t))} · ${tipTekst(q.typ)}</p>
      <p class="bioy-vopr">${esc(q.q)}</p>
      ${shemaHtml}
      <div class="bioy-varianty">${vnutri}</div>
      ${podskHtml}
      <div class="bioy-knopki">${knopkaProverit} <button type="button" class="btn" id="by-restart">Начать заново</button></div>
      ${razborHtml}
    </div>`;

    const msgEl = el('msg');
    if (msgEl) msgEl.textContent = '';

    if (isOrder && !done) {
      pole.querySelectorAll('.bioy-ord-btn').forEach((btn) => {
        btn.onclick = () => {
          schitaem('biok89');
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
      if (rBtn) rBtn.onclick = () => { schitaem('biok89'); otvety[tek] = []; pokazatVopros(); };
    }

    const chkBtn = el('check');
    if (chkBtn) {
      chkBtn.onclick = () => {
        schitaem('biok89');
        if (isOne) {
          const c = pole.querySelector(`input[name="by-v-${tek}"]:checked`);
          if (!c) { if (msgEl) msgEl.textContent = 'Выберите один вариант ответа.'; return; }
          otvety[tek] = Number(c.value);
        } else if (isTf) {
          const c = pole.querySelector(`input[name="by-v-${tek}"]:checked`);
          if (!c) { if (msgEl) msgEl.textContent = 'Выберите «Верно» или «Неверно».'; return; }
          otvety[tek] = Number(c.value) === 0;
        } else if (isMulti) {
          const vals = [...pole.querySelectorAll(`input[name="by-m-${tek}"]:checked`)].map((x) => Number(x.value));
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
      : '<p>Все ответы верные! Попробуйте выбрать другую тему или увеличить длину теста.</p>';
    itog.innerHTML = `<div class="bioy-itog-blok">
      <p class="sk-itogo">Верно ${r.verno} из ${r.vsego}</p>
      ${povtHtml}
    </div>`;
  }

  function zapusk() {
    const tema = el('tema')?.value ?? 'all';
    const dlina = Number(el('dlina')?.value ?? 10);
    const seed = !zapusk.gotovo ? g * 100 + 17 : null;
    zapusk.gotovo = true;
    nabor = naborVoprosov(g, tema, dlina, seed);
    otvety = nabor.map((q) => (q.typ === 'multi' || q.typ === 'order' ? [] : null));
    otvecheno = nabor.map(() => false);
    tek = 0;
    const itog = el('itog');
    if (itog) itog.innerHTML = '';
    pokazatVopros();
  }

  // ---------- Тренажёр «Подпиши схему» ----------
  const shemy = shemyKlassa(g);
  let tekShema = shemy[0]?.id ?? '';
  let vybrNomer = 1;
  let ugadano = {};
  let poryadok = [];

  function zapolnitShemy() {
    const sel = el('shema-sel');
    if (!sel || sel.options.length > 0) return;
    for (const s of shemy) {
      const o = document.createElement('option');
      o.value = s.id;
      o.textContent = s.nazv;
      sel.appendChild(o);
    }
  }

  function risovatShemu() {
    const box = el('shema-svg');
    const nums = el('shema-nums');
    const opts = el('shema-opts');
    const status = el('shema-msg');
    if (!box || !nums || !opts || !status) return;
    const s = shemaPoId(tekShema);
    if (!s) return;
    // Названия стоят вперемешку, иначе первая кнопка всегда отвечала бы цифре 1.
    if (poryadok.length !== s.parts.length) do poryadok = peremeshat(s.parts); while (poryadok.every((q, i) => q.n === s.parts[i].n));
    box.innerHTML = schemaSvg(s.id, { highlight: s.parts.every((q) => ugadano[q.n]) ? 0 : vybrNomer });
    nums.innerHTML = s.parts.map((p) => {
      const ok = Boolean(ugadano[p.n]);
      const cls = `btn bioy-num-btn${p.n === vybrNomer ? ' primary' : ''}${ok ? ' bioy-num-ok' : ''}`;
      return `<button type="button" class="${cls}" data-n="${p.n}" aria-label="Цифра ${p.n}${ok ? ', названа верно' : ''}">${p.n}${ok ? ' ✓' : ''}</button>`;
    }).join('');
    nums.querySelectorAll('.bioy-num-btn').forEach((btn) => {
      btn.onclick = () => {
        schitaem('biok89');
        vybrNomer = Number(btn.dataset.n);
        status.textContent = `Выберите название для цифры ${vybrNomer}.`;
        risovatShemu();
      };
    });

    const gotov = s.parts.every((p) => ugadano[p.n]);
    if (gotov) {
      status.textContent = 'Отлично! Все части этой схемы названы верно.';
    }

    opts.innerHTML = poryadok.map((p) => {
      const used = Object.values(ugadano).includes(p.name);
      return `<button type="button" class="btn bioy-opt-btn" data-name="${esc(p.name)}"${used ? ' disabled' : ''}>${esc(p.name)}</button>`;
    }).join('');
    opts.querySelectorAll('.bioy-opt-btn').forEach((btn) => {
      btn.onclick = () => {
        schitaem('biok89');
        const target = s.parts.find((p) => p.n === vybrNomer);
        if (!target) return;
        if (btn.dataset.name === target.name) {
          ugadano[vybrNomer] = target.name;
          status.textContent = `Верно! Цифра ${vybrNomer} – это ${target.name.toLowerCase()}.`;
          const nextUn = s.parts.find((p) => !ugadano[p.n]);
          if (nextUn) {
            vybrNomer = nextUn.n;
            status.textContent += ` Теперь найдите название для цифры ${vybrNomer}.`;
          }
        } else {
          status.textContent = `Не совсем. Посмотрите на расположение цифры ${vybrNomer} и попробуйте ещё раз.`;
        }
        risovatShemu();
      };
    });
  }

  zapolnitTemy();
  el('tema')?.addEventListener('change', () => { schitaem('biok89'); zapusk(); });
  el('dlina')?.addEventListener('change', () => { schitaem('biok89'); zapusk(); });
  el('start')?.addEventListener('click', () => { schitaem('biok89'); zapusk(); });
  zapusk();

  zapolnitShemy();
  el('shema-sel')?.addEventListener('change', (e) => {
    schitaem('biok89');
    tekShema = e.target.value;
    vybrNomer = 1;
    ugadano = {};
    poryadok = [];
    const status = el('shema-msg');
    if (status) status.textContent = 'Выберите название для цифры 1.';
    risovatShemu();
  });
  el('shema-reset')?.addEventListener('click', () => {
    schitaem('biok89');
    vybrNomer = 1;
    ugadano = {};
    poryadok = [];
    const status = el('shema-msg');
    if (status) status.textContent = 'Выберите название для цифры 1.';
    risovatShemu();
  });
  risovatShemu();

  gotovo('biok89');
}
