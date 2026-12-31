// Четырёхугольники: решатель с 3 вкладками (угол, площадь, определи вид) и тренажёр «Проверь себя».
import {
  UGOL_VIDY,
  PLOSHCHAD_VIDY,
  SVOYSTVA,
  reshitUgol,
  reshitPloshchad,
  opredelitVid,
  svgFigur,
  tochkiFig,
} from './engine/chetyr.js';
import { VOPROSY } from './engine/chetyr-slova.js';
import { trenazher } from './engine/trenazher.js';
import { gotovo, schitaem } from './engine/zadachka.js';
import { esc } from './engine/schet.js';

const $ = (id) => document.getElementById(id);
const shagi = (a) => `<ol class="sk-shagi">${a.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>`;
const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/* ---------- Вкладки решателя ---------- */
const tabBtns = [...document.querySelectorAll('#ch-tabs button')];
const panels = {
  ugol: $('ch-panel-ugol'),
  ploshchad: $('ch-panel-ploshchad'),
  vid: $('ch-panel-vid'),
};

function openTab(key, userAction = false) {
  for (const btn of tabBtns) {
    const active = btn.dataset.tab === key;
    btn.classList.toggle('primary', active);
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
  }
  for (const [k, el] of Object.entries(panels)) {
    el.hidden = k !== key;
  }
  if (userAction) schitaem('chetyr');
}

for (const btn of tabBtns) {
  btn.addEventListener('click', () => openTab(btn.dataset.tab, true));
}

/* ---------- Вкладка 1: Найди угол ---------- */
const uVid = $('ch-u-vid');
const uPolya = $('ch-u-polya');
const uOtvet = $('ch-u-otvet');

function buildUgolFields() {
  const spec = UGOL_VIDY[uVid.value];
  uPolya.className = `sk-polya sk-p${Math.min(3, spec.polya.length)}`;
  uPolya.innerHTML = spec.polya
    .map(
      ([lbl, val], i) =>
        `<label>${esc(lbl)} <input id="ch-u-${i + 1}" type="text" maxlength="20" inputmode="decimal" autocomplete="off" value="${esc(val)}"></label>`
    )
    .join('');
}

function calcUgol() {
  const vals = [...uPolya.querySelectorAll('input')].map((el) => el.value);
  const r = reshitUgol(uVid.value, vals);
  if (r.oshibka) {
    uOtvet.innerHTML = `<p>${esc(r.oshibka)}</p>`;
    return;
  }
  uOtvet.innerHTML =
    `<p class="sk-itogo"><span>Ответ:</span> <b id="ch-u-itog">${esc(r.itog)}</b></p>` +
    `<div class="sk-ryadom">${svgFigur(r.risunok, { aria: r.vidNazv })}` +
    `<div><p><b>${esc(r.vidNazv)}</b></p>${shagi(r.shagi)}</div></div>`;
}

uVid.addEventListener('change', () => {
  schitaem('chetyr');
  buildUgolFields();
  calcUgol();
});
uPolya.addEventListener('input', () => {
  schitaem('chetyr');
  calcUgol();
});
buildUgolFields();
calcUgol();

/* ---------- Вкладка 2: Площадь ---------- */
const sVid = $('ch-s-vid');
const sPolya = $('ch-s-polya');
const sEd = $('ch-s-ed');
const sOtvet = $('ch-s-otvet');

function buildPloshchadFields() {
  const spec = PLOSHCHAD_VIDY[sVid.value];
  sPolya.className = `sk-polya sk-p${Math.min(4, spec.polya.length)}`;
  sPolya.innerHTML = spec.polya
    .map(
      ([lbl, val], i) =>
        `<label>${esc(lbl)} <input id="ch-s-${i + 1}" type="text" maxlength="20" inputmode="decimal" autocomplete="off" value="${esc(val)}"></label>`
    )
    .join('');
}

function calcPloshchad() {
  const vals = [...sPolya.querySelectorAll('input')].map((el) => el.value);
  const r = reshitPloshchad(sVid.value, vals);
  if (r.oshibka) {
    sOtvet.innerHTML = `<p>${esc(r.oshibka)}</p>`;
    return;
  }
  const ed = sEd.value ? ` ${sEd.value}²` : '';
  sOtvet.innerHTML =
    `<p class="sk-itogo"><span>S ${r.okrugleno ? '≈' : '='}</span> <b id="ch-s-itog">${esc(r.slovom)}${ed}</b></p>` +
    `<div class="sk-ryadom">${svgFigur(r.risunok, { aria: 'Четырёхугольник ABCD, площадь' })}${shagi(r.shagi)}</div>`;
}

