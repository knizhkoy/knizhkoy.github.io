// Страница «Творческий проект по технологии»: 4 помощника, печать PDF, сохранение по согласию.
import { esc } from './engine/schet.js';
import { IZDELIYA, KATEGORII } from './engine/tvorpro-slova.js';
import {
  formatChislo,
  formatRub,
  LUCHI_NAZV,
  proektListy,
  raschetStoimosti,
  sobratProekt,
  spisokIzdeliy,
  vyborVarianta,
  zvezdochka,
  zvezdochkaListy,
} from './engine/tvorpro.js';
import { listyPdf } from './engine/list-pdf.js';
import { savePdf } from './save-pdf.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id);
const STORAGE_KEY = 'tvorpro-sohranennoe-v1';

let fontsCache = null;
async function loadFonts() {
  if (fontsCache) return fontsCache;
  const [reg, bold] = await Promise.all([
    fetch('../../fonts/PTSans-Regular.ttf').then((r) => r.arrayBuffer()),
    fetch('../../fonts/PTSans-Bold.ttf').then((r) => r.arrayBuffer()),
  ]);
  fontsCache = [new Uint8Array(reg), new Uint8Array(bold)];
  return fontsCache;
}

function setStatus(id, msg) {
  const el = $(id);
  if (el) el.textContent = msg;
}

/* ---------- Помощник 1: Собрать проект ---------- */
let currentProekt = null;

function fillIzdeliyaSelect() {
  const vid = $('tt-vid').value;
  const kl = Number($('tt-klass').value) || 0;
  let list = spisokIzdeliy(vid, kl);
  if (!list.length) list = spisokIzdeliy(vid, 0);
  if (!list.length) list = IZDELIYA;
  const sel = $('tt-izdelie');
  const prev = sel.value;
  sel.innerHTML = list.map((x) => `<option value="${esc(x.id)}">${esc(x.nazvanie)}</option>`).join('');
  if (list.some((x) => x.id === prev)) sel.value = prev;
}

function renderProektFields(pr) {
  currentProekt = pr;
  const fields = [
    ['tt-p-obosnovanie', '1. Обоснование выбора темы', pr.chasti.obosnovanie],
    ['tt-p-cel', '2. Цель проекта', pr.chasti.cel],
    ['tt-p-zadachi', '3. Задачи', pr.chasti.zadachi],
    ['tt-p-varianty', '4. Варианты и выбор лучшего', pr.chasti.varianty],
    ['tt-p-materialy', '5. Материалы, инструменты и безопасность', pr.chasti.materialy],
    ['tt-p-karta', '6. Технологическая карта', pr.chasti.karta],
    ['tt-p-ekonomika', '7. Экономический расчёт', pr.chasti.ekonomika],
    ['tt-p-ekologiya', '8. Экологическая оценка', pr.chasti.ekologiya],
    ['tt-p-vyvod', '9. Вывод', pr.chasti.vyvod],
  ];
  $('tt-proekt-out').innerHTML = fields.map(([id, label, val]) => `
    <label class="tt-pole">
      <span><b>${esc(label)}</b></span>
      <textarea id="${id}" rows="${val.split('\n').length > 4 ? 6 : 3}">${esc(val)}</textarea>
    </label>
  `).join('');
}

function readEditedProekt() {
  const base = currentProekt || sobratProekt({
    klass: Number($('tt-klass').value) || 6,
    vid: $('tt-vid').value,
    id: $('tt-izdelie').value,
    imya: $('tt-imya').value,
  });
  const get = (id, fb) => ($(id) ? $(id).value : fb);
  return {
    ...base,
    avtor: $('tt-imya').value.trim() || base.avtor,
    klass: Number($('tt-klass').value) || base.klass,
    chasti: {
      obosnovanie: get('tt-p-obosnovanie', base.chasti.obosnovanie),
      cel: get('tt-p-cel', base.chasti.cel),
      zadachi: get('tt-p-zadachi', base.chasti.zadachi),
      varianty: get('tt-p-varianty', base.chasti.varianty),
      materialy: get('tt-p-materialy', base.chasti.materialy),
      karta: get('tt-p-karta', base.chasti.karta),
      ekonomika: get('tt-p-ekonomika', base.chasti.ekonomika),
      ekologiya: get('tt-p-ekologiya', base.chasti.ekologiya),
      vyvod: get('tt-p-vyvod', base.chasti.vyvod),
    },
  };
}

