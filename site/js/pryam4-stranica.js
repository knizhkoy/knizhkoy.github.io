// Страница «Прямоугольник»: решатель по любым двум величинам, режим «2–4 класс», тренажёр.
import { esc } from './engine/schet.js';
import { chertyozhPryamoug, EDINICY, reshitPryamoug, VELICHINY } from './engine/pryam4.js';
import { TEMY_TR, VOPROSY } from './engine/pryam4-slova.js';
import { trenazher } from './engine/trenazher.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id);

function peremeshat(a) {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

function init() {
  const root = $('pryam4');
  if (!root) return;

  const k1El = $('pg-k1');
  const k2El = $('pg-k2');
  const v1El = $('pg-v1');
  const v2El = $('pg-v2');
  const edEl = $('pg-ed');
  const nachEl = $('pg-nach');
  const otvetEl = $('pg-otvet');

  const obnovitSpiski = () => {
    const nach = nachEl.checked;
    const dopust = nach ? VELICHINY.filter(([k]) => k !== 'd') : VELICHINY;
    for (const sel of [k1El, k2El]) {
      const prev = sel.value;
      sel.innerHTML = dopust
        .map(([k, n]) => `<option value="${k}"${k === prev ? ' selected' : ''}>${n}</option>`)
        .join('');
    }
    if (nach && (k1El.value === 'd' || !dopust.some(([k]) => k === k1El.value))) k1El.value = 'a';
    if (nach && (k2El.value === 'd' || !dopust.some(([k]) => k === k2El.value))) k2El.value = 'b';
    if (k1El.value === k2El.value) {
      k2El.value = k1El.value === 'a' ? 'b' : 'a';
    }
  };

  const schitat = (tihiy = false) => {
    if (!tihiy) schitaem('pryam4');
    const r = reshitPryamoug(k1El.value, v1El.value, k2El.value, v2El.value, {
      ed: edEl.value,
      nachalnaya: nachEl.checked,
    });
    if (r.oshibka) {
      otvetEl.innerHTML = `<p class="pg-oshibka">${esc(r.oshibka)}</p>`;
      return;
    }

    const edN = r.edN;
    const kartochki = [
      ['a', `${r.a.znak === '=' ? '' : '≈ '}${r.a.slovom} ${edN}`, 'Длина'],
      ['b', `${r.b.znak === '=' ? '' : '≈ '}${r.b.slovom} ${edN}`, 'Ширина'],
      ['P', `${r.P.znak === '=' ? '' : '≈ '}${r.P.slovom} ${edN}`, 'Периметр'],
      ['S', `${r.S.znak === '=' ? '' : '≈ '}${r.S.slovom} ${edN}²`, 'Площадь'],
    ];
    if (!r.nach) {
      kartochki.push(['d', `${r.d.znak === '=' ? '' : '≈ '}${r.d.slovom} ${edN}`, 'Диагональ']);
    }

    const itogHtml = `<div class="pg-itogi">${kartochki
      .map(([k, val, label]) => `<div class="pg-karta"><span class="pg-label">${label} ${k}</span><b id="pg-out-${k}">${esc(val)}</b></div>`)
      .join('')}</div>${r.kvadrat ? '<p class="hint">Стороны равны – это квадрат, частный случай прямоугольника.</p>' : ''}`;

    const shagiHtml = `<ol class="sk-shagi">${r.shagi
      .filter((s) => !(r.nach && s.startsWith('Диагональ:')))
      .map((s) => `<li>${esc(s)}</li>`)
      .join('')}</ol>`;

    const svg = chertyozhPryamoug({ ...r.risunok, showD: !r.nach });

    const perevodHtml = r.nach
      ? ''
      : `<details class="pg-perevod"><summary>Площадь в других единицах</summary><p>${r.perevody
          .map((x) => `<b>${esc(x.slovom)}</b> ${esc(x.n)}`)
          .join(' · ')}</p></details>`;

    otvetEl.innerHTML = `${itogHtml}<div class="sk-ryadom">${svg}${shagiHtml}</div>${perevodHtml}`;
  };

  nachEl.addEventListener('change', () => {
    obnovitSpiski();
    schitat();
  });
  for (const el of [k1El, k2El, edEl]) {
    el.addEventListener('change', () => {
      if (k1El.value === k2El.value) {
        const alt = nachEl.checked ? ['a', 'b', 'P', 'S'] : ['a', 'b', 'P', 'S', 'd'];
        const changed = el === k1El ? k2El : k1El;
        changed.value = alt.find((x) => x !== el.value) || 'b';
      }
      schitat();
    });
  }
  for (const el of [v1El, v2El]) {
    el.addEventListener('input', () => schitat());
  }

  const primery = $('pg-primery');
  if (primery) {
    primery.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-p]');
      if (!btn) return;
      const [k1, v1, k2, v2, ed] = btn.dataset.p.split('|');
      if (nachEl.checked && (k1 === 'd' || k2 === 'd')) nachEl.checked = false;
      obnovitSpiski();
      k1El.value = k1;
      v1El.value = v1;
      k2El.value = k2;
      v2El.value = v2;
      if (ed && EDINICY.some(([code]) => code === ed)) edEl.value = ed;
      schitat();
    });
  }

  // Тренажёр с кнопками-вариантами (без процентов)
  const trNabor = $('tr-nabor');
  const trSkolko = $('tr-skolko');
  const vzyat = () => {
    const tema = trNabor.value;
    const n = Number(trSkolko.value) || 10;
    const pool = VOPROSY.filter(([t]) => tema === 'vse' || t === tema);
    return peremeshat(pool).slice(0, Math.min(n, pool.length));
  };

  const tr = trenazher({
    vzyat,
    shag: ({ q, k }) => {
      if (k) return null;
      const [, vopros, verno, bednye, razbor] = q;
      const varianty = peremeshat([verno, ...bednye]).map((t) => ({
        t: esc(t),
        verno: t === verno,
        h: razbor,
      }));
      return {
        pole: `<p class="pg-tr-usl">${esc(vopros)}</p>`,
        vopros: 'Выбери верный ответ.',
        v: varianty,
      };
    },
    karta: (q) => `<p>Ответ: <b>${esc(q[2])}</b></p><p>${esc(q[4])}</p>`,
    imya: (q) => `${esc(q[1])} Ответ: <b>${esc(q[2])}</b>`,
    nachali: () => schitaem('pryam4'),
  });

  if (trNabor) trNabor.addEventListener('change', () => tr());
  if (trSkolko) trSkolko.addEventListener('change', () => tr());

  obnovitSpiski();
  schitat(true);
  gotovo('pryam4');
}

init();
