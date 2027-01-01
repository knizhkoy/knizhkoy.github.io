import { gotovo } from './engine/zadachka.js';
const root = document.getElementById('gramzad3');
if (root) {
  for (const set of root.querySelectorAll('.gramzad3-set')) {
    const items = Array.from(set.querySelectorAll('[data-question]'));
    const results = new Map();
    const score = () => {
      set.querySelector('.gramzad3-progress').textContent =
        'Отвечено: ' + results.size + ' из 5. Верно: ' + Array.from(results.values()).filter(Boolean).length + '.';
    };
    for (const q of items) {
      const buttons = Array.from(q.querySelectorAll('[data-option]'));
      for (const b of buttons) b.addEventListener('click', () => {
        if (results.has(q)) return;
        const correct = Number(b.dataset.option) === Number(q.dataset.key);
        results.set(q, correct);
        for (const x of buttons) {
          x.setAttribute('aria-pressed', String(x === b));
          x.disabled = true;
          if (x === b) x.classList.add(correct ? 'gramzad3-right' : 'gramzad3-wrong');
        }
        const message = q.querySelector('.gramzad3-result');
        message.textContent = correct ? 'Верно!' : 'Не совсем. Откройте объяснение.';
        message.hidden = false;
        q.querySelector('details').open = true;
        score();
      });
    }
    set.querySelector('[data-reset]').addEventListener('click', () => {
      results.clear();
      for (const q of items) {
        for (const b of q.querySelectorAll('[data-option]')) {
          b.disabled = false;
          b.classList.remove('gramzad3-right', 'gramzad3-wrong');
          b.setAttribute('aria-pressed','false');
        }
        q.querySelector('.gramzad3-result').hidden = true;
        q.querySelector('.gramzad3-result').textContent = '';
        q.querySelector('details').open = false;
      }
      score();
      items[0].querySelector('[data-option]').focus();
    });
  }
  gotovo('gramzad3');
}
