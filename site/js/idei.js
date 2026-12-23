// «Что нарисовать»: генератор идей. Каждая часть идеи — карточка, нажатие открывает её рисунок по шагам (risuem.js).
import { chast, fraza, izAdresa, sluchaynaya, vAdres } from './engine/idei.js';
import { IOS } from './pick.js';
import { goal } from './stats.js';

const form = document.getElementById('ideya');
const slova = form.querySelector('.ideya-fraza');
const karty = [...form.querySelectorAll('.ideya-karty li')];
const poslat = form.querySelector('[data-poslat]');
const uroven = () => Number(form.elements.uroven.value);
const menu = navigator.share && matchMedia('(hover: none)').matches;
const prislali = izAdresa(location.hash);
let ideya = prislali?.ideya ?? sluchaynaya();

function pokazat() {
  slova.textContent = fraza(ideya, uroven());
  karty.forEach((li, i) => {
    li.hidden = i >= uroven();
    const { slova: chto, papka, id } = chast(i, ideya[i]);
    const a = li.querySelector('a');
    a.href = `${papka}#${id}`;
    Object.assign(a.dataset, { risuem: id, otkuda: papka });
    a.querySelector('img').src = `${papka}risunok-${id}.webp`;
    a.querySelector('b').textContent = chto;
  });
}
if (prislali) {
  form.elements.uroven.value = String(prislali.uroven);
  form.querySelector('.ideya-vvod').textContent = 'Вам прислали идею:';
}
pokazat();
form.querySelectorAll('[hidden]:not(li)').forEach((q) => (q.hidden = false));
if (prislali) form.scrollIntoView();

form.addEventListener('submit', (e) => {
  e.preventDefault();
  ideya = sluchaynaya(ideya);
  form.querySelector('.ideya-vvod').textContent = 'Нарисуйте:';
  pokazat();
  goal('click', { mode: 'ideya', kind: String(uroven()) });
});
form.addEventListener('change', pokazat);
karty.forEach((li, i) => li.querySelector('button').addEventListener('click', () => {
  ideya = sluchaynaya(ideya, i);
  pokazat();
}));

if (!menu) poslat.textContent = 'Скопировать для друга';
const nadpis = poslat.textContent;
poslat.addEventListener('click', async () => {
  const url = (document.querySelector('link[rel="canonical"]')?.href ?? location.href.split('#')[0]) + vAdres(ideya, uroven());
  const krasivo = url.replace('xn--f1adebcpk.xn--p1ai', 'книжкой.рф');
  const tekst = `Нарисуй: ${fraza(ideya, uroven()).toLowerCase()}`;
  goal('share', { how: menu ? 'menu' : 'copy' });
  try {
    if (menu) return await navigator.share(IOS ? { text: tekst, url } : { text: `${tekst}\n${krasivo}` });
    await navigator.clipboard.writeText(`${tekst}\n${krasivo}`);
    poslat.textContent = 'Скопировано, вставьте в чат';
  } catch (e) {
    if (e.name === 'AbortError') return; // человек закрыл меню
    poslat.textContent = krasivo;
  }
  setTimeout(() => (poslat.textContent = nadpis), 4000);
});
