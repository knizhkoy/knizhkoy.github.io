// Страница «Лото»: генератор карточек 3 × 9 с PDF, ведущий на 90 бочонков, конструктор своего лото 3 × 3 и 4 × 4.
// Всё работает прямо в браузере, без сети и без сохранения данных.
import { esc } from './engine/schet.js';
import {
  normSeed,
  prozvische,
  razobratSpisok,
  sozdatKartochki,
  sozdatSvoeLoto,
  sozdatVedushchiy,
  sravnitKartochku,
} from './engine/loto.js';
import { PRIMERY_SVOE } from './engine/loto-slova.js';
import { listyPdf } from './engine/list-pdf.js';
import { gotovo, schitaem } from './engine/zadachka.js';
import { savePdf } from './save-pdf.js';

const $ = (id) => document.getElementById(id);
const igra = 'loto';

let cachedFonts = null;
async function zagruzitShrifty() {
  if (cachedFonts) return cachedFonts;
  const [reg, bold] = await Promise.all([
    fetch('../../fonts/PTSans-Regular.ttf').then((r) => r.arrayBuffer()),
    fetch('../../fonts/PTSans-Bold.ttf').then((r) => r.arrayBuffer()),
  ]);
  cachedFonts = [new Uint8Array(reg), new Uint8Array(bold)];
  return cachedFonts;
}

/* ---------- Помощник 1: Карточки русского лото ---------- */
let tekushchieKartochki = [];

function narisovatKartochkuHtml(card, krupno, vyshedshie) {
  const rows = card.setka
    .map((r) => {
      const cells = r
        .map((v) => {
          if (!v) return '<td class="lo-pusto"></td>';
          const cls = vyshedshie && vyshedshie.has(v) ? ' class="lo-zakryto"' : '';
          return `<td${cls}>${v}</td>`;
        })
        .join('');
      return `<tr>${cells}</tr>`;
    })
    .join('');
  return `<div class="lo-karta"><div class="lo-karta-shapka"><span>Карточка №${card.nomer}</span><span>Комплект ${card.polosa}</span></div><table class="lo-tablica${krupno ? ' lo-krupno' : ''}"><tbody>${rows}</tbody></table></div>`;
}

function obnovitKartochki() {
  const kolvo = Math.max(6, Math.min(48, Math.round(Number($('lo-k-kolvo').value) || 24)));
  const seed = normSeed($('lo-k-seed').value);
  const krupno = $('lo-k-krupno').checked;
  tekushchieKartochki = sozdatKartochki(kolvo, seed);
  const polos = Math.ceil(kolvo / 6);
  $('lo-k-itog').innerHTML =
    `Готово карточек: <b>${tekushchieKartochki.length}</b> (номер комплекта <b>${seed}</b>, ` +
    `${polos === 1 ? '1 полный набор' : `полных наборов по 6: ${Math.floor(kolvo / 6)}`}). ` +
    'Внизу показаны первые 3 карточки для проверки.';
  $('lo-k-predprosmotr').innerHTML = tekushchieKartochki
    .slice(0, 3)
    .map((c) => narisovatKartochkuHtml(c, krupno, null))
    .join('');
  proveritKartuVedushchiy();
}

