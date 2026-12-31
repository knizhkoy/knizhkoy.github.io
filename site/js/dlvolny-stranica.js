// Страница «Длина волны»: живой решатель λ = v · T = v / ν, переход между средами, SVG-волна и тренажёр.
import { esc } from './engine/schet.js';
import { formatChislo, perehodSredy, reshitVolnu, risunokVolny, sozdatVoprosy } from './engine/dlvolny.js';
import { NAZV_VEL, SREDY } from './engine/dlvolny-slova.js';
import { trenazher } from './engine/trenazher.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id);

const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// Подобрать наглядное число периодов и цвет кривой для SVG-волны.
function paramVolny(res) {
  let stroke = '#1e5bb8';
  if (res.cvet) stroke = res.cvet.hex;
  // Мягко меняем число периодов от 1,5 до 4,5 по логарифму частоты
  const lg = Math.log10(res.si.nu);
  let count = 2.5;
  if (Number.isFinite(lg)) {
    const norm = Math.max(0, Math.min(1, (lg - 1.5) / 13.5));
    count = 1.5 + Math.round(norm * 6) * 0.5;
  }
  return { count, stroke };
}

function obnovitReshatel() {
  const vvod = {};
  for (const k of ['l', 'v', 'nu', 'T']) {
    const val = $(`dv-${k}`).value;
    const ed = $(`dv-${k}-ed`).value;
    vvod[k] = { val, ed };
  }
  const res = reshitVolnu(vvod);
  const out = $('dv-otvet');
  if (res.oshibka) {
    out.innerHTML = `<p>${esc(res.oshibka)}</p>`;
    return;
  }

  const cards = ['l', 'v', 'nu', 'T'].map((k) => {
    const naiden = !res.izvestno.includes(k);
    const p = res.pokaz[k];
    const sub = p.udobText !== p.siText ? `<div class="dlvolny-card-sub">или ${p.siHtml}</div>` : '';
    return `<div class="dlvolny-card${naiden ? ' dlvolny-naiden' : ''}">
      <div class="dlvolny-card-lbl">${NAZV_VEL[k].nazv} ${NAZV_VEL[k].simvol}${naiden ? ' (найдено)' : ''}</div>
      <div class="dlvolny-card-val" id="dv-res-${k}">${p.udobHtml}</div>
      ${sub}
    </div>`;
  }).join('');

  const cvetBlock = res.cvet
    ? `<p class="dlvolny-cvet" id="dv-cvet" style="background:${res.cvet.bg};color:${res.cvet.tekst}"><span class="dlvolny-swatch" style="background:${res.cvet.hex}"></span>Видимый свет: ${esc(res.cvet.nazv.toLowerCase())} (${formatChislo(res.cvet.nm)} нм)</p>`
    : '';

  const { count, stroke } = paramVolny(res);
  const svg = risunokVolny({
    count,
    lText: `λ = ${res.pokaz.l.udobText}`,
    aText: 'A',
    stroke,
  });

  const shagiHtml = `<ol class="sk-shagi">${res.shagi.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>`;
  out.innerHTML = `<div class="dlvolny-itog-grid">${cards}</div>${cvetBlock}<div class="sk-ryadom"><div class="dlvolny-volna">${svg}</div><div>${shagiHtml}</div></div>`;
}

function obnovitPerehod() {
  const v1 = Number($('dv-p-v1').value);
  const v2 = Number($('dv-p-v2').value);
  const nuRaw = String($('dv-p-nu').value).trim().replace(',', '.');
  const nu = Number(nuRaw);
  const out = $('dv-p-otvet');
  if (!nuRaw || !Number.isFinite(nu) || nu <= 0) {
    out.innerHTML = '<p>Введите положительную частоту в герцах.</p>';
    return;
  }
  const r = perehodSredy(v1, v2, nu);
  if (r.oshibka) {
    out.innerHTML = `<p>${esc(r.oshibka)}</p>`;
    return;
  }
  const kak = r.raz > 1 ? `увеличится в ${formatChislo(r.raz)} раза` : r.raz < 1 ? `уменьшится в ${formatChislo(1 / r.raz)} раза` : 'не изменится';
  out.innerHTML = `<p class="sk-itogo"><span>Частота прежняя:</span> <b>${formatChislo(r.nu, { html: true })} Гц</b></p>
    <ol class="sk-shagi">
      <li>В первой среде (${formatChislo(r.v1)} м/с): λ₁ = ${formatChislo(r.v1)} : ${formatChislo(r.nu)} = ${formatChislo(r.l1, { html: true })} м</li>
      <li>Во второй среде (${formatChislo(r.v2)} м/с): λ₂ = ${formatChislo(r.v2)} : ${formatChislo(r.nu)} = ${formatChislo(r.l2, { html: true })} м</li>
      <li>Длина волны ${kak}.</li>
    </ol>`;
}

