import { gotovo } from './engine/zadachka.js';
const root = document.getElementById('shopen');
if (root) {
  const $ = (suffix) => document.getElementById('shopen-' + suffix);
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
    const n = (draft.value.match(/[А-Яа-яЁёA-Za-z0-9]+(?:[-–][А-Яа-яЁёA-Za-z0-9]+)*/g) || []).length;
    const mins = (n / 80).toFixed(1).replace('.', ',');
    $('words').textContent = 'Слов: ' + n + '. Вслух – примерно ' + mins + ' мин.';
  };
  $('assemble').addEventListener('click', () => {
    const i = Number(grade.value), more = Number(length.value);
    const paragraphs = [...stories[i].querySelectorAll('.shopen-story p')].map((p) => p.textContent);
    if (more > 0) paragraphs.push(...["В церковной записи о крещении стоит 22 февраля 1810 года, а семья называла 1 марта.", "В год рождения Шопена его семья переехала в Варшаву."]);
    if (more > 1) paragraphs.push(...["Шопен воспитывался в семье, где звучала музыка. В Варшаве его учителем фортепиано был Войцех Живный. В 1817 году был издан Полонез соль минор, а в 1818 году Фридерик участвовал в благотворительном концерте. В 1826–1829 годах Шопен изучал композицию в Высшей школе музыки у Юзефа Эльснера.", "В 1829 году Шопен выступил в Вене. После возвращения подготовил два концерта для фортепиано с оркестром, впервые исполненные в Варшаве. В 1830 году он уехал из Польши, в 1831 году обосновался в Париже, а в 1832 году впервые выступил там с концертом. В Париже он зарабатывал уроками игры на фортепиано и продажей сочинений издателям."]);
    draft.value = paragraphs.join('\n\n');
    count();
  });
  if (!draft.value) draft.value = [...stories[0].querySelectorAll('.shopen-story p')].map((p) => p.textContent).join('\n\n');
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
        b.classList.remove('shopen-right','shopen-wrong');
        b.setAttribute('aria-pressed','false');
      });
      q.querySelector('details').open = false;
      q.querySelector('.shopen-feedback').hidden = true;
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
          if (Number(el.dataset.option) === Number(q.dataset.correct)) el.classList.add('shopen-right');
        });
        if (!ok) b.classList.add('shopen-wrong');
        const feedback = q.querySelector('.shopen-feedback');
        feedback.textContent = ok ? 'Верно!' : 'Неверно. Посмотрите объяснение.';
        feedback.hidden = false;
        q.querySelector('details').open = true;
        score();
      });
    });
  });
  $('reset').addEventListener('click',clear);
  score();
  gotovo('shopen');
}
