// Страница «Расчёт обоев»: четыре помощника (обои, краска, плитка, ламинат) и скачивание листа с расчётом (PDF).
import { esc, okrugl } from './engine/schet.js';
import { calcKraska, calcLaminat, calcOboi, calcPlitka } from './engine/oboi.js';
import { RULONY } from './engine/oboi-slova.js';
import { listyPdf } from './engine/list-pdf.js';
import { savePdf } from './save-pdf.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id);
const fmt = (n, k = 2) => okrugl(n, k);
const shagi = (a) => `<ol class="sk-shagi">${a.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>`;
let posOboi = null;

function syncRezhim() {
  const rezhim = $('ob-rezhim').value;
  $('ob-blok-komnata').hidden = rezhim !== 'komnata';
  $('ob-blok-steny').hidden = rezhim !== 'steny';
}

function syncRulon() {
  const val = $('ob-rulon').value;
  const preset = RULONY.find((x) => x.k === val);
  const svoy = val === 'svoy';
  $('ob-blok-svoy').hidden = !svoy;
  if (preset && !svoy) {
    $('ob-rw').value = String(preset.w).replace('.', ',');
    $('ob-rl').value = String(preset.l).replace('.', ',');
  }
}

function syncSovm() {
  const bez = $('ob-sovm').value === 'bez';
  $('ob-rapport-wrap').hidden = bez;
}

function syncRaskladka() {
  const diag = $('ob-pl-rask').value === 'diag';
  const z = $('ob-pl-zapas');
  if (!z.dataset.touched) z.value = diag ? '15' : '10';
}

function renderOboi() {
  const preset = RULONY.find((x) => x.k === $('ob-rulon').value);
  const svoy = $('ob-rulon').value === 'svoy';
  const r = calcOboi({
    rezhim: $('ob-rezhim').value,
    dlina: $('ob-dlina').value,
    shirina: $('ob-shirina').value,
    stenyText: $('ob-steny').value,
    vysota: $('ob-vysota').value,
    shirinaRul: svoy ? $('ob-rw').value : String(preset ? preset.w : 0.53),
    dlinaRul: svoy ? $('ob-rl').value : String(preset ? preset.l : 10),
    zapasCm: $('ob-zapas').value,
    sovm: $('ob-sovm').value,
    rapportCm: $('ob-rapport').value,
    oknaSht: $('ob-okna-n').value,
    oknoW: $('ob-okno-w').value,
    oknoH: $('ob-okno-h').value,
    dveriSht: $('ob-dveri-n').value,
    dverW: $('ob-dver-w').value,
    dverH: $('ob-dver-h').value,
    vychet: $('ob-vychet').checked,
  });

  posOboi = r.oshibka ? null : r;
  const o = $('ob-otvet');
  if (r.oshibka) {
    o.innerHTML = `<p>${esc(r.oshibka)}</p>`;
    return;
  }

  const diff = r.rulonov - r.poPloshchadi;
  const sravn = diff > 0
    ? `По площади вышло бы ${r.poPloshchadi} шт. – на ${diff} шт. меньше, потому что такой счёт не видит обрезки и стыковку рисунка.`
    : `Для этой комнаты и по полосам, и по площади вышло ${r.rulonov} шт., но точнее всегда считать полосами.`;

  o.innerHTML = [
    `<p class="sk-itogo"><span>Нужно рулонов</span> <b id="ob-itog-rul">${r.rulonov} шт.</b></p>`,
    `<p class="ob-subitog">С запасным рулоном: <b>${r.sZapasom} шт.</b> · полос из рулона: <b>${r.polosIzRulona}</b> · всего полос: <b>${r.vsegoPolos}</b></p>`,
    `<p class="hint">Длина полосы: ${fmt(r.dlinaPolosy)} м · остаток с рулона: ${fmt(r.ostatokIzRulona)} м · клея примерно: ${r.kleyaPachek} пач. · площадь стен без проёмов: ${fmt(r.chistayaPloshchad)} м².</p>`,
    `<div class="ob-svg-wrap">${r.svg}</div>`,
    `<p class="ob-sravn">${esc(sravn)}</p>`,
    shagi(r.shagi),
  ].join('');
}

