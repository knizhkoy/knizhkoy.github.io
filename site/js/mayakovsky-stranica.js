import { gotovo } from './engine/zadachka.js';
const root = document.getElementById('mayakovsky');
if (root) {
  const $ = (suffix) => document.getElementById('mayakovsky-' + suffix);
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
    const paragraphs = [...stories[i].querySelectorAll('.mayakovsky-story p')].map((p) => p.textContent);
    if (more > 0) paragraphs.push(...["У Маяковского две даты рождения в биографиях: 7 июля по старому стилю и 19 июля по новому.", "Его детство связано с Грузией, а значительная часть взрослой жизни – с Москвой."]);
    if (more > 1) paragraphs.push(...["Родные места Маяковского находились на Кавказе. Его отец служил лесничим, а в семье росли также дочери Людмила и Ольга. Маяковский начал школьную жизнь в Кутаиси. После смерти отца семье пришлось начать жизнь в другом городе – Москве.", "В столице Владимир продолжил гимназическую учёбу, а затем выбрал занятия живописью. В 1911 году его приняли в Московское училище живописи, ваяния и зодчества. Именно там он встретил Давида Бурлюка. В 1914 году оба были исключены за публичные выступления. Маяковский продолжил литературную деятельность."]);
    draft.value = paragraphs.join('\n\n');
    count();
  });
  if (!draft.value) draft.value = [...stories[0].querySelectorAll('.mayakovsky-story p')].map((p) => p.textContent).join('\n\n');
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
        b.classList.remove('mayakovsky-right','mayakovsky-wrong');
        b.setAttribute('aria-pressed','false');
      });
      q.querySelector('details').open = false;
      q.querySelector('.mayakovsky-feedback').hidden = true;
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
          if (Number(el.dataset.option) === Number(q.dataset.correct)) el.classList.add('mayakovsky-right');
        });
        if (!ok) b.classList.add('mayakovsky-wrong');
        const feedback = q.querySelector('.mayakovsky-feedback');
        feedback.textContent = ok ? 'Верно!' : 'Неверно. Посмотрите объяснение.';
        feedback.hidden = false;
        q.querySelector('details').open = true;
        score();
      });
    });
  });
  $('reset').addEventListener('click',clear);
  score();
  gotovo('mayakovsky');
}
