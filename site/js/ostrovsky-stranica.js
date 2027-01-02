import { gotovo } from './engine/zadachka.js';
const root = document.getElementById('ostrovsky');
if (root) {
  const $ = (suffix) => document.getElementById('ostrovsky-' + suffix);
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
    const mins = (n / [75,100,125][Number(grade.value)]).toFixed(1).replace('.', ',');
    $('words').textContent = 'Слов: ' + n + '. Вслух – примерно ' + mins + ' мин.';
  };
  $('assemble').addEventListener('click', () => {
    const i = Number(grade.value), more = Number(length.value);
    const paragraphs = [...stories[i].querySelectorAll('.ostrovsky-story p')].map((p) => p.textContent);
    if (more > 0) paragraphs.push(...["Островский родился 31 марта по старому стилю, или 12 апреля по новому.", "До поступления в гимназию он учился дома."]);
    if (more > 1) paragraphs.push(...["Островского воспитывали в семье судебного служащего. В детстве он жил в московском Замоскворечье. В доме была большая библиотека. Александр рано познакомился с литературой. Ещё до гимназии будущий писатель получил домашнее образование и изучал иностранные языки.", "Гимназический курс Островский завершил в 1840 году. В университет он пошёл на юридический факультет, но полного курса не окончил. В 1843–1845 годах служил в совестном суде. Такие суды старались примирить спорящих. В 1845–1851 годах он работал в коммерческом суде. Там ему часто приходилось сталкиваться с торговыми и денежными спорами. Опыт чиновника стал материалом для писателя."]);
    draft.value = paragraphs.join('\n\n');
    count();
  });
  if (!draft.value) draft.value = [...stories[0].querySelectorAll('.ostrovsky-story p')].map((p) => p.textContent).join('\n\n');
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
        b.classList.remove('ostrovsky-right','ostrovsky-wrong');
        b.setAttribute('aria-pressed','false');
      });
      q.querySelector('details').open = false;
      q.querySelector('.ostrovsky-feedback').hidden = true;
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
          if (Number(el.dataset.option) === Number(q.dataset.correct)) el.classList.add('ostrovsky-right');
        });
        if (!ok) b.classList.add('ostrovsky-wrong');
        const feedback = q.querySelector('.ostrovsky-feedback');
        feedback.textContent = ok ? 'Верно!' : 'Неверно. Посмотрите объяснение.';
        feedback.hidden = false;
        q.querySelector('details').open = true;
        score();
      });
    });
  });
  $('reset').addEventListener('click',clear);
  score();
  gotovo('ostrovsky');
}