function renderKraska() {
  const r = calcKraska({
    ploshchad: $('ob-kr-s').value,
    sloi: $('ob-kr-sloi').value,
    rashod: $('ob-kr-rashod').value,
    obemBanki: $('ob-kr-banka').value,
    zapasPct: $('ob-kr-zapas').value,
  });
  const o = $('ob-kr-otvet');
  if (r.oshibka) { o.innerHTML = `<p>${esc(r.oshibka)}</p>`; return; }
  o.innerHTML = `<p class="sk-itogo"><span>Нужно краски</span> <b id="ob-kr-itog">${fmt(r.litrov)} л</b></p><p class="ob-subitog">Банок по ${esc($('ob-kr-banka').value)} л: <b>${r.banok} шт.</b></p>${shagi(r.shagi)}`;
}

function renderPlitka() {
  const r = calcPlitka({
    dlina: $('ob-pl-d').value,
    shirina: $('ob-pl-sh').value,
    plitkaA: $('ob-pl-a').value,
    plitkaB: $('ob-pl-b').value,
    shovMm: $('ob-pl-shov').value,
    raskladka: $('ob-pl-rask').value,
    zapasPct: $('ob-pl-zapas').value,
    shtukVUpak: $('ob-pl-upak').value,
  });
  const o = $('ob-pl-otvet');
  if (r.oshibka) { o.innerHTML = `<p>${esc(r.oshibka)}</p>`; return; }
  o.innerHTML = `<p class="sk-itogo"><span>Нужно плитки</span> <b id="ob-pl-itog">${r.shtuk} шт.</b></p><p class="ob-subitog">Упаковок: <b>${r.upakovok} шт.</b> · без запаса: ${r.bezZapasa} шт.</p>${shagi(r.shagi)}`;
}

function renderLaminat() {
  const r = calcLaminat({
    dlina: $('ob-lm-d').value,
    shirina: $('ob-lm-sh').value,
    doskaA: $('ob-lm-a').value,
    doskaB: $('ob-lm-b').value,
    shtukVUpak: $('ob-lm-upak').value,
    zapasPct: $('ob-lm-zapas').value,
    proemDverM: $('ob-lm-dver').value,
    plintusDlina: $('ob-lm-plintus').value,
  });
  const o = $('ob-lm-otvet');
  if (r.oshibka) { o.innerHTML = `<p>${esc(r.oshibka)}</p>`; return; }
  o.innerHTML = `<p class="sk-itogo"><span>Упаковок ламината</span> <b id="ob-lm-itog">${r.upakovok} шт.</b></p><p class="ob-subitog">Плинтуса: <b>${fmt(r.plintusM)} м</b> (${r.plintusShtuk} шт. по ${esc($('ob-lm-plintus').value)} м)</p>${shagi(r.shagi)}`;
}

function postroitListPdf(d) {
  const chasti = [];
  const T = (t, x, y, size, c = '#222222', zhirno = false, sleva = false) => chasti.push({ t: String(t), x, y, size, c, zhirno, sleva });
  const L = (x1, y1, x2, y2, lw = 0.3, c = '#222222') => chasti.push({ d: `M${x1} ${y1}L${x2} ${y2}`, m: [0, 0, 1], stroke: c, lw });
  const R = (x, y, w, h, fill = 'none', lw = 0.3) => chasti.push({ d: `M${x} ${y}h${w}v${h}h${-w}Z`, m: [0, 0, 1], fill, stroke: '#222222', lw });

  T('Лист расчёта обоев', 105, 18, 7.2, '#222222', true);
  T(`Периметр ${fmt(d.perimetr)} м · высота ${fmt(d.vysota)} м`, 105, 25, 4.4, '#444444', false);
  R(12, 32, 186, 30, '#fff3c9', 0.4);
  T(`Нужно рулонов: ${d.rulonov} шт. (с запасным: ${d.sZapasom} шт.)`, 18, 43, 5.6, '#b30062', true, true);
  T(`Полос из рулона: ${d.polosIzRulona} · всего полос: ${d.vsegoPolos} · длина полосы: ${fmt(d.dlinaPolosy)} м`, 18, 52, 4.4, '#222222', false, true);
  T(`Рулон: ${fmt(d.shirinaRul)} × ${fmt(d.dlinaRul)} м · запас на подрезку: ${fmt(d.zapasCm)} см · клея примерно: ${d.kleyaPachek} пач.`, 18, 58, 4.2, '#444444', false, true);

  T('Как считали', 12, 74, 5.2, '#222222', true, true);
  let y = 82;
  d.shagi.forEach((s, i) => {
    T(`${i + 1}. ${s}`, 12, y, 4.2, '#222222', false, true);
    y += 8;
  });

  // Схема развёртки стен
  const topY = y + 10;
  const maxW = 180;
  const maxH = 54;
  const sc = Math.min(maxW / d.perimetr, maxH / d.vysota);
  const dw = d.perimetr * sc;
  const dh = d.vysota * sc;
  const sx = 105 - dw / 2;
  R(sx, topY, dw, dh, '#ffffff', 0.5);
  let px = 0;
  while (px < d.perimetr - 1e-6) {
    if (px > 0) L(sx + px * sc, topY, sx + px * sc, topY + dh, 0.2, '#999999');
    px += d.shirinaRul;
  }
  let wx = sx;
  d.steny.forEach((len, i) => {
    if (i > 0) L(wx, topY, wx, topY + dh, 0.45, '#222222');
    if (len * sc >= 16) T(`${fmt(len)} м`, wx + (len * sc) / 2, topY + dh + 6, 3.8, '#222222', false);
    wx += len * sc;
  });

  T('Заметки перед покупкой (проверь номер партии на каждом рулоне):', 12, topY + dh + 22, 4.4, '#222222', true, true);
  for (let i = 0; i < 4; i++) L(12, topY + dh + 32 + i * 10, 198, topY + dh + 32 + i * 10, 0.25, '#888888');
  return [chasti];
}

