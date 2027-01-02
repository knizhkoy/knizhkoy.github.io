import { gotovo } from './engine/zadachka.js';
const root = document.getElementById('dragunskiy');
if (root) {
  const $ = (suffix) => document.getElementById('dragunskiy-' + suffix);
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
    const paragraphs = [...stories[i].querySelectorAll('.dragunskiy-story p')].map((p) => p.textContent);
    if (more > 0) paragraphs.push(...["День рождения в справочниках указан по-разному: 30 ноября или 1 декабря 1913 года. Семья отмечала его 1 декабря.", "В детстве Драгунский жил в Гомеле."]);
    if (more > 1) paragraphs.push(...["Виктор Драгунский родился в Нью-Йорке в 1913 году. В детстве жил в Гомеле. В 1925 году переехал в Москву. Из-за семейных обстоятельств рано начал трудиться. В начале 1930-х учился актёрскому мастерству у Алексея Дикого.", "С 1935 года Драгунский выступал в Театре транспорта. Позже работал клоуном и снимался в кино. На сцене ему приходилось создавать образы, произносить тексты и замечать реакцию зрителей. В фильме Михаила Ромма «Русский вопрос» (1947) среди актёров был Драгунский."]);
    draft.value = paragraphs.join('\n\n');
    count();
  });
  if (!draft.value) draft.value = [...stories[0].querySelectorAll('.dragunskiy-story p')].map((p) => p.textContent).join('\n\n');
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
        b.classList.remove('dragunskiy-right','dragunskiy-wrong');
        b.setAttribute('aria-pressed','false');
      });
      q.querySelector('details').open = false;
      q.querySelector('.dragunskiy-feedback').hidden = true;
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
          if (Number(el.dataset.option) === Number(q.dataset.correct)) el.classList.add('dragunskiy-right');
        });
        if (!ok) b.classList.add('dragunskiy-wrong');
        const feedback = q.querySelector('.dragunskiy-feedback');
        feedback.textContent = ok ? 'Верно!' : 'Неверно. Посмотрите объяснение.';
        feedback.hidden = false;
        q.querySelector('details').open = true;
        score();
      });
    });
  });
  $('reset').addEventListener('click',clear);
  score();
  gotovo('dragunskiy');
}
