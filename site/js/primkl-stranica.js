// Страница примеров для 2, 3 и 4 классов: генератор листов, PDF с ответами, «Решать на экране».
import {
  fmtNum,
  primklListyPdf,
  proveritOtvet,
  sgenerirovat,
  skl,
  temaPoId,
  trenazher10,
} from './engine/primkl.js';
import { listyPdf } from './engine/list-pdf.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('primkl');
if (root) {
  const klass = Number(root.dataset.klass) || 2;
  const el = (id) => document.getElementById(`pk-${id}`);
  const esc = (s) =>
    String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  let partiya = 101 + klass * 17;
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

  function skachat(bytes, imyaFayla) {
    const blob = new Blob([bytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = imyaFayla;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function risovatList() {
    const tema = el('tema').value;
    const trudnost = el('trud').value;
    const skolko = Number(el('skolko').value) || 12;
    const kol = Number(el('kol').value) === 3 ? 3 : 2;
    const vid = el('vid').value;

    tekList = sgenerirovat({ klass, tema, trudnost, skolko, seed: partiya });
    el('partiya').textContent = `Партия ${tekList.seed}`;

    const gridClass = kol === 3 ? 'prkl-list prkl-tri' : 'prkl-list prkl-dva';
    const itemsHtml = tekList.items
      .map(
        (p) =>
          `<div class="prkl-item"><span class="prkl-num">${p.id})</span> <span class="prkl-expr">${esc(p.text)} =</span>` +
          (vid === 'stolbik' && p.a !== undefined ? '<span class="prkl-tag">в столбик</span>' : '<span class="prkl-line"></span>') +
          `</div>`,
      )
      .join('');

    const otvHtml = tekList.items
      .map((p) => `<li><b>${p.id})</b> ${esc(p.text)} = <span class="prkl-otv">${esc(p.otvetStr)}</span></li>`)
      .join('');

    el('preview').innerHTML =
      `<p class="prkl-opis"><b>${esc(tekList.temaNazv)}.</b> ${esc(tekList.podsk)}.</p>` +
      `<div class="${gridClass}">${itemsHtml}</div>` +
      `<details class="prkl-det"><summary>Показать ответы к этому листу</summary><ol class="prkl-otv-spisok">${otvHtml}</ol></details>`;

    const temaObj = temaPoId(klass, tema);
    if (el('pdf-status')) el('pdf-status').textContent = `Готово: ${tekList.items.length} ${skl(tekList.items.length, 'пример', 'примера', 'примеров')}, ${esc(temaObj.nazv.toLowerCase())}.`;
  }

  async function sobratPdf(otvety) {
    if (!tekList) risovatList();
    schitaem('primkl');
    const st = el('pdf-status');
    const btn = otvety ? el('pdf-otv') : el('pdf');
    btn.disabled = true;
    st.textContent = otvety ? 'Собираю лист ответов в PDF…' : 'Собираю лист заданий в PDF…';
    try {
      const shrifty = await loadShrifty();
      const vse = primklListyPdf(tekList, {
        imya: el('imya').value.trim(),
        dataStr: el('data').value.trim(),
        stolbikov: Number(el('kol').value) === 3 ? 3 : 2,
        zapis: el('vid').value,
        otvety,
      });
      const nazv = `${klass} класс – ${tekList.temaNazv}${otvety ? ' (ответы)' : ''}`;
      const bytes = await listyPdf(vse, shrifty, nazv);
      skachat(bytes, `primery-${klass}-klass-${tekList.tema}-${otvety ? 'otvety' : 'list'}.pdf`);
      st.textContent = otvety ? 'Лист ответов скачан.' : 'Лист заданий скачан.';
    } catch (e) {
      st.textContent = `Не удалось собрать PDF: ${e.message}`;
    } finally {
      btn.disabled = false;
    }
  }

  el('novyy').onclick = () => {
    schitaem('primkl');
    partiya += 1;
    risovatList();
  };
  el('pdf').onclick = () => sobratPdf(false);
  el('pdf-otv').onclick = () => sobratPdf(true);

  ['tema', 'trud', 'skolko', 'kol', 'vid'].forEach((id) => {
    el(id).onchange = () => {
      schitaem('primkl');
      risovatList();
    };
  });

  /* ---------- Решать на экране ---------- */
  let trItems = [];
  let trIdx = 0;
  let trVerno = 0;
  let trOshibki = [];
  let trAnswered = false;
  let trSeed = 500 + klass * 29;
  let timerId = null;
  let sec = 0;

  function stopTimer() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function startTimer() {
    stopTimer();
    if (!el('taymer').checked) {
      el('vremya').textContent = '';
      return;
    }
    timerId = setInterval(() => {
      sec += 1;
      const m = Math.floor(sec / 60);
      const s = String(sec % 60).padStart(2, '0');
      el('vremya').textContent = `Время: ${m}:${s}`;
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
    el('tr-schet').textContent = `Пример ${trIdx + 1} из ${trItems.length}`;
    el('tr-tema').textContent = p.temaNazv;
    el('tr-vopros').textContent = p.ostatok !== null ? `${p.text} = ? (частное и остаток)` : `${p.text} = ?`;
    el('tr-otv').value = '';
    el('tr-otv').disabled = false;
    el('tr-otv').focus();
    el('tr-msg').textContent = '';
    el('tr-msg').className = 'prkl-msg';
    el('tr-prov').hidden = false;
    el('tr-dalshe').hidden = true;
  }

  function proverit() {
    if (trAnswered) {
      dalshe();
      return;
    }
    schitaem('primkl');
    const p = trItems[trIdx];
    const r = proveritOtvet(p, el('tr-otv').value);
    if (r.pusto) {
      el('tr-msg').textContent = r.msg;
      el('tr-msg').className = 'prkl-msg prkl-net';
      return;
    }
    trAnswered = true;
    el('tr-otv').disabled = true;
    if (r.verno) {
      trVerno += 1;
      el('tr-msg').textContent = `${r.msg} ${r.explain}`;
      el('tr-msg').className = 'prkl-msg prkl-da';
    } else {
      trOshibki.push(p.temaNazv);
      el('tr-msg').textContent = `${r.msg} ${r.explain}`;
      el('tr-msg').className = 'prkl-msg prkl-net';
    }
    el('tr-prov').hidden = true;
    el('tr-dalshe').hidden = false;
    el('tr-dalshe').textContent = trIdx + 1 < trItems.length ? 'Следующий пример' : 'Показать итог';
  }

  function dalshe() {
    if (trIdx + 1 < trItems.length) {
      trIdx += 1;
      pokazatPrimer();
    } else {
      stopTimer();
      el('tr-pole').hidden = true;
      const povtor = [...new Set(trOshibki)];
      const vremyaTxt = el('taymer').checked ? ` Затрачено времени: ${fmtNum(sec)} сек.` : '';
      el('tr-itog').innerHTML =
        `<p class="sk-itogo">Верно решено: <b>${trVerno}</b> из ${trItems.length}.${vremyaTxt}</p>` +
        (povtor.length
          ? `<p>Стоит повторить темы:</p><ul>${povtor.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`
          : '<p>Все десять примеров решены без ошибок. Можно переходить к уровню посложнее.</p>') +
        `<p><button type="button" class="btn primary" id="pk-tr-snova">Решить ещё 10</button></p>`;
      el('tr-itog').hidden = false;
      el('tr-snova').onclick = () => {
        schitaem('primkl');
        nachatTren();
      };
    }
  }

  el('tr-form').addEventListener('submit', (e) => {
    e.preventDefault();
    proverit();
  });
  el('tr-dalshe').onclick = dalshe;
  el('tr-new').onclick = () => {
    schitaem('primkl');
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
  el('tr-schet').textContent = `Пример 1 из ${trItems.length}`;
  el('tr-tema').textContent = trItems[0].temaNazv;
  el('tr-vopros').textContent = trItems[0].ostatok !== null ? `${trItems[0].text} = ? (частное и остаток)` : `${trItems[0].text} = ?`;
  el('tr-dalshe').hidden = true;
  el('tr-itog').hidden = true;

  gotovo('primkl');
}
