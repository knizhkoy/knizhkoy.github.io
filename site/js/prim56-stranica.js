// Страница примеров для 5 и 6 классов: генератор листов, PDF с ответами и ходом решения, «Решать на экране».
import {
  fmtNum,
  kHtml,
  naVy,
  otvetPrefiks,
  prim56ListyPdf,
  proveritOtvet,
  sgenerirovat,
  skl,
  temaPoId,
  trenazher10,
  znakPosle,
} from './engine/prim56.js';
import { savePdf } from './save-pdf.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('prim56');
if (root) {
  const klass = Number(root.dataset.klass) === 6 ? 6 : 5;
  const el = (id) => document.getElementById(`pv-${id}`);
  const esc = (s) =>
    String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  let partiya = 201 + klass * 23;
  let tekList = null;

  let shriftyCache = null;
  async function loadShrifty() {
    if (shriftyCache) return shriftyCache;
    const [r1, r2] = await Promise.all([
      fetch('../../fonts/PTSans-Regular.ttf'),
      fetch('../../fonts/PTSans-Bold.ttf'),
    ]);
    if (!r1.ok || !r2.ok) throw new Error('Не удалось загрузить шрифты для PDF.');
    const [b1, b2] = await Promise.all([r1.arrayBuffer(), r2.arrayBuffer()]);
    shriftyCache = [new Uint8Array(b1), new Uint8Array(b2)];
    return shriftyCache;
  }

  function risovatList() {
    const tema = el('tema').value;
    const trudnost = el('trud').value;
    const skolko = Number(el('skolko').value) || 12;
    const kol = Number(el('kol').value) === 3 ? 3 : 2;

    tekList = sgenerirovat({ klass, tema, trudnost, skolko, seed: partiya });
    el('partiya').textContent = `Номер партии: ${tekList.seed}`;

    const gridClass = kol === 3 ? 'prkv-list prkv-tri' : 'prkv-list prkv-dva';
    const itemsHtml = tekList.items
      .map((p) => `<div class="prkv-item"><span class="prkv-num">${p.id})</span> <span class="prkv-expr">${naVy(p.html)}${znakPosle(p)}</span><span class="prkv-line"></span></div>`)
      .join('');

    const otvHtml = tekList.items
      .map((p) => {
        const steps = `<div class="prkv-shagi">${p.steps.map((s) => kHtml(s)).join('; ')}</div>`;
        return `<li>${naVy(p.html)} <span class="prkv-otv">${otvetPrefiks(p)}${p.otvetHtml}</span>${steps}</li>`;
      })
      .join('');

    el('preview').innerHTML =
      `<p class="prkv-opis"><b>${esc(tekList.temaNazv)}.</b> ${esc(tekList.opis)}.</p>` +
      `<div class="${gridClass}">${itemsHtml}</div>` +
      `<details class="prkv-det"><summary>Показать ответы и ход решения к этому листу</summary><ol class="prkv-otv-spisok">${otvHtml}</ol></details>`;

    const temaObj = temaPoId(klass, tema);
    el('pdf-status').textContent = `Готово: ${tekList.items.length} ${skl(tekList.items.length, 'задание', 'задания', 'заданий')}, ${temaObj.nazv.toLowerCase()}.`;
  }

  async function sobratPdf(otvety) {
    if (!tekList) risovatList();
    schitaem('prim56');
    const st = el('pdf-status');
    const btn = otvety ? el('pdf-otv') : el('pdf');
    const list = tekList;
    btn.disabled = true;
    st.textContent = otvety ? 'Собираю лист ответов в PDF…' : 'Собираю лист заданий в PDF…';
    try {
      const [shrifty, { listyPdf }] = await Promise.all([loadShrifty(), import('./engine/list-pdf.js')]);
      const vse = prim56ListyPdf(list, {
        imya: el('imya').value.trim(),
        dataStr: el('data').value.trim(),
        stolbikov: Number(el('kol').value) === 3 ? 3 : 2,
        otvety,
      });
      const nazv = `${klass} класс – ${list.temaNazv}${otvety ? ' (ответы)' : ''}`;
      const bytes = await listyPdf(vse, shrifty, nazv);
      await savePdf(bytes, `primery-${klass}-klass-${list.tema}-${otvety ? 'otvety' : 'list'}.pdf`, btn);
      st.textContent = otvety ? 'Лист ответов готов.' : 'Лист заданий готов.';
    } catch (e) {
      st.textContent = `Не удалось собрать PDF: ${e.message}`;
    } finally {
      btn.disabled = false;
    }
  }

  el('novyy').onclick = () => {
    schitaem('prim56');
    partiya += 1;
    risovatList();
  };
  el('pdf').onclick = () => sobratPdf(false);
  el('pdf-otv').onclick = () => sobratPdf(true);

  ['tema', 'trud', 'skolko', 'kol'].forEach((id) => {
    el(id).onchange = () => {
      schitaem('prim56');
      risovatList();
    };
  });

  /* ---------- Решать на экране ---------- */
  let trItems = [];
  let trIdx = 0;
  let trVerno = 0;
  let trOshibki = [];
  let trAnswered = false;
  let trSeed = 600 + klass * 37;
  let timerId = null;
  let sec = 0;

  function stopTimer() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function pokazatVremya() {
    el('vremya').textContent = `Время: ${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
  }

  function startTimer() {
    stopTimer();
    if (!el('taymer').checked) {
      el('vremya').textContent = '';
      return;
    }
    pokazatVremya();
    timerId = setInterval(() => {
      sec += 1;
      pokazatVremya();
    }, 1000);
  }

  function nachatTren() {
    trSeed += 1;
    trItems = trenazher10(klass, trSeed);
    trIdx = 0;
    trVerno = 0;
    trOshibki = [];
    sec = 0;
    el('tr-itog').innerHTML = '';
    el('tr-itog').hidden = true;
    el('tr-pole').hidden = false;
    pokazatPrimer();
    startTimer();
  }

  function pokazatPrimer() {
    trAnswered = false;
    const p = trItems[trIdx];
    el('tr-schet').textContent = `Задание ${trIdx + 1} из ${trItems.length}`;
    el('tr-tema').textContent = p.temaNazv;
    el('tr-vopros').innerHTML = naVy(p.html);
    el('tr-otv').value = '';
    el('tr-otv').disabled = false;
    el('tr-msg').textContent = '';
    el('tr-msg').className = 'prkv-msg';
    el('tr-hint').textContent = '';
    el('tr-hint').hidden = true;
    el('tr-razbor').innerHTML = '';
    el('tr-razbor').hidden = true;
    el('tr-prov').hidden = false;
    el('tr-dalshe').hidden = true;
  }

  function proverit() {
    if (trAnswered) {
      dalshe();
      return;
    }
    schitaem('prim56');
    const p = trItems[trIdx];
    const r = proveritOtvet(p, el('tr-otv').value);
    el('tr-msg').textContent = r.msg;
    el('tr-msg').className = r.verno ? 'prkv-msg prkv-da' : 'prkv-msg prkv-net';
    if (r.pusto) return;
    trAnswered = true;
    el('tr-otv').disabled = true;
    if (r.verno) trVerno += 1;
    else trOshibki.push(p.temaNazv);
    const stepsHtml = `<ol class="prkv-razbor-spisok">${p.steps.map((st) => `<li>${kHtml(st.replace(/^\d\) /, ''))}</li>`).join('')}</ol>`;
    el('tr-razbor').innerHTML = `<p><b>Ответ:</b> ${p.approx ? '≈ ' : ''}${p.otvetHtml}</p>${stepsHtml}`;
    el('tr-razbor').hidden = false;
    el('tr-prov').hidden = true;
    el('tr-dalshe').hidden = false;
    el('tr-dalshe').textContent = trIdx + 1 < trItems.length ? 'Следующее задание' : 'Показать итог';
  }

  function dalshe() {
    if (trIdx + 1 < trItems.length) {
      trIdx += 1;
      pokazatPrimer();
    } else {
      stopTimer();
      el('tr-pole').hidden = true;
      const povtor = [...new Set(trOshibki)];
      const vremyaTxt = el('taymer').checked ? ` Время: ${fmtNum(sec)} ${skl(sec, 'секунда', 'секунды', 'секунд')}.` : '';
      el('tr-itog').innerHTML =
        `<p class="sk-itogo">Верно решено: <b>${trVerno}</b> из ${trItems.length}.${vremyaTxt}</p>` +
        (povtor.length
          ? `<p>Стоит повторить темы:</p><ul>${povtor.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`
          : '<p>Все десять заданий решены без ошибок. Можно переходить к следующему листу.</p>') +
        `<p><button type="button" class="btn primary" id="pv-tr-snova">Решить ещё 10</button></p>`;
      el('tr-itog').hidden = false;
      el('tr-snova').onclick = () => {
        schitaem('prim56');
        nachatTren();
      };
    }
  }

  el('tr-form').addEventListener('submit', (e) => {
    e.preventDefault();
    proverit();
  });
  el('tr-hint-btn').onclick = () => {
    el('tr-hint').textContent = trItems[trIdx].hint;
    el('tr-hint').hidden = false;
  };
  el('tr-dalshe').onclick = dalshe;
  el('tr-new').onclick = () => {
    schitaem('prim56');
    nachatTren();
  };
  el('taymer').onchange = () => {
    if (el('taymer').checked && !el('tr-pole').hidden) startTimer();
    else {
      stopTimer();
      el('vremya').textContent = '';
    }
  };

  // Инициализация
  risovatList();
  trItems = trenazher10(klass, trSeed);
  pokazatPrimer();

  gotovo('prim56');
}
