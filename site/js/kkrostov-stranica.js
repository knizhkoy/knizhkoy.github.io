import { gotovo } from './engine/zadachka.js';
const root = document.getElementById('kkrostov');
if (root) {
  const $ = (suffix) => document.getElementById('kkrostov-' + suffix);
  const tabs = [...root.querySelectorAll('[data-grade]')];
  const stories = [...root.querySelectorAll('[data-story]')];
  const shown = (i) => {
    tabs.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.grade) === i)));
    stories.forEach((s) => { s.hidden = Number(s.dataset.story) !== i; });
  };
  tabs.forEach((b) => b.addEventListener('click', () => shown(Number(b.dataset.grade))));
  shown(0);
  const draft = $('draft'), grade = $('class'), length = $('length');
  const count = () => {
    const n = (draft.value.match(/[А-Яа-яЁё0-9]+(?:[-–][А-Яа-яЁё0-9]+)*/g) || []).length;
    const mins = (n / [65,85,100][Number(grade.value)]).toFixed(1).replace('.', ',');
    $('words').textContent = 'Слов: ' + n + '. Вслух – примерно ' + mins + ' мин.';
  };
  $('assemble').addEventListener('click', () => {
    const i = Number(grade.value), more = Number(length.value);
    const paragraphs = [...stories[i].querySelectorAll('.kkrostov-story p')].map((p) => p.textContent);
    if (more > 0) paragraphs.push(...["Третье издание Красной книги Ростовской области вышло в 2024 году.", "Первый том посвящён животным, второй – растениям и грибам."]);
    if (more > 1) paragraphs.push(...["Это официальный документ о редких видах дикой природы региона. В книге рассказывают о состоянии животных, растений и грибов и о мерах их охраны. В 2024 году вышло третье издание. Оно состоит из двух томов. При подготовке этого издания использовали перечни, утверждённые приказом Минприроды Ростовской области от 22 декабря 2023 года № 376. Это не список всех живых существ области.", "Жук-олень – насекомое. У самцов крупные верхние челюсти напоминают оленьи рога, а личинки питаются разлагающейся древесиной. Кудрявый пеликан – птица с длинными завитыми перьями на затылке. Он ловит рыбу. Малый баклан тоже питается рыбой, поэтому ему нужны богатые рыбой водоёмы. Эти виды описаны в первом томе третьего издания."]);
    draft.value = paragraphs.join('\n\n');
    count();
  });
  if (!draft.value) draft.value = [...stories[0].querySelectorAll('.kkrostov-story p')].map((p) => p.textContent).join('\n\n');
  draft.addEventListener('input', count);
  grade.addEventListener('change', count);
  count();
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
        b.classList.remove('kkrostov-right','kkrostov-wrong');
        b.setAttribute('aria-pressed','false');
      });
      q.querySelector('details').open = false;
      q.querySelector('.kkrostov-feedback').hidden = true;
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
          if (Number(el.dataset.option) === Number(q.dataset.correct)) el.classList.add('kkrostov-right');
        });
        if (!ok) b.classList.add('kkrostov-wrong');
        const feedback = q.querySelector('.kkrostov-feedback');
        feedback.textContent = ok ? 'Верно!' : 'Неверно. Посмотрите объяснение.';
        feedback.hidden = false;
        q.querySelector('details').open = true;
        score();
      });
    });
  });
  $('reset').addEventListener('click',clear);
  score();
  gotovo('kkrostov');
}
