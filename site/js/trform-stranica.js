// Страница «Формулы тригонометрии»: помощник с двумя вкладками (приведение и поиск остальных функций) и тренажёр на 84 вопроса.
import { esc } from './engine/schet.js';
import { naytiOstalnye, okruzhnostSvg, privedenie } from './engine/trform.js';
import { TRENAZHER_VOPROSY } from './engine/trform-slova.js';
import { trenazher } from './engine/trenazher.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id);

/* ---------- Вкладки помощника ---------- */
const tabBtns = [$('tf-t-priv'), $('tf-t-ost')];
const panels = [$('tf-p-priv'), $('tf-p-ost')];

function viborVkladki(idx) {
  tabBtns.forEach((b, i) => {
    b.setAttribute('aria-selected', i === idx ? 'true' : 'false');
    panels[i].hidden = i !== idx;
  });
}
tabBtns.forEach((b, i) => b?.addEventListener('click', () => {
  schitaem('trform');
  viborVkladki(i);
}));

/* ---------- Вкладка 1: Формулы приведения ---------- */
const tfFn = $('tf-fn');
const tfOpor = $('tf-opor');
const tfZnak = $('tf-znak');
const tfPrivOtvet = $('tf-priv-otvet');

function obnovitPriv() {
  const r = privedenie(tfFn.value, tfOpor.value, tfZnak.value);
  if (r.oshibka) {
    tfPrivOtvet.innerHTML = `<p class="tf-osh">${esc(r.oshibka)}</p>`;
    return;
  }
  const shagiHtml = r.shagi
    .map(([z, t]) => `<li><b>${esc(z)}.</b> ${esc(t)}</li>`)
    .join('');
  tfPrivOtvet.innerHTML =
    `<p class="sk-itogo"><span>${esc(r.virRad)} = ${esc(r.virDeg)} =</span> <b>${esc(r.itog)}</b></p>` +
    `<div class="tf-ryad-okrug">${okruzhnostSvg(r)}` +
    `<ol class="sk-shagi">${shagiHtml}</ol></div>` +
    `<p class="hint">Область определения: ${esc(r.oblast)}.</p>`;
}

[tfFn, tfOpor, tfZnak].forEach((el) => el?.addEventListener('change', () => {
  schitaem('trform');
  obnovitPriv();
}));

/* ---------- Вкладка 2: По одному значению найти остальные ---------- */
const tfFn2 = $('tf-fn2');
const tfVal = $('tf-val');
const tfCh = $('tf-ch');
const tfOstOtvet = $('tf-ost-otvet');

function obnovitOst() {
  const r = naytiOstalnye(tfFn2.value, tfVal.value, tfCh.value);
  if (r.oshibka) {
    tfOstOtvet.innerHTML = `<p class="tf-osh">${esc(r.oshibka)}</p>`;
    return;
  }
  const kartochki = [
    ['sin α', r.sinT],
    ['cos α', r.cosT],
    ['tg α', r.tgT],
    ['ctg α', r.ctgT],
  ].map(([k, v]) => `<div class="tf-karta"><span>${k}</span><b>${esc(v)}</b></div>`).join('');
  const shagiHtml = r.shagi
    .map(([z, t]) => `<li><b>${esc(z)}.</b> ${esc(t)}</li>`)
    .join('');
  tfOstOtvet.innerHTML =
    `<p class="sk-itogo"><span>${esc(r.rim)} четверть, ${esc(r.fn)} α = ${esc(r[r.fn + 'T'])}</span></p>` +
    `<div class="tf-grid">${kartochki}</div>` +
    `<ol class="sk-shagi">${shagiHtml}</ol>`;
}

[tfFn2, tfCh].forEach((el) => el?.addEventListener('change', () => {
  schitaem('trform');
  obnovitOst();
}));
tfVal?.addEventListener('input', () => {
  schitaem('trform');
  obnovitOst();
});
$('tf-primery')?.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-fn]');
  if (!btn) return;
  tfFn2.value = btn.dataset.fn;
  tfVal.value = btn.dataset.v;
  tfCh.value = btn.dataset.ch;
  schitaem('trform');
  obnovitOst();
});

/* ---------- Тренажёр (84 вопроса, без процентов) ---------- */
function peremeshat(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

if ($('tr-schet')) {
  trenazher({
    vzyat: () => peremeshat(TRENAZHER_VOPROSY).slice(0, 10),
    shag: (d) => {
      if (d.k >= 1) return null;
      const q = d.q;
      const v = peremeshat(q.v.map((t, i) => ({ t: esc(t), verno: i === 0, h: q.h })));
      return {
        pole: `<p class="mr-fraza">${esc(q.q)}</p>`,
        vopros: `<p class="hint">Раздел: ${esc(q.tip)}. Выберите верный ответ:</p>`,
        v,
      };
    },
    karta: (q) => `<div class="sk-razbor"><p><b>${esc(q.q)}</b></p><p>Ответ: <b>${esc(q.v[0])}</b></p><p>${esc(q.razbor)}</p></div>`,
    imya: (q) => `${esc(q.q)} → <b>${esc(q.v[0])}</b>`,
    nachali: () => schitaem('trform'),
  });
}

obnovitPriv();
obnovitOst();
gotovo('trform');
