// Страница «Тонкая линза»: решатель по формуле 1/F = 1/d + 1/f, чертёж SVG в масштабе и тренажёр.
import { chislom, esc, ravno } from './engine/schet.js';
import { EDINICY, parseLinzaVal, reshitLinzu, svgLinza } from './engine/linza.js';
import { KATEGORII_LINZA, VOPROSY_LINZA } from './engine/linza-slova.js';
import { trenazher } from './engine/trenazher.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id);
const edName = (k) => EDINICY.find(([x]) => x === k)?.[1] ?? 'см';

const PODPISI = {
  f: ['Фокусное расстояние F', 'Расстояние до предмета d'],
  d: ['Фокусное расстояние F', 'Расстояние до изображения f'],
  F: ['Расстояние до предмета d', 'Расстояние до изображения f'],
};

const NAZV_OTV = {
  f: 'Расстояние до изображения f',
  d: 'Расстояние до предмета d',
  F: 'Фокусное расстояние F',
};

const PRIMERY = [
  ['f', '10', '30', 'd > 2F'],
  ['f', '10', '20', 'd = 2F'],
  ['f', '10', '15', 'F < d < 2F'],
  ['f', '10', '10', 'd = F'],
  ['f', '10', '6', 'd < F (лупа)'],
  ['f', '-10', '20', 'Рассеивающая'],
];

function shagiHtml(a) {
  return `<ol class="sk-shagi">${a.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>`;
}

function solver() {
  const chto = $('ln-chto').value;
  const ed = $('ln-ed').value;
  const edN = edName(ed);
  const [nA, nB] = PODPISI[chto];
  $('ln-na').textContent = `${nA}, ${edN}`;
  $('ln-nb').textContent = `${nB}, ${edN}`;
  $('ln-nh').textContent = `Высота предмета h (необяз.), ${edN}`;

  const a = parseLinzaVal($('ln-a').value);
  const b = parseLinzaVal($('ln-b').value);
  const hRaw = $('ln-h').value.trim();
  const hVal = hRaw ? parseLinzaVal(hRaw) : null;
  const out = $('ln-otvet');

  if (!a || !b) {
    out.innerHTML = '<p>Впишите оба числа. Дробь можно через запятую (2,5) или косую черту (1/2).</p>';
    return;
  }
  if (hRaw && (!hVal || chislom(hVal) <= 0)) {
    out.innerHTML = '<p>Высота предмета h должна быть положительным числом.</p>';
    return;
  }

  const r = reshitLinzu(chto, a, b, ed, hVal);
  if (r.oshibka) {
    out.innerHTML = `<p>${esc(r.oshibka)}</p>`;
    return;
  }

  const glavVal = r.glavnyy === null ? 'нет (лучи параллельны)' : `${ravno(r.glavnyy)} ${edN}`;
  const mainLine = r.glavnyy === null
    ? `<p class="sk-itogo"><span>${NAZV_OTV[chto]}:</span> <b id="ln-res">нет изображения</b></p>`
    : `<p class="sk-itogo"><span>${NAZV_OTV[chto]}</span> <b id="ln-res">${esc(glavVal)}</b></p>`;

  const Dline = `<span class="ln-chip">D ${esc(ravno(r.D))} дптр</span>`;
  const Gline = r.G ? `<span class="ln-chip">Г ${esc(ravno(r.G))}</span>` : '';
  const Hline = r.H ? `<span class="ln-chip">H ${esc(ravno(r.H))} ${edN}</span>` : '';
  const vidChip = `<span class="ln-chip">${esc(r.vidLinzy)} линза</span>`;

  const svg = svgLinza({
    F: chislom(r.F),
    d: chislom(r.d),
    f: r.f ? chislom(r.f) : null,
    h: hVal ? chislom(hVal) : 0,
    shiroko: false,
  });

  out.innerHTML = `${mainLine}` +
    `<p class="ln-chips">${Dline}${Gline}${Hline}${vidChip}</p>` +
    `<p class="ln-opis"><b>Изображение:</b> ${esc(r.opis.kratko)}.</p>` +
    `<div class="ln-graf">${svg}</div>` +
    `<p class="hint ln-legenda">Синий луч – параллельно оси и через фокус; зелёный – через центр O; оранжевый – через фокус и параллельно оси; пунктир – мнимые продолжения.</p>` +
    shagiHtml(r.shagi);
}

const primBox = $('ln-primery');
if (primBox) {
  primBox.innerHTML = PRIMERY.map(([, a, b, n], i) => `<button type="button" class="btn" data-p="${i}">${esc(n)}</button>`).join('');
  primBox.addEventListener('click', (e) => {
    const idx = e.target.closest('[data-p]')?.dataset.p;
    if (idx === undefined) return;
    const [chto, a, b] = PRIMERY[Number(idx)];
    $('ln-chto').value = chto;
    $('ln-ed').value = 'cm';
    $('ln-a').value = a;
    $('ln-b').value = b;
    schitaem('linza');
    solver();
  });
}

for (const id of ['ln-chto', 'ln-ed', 'ln-a', 'ln-b', 'ln-h']) {
  $(id).addEventListener('input', () => {
    schitaem('linza');
    solver();
  });
}

// --- Тренажёр «Проверь себя» ---
const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const naborSel = $('tr-nabor');
const skolkoSel = $('tr-skolko');
if (naborSel) {
  naborSel.innerHTML = KATEGORII_LINZA.map(([k, t]) => `<option value="${esc(k)}">${esc(t)}</option>`).join('');
}

const vzyat = () => {
  const kat = naborSel ? naborSel.value : 'vse';
  const sk = skolkoSel ? Number(skolkoSel.value) : 5;
  const pool = kat === 'vse' ? VOPROSY_LINZA : VOPROSY_LINZA.filter((q) => q.kat === kat);
  return shuffle(pool).slice(0, Math.min(sk, pool.length));
};

const initTr = trenazher({
  vzyat,
  shag: ({ q, k }) => {
    if (k > 0) return null;
    const pole = q.svg ? `<div class="ln-graf ln-tr-svg">${svgLinza({ ...q.svg, shiroko: false })}</div>` : '';
    const v = shuffle(q.v.map((t, i) => ({
      t: esc(t),
      verno: i === 0,
      h: q.h[i === 0 ? 0 : Math.min(i - 1, q.h.length - 1)],
    })));
    return { pole, vopros: esc(q.q), v };
  },
  karta: (q) => `<p><b>Верный ответ:</b> ${esc(q.v[0])}</p><p>${esc(q.r)}</p>`,
  imya: (q) => `${esc(q.q)} — ${esc(q.v[0])}`,
  nachali: () => schitaem('linza'),
});

if (naborSel) naborSel.addEventListener('change', () => initTr());
if (skolkoSel) skolkoSel.addEventListener('change', () => initTr());

solver();
gotovo('linza');
