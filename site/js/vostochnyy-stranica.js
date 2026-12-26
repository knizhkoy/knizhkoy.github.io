// Восточный календарь: знак по году или дате рождения и тренажёр на порядок животных.
import { ANIMALS, byDate, byYear, daysInMonth, formatDate, MAX_YEAR, MIN_YEAR, sameAnimalYears } from './engine/vostochnyy.js';
import { KART, polnoe, zadaniya } from './engine/vostochnyy-igra.js';
import { trenazher } from './engine/trenazher.js';
import { goal } from './stats.js';

const $ = (id) => document.getElementById(id);
const MES = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const kart = (i, a, alt = '') => `<img src="kartinki/${KART[i]}.webp" width="${a}" height="${a}" alt="${alt}">`;
let nachato = false;
const nachali = () => { if (!nachato) { nachato = true; goal('play', { igra: 'vostochnyy' }); } };

/* ---------- Знак по году рождения ---------- */
$('vostochnyy').innerHTML = `<form class="sostav"><div class="vk-pole">
  <label>Год <input id="vk-god" type="text" inputmode="numeric" maxlength="4" autocomplete="off" value="1990"></label>
  <label>Месяц <select id="vk-mes"><option value="">любой</option>${MES.map((m, i) => `<option value="${i + 1}">${m}</option>`).join('')}</select></label>
  <label>День <select id="vk-den" disabled><option value="">любой</option></select></label>
</div><div class="sostav-otvet" id="vk-otvet" role="status"></div></form>`;

const goda = (info) => sameAnimalYears(info.year, 1924, 2043).map((g) => (g === info.year ? `<b>${g}</b>` : g)).join(', ');
const period = (info) => `с ${formatDate(info.start)} года по ${formatDate(info.end)} года`;
const hvost = (info) => `<p>Годы ${info.animal.genitive}: ${goda(info)}.</p>`;
const blok = (info, t) => `${kart(info.animal.index, 400, info.animal.name)}<div>${t}${hvost(info)}</div>`;
function dni() {
  const [g, m, d] = ['vk-god', 'vk-mes', 'vk-den'].map((id) => Number($(id).value)); const n = m ? daysInMonth(g || 2000, m) : 0;
  $('vk-den').disabled = !m; $('vk-den').innerHTML = `<option value="">любой</option>${Array.from({ length: n }, (_, i) => `<option${i + 1 === d ? ' selected' : ''}>${i + 1}</option>`).join('')}`;
}
function otvet() {
  const g = $('vk-god').value.trim(); const y = Number(g); const [m, d] = [Number($('vk-mes').value), Number($('vk-den').value)];
  if (!/^\d{4}$/.test(g) || y < MIN_YEAR || y > MAX_YEAR) return `<p class="hint">Введите год от ${MIN_YEAR} до ${MAX_YEAR}.</p>`;
  const [do_, posle] = byYear(y).possibilities;
  if (m && d) {
    const { info } = byDate(y, m, d); const rano = info.year < y;
    return blok(info, `<p class="vk-znak">${formatDate(byDate(y, m, d).inputDate)} года – год ${polnoe(info.year).chey}</p><p>${rano ? `Год ${posle.info.animal.genitive} начался позже, ${formatDate(posle.from, false, false)}.` : `Этот год шёл ${period(info)}.`}</p>`);
  }
  const granica = formatDate(do_.to, false, false);
  if (m) {
    const [k, mm] = [Number(do_.to.slice(5, 7)), Number(posle.from.slice(5, 7))];
    if (m < mm) return blok(do_.info, `<p class="vk-znak">Родившиеся в этом месяце – год ${polnoe(do_.info.year).chey}</p><p>Год ${posle.info.animal.genitive} начался позже, ${formatDate(posle.from, false, false)}.</p>`);
    if (m > k) return blok(posle.info, `<p class="vk-znak">Родившиеся в этом месяце – год ${polnoe(y).chey}</p><p>Этот год шёл ${period(posle.info)}.</p>`);
  }
  return blok(posle.info, `<p class="vk-znak">${y} – год ${polnoe(y).chey}</p><p>Он длится ${period(posle.info)}.</p><p>С 1 января по ${granica} ещё шёл год ${polnoe(y - 1).chey}.</p>`);
}
const pokazat = () => { $('vk-otvet').innerHTML = otvet(); };
$('vostochnyy').addEventListener('input', (e) => { nachali(); if (e.target.id !== 'vk-den') dni(); pokazat(); });
$('vostochnyy').firstElementChild.addEventListener('submit', (e) => e.preventDefault());
pokazat(); $('vostochnyy').dataset.gotovo = '1';

/* ---------- Тренажёр ---------- */
$('vk-tr').innerHTML = `<div class="sostav"><p id="tr-schet"></p><div id="tr-pole"></div><p id="tr-vopros"></p><div id="tr-varianty"></div>
<p id="tr-otvet" role="status"></p><div id="tr-itog" hidden></div><p id="tr-knopki" class="sostav-knopki"></p></div>`;
const vid = (i) => `<span>${kart(i, 108)}${ANIMALS[i].name}</span>`;
const ryad = (q, da) => `<div class="vk-ryad">${(q.ryad ?? [7, null]).map((i) => (i === null ? (da ? vid(q.verno) : '<span><i>?</i></span>') : vid(i))).join('')}</div>`;
trenazher({
  vzyat: () => zadaniya(8),
  shag: (d) => (d.k ? null : { pole: ryad(d.q), vopros: d.q.vopros, v: d.q.v.map((i) => ({ t: `${kart(i, 72)}${ANIMALS[i].name}`, verno: i === d.q.verno, h: `${ANIMALS[i].name} стоит на ${i + 1}-м месте, а здесь нужно ${d.q.verno + 1}-е.` })) }),
  karta: (q) => `<p><b>${q.itog}</b></p>${ryad(q, true)}`,
  imya: (q) => q.itog,
  nachali,
});
$('vk-tr').dataset.gotovo = '1';
