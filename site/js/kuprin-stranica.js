import { gotovo } from './engine/zadachka.js';
const root = document.getElementById('kuprin');
if (root) {
  const $ = (suffix) => document.getElementById('kuprin-' + suffix);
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
    const paragraphs = [...stories[i].querySelectorAll('.kuprin-story p')].map((p) => p.textContent);
    if (more > 0) paragraphs.push(...["День рождения Куприна указывают по современному календарю 7 сентября.", "Детские и юношеские годы писателя связаны с Москвой."]);
    if (more > 1) paragraphs.push(...["Будущий писатель рос в семье небогатого служащего. Потеря отца изменила жизнь семьи. Мать отвезла сына в Москву, где он получил образование. Сначала его определили в Разумовский пансион, а затем отправили учиться в военную гимназию.", "В 1888–1890 годах Куприн учился в Александровском военном училище. Первые литературные опыты он начал ещё в учебные годы. Его печатный дебют состоялся в 1889 году, когда московский журнал «Русский сатирический листок» опубликовал рассказ «Последний дебют». После выпуска Куприн служил четыре года. В «Кадетах» и «Юнкерах» он обобщил впечатления от своей учёбы."]);
    draft.value = paragraphs.join('\n\n');
    count();
  });
  if (!draft.value) draft.value = [...stories[0].querySelectorAll('.kuprin-story p')].map((p) => p.textContent).join('\n\n');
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
        b.classList.remove('kuprin-right','kuprin-wrong');
        b.setAttribute('aria-pressed','false');
      });
      q.querySelector('details').open = false;
      q.querySelector('.kuprin-feedback').hidden = true;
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
          if (Number(el.dataset.option) === Number(q.dataset.correct)) el.classList.add('kuprin-right');
        });
        if (!ok) b.classList.add('kuprin-wrong');
        const feedback = q.querySelector('.kuprin-feedback');
        feedback.textContent = ok ? 'Верно!' : 'Неверно. Посмотрите объяснение.';
        feedback.hidden = false;
        q.querySelector('details').open = true;
        score();
      });
    });
  });
  $('reset').addEventListener('click',clear);
  score();
  gotovo('kuprin');
}