async function skachatPdf() {
  const btn = $('ob-pdf-btn');
  if (!posOboi) {
    $('ob-pdf-status').textContent = 'Сначала исправьте размеры комнаты выше.';
    return;
  }
  btn.disabled = true;
  $('ob-pdf-status').textContent = 'Собираем PDF…';
  try {
    const [reg, bold] = await Promise.all([
      fetch('../../fonts/PTSans-Regular.ttf').then((r) => r.arrayBuffer()),
      fetch('../../fonts/PTSans-Bold.ttf').then((r) => r.arrayBuffer()),
    ]);
    const bytes = await listyPdf(postroitListPdf(posOboi), [reg, bold], 'Расчёт обоев');
    savePdf(bytes, 'raschet-oboev.pdf', btn);
    $('ob-pdf-status').textContent = 'Готово – файл raschet-oboev.pdf скачан.';
  } catch {
    $('ob-pdf-status').textContent = 'Не удалось собрать PDF на этом устройстве. Сохраните страницу через «Печать».';
  } finally {
    btn.disabled = false;
  }
}

function vse() {
  syncRezhim();
  syncRulon();
  syncSovm();
  renderOboi();
  renderKraska();
  renderPlitka();
  renderLaminat();
}

const oboiInputs = [
  'ob-rezhim', 'ob-dlina', 'ob-shirina', 'ob-steny', 'ob-vysota',
  'ob-rulon', 'ob-rw', 'ob-rl', 'ob-zapas', 'ob-sovm', 'ob-rapport',
  'ob-okna-n', 'ob-okno-w', 'ob-okno-h', 'ob-dveri-n', 'ob-dver-w', 'ob-dver-h', 'ob-vychet',
];
for (const id of oboiInputs) {
  $(id).addEventListener('input', () => { schitaem('oboi'); syncRezhim(); syncRulon(); syncSovm(); renderOboi(); });
  $(id).addEventListener('change', () => { schitaem('oboi'); syncRezhim(); syncRulon(); syncSovm(); renderOboi(); });
}

for (const id of ['ob-kr-s', 'ob-kr-sloi', 'ob-kr-rashod', 'ob-kr-banka', 'ob-kr-zapas']) {
  $(id).addEventListener('input', () => { schitaem('oboi'); renderKraska(); });
}

$('ob-pl-zapas').addEventListener('input', () => { $('ob-pl-zapas').dataset.touched = '1'; });
$('ob-pl-rask').addEventListener('change', () => { syncRaskladka(); schitaem('oboi'); renderPlitka(); });
for (const id of ['ob-pl-d', 'ob-pl-sh', 'ob-pl-a', 'ob-pl-b', 'ob-pl-shov', 'ob-pl-zapas', 'ob-pl-upak']) {
  $(id).addEventListener('input', () => { schitaem('oboi'); renderPlitka(); });
}

for (const id of ['ob-lm-d', 'ob-lm-sh', 'ob-lm-a', 'ob-lm-b', 'ob-lm-upak', 'ob-lm-zapas', 'ob-lm-dver', 'ob-lm-plintus']) {
  $(id).addEventListener('input', () => { schitaem('oboi'); renderLaminat(); });
}

$('ob-pdf-btn').addEventListener('click', skachatPdf);

vse();
gotovo('oboi');
