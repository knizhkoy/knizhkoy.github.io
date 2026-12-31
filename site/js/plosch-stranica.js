// Страница «Калькулятор площади»: фигура, комната, участок по точкам, перевод единиц, PDF с планом, тренажёр.
import {
  EDINICY,
  FIGURY,
  FIG_MAP,
  edShort,
  esc,
  fmt,
  forma,
  perevestiPloshchad,
  schitatChetyreh,
  schitatFiguru,
  schitatKomnatu,
  schitatUchastok,
  znak,
} from './engine/plosch.js';
import { ZADACHI_TREN } from './engine/plosch-slova.js';
import { trenazher } from './engine/trenazher.js';
import { gotovo, schitaem } from './engine/zadachka.js';
import { listyPdf } from './engine/list-pdf.js';
import { shrift } from './engine/holst.js';
import { savePdf } from './save-pdf.js';

const $ = (id) => document.getElementById(id);
const root = $('plosch');
const shagiHtml = (arr) => `<ol class="sk-shagi">${arr.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>`;

let nachato = false;
const mark = () => {
  if (!nachato) {
    nachato = true;
    schitaem('plosch');
  }
};

/* ---------- Вкладки помощников ---------- */
const tabs = [...root.querySelectorAll('.plosch-tab')];
const panels = [...root.querySelectorAll('.plosch-panel')];
function pokazatTab(key) {
  tabs.forEach((b) => b.setAttribute('aria-selected', b.dataset.tab === key ? 'true' : 'false'));
  panels.forEach((p) => { p.hidden = p.dataset.panel !== key; });
}
tabs.forEach((b) => {
  b.addEventListener('click', () => {
    mark();
    pokazatTab(b.dataset.tab);
  });
});

/* ---------- Помощник 1: Фигура ---------- */
const figSel = $('pl-fig');
const figEd = $('pl-fig-ed');
const figPolya = $('pl-fig-polya');
const figOtvet = $('pl-fig-otvet');

function postroitPolyaFig() {
  const f = FIG_MAP[figSel.value] || FIGURY[0];
  figPolya.innerHTML = f.polya
    .map(([lbl, val], i) => `<label>${esc(lbl)} <input id="pl-f-${i + 1}" type="text" inputmode="decimal" autocomplete="off" value="${esc(val)}"></label>`)
    .join('');
}

function obnovitFig() {
  const f = FIG_MAP[figSel.value] || FIGURY[0];
  const vals = f.polya.map((_, i) => $(`pl-f-${i + 1}`)?.value ?? '');
  const r = schitatFiguru(f.id, vals, figEd.value);
  if (r.oshibka) {
    figOtvet.innerHTML = `<p class="plosch-err">${esc(r.oshibka)}</p>`;
    return;
  }
  const perimLine = r.P === null
    ? ''
    : `<p class="plosch-sub">Периметр: P ${znak(r.P, r.exactP)} <b>${fmt(r.P)} ${esc(r.lin)}</b></p>`;
  const dopSot = r.S_m2 >= 10 && figEd.value !== 'sot'
    ? `<p class="plosch-sub">В сотках ${znak(r.S_m2 / 100)} ${fmt(r.S_m2 / 100, 3)} ${edShort('sot', r.S_m2 / 100)}</p>`
    : '';
  figOtvet.innerHTML =
    `<p class="sk-itogo"><span>S ${znak(r.S, r.exactS)}</span> <b id="pl-fig-itog">${fmt(r.S)} ${esc(r.ed)}</b></p>` +
    perimLine + dopSot +
    `<div class="sk-ryadom">${r.svg}<div>${shagiHtml(r.shagi)}</div></div>`;
}

figSel.addEventListener('change', () => { mark(); postroitPolyaFig(); obnovitFig(); });
figEd.addEventListener('change', () => { mark(); obnovitFig(); });
figPolya.addEventListener('input', () => { mark(); obnovitFig(); });
postroitPolyaFig();
obnovitFig();

