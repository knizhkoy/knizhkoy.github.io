// Страница «Вирусы»: интерактивная схема трёх вирусов, размножение бактериофага по шагам и тренажёр.
import { esc } from './engine/schet.js';
import {
  chastiVirusa,
  ETAPY_FAGA,
  etapPoNomeru,
  kartaRazbora,
  opisatChast,
  POR_VIRUSOV,
  predydushchiyEtap,
  risunokEtapa,
  risunokVirusa,
  sleduyushchiyEtap,
  VIRUSY,
  vzyatVoprosy,
} from './engine/virus.js';
import { trenazher } from './engine/trenazher.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id);

function initVirusy() {
  const koren = $('virus');
  if (!koren) return;

  // --- Интерактивная схема трёх вирусов ---
  let vid = 'fag';
  let chast = chastiVirusa(vid)[0].id;
  const selVid = $('vr-vid');
  const shema = $('vr-shema');
  const knopkiChastey = $('vr-chasti');
  const otvet = $('vr-otvet');

  function narisovatVirus(igral = false) {
    if (igral) schitaem('virus');
    const v = VIRUSY[vid];
    const c = opisatChast(vid, chast);
    shema.innerHTML = risunokVirusa(vid, c.id);
    knopkiChastey.innerHTML = v.chasti
      .map(
        (x) =>
          `<button type="button" class="btn${x.id === c.id ? ' primary' : ''}" data-chast="${esc(x.id)}" aria-pressed="${x.id === c.id}">${esc(x.nazv)}</button>`,
      )
      .join(' ');
    otvet.innerHTML =
      `<p class="sk-itogo"><b>${esc(c.nazv)}</b></p>` +
      `<p>${esc(c.rol)}</p>` +
      `<p class="hint"><strong>${esc(v.nazv)}:</strong> ${esc(v.opisanie)} Размер: ${esc(v.razmer)}. Геном: ${esc(v.genom)}. Наружная оболочка: ${esc(v.obolochka)}. Заражает: ${esc(v.kogo)}.</p>`;
  }

  function vybratChast(id) {
    if (!id) return;
    chast = id;
    narisovatVirus(true);
  }

  if (selVid) {
    if (!POR_VIRUSOV.includes(selVid.value)) selVid.value = 'fag';
    vid = selVid.value;
    chast = chastiVirusa(vid)[0].id;
    selVid.addEventListener('change', () => {
      vid = selVid.value;
      chast = chastiVirusa(vid)[0].id;
      narisovatVirus(true);
    });
  }

  shema.addEventListener('click', (e) => {
    const el = e.target.closest('[data-chast]');
    if (el) vybratChast(el.dataset.chast);
  });

  shema.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const el = e.target.closest('[data-chast]');
    if (!el) return;
    e.preventDefault();
    vybratChast(el.dataset.chast);
  });

  knopkiChastey.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-chast]');
    if (btn) vybratChast(btn.dataset.chast);
  });

  narisovatVirus(false);

  // --- Размножение бактериофага по шагам ---
  let nomerEtapa = 1;
  const poleEtapa = $('vr-etap-shema');
  const tekstEtapa = $('vr-etap-otvet');
  const btnNazad = $('vr-etap-nazad');
  const btnDalshe = $('vr-etap-dalshe');

  function narisovatEtap(igral = false) {
    if (igral) schitaem('virus');
    const e = etapPoNomeru(nomerEtapa);
    poleEtapa.innerHTML = risunokEtapa(e.n);
    tekstEtapa.innerHTML =
      `<p class="sk-itogo"><span>Этап ${e.n} из ${ETAPY_FAGA.length}</span> <b>${esc(e.nazv)}</b></p>` +
      `<p>${esc(e.kratko)}</p>` +
      `<p class="hint">${esc(e.detali)}</p>`;
    btnNazad.disabled = e.n === 1;
    btnDalshe.disabled = e.n === ETAPY_FAGA.length;
  }

  btnNazad.addEventListener('click', () => {
    nomerEtapa = predydushchiyEtap(nomerEtapa);
    narisovatEtap(true);
  });

  btnDalshe.addEventListener('click', () => {
    nomerEtapa = sleduyushchiyEtap(nomerEtapa);
    narisovatEtap(true);
  });

  narisovatEtap(false);

  // --- Тренажёр «Проверь себя» ---
  const selTema = $('vr-tr-tema');
  const selSkolko = $('vr-tr-skolko');
  const tr = trenazher({
    vzyat: () => vzyatVoprosy(selTema.value, Number(selSkolko.value)),
    shag: ({ q, k }) =>
      k
        ? null
        : {
            pole: `<p class="vr-vopros">${esc(q.v)}</p>`,
            vopros: 'Выберите верный ответ:',
            v: q.varianty,
          },
    karta: (q) => kartaRazbora(q),
    imya: (q) => `${esc(q.v)} – ${esc(q.o[q.ok])}`,
    nachali: () => schitaem('virus'),
  });

  selTema.addEventListener('change', () => {
    schitaem('virus');
    tr();
  });

  selSkolko.addEventListener('change', () => {
    schitaem('virus');
    tr();
  });

  gotovo('virus');
}

if (typeof document !== 'undefined') initVirusy();