function proektToText(pr) {
  return [
    `ТВОРЧЕСКИЙ ПРОЕКТ ПО ТЕХНОЛОГИИ`,
    `Тема: ${pr.nazvanie}`,
    `Выполнил: ${pr.avtor}, ${pr.klass} класс`,
    ``,
    `1. Обоснование выбора темы`,
    pr.chasti.obosnovanie,
    ``,
    `2. Цель проекта`,
    pr.chasti.cel,
    ``,
    `3. Задачи`,
    pr.chasti.zadachi,
    ``,
    `4. Варианты и выбор лучшего`,
    pr.chasti.varianty,
    ``,
    `5. Материалы, инструменты и безопасность`,
    pr.chasti.materialy,
    ``,
    `6. Технологическая карта`,
    pr.chasti.karta,
    ``,
    `7. Экономический расчёт`,
    pr.chasti.ekonomika,
    ``,
    `8. Экологическая оценка`,
    pr.chasti.ekologiya,
    ``,
    `9. Вывод`,
    pr.chasti.vyvod,
  ].join('\n');
}

function rebuildProekt() {
  const pr = sobratProekt({
    klass: Number($('tt-klass').value) || 6,
    vid: $('tt-vid').value,
    id: $('tt-izdelie').value,
    imya: $('tt-imya').value,
  });
  renderProektFields(pr);
  // Подставим тему в звёздочку, если она не менялась вручную
  if ($('tt-zv-tema') && !$('tt-zv-tema').dataset.edited) {
    $('tt-zv-tema').value = pr.nazvanie;
    renderZvezdochka();
  }
}

/* ---------- Помощник 2: Расчёт стоимости ---------- */
let matRows = [
  { nazv: 'Щит из липы (1 шт.)', kupleno: '1', cena: '180', ushlo: '1' },
  { nazv: 'Шкурка (пачка 5 листов)', kupleno: '5', cena: '125', ushlo: '2' },
  { nazv: 'Льняное масло (250 мл)', kupleno: '250', cena: '250', ushlo: '15' },
];

function renderMatRows() {
  const box = $('tt-mat-list');
  box.innerHTML = matRows.map((m, i) => `
    <div class="tt-mat-stroka" data-idx="${i}">
      <label class="tt-pole tt-mat-nazv"><span>Материал</span><input type="text" data-k="nazv" value="${esc(m.nazv)}"></label>
      <label class="tt-pole"><span>Куплено (ед.)</span><input type="text" data-k="kupleno" inputmode="decimal" value="${esc(m.kupleno)}"></label>
      <label class="tt-pole"><span>Цена упаковки, руб.</span><input type="text" data-k="cena" inputmode="decimal" value="${esc(m.cena)}"></label>
      <label class="tt-pole"><span>Ушло (ед.)</span><input type="text" data-k="ushlo" inputmode="decimal" value="${esc(m.ushlo)}"></label>
      <div class="tt-mat-itog">
        <span id="tt-mat-s-${i}">0 руб.</span>
        <button type="button" class="tt-mat-udalit" data-del="${i}">Удалить</button>
      </div>
    </div>
  `).join('');
  updateCost();
}

function updateCost() {
  const r = raschetStoimosti(
    matRows,
    {
      moshchnostVt: $('tt-el-vt').value,
      chasy: $('tt-el-ch').value,
      tarif: $('tt-el-tarif').value,
    },
    $('tt-cena-mag').value,
  );
  r.stroki.forEach((s, i) => {
    const el = $(`tt-mat-s-${i}`);
    if (el) el.textContent = s.valid ? `${s.okrugl ? '≈' : '='} ${formatRub(s.stoimKop)}` : 'проверьте числа';
  });
  const cmp = r.magKop > 0
    ? (r.ekonomiyaKop > 0
      ? `Дешевле магазина на ${formatRub(r.ekonomiyaKop)}`
      : r.ekonomiyaKop < 0
        ? `Дороже магазина на ${formatRub(-r.ekonomiyaKop)}`
        : 'Равно цене в магазине')
    : 'Впишите цену похожего товара в магазине для сравнения.';

  $('tt-cost-out').innerHTML = `
    <p class="tt-vyp">Себестоимость: <span>${esc(r.itogoStr)}</span></p>
    <p>Материалы: ${formatRub(r.sumMatKop)} Электроэнергия (${formatChislo(r.kwh, 3)} кВт·ч): ${r.elektroOkrugl ? '≈ ' : ''}${formatRub(r.elektroKop)}</p>
    <p><b>${esc(cmp)}</b></p>
  `;
}

/* ---------- Помощник 3: Выбор лучшего варианта ---------- */
const VAR_KRIT = ['Удобство', 'Простота работы', 'Внешний вид', 'Стоимость'];

function updateVybor() {
  const vars = [0, 1, 2].map((i) => $(`tt-v-n${i}`).value);
  const bally = VAR_KRIT.map((_, i) => [0, 1, 2].map((j) => Number($(`tt-v-b-${i}-${j}`).value) || 0));
  const r = vyborVarianta(vars, VAR_KRIT, bally);
  [0, 1, 2].forEach((j) => {
    const el = $(`tt-v-sum-${j}`);
    if (el) el.textContent = String(r.summy[j]);
  });
  $('tt-vybor-out').innerHTML = `<p class="tt-vyp"><span>${esc(r.itogText)}</span></p>`;
}