// Инициализация решателя
for (const k of ['l', 'v', 'nu', 'T']) {
  $(`dv-${k}`).addEventListener('input', () => { schitaem('dlvolny'); obnovitReshatel(); });
  $(`dv-${k}-ed`).addEventListener('change', () => { schitaem('dlvolny'); obnovitReshatel(); });
}

// Кнопки готовых скоростей (ставят v, очищают лишнее третье поле если заполнено 3)
const sredyWrap = $('dv-sredy');
if (sredyWrap) {
  sredyWrap.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-sreda]');
    if (!btn) return;
    schitaem('dlvolny');
    const id = btn.dataset.sreda;
    if (id === 'primer-svet') {
      $('dv-v').value = '3 · 10⁸';
      $('dv-v-ed').value = 'ms';
      $('dv-l').value = '500';
      $('dv-l-ed').value = 'nm';
      $('dv-nu').value = '';
      $('dv-T').value = '';
      obnovitReshatel();
      return;
    }
    const sr = SREDY.find((s) => s.id === id);
    if (!sr) return;
    $('dv-v').value = sr.v >= 1e6 ? '3 · 10⁸' : String(sr.v);
    $('dv-v-ed').value = 'ms';
    // Если сейчас заполнены все три других поля, оставляем частоту
    const other = ['l', 'nu', 'T'].filter((k) => $(`dv-${k}`).value.trim() !== '');
    if (other.length >= 2) {
      for (const k of other.slice(1)) $(`dv-${k}`).value = '';
    } else if (other.length === 0) {
      $('dv-nu').value = sr.v >= 1e6 ? '100' : '500';
      $('dv-nu-ed').value = sr.v >= 1e6 ? 'mgz' : 'gz';
    }
    obnovitReshatel();
  });
}

// Кнопка очистки
const clearBtn = $('dv-ochistit');
if (clearBtn) {
  clearBtn.addEventListener('click', () => {
    for (const k of ['l', 'v', 'nu', 'T']) $(`dv-${k}`).value = '';
    obnovitReshatel();
  });
}

// Переход из среды в среду
for (const id of ['dv-p-v1', 'dv-p-v2', 'dv-p-nu']) {
  $(id).addEventListener('input', () => { schitaem('dlvolny'); obnovitPerehod(); });
  $(id).addEventListener('change', () => { schitaem('dlvolny'); obnovitPerehod(); });
}

// Тренажёр (trenazher.js, >= 60 вопросов, без процентов)
const VSE_VOPROSY = sozdatVoprosy();
const trNabor = $('tr-nabor');
const trSkolko = $('tr-skolko');

const tr = trenazher({
  vzyat: () => {
    const tip = trNabor ? trNabor.value : 'vse';
    const n = trSkolko ? Number(trSkolko.value) : 5;
    const pool = tip === 'vse' ? VSE_VOPROSY : VSE_VOPROSY.filter((q) => q.tip === tip);
    return shuffle(pool).slice(0, n);
  },
  shag: ({ q, k }) => (k ? null : {
    pole: q.pole ? `<div class="dlvolny-volna">${q.pole}</div>` : '',
    vopros: esc(q.vopros),
    v: q.v.map((x) => ({ t: esc(x.t), verno: x.verno, h: x.h })),
  }),
  karta: (q) => `<p><b>Ответ: ${esc(q.otvet)}</b></p><p>${esc(q.razbor)}</p>`,
  imya: (q) => `${esc(q.vopros)} Ответ: <b>${esc(q.otvet)}</b>`,
  nachali: () => schitaem('dlvolny'),
});

if (trNabor) trNabor.addEventListener('change', () => tr());
if (trSkolko) trSkolko.addEventListener('change', () => tr());

obnovitReshatel();
obnovitPerehod();
gotovo('dlvolny');
