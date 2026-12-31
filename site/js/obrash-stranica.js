// Страница «Обращение»: помощник расстановки знаков, помощник «Обращение или подлежащее?» и тренажёр.
import {
  poluchitPredlozheniya,
  poluchitPrimeryRoli,
  proveritRol,
  proveritZnaki,
  sborPredlozheniya,
  sleduyushchiyZnak,
  vzyatVoprosy,
} from './engine/obrash.js';
import { esc } from './engine/schet.js';
import { trenazher } from './engine/trenazher.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id);
const IGR = 'obrash';

const predlozheniya = poluchitPredlozheniya();
const primeryRoli = poluchitPrimeryRoli();

/* ---------- Помощник 1: Расставьте знаки ---------- */
let curIdx = 0;
let vybrano = {};

function risovatZnaki() {
  const item = predlozheniya[curIdx];
  const pole = $('or-pole');
  if (!pole || !item) return;

  const chasti = [];
  for (let i = 0; i < item.slova.length; i++) {
    chasti.push(`<span class="obrash-slovo">${esc(item.slova[i])}</span>`);
    if (i < item.slova.length - 1) {
      const z = vybrano[i] || '';
      const metka = z === ',' ? ',' : z === '!' ? '!' : '·';
      const kl = z ? 'obrash-gap est' : 'obrash-gap';
      chasti.push(
        `<button type="button" class="${kl}" data-gap="${i}" aria-label="Знак после слова «${esc(item.slova[i])}»: ${z ? esc(z) : 'нет знака'}">${metka}</button>`
      );
    } else {
      chasti.push(`<span class="obrash-konec">${esc(item.konec)}</span>`);
    }
  }
  pole.innerHTML = chasti.join(' ');
  pokazatItogZnakov();
}

function pokazatItogZnakov() {
  const item = predlozheniya[curIdx];
  const out = $('or-otvet');
  if (!out || !item) return;

  const r = proveritZnaki(item, vybrano);
  const sobr = sborPredlozheniya(item, vybrano);
  const statusKl = r.verno ? 'da' : 'net';
  out.innerHTML =
    `<p class="sk-stroka"><b>Ваш вариант:</b> ${esc(sobr)}</p>` +
    `<p class="obrash-status ${statusKl}">${esc(r.soobshchenie)}</p>` +
    (r.verno
      ? `<p><b>Схема:</b> <span class="obrash-shema">${esc(r.shema)}</span></p><p>${esc(r.razbor)}</p>`
      : `<p class="hint">Нажимайте на кружки между словами: пусто → запятая «,» → восклицательный знак «!».</p>`);
}

function vybratPredl(idx, silent = false) {
  curIdx = (idx + predlozheniya.length) % predlozheniya.length;
  vybrano = {};
  const sel = $('or-predl');
  if (sel) sel.value = String(curIdx);
  if (!silent) schitaem(IGR);
  risovatZnaki();
}

const selPredl = $('or-predl');
if (selPredl) {
  selPredl.addEventListener('change', () => vybratPredl(Number(selPredl.value)));
}
const btnPrev = $('or-prev');
if (btnPrev) btnPrev.addEventListener('click', () => vybratPredl(curIdx - 1));
const btnNext = $('or-next');
if (btnNext) btnNext.addEventListener('click', () => vybratPredl(curIdx + 1));
const btnShow = $('or-pokazat');
if (btnShow) {
  btnShow.addEventListener('click', () => {
    schitaem(IGR);
    vybrano = { ...predlozheniya[curIdx].znaki };
    risovatZnaki();
  });
}
const btnReset = $('or-sbros');
if (btnReset) {
  btnReset.addEventListener('click', () => {
    schitaem(IGR);
    vybrano = {};
    risovatZnaki();
  });
}
const orPole = $('or-pole');
if (orPole) {
  orPole.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-gap]');
    if (!btn) return;
    schitaem(IGR);
    const i = Number(btn.dataset.gap);
    const nov = sleduyushchiyZnak(vybrano[i] || '');
    if (nov) vybrano[i] = nov;
    else delete vybrano[i];
    risovatZnaki();
  });
}

