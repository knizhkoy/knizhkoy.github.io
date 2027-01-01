import { gotovo } from './engine/zadachka.js';
const root = document.getElementById('zagadkizima');
if (root) {
  for (const group of root.querySelectorAll('.zagadkizima-group')) {
    for (const button of group.querySelectorAll('[data-open]')) {
      button.addEventListener('click', () => {
        for (const item of group.querySelectorAll('details')) item.open = button.dataset.open === 'all';
      });
    }
  }
  gotovo('zagadkizima');
}