/* ---------- Помощник 2: Комната ---------- */
let chasti = [
  { name: 'Основная комната', tip: '+', w: '4,5', l: '3,6' },
  { name: 'Ниша', tip: '+', w: '1,2', l: '0,6' },
  { name: 'Колонна', tip: '-', w: '0,4', l: '0,4' },
];
let proemy = [
  { name: 'Дверь', w: '0,9', h: '2,1', qty: '1', dver: true },
  { name: 'Окно', w: '1,5', h: '1,4', qty: '1', dver: false },
];
let lastKomnata = null;

const chWrap = $('pl-k-chasti');
const prWrap = $('pl-k-proemy');
const kOtvet = $('pl-k-otvet');

function renderChasti() {
  chWrap.innerHTML = chasti
    .map((c, i) => (
      `<div class="plosch-row" data-ci="${i}">` +
      `<label>Часть <input type="text" data-ck="name" value="${esc(c.name)}" maxlength="30"></label>` +
      `<label>Действие <select data-ck="tip"><option value="+"${c.tip === '+' ? ' selected' : ''}>Прибавить</option><option value="-"${c.tip === '-' ? ' selected' : ''}>Вычесть</option></select></label>` +
      `<label>Длина, м <input type="text" inputmode="decimal" data-ck="w" value="${esc(c.w)}"></label>` +
      `<label>Ширина, м <input type="text" inputmode="decimal" data-ck="l" value="${esc(c.l)}"></label>` +
      (i > 0 ? `<button type="button" class="btn plosch-del" data-cdel="${i}" aria-label="Убрать часть">Убрать</button>` : '') +
      '</div>'
    ))
    .join('');
}

function renderProemy() {
  prWrap.innerHTML = proemy
    .map((p, i) => (
      `<div class="plosch-row" data-pi="${i}">` +
      `<label>Проём <input type="text" data-pk="name" value="${esc(p.name)}" maxlength="30"></label>` +
      `<label>Тип <select data-pk="dver"><option value="1"${p.dver ? ' selected' : ''}>Дверь (вычесть из плинтуса)</option><option value="0"${!p.dver ? ' selected' : ''}>Окно</option></select></label>` +
      `<label>Ширина, м <input type="text" inputmode="decimal" data-pk="w" value="${esc(p.w)}"></label>` +
      `<label>Высота, м <input type="text" inputmode="decimal" data-pk="h" value="${esc(p.h)}"></label>` +
      `<label>Штук <input type="text" inputmode="numeric" data-pk="qty" value="${esc(p.qty)}"></label>` +
      `<button type="button" class="btn plosch-del" data-pdel="${i}" aria-label="Убрать проём">Убрать</button>` +
      '</div>'
    ))
    .join('');
}

function obnovitKomnatu() {
  const r = schitatKomnatu(chasti, proemy, $('pl-k-h').value, $('pl-k-zapas').value, $('pl-k-upak').value);
  lastKomnata = r.oshibka ? null : r;
  if (r.oshibka) {
    kOtvet.innerHTML = `<p class="plosch-err">${esc(r.oshibka)}</p>`;
    return;
  }
  kOtvet.innerHTML =
    `<p class="sk-itogo"><span>Пол (потолок) ${znak(r.pol)}</span> <b id="pl-k-itog">${fmt(r.pol)} м²</b></p>` +
    '<div class="plosch-cards">' +
    `<div><span>Стены (чистая)</span><b>${fmt(r.steny)} м²</b></div>` +
    `<div><span>Плинтус</span><b>${fmt(r.plintus)} м</b></div>` +
    `<div><span>Пол с запасом</span><b>${fmt(r.polSZapasom)} м²</b></div>` +
    `<div><span>На пол купить</span><b>${r.upakovok} ${forma(r.upakovok, 'упаковку', 'упаковки', 'упаковок')}</b></div>` +
    '</div>' +
    `<div class="sk-ryadom">${r.svg}<div>${shagiHtml(r.shagi)}</div></div>`;
}

