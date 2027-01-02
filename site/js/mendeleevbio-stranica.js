import { gotovo } from './engine/zadachka.js';
const root = document.getElementById('mendeleevbio');
if (root) {
  const $ = (suffix) => document.getElementById('mendeleevbio-' + suffix);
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
    const paragraphs = [...stories[i].querySelectorAll('.mendeleevbio-story p')].map((p) => p.textContent);
    if (more > 0) paragraphs.push(...["Менделеев родился 8 февраля 1834 года по современному календарю.", "Он учился в Главном педагогическом институте в Петербурге."]);
    if (more > 1) paragraphs.push(...["Родина Менделеева – Тобольск. Отец служил директором гимназии, мать прилагала усилия, чтобы дети получили образование. Дмитрий окончил гимназию в 1849 году, позже поступил в Главный педагогический институт в Петербурге. После выпуска в 1855 году преподавал в гимназиях.", "Менделеев преподавал в Петербургском университете с 1857 года. Во время работы в Германии он исследовал свойства веществ, а в 1860 году участвовал в международной встрече химиков в Карлсруэ. По возвращении выпустил учебник «Органическая химия». Впоследствии получил степень доктора химии."]);
    draft.value = paragraphs.join('\n\n');
    count();
  });
  if (!draft.value) draft.value = [...stories[0].querySelectorAll('.mendeleevbio-story p')].map((p) => p.textContent).join('\n\n');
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
        b.classList.remove('mendeleevbio-right','mendeleevbio-wrong');
        b.setAttribute('aria-pressed','false');
      });
      q.querySelector('details').open = false;
      q.querySelector('.mendeleevbio-feedback').hidden = true;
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
          if (Number(el.dataset.option) === Number(q.dataset.correct)) el.classList.add('mendeleevbio-right');
        });
        if (!ok) b.classList.add('mendeleevbio-wrong');
        const feedback = q.querySelector('.mendeleevbio-feedback');
        feedback.textContent = ok ? 'Верно!' : 'Неверно. Посмотрите объяснение.';
        feedback.hidden = false;
        q.querySelector('details').open = true;
        score();
      });
    });
  });
  $('reset').addEventListener('click',clear);
  score();
  gotovo('mendeleevbio');
}
