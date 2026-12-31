// Страница «Строение Земли»: интерактивный разрез, расчёт по глубине и тренажёр.
import { formatKm, razobratGlubinu, SLOI, sloyPoKodu, svgRazrez, vzyatVoprosy } from './engine/zemlya.js';
import { trenazher } from './engine/trenazher.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

let aktivnyy = 'kora';

function pokazatSloy(id) {
  const s = sloyPoKodu(id) ?? SLOI[0];
  aktivnyy = s.id;
  const shema = $('zm-shema');
  if (shema) shema.innerHTML = svgRazrez(aktivnyy);
  const knopki = $('zm-knopki');
  if (knopki) {
    for (const b of knopki.querySelectorAll('button[data-sloy]')) {
      const act = b.dataset.sloy === aktivnyy;
      b.classList.toggle('primary', act);
      b.setAttribute('aria-pressed', act ? 'true' : 'false');
    }
  }
  const info = $('zm-info');
  if (info) {
    info.innerHTML =
      `<p class="sk-itogo"><b>${esc(s.nazv)}</b> <span>${esc(s.diapazon)}</span></p>` +
      `<ul class="zm-spisok">` +
      `<li><strong>Толщина:</strong> ${esc(s.tolshch)}.</li>` +
      `<li><strong>Температура:</strong> ${esc(s.tempTekst)}.</li>` +
      `<li><strong>Состояние:</strong> ${esc(s.sostoyanie)}.</li>` +
      `<li><strong>Состав:</strong> ${esc(s.sostav)}.</li>` +
      `<li><strong>Объём:</strong> ${esc(s.obem)}.</li>` +
      `</ul>` +
      `<p>${esc(s.opisanie)}</p>`;
  }
}

function obnovitGlubinu() {
  const pole = $('zm-glubina');
  const out = $('zm-glubina-otvet');
  if (!pole || !out) return;
  const r = razobratGlubinu(pole.value);
  if (!r.ok) {
    out.innerHTML = `<p>${esc(r.oshibka)}</p>`;
    return;
  }
  out.innerHTML =
    `<p class="sk-itogo"><span>Слой:</span> <b>${esc(r.sloy.nazv)}</b></p>` +
    `<ul class="zm-spisok">` +
    `<li><strong>Глубина:</strong> ${esc(formatKm(r.glubina))} км (до центра Земли осталось ${esc(formatKm(r.doCentra))} км).</li>` +
    `<li><strong>Примерная температура:</strong> ≈ ${r.temp} °C.</li>` +
    `<li><strong>Состояние:</strong> ${esc(r.sloy.sostoyanie)}.</li>` +
    `<li><strong>Состав:</strong> ${esc(r.sloy.sostav)}.</li>` +
    `</ul>` +
    (r.zametka ? `<p class="hint">${esc(r.zametka)}</p>` : '');
}

const shemaEl = $('zm-shema');
if (shemaEl) {
  shemaEl.addEventListener('click', (e) => {
    const el = e.target.closest('[data-sloy]');
    if (!el) return;
    schitaem('zemlya');
    pokazatSloy(el.dataset.sloy);
  });
  shemaEl.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const el = e.target.closest('[data-sloy]');
    if (!el) return;
    e.preventDefault();
    schitaem('zemlya');
    pokazatSloy(el.dataset.sloy);
  });
}

const knopkiEl = $('zm-knopki');
if (knopkiEl) {
  knopkiEl.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-sloy]');
    if (!b) return;
    schitaem('zemlya');
    pokazatSloy(b.dataset.sloy);
  });
}

const glubinaEl = $('zm-glubina');
if (glubinaEl) {
  glubinaEl.addEventListener('input', () => {
    schitaem('zemlya');
    obnovitGlubinu();
  });
}

const primeryEl = $('zm-primery');
if (primeryEl && glubinaEl) {
  primeryEl.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-t]');
    if (!b) return;
    glubinaEl.value = b.dataset.t;
    schitaem('zemlya');
    obnovitGlubinu();
  });
}

if ($('tr-schet')) {
  trenazher({
    vzyat: () => vzyatVoprosy(10),
    shag: (d) => {
      if (d.k > 0) return null;
      return {
        pole: `<p class="zm-tr-vopros">${esc(d.q.vopros)}</p>`,
        vopros: '',
        v: d.q.varList.map((x) => ({ t: esc(x.t), verno: x.verno, h: x.h })),
      };
    },
    karta: (q) => `<p><strong>Ответ:</strong> ${esc(q.verno)}</p><p>${esc(q.poyasnenie)}</p>`,
    imya: (q) => `${esc(q.vopros)} – <b>${esc(q.verno)}</b>`,
    nachali: () => schitaem('zemlya'),
  });
}

pokazatSloy('kora');
obnovitGlubinu();
gotovo('zemlya');
