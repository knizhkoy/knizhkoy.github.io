// «Найди отличия» на экране: нажатие по любой из двух картинок, подсказка, все ответы, пройденные картинки помечаются.
import { goal } from './stats.js';

const korob = document.getElementById('otl');
const [vybor, schet, spisok] = ['vybor', 'schet', 'spisok'].map((n) => document.getElementById(`otl-${n}`));
const karty = [...korob.querySelectorAll('.otl-kart')];
const [podskazka, vse_, dalshe] = ['podskazka', 'vse', 'dalshe'].map((n) => korob.querySelector(`[data-${n}]`));
const knopki = [...vybor.querySelectorAll('button')];
const PAMYAT = 'knizhkoy-otlichiya';
const proydeno = new Set((localStorage.getItem(PAMYAT) ?? '').split(',').filter(Boolean));

let D = null; // { имя: { n, r, o: [[подпись, место, ещё места…]] } }
let id = '';
let est = new Set(); // номера найденных
let mimo = 0;
let sama = true; // без подсказок и показа ответов

const otlichiy = (n) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'отличие' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'отличия' : 'отличий'}`;
const krug = ([x1, y1, x2, y2], klass) => `<ellipse class="${klass}" cx="${(x1 + x2) / 2}" cy="${(y1 + y2) / 2}" rx="${Math.max(16, (x2 - x1) / 2 + 9)}" ry="${Math.max(16, (y2 - y1) / 2 + 9)}"/>`;
const poverh = (html) => { for (const k of karty) k.querySelector('svg').innerHTML = html; };
const nashli = () => [...est].map((i) => krug(D[id].o[i][1], 'fon') + krug(D[id].o[i][1], 'nash')).join('');

function pokazat(dobavka = '') {
  const vsego = D[id].o.length;
  poverh(nashli() + dobavka);
  spisok.innerHTML = [...est].map((i) => `<li>${D[id].o[i][0]}</li>`).join('');
  schet.textContent = est.size < vsego ? `Найдено ${est.size} из ${vsego}`
    : sama ? `Все ${otlichiy(vsego)} найдены! ${mimo ? `Промахов: ${mimo}.` : 'И ни одного промаха.'}` : `Все ${otlichiy(vsego)} на месте.`;
  podskazka.disabled = vse_.disabled = est.size === vsego;
  if (est.size === vsego && sama && !proydeno.has(id)) { proydeno.add(id); localStorage.setItem(PAMYAT, [...proydeno].join(',')); otmetit(); goal('play', { igra: `otlichiya-${id}` }); }
}
const otmetit = () => knopki.forEach((k) => { k.setAttribute('aria-pressed', String(k.dataset.id === id)); k.classList.toggle('est', proydeno.has(k.dataset.id)); });

function otkryt(novyy, prokrutit) {
  id = novyy; est = new Set(); mimo = 0; sama = true;
  karty.forEach((k, i) => { const img = k.querySelector('img'); img.src = `${id}${i ? '-2' : ''}.webp`; img.alt = `${D[id].n}, картинка ${i + 1}`; });
  otmetit();
  pokazat();
  knopki.find((k) => k.dataset.id === id)?.scrollIntoView({ block: 'nearest', inline: 'center' });
  if (prokrutit) document.getElementById('onlayn').scrollIntoView({ behavior: 'smooth' });
}

/** Самое близкое ненайденное отличие рядом с точкой; на маленьком экране допуск больше. */
function chto(x, y, dopusk) {
  let luchshe = null;
  D[id].o.forEach(([, ...mesta], i) => { for (const [x1, y1, x2, y2] of mesta) { const d = Math.hypot(Math.max(x1 - x, 0, x - x2), Math.max(y1 - y, 0, y - y2)); if (d <= dopusk && (!luchshe || d < luchshe.d || (d === luchshe.d && (x2 - x1) * (y2 - y1) < luchshe.s))) luchshe = { i, d, s: (x2 - x1) * (y2 - y1) }; } });
  return luchshe?.i;
}
for (const k of karty) k.addEventListener('click', (e) => {
  if (!D || est.size === D[id].o.length) return;
  const r = k.getBoundingClientRect();
  const [x, y] = [((e.clientX - r.left) / r.width) * 800, ((e.clientY - r.top) / r.height) * 600];
  const i = chto(x, y, Math.max(12, (18 / r.width) * 800));
  if (i === undefined) { mimo++; pokazat(`<path d="M${x - 14} ${y - 14}l28 28M${x + 14} ${y - 14}l-28 28"/>`); return; }
  est.add(i);
  pokazat();
});
podskazka.addEventListener('click', () => {
  sama = false;
  const ne = D[id].o.map((_, i) => i).filter((i) => !est.has(i));
  const [x1, y1, x2, y2] = D[id].o[ne[Math.floor(Math.random() * ne.length)]][1];
  const [cx, cy] = [(x1 + x2) / 2, (y1 + y2) / 2]; // показываем примерное место, а не само отличие
  pokazat(krug([cx - 95, cy - 85, cx + 95, cy + 85], 'namek'));
});
vse_.addEventListener('click', () => { sama = false; D[id].o.forEach((_, i) => est.add(i)); pokazat(); });
dalshe.addEventListener('click', () => { const i = knopki.findIndex((k) => k.dataset.id === id); otkryt(knopki[(i + 1) % knopki.length].dataset.id); });
vybor.addEventListener('click', (e) => { const k = e.target.closest('button'); if (k && D) otkryt(k.dataset.id); });
document.addEventListener('click', (e) => { const k = e.target.closest('[data-igrat]'); if (k && D) otkryt(k.dataset.igrat, true); });

fetch('otlichiya.json').then((r) => r.json()).then((j) => { D = j; otkryt(knopki[0].dataset.id); }).catch(() => { schet.textContent = 'Игра не загрузилась. Листы ниже можно скачать.'; });
