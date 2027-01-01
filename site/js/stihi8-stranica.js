import { gotovo } from './engine/zadachka.js';
const root = document.getElementById('stihi8');
if (root) {
  const age = document.getElementById('stihi8-age');
  const address = document.getElementById('stihi8-address');
  const poems = Array.from(root.querySelectorAll('[data-poem]'));
  const groups = Array.from(root.querySelectorAll('.stihi8-group'));
  const info = document.getElementById('stihi8-info');
  const update = () => {
    let n = 0;
    for (const item of poems) {
      const ok = (age.value === 'all' || item.dataset.age === age.value) &&
        (address.value === 'all' || item.dataset.address === address.value);
      item.hidden = !ok;
      if (ok) n++;
    }
    for (const group of groups) {
      group.hidden = !Array.from(group.querySelectorAll('[data-poem]')).some(item => !item.hidden);
    }
    info.textContent = 'Показано: ' + n + ' из ' + poems.length + (n === 0 ? '. Выберите другую длину или адресата.' : '');
  };
  age.addEventListener('change', update);
  address.addEventListener('change', update);
  document.getElementById('stihi8-reset').addEventListener('click', () => {
    age.value = 'all'; address.value = 'all'; update();
  });
  update();
  // The navigation links always reach the selected age group, even when the visitor has another filter.
  for (const link of document.querySelectorAll('a[href="#korotkie"],a[href="#detsad"],a[href="#shkola"]')) {
    link.addEventListener('click', () => {
      age.value = link.getAttribute('href').slice(1);address.value='all';update();
    });
  }
  gotovo('stihi8');
}
