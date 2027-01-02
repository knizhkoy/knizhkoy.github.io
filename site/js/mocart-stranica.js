import { gotovo } from './engine/zadachka.js';
const root = document.getElementById('mocart');
if (root) {
  const $ = (suffix) => document.getElementById('mocart-' + suffix);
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
    const paragraphs = [...stories[i].querySelectorAll('.mocart-story p')].map((p) => p.textContent);
    if (more > 0) paragraphs.push(...["Моцарт жил в XVIII веке.", "Уже в пять лет он сочинял небольшие пьесы."]);
    if (more > 1) paragraphs.push(...["Отец Моцарта Леопольд был скрипачом, композитором и педагогом. Он занимался музыкой с Вольфгангом и его старшей сестрой Марией Анной. Она тоже умела выступать перед публикой и участвовала в ранних концертных поездках брата. Семейную тетрадь с клавирными пьесами завёл отец, а позже в ней появились сочинения Вольфганга.", "В 1762 году Моцарт выступал перед слушателями в Мюнхене и Вене. Более долгое путешествие с семьёй началось в 1763 году, а закончилось в 1766 году. В программе выступлений постепенно всё больше места занимали собственные произведения юного композитора. Он играл на клавишных инструментах и скрипке."]);
    draft.value = paragraphs.join('\n\n');
    count();
  });
  if (!draft.value) draft.value = [...stories[0].querySelectorAll('.mocart-story p')].map((p) => p.textContent).join('\n\n');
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
        b.classList.remove('mocart-right','mocart-wrong');
        b.setAttribute('aria-pressed','false');
      });
      q.querySelector('details').open = false;
      q.querySelector('.mocart-feedback').hidden = true;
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
          if (Number(el.dataset.option) === Number(q.dataset.correct)) el.classList.add('mocart-right');
        });
        if (!ok) b.classList.add('mocart-wrong');
        const feedback = q.querySelector('.mocart-feedback');
        feedback.textContent = ok ? 'Верно!' : 'Неверно. Посмотрите объяснение.';
        feedback.hidden = false;
        q.querySelector('details').open = true;
        score();
      });
    });
  });
  $('reset').addEventListener('click',clear);
  score();
  gotovo('mocart');
}
