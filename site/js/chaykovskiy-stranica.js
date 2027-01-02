import { gotovo } from './engine/zadachka.js';
const root = document.getElementById('chaykovskiy');
if (root) {
  const $ = (suffix) => document.getElementById('chaykovskiy-' + suffix);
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
    const paragraphs = [...stories[i].querySelectorAll('.chaykovskiy-story p')].map((p) => p.textContent);
    if (more > 0) paragraphs.push(...["Чайковский родился 25 апреля по старому стилю, или 7 мая 1840 года по современному календарю.", "Воткинск находится в Удмуртии."]);
    if (more > 1) paragraphs.push(...["Будущий композитор родился в Воткинске. Отец Петра, Илья Петрович, был инженером и возглавлял завод. Мальчик рано познакомился с фортепиано, но сначала выбрал юридическое образование. С 1850 года он учился в Училище правоведения в Петербурге.", "Окончив училище в 1859 году, Чайковский несколько лет работал в ведомстве юстиции. Затем он учился в Петербургской консерватории у Николая Зарембы и Антона Рубинштейна, завершив музыкальное образование в 1865 году. С 1866 года преподавал в Москве, куда его пригласил Николай Рубинштейн."]);
    draft.value = paragraphs.join('\n\n');
    count();
  });
  if (!draft.value) draft.value = [...stories[0].querySelectorAll('.chaykovskiy-story p')].map((p) => p.textContent).join('\n\n');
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
        b.classList.remove('chaykovskiy-right','chaykovskiy-wrong');
        b.setAttribute('aria-pressed','false');
      });
      q.querySelector('details').open = false;
      q.querySelector('.chaykovskiy-feedback').hidden = true;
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
          if (Number(el.dataset.option) === Number(q.dataset.correct)) el.classList.add('chaykovskiy-right');
        });
        if (!ok) b.classList.add('chaykovskiy-wrong');
        const feedback = q.querySelector('.chaykovskiy-feedback');
        feedback.textContent = ok ? 'Верно!' : 'Неверно. Посмотрите объяснение.';
        feedback.hidden = false;
        q.querySelector('details').open = true;
        score();
      });
    });
  });
  $('reset').addEventListener('click',clear);
  score();
  gotovo('chaykovskiy');
}
