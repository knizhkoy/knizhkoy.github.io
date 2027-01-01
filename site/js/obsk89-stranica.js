// Интерактивная страница тестов по обществознанию для 8 или 9 класса.
import { imyaTemy, itogi, naborVoprosov, proveritOtvet, temy, vernyyTekst } from './engine/obsk89.js';
import { listyPdf } from './engine/list-pdf.js';
import { shirina } from './engine/shirina.js';
import { gotovo, schitaem } from './engine/zadachka.js';
import { savePdf } from './save-pdf.js';

const root = document.getElementById('obsk89');
if (root) {
  const g = Number(root.dataset.klass);
  const el = (k) => document.getElementById(`oz-${k}`);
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
        return `<label class="obsk-var"><input type="radio" name="oz-v-${tek}" value="${i}"${checked ? ' checked' : ''}${dis}><span>${bukva}${esc(txt)}</span></label>`;
      }).join('');
    } else if (isMulti) {
      const arr = Array.isArray(otvety[tek]) ? otvety[tek] : [];
      vnutri = q.o.map((txt, i) => {
        const checked = arr.includes(i) ? ' checked' : '';
        const dis = done ? ' disabled' : '';
        return `<label class="obsk-var"><input type="checkbox" name="oz-m-${tek}" value="${i}"${checked}${dis}><span>${'АБВГ'[i]}) ${esc(txt)}</span></label>`;
      }).join('');
    } else if (isOrder) {
      const orderArr = Array.isArray(otvety[tek]) ? otvety[tek] : [];
      const dostupnye = q.pokaz ?? q.items.map((_, i) => i);
      vnutri = `<p class="obsk-podsk">Нажимайте на пункты в нужном порядке (первый, второй, третий…).</p>`
        + `<div class="obsk-order-list">${dostupnye.map((itemIdx) => {
          const pos = orderArr.indexOf(itemIdx);
          const metka = pos >= 0 ? `<b class="obsk-num">${pos + 1}</b>` : '';
          const dis = done ? ' disabled' : '';
          return `<button type="button" class="btn obsk-ord-btn${pos >= 0 ? ' obsk-ord-on' : ''}" data-ord="${itemIdx}"${dis}>${metka}${esc(q.items[itemIdx])}</button>`;
        }).join('')}</div>`
        + (!done && orderArr.length ? `<p><button type="button" class="btn obsk-reset-btn" id="oz-ord-reset">Сбросить порядок</button></p>` : '');
    }

    const razborHtml = done
      ? `<div class="obsk-razbor ${status.ok ? 'obsk-da' : 'obsk-net'}" role="status">
          <p><b>${status.ok ? 'Верно!' : 'Неверно.'}</b> ${status.ok ? '' : `Правильный ответ: <b>${esc(status.vernyyTekst)}</b>. `}${esc(q.e)}</p>
        </div>`
      : '';

    const podskHtml = q.h
      ? `<details class="obsk-hint"><summary>Подсказка</summary><p>${esc(q.h)}</p></details>`
      : '';

    const knopkaProverit = !done
      ? `<button type="button" class="btn primary" id="oz-check">Ответить</button>`
      : (tek < nabor.length - 1
        ? `<button type="button" class="btn primary" id="oz-next">Дальше</button>`
        : `<button type="button" class="btn primary" id="oz-finish">Показать итог</button>`);

    pole.innerHTML = `<div class="obsk-karta">
      <p class="obsk-meta">Вопрос ${tek + 1} из ${nabor.length} · ${esc(imyaTemy(g, q.t))} · ${tipTekst(q.typ)}</p>
      <p class="obsk-vopr">${esc(q.q)}</p>
      <div class="obsk-varianty">${vnutri}</div>
      ${podskHtml}
      <div class="obsk-knopki">${knopkaProverit} <button type="button" class="btn" id="oz-restart">Другие вопросы</button></div>
      ${razborHtml}
    </div>`;

    const msgEl = el('msg');
    if (msgEl) msgEl.textContent = '';

    if (isOrder && !done) {
      pole.querySelectorAll('.obsk-ord-btn').forEach((btn) => {
        btn.onclick = () => {
          schitaem('obsk89');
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
        schitaem('obsk89');
        if (isOne) {
          const c = pole.querySelector(`input[name="oz-v-${tek}"]:checked`);
          if (!c) { if (msgEl) msgEl.textContent = 'Выберите один вариант ответа.'; return; }
          otvety[tek] = Number(c.value);
        } else if (isTf) {
          const c = pole.querySelector(`input[name="oz-v-${tek}"]:checked`);
          if (!c) { if (msgEl) msgEl.textContent = 'Выберите «Верно» или «Неверно».'; return; }
          otvety[tek] = Number(c.value) === 0;
        } else if (isMulti) {
          const vals = [...pole.querySelectorAll(`input[name="oz-m-${tek}"]:checked`)].map((x) => Number(x.value));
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
    itog.innerHTML = `<div class="obsk-itog-blok">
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
    const st = el('pdf-status');
    if (st) st.textContent = '';
    pokazatVopros();
  }

  // Простой перенос текста для сборки PDF текущего теста на странице.
  function razbitPdf(t, w, size, zhirno = false) {
    const st = [''];
    for (const s of String(t).split(' ')) {
      const p = `${st[st.length - 1]} ${s}`.trim();
      if (st[st.length - 1] && shirina(p, size, zhirno) > w) st.push(s);
      else st[st.length - 1] = p;
    }
    return st;
  }

  function sobratStranicyPdf(sp, nazv) {
    const listyQ = [];
    const listyA = [];
    const tip = { multi: 'Отметь все верные ответы.', order: 'Поставь номера по порядку: 1, 2, 3…', tf: 'Обведи: верно или неверно.' };
    const chQ0 = [
      { t: nazv, x: 105, y: 18, size: 6.4, zhirno: true },
      { t: 'Имя: ______________________   Дата: ____________', x: 14, y: 28, size: 4.2, sleva: true },
    ];
    let curQ = chQ0;
    let yQ = 40;
    const vysota = (q) => {
      const st = (t, w, r, zh) => razbitPdf(t, w, r, zh).length * r * 1.32;
      const v = q.typ === 'tf' ? ['Верно'] : (q.items ?? q.o).map((x) => `А)  ${x}`);
      return st(`20. ${q.q}`, 172, 4.4, true) + (tip[q.typ] ? 5.8 : 0) + v.reduce((s, x) => s + st(x, 166, 4.4), 0);
    };
    const addLineQ = (txt, x, size, opts = {}) => {
      for (const s of razbitPdf(txt, 172 - (x - 14), size, Boolean(opts.zhirno))) {
        if (yQ > 281) {
          listyQ.push(curQ);
          curQ = [{ t: `${nazv} (продолжение)`, x: 105, y: 16, size: 5.2, zhirno: true }];
          yQ = 28;
        }
        curQ.push({ t: s, x, y: yQ, size, sleva: true, ...opts });
        yQ += size * 1.32;
      }
    };
    sp.forEach((q, i) => {
      // Вопрос не разрываем: если не помещается целиком, начинаем новый лист.
      if (yQ + vysota(q) > 280) {
        listyQ.push(curQ);
        curQ = [{ t: `${nazv} (продолжение)`, x: 105, y: 16, size: 5.2, zhirno: true }];
        yQ = 28;
      }
      addLineQ(`${i + 1}. ${q.q}`, 14, 4.4, { zhirno: true });
      if (tip[q.typ]) addLineQ(tip[q.typ], 20, 4.4, { c: '#555' });
      if (q.typ === 'tf') {
        addLineQ('Верно      /      Неверно', 20, 4.4);
      } else if (q.typ === 'order') {
        q.items.forEach((it) => addLineQ(`___ ${it}`, 20, 4.4));
      } else {
        q.o.forEach((it, m) => addLineQ(`${'АБВГ'[m]}) ${it}`, 20, 4.4));
      }
      yQ += 4;
    });
    listyQ.push(curQ);

    let curA = [{ t: `${nazv}: ответы`, x: 105, y: 18, size: 6.4, zhirno: true }];
    let yA = 30;
    const addLineA = (txt, x, size, opts = {}) => {
      for (const s of razbitPdf(txt, 172 - (x - 14), size, Boolean(opts.zhirno))) {
        if (yA > 281) {
          listyA.push(curA);
          curA = [{ t: `${nazv}: ответы (продолжение)`, x: 105, y: 16, size: 5.2, zhirno: true }];
          yA = 28;
        }
        curA.push({ t: s, x, y: yA, size, sleva: true, ...opts });
        yA += size * 1.28;
      }
    };
    sp.forEach((q, i) => {
      if (yA > 262) {
        listyA.push(curA);
        curA = [{ t: `${nazv}: ответы (продолжение)`, x: 105, y: 16, size: 5.2, zhirno: true }];
        yA = 28;
      }
      addLineA(`${i + 1}. ${vernyyTekst(q)}`, 14, 4.4, { zhirno: true, c: '#b30062' });
      addLineA(q.e, 19, 4.4);
      yA += 2.5;
    });
    listyA.push(curA);
    return [...listyQ, ...listyA];
  }

  async function skachatPdf() {
    const st = el('pdf-status');
    const btn = el('pdf-btn');
    if (!nabor.length) return;
    if (btn) btn.disabled = true;
    if (st) st.textContent = 'Собираем PDF…';
    try {
      const [reg, bold] = await Promise.all([
        fetch('../../fonts/PTSans-Regular.ttf').then((r) => r.arrayBuffer()).then((b) => new Uint8Array(b)),
        fetch('../../fonts/PTSans-Bold.ttf').then((r) => r.arrayBuffer()).then((b) => new Uint8Array(b)),
      ]);
      const temaVal = el('tema')?.value ?? 'all';
      const nazv = temaVal === 'all'
        ? `Тест по обществознанию, ${g} класс`
        : `${imyaTemy(g, temaVal)}, ${g} класс`;
      const listy = sobratStranicyPdf(nabor, nazv);
      const bytes = await listyPdf(listy, [reg, bold], nazv);
      savePdf(bytes, `obshchestvoznanie-${g}-klass-test.pdf`, btn);
      if (st) st.textContent = 'PDF готов: задания и отдельные листы ответов.';
    } catch {
      if (st) st.textContent = 'Не удалось собрать PDF. Попробуйте скачать готовый лист ниже.';
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  zapolnitTemy();
  el('tema')?.addEventListener('change', () => { schitaem('obsk89'); zapusk(); });
  el('dlina')?.addEventListener('change', () => { schitaem('obsk89'); zapusk(); });
  el('start')?.addEventListener('click', () => { schitaem('obsk89'); zapusk(); });
  el('pdf-btn')?.addEventListener('click', () => { schitaem('obsk89'); skachatPdf(); });
  zapusk();
  gotovo('obsk89');
}
