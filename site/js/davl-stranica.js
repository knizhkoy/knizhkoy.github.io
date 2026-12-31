// Страница «Давление»: решатель (3 вкладки), SVG-чертежи, перевод единиц и тренажёр на 64 вопроса.
import { schitatTverdoe, schitatZhidkost, schitatPress, svgSravnenie, najtiZhidkost } from './engine/davl.js';
import { VOPROSY } from './engine/davl-slova.js';
import { trenazher } from './engine/trenazher.js';
import { gotovo, schitaem } from './engine/zadachka.js';
import { esc } from './engine/schet.js';

const $ = (id) => document.getElementById(id);

const peremesh = (a) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

let tekVkladka = 'tverdoe';

function pokazatVkladku(k) {
  tekVkladka = k;
  for (const name of ['tverdoe', 'zhidkost', 'press']) {
    const btn = $(`dl-tab-${name}`);
    const pan = $(`dl-pan-${name}`);
    if (btn) btn.setAttribute('aria-pressed', String(name === k));
    if (pan) pan.hidden = name !== k;
  }
  schitat();
}

function vidimostTverdoe() {
  const chto = $('dl-tv-chto').value;
  const vidF = $('dl-tv-vidf').value;
  $('dl-tv-row-vidf').hidden = chto === 'F';
  $('dl-tv-row-f').hidden = chto === 'F' || vidF !== 'F';
  $('dl-tv-row-m').hidden = chto === 'F' || vidF !== 'm';
  $('dl-tv-row-s').hidden = chto === 'S';
  $('dl-tv-row-p').hidden = chto === 'p';
}

function vidimostZhidkost() {
  const chto = $('dl-zh-chto').value;
  $('dl-zh-row-rho').hidden = chto === 'rho';
  $('dl-zh-row-zhid').hidden = chto === 'rho';
  $('dl-zh-row-h').hidden = chto === 'h';
  $('dl-zh-row-p').hidden = chto === 'p';
}

function vidimostPress() {
  const chto = $('dl-pr-chto').value;
  $('dl-pr-row-f1').hidden = chto === 'F1';
  $('dl-pr-row-f2').hidden = chto === 'F2';
  $('dl-pr-row-s1').hidden = chto === 'S1';
  $('dl-pr-row-s2').hidden = chto === 'S2';
}

function getG() {
  return $('dl-g-98')?.checked ? 9.8 : 10;
}

function renderOtvet(r) {
  if (r.err) {
    $('dl-otvet').innerHTML = `<p class="hint">${r.err}</p>`;
    return;
  }
  const edHtml = r.ed
    ? `<div class="davl-ed">${r.ed.map((e) => `<span><b>${esc(e.t)}</b>${esc(e.n)}</span>`).join('')}</div>`
    : '';
  const shagiHtml = `<ol class="sk-shagi">${r.shagi.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>`;
  $('dl-otvet').innerHTML = `<p class="sk-itogo">Ответ: <b>${esc(r.itog)}</b></p>`
    + `<div class="sk-ryadom"><div class="davl-svg">${r.svg}</div><div>${shagiHtml}</div></div>`
    + edHtml;
}

function schitat() {
  const g = getG();
  if (tekVkladka === 'tverdoe') {
    vidimostTverdoe();
    renderOtvet(schitatTverdoe({
      chto: $('dl-tv-chto').value,
      vidF: $('dl-tv-vidf').value,
      F: $('dl-tv-f').value,
      m: $('dl-tv-m').value,
      S: $('dl-tv-s').value,
      p: $('dl-tv-p').value,
      edF: $('dl-tv-edf').value,
      edM: $('dl-tv-edm').value,
      edS: $('dl-tv-eds').value,
      edP: $('dl-tv-edp').value,
      opory: $('dl-tv-opory').value,
      g,
    }));
  } else if (tekVkladka === 'zhidkost') {
    vidimostZhidkost();
    renderOtvet(schitatZhidkost({
      chto: $('dl-zh-chto').value,
      zhid: $('dl-zh-zhid').value,
      rho: $('dl-zh-rho').value,
      h: $('dl-zh-h').value,
      p: $('dl-zh-p').value,
      edH: $('dl-zh-edh').value,
      edP: $('dl-zh-edp').value,
      g,
    }));
  } else {
    vidimostPress();
    renderOtvet(schitatPress({
      chto: $('dl-pr-chto').value,
      F1: $('dl-pr-f1').value,
      F2: $('dl-pr-f2').value,
      S1: $('dl-pr-s1').value,
      S2: $('dl-pr-s2').value,
      edF1: $('dl-pr-edf1').value,
      edF2: $('dl-pr-edf2').value,
      edS1: $('dl-pr-eds1').value,
      edS2: $('dl-pr-eds2').value,
    }));
  }
}

// События решателя
for (const name of ['tverdoe', 'zhidkost', 'press']) {
  const btn = $(`dl-tab-${name}`);
  if (btn) btn.addEventListener('click', () => { schitaem('davl'); pokazatVkladku(name); });
}

const root = $('davl');
if (root) {
  root.addEventListener('input', (e) => {
    if (e.target.closest('#dl-reshatel')) { schitaem('davl'); schitat(); }
  });
  root.addEventListener('change', (e) => {
    if (e.target.id === 'dl-zh-zhid') {
      const z = najtiZhidkost(e.target.value);
      if (z) $('dl-zh-rho').value = String(z.rho);
    }
    if (e.target.closest('#dl-reshatel')) { schitaem('davl'); schitat(); }
  });
}

// Тренажёр «Проверь себя» (без процентов!)
function vzyatVoprosy() {
  const tip = $('dl-tr-tip').value;
  const kol = Number($('dl-tr-kol').value) || 8;
  const pool = tip === 'vse' ? VOPROSY : VOPROSY.filter((q) => q.t === tip);
  return peremesh(pool).slice(0, Math.min(kol, pool.length));
}

if ($('tr-schet')) {
  const tr = trenazher({
    vzyat: vzyatVoprosy,
    shag: ({ q, k }) => {
      if (k) return null;
      const pole = q.ris ? `<div class="davl-sravn">${svgSravnenie(q.ris)}</div>` : '';
      const opts = q.v.map((t, i) => ({ t: esc(t), verno: i === q.o, h: q.h }));
      return { pole, vopros: esc(q.q), v: q.ris ? opts : peremesh(opts) };
    },
    karta: (q) => `<p><b>Верный ответ:</b> ${esc(q.v[q.o])}</p><p class="hint">${esc(q.h)}</p>`,
    imya: (q) => `${esc(q.q)} – ${esc(q.v[q.o])}`,
    nachali: () => schitaem('davl'),
  });
  $('dl-tr-tip').addEventListener('change', () => tr());
  $('dl-tr-kol').addEventListener('change', () => tr());
}

schitat();
gotovo('davl');
