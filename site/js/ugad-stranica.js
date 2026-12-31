// Страница «Угадай слово»: игра на 4, 5 и 6 букв, ссылка другу, помощник и локальная статистика.
import { esc } from './engine/schet.js';
import {
  MAKS_POPYTOK,
  deshifr,
  normSlovo,
  novayaPartiya,
  pomoshchnik,
  sdelatHod,
  segodnyaStroka,
  shifr,
  statusyBukv,
  tolkoKirillica,
} from './engine/ugad.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id);
const IGRA = 'ugad';
const KEY_ST = 'kn-ugaday-slovo';

const RYADY_KLAV = [
  'ЙЦУКЕНГШЩЗХ'.split(''),
  'ФЫВАПРОЛДЖЭ'.split(''),
  'ЪЯЧСМИТЬБЮ'.split(''),
];

const PUSTAYA_STAT = () => ({
  sygrano: 0,
  pobed: 0,
  seriya: 0,
  rekord: 0,
  raspr: [0, 0, 0, 0, 0, 0],
});

function chitatHran() {
  try {
    const raw = localStorage.getItem(KEY_ST);
    if (!raw) return null;
    const obj = JSON.parse(raw);
    return obj && typeof obj === 'object' ? obj : null;
  } catch {
    return null;
  }
}

function pisatHran(obj) {
  try {
    localStorage.setItem(KEY_ST, JSON.stringify(obj));
  } catch {
    /* приватный режим */
  }
}

let saved = chitatHran();
let stat = saved?.stat ? { ...PUSTAYA_STAT(), ...saved.stat } : PUSTAYA_STAT();
let vvod = '';
let soobshchenie = '';
let tipSoob = ''; // '' | 'osh' | 'win'
let sost = null;
let uchetnayaPartiya = false;

