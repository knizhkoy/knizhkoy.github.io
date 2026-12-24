// Подборки «Что можно сделать из бумаги» и «Что распечатать»: отметки сужают список, кнопка выбирает одну идею из оставшихся.
import { goal } from './stats.js';
import { plural } from './words.js';

const panel = document.getElementById('podborka');
const knopki = [...panel.querySelectorAll('.chips button')];
const karty = [...document.querySelectorAll('.podborka-razdel a[data-m]')];
const itog = panel.querySelector('[role="status"]');
const sbros = panel.querySelector('[data-sbros]');
const vybor = panel.querySelector('.podborka-vybor');
const nazhata = (b) => b.getAttribute('aria-pressed') === 'true';
let proshlaya;

function pokazat() {
  const nado = knopki.filter(nazhata).map((b) => b.id);
  for (const k of karty) k.hidden = !nado.every((m) => k.dataset.m.split(' ').includes(m));
  for (const r of document.querySelectorAll('.podborka-razdel')) r.hidden = !r.querySelector('a[data-m]:not([hidden])');
  const n = karty.filter((k) => !k.hidden).length;
  itog.textContent = n ? `${nado.length ? 'Подходит' : 'Всего'}: ${plural(n, 'идея', 'идеи', 'идей')}` : 'Такого пока нет. Уберите одну отметку.';
  panel.querySelector('[data-udivi]').disabled = !n;
  sbros.hidden = !nado.length;
  vybor.hidden = true;
}
/** Ссылка вида …/#bez-kleya открывает страницу с этой отметкой. */
function izAdresa() {
  const b = knopki.find((q) => q.id === location.hash.slice(1));
  if (!b) return;
  for (const q of knopki) q.setAttribute('aria-pressed', String(q === b));
  pokazat();
  panel.scrollIntoView();
}

panel.hidden = false;
pokazat();
izAdresa();
addEventListener('hashchange', izAdresa);
for (const b of knopki) b.addEventListener('click', () => {
  b.setAttribute('aria-pressed', String(!nazhata(b)));
  pokazat();
  if (nazhata(b)) goal('click', { mode: 'podborka', kind: b.id });
});
sbros.addEventListener('click', () => {
  for (const b of knopki) b.setAttribute('aria-pressed', 'false');
  pokazat();
});
panel.querySelector('[data-udivi]').addEventListener('click', () => {
  const vidno = karty.filter((k) => !k.hidden);
  const vse = vidno.length > 1 ? vidno.filter((k) => k !== proshlaya) : vidno;
  proshlaya = vse[Math.floor(Math.random() * vse.length)];
  vybor.replaceChildren(proshlaya.cloneNode(true));
  vybor.hidden = false;
  goal('click', { mode: 'podborka', kind: 'udivi' });
});