/* ---------- Помощник 2: Обращение или подлежащее? ---------- */
let rolIdx = 0;
let rolOtv = {};
let pokazatRazbor = false;

function obnovitRol() {
  const item = primeryRoli[rolIdx];
  const fraza = $('or-rol-fraza');
  const out = $('or-rol-otvet');
  if (!item || !fraza || !out) return;

  const escSlovo = esc(item.slovo);
  fraza.innerHTML = esc(item.predlozhenie).replace(escSlovo, `<mark>${escSlovo}</mark>`);

  const r = proveritRol(item, rolOtv);
  const otvetHtml = `<p class="sk-stroka"><b>Ответ:</b> ${esc(r.itog)}</p><p>${esc(r.razbor)}</p>`;
  let html = otvetHtml;
  if (r.vseZapolneny) {
    html =
      `<p class="obrash-status ${r.verno ? 'da' : 'net'}">${r.verno ? 'Ваш разбор верный!' : 'Есть неточность в ответах выше.'}</p>` +
      (r.podskazka && !r.verno ? `<p class="hint">${esc(r.podskazka)}</p>` : '') +
      html;
  } else {
    html = '<p class="hint">Ответьте на три вопроса – страница проверит разбор.</p><p><button type="button" class="btn" id="or-rol-pokazat">Показать разбор</button></p>';
  }
  if (pokazatRazbor) html = otvetHtml;
  out.innerHTML = html;
}

function vybratRolPrimer(idx, silent = false) {
  rolIdx = (idx + primeryRoli.length) % primeryRoli.length;
  rolOtv = {};
  pokazatRazbor = false;
  const sel = $('or-rol-sel');
  if (sel) sel.value = String(rolIdx);
  document.querySelectorAll('#or-rol input[type="radio"]').forEach((el) => {
    el.checked = false;
  });
  if (!silent) schitaem(IGR);
  obnovitRol();
}

const selRol = $('or-rol-sel');
if (selRol) {
  selRol.addEventListener('change', () => vybratRolPrimer(Number(selRol.value)));
}
const rolBox = $('or-rol');
if (rolBox) {
  rolBox.addEventListener('change', (e) => {
    const inp = e.target.closest('input[type="radio"]');
    if (!inp) return;
    schitaem(IGR);
    pokazatRazbor = false;
    rolOtv[inp.name.replace('or-q-', '')] = inp.value === 'da';
    obnovitRol();
  });
}

$('or-rol-otvet')?.addEventListener('click', (e) => {
  if (!e.target.closest('#or-rol-pokazat')) return;
  schitaem(IGR);
  pokazatRazbor = true;
  obnovitRol();
});

// Инициализация обоих помощников при открытии страницы
vybrano = { ...predlozheniya[0].znaki };
risovatZnaki();
vybratRolPrimer(0, true);

/* ---------- Тренажёр (trenazher.js, без процентов) ---------- */
if ($('tr-schet') && $('tr-pole') && $('tr-varianty')) {
  const tr = trenazher({
    vzyat: () => vzyatVoprosy($('tr-nabor')?.value || 'vse', Number($('tr-skolko')?.value || 10)),
    shag: ({ q, k }) => (k ? null : {
      pole: `<p class="mr-fraza">${esc(q.fraza)}</p>`,
      vopros: esc(q.vopros),
      v: q.varianty.map((x) => ({ t: esc(x.t), verno: x.verno, h: x.h })),
    }),
    karta: (q) => `<p class="sk-stroka"><b>${esc(q.fraza)}</b></p><p>Ответ: <b>${esc(q.otvet)}</b></p>`,
    imya: (q) => `${esc(q.fraza)} – ${esc(q.otvet)}`,
    nachali: () => schitaem(IGR),
  });
  for (const id of ['tr-nabor', 'tr-skolko']) {
    const el = $(id);
    if (el) el.addEventListener('change', () => { schitaem(IGR); tr(); });
  }
}

gotovo(IGR);
