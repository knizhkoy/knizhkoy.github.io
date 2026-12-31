// Страница «Состав почвы»: интерактивный разрез ямы, выбор опытов и тренажёр с проверкой.
import { SLOI, OPYTY, naytiSloy, naytiOpyt, svgRazrez, vzyatVoprosy, variantyVoprosa } from './engine/pochva.js';
import { trenazher } from './engine/trenazher.js';

let goal = () => {};
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function pokazatSloy(id) {
  const s = naytiSloy(id);
  const box = $('pv-razrez');
  const out = $('pv-sloy-otvet');
  const btns = $('pv-sloy-btns');
  if (box) box.innerHTML = svgRazrez(s.id);
  if (out) {
    out.innerHTML = `<p class="pv-sloy-zag"><span class="pv-kod" style="background:${s.cvet};color:${s.cvetTeksta}">${esc(s.kod)}</span> <b>${esc(s.nazv)}</b> <span class="hint">(${esc(s.glubina)})</span></p>`
      + `<p><b>Что внутри:</b> ${esc(s.chto)}</p>`
      + `<p><b>Зачем нужен:</b> ${esc(s.zachem)}</p>`
      + `<p><b>Кто живёт:</b> ${esc(s.zhiteli)}</p>`;
  }
  if (btns) {
    btns.querySelectorAll('button[data-sloy]').forEach((b) => {
      const act = b.dataset.sloy === s.id;
      b.classList.toggle('primary', act);
      b.setAttribute('aria-pressed', act ? 'true' : 'false');
    });
  }
}

function pokazatOpyt(id) {
  const o = naytiOpyt(id);
  const out = $('pv-opyt-otvet');
  if (!out) return;
  const warn = o.vzroslyy
    ? '<p class="pv-warn"><b>Важно:</b> опыт с нагреванием и горячим стеклом проводит только взрослый.</p>'
    : '<p class="pv-safe">Этот опыт можно сделать дома или на уроке.</p>';
  out.innerHTML = `${warn}<p><b>Что делаем:</b> ${esc(o.chto)}</p><p><b>Что увидим:</b> ${esc(o.uvidim)}</p><p class="pv-dokaz"><b>Что это доказывает:</b> ${esc(o.dokaz)}</p>`;
}

function init(root) {
  let started = false;
  const nachali = () => {
    if (!started) {
      started = true;
      goal('play', { igra: 'pochva' });
    }
  };

  // Интерактивный разрез ямы
  const box = $('pv-razrez');
  const btns = $('pv-sloy-btns');
  if (btns && !btns.children.length) {
    btns.innerHTML = SLOI.map((s) => `<button type="button" class="btn" data-sloy="${s.id}" aria-pressed="false">${esc(s.kod)} ${esc(s.nazv)}</button>`).join(' ');
  }
  pokazatSloy('a1');

  const onSloyPick = (e) => {
    const el = e.target.closest('[data-sloy]');
    if (!el) return;
    nachali();
    pokazatSloy(el.dataset.sloy);
  };
  if (box) {
    box.addEventListener('click', onSloyPick);
    box.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const el = e.target.closest('[data-sloy]');
        if (!el) return;
        e.preventDefault();
        nachali();
        pokazatSloy(el.dataset.sloy);
      }
    });
  }
  if (btns) btns.addEventListener('click', onSloyPick);

  // Опыты с почвой
  const selOpyt = $('pv-opyt-vybor');
  if (selOpyt) {
    pokazatOpyt(selOpyt.value || OPYTY[0].id);
    selOpyt.addEventListener('change', () => {
      nachali();
      pokazatOpyt(selOpyt.value);
    });
  }

  // Тренажёр (trenazher.js)
  if ($('tr-pole')) {
    const tr = trenazher({
      vzyat: () => {
        const tema = $('tr-nabor')?.value || 'vse';
        const kolvo = Number($('tr-skolko')?.value || 10);
        return vzyatVoprosy(tema, kolvo);
      },
      shag: ({ q, k }) => (k ? null : {
        pole: `<p class="pv-tr-vopros">${esc(q.vopros)}</p>`,
        vopros: 'Выберите верный ответ:',
        v: variantyVoprosa(q),
      }),
      karta: (q) => `<p><b>Верный ответ:</b> ${esc(q.verno)}</p><p class="hint">${esc(q.podskazka)}</p>`,
      imya: (q) => `${esc(q.vopros)} <b>${esc(q.verno)}</b>`,
      nachali,
    });
    for (const id of ['tr-nabor', 'tr-skolko']) {
      const el = $(id);
      if (el) el.addEventListener('change', () => { nachali(); tr(); });
    }
  }

  root.dataset.gotovo = '1';
}

if (typeof document !== 'undefined') {
  const root = $('pochva');
  if (root) {
    import('./stats.js')
      .then((m) => { goal = m.goal; })
      .catch(() => {})
      .finally(() => init(root));
  }
}
