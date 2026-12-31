// Страница «Наклонение глагола»: помощник по глаголу, определитель формы и тренажёр с кнопками.
import { opredelitFormu, razborGlagola, vzyatVoprosy } from './engine/nakl.js';
import { trenazher } from './engine/trenazher.js';
import { goal } from './stats.js';

const esc = (t) =>
  String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const $ = (id) => document.getElementById(id);

function init() {
  const root = $('nakl');
  if (!root) return;

  let started = false;
  const nachali = () => {
    if (!started) {
      started = true;
      goal('play', { igra: 'nakl' });
    }
  };

  // --- Помощник 1: впишите глагол → таблица трёх наклонений ---
  const poleSlovo = $('nk-slovo');
  const outSlovo = $('nk-otvet');

  function pokazSlovo() {
    if (!poleSlovo || !outSlovo) return;
    const r = razborGlagola(poleSlovo.value);
    if (r.oshibka) {
      outSlovo.innerHTML = `<p class="hint">${esc(r.oshibka)}</p>`;
      return;
    }
    if (!r.nayden) {
      outSlovo.innerHTML = `<div class="nk-net">${r.podskazka.map((s) => `<p>${esc(s)}</p>`).join('')}</div>`;
      return;
    }
    const rows = r.stroki
      .map(([n, f]) => `<tr><th scope="row">${esc(n)}</th><td>${esc(f)}</td></tr>`)
      .join('');
    outSlovo.innerHTML =
      `<p class="nk-zag"><b>${esc(r.slovo)}</b> <span class="hint">(${esc(r.info)})</span></p>` +
      `<div class="sk-shirokaya"><table class="sheets nk-tab"><thead><tr><th>Наклонение</th><th>Формы</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }

  if (poleSlovo) {
    poleSlovo.addEventListener('input', () => {
      nachali();
      pokazSlovo();
    });
    pokazSlovo();
  }

  const primery = $('nk-primery');
  if (primery && poleSlovo) {
    primery.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-t]');
      if (!btn) return;
      poleSlovo.value = btn.dataset.t;
      nachali();
      pokazSlovo();
    });
  }

  // --- Помощник 2: впишите форму → наклонение и признак ---
  const poleForma = $('nk-forma');
  const outForma = $('nk-fotvet');

  function pokazForma() {
    if (!poleForma || !outForma) return;
    const r = opredelitFormu(poleForma.value);
    if (r.oshibka) {
      outForma.innerHTML = `<p class="hint">${esc(r.oshibka)}</p>`;
      return;
    }
    const inf = r.glagol ? ` <span class="hint">(от глагола «${esc(r.glagol)}»)</span>` : '';
    outForma.innerHTML =
      `<p class="sk-itogo"><b>${esc(r.naklonenie)}</b>${inf}</p>` +
      `<p>${esc(r.priznak)}</p>`;
  }

  if (poleForma) {
    poleForma.addEventListener('input', () => {
      nachali();
      pokazForma();
    });
    pokazForma();
  }

  const fprimery = $('nk-fprimery');
  if (fprimery && poleForma) {
    fprimery.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-t]');
      if (!btn) return;
      poleForma.value = btn.dataset.t;
      nachali();
      pokazForma();
    });
  }

  // --- Проверьте себя: тренажёр с кнопками (trenazher.js) ---
  const trNabor = $('tr-nabor');
  const trSkolko = $('tr-skolko');
  if ($('tr-schet') && trNabor && trSkolko) {
    const perezapusk = trenazher({
      vzyat: () => vzyatVoprosy(trNabor.value, Number(trSkolko.value) || 5),
      shag: ({ q, k }) =>
        k
          ? null
          : {
              pole: `<p class="nk-q">${esc(q.tekst)}</p>`,
              vopros: 'Выберите верный ответ:',
              v: q.v.map((x) => ({ t: esc(x.t), verno: x.verno, h: x.h })),
            },
      karta: (q) =>
        `<p><b>${esc(q.tekst)}</b></p><p>Верный ответ: <b>${esc(q.otvet)}</b>. ${esc(q.poyasnenie)}</p>`,
      imya: (q) => `${esc(q.tekst)} → ${esc(q.otvet)}`,
      nachali,
    });
    trNabor.addEventListener('change', () => {
      nachali();
      perezapusk();
    });
    trSkolko.addEventListener('change', () => {
      nachali();
      perezapusk();
    });
  }

  root.dataset.gotovo = '1';
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
}
