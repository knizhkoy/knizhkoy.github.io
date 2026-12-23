// Страница «Раскраски онлайн»: нажали на картинку — она открывается во весь экран с красками. Начатое остаётся в этом браузере.
import { otkryt, svoi } from './raskras.js';

const vse = [...document.querySelectorAll('a[data-raskras]')];
const otkrytKartochku = (a) => otkryt(a.href, a.dataset.raskras || a.textContent.trim());
document.addEventListener('click', (e) => {
  const a = e.target.closest?.('a[data-raskras]');
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return; // с клавишей ссылку открывают в новой вкладке
  e.preventDefault();
  otkrytKartochku(a);
});

const mesto = document.getElementById('svoi');
function pokazatSvoi() {
  const ul = mesto.querySelector('ul');
  ul.textContent = '';
  for (const { imya, href, mini } of svoi()) {
    const a = Object.assign(document.createElement('a'), { href });
    a.dataset.raskras = '';
    a.append(Object.assign(new Image(), { src: mini, alt: '' }), Object.assign(document.createElement('span'), { textContent: imya }));
    ul.append(document.createElement('li'));
    ul.lastChild.append(a);
  }
  mesto.hidden = !ul.children.length;
}
document.addEventListener('raskras', pokazatSvoi);
pokazatSvoi();

const lyubaya = document.querySelector('[data-lyubaya]');
lyubaya.hidden = false;
lyubaya.addEventListener('click', () => otkrytKartochku(vse[Math.floor(Math.random() * vse.length)]));

// Ссылка сразу на раскраску: …/raskraski-onlayn/#raskrasit-lev
const nado = location.hash.match(/^#raskrasit-([\w-]+)$/)?.[1];
const srazu = nado && document.querySelector(`a[data-raskras][href$="/raskraska-${nado}.pdf"]`);
if (srazu) otkrytKartochku(srazu);
