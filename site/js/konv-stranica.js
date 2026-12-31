// Конвертер единиц измерения: быстрый перевод, размеры на глаз, таблица с PDF, тренажёр.
import {
  KAT,
  ED_BY_KAT,
  ED_MAP,
  TRENAZHER,
  convertUnit,
  convertAllInCategory,
  parseQuery,
  compareVisual,
  edPriChisle,
  buildTable,
  formatKonv,
} from './engine/konv.js';
import { chislo, esc } from './engine/schet.js';
import { trenazher } from './engine/trenazher.js';

let goal = () => {};
let started = false;
const nachali = () => {
  if (!started) {
    started = true;
    goal('play', { igra: 'konverter-edinic' });
  }
};

const $ = (id) => document.getElementById(id);
const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

function fillUnitSelect(sel, katId, selectedId) {
  const list = ED_BY_KAT.get(katId) || [];
  sel.innerHTML = list
    .map((u) => `<option value="${esc(u.id)}"${u.id === selectedId ? ' selected' : ''}>${u.s === u.n ? esc(u.s) : `${esc(u.s)} (${esc(u.n)})`}</option>`)
    .join('');
}

function renderAllTable(valFrac, fromId) {
  const rows = convertAllInCategory(valFrac, fromId, 10);
  if (!rows.length) return '';
  const body = rows
    .filter((r) => r.ok)
    .map((r) => `<tr><td>${esc(r.unit.n)}${r.unit.n === r.unit.s ? '' : ` (${esc(r.unit.s)})`}</td><td>${r.exact ? '=' : '≈'} ${esc(r.text)}</td></tr>`)
    .join('');
  return `<details class="kv-vse-det"><summary>Та же величина во всех единицах вида (${rows.length})</summary><div class="kv-tabl-ob"><table class="sheets kv-tabl"><thead><tr><th>Единица</th><th>Значение</th></tr></thead><tbody>${body}</tbody></table></div></details>`;
}

function renderResult(res, valFrac) {
  if (!res.ok) {
    return `<p class="kv-oshibka">${esc(res.error)}</p>`;
  }
  const inText = formatKonv(valFrac, 12).text;
  const zn = res.exact ? '=' : '≈';
  const note = res.exact
    ? 'Точное значение по определению единицы.'
    : 'Округлённое значение (до 12 значащих цифр).';
  return (
    `<p class="kv-itog">${esc(inText)} ${esc(edPriChisle(inText, res.from.s))} ${zn} <b>${esc(res.text)}</b> ${esc(edPriChisle(res.text, res.to.s))}</p>` +
    `<p class="kv-podskazka">${esc(note)}</p>` +
    renderAllTable(valFrac, res.from.id)
  );
}

function renderVisual(valFrac, fromId) {
  const items = compareVisual(valFrac, fromId);
  if (!items.length) {
    return '<p class="kv-podskazka">Для этого вида или числа ориентиры не подобраны. Попробуйте длину, площадь, объём, массу, скорость или давление.</p>';
  }
  return `<ul class="kv-spisok-glaz">${items.map((x) => `<li>${esc(x.desc)}</li>`).join('')}</ul>`;
}

// Сборка PDF для помощника 3 «Таблица».
async function makeTablePdf(rows, fromU, toU) {
  const { listyPdf } = await import('./engine/list-pdf.js');
  const { shrift } = await import('./engine/holst.js');
  const fonts = await Promise.all([shrift('Regular'), shrift('Bold')]);
  const title = `Таблица перевода: ${fromU.s} в ${toU.s}`;
  const perPage = 25;
  const pages = [];
  for (let p = 0; p < rows.length; p += perPage) {
    const chunk = rows.slice(p, p + perPage);
    const items = [];
    items.push({ t: title, x: 105, y: 18, size: 6.2, zhirno: true });
    items.push({ t: `${fromU.n} → ${toU.n}`, x: 105, y: 25, size: 4.1, c: '#444444' });
    let y = 34;
    const h = 9.4;
    // Шапка
    items.push({ d: `M18 ${y}h174v${h}h-174Z`, m: [0, 0, 1], fill: '#ffe27a', stroke: '#222222', lw: 0.4 });
    items.push({ t: fromU.s, x: 61, y: y + 6.2, size: 4.4, zhirno: true });
    items.push({ t: toU.s, x: 148, y: y + 6.2, size: 4.4, zhirno: true });
    items.push({ d: `M105 ${y}V${y + h}`, m: [0, 0, 1], stroke: '#222222', lw: 0.35 });
    y += h;
    chunk.forEach((r, idx) => {
      if (idx % 2 === 1) {
        items.push({ d: `M18 ${y}h174v${h}h-174Z`, m: [0, 0, 1], fill: '#f6f3e8' });
      }
      items.push({ d: `M18 ${y}h174v${h}h-174Z`, m: [0, 0, 1], fill: 'none', stroke: '#444444', lw: 0.25 });
      items.push({ d: `M105 ${y}V${y + h}`, m: [0, 0, 1], stroke: '#444444', lw: 0.25 });
      items.push({ t: `${r.x} ${edPriChisle(r.x, fromU.s)}`, x: 61, y: y + 6.2, size: 4.2 });
      items.push({ t: `${r.exact ? '=' : '≈'} ${r.y} ${edPriChisle(r.y, toU.s)}`, x: 148, y: y + 6.2, size: 4.2, zhirno: true, c: '#b30062' });
      y += h;
    });
    pages.push(items);
  }
  return listyPdf(pages, fonts, title);
}

