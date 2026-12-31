// Страница «Колесо фортуны онлайн»: колесо с плавным вращением, веса, команды, очерёдность и проверка 1000 запусков.
import {
  celevoyUgol,
  MAX_VARIANTOV,
  ocherednost,
  podpisKolesa,
  proverka1000,
  razdelitNaKomandy,
  razobratSpisok,
  sektorPodStrelkoy,
  sektory,
  spisokIzChisel,
  vybratPoVesu,
} from './engine/koleso.js';
import { IMENA_SPISOK, NABORY_KOLESA } from './engine/koleso-slova.js';
import { esc } from './engine/schet.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id);
const igra = 'koleso';
const KLYUCH_PAMYATI = 'koleso-fortuny-spisok';

const svg = $('kf-svg');
const gDisk = $('kf-disk');
const poleSpisok = $('kf-spisok');
const elOtvet = $('kf-otvet');
const elVypalo = $('kf-vypalo');
const elVsego = $('kf-vsego');
const elNabor = $('kf-nabor');
const elUbirat = $('kf-ubirat');
const elBezDvizh = $('kf-bez-dvizh');
const elVesa = $('kf-vesa');
const btnKrutit = $('kf-krutit');
const btnSnachala = $('kf-snachala');
const btnEkran = $('kf-ekran');
const kolesoBoks = $('kf-boks');

let ishodnyyTekst = IMENA_SPISOK.join('\n');
let istoriya = [];
let tekushchiyUgol = 0;
let krutitsya = false;
let animId = 0;
let tekSektory = [];
let tekElementy = [];

