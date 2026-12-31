import { gotovo } from './engine/zadachka.js';
const root = document.getElementById('suvorov');
if (root) {
  const $ = (suffix) => document.getElementById('suvorov-' + suffix);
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
    const mins = (n / 80).toFixed(1).replace('.', ',');
    $('words').textContent = 'Слов: ' + n + '. Вслух – примерно ' + mins + ' мин.';
  };
  $('assemble').addEventListener('click', () => {
    const i = Number(grade.value), more = Number(length.value);
    const paragraphs = [...stories[i].querySelectorAll('.suvorov-story p')].map((p) => p.textContent);
    if (more > 0) paragraphs.push(...["В источниках сохранились разные сведения о годе рождения Суворова: 1729 и 1730.", "По современному календарю день его рождения приходится на 24 ноября."]);
    if (more > 1) paragraphs.push(...["Александр Васильевич Суворов появился на свет в Москве. Его отец Василий Иванович был военным. Александр учился дома. В собственной биографии, написанной в 1786 году, он упомянул среди изученных наук математику, историю, географию и несколько иностранных языков. Точный год рождения Суворова остаётся предметом обсуждения: историки называют 1729 и 1730 годы.", "Запись в гвардейский Семёновский полк состоялась в 1742 году, а действительная служба началась в 1748 году. Эти события нельзя смешивать. В 1754 году Суворов стал поручиком, позднее участвовал в Семилетней войне. В 1762 году он получил чин полковника."]);
    draft.value = paragraphs.join('\n\n');
    count();
  });
  if (!draft.value) draft.value = [...stories[0].querySelectorAll('.suvorov-story p')].map((p) => p.textContent).join('\n\n');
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
        b.classList.remove('suvorov-right','suvorov-wrong');
        b.setAttribute('aria-pressed','false');
      });
      q.querySelector('details').open = false;
      q.querySelector('.suvorov-feedback').hidden = true;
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
          if (Number(el.dataset.option) === Number(q.dataset.correct)) el.classList.add('suvorov-right');
        });
        if (!ok) b.classList.add('suvorov-wrong');
        const feedback = q.querySelector('.suvorov-feedback');
        feedback.textContent = ok ? 'Верно!' : 'Неверно. Посмотрите объяснение.';
        feedback.hidden = false;
        q.querySelector('details').open = true;
        score();
      });
    });
  });
  $('reset').addEventListener('click',clear);
  score();
  gotovo('suvorov');
}