function init(root) {
  const katSel = $('kv-kat');
  const valIn = $('kv-val');
  const fromSel = $('kv-from');
  const toSel = $('kv-to');
  const swapBtn = $('kv-swap');
  const queryIn = $('kv-zapros');
  const outBox = $('kv-otvet');
  const glazBox = $('kv-glaz-otvet');

  const tKat = $('kv-t-kat');
  const tFrom = $('kv-t-from');
  const tTo = $('kv-t-to');
  const tStep = $('kv-t-step');
  const tOut = $('kv-t-otvet');
  const pdfBtn = $('kv-pdf');
  const pdfNote = $('kv-pdf-note');

  if (!katSel || !valIn || !fromSel || !toSel || !outBox) return;

  // Заполняем списки видов
  const katOpts = KAT.map((k) => `<option value="${esc(k.id)}">${esc(k.n)}</option>`).join('');
  katSel.innerHTML = katOpts;
  tKat.innerHTML = katOpts;

  // Начальный понятный пример: 5 футов в см
  katSel.value = 'dlina';
  fillUnitSelect(fromSel, 'dlina', 'ft');
  fillUnitSelect(toSel, 'dlina', 'cm');
  valIn.value = '5';
  if (queryIn) queryIn.value = '5 футов в см';

  function updateFromFields(silent = false) {
    const valFrac = chislo(valIn.value);
    if (!valFrac) {
      outBox.innerHTML = valIn.value.trim()
        ? '<p class="kv-oshibka">Не удалось понять число. Пишите цифры, запятую или дробь (например: 2,5 или 1/2).</p>'
        : '<p class="kv-podskazka">Введите число для перевода.</p>';
      if (glazBox) glazBox.innerHTML = '';
      return;
    }
    const res = convertUnit(valFrac, fromSel.value, toSel.value, 12);
    outBox.innerHTML = renderResult(res, valFrac);
    if (glazBox) glazBox.innerHTML = renderVisual(valFrac, fromSel.value);
    if (!silent) nachali();
  }

  function updateFromQuery() {
    const q = queryIn.value.trim();
    if (!q) return;
    const p = parseQuery(q);
    if (!p.ok) {
      outBox.innerHTML = `<p class="kv-oshibka">${esc(p.error)}</p>`;
      return;
    }
    katSel.value = p.from.c;
    fillUnitSelect(fromSel, p.from.c, p.from.id);
    fillUnitSelect(toSel, p.to.c, p.to.id);
    valIn.value = p.rawNum;
    const res = convertUnit(p.value, p.from.id, p.to.id, 12);
    outBox.innerHTML = renderResult(res, p.value);
    if (glazBox) glazBox.innerHTML = renderVisual(p.value, p.from.id);
    nachali();
  }

  katSel.addEventListener('change', () => {
    const list = ED_BY_KAT.get(katSel.value) || [];
    fillUnitSelect(fromSel, katSel.value, list[0]?.id);
    fillUnitSelect(toSel, katSel.value, list[1]?.id || list[0]?.id);
    updateFromFields();
  });

  fromSel.addEventListener('change', () => updateFromFields());
  toSel.addEventListener('change', () => updateFromFields());
  valIn.addEventListener('input', () => updateFromFields());

  if (swapBtn) {
    swapBtn.addEventListener('click', () => {
      const a = fromSel.value;
      fromSel.value = toSel.value;
      toSel.value = a;
      updateFromFields();
    });
  }

  if (queryIn) {
    queryIn.addEventListener('input', () => updateFromQuery());
  }

  // Быстрые примеры для помощника 1 и 2
  root.querySelectorAll('[data-kv-ex]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (queryIn) {
        queryIn.value = btn.dataset.kvEx;
        updateFromQuery();
      }
    });
  });

  // Помощник 3: Таблица 1–100 и PDF
  let lastRows = [];
  function updateTable() {
    const stepVal = Number(String(tStep.value).replace(',', '.')) || 1;
    const safeStep = stepVal > 0 ? stepVal : 1;
    lastRows = buildTable(tFrom.value, tTo.value, safeStep, safeStep * 100, safeStep, 8);
    const fU = ED_MAP.get(tFrom.value);
    const tU = ED_MAP.get(tTo.value);
    if (!lastRows.length || !fU || !tU) {
      tOut.innerHTML = '<p class="kv-podskazka">Не удалось построить таблицу для выбранных единиц.</p>';
      return;
    }
    const visible = lastRows.slice(0, 20);
    const body = visible
      .map((r) => `<tr><td>${esc(r.x)} ${esc(edPriChisle(r.x, fU.s))}</td><td>${r.exact ? '=' : '≈'} ${esc(r.y)} ${esc(edPriChisle(r.y, tU.s))}</td></tr>`)
      .join('');
    tOut.innerHTML =
      `<div class="kv-tabl-ob"><table class="sheets kv-tabl"><thead><tr><th>${esc(fU.s)}</th><th>${esc(tU.s)}</th></tr></thead><tbody>${body}</tbody></table></div>` +
      (lastRows.length > visible.length
        ? `<p class="kv-podskazka">На экране показаны первые ${visible.length} строк из ${lastRows.length}. Полная таблица (все ${lastRows.length} строк) доступна в PDF.</p>`
        : '');
  }

  tKat.value = 'dlina';
  fillUnitSelect(tFrom, 'dlina', 'in');
  fillUnitSelect(tTo, 'dlina', 'cm');
  tStep.value = '1';

  tKat.addEventListener('change', () => {
    const list = ED_BY_KAT.get(tKat.value) || [];
    fillUnitSelect(tFrom, tKat.value, list[0]?.id);
    fillUnitSelect(tTo, tKat.value, list[1]?.id || list[0]?.id);
    updateTable();
    nachali();
  });
  tFrom.addEventListener('change', () => { updateTable(); nachali(); });
  tTo.addEventListener('change', () => { updateTable(); nachali(); });
  tStep.addEventListener('input', () => { updateTable(); nachali(); });

  if (pdfBtn) {
    pdfBtn.addEventListener('click', async () => {
      const fU = ED_MAP.get(tFrom.value);
      const tU = ED_MAP.get(tTo.value);
      if (!lastRows.length || !fU || !tU) return;
      pdfBtn.disabled = true;
      pdfNote.textContent = 'Собираем PDF…';
      try {
        const bytes = await makeTablePdf(lastRows, fU, tU);
        const { savePdf } = await import('./save-pdf.js');
        await savePdf(bytes, `tablica-${fU.id}-${tU.id}.pdf`, pdfBtn);
        pdfNote.textContent = `Готово: ${lastRows.length} строк в PDF.`;
        goal('download', { mode: 'konverter-edinic', rows: lastRows.length });
      } catch {
        pdfNote.textContent = 'Не получилось собрать PDF. Попробуйте ещё раз.';
      } finally {
        pdfBtn.disabled = false;
      }
    });
  }

  // Тренажёр «Проверьте себя» (без процентов!)
  const trNabor = $('tr-skolko');
  const trRestart = trenazher({
    vzyat: () => shuffle(TRENAZHER).slice(0, Number(trNabor?.value || 5)),
    shag: ({ q, k }) => {
      if (k) return null;
      const [vopros, verno, neprav, hint] = q;
      const opts = shuffle([
        { t: esc(verno), verno: true, h: '' },
        ...neprav.map((x) => ({ t: esc(x), verno: false, h: hint })),
      ]);
      return {
        pole: `<p class="mr-fraza">${esc(vopros)}</p>`,
        vopros: 'Выберите верный ответ:',
        v: opts,
      };
    },
    karta: (q) => `<p class="kv-itog">${esc(q[0])} – <b>${esc(q[1])}</b></p><p>${esc(q[4])}</p>`,
    imya: (q) => `${esc(q[0])} – ${esc(q[1])}`,
    nachali,
  });
  if (trNabor) trNabor.addEventListener('change', () => trRestart());

  updateFromFields(true);
  updateTable();
  root.classList.add('ym-hide-content');
  root.dataset.gotovo = '1';
}

if (typeof document !== 'undefined') {
  const root = $('konv');
  if (root) {
    import('./stats.js')
      .then((m) => { goal = m.goal; })
      .catch(() => {})
      .finally(() => init(root));
  }
}
