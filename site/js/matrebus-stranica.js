// Страница «Математические ребусы»: выбор вида и трудности, проверка по цифре,
// подсказка, «Другой ребус» и печать листа из шести заданий в PDF.
import { proveritOtvet, sostavitRebus, UROVNI, VIDY } from './engine/matrebus.js';
import { listyPoVyboru } from './engine/matrebus-list.js';
import { listyPdf } from './engine/list-pdf.js';
import { savePdf } from './save-pdf.js';
import { goal } from './stats.js';

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const op = (list, selected) => list.map(([v, t]) => `<option value="${esc(v)}"${String(v) === String(selected) ? ' selected' : ''}>${esc(t)}</option>`).join('');

let nachato = false;
const nachali = () => { if (!nachato) { nachato = true; goal('play', { igra: 'matrebus' }); } };

async function loadFonts() {
  const get = async (name) => new Uint8Array(await (await fetch(`../../fonts/${name}`)).arrayBuffer());
  return Promise.all([get('PTSans-Regular.ttf'), get('PTSans-Bold.ttf')]);
}

function renderZadanie(r) {
  if (r.vid === 'slova') {
    const lhs = r.slova.slice(0, -1);
    const rhs = r.slova.at(-1);
    const rows = lhs.map((w, i) => (i === 0 ? `<div>${esc(w)}</div>` : `<div class="mr-stolbik-op"><span>${esc(r.op)}</span><span>${esc(w)}</span></div>`)).join('');
    return `<div class="mr-stolbik">${rows}<div class="mr-stolbik-sum">${esc(rhs)}</div></div><p class="mr-opis">Одинаковые буквы означают одинаковые цифры.${r.klassika ? ' Это классический ребус с одним решением.' : ''}</p>`;
  }
  if (r.vid === 'zvezdy') {
    return `<div class="mr-stolbik"><div>${esc(r.aMask)}</div><div class="mr-stolbik-op"><span>${r.op === '·' ? '×' : esc(r.op)}</span><span>${esc(r.bMask)}</span></div><div class="mr-stolbik-sum">${esc(r.rMask)}</div></div><p class="mr-opis">Восстановите цифры вместо звёздочек (*).</p>`;
  }
  if (r.vid === 'znaki') {
    return `<div class="mr-znaki-expr">${esc(r.chisla.join(' □ '))} = ${esc(r.target)}</div><p class="mr-opis">${r.skobki ? 'Расставьте знаки +, −, ·, : и скобки.' : 'Расставьте знаки +, −, · или : вместо квадратиков.'}</p>`;
  }
  if (r.vid === 'kvadrat') {
    let holeIdx = 0;
    const cells = r.setka.map((v) => (v === null
      ? `<input type="text" inputmode="numeric" maxlength="2" data-k="${holeIdx++}" aria-label="Пустая клетка квадрата">`
      : `<span>${esc(v)}</span>`)).join('');
    return `<p class="mr-opis">Сумма каждой строки, столбца и диагонали равна <b>${esc(r.summa)}</b>.</p><div class="mr-kvadrat">${cells}</div>`;
  }
  if (r.vid === 'piramida') {
    let holeIdx = 0;
    const rows = r.ryady.map((row) => `<div class="mr-piramida-row">${row.map((v) => (v === null
      ? `<input type="text" inputmode="numeric" maxlength="3" data-k="${holeIdx++}" aria-label="Пустая клетка пирамиды">`
      : `<span>${esc(v)}</span>`)).join('')}</div>`).join('');
    return `<p class="mr-opis">Каждая верхняя клетка равна сумме двух клеток прямо под ней.</p><div class="mr-piramida">${rows}</div>`;
  }
  if (r.vid === 'kartinki') {
    const fMap = Object.fromEntries(r.figury.map((f) => [f.id, f]));
    const rows = r.uravneniya.map((eq) => {
      const parts = eq.chleni.map((id, i) => {
        const f = fMap[id];
        const svg = `<span class="mr-fig" title="${esc(f.imya)}"><svg viewBox="0 0 28 28" width="28" height="28" aria-label="${esc(f.imya)}">${f.svg}</svg></span>`;
        return i < eq.znaki.length ? `${svg}<span>${esc(eq.znaki[i])}</span>` : svg;
      }).join('');
      return `<div class="mr-uravn">${parts}<span>= ${esc(eq.summa)}</span></div>`;
    }).join('');
    return `<div class="mr-kartinki">${rows}</div><p class="mr-opis">Найдите, какое число прячется за каждой фигурой.</p>`;
  }
  return '';
}

function renderPolya(r) {
  if (r.vid === 'slova') {
    return `<div class="mr-pole-otvet">${r.bukvy.map((b) => `<label>${esc(b)}<input type="text" inputmode="numeric" maxlength="1" data-k="${esc(b)}" aria-label="Цифра для буквы ${esc(b)}"></label>`).join('')}</div>`;
  }
  if (r.vid === 'zvezdy') {
    return `<div class="mr-pole-otvet">${r.digits.map((_, i) => `<label>*${i + 1}<input type="text" inputmode="numeric" maxlength="1" data-k="${i}" aria-label="Звёздочка ${i + 1}"></label>`).join('')}</div>`;
  }
  if (r.vid === 'znaki') {
    return `<div class="mr-expr-wrap"><label>Ваше выражение<input type="text" id="mr-expr" placeholder="Например: ${esc(r.chisla.join(' + '))}" autocomplete="off"></label></div>`;
  }
  if (r.vid === 'kartinki') {
    return `<div class="mr-pole-otvet">${r.figury.map((f) => `<label><span class="mr-fig"><svg viewBox="0 0 28 28" width="26" height="26" aria-label="${esc(f.imya)}">${f.svg}</svg></span>${esc(f.imya)}<input type="text" inputmode="numeric" maxlength="2" data-k="${esc(f.id)}" aria-label="Число для фигуры ${esc(f.imya)}"></label>`).join('')}</div>`;
  }
  return '';
}