function vPdfKartochki(cards, naListe, krupno, seed) {
  const listListov = [];
  const W = 186;
  const x0 = 12;
  const per = naListe === 4 ? 4 : 3;
  const cellW = W / 9;
  const cardH = per === 4 ? 54 : 68;
  const gap = per === 4 ? 8 : 12;
  const cellH = (cardH - 9) / 3;
  const numSize = krupno ? (per === 4 ? 7.6 : 8.8) : (per === 4 ? 6.4 : 7.4);

  for (let i = 0; i < cards.length; i += per) {
    const ch = [];
    ch.push({ t: `Русское лото — комплект №${seed}`, x: 105, y: 15, size: 6.2, zhirno: true });
    ch.push({ t: `Карточки ${i + 1}–${Math.min(i + per, cards.length)} из ${cards.length}`, x: 105, y: 21, size: 3.8, c: '#555555' });
    const slice = cards.slice(i, i + per);
    slice.forEach((card, j) => {
      const y0 = 28 + j * (cardH + gap);
      ch.push({ d: `M${x0} ${y0}h${W}v${cardH}h${-W}Z`, m: [0, 0, 1], fill: '#ffffff', stroke: '#121212', lw: 0.6 });
      ch.push({ t: `Карточка №${card.nomer}`, x: x0 + 3, y: y0 + 6.2, size: 4.1, sleva: true, zhirno: true });
      ch.push({ t: `Набор ${card.polosa}`, x: x0 + W - 3 - 18, y: y0 + 6.2, size: 3.6, sleva: true, c: '#555555' });
      const gy = y0 + 9;
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 9; c++) {
          const val = card.setka[r][c];
          const cx = x0 + c * cellW;
          const cy = gy + r * cellH;
          ch.push({
            d: `M${cx} ${cy}h${cellW}v${cellH}h${-cellW}Z`,
            m: [0, 0, 1],
            fill: val ? '#ffffff' : '#f2efe4',
            stroke: '#121212',
            lw: 0.35,
          });
          if (val) {
            ch.push({ t: String(val), x: cx + cellW / 2, y: cy + cellH / 2 + numSize * 0.34, size: numSize, zhirno: true });
          }
        }
      }
      if (j < slice.length - 1) {
        const ly = y0 + cardH + gap / 2;
        for (let dx = x0; dx < x0 + W; dx += 4) {
          ch.push({ d: `M${dx} ${ly}L${Math.min(dx + 2, x0 + W)} ${ly}`, m: [0, 0, 1], stroke: '#999999', lw: 0.25 });
        }
      }
    });
    listListov.push(ch);
  }
  return listListov;
}

function vPdfBochonki() {
  const listListov = [];
  const krugPath = (r) => `M${r} 0A${r} ${r} 0 1 0 ${-r} 0A${r} ${r} 0 1 0 ${r} 0Z`;
  const parts = [
    { ot: 1, do: 48, nazv: 'Бочонки для лото: числа 1–48' },
    { ot: 49, do: 90, nazv: 'Бочонки для лото: числа 49–90' },
  ];
  for (const part of parts) {
    const ch = [
      { t: part.nazv, x: 105, y: 16, size: 6.4, zhirno: true },
      { t: 'Вырежи кружки по контуру и сложи в мешочек', x: 105, y: 22.5, size: 3.9, c: '#555555' },
    ];
    let idx = 0;
    for (let n = part.ot; n <= part.do; n++) {
      const col = idx % 6;
      const row = Math.floor(idx / 6);
      const cx = 27 + col * 31;
      const cy = 40 + row * 31;
      ch.push({ d: krugPath(12.2), m: [cx, cy, 1], fill: '#fff8db', stroke: '#121212', lw: 0.55 });
      ch.push({ d: krugPath(10.6), m: [cx, cy, 1], fill: 'none', stroke: '#b30062', lw: 0.28 });
      ch.push({ t: String(n), x: cx, y: cy + 3, size: 8.6, zhirno: true });
      idx++;
    }
    listListov.push(ch);
  }
  return listListov;
}

async function skachatPdfKartochki() {
  schitaem(igra);
  const btn = $('lo-k-pdf');
  const status = $('lo-k-status');
  btn.disabled = true;
  status.textContent = 'Собираю PDF…';
  try {
    const shrifty = await zagruzitShrifty();
    const seed = normSeed($('lo-k-seed').value);
    const naListe = Number($('lo-k-na-liste').value) === 4 ? 4 : 3;
    const krupno = $('lo-k-krupno').checked;
    const listy = vPdfKartochki(tekushchieKartochki, naListe, krupno, seed);
    const bytes = await listyPdf(listy, shrifty, `Лото — карточки комплект ${seed}`);
    savePdf(bytes, `loto-kartochki-${seed}.pdf`, btn);
    status.textContent = `PDF готов (${listy.length} л.).`;
  } catch (e) {
    status.textContent = 'Не удалось собрать PDF. Попробуйте ещё раз.';
  } finally {
    btn.disabled = false;
  }
}

