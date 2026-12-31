// Страница «Правила волейбола»: интерактивная площадка, 40 случаев «Чей мяч?», табло и тренажёр на 75 вопросов.
import {
  ZONY_INFO,
  PEREHOD_SHAG,
  SLUCHAI_MYACH,
  VOPROSY_TREN,
  ktoPodaet,
  celPartii,
  novoeTablo,
  dobavitOchko,
  vzatPereryv,
  otmenit,
  risovatPloshchadku,
  peremeshat,
  podgotovitVopros,
} from './engine/voley.js';
import { trenazher } from './engine/trenazher.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id);

// ---------- Помощник 1: Площадка и переход ----------
let rezhim = 'zony';
let shagPerehoda = 0;
let vybrano = 'z1';

function pokazatPloshchadku() {
  const wrap = $('vl-ploshchadka');
  if (!wrap) return;
  wrap.innerHTML = risovatPloshchadku({ rezhim, shag: shagPerehoda, vybrano });
  const info = ZONY_INFO[vybrano];
  $('vl-info').innerHTML =
    `<p class="vl-info-nazv"><b>${info.nazv}</b> – ${info.razmer}</p><p>${info.mozhno}</p>`;
  const rZ = $('vl-btn-zony');
  const rP = $('vl-btn-perehod');
  rZ.classList.toggle('primary', rezhim === 'zony');
  rP.classList.toggle('primary', rezhim === 'perehod');
  $('vl-perehod-bar').hidden = rezhim !== 'perehod';
  if (rezhim === 'perehod') {
    $('vl-perehod-txt').textContent = `${PEREHOD_SHAG[shagPerehoda]} Подаёт: ${ktoPodaet(shagPerehoda)}.`;
  }
}

$('vl-btn-zony').addEventListener('click', () => {
  schitaem('voley');
  rezhim = 'zony';
  pokazatPloshchadku();
});
$('vl-btn-perehod').addEventListener('click', () => {
  schitaem('voley');
  rezhim = 'perehod';
  pokazatPloshchadku();
});
$('vl-perehod-pred').addEventListener('click', () => {
  schitaem('voley');
  shagPerehoda = (shagPerehoda + 5) % 6;
  pokazatPloshchadku();
});
$('vl-perehod-sled').addEventListener('click', () => {
  schitaem('voley');
  shagPerehoda = (shagPerehoda + 1) % 6;
  pokazatPloshchadku();
});
$('vl-perehod-sbros').addEventListener('click', () => {
  schitaem('voley');
  shagPerehoda = 0;
  pokazatPloshchadku();
});

$('vl-ploshchadka').addEventListener('click', (e) => {
  const el = e.target.closest('[data-z]');
  if (!el) return;
  schitaem('voley');
  vybrano = el.dataset.z;
  pokazatPloshchadku();
});
$('vl-ploshchadka').addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  const el = e.target.closest('[data-z]');
  if (!el) return;
  e.preventDefault();
  schitaem('voley');
  vybrano = el.dataset.z;
  pokazatPloshchadku();
});

pokazatPloshchadku();

// ---------- Помощник 2: «Чей мяч?» (40 случаев) ----------
let slIdx = 0;
let slOtvetil = false;
const KOD_TEXT = {
  A: 'Очко команде А',
  B: 'Очко команде Б',
  G: 'Ошибки нет, игра продолжается',
  P: 'Спорный мяч (переигровка)',
};

const selSl = $('vl-sl-vybor');
selSl.innerHTML = SLUCHAI_MYACH.map((x, i) => `<option value="${i}">Случай ${x.id}</option>`).join('');

function pokazatSluchay(reset = true) {
  const s = SLUCHAI_MYACH[slIdx];
  selSl.value = String(slIdx);
  $('vl-sl-schet').textContent = `Случай ${s.id} из ${SLUCHAI_MYACH.length}`;
  $('vl-sl-tekst').textContent = s.s;
  if (reset) {
    slOtvetil = false;
    $('vl-sl-otvet').innerHTML = '';
    $('vl-sl-otvet').className = 'vl-sl-otvet';
  }
}

function otvetSluchay(kod) {
  schitaem('voley');
  const s = SLUCHAI_MYACH[slIdx];
  slOtvetil = true;
  const box = $('vl-sl-otvet');
  if (kod === s.k) {
    box.className = 'vl-sl-otvet da';
    box.innerHTML = `<b>Верно!</b> ${KOD_TEXT[s.k]}. ${s.why}`;
  } else {
    box.className = 'vl-sl-otvet net';
    box.innerHTML = `<b>Не совсем.</b> Правильно: ${KOD_TEXT[s.k]}. ${s.why}`;
  }
}