function poluchitHashSlovo() {
  const m = /(?:^|#|&)z=([A-Za-z2-9]{4,6})/.exec(location.hash || '');
  if (!m) return null;
  return deshifr(m[1]);
}

function initSost() {
  const hashSlovo = poluchitHashSlovo();
  if (hashSlovo) {
    sost = novayaPartiya({ dlina: hashSlovo.length, rezhim: 'drug', otvet: hashSlovo, nomer: 0 });
    soobshchenie = `Друг загадал слово из ${hashSlovo.length} букв. Удачи!`;
    tipSoob = '';
    return;
  }
  const seg = segodnyaStroka();
  if (saved?.sost && typeof saved.sost.otvet === 'string' && Array.isArray(saved.sost.hody)) {
    const st = saved.sost;
    if (st.rezhim === 'den' && st.data !== seg) {
      sost = novayaPartiya({ dlina: st.dlina || 5, uroven: st.uroven || 'osn', rezhim: 'den', data: seg });
    } else {
      sost = st;
      uchetnayaPartiya = Boolean(saved.uchetnayaPartiya);
      if (typeof saved.vvod === 'string') vvod = saved.vvod;
    }
  } else {
    sost = novayaPartiya({ dlina: 5, uroven: 'osn', rezhim: 'den', data: seg });
  }
}

function sohranit() {
  pisatHran({ sost, stat, vvod, uchetnayaPartiya });
}

function risovatSetku() {
  const el = $('ug-setka');
  if (!el) return;
  el.style.setProperty('--ugad-n', String(sost.dlina));
  let html = '';
  for (let r = 0; r < MAKS_POPYTOK; r++) {
    html += '<div class="ugad-ryad">';
    const hod = sost.hody[r];
    for (let c = 0; c < sost.dlina; c++) {
      let bukva = '';
      let kl = 'ugad-kletka';
      let aria = '';
      if (hod) {
        bukva = hod.slovo[c];
        const st = hod.cvet[c];
        kl += ` ugad-${st}`;
        aria = st === 'da' ? ' на месте' : st === 'est' ? ' не на месте' : ' нет в слове';
      } else if (r === sost.hody.length && sost.status === 'igra') {
        bukva = vvod[c] || '';
        if (bukva) kl += ' ugad-vvod';
      }
      html += `<div class="${kl}" aria-label="${esc(bukva || 'пусто')}${aria}">${esc(bukva)}</div>`;
    }
    html += '</div>';
  }
  el.innerHTML = html;
}

function risovatKlav() {
  const el = $('ug-klav');
  if (!el) return;
  const st = statusyBukv(sost.hody);
  let html = '';
  for (const ryad of RYADY_KLAV) {
    html += '<div class="ugad-klav-ryad">';
    for (const ch of ryad) {
      const k = st[ch] ? ` ugad-${st[ch]}` : '';
      html += `<button type="button" class="ugad-kl${k}" data-k="${ch}">${ch}</button>`;
    }
    html += '</div>';
  }
  html += '<div class="ugad-kl-deystv">' +
    '<button type="button" class="ugad-kl" data-k="BACK">Стереть ⌫</button>' +
    '<button type="button" class="ugad-kl ugad-kl-vvod" data-k="ENTER">Ввод</button>' +
    '</div>';
  el.innerHTML = html;
}

function risovatSoob() {
  const el = $('ug-soob');
  if (!el) return;
  el.textContent = soobshchenie;
  el.className = 'ugad-soob' + (tipSoob ? ` ugad-${tipSoob}` : '');
  const nom = $('ug-nomer');
  if (nom) {
    if (sost.rezhim === 'den') nom.textContent = `Слово дня (${sost.data.split('-').reverse().join('.')}), ${sost.dlina} букв`;
    else if (sost.rezhim === 'drug') nom.textContent = `Загадка друга, ${sost.dlina} букв`;
    else nom.textContent = `Партия №${sost.nomer}, ${sost.dlina} букв`;
  }
}

function risovatStat() {
  const el = $('ug-stat-box');
  if (!el) return;
  const proc = stat.sygrano ? Math.round((stat.pobed / stat.sygrano) * 100) : 0;
  el.innerHTML =
    `<div class="ugad-stat-setka">` +
    `<div class="ugad-stat-karta"><b>${stat.sygrano}</b><span>партий</span></div>` +
    `<div class="ugad-stat-karta"><b>${proc}%</b><span>побед</span></div>` +
    `<div class="ugad-stat-karta"><b>${stat.seriya}</b><span>подряд сейчас</span></div>` +
    `<div class="ugad-stat-karta"><b>${stat.rekord}</b><span>лучшая серия</span></div>` +
    `</div>`;
}

function sinhronizirovatSelecty() {
  if ($('ug-dlina')) $('ug-dlina').value = String(sost.dlina);
  if ($('ug-uroven')) $('ug-uroven').value = sost.uroven;
}

function vse() {
  risovatSetku();
  risovatKlav();
  risovatSoob();
  risovatStat();
  sohranit();
}

function uchestKonec() {
  if (uchetnayaPartiya) return;
  uchetnayaPartiya = true;
  stat.sygrano += 1;
  if (sost.status === 'pobeda') {
    stat.pobed += 1;
    stat.seriya += 1;
    if (stat.seriya > stat.rekord) stat.rekord = stat.seriya;
    const idx = Math.min(5, Math.max(0, sost.hody.length - 1));
    stat.raspr[idx] = (stat.raspr[idx] || 0) + 1;
  } else {
    stat.seriya = 0;
  }
}

function nazhatie(k) {
  schitaem(IGRA);
  if (sost.status !== 'igra') {
    if (k === 'ENTER') novaya('sluch');
    return;
  }
  if (k === 'BACK') {
    vvod = vvod.slice(0, -1);
    soobshchenie = '';
    tipSoob = '';
    vse();
    return;
  }
  if (k === 'ENTER') {
    const r = sdelatHod(sost, vvod);
    if (!r.ok) {
      soobshchenie = r.oshibka;
      tipSoob = 'osh';
      vse();
      return;
    }
    sost = r.sost;
    vvod = '';
    if (sost.status === 'pobeda') {
      uchestKonec();
      soobshchenie = `Отгадано с ${sost.hody.length} попытки! Слово: ${sost.otvet}.`;
      tipSoob = 'win';
    } else if (sost.status === 'proigr') {
      uchestKonec();
      soobshchenie = `Попытки кончились. Было загадано: ${sost.otvet}.`;
      tipSoob = 'osh';
    } else {
      soobshchenie = '';
      tipSoob = '';
    }
    vse();
    return;
  }
  const ch = normSlovo(k);
  if (/^[А-Я]$/.test(ch) && vvod.length < sost.dlina) {
    vvod += ch;
    soobshchenie = '';
    tipSoob = '';
    vse();
  }
}

function novaya(rezhim) {
  schitaem(IGRA);
  const dlina = Number($('ug-dlina')?.value || sost.dlina || 5);
  const uroven = $('ug-uroven')?.value || sost.uroven || 'osn';
  const nomer = rezhim === 'den' ? 1 : ((sost.nomer || 0) + 1 + Math.floor(Math.random() * 500));
  sost = novayaPartiya({ dlina, uroven, rezhim, nomer, data: segodnyaStroka() });
  vvod = '';
  soobshchenie = '';
  tipSoob = '';
  uchetnayaPartiya = false;
  if (rezhim !== 'drug' && location.hash.startsWith('#z=')) {
    try { history.replaceState(null, '', location.pathname + location.search); } catch { /* noop */ }
  }
  vse();
}

function postroitPomoshchnikPolya() {
  const box = $('ug-pom-toch');
  if (!box) return;
  const d = Number($('ug-pom-dlina')?.value || 5);
  box.innerHTML = Array.from({ length: d }, (_, i) =>
    `<input type="text" maxlength="1" data-pos="${i}" aria-label="Буква на месте ${i + 1}" placeholder="·" autocomplete="off" spellcheck="false">`
  ).join('');
}

function obnovitPomoshchnik() {
  const d = Number($('ug-pom-dlina')?.value || 5);
  const toch = [...($('ug-pom-toch')?.querySelectorAll('input') || [])].map((inp) => inp.value);
  const est = $('ug-pom-est')?.value || '';
  const net = $('ug-pom-net')?.value || '';
  const r = pomoshchnik({ dlina: d, toch, est, net });
  const out = $('ug-pom-otvet');
  if (!out) return;
  if (!r.vsego) {
    out.innerHTML = '<p>Подходящих слов в словаре нет. Проверьте введённые буквы.</p>';
    return;
  }
  const dop = r.vsego > r.slova.length ? ` (показаны первые ${r.slova.length})` : '';
  out.innerHTML = `<p>Найдено слов: <b>${r.vsego}</b>${dop}.</p><div class="ugad-slova-spisok">${r.slova.map((w) => `<span class="ugad-slovo-chip">${esc(w)}</span>`).join('')}</div>`;
}

function sdelatSsylku() {
  const inp = $('ug-drug-slovo');
  const out = $('ug-drug-otvet');
  if (!inp || !out) return;
  const raw = normSlovo(inp.value);
  if (!raw) { out.innerHTML = '<p>Впишите слово из 4, 5 или 6 букв.</p>'; return; }
  if (!tolkoKirillica(raw)) { out.innerHTML = '<p>Нужны только русские буквы без пробелов.</p>'; return; }
  if (raw.length < 4 || raw.length > 6) { out.innerHTML = '<p>Слово должно быть длиной 4, 5 или 6 букв.</p>'; return; }
  const kod = shifr(raw);
  const base = location.href.split('#')[0];
  const url = `${base}#z=${kod}`;
  out.innerHTML = `<p>Ссылка готова (${raw.length} букв). Слово скрыто внутри ссылки и никуда не отправляется.</p>` +
    `<div class="ugad-link-box"><input id="ug-drug-url" type="text" readonly value="${esc(url)}" aria-label="Ссылка для друга">` +
    `<button type="button" class="btn" id="ug-drug-copy">Скопировать</button></div>`;
  $('ug-drug-copy')?.addEventListener('click', () => {
    const u = $('ug-drug-url');
    if (u) {
      u.select();
      try { navigator.clipboard?.writeText(u.value); } catch { /* noop */ }
      $('ug-drug-copy').textContent = 'Скопировано';
    }
  });
}

function pereklyuchitFs() {
  const ramka = $('ug-pole-ramka');
  const btn = $('ug-fs-btn');
  if (!ramka || !btn) return;
  const active = ramka.classList.toggle('ugad-fs');
  btn.textContent = active ? 'Выйти' : 'Во весь экран';
  btn.setAttribute('aria-pressed', active ? 'true' : 'false');
}

// Инициализация
initSost();
sinhronizirovatSelecty();
vse();
postroitPomoshchnikPolya();
obnovitPomoshchnik();

$('ug-klav')?.addEventListener('click', (e) => {
  const k = e.target.closest('[data-k]')?.dataset.k;
  if (k) nazhatie(k);
});
$('ug-btn-den')?.addEventListener('click', () => novaya('den'));
$('ug-btn-esche')?.addEventListener('click', () => novaya('sluch'));
$('ug-dlina')?.addEventListener('change', () => novaya(sost.rezhim === 'den' ? 'den' : 'sluch'));
$('ug-uroven')?.addEventListener('change', () => novaya('sluch'));
$('ug-fs-btn')?.addEventListener('click', pereklyuchitFs);
$('ug-drug-btn')?.addEventListener('click', sdelatSsylku);
$('ug-drug-slovo')?.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); sdelatSsylku(); } });
$('ug-pom-dlina')?.addEventListener('change', () => { postroitPomoshchnikPolya(); obnovitPomoshchnik(); });
$('ug-pom-toch')?.addEventListener('input', obnovitPomoshchnik);
$('ug-pom-est')?.addEventListener('input', obnovitPomoshchnik);
$('ug-pom-net')?.addEventListener('input', obnovitPomoshchnik);
$('ug-stat-sbros')?.addEventListener('click', () => {
  stat = PUSTAYA_STAT();
  uchetnayaPartiya = false;
  sohranit();
  risovatStat();
});

document.addEventListener('keydown', (e) => {
  const tag = (e.target?.tagName || '').toUpperCase();
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Enter') { e.preventDefault(); nazhatie('ENTER'); }
  else if (e.key === 'Backspace') { e.preventDefault(); nazhatie('BACK'); }
  else if (e.key === 'Escape') {
    if ($('ug-pole-ramka')?.classList.contains('ugad-fs')) pereklyuchitFs();
  } else if (/^[а-яА-ЯёЁ]$/.test(e.key)) {
    e.preventDefault();
    nazhatie(e.key);
  }
});

gotovo(IGRA);