const bezDvizheniya = () => {
  if (elBezDvizh && elBezDvizh.checked) return true;
  if (window.matchMedia) {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  return false;
};

function sohranit() {
  try {
    window.localStorage.setItem(KLYUCH_PAMYATI, poleSpisok.value);
  } catch {
    // Режим инкогнито или запрещённое хранилище – просто пропускаем.
  }
}

function zagruzit() {
  try {
    const s = window.localStorage.getItem(KLYUCH_PAMYATI);
    if (s && s.trim()) return s;
  } catch {
    // Игнорируем ошибку доступа.
  }
  return null;
}

function tochka(cx, cy, r, ugolGrad) {
  const rad = ((ugolGrad - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function dugaSektora(cx, cy, r, nach, kon) {
  const shir = kon - nach;
  if (shir >= 359.999) {
    return `M${cx} ${cy - r}A${r} ${r} 0 1 1 ${cx} ${cy + r}A${r} ${r} 0 1 1 ${cx} ${cy - r}Z`;
  }
  const [x1, y1] = tochka(cx, cy, r, nach);
  const [x2, y2] = tochka(cx, cy, r, kon);
  const bolshaya = shir > 180 ? 1 : 0;
  return `M${cx} ${cy}L${x1.toFixed(2)} ${y1.toFixed(2)}A${r} ${r} 0 ${bolshaya} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}Z`;
}

function narisovatKoleso() {
  const r = razobratSpisok(poleSpisok.value, elVesa.checked);
  tekElementy = r.elementy;
  tekSektory = r.oshibka ? [] : sektory(r.elementy);

  const countText = r.elementy.length
    ? `Вариантов: ${r.elementy.length} из ${MAX_VARIANTOV}${r.obrezano ? ' (лишние строки сверх 60 не вошли)' : ''}`
    : 'Впишите хотя бы 2 варианта';
  elVsego.textContent = countText;

  const cx = 160;
  const cy = 160;
  const R = 148;

  if (!tekSektory.length) {
    gDisk.innerHTML = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="#f6f3e8" stroke="#121212" stroke-width="2.5"/><text x="${cx}" y="${cy}" text-anchor="middle" dominant-baseline="middle" font-size="14" font-weight="600" fill="#595959">Нужно 2–60 вариантов</text>`;
    btnKrutit.disabled = true;
    return;
  }

  btnKrutit.disabled = krutitsya;
  const n = tekSektory.length;
  const maxBukv = n <= 6 ? 18 : n <= 12 ? 14 : n <= 24 ? 10 : 7;
  const bazaShrift = n <= 4 ? 15 : n <= 8 ? 13 : n <= 12 ? 11.5 : n <= 20 ? 9.5 : n <= 36 ? 7.5 : 5.8;

  const chasti = tekSektory.map((s) => {
    const path = `<path d="${dugaSektora(cx, cy, R, s.nach, s.kon)}" fill="${s.cvet}" stroke="#121212" stroke-width="${n > 30 ? 0.9 : 1.5}" stroke-linejoin="round"/>`;
    const podpis = podpisKolesa(s.imya, maxBukv);
    const dlina = podpis.length;
    const shrift = Math.max(5.2, Math.min(bazaShrift, dlina > 12 ? bazaShrift * 0.86 : bazaShrift));
    // Поворачиваем текст вдоль луча сектора, чтобы подпись шла от края к центру.
    const ugol = s.seredina - 90;
    const perevorot = s.seredina > 180;
    const tx = cx + R * 0.91 * Math.cos((ugol * Math.PI) / 180);
    const ty = cy + R * 0.91 * Math.sin((ugol * Math.PI) / 180);
    const rot = perevorot ? ugol + 180 : ugol;
    const anchor = perevorot ? 'start' : 'end';
    const text = `<text x="${tx.toFixed(2)}" y="${ty.toFixed(2)}" transform="rotate(${rot.toFixed(2)} ${tx.toFixed(2)} ${ty.toFixed(2)})" text-anchor="${anchor}" dominant-baseline="central" font-size="${shrift.toFixed(1)}" font-weight="700" fill="#121212">${esc(podpis)}</text>`;
    return path + text;
  });

  gDisk.innerHTML = chasti.join('') + `<circle cx="${cx}" cy="${cy}" r="16" fill="#fff" stroke="#121212" stroke-width="2.5"/>`;
  gDisk.setAttribute('transform', `rotate(${tekushchiyUgol.toFixed(3)} ${cx} ${cy})`);
}

function pokazatIstoriyu() {
  if (!istoriya.length) {
    elVypalo.innerHTML = '<p class="hint">Здесь появится порядок выпавших вариантов.</p>';
    return;
  }
  elVypalo.innerHTML = `<ol class="kf-spisok-vypalo">${istoriya.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>`;
}

function zavershitVrashchenie(indeks, seki) {
  krutitsya = false;
  btnKrutit.disabled = false;
  const s = seki[indeks];
  if (!s) return;

  elOtvet.innerHTML = `<p class="sk-itogo">Выпало: <b id="kf-itog">${esc(s.imya)}</b></p>`;
  istoriya.push(s.imya);
  pokazatIstoriyu();

  if (elUbirat.checked) {
    const ost = poleSpisok.value
      .split(/\r?\n/)
      .map((x) => x.trim())
      .filter(Boolean);
    if (indeks >= 0 && indeks < ost.length) {
      ost.splice(indeks, 1);
      poleSpisok.value = ost.join('\n');
      sohranit();
      if (ost.length < 2) {
        if (ost.length === 1) {
          elOtvet.innerHTML += `<p class="hint">Остался последний вариант: ${esc(ost[0])}. Нажмите «Сначала», чтобы вернуть весь список.</p>`;
        } else {
          elOtvet.innerHTML += '<p class="hint">Список пуст. Нажмите «Сначала», чтобы вернуть все варианты.</p>';
        }
      }
      narisovatKoleso();
    }
  }
}

function krutit() {
  if (krutitsya) return;
  schitaem(igra);
  const r = razobratSpisok(poleSpisok.value, elVesa.checked);
  if (r.oshibka) {
    elOtvet.innerHTML = `<p>${esc(r.oshibka)}</p>`;
    return;
  }

  if (tekSektory.length !== r.elementy.length) narisovatKoleso();
  const seki = [...tekSektory];
  const celIndeks = vybratPoVesu(r.elementy);
  const oborotov = 4 + (Date.now() % 3);
  const startUgol = tekushchiyUgol;
  const konecUgol = celevoyUgol(seki, celIndeks, startUgol, undefined, oborotov);
  const proverenoIndeks = sektorPodStrelkoy(konecUgol, seki);

  if (bezDvizheniya()) {
    tekushchiyUgol = konecUgol;
    gDisk.setAttribute('transform', `rotate(${tekushchiyUgol.toFixed(3)} 160 160)`);
    zavershitVrashchenie(proverenoIndeks, seki);
    return;
  }

  krutitsya = true;
  btnKrutit.disabled = true;
  elOtvet.innerHTML = '<p class="hint">Колесо крутится…</p>';

  const dlitelnost = 3600 + (Date.now() % 1800); // 3,6–5,4 сек
  const startVremya = performance.now();

  const shag = (seychas) => {
    const t = Math.min(1, (seychas - startVremya) / dlitelnost);
    // Плавное замедление (ease-out cubic).
    const e = 1 - Math.pow(1 - t, 3);
    tekushchiyUgol = startUgol + (konecUgol - startUgol) * e;
    gDisk.setAttribute('transform', `rotate(${tekushchiyUgol.toFixed(3)} 160 160)`);
    if (t < 1) {
      animId = requestAnimationFrame(shag);
    } else {
      tekushchiyUgol = konecUgol;
      gDisk.setAttribute('transform', `rotate(${tekushchiyUgol.toFixed(3)} 160 160)`);
      zavershitVrashchenie(proverenoIndeks, seki);
    }
  };

  animId = requestAnimationFrame(shag);
}

function snachala() {
  if (animId) cancelAnimationFrame(animId);
  krutitsya = false;
  btnKrutit.disabled = false;
  poleSpisok.value = ishodnyyTekst;
  istoriya = [];
  tekushchiyUgol = 0;
  sohranit();
  narisovatKoleso();
  pokazatIstoriyu();
  elOtvet.innerHTML = '<p class="hint">Список восстановлен. Нажмите «Крутить».</p>';
}

function primenitNabor() {
  const id = elNabor.value;
  if (!id) return;
  schitaem(igra);
  const nabor = NABORY_KOLESA.find((x) => x.id === id);
  if (!nabor) return;
  ishodnyyTekst = nabor.spisok.join('\n');
  poleSpisok.value = ishodnyyTekst;
  istoriya = [];
  tekushchiyUgol = 0;
  sohranit();
  narisovatKoleso();
  pokazatIstoriyu();
  elOtvet.innerHTML = `<p class="hint">Загружен набор «${esc(nabor.nazv)}». Нажмите «Крутить».</p>`;
}

function zapolnitChisla() {
  schitaem(igra);
  const ot = Number($('kf-ot').value.trim().replace(/[−–—]/g, '-'));
  const doCh = Number($('kf-do').value.trim().replace(/[−–—]/g, '-'));
  const r = spisokIzChisel(ot, doCh);
  if (r.oshibka) {
    elOtvet.innerHTML = `<p>${esc(r.oshibka)}</p>`;
    return;
  }
  ishodnyyTekst = r.chisla.join('\n');
  poleSpisok.value = ishodnyyTekst;
  istoriya = [];
  tekushchiyUgol = 0;
  sohranit();
  narisovatKoleso();
  pokazatIstoriyu();
  elOtvet.innerHTML = `<p class="hint">Добавлены числа от ${ot} до ${doCh}. Нажмите «Крутить».</p>`;
}

function pereklyuchitEkran() {
  if (!document.fullscreenElement && kolesoBoks.requestFullscreen) {
    kolesoBoks.requestFullscreen().catch(() => {
      kolesoBoks.classList.toggle('kf-polnyy');
    });
  } else if (document.fullscreenElement && document.exitFullscreen) {
    document.exitFullscreen().catch(() => {
      kolesoBoks.classList.remove('kf-polnyy');
    });
  } else {
    kolesoBoks.classList.toggle('kf-polnyy');
  }
  const aktiv = kolesoBoks.classList.contains('kf-polnyy') || document.fullscreenElement === kolesoBoks;
  btnEkran.textContent = aktiv ? 'Обычный вид' : 'Полный экран';
}

document.addEventListener('fullscreenchange', () => {
  const aktiv = document.fullscreenElement === kolesoBoks;
  if (!aktiv) kolesoBoks.classList.remove('kf-polnyy');
  btnEkran.textContent = aktiv ? 'Обычный вид' : 'Полный экран';
});

function zapustitTest1000() {
  schitaem(igra);
  const r = razobratSpisok(poleSpisok.value, elVesa.checked);
  const out = $('kf-test-otvet');
  if (r.oshibka) {
    out.innerHTML = `<p>${esc(r.oshibka)}</p>`;
    return;
  }
  const t = proverka1000(r.elementy, 1000);
  const ryady = t.stroki
    .map((s) => {
      const proc = s.procent.toFixed(1).replace('.', ',');
      const ozh = s.ozhProcent.toFixed(1).replace('.', ',');
      return `<tr><td>${esc(s.imya)}</td><td>${s.vypalo}</td><td>${proc}% <span class="hint">(≈ ${ozh}%)</span></td></tr>`;
    })
    .join('');
  out.innerHTML = `<p class="hint">Выполнено ${t.vsego} честных запусков:</p><div class="kf-tablica-wrap"><table class="sheets kf-tablica"><thead><tr><th>Вариант</th><th>Раз</th><th>Доля</th></tr></thead><tbody>${ryady}</tbody></table></div>`;
}

function poschitatKomandy() {
  schitaem(igra);
  const r = razobratSpisok(poleSpisok.value, false);
  const out = $('kf-kom-otvet');
  if (r.oshibka) {
    out.innerHTML = `<p>${esc(r.oshibka)}</p>`;
    return;
  }
  const rezhim = $('kf-kom-rezhim').value;
  const znach = $('kf-kom-chislo').value;
  const k = razdelitNaKomandy(r.elementy, rezhim, znach);
  if (k.oshibka) {
    out.innerHTML = `<p>${esc(k.oshibka)}</p>`;
    return;
  }
  out.innerHTML = `<div class="sl-komandy">${k.komandy
    .map((g, i) => `<div><h4>Команда ${i + 1}</h4><ul>${g.map((im) => `<li>${esc(im)}</li>`).join('')}</ul></div>`)
    .join('')}</div>`;
}

function poschitatOchered() {
  schitaem(igra);
  const r = razobratSpisok(poleSpisok.value, false);
  const out = $('kf-och-otvet');
  if (r.oshibka) {
    out.innerHTML = `<p>${esc(r.oshibka)}</p>`;
    return;
  }
  const o = ocherednost(r.elementy);
  if (o.oshibka) {
    out.innerHTML = `<p>${esc(o.oshibka)}</p>`;
    return;
  }
  out.innerHTML = `<ol class="sl-imena">${o.spisok.map((im) => `<li>${esc(im)}</li>`).join('')}</ol>`;
}

// Инициализация
const sohraneno = zagruzit();
if (sohraneno) {
  poleSpisok.value = sohraneno;
  ishodnyyTekst = sohraneno;
} else {
  poleSpisok.value = IMENA_SPISOK.join('\n');
  ishodnyyTekst = poleSpisok.value;
}

if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  elBezDvizh.checked = true;
}

poleSpisok.addEventListener('input', () => {
  ishodnyyTekst = poleSpisok.value;
  sohranit();
  narisovatKoleso();
});
elVesa.addEventListener('change', narisovatKoleso);
elNabor.addEventListener('change', primenitNabor);
$('kf-zapolnit').addEventListener('click', zapolnitChisla);
btnKrutit.addEventListener('click', krutit);
btnSnachala.addEventListener('click', snachala);
btnEkran.addEventListener('click', pereklyuchitEkran);
$('kf-test-1000').addEventListener('click', zapustitTest1000);
$('kf-kom-btn').addEventListener('click', poschitatKomandy);
$('kf-och-btn').addEventListener('click', poschitatOchered);

narisovatKoleso();
pokazatIstoriyu();
elOtvet.innerHTML = '<p class="hint">Нажмите «Крутить», чтобы выбрать случайный вариант.</p>';
gotovo('koleso');