chWrap.addEventListener('input', (e) => {
  const row = e.target.closest('[data-ci]');
  if (!row) return;
  mark();
  const k = e.target.dataset.ck;
  if (k) chasti[Number(row.dataset.ci)][k] = e.target.value;
  obnovitKomnatu();
});
chWrap.addEventListener('change', (e) => {
  const row = e.target.closest('[data-ci]');
  if (!row) return;
  mark();
  const k = e.target.dataset.ck;
  if (k) chasti[Number(row.dataset.ci)][k] = e.target.value;
  obnovitKomnatu();
});
chWrap.addEventListener('click', (e) => {
  const idx = e.target.dataset.cdel;
  if (idx === undefined) return;
  mark();
  chasti.splice(Number(idx), 1);
  renderChasti();
  obnovitKomnatu();
});

prWrap.addEventListener('input', (e) => {
  const row = e.target.closest('[data-pi]');
  if (!row) return;
  mark();
  const k = e.target.dataset.pk;
  if (k && k !== 'dver') proemy[Number(row.dataset.pi)][k] = e.target.value;
  obnovitKomnatu();
});
prWrap.addEventListener('change', (e) => {
  const row = e.target.closest('[data-pi]');
  if (!row) return;
  mark();
  const k = e.target.dataset.pk;
  if (k === 'dver') proemy[Number(row.dataset.pi)].dver = e.target.value === '1';
  else if (k) proemy[Number(row.dataset.pi)][k] = e.target.value;
  obnovitKomnatu();
});
prWrap.addEventListener('click', (e) => {
  const idx = e.target.dataset.pdel;
  if (idx === undefined) return;
  mark();
  proemy.splice(Number(idx), 1);
  renderProemy();
  obnovitKomnatu();
});

$('pl-k-add-ch').addEventListener('click', () => {
  mark();
  chasti.push({ name: `Часть ${chasti.length + 1}`, tip: '+', w: '1', l: '1' });
  renderChasti();
  obnovitKomnatu();
});
$('pl-k-add-pr').addEventListener('click', () => {
  mark();
  proemy.push({ name: `Окно ${proemy.length + 1}`, w: '1,2', h: '1,3', qty: '1', dver: false });
  renderProemy();
  obnovitKomnatu();
});
['pl-k-h', 'pl-k-zapas', 'pl-k-upak'].forEach((id) => {
  $(id).addEventListener('input', () => { mark(); obnovitKomnatu(); });
});

$('pl-k-pdf').addEventListener('click', async () => {
  mark();
  const st = $('pl-k-pdf-status');
  if (!lastKomnata) {
    st.textContent = 'Сначала исправьте размеры комнаты.';
    return;
  }
  st.textContent = 'Собираю PDF с планом…';
  try {
    const r = lastKomnata;
    const list = [
      { t: 'План и расчёт комнаты', x: 105, y: 20, size: 7.4, zhirno: true },
      { t: `Пол (потолок): ${fmt(r.pol)} м²`, x: 14, y: 36, size: 5.2, sleva: true, zhirno: true },
      { t: `Стены (чистая): ${fmt(r.steny)} м²`, x: 14, y: 45, size: 4.8, sleva: true },
      { t: `Плинтус: ${fmt(r.plintus)} м`, x: 14, y: 53, size: 4.8, sleva: true },
      { t: `С запасом: ${fmt(r.polSZapasom)} м² (${r.upakovok} ${forma(r.upakovok, 'упаковка', 'упаковки', 'упаковок')})`, x: 14, y: 61, size: 4.8, sleva: true },
      ...r.shagi.map((s, i) => ({ t: `${i + 1}. ${s}`, x: 14, y: 78 + i * 7.5, size: 4.1, sleva: true })),
    ];
    // Простая схема основной части на листе
    const c0 = r.chasti[0];
    const sc = Math.min(120 / Math.max(c0.w, 0.1), 80 / Math.max(c0.l, 0.1));
    const rw = c0.w * sc;
    const rl = c0.l * sc;
    const x0 = (210 - rw) / 2;
    const y0 = 175;
    list.push({ d: `M${x0} ${y0}h${rw}v${rl}h${-rw}Z`, m: [0, 0, 1], fill: '#fff3c9', stroke: '#222', lw: 0.6 });
    list.push({ t: `${fmt(c0.w, 2)} × ${fmt(c0.l, 2)} м`, x: 105, y: y0 + rl / 2 + 1.5, size: 4.6, zhirno: true });
    const fonts = await Promise.all([shrift('Regular'), shrift('Bold')]);
    const bytes = await listyPdf([list], fonts, 'План комнаты');
    await savePdf(bytes, 'plan-komnaty.pdf', $('pl-k-pdf'));
    st.textContent = 'PDF готов.';
  } catch (e) {
    st.textContent = 'Не удалось собрать PDF в этом браузере. Попробуйте сохранить страницу на печать.';
  }
});