sVid.addEventListener('change', () => {
  schitaem('chetyr');
  buildPloshchadFields();
  calcPloshchad();
});
sPolya.addEventListener('input', () => {
  schitaem('chetyr');
  calcPloshchad();
});
sEd.addEventListener('change', () => {
  schitaem('chetyr');
  calcPloshchad();
});
buildPloshchadFields();
calcPloshchad();

/* ---------- Вкладка 3: Определи вид ---------- */
const vChecks = $('ch-v-checks');
const vOtvet = $('ch-v-otvet');

function calcVid() {
  const state = {};
  for (const [k] of SVOYSTVA) {
    const el = $(`ch-v-${k}`);
    state[k] = Boolean(el?.checked);
  }
  const r = opredelitVid(state);
  vOtvet.innerHTML =
    `<p class="sk-itogo"><span>Вид:</span> <b id="ch-v-itog">${esc(r.nazv)}</b></p>` +
    `<div class="sk-ryadom">${svgFigur(r.risunok, { aria: r.nazv })}<p>${esc(r.poyasnenie)}</p></div>`;
}

vChecks.addEventListener('change', () => {
  schitaem('chetyr');
  calcVid();
});
calcVid();

/* ---------- Тренажёр «Проверь себя» ---------- */
function vzyatVoprosy(nabor, skolko) {
  const pool = nabor === 'vse' ? VOPROSY : VOPROSY.filter((q) => q.tip === nabor);
  return shuffle(pool).slice(0, Math.min(skolko, pool.length));
}

function risujVoprosFig(figKey) {
  const map = {
    kvadrat: { pts: tochkiFig('kvadrat'), pryamye: [0, 1, 2, 3], equalSides: true },
    romb: { pts: tochkiFig('romb', { d1: 10, d2: 6 }), diag: true, pryamoyDiag: true, equalSides: true },
    pryamougolnik: { pts: tochkiFig('pryamougolnik'), pryamye: [0, 1, 2, 3] },
    parallelogramm: { pts: tochkiFig('parallelogramm', { a: 10, b: 6, A: 65 }) },
    pr_trap: { pts: tochkiFig('pr_trap', { a: 10, b: 6, A: 60 }), pryamye: [0, 1] },
    rb_trap: { pts: tochkiFig('rb_trap', { a: 12, b: 6, A: 65 }) },
    trap: { pts: tochkiFig('trap', { a: 12, b: 6, h: 5, off: 2 }) },
    vpisannyy: { pts: tochkiFig('vpisannyy'), okruzhnost: true },
  };
  return map[figKey] ? svgFigur(map[figKey], { w: 280, h: 170, pad: 26, aria: 'Четырёхугольник на чертеже' }) : '';
}

const trNabor = $('tr-nabor');
const trSkolko = $('tr-skolko');
const tr = trenazher({
  vzyat: () => vzyatVoprosy(trNabor.value, Number(trSkolko.value)),
  shag: ({ q, k }) => {
    if (k > 0) return null;
    const poleHtml = q.fig ? `<div class="ch-tr-fig">${risujVoprosFig(q.fig)}</div>` : '';
    const opts = q.v.map((t, i) => ({
      t: esc(t),
      verno: i === q.ok,
      h: q.h,
    }));
    return {
      pole: poleHtml,
      vopros: esc(q.q),
      v: opts,
    };
  },
  karta: (q) => `<p><b>Ответ: ${esc(q.v[q.ok])}</b></p><p>${esc(q.razbor)}</p>`,
  imya: (q) => `${esc(q.q)} Ответ: ${esc(q.v[q.ok])}`,
  nachali: () => schitaem('chetyr'),
});

trNabor.addEventListener('change', () => {
  schitaem('chetyr');
  tr();
});
trSkolko.addEventListener('change', () => {
  schitaem('chetyr');
  tr();
});

gotovo('chetyr');