async function skachatPdfBochonki() {
  schitaem(igra);
  const btn = $('lo-k-boch-pdf');
  const status = $('lo-k-status');
  btn.disabled = true;
  status.textContent = 'Собираю PDF с бочонками…';
  try {
    const shrifty = await zagruzitShrifty();
    const listy = vPdfBochonki();
    const bytes = await listyPdf(listy, shrifty, 'Бочонки для лото 1–90');
    savePdf(bytes, 'loto-bochonki-1-90.pdf', btn);
    status.textContent = 'PDF с бочонками готов (2 л.).';
  } catch (e) {
    status.textContent = 'Не удалось собрать PDF с бочонками.';
  } finally {
    btn.disabled = false;
  }
}

/* ---------- Помощник 2: Ведущий ---------- */
let vedushchiy = sozdatVedushchiy();
let timer = null;

function ozvuchit(n) {
  if (!$('lo-v-golos').checked) return;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(String(n));
    u.lang = 'ru-RU';
    u.rate = 0.95;
    window.speechSynthesis.speak(u);
  } catch {
    /* голос браузера может быть недоступен */
  }
}

function obnovitDosku() {
  const vyshliSet = new Set(vedushchiy.vyshli);
  const tek = vedushchiy.tekushchiy();
  $('lo-v-doska').innerHTML = Array.from({ length: 90 }, (_, i) => {
    const n = i + 1;
    const cls = n === tek ? ' lo-seychas' : vyshliSet.has(n) ? ' lo-bylo' : '';
    return `<span class="lo-yacheyka${cls}">${n}</span>`;
  }).join('');
}

function obnovitVedushchiy() {
  const tek = vedushchiy.tekushchiy();
  const ost = vedushchiy.ostalos();
  if (tek === null) {
    $('lo-v-bochonok').textContent = '–';
    $('lo-v-prozv').textContent = 'Нажмите «Следующий бочонок»';
    $('lo-v-schet').textContent = 'Выпало: 0 из 90';
    $('lo-v-poslednie').textContent = '';
  } else {
    $('lo-v-bochonok').textContent = String(tek);
    $('lo-v-prozv').textContent = prozvische(tek);
    $('lo-v-schet').textContent = `Выпало: ${vedushchiy.vyshli.length} из 90, осталось: ${ost}`;
    const nedavnie = vedushchiy.vyshli.slice(-9, -1).reverse();
    $('lo-v-poslednie').textContent = nedavnie.length ? `Перед этим: ${nedavnie.join(', ')}` : '';
  }
  $('lo-v-sled').disabled = ost === 0;
  obnovitDosku();
  proveritKartuVedushchiy();
}

function ostanovitAvto() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
  $('lo-v-avto').textContent = 'Автоподача';
}

function vytyanutBochonok() {
  schitaem(igra);
  const n = vedushchiy.vytyanut();
  if (n === null) {
    ostanovitAvto();
    return;
  }
  obnovitVedushchiy();
  ozvuchit(n);
  if (vedushchiy.ostalos() === 0) ostanovitAvto();
}

function pereklyuchitAvto() {
  schitaem(igra);
  if (timer) {
    ostanovitAvto();
    return;
  }
  if (vedushchiy.ostalos() === 0) return;
  const sec = Math.max(2, Math.min(20, Number($('lo-v-pauza').value) || 4));
  $('lo-v-avto').textContent = 'Пауза';
  vytyanutBochonok();
  if (vedushchiy.ostalos() > 0) {
    timer = setInterval(vytyanutBochonok, sec * 1000);
  }
}