renderChasti();
renderProemy();
obnovitKomnatu();

/* ---------- Помощник 3: Участок по точкам и четырёхугольник ---------- */
let tochki = [
  ['0', '0'],
  ['20', '0'],
  ['25', '15'],
  ['8', '20'],
  ['0', '12'],
];
const uWrap = $('pl-u-tochki');
const uGrid = $('pl-u-grid');
const uOtvet = $('pl-u-otvet');
const uEd = $('pl-u-ed');

function renderTochki() {
  uWrap.innerHTML = tochki
    .map(([x, y], i) => (
      `<div class="plosch-pt" data-ti="${i}">` +
      `<span>${i + 1}</span>` +
      `<input type="text" inputmode="decimal" data-tk="0" value="${esc(x)}" aria-label="Точка ${i + 1} X">` +
      `<input type="text" inputmode="decimal" data-tk="1" value="${esc(y)}" aria-label="Точка ${i + 1} Y">` +
      `<button type="button" class="btn plosch-del" data-tdel="${i}" aria-label="Удалить точку">×</button>` +
      '</div>'
    ))
    .join('');
}

function obnovitUchastok() {
  const r = schitatUchastok(tochki, uEd.value);
  if (r.oshibka) {
    uOtvet.innerHTML = `<p class="plosch-err">${esc(r.oshibka)}</p>`;
    return;
  }
  const warn = r.selfIntersect
    ? '<p class="plosch-warn">Внимание: стороны пересекаются! Поменяйте порядок вершин, чтобы обход шёл вдоль забора.</p>'
    : '';
  uOtvet.innerHTML =
    `<p class="sk-itogo"><span>Площадь ${znak(r.S)}</span> <b id="pl-u-itog">${fmt(r.S)} ${esc(r.ed)}</b></p>` +
    warn +
    `<div class="sk-ryadom">${r.svg}<div>${shagiHtml(r.shagi)}</div></div>`;
}

uWrap.addEventListener('input', (e) => {
  const row = e.target.closest('[data-ti]');
  if (!row) return;
  mark();
  const k = Number(e.target.dataset.tk);
  tochki[Number(row.dataset.ti)][k] = e.target.value;
  obnovitUchastok();
});
uWrap.addEventListener('click', (e) => {
  const idx = e.target.dataset.tdel;
  if (idx === undefined) return;
  mark();
  if (tochki.length <= 3) return;
  tochki.splice(Number(idx), 1);
  renderTochki();
  obnovitUchastok();
});
$('pl-u-add').addEventListener('click', () => {
  mark();
  if (tochki.length >= 12) return;
  tochki.push(['10', '10']);
  renderTochki();
  obnovitUchastok();
});
$('pl-u-clear').addEventListener('click', () => {
  mark();
  tochki = [['0', '0'], ['10', '0'], ['10', '10']];
  renderTochki();
  obnovitUchastok();
});
uEd.addEventListener('change', () => { mark(); obnovitUchastok(); });