/* ---------- Помощник 4: Звёздочка обдумывания ---------- */
function renderZvezdochka() {
  const tema = $('tt-zv-tema').value;
  const luchi = LUCHI_NAZV.map((_, i) => $(`tt-zv-${i}`).value);
  const zv = zvezdochka(tema, luchi);
  const cx = 180;
  const cy = 120;
  const rx = 120;
  const ry = 80;
  const pts = [
    [cx - rx, cy - ry], [cx, cy - ry - 12], [cx + rx, cy - ry], [cx + rx, cy],
    [cx + rx, cy + ry], [cx, cy + ry + 12], [cx - rx, cy + ry], [cx - rx, cy],
  ];
  const lines = pts.map(([x, y]) => `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#888" stroke-width="2"/>`).join('');
  const boxes = pts.map(([x, y], i) => `
    <rect x="${x - 48}" y="${y - 16}" width="96" height="32" rx="5" fill="#fffdf3" stroke="#121212" stroke-width="1.5"/>
    <text x="${x}" y="${y + 4}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#b30062">${esc(zv.items[i].nazv)}</text>
  `).join('');
  const centerLabel = zv.tema.length > 20 ? zv.tema.slice(0, 19) + '…' : zv.tema;
  $('tt-zv-svg').innerHTML = `
    <svg class="tt-zvezda-svg" viewBox="0 0 360 240" role="img" aria-label="Схема звёздочки обдумывания">
      ${lines}
      ${boxes}
      <rect x="${cx - 56}" y="${cy - 20}" width="112" height="40" rx="6" fill="#ffe27a" stroke="#121212" stroke-width="2"/>
      <text x="${cx}" y="${cy + 5}" text-anchor="middle" font-size="${Math.min(12, 165 / centerLabel.length).toFixed(1)}" font-weight="700" fill="#121212">${esc(centerLabel)}</text>
    </svg>
  `;
}

/* ---------- Сохранение по явному согласию ---------- */
function saveState() {
  try {
    const data = {
      klass: $('tt-klass').value,
      vid: $('tt-vid').value,
      izdelie: $('tt-izdelie').value,
      imya: $('tt-imya').value,
      matRows,
      elVt: $('tt-el-vt').value,
      elCh: $('tt-el-ch').value,
      elTarif: $('tt-el-tarif').value,
      cenaMag: $('tt-cena-mag').value,
      zvTema: $('tt-zv-tema').value,
      zvLuchi: LUCHI_NAZV.map((_, i) => $(`tt-zv-${i}`).value),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    setStatus('tt-save-status', 'Сохранено на этом устройстве.');
  } catch {
    setStatus('tt-save-status', 'Браузер не разрешил сохранение.');
  }
}

function clearState() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    setStatus('tt-save-status', 'Сохранённые данные удалены.');
  } catch {
    setStatus('tt-save-status', 'Не удалось очистить хранилище.');
  }
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const d = JSON.parse(raw);
    if (d.klass) $('tt-klass').value = d.klass;
    if (d.vid) $('tt-vid').value = d.vid;
    fillIzdeliyaSelect();
    if (d.izdelie) $('tt-izdelie').value = d.izdelie;
    if (typeof d.imya === 'string') $('tt-imya').value = d.imya;
    if (Array.isArray(d.matRows) && d.matRows.length) matRows = d.matRows;
    if (d.elVt !== undefined) $('tt-el-vt').value = d.elVt;
    if (d.elCh !== undefined) $('tt-el-ch').value = d.elCh;
    if (d.elTarif !== undefined) $('tt-el-tarif').value = d.elTarif;
    if (d.cenaMag !== undefined) $('tt-cena-mag').value = d.cenaMag;
    if (d.zvTema) {
      $('tt-zv-tema').value = d.zvTema;
      $('tt-zv-tema').dataset.edited = '1';
    }
    if (Array.isArray(d.zvLuchi)) {
      d.zvLuchi.forEach((v, i) => {
        if ($(`tt-zv-${i}`)) $(`tt-zv-${i}`).value = v;
      });
    }
  } catch {
    /* игнорируем повреждённые данные */
  }
}

