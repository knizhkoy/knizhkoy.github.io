import { gotovo } from './engine/zadachka.js';
const button = document.getElementById('resheniya');
const items = document.querySelectorAll('#syuzhet details');
button.hidden = false;
function label() {
  button.textContent = Array.from(items).every(d => d.open) ? 'Скрыть решения' : 'Показать все решения';
}
items.forEach(d => d.addEventListener('toggle', label));
button.addEventListener('click', () => {
  const open = Array.from(items).some(d => !d.open);
  items.forEach(d => { d.open = open; });
  label();
});
gotovo('syuzhet');