uGrid.addEventListener('click', (e) => {
  mark();
  if (tochki.length >= 12) return;
  const rect = uGrid.getBoundingClientRect();
  const x = Math.round(((e.clientX - rect.left) / rect.width) * 30);
  const y = Math.round(((rect.bottom - e.clientY) / rect.height) * 20);
  tochki.push([String(Math.max(0, x)), String(Math.max(0, y))]);
  renderTochki();
  obnovitUchastok();
});

renderTochki();
obnovitUchastok();

// Четырёхугольник по 4 сторонам и диагонали
function obnovitChet() {
  const r = schitatChetyreh(
    $('pl-ch-a').value,
    $('pl-ch-b').value,
    $('pl-ch-c').value,
    $('pl-ch-d').value,
    $('pl-ch-e').value,
    uEd.value
  );
  const out = $('pl-ch-otvet');
  if (r.oshibka) {
    out.innerHTML = `<p class="plosch-err">${esc(r.oshibka)}</p>`;
    return;
  }
  out.innerHTML =
    `<p class="sk-itogo"><span>S ${znak(r.S)}</span> <b id="pl-ch-itog">${fmt(r.S)} ${esc(r.ed)}</b></p>` +
    shagiHtml(r.shagi);
}
['pl-ch-a', 'pl-ch-b', 'pl-ch-c', 'pl-ch-d', 'pl-ch-e'].forEach((id) => {
  $(id).addEventListener('input', () => { mark(); obnovitChet(); });
});
obnovitChet();

/* ---------- Помощник 4: Перевод единиц ---------- */
function obnovitPerevod() {
  const r = perevestiPloshchad($('pl-p-val').value, $('pl-p-iz').value, $('pl-p-v').value);
  const out = $('pl-p-otvet');
  if (r.oshibka) {
    out.innerHTML = `<p class="plosch-err">${esc(r.oshibka)}</p>`;
    return;
  }
  const rows = r.vse
    .map((x) => `<tr><td>${esc(x.name)}</td><td><b>${fmt(x.val, 6)} ${esc(x.short)}</b></td></tr>`)
    .join('');
  out.innerHTML =
    `<p class="sk-itogo"><span>=</span> <b id="pl-p-itog">${fmt(r.val, 6)} ${esc(edShort(r.v.id, r.val))}</b></p>` +
    `<table class="sheets plosch-tabl"><thead><tr><th>Единица</th><th>Значение</th></tr></thead><tbody>${rows}</tbody></table>`;
}
['pl-p-val', 'pl-p-iz', 'pl-p-v'].forEach((id) => {
  $(id).addEventListener('input', () => { mark(); obnovitPerevod(); });
  $(id).addEventListener('change', () => { mark(); obnovitPerevod(); });
});
obnovitPerevod();

/* ---------- Тренажёр «Проверь себя» ---------- */
function peremeshat(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

trenazher({
  vzyat: () => peremeshat(ZADACHI_TREN).slice(0, 8),
  nachali: mark,
  shag: (d) => {
    if (d.k > 0) return null;
    const [q, hl, ok, wrong, hint] = d.q;
    const phrase = hl && q.includes(hl)
      ? q.replace(hl, `<mark>${esc(hl)}</mark>`)
      : esc(q);
    const variants = peremeshat([ok, ...wrong]).map((t) => ({
      t: esc(t),
      verno: t === ok,
      h: esc(hint),
    }));
    return {
      pole: `<p class="mr-fraza">${phrase}</p>`,
      vopros: 'Выберите верный ответ:',
      v: variants,
    };
  },
  karta: (q) => `<p><b>Ответ: ${esc(q[2])}</b></p><p>${esc(q[4])}</p>`,
  imya: (q) => esc(q[0]),
});

// Подставляем выпадающие списки единиц там, где нужно (если ещё не заполнены)
if (!EDINICY.length) throw new Error('Нет списка единиц');

gotovo('plosch');