function sbrositVedushchiy() {
  ostanovitAvto();
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try { window.speechSynthesis.cancel(); } catch { /* ignore */ }
  }
  vedushchiy = sozdatVedushchiy();
  obnovitVedushchiy();
}

function proveritKartuVedushchiy() {
  const box = $('lo-v-proverka');
  if (!box) return;
  const nom = Math.round(Number($('lo-v-nomer').value) || 0);
  if (!nom || nom < 1 || nom > tekushchieKartochki.length) {
    box.innerHTML = `<p class="hint">Введите номер карточки от 1 до ${tekushchieKartochki.length || 24} из текущего комплекта.</p>`;
    return;
  }
  const card = tekushchieKartochki[nom - 1];
  const vyshli = new Set(vedushchiy.vyshli);
  const res = sravnitKartochku(card, vyshli);
  const text = res.pobedaDlinnaya
    ? `Карточка №${nom}: все 15 чисел закрыты!`
    : res.pobedaKorotkaya
      ? `Карточка №${nom}: есть закрытая строка (${res.polnyhStrok} из 3). Всего закрыто ${res.zakryto} из 15.`
      : `Карточка №${nom}: закрыто ${res.zakryto} из 15 чисел. Осталось: ${res.ostalos.length}.`;
  box.innerHTML = `<p class="lo-status${res.pobedaKorotkaya ? ' lo-da' : ''}">${text}</p>${narisovatKartochkuHtml(card, false, vyshli)}`;
}

/* ---------- Помощник 3: Своё лото ---------- */
let svoeItog = null;

function podgruzitShablon() {
  const k = $('lo-s-shablon').value;
  const sh = PRIMERY_SVOE[k];
  if (!sh) return;
  $('lo-s-spisok').value = sh.spisok.join('\n');
  obnovitSvoe();
}

function obnovitSvoe() {
  const spisok = razobratSpisok($('lo-s-spisok').value);
  const razmer = Number($('lo-s-razmer').value) === 4 ? 4 : 3;
  const kolvo = Math.max(2, Math.min(24, Math.round(Number($('lo-s-kolvo').value) || 6)));
  const seed = normSeed($('lo-s-seed').value);
  $('lo-s-vsego').textContent = spisok.length ? `Элементов в списке: ${spisok.length} из 24` : 'Впишите слова, числа или примеры по одному в строке.';
  const res = sozdatSvoeLoto(spisok, razmer, kolvo, seed);
  if (res.oshibka) {
    svoeItog = null;
    $('lo-s-predprosmotr').innerHTML = `<p class="lo-status lo-net">${esc(res.oshibka)}</p>`;
    $('lo-s-pdf').disabled = true;
    return;
  }
  svoeItog = res;
  $('lo-s-pdf').disabled = false;
  $('lo-s-predprosmotr').innerHTML = res.kartochki
    .slice(0, 4)
    .map((card) => {
      const rows = card.setka
        .map((r) => `<tr>${r.map((val) => `<td>${esc(val)}</td>`).join('')}</tr>`)
        .join('');
      return `<div class="lo-karta"><div class="lo-karta-shapka"><span>Карточка №${card.nomer}</span><span>${res.razmer} × ${res.razmer}</span></div><table class="lo-svoe-tab"><tbody>${rows}</tbody></table></div>`;
    })
    .join('');
}

