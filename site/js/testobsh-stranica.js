// Скрипт страницы «Тесты по обществознанию»: тест, контрольная в PDF, режим на время и суждения А и Б.
import {
  esc,
  otmetka,
  sklonitBall,
  sklonitVopros,
  sobratKontrolnuyu,
  TEMA_NAZV,
  TEMY,
  vybratSuzhdeniya,
  vybratVoprosy,
} from './engine/testobsh.js';
import { listyPdf } from './engine/list-pdf.js';
import { savePdf } from './save-pdf.js';
import { shirina } from './engine/shirina.js';

const root = document.getElementById('testobsh');
if (root) {
  const $ = (id) => document.getElementById(id);
  const BUKVY = ['А', 'Б', 'В', 'Г'];

  /* --- Вкладки --- */
  const tabBtns = [...root.querySelectorAll('[data-tq-tab]')];
  const panels = [...root.querySelectorAll('[data-tq-panel]')];
  function pokazatTab(imya) {
    tabBtns.forEach((b) => b.setAttribute('aria-pressed', b.dataset.tqTab === imya ? 'true' : 'false'));
    panels.forEach((p) => { p.hidden = p.dataset.tqPanel !== imya; });
  }
  tabBtns.forEach((b) => b.addEventListener('click', () => pokazatTab(b.dataset.tqTab)));

  /* --- Помощник 1: Тест --- */
  let tqSpisok = [];
  let tqIdx = 0;
  let tqOtvety = [];
  let tqOshibki = [];
  let tqSrazu = true;
  let tqPartiya = 1;
  let tqLuchshiy = 0;

  function napolnitTemy(selectEl) {
    if (!selectEl) return;
    selectEl.innerHTML = `<option value="vse">Всё вместе (12 тем)</option>${TEMY.map((t) => `<option value="${t.id}">${esc(t.nazv)}</option>`).join('')}`;
  }
  napolnitTemy($('tq-tema'));
  napolnitTemy($('tq-kr-tema'));

  function zapustitTest(voprosy) {
    tqSpisok = voprosy;
    tqIdx = 0;
    tqOtvety = Array(voprosy.length).fill(null);
    tqOshibki = [];
    tqSrazu = $('tq-srazu')?.checked ?? true;
    narisovatVopros();
  }

  function novyyTest() {
    tqPartiya++;
    const tema = $('tq-tema')?.value || 'vse';
    const kol = Number($('tq-kol')?.value || 10);
    zapustitTest(vybratVoprosy(tema, kol, tqPartiya));
  }

  function narisovatVopros() {
    const out = $('tq-pole');
    if (!out) return;
    if (tqIdx >= tqSpisok.length) {
      narisovatItog();
      return;
    }
    const q = tqSpisok[tqIdx];
    const vybr = tqOtvety[tqIdx];
    const pokazRazbor = tqSrazu && vybr !== null;
    const temaTekst = TEMA_NAZV[q.tema] || '';

    out.innerHTML = `
      <div class="testobsh-meta">
        <span>Вопрос ${tqIdx + 1} из ${tqSpisok.length}</span>
        <span>${esc(temaTekst)}</span>
      </div>
      <div class="testobsh-card">
        <p class="mr-fraza">${esc(q.v)}</p>
        <div class="testobsh-opts" id="tq-opts">
          ${q.var.map((t, j) => {
            let kl = 'btn';
            if (pokazRazbor) {
              if (j === q.p) kl += ' testobsh-da';
              else if (j === vybr) kl += ' testobsh-net';
            }
            return `<button type="button" class="${kl}" data-tq-ans="${j}"${pokazRazbor ? ' disabled' : ''}><b>${BUKVY[j]}.</b> ${esc(t)}</button>`;
          }).join('')}
        </div>
        <div class="testobsh-razbor"${pokazRazbor ? '' : ' hidden'}>
          <b>${vybr === q.p ? 'Верно.' : `Неверно. Правильный ответ: ${BUKVY[q.p]}.`}</b> ${esc(q.ob)}
        </div>
      </div>
      <div class="testobsh-actions">
        ${vybr !== null && tqIdx + 1 < tqSpisok.length ? '<button type="button" class="btn primary" id="tq-next">Дальше</button>' : ''}
        ${vybr !== null && tqIdx + 1 === tqSpisok.length ? '<button type="button" class="btn primary" id="tq-finish">Показать итог</button>' : ''}
        <button type="button" class="btn" id="tq-restart">Начать заново</button>
      </div>
    `;

    out.querySelectorAll('[data-tq-ans]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const j = Number(btn.dataset.tqAns);
        tqOtvety[tqIdx] = j;
        if (!tqSrazu) {
          tqIdx++;
          narisovatVopros();
        } else {
          narisovatVopros();
        }
      });
    });
    $('tq-next')?.addEventListener('click', () => { tqIdx++; narisovatVopros(); });
    $('tq-finish')?.addEventListener('click', () => { tqIdx = tqSpisok.length; narisovatItog(); });
    $('tq-restart')?.addEventListener('click', novyyTest);
  }

  function narisovatItog() {
    const out = $('tq-pole');
    if (!out) return;
    let verno = 0;
    tqOshibki = [];
    tqSpisok.forEach((q, i) => {
      if (tqOtvety[i] === q.p) verno++;
      else tqOshibki.push(q);
    });
    if (verno > tqLuchshiy) tqLuchshiy = verno;
    const o = otmetka(verno, tqSpisok.length);
    const razborHtml = tqOshibki.length
      ? `<details open><summary>Разбор ошибок (${tqOshibki.length})</summary><ol class="testobsh-list">${tqOshibki.map((q) => `<li><b>${esc(q.v)}</b><br>Верный ответ: ${BUKVY[q.p]}. ${esc(q.var[q.p])}<br><span class="hint">${esc(q.ob)}</span></li>`).join('')}</ol></details>`
      : '<p>Ошибок нет – отличный результат.</p>';

    out.innerHTML = `
      <div class="testobsh-itog">
        <b>Отметка: ${o.ball} – ${esc(o.slovom)}</b><br>
        Верно: ${verno} из ${tqSpisok.length} (${esc(o.kratko)}). Лучший результат за заход: ${tqLuchshiy}.
      </div>
      ${razborHtml}
      <div class="testobsh-actions">
        ${tqOshibki.length ? '<button type="button" class="btn primary" id="tq-retry-err">Повторить ошибки</button>' : ''}
        <button type="button" class="btn" id="tq-new">Новый тест</button>
      </div>
    `;
    $('tq-retry-err')?.addEventListener('click', () => zapustitTest([...tqOshibki]));
    $('tq-new')?.addEventListener('click', novyyTest);
  }

  $('tq-start')?.addEventListener('click', novyyTest);
  $('tq-tema')?.addEventListener('change', novyyTest);
  $('tq-kol')?.addEventListener('change', novyyTest);
  $('tq-srazu')?.addEventListener('change', () => {
    tqSrazu = $('tq-srazu').checked;
  });

  /* --- Помощник 2: Контрольная для класса (PDF) --- */
  function razbitStroku(tekst, wMm, sizeMm, zhirno = false) {
    const slova = String(tekst).split(/\s+/).filter(Boolean);
    const stroki = [];
    let tek = '';
    for (const sl of slova) {
      const prob = tek ? `${tek} ${sl}` : sl;
      if (tek && shirina(prob, sizeMm, zhirno) > wMm) {
        stroki.push(tek);
        tek = sl;
      } else {
        tek = prob;
      }
    }
    if (tek) stroki.push(tek);
    return stroki;
  }

  function sobratListyPdf(k) {
    const vse = [];
    const addT = (arr, t, x, y, size, o = {}) => {
      arr.push({ t: String(t), x, y, size, sleva: o.sleva !== false, zhirno: !!o.zhirno, c: o.c || '#222222' });
    };
    const addL = (arr, x1, y1, x2, y2, lw = 0.25, c = '#888888') => {
      arr.push({ d: `M${x1} ${y1}L${x2} ${y2}`, m: [0, 0, 1], stroke: c, lw });
    };

    for (const vr of k.varianty) {
      let list = [];
      addT(list, `Контрольная: ${k.temaNazv}. Вариант ${vr.nomer}`, 14, 16, 5.4, { zhirno: true });
      addT(list, 'Фамилия, имя: ________________________________   Класс: _______', 14, 24, 4.0);
      addL(list, 14, 27, 196, 27, 0.35, '#222222');
      let y = 34;
      for (const z of vr.zadaniya) {
        const vStr = razbitStroku(`${z.nomer}. ${z.v}`, 156, 4, true);
        if (y + vStr.length * 5.2 + 19 > 280) {
          vse.push(list);
          list = [];
          addT(list, `Вариант ${vr.nomer}, продолжение`, 14, 16, 4.6, { zhirno: true });
          y = 27;
        }
        for (const s of vStr) {
          addT(list, s, 14, y, 4, { zhirno: true });
          y += 5.2;
        }
        for (let j = 0; j < 4; j += 2) {
          const l1 = razbitStroku(`${BUKVY[j]}) ${z.var[j]}`, 74, 3.8);
          const l2 = razbitStroku(`${BUKVY[j + 1]}) ${z.var[j + 1]}`, 74, 3.8);
          const maxL = Math.max(l1.length, l2.length);
          for (let r = 0; r < maxL; r++) {
            if (l1[r]) addT(list, l1[r], 18, y, 3.8);
            if (l2[r]) addT(list, l2[r], 108, y, 3.8);
            y += 4.8;
          }
        }
        y += 5;
      }
      vse.push(list);
    }

    // Бланк ответов
    const blank = [];
    addT(blank, `Бланк ответов: ${k.temaNazv}`, 14, 16, 5.6, { zhirno: true });
    addT(blank, 'Впишите букву верного ответа (А, Б, В или Г) в клетку рядом с номером вопроса.', 14, 24, 3.9);
    let y = 34;
    for (const vr of k.varianty) {
      addT(blank, `Вариант ${vr.nomer}`, 14, y, 4.4, { zhirno: true });
      y += 6;
      for (let i = 0; i < vr.zadaniya.length; i++) {
        const col = i % 5;
        const row = Math.floor(i / 5);
        const x = 14 + col * 36;
        const yy = y + row * 11;
        addT(blank, `${i + 1})`, x, yy + 4.5, 4.0, { zhirno: true });
        addL(blank, x + 8, yy + 5.5, x + 28, yy + 5.5, 0.3, '#444444');
      }
      y += Math.ceil(vr.zadaniya.length / 5) * 11 + 8;
    }
    vse.push(blank);

    // Лист ответов для учителя
    const otv = [];
    addT(otv, `Ответы: ${k.temaNazv}`, 14, 16, 5.6, { zhirno: true, c: '#b30062' });
    y = 28;
    for (const vr of k.varianty) {
      addT(otv, `Вариант ${vr.nomer}`, 14, y, 4.4, { zhirno: true, c: '#b30062' });
      y += 6;
      const korotko = vr.zadaniya.map((z) => `${z.nomer} – ${z.otvetBukva}`).join(';  ');
      for (const s of razbitStroku(korotko, 160, 4.0)) {
        addT(otv, s, 14, y, 4.0);
        y += 5.5;
      }
      y += 4;
    }
    vse.push(otv);
    return vse;
  }

  let shriftyCache = null;
  async function zagruzitShrifty() {
    if (shriftyCache) return shriftyCache;
    const [r1, r2] = await Promise.all([
      fetch('../../fonts/PTSans-Regular.ttf'),
      fetch('../../fonts/PTSans-Bold.ttf'),
    ]);
    if (!r1.ok || !r2.ok) throw new Error('Не удалось загрузить шрифты для PDF');
    shriftyCache = [new Uint8Array(await r1.arrayBuffer()), new Uint8Array(await r2.arrayBuffer())];
    return shriftyCache;
  }

  function obnovitPredprosmotrKontrolnoy() {
    const tema = $('tq-kr-tema')?.value || 'vse';
    const kol = Math.min(20, Math.max(5, Number($('tq-kr-kol')?.value || 5)));
    const vars = Math.min(4, Math.max(1, Number($('tq-kr-var')?.value || 2)));
    const k = sobratKontrolnuyu(tema, kol, vars, 1);
    const out = $('tq-kr-otvet');
    if (!out) return;
    out.innerHTML = `<p>Готово к печати: <b>${esc(k.temaNazv)}</b>, ${vars} вар., по ${sklonitVopros(kol)} в каждом. В PDF добавятся бланк ответов и ключ.</p>`;
  }

  $('tq-kr-tema')?.addEventListener('change', obnovitPredprosmotrKontrolnoy);
  $('tq-kr-kol')?.addEventListener('change', obnovitPredprosmotrKontrolnoy);
  $('tq-kr-var')?.addEventListener('change', obnovitPredprosmotrKontrolnoy);

  $('tq-kr-pdf')?.addEventListener('click', async () => {
    const st = $('tq-kr-status');
    const tema = $('tq-kr-tema')?.value || 'vse';
    const kol = Math.min(20, Math.max(5, Number($('tq-kr-kol')?.value || 5)));
    const vars = Math.min(4, Math.max(1, Number($('tq-kr-var')?.value || 2)));
    if (st) st.textContent = 'Собираю PDF...';
    try {
      const k = sobratKontrolnuyu(tema, kol, vars, Math.floor(Date.now() / 1000) % 1000 + 1);
      const vse = sobratListyPdf(k);
      const shrifty = await zagruzitShrifty();
      const bytes = await listyPdf(vse, shrifty, `Контрольная по обществознанию – ${k.temaNazv}`);
      savePdf(bytes, `kontrolnaya-obshchestvoznanie-${tema}.pdf`, $('tq-kr-pdf'));
      if (st) st.textContent = `PDF готов: ${vse.length} листов (варианты, бланк и ответы).`;
    } catch {
      if (st) st.textContent = 'Не получилось собрать PDF на этом устройстве. Попробуйте открыть страницу с сервера.';
    }
  });

  /* --- Помощник 3: На время (60 секунд) --- */
  let tmTimer = null;
  let tmOstalos = 60;
  let tmVerno = 0;
  let tmVsego = 0;
  let tmSpisok = [];
  let tmIdx = 0;

  function ostanovitTaymer() {
    if (tmTimer) {
      clearInterval(tmTimer);
      tmTimer = null;
    }
  }

  function narisovatVremya() {
    const out = $('tq-tm-pole');
    if (!out) return;
    if (tmOstalos <= 0 || tmIdx >= tmSpisok.length) {
      ostanovitTaymer();
      out.innerHTML = `<div class="testobsh-itog"><b>Время вышло.</b><br>Верных ответов: ${tmVerno} из ${tmVsego} (${sklonitBall(tmVerno)}).</div><div class="testobsh-actions"><button type="button" class="btn primary" id="tq-tm-again">Ещё минута</button></div>`;
      $('tq-tm-again')?.addEventListener('click', startVremya);
      return;
    }
    const q = tmSpisok[tmIdx];
    out.innerHTML = `
      <div class="testobsh-meta">
        <span class="testobsh-timer" id="tq-tm-left">${tmOstalos} с</span>
        <span>Верно: ${tmVerno} из ${tmVsego}</span>
      </div>
      <div class="testobsh-card">
        <p class="mr-fraza">${esc(q.v)}</p>
        <div class="testobsh-opts">
          ${q.var.map((t, j) => `<button type="button" class="btn" data-tq-tm-ans="${j}"><b>${BUKVY[j]}.</b> ${esc(t)}</button>`).join('')}
        </div>
      </div>
    `;
    out.querySelectorAll('[data-tq-tm-ans]').forEach((btn) => {
      btn.addEventListener('click', () => {
        tmVsego++;
        if (Number(btn.dataset.tqTmAns) === q.p) tmVerno++;
        tmIdx++;
        narisovatVremya();
      });
    });
  }

  function startVremya() {
    ostanovitTaymer();
    tmOstalos = 60;
    tmVerno = 0;
    tmVsego = 0;
    tmIdx = 0;
    tmSpisok = vybratVoprosy('vse', 80, (Math.floor(Date.now() / 1000) % 500) + 1);
    narisovatVremya();
    tmTimer = setInterval(() => {
      tmOstalos--;
      const el = $('tq-tm-left');
      if (el) el.textContent = `${tmOstalos} с`;
      if (tmOstalos <= 0) narisovatVremya();
    }, 1000);
  }
  $('tq-tm-start')?.addEventListener('click', startVremya);

  /* --- Помощник 4: Суждения А и Б --- */
  let szSpisok = vybratSuzhdeniya(10, 1);
  let szIdx = 0;
  let szVerno = 0;
  let szOtvet = null;

  function narisovatSuzh() {
    const out = $('tq-sz-pole');
    if (!out) return;
    if (szIdx >= szSpisok.length) {
      const o = otmetka(szVerno, szSpisok.length);
      out.innerHTML = `<div class="testobsh-itog"><b>Отметка: ${o.ball} – ${esc(o.slovom)}</b><br>Верно: ${szVerno} из ${szSpisok.length}.</div><div class="testobsh-actions"><button type="button" class="btn primary" id="tq-sz-new">Новая подборка</button></div>`;
      $('tq-sz-new')?.addEventListener('click', () => {
        szSpisok = vybratSuzhdeniya(10, (Math.floor(Date.now() / 1000) % 200) + 2);
        szIdx = 0;
        szVerno = 0;
        szOtvet = null;
        narisovatSuzh();
      });
      return;
    }
    const s = szSpisok[szIdx];
    const pokaz = szOtvet !== null;
    out.innerHTML = `
      <div class="testobsh-meta">
        <span>Пара ${szIdx + 1} из ${szSpisok.length}</span>
        <span>Верно: ${szVerno}</span>
      </div>
      <div class="testobsh-card">
        <div class="testobsh-suzh">
          <p><b>А.</b> ${esc(s.a)}</p>
          <p><b>Б.</b> ${esc(s.b)}</p>
        </div>
        <div class="testobsh-opts">
          ${s.var.map((t, j) => {
            let kl = 'btn';
            if (pokaz) {
              if (j === s.p) kl += ' testobsh-da';
              else if (j === szOtvet) kl += ' testobsh-net';
            }
            return `<button type="button" class="${kl}" data-tq-sz-ans="${j}"${pokaz ? ' disabled' : ''}>${j + 1}. ${esc(t)}</button>`;
          }).join('')}
        </div>
        <div class="testobsh-razbor"${pokaz ? '' : ' hidden'}>
          <b>${szOtvet === s.p ? 'Верно.' : `Неверно. Ответ: ${s.var[s.p]}.`}</b> ${esc(s.ob)}
        </div>
      </div>
      <div class="testobsh-actions">
        ${pokaz ? `<button type="button" class="btn primary" id="tq-sz-next">${szIdx + 1 < szSpisok.length ? 'Следующая пара' : 'Показать итог'}</button>` : ''}
      </div>
    `;
    out.querySelectorAll('[data-tq-sz-ans]').forEach((btn) => {
      btn.addEventListener('click', () => {
        szOtvet = Number(btn.dataset.tqSzAns);
        if (szOtvet === s.p) szVerno++;
        narisovatSuzh();
      });
    });
    $('tq-sz-next')?.addEventListener('click', () => {
      szIdx++;
      szOtvet = null;
      narisovatSuzh();
    });
  }

  /* Первый показ сразу при открытии */
  zapustitTest(vybratVoprosy('vse', 10, 1));
  obnovitPredprosmotrKontrolnoy();
  narisovatSuzh();
  $('testobsh').dataset.gotovo = '1';
}
