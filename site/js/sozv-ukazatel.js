// Указатель использует оба штатных списка и их общий обработчик смены фигуры.
import './sozv-stranica.js';

export function ukazatel(root, table) {
  const name = root.querySelector('#sz-name');
  const info = root.querySelector('#sz-info');
  function podpis() {
    const count = info.querySelector('p');
    count.lastChild.textContent = count.lastChild.textContent.replace(/(\d+) звёзд на схеме/, 'Звёзд на схеме – $1');
    const tip = info.querySelectorAll('p')[3];
    tip.lastChild.textContent = tip.lastChild.textContent.replace('Продолжи дугу', 'Продолжите дугу');
  }
  podpis();
  root.addEventListener('change', e => {
    if (e.target === name || e.target.id === 'sz-target') podpis();
  });
  table.addEventListener('click', e => {
    const button = e.target.closest('[data-sozv]');
    if (!button) return;
    name.value = button.dataset.sozv;
    name.dispatchEvent(new Event('change', { bubbles: true }));
    name.focus({preventScroll:true});
    root.scrollIntoView({block:'start'});
  });
}

if (typeof document !== 'undefined') {
  const root = document.getElementById('sozvezdiya');
  const table = document.getElementById('sz-index');
  if (root && table) ukazatel(root,table);
}
