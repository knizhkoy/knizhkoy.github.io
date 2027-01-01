import { gotovo } from './engine/zadachka.js';
const root = document.getElementById('rahmaninov');
if (root) {
  const $ = (suffix) => document.getElementById('rahmaninov-' + suffix);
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
    const paragraphs = [...stories[i].querySelectorAll('.rahmaninov-story p')].map((p) => p.textContent);
    if (more > 0) paragraphs.push(...["По старому стилю дата рождения Рахманинова – 20 марта 1873 года, по новому – 1 апреля. Сам музыкант считал днём своего рождения 2 апреля.", "Учиться игре на фортепиано Рахманинов начал у матери."]);
    if (more > 1) paragraphs.push(...["В семье Рахманиновых интерес к музыке существовал задолго до рождения Сергея. Его мать Любовь Петровна давала мальчику первые уроки фортепиано. Позднее он учился в Петербургской консерватории, а в 1885 году перешёл в Московскую. В классе Николая Зверева он развивал исполнительские навыки. Затем продолжил занятия с Александром Зилоти, Сергеем Танеевым и Антоном Аренским.", "В 1892 году Рахманинов закончил обучение композиции, представив оперу «Алеко». Она опиралась на сюжет пушкинской поэмы «Цыганы». Уже в 1893 году произведение поставили на сцене Большого театра. Премьера Первой симфонии в 1897 году прошла неудачно, после чего автор пережил длительный творческий кризис. В 1901 году он завершил Второй концерт для фортепиано с оркестром и вернулся к активной работе над сочинениями."]);
    draft.value = paragraphs.join('\n\n');
    count();
  });
  if (!draft.value) draft.value = [...stories[0].querySelectorAll('.rahmaninov-story p')].map((p) => p.textContent).join('\n\n');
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
        b.classList.remove('rahmaninov-right','rahmaninov-wrong');
        b.setAttribute('aria-pressed','false');
      });
      q.querySelector('details').open = false;
      q.querySelector('.rahmaninov-feedback').hidden = true;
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
          if (Number(el.dataset.option) === Number(q.dataset.correct)) el.classList.add('rahmaninov-right');
        });
        if (!ok) b.classList.add('rahmaninov-wrong');
        const feedback = q.querySelector('.rahmaninov-feedback');
        feedback.textContent = ok ? 'Верно!' : 'Неверно. Посмотрите объяснение.';
        feedback.hidden = false;
        q.querySelector('details').open = true;
        score();
      });
    });
  });
  $('reset').addEventListener('click',clear);
  score();
  gotovo('rahmaninov');
}
