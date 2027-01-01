import { gotovo } from './engine/zadachka.js';
const root = document.getElementById('prishvin');
if (root) {
  const $ = (suffix) => document.getElementById('prishvin-' + suffix);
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
    const paragraphs = [...stories[i].querySelectorAll('.prishvin-story p')].map((p) => p.textContent);
    if (more > 0) paragraphs.push(...["4 февраля 1873 года по новому стилю соответствует 23 января 1873 года по старому стилю.", "Пришвин родился в Елецком уезде Орловской губернии."]);
    if (more > 1) paragraphs.push(...["Пришвин появился на свет в имении Хрущёво-Лёвшино в Орловской губернии, ныне эта местность находится в Липецкой области. Ему довелось учиться в Елецкой гимназии, реальном училище в Тюмени и Рижском политехникуме. Учёбу он завершил в Лейпцигском университете в 1902 году. В России Пришвин работал агрономом.", "Интерес к путешествиям привёл Пришвина к журналистике и литературе. Его первый опубликованный рассказ назывался «Сашок». Поездка на Русский Север в 1906 году дала материал для первой книги. Пришвин собрал народные сказки и описал свои наблюдения в путевых очерках. Книги «В краю непуганых птиц» и «За волшебным колобком» вышли в 1907 и 1908 годах."]);
    draft.value = paragraphs.join('\n\n');
    count();
  });
  if (!draft.value) draft.value = [...stories[0].querySelectorAll('.prishvin-story p')].map((p) => p.textContent).join('\n\n');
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
        b.classList.remove('prishvin-right','prishvin-wrong');
        b.setAttribute('aria-pressed','false');
      });
      q.querySelector('details').open = false;
      q.querySelector('.prishvin-feedback').hidden = true;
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
          if (Number(el.dataset.option) === Number(q.dataset.correct)) el.classList.add('prishvin-right');
        });
        if (!ok) b.classList.add('prishvin-wrong');
        const feedback = q.querySelector('.prishvin-feedback');
        feedback.textContent = ok ? 'Верно!' : 'Неверно. Посмотрите объяснение.';
        feedback.hidden = false;
        q.querySelector('details').open = true;
        score();
      });
    });
  });
  $('reset').addEventListener('click',clear);
  score();
  gotovo('prishvin');
}