function vPdfSvoe(res, nazv) {
  const listListov = [];
  const r = res.razmer;
  const per = 2;
  const W = 186;
  const x0 = 12;
  const cardH = 112;
  const gap = 16;
  const cellW = W / r;
  const cellH = (cardH - 12) / r;

  for (let i = 0; i < res.kartochki.length; i += per) {
    const ch = [
      { t: nazv, x: 105, y: 15, size: 6.2, zhirno: true },
      { t: `Карточки ${i + 1}–${Math.min(i + per, res.kartochki.length)} из ${res.kartochki.length}`, x: 105, y: 21, size: 3.8, c: '#555555' },
    ];
    res.kartochki.slice(i, i + per).forEach((card, j) => {
      const y0 = 30 + j * (cardH + gap);
      ch.push({ d: `M${x0} ${y0}h${W}v${cardH}h${-W}Z`, m: [0, 0, 1], fill: '#ffffff', stroke: '#121212', lw: 0.6 });
      ch.push({ t: `Карточка №${card.nomer}`, x: x0 + 4, y: y0 + 7.5, size: 4.5, sleva: true, zhirno: true });
      const gy = y0 + 12;
      for (let row = 0; row < r; row++) {
        for (let col = 0; col < r; col++) {
          const val = String(card.setka[row][col]);
          const cx = x0 + col * cellW;
          const cy = gy + row * cellH;
          ch.push({ d: `M${cx} ${cy}h${cellW}v${cellH}h${-cellW}Z`, m: [0, 0, 1], fill: '#ffffff', stroke: '#121212', lw: 0.35 });
          const sz = Math.min(6.4, Math.max(3.6, (cellW - 4) / Math.max(1, val.length * 0.56)));
          ch.push({ t: val, x: cx + cellW / 2, y: cy + cellH / 2 + sz * 0.33, size: sz, zhirno: true });
        }
      }
    });
    listListov.push(ch);
  }
  return listListov;
}

async function skachatPdfSvoe() {
  if (!svoeItog) return;
  schitaem(igra);
  const btn = $('lo-s-pdf');
  const status = $('lo-s-status');
  btn.disabled = true;
  status.textContent = 'Собираю PDF…';
  try {
    const shrifty = await zagruzitShrifty();
    const sh = PRIMERY_SVOE[$('lo-s-shablon').value];
    const nazv = sh ? sh.zagolovok : 'Своё лото';
    const listy = vPdfSvoe(svoeItog, nazv);
    const bytes = await listyPdf(listy, shrifty, nazv);
    savePdf(bytes, 'svoe-loto.pdf', btn);
    status.textContent = `PDF готов (${listy.length} л.).`;
  } catch (e) {
    status.textContent = 'Не удалось собрать PDF. Попробуйте ещё раз.';
  } finally {
    btn.disabled = false;
  }
}

/* ---------- Подключение событий ---------- */
for (const id of ['lo-k-kolvo', 'lo-k-seed', 'lo-k-na-liste', 'lo-k-krupno']) {
  $(id).addEventListener('input', () => { schitaem(igra); obnovitKartochki(); });
  $(id).addEventListener('change', () => { schitaem(igra); obnovitKartochki(); });
}
$('lo-k-novyy').addEventListener('click', () => {
  schitaem(igra);
  $('lo-k-seed').value = String(1 + Math.floor(Math.random() * 9999));
  obnovitKartochki();
});
$('lo-k-pdf').addEventListener('click', skachatPdfKartochki);
$('lo-k-boch-pdf').addEventListener('click', skachatPdfBochonki);

$('lo-v-sled').addEventListener('click', vytyanutBochonok);
$('lo-v-avto').addEventListener('click', pereklyuchitAvto);
$('lo-v-sbros').addEventListener('click', () => { schitaem(igra); sbrositVedushchiy(); });
$('lo-v-pauza').addEventListener('change', () => {
  if (timer) {
    ostanovitAvto();
    pereklyuchitAvto();
  }
});
$('lo-v-nomer').addEventListener('input', proveritKartuVedushchiy);

$('lo-s-shablon').addEventListener('change', () => { schitaem(igra); podgruzitShablon(); });
for (const id of ['lo-s-spisok', 'lo-s-razmer', 'lo-s-kolvo', 'lo-s-seed']) {
  $(id).addEventListener('input', () => { schitaem(igra); obnovitSvoe(); });
  $(id).addEventListener('change', () => { schitaem(igra); obnovitSvoe(); });
}
$('lo-s-pdf').addEventListener('click', skachatPdfSvoe);

obnovitKartochki();
obnovitVedushchiy();
podgruzitShablon();
gotovo(igra);