function zapusk() {
  const root = document.getElementById('matrebus');
  if (!root) return;

  root.innerHTML = `<div class="sostav">
  <div class="mr-vybor">
    <label>Вид ребуса <select id="mr-vid">${op(VIDY.map((v) => [v.id, v.nazvanie]), 'slova')}</select></label>
    <label>Трудность <select id="mr-uroven">${op(UROVNI.map((u) => [u.id, `${u.nazvanie} (${u.klass})`]), 2)}</select></label>
  </div>
  <div id="mr-scena"></div>
  <div id="mr-polya"></div>
  <output id="mr-otvet" class="sostav-otvet" role="status"></output>
  <p id="mr-podskazka" class="mr-podskazka" hidden></p>
  <p class="sostav-knopki">
    <button type="button" class="btn" id="mr-podskazka-btn">Подсказка</button>
    <button type="button" class="btn" id="mr-drugoy">Другой ребус</button>
    <button type="button" class="btn primary" id="mr-list-pdf">Лист из 6 заданий (PDF)</button>
  </p>
  <p class="hint" id="mr-pdf-status" role="status"></p>
</div>`;

  const $ = (id) => document.getElementById(id);
  let seed = 1;
  let current = null;

  function pokazat() {
    const vid = $('mr-vid').value;
    const uroven = Number($('mr-uroven').value);
    current = sostavitRebus(vid, uroven, seed);
    $('mr-scena').innerHTML = `<div class="mr-zadanie">${renderZadanie(current)}</div>`;
    $('mr-polya').innerHTML = renderPolya(current);
    $('mr-podskazka').hidden = true;
    $('mr-podskazka').textContent = current.podskazka;
    $('mr-otvet').textContent = `${vid === 'znaki' ? 'Впишите выражение со знаками' : 'Вводите цифры'} – проверка сработает сразу. В этом задании ровно одно решение.`;
  }

  function proverit() {
    if (!current) return;
    nachali();
    let vvod = {};
    if (current.vid === 'znaki') {
      vvod = { expr: $('mr-expr')?.value || '' };
    } else {
      const inputs = root.querySelectorAll('[data-k]');
      inputs.forEach((inp) => { vvod[inp.dataset.k] = inp.value; });
    }
    const res = proveritOtvet(current, vvod);

    if (current.vid === 'znaki') {
      if (!vvod.expr.trim()) {
        $('mr-otvet').textContent = 'Введите выражение со знаками действий.';
        return;
      }
      if (res.ok) {
        $('mr-otvet').innerHTML = `<span class="mr-stat-ok">Верно!</span> ${esc(vvod.expr)} = ${esc(current.target)}.`;
      } else {
        $('mr-otvet').innerHTML = `<span class="mr-stat-err">Пока не сходится.</span> ${esc(typeof res.detali === 'string' ? res.detali : 'Проверьте знаки и скобки.')}`;
      }
      return;
    }

    const inputs = root.querySelectorAll('[data-k]');
    let filled = 0;
    inputs.forEach((inp) => {
      const k = inp.dataset.k;
      const st = Array.isArray(res.detali) ? res.detali[Number(k)] : res.detali?.[k];
      inp.classList.remove('mr-ok', 'mr-err');
      if (st === true) { inp.classList.add('mr-ok'); filled++; }
      else if (st === false) { inp.classList.add('mr-err'); filled++; }
    });

    if (filled === 0) {
      $('mr-otvet').textContent = 'Вводите цифры – проверка сработает сразу.';
    } else if (res.ok) {
      $('mr-otvet').innerHTML = `<span class="mr-stat-ok">Верно!</span> ${esc(current.otvet)}.`;
    } else {
      $('mr-otvet').innerHTML = `Верных цифр: <b>${res.verno} из ${res.vsego}</b>. Зелёные клетки – правильно, розовые – проверьте ещё раз.`;
    }
  }

  $('mr-vid').addEventListener('change', () => { nachali(); seed = 1; pokazat(); });
  $('mr-uroven').addEventListener('change', () => { nachali(); seed = 1; pokazat(); });
  $('mr-drugoy').addEventListener('click', () => { nachali(); seed += 1; pokazat(); });
  $('mr-podskazka-btn').addEventListener('click', () => {
    nachali();
    $('mr-podskazka').hidden = !$('mr-podskazka').hidden;
  });

  root.addEventListener('input', (e) => {
    if (e.target.matches('[data-k], #mr-expr')) proverit();
  });

  $('mr-list-pdf').addEventListener('click', async () => {
    nachali();
    const st = $('mr-pdf-status');
    st.textContent = 'Собираем PDF из 2 листов (задания и ответы)…';
    try {
      const vid = $('mr-vid').value;
      const uroven = Number($('mr-uroven').value);
      const vse = listyPoVyboru(vid, uroven, seed);
      const shrifty = await loadFonts();
      const bytes = await listyPdf(vse, shrifty, `Математические ребусы – ${vid}`);
      savePdf(bytes, `mat-rebusy-${vid}-ur${uroven}.pdf`, $('mr-list-pdf'));
      st.textContent = 'Готово: 2 листа А4 (задания и ответы).';
    } catch {
      st.textContent = 'Не удалось собрать PDF. Попробуйте скачать готовый лист ниже.';
    }
  });

  pokazat();
  root.dataset.gotovo = '1';
}

if (typeof document !== 'undefined') {
  zapusk();
}