selSl.addEventListener('change', () => {
  schitaem('voley');
  slIdx = Number(selSl.value);
  pokazatSluchay(true);
});
$('vl-sl-pred').addEventListener('click', () => {
  schitaem('voley');
  slIdx = (slIdx + SLUCHAI_MYACH.length - 1) % SLUCHAI_MYACH.length;
  pokazatSluchay(true);
});
$('vl-sl-sled').addEventListener('click', () => {
  schitaem('voley');
  slIdx = (slIdx + 1) % SLUCHAI_MYACH.length;
  pokazatSluchay(true);
});
$('vl-sl-knopki').addEventListener('click', (e) => {
  const b = e.target.closest('[data-k]');
  if (!b) return;
  otvetSluchay(b.dataset.k);
});
$('vl-sl-pokaz').addEventListener('click', () => {
  schitaem('voley');
  const s = SLUCHAI_MYACH[slIdx];
  slOtvetil = true;
  const box = $('vl-sl-otvet');
  box.className = 'vl-sl-otvet';
  box.innerHTML = `<b>Ответ:</b> ${KOD_TEXT[s.k]}. ${s.why}`;
});

pokazatSluchay(true);

// ---------- Помощник 3: Табло ----------
let tablo = novoeTablo('A');

function pokazatTablo() {
  $('vl-tb-a').textContent = String(tablo.a);
  $('vl-tb-b').textContent = String(tablo.b);
  $('vl-tb-pa').textContent = String(tablo.partiiA);
  $('vl-tb-pb').textContent = String(tablo.partiiB);
  $('vl-tb-nomer').textContent = tablo.konec ? 'Матч окончен' : `Партия ${tablo.nomer} (до ${celPartii(tablo.nomer)})`;
  $('vl-tb-pod-a').hidden = tablo.podacha !== 'A' || tablo.konec;
  $('vl-tb-pod-b').hidden = tablo.podacha !== 'B' || tablo.konec;
  $('vl-tb-per-a').textContent = `Перерывы А: ${tablo.pereryvA} из 2`;
  $('vl-tb-per-b').textContent = `Перерывы Б: ${tablo.pereryvB} из 2`;
  $('vl-tb-sobytie').textContent = tablo.sobytie;
  $('vl-tb-ist').textContent = tablo.schetPartiy.length ? `Счёт по партиям: ${tablo.schetPartiy.join(', ')}` : 'Завершённых партий пока нет.';
  $('vl-tb-otmena').disabled = !tablo.istoriya.length;
  $('vl-tb-plus-a').disabled = tablo.konec;
  $('vl-tb-plus-b').disabled = tablo.konec;
}

$('vl-tb-plus-a').addEventListener('click', () => { schitaem('voley'); tablo = dobavitOchko(tablo, 'A'); pokazatTablo(); });
$('vl-tb-plus-b').addEventListener('click', () => { schitaem('voley'); tablo = dobavitOchko(tablo, 'B'); pokazatTablo(); });
$('vl-tb-per-btn-a').addEventListener('click', () => { schitaem('voley'); tablo = vzatPereryv(tablo, 'A'); pokazatTablo(); });
$('vl-tb-per-btn-b').addEventListener('click', () => { schitaem('voley'); tablo = vzatPereryv(tablo, 'B'); pokazatTablo(); });
$('vl-tb-otmena').addEventListener('click', () => { schitaem('voley'); tablo = otmenit(tablo); pokazatTablo(); });
$('vl-tb-sbros').addEventListener('click', () => { schitaem('voley'); tablo = novoeTablo('A'); pokazatTablo(); });

pokazatTablo();

// ---------- Тренажёр «Проверьте себя» (75 вопросов) ----------
trenazher({
  vzyat: () => peremeshat(VOPROSY_TREN).slice(0, 10).map((q) => podgotovitVopros(q)),
  shag: (d) => {
    if (d.k > 0) return null;
    return {
      pole: `<p class="mr-fraza">${d.q.q}</p>`,
      vopros: 'Выберите один верный ответ.',
      v: d.q.varianty,
    };
  },
  karta: (q) => `<p><b>Верный ответ:</b> ${q.vernyy}.</p><p>${q.h}</p>`,
  imya: (q) => `${q.q} – <b>${q.vernyy}</b>`,
  nachali: () => schitaem('voley'),
});

gotovo('voley');
