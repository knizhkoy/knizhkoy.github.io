import { gotovo } from './engine/zadachka.js';
const root = document.getElementById('vasnecov');
if (root) {
  const $ = (suffix) => document.getElementById('vasnecov-' + suffix);
  const tabs = [...root.querySelectorAll('[data-grade]')];
  const stories = [...root.querySelectorAll('[data-story]')];
  const shown = (i) => {
    tabs.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.grade) === i)));
    stories.forEach((s) => { s.hidden = Number(s.dataset.story) !== i; });
  };
  tabs.forEach((b) => b.addEventListener('click', () => shown(Number(b.dataset.grade))));
  shown(0);
  const qs = [...root.querySelectorAll('[data-question]')];
  const results = new Map();
  const score = () => {
    $('score').textContent = 'Отвечено: ' + results.size + ' из ' + qs.length +
      '. Верно: ' + [...results.values()].filter(Boolean).length + '.';
  };
  const clear = () => {
    results.clear();
    qs.forEach((q) => {
      q.querySelectorAll('button[data-option]').forEach((b) => {
        b.disabled = false;
        b.classList.remove('vasnecov-right','vasnecov-wrong');
        b.setAttribute('aria-pressed','false');
      });
      q.querySelector('details').open = false;
      q.querySelector('.vasnecov-feedback').hidden = true;
    });
    score();
  };
  qs.forEach((q) => {
    q.querySelectorAll('button[data-option]').forEach((b) => {
      b.addEventListener('click', () => {
        if (results.has(q)) return;
        const ok = Number(b.dataset.option) === Number(q.dataset.correct);
        results.set(q,ok);
        b.setAttribute('aria-pressed','true');
        q.querySelectorAll('button[data-option]').forEach((el) => {
          el.disabled = true;
          if (Number(el.dataset.option) === Number(q.dataset.correct)) el.classList.add('vasnecov-right');
        });
        if (!ok) b.classList.add('vasnecov-wrong');
        const feedback = q.querySelector('.vasnecov-feedback');
        feedback.textContent = ok ? 'Верно!' : 'Неверно. Посмотрите объяснение.';
        feedback.hidden = false;
        q.querySelector('details').open = true;
        score();
      });
    });
  });
  $('reset').addEventListener('click',clear);
  score();
  gotovo('vasnecov');
}
