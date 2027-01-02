import { gotovo } from './engine/zadachka.js';
const root = document.getElementById('paustovskiy');
if (root) {
  const $ = (suffix) => document.getElementById('paustovskiy-' + suffix);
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
    const paragraphs = [...stories[i].querySelectorAll('.paustovskiy-story p')].map((p) => p.textContent);
    if (more > 0) paragraphs.push(...["День рождения по старому календарю приходится на 19 мая, по новому – на 31 мая.", "Отец писателя служил на железной дороге, занимался статистикой."]);
    if (more > 1) paragraphs.push(...["Константин родился в Москве, но семья много переезжала и в конце концов обосновалась в Киеве. Отец работал железнодорожным статистиком. В семье любили музыку и театр. Константин учился в Первой киевской классической гимназии. После её окончания в 1912 году он поступил в Киевский университет, а позже перешёл в Московский.", "Первые литературные опыты относятся к гимназическим годам. Заглавие рассказа, опубликованного в киевском альманахе «Огни» в 1912 году, – «На воде». Автор пробовал и другие занятия: вёл трамвай, помогал раненым, трудился на заводах, ловил рыбу в артели, был журналистом. Этот разнообразный жизненный опыт расширял круг его наблюдений и знакомств. В 1928 году появился сборник «Встречные корабли»."]);
    draft.value = paragraphs.join('\n\n');
    count();
  });
  if (!draft.value) draft.value = [...stories[0].querySelectorAll('.paustovskiy-story p')].map((p) => p.textContent).join('\n\n');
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
        b.classList.remove('paustovskiy-right','paustovskiy-wrong');
        b.setAttribute('aria-pressed','false');
      });
      q.querySelector('details').open = false;
      q.querySelector('.paustovskiy-feedback').hidden = true;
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
          if (Number(el.dataset.option) === Number(q.dataset.correct)) el.classList.add('paustovskiy-right');
        });
        if (!ok) b.classList.add('paustovskiy-wrong');
        const feedback = q.querySelector('.paustovskiy-feedback');
        feedback.textContent = ok ? 'Верно!' : 'Неверно. Посмотрите объяснение.';
        feedback.hidden = false;
        q.querySelector('details').open = true;
        score();
      });
    });
  });
  $('reset').addEventListener('click',clear);
  score();
  gotovo('paustovskiy');
}