/* ---------- Инициализация ---------- */
function init() {
  if (!$('tvorpro')) return;

  // Заполним категории
  $('tt-vid').innerHTML = KATEGORII.map(([k, n]) => `<option value="${esc(k)}">${esc(n)}</option>`).join('');
  $('tt-vid').value = 'derevo';
  $('tt-klass').value = '6';
  fillIzdeliyaSelect();
  $('tt-izdelie').value = 'razdelochnaya-doska';

  loadState();
  renderMatRows();
  rebuildProekt();
  updateVybor();
  renderZvezdochka();

  $('tt-klass').addEventListener('change', () => {
    schitaem('tvorpro');
    fillIzdeliyaSelect();
    rebuildProekt();
  });
  $('tt-vid').addEventListener('change', () => {
    schitaem('tvorpro');
    fillIzdeliyaSelect();
    rebuildProekt();
  });
  $('tt-izdelie').addEventListener('change', () => {
    schitaem('tvorpro');
    rebuildProekt();
  });
  $('tt-imya').addEventListener('input', () => {
    schitaem('tvorpro');
    rebuildProekt();
  });

  $('tt-copy-btn').addEventListener('click', async () => {
    const txt = proektToText(readEditedProekt());
    try {
      await navigator.clipboard.writeText(txt);
      setStatus('tt-proekt-status', 'Текст проекта скопирован.');
    } catch {
      setStatus('tt-proekt-status', 'Выделите текст и скопируйте вручную.');
    }
  });

  $('tt-txt-btn').addEventListener('click', () => {
    const pr = readEditedProekt();
    const blob = new Blob([proektToText(pr)], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement('a'), { href: url, download: 'tvorcheskiy-proekt.txt' });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus('tt-proekt-status', 'Файл TXT скачан.');
  });

  $('tt-pdf-btn').addEventListener('click', async () => {
    try {
      setStatus('tt-proekt-status', 'Собираем PDF...');
      const fonts = await loadFonts();
      const pr = readEditedProekt();
      const bytes = await listyPdf(proektListy(pr), fonts, `Творческий проект: ${pr.nazvanie}`);
      savePdf(bytes, 'tvorcheskiy-proekt.pdf', $('tt-pdf-btn'));
      setStatus('tt-proekt-status', 'PDF готов.');
    } catch {
      setStatus('tt-proekt-status', 'Не удалось собрать PDF на этом устройстве.');
    }
  });

  $('tt-mat-list').addEventListener('input', (e) => {
    const row = e.target.closest('.tt-mat-stroka');
    const k = e.target.dataset.k;
    if (!row || !k) return;
    schitaem('tvorpro');
    matRows[Number(row.dataset.idx)][k] = e.target.value;
    updateCost();
  });

  $('tt-mat-list').addEventListener('click', (e) => {
    const del = e.target.dataset.del;
    if (del === undefined) return;
    schitaem('tvorpro');
    matRows.splice(Number(del), 1);
    if (!matRows.length) matRows.push({ nazv: 'Материал', kupleno: '1', cena: '0', ushlo: '1' });
    renderMatRows();
  });

  $('tt-mat-add').addEventListener('click', () => {
    schitaem('tvorpro');
    matRows.push({ nazv: 'Новый материал', kupleno: '1', cena: '50', ushlo: '1' });
    renderMatRows();
  });

  for (const id of ['tt-el-vt', 'tt-el-ch', 'tt-el-tarif', 'tt-cena-mag']) {
    $(id).addEventListener('input', () => {
      schitaem('tvorpro');
      updateCost();
    });
  }

  $('tt-vybor-box').addEventListener('input', () => {
    schitaem('tvorpro');
    updateVybor();
  });
  $('tt-vybor-box').addEventListener('change', () => {
    schitaem('tvorpro');
    updateVybor();
  });

  $('tt-zv-tema').addEventListener('input', () => {
    schitaem('tvorpro');
    $('tt-zv-tema').dataset.edited = '1';
    renderZvezdochka();
  });
  LUCHI_NAZV.forEach((_, i) => {
    $(`tt-zv-${i}`).addEventListener('input', () => {
      schitaem('tvorpro');
      renderZvezdochka();
    });
  });

  $('tt-zv-pdf-btn').addEventListener('click', async () => {
    try {
      setStatus('tt-zv-status', 'Собираем PDF...');
      const fonts = await loadFonts();
      const zv = zvezdochka($('tt-zv-tema').value, LUCHI_NAZV.map((_, i) => $(`tt-zv-${i}`).value));
      const bytes = await listyPdf(zvezdochkaListy(zv), fonts, `Звёздочка обдумывания: ${zv.tema}`);
      savePdf(bytes, 'zvezdochka-obdumyvaniya.pdf', $('tt-zv-pdf-btn'));
      setStatus('tt-zv-status', 'PDF готов.');
    } catch {
      setStatus('tt-zv-status', 'Не удалось собрать PDF.');
    }
  });

  $('tt-save-btn').addEventListener('click', saveState);
  $('tt-clear-btn').addEventListener('click', clearState);

  gotovo('tvorpro');
}

init();
