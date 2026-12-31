// Страница «Таблица сложения и вычитания до 20»: интерактивная таблица и тренажёр.
import { cellInfo, REZHIMY, seriya, tablica, VIDY } from './engine/tabslozh.js';
import { trenazher } from './engine/trenazher.js';
import { goal } from './stats.js';

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function init() {
  const root = document.getElementById('slozhenie');
  if (!root) return;

  let nachato = false;
  const nachali = () => { if (!nachato) { nachato = true; goal('play', { igra: 'tabslozh' }); } };

  let rezhim = 'do20';
  let selA = 7;
  let selB = 8;

  root.innerHTML = `<div class="sostav">
  <div class="ts-rejim" role="group" aria-label="Режим таблицы">
    ${REZHIMY.map(([k, name]) => `<button type="button" class="btn${k === rezhim ? ' primary' : ''}" data-rezhim="${k}" aria-pressed="${k === rezhim}">${name}</button>`).join(' ')}
  </div>
  <div class="ts-otvet sostav-otvet" id="ts-razbor" role="status" aria-live="polite"></div>
  <div class="ts-tabl-wrap" id="ts-tabl"></div>
</div>`;

  const razborEl = document.getElementById('ts-razbor');
  const tablEl = document.getElementById('ts-tabl');
  const btnRezhim = root.querySelectorAll('[data-rezhim]');
  const rows = tablica();

  function vidnaKletka(q) {
    if (rezhim === 'do10') return q.sum <= 10;
    if (rezhim === 'perehod') return q.perehod;
    return true;
  }

  function podsvetTablicu() {
    const html = `<table class="ts-tabl" aria-label="Таблица сложения от 1 до 10">
<thead><tr><th scope="col" class="ts-plus">+</th>${Array.from({ length: 10 }, (_, j) => `<th scope="col" class="${j + 1 === selB ? 'ts-os' : ''}">${j + 1}</th>`).join('')}</tr></thead>
<tbody>
${rows.map((r, i) => `<tr><th scope="row" class="${i + 1 === selA ? 'ts-os' : ''}">${i + 1}</th>${r.map((q) => {
      const active = vidnaKletka(q);
      const isSel = q.a === selA && q.b === selB;
      const isLine = !isSel && (q.a === selA || q.b === selB);
      const cls = [
        isSel ? 'ts-sel' : '',
        isLine ? 'ts-line' : '',
        q.perehod && active ? 'ts-per' : '',
        !active ? 'ts-skryt' : '',
      ].filter(Boolean).join(' ');
      return `<td class="${cls}"><button type="button" data-a="${q.a}" data-b="${q.b}"${active ? '' : ' tabindex="-1"'}${isSel ? ' aria-pressed="true"' : ' aria-pressed="false"'} aria-label="${q.a} плюс ${q.b} равно ${q.sum}">${q.sum}</button></td>`;
    }).join('')}</tr>`).join('')}
</tbody></table>`;
    tablEl.innerHTML = html;
  }

  function pokazatRazbor() {
    const info = cellInfo(selA, selB);
    const sostavStr = info.sostav.map(([x, y]) => `${x} + ${y}`).join(', ');
    const obratnyeStr = info.obratnye.map((s) => `<b>${s}</b>`).join(' и ');
    const perestanovkaStr = info.perestanovka ? ` · <b>${info.perestanovka}</b>` : '';
    const shagBlock = info.shagi
      ? `<p class="ts-shag">Переход через десяток: <b>${info.shagi.zapis}</b></p>`
      : `<p class="ts-shag">${info.sum <= 10 ? 'Это сложение до 10, переход через десяток не нужен.' : 'Одно из чисел равно 10 – просто прибавь единицы.'}</p>`;

    razborEl.innerHTML = `<p class="ts-primer"><b>${info.primer}</b>${perestanovkaStr}</p>
<p>Обратно (вычитание): ${obratnyeStr}</p>
<p>Состав числа ${info.sum}: ${sostavStr}.</p>
${shagBlock}`;
  }

  function obnovit() {
    btnRezhim.forEach((b) => {
      const da = b.dataset.rezhim === rezhim;
      b.classList.toggle('primary', da);
      b.setAttribute('aria-pressed', String(da));
    });
    if (rezhim === 'do10' && selA + selB > 10) {
      selA = 4;
      selB = 5;
    } else if (rezhim === 'perehod' && !rows[selA - 1][selB - 1].perehod) {
      selA = 7;
      selB = 8;
    }
    podsvetTablicu();
    pokazatRazbor();
  }

  root.addEventListener('click', (e) => {
    const rBtn = e.target.closest('[data-rezhim]');
    if (rBtn) {
      nachali();
      rezhim = rBtn.dataset.rezhim;
      obnovit();
      return;
    }
    const cell = e.target.closest('button[data-a]');
    if (cell) {
      nachali();
      selA = Number(cell.dataset.a);
      selB = Number(cell.dataset.b);
      if (rezhim === 'do10' && selA + selB > 10) rezhim = 'do20';
      if (rezhim === 'perehod' && !rows[selA - 1][selB - 1].perehod) rezhim = 'do20';
      obnovit();
    }
  });

  obnovit();

  // Тренажёр
  const trBox = document.getElementById('slozhenie-trenazher');
  if (trBox) {
    let seed = 1;
    trBox.innerHTML = `<div class="sostav">
  <div class="ts-tr-nastr">
    <label for="ts-vid">Задание
      <select id="ts-vid">${Object.entries(VIDY).map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join('')}</select>
    </label>
    <label class="ts-check"><input type="checkbox" id="ts-tolko-per"> Только с переходом через десяток</label>
  </div>
  <p class="hint" id="tr-schet"></p>
  <p class="ts-tr-pole" id="tr-pole"></p>
  <p id="tr-vopros"></p>
  <div class="sostav-knopki" id="tr-varianty"></div>
  <p id="tr-otvet" role="status"></p>
  <div id="tr-itog" hidden></div>
  <div class="sostav-knopki" id="tr-knopki"></div>
</div>`;

    const vidEl = document.getElementById('ts-vid');
    const perEl = document.getElementById('ts-tolko-per');
    const vzyat = () => seriya(vidEl.value, perEl.checked, seed++, 8);

    const novyy = trenazher({
      vzyat,
      nachali,
      shag: (d) => (d.k === 0 ? { pole: esc(d.q.pole), vopros: esc(d.q.vopros), v: d.q.v } : null),
      karta: (q) => `<p><b>${esc(q.pole)}</b> → <b>${esc(q.otvet)}</b></p><p>${esc(q.razbor)}</p>`,
      imya: (q) => `${esc(q.pole)} (${esc(q.otvet)})`,
    });

    vidEl.addEventListener('change', () => { nachali(); novyy(); });
    perEl.addEventListener('change', () => { nachali(); novyy(); });
  }

  root.dataset.gotovo = '1';
}

if (typeof document !== 'undefined') init();
