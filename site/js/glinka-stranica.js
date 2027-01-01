import { gotovo } from './engine/zadachka.js';
const root = document.getElementById('glinka');
if (root) {
  const $ = (suffix) => document.getElementById('glinka-' + suffix);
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
    const paragraphs = [...stories[i].querySelectorAll('.glinka-story p')].map((p) => p.textContent);
    if (more > 0) paragraphs.push(...["Глинка родился 1 июня 1804 года, а 20 мая – дата по старому стилю.", "В детстве он слушал оркестр, принадлежавший его дяде."]);
    if (more > 1) paragraphs.push(...["Глинка вырос в родовом имении на Смоленщине. Здесь он знакомился с народными песнями и инструментальной музыкой, слушал оркестр дяди. В Петербурге он обучался в Благородном пансионе, где его воспитывал Вильгельм Кюхельбекер. Музыкальное образование Глинка дополнял частными уроками. Среди преподавателей фортепиано были Джон Филд и Карл Майер.", "На сцене Большого театра в Петербурге в 1836 году представили «Жизнь за царя», известную также как «Иван Сусанин». В 1842 году там же состоялась премьера «Руслана и Людмилы». Первая опера посвящена историческому сюжету, вторая основана на сказочной поэме Пушкина. Оба произведения оказали влияние на русское оперное искусство."]);
    draft.value = paragraphs.join('\n\n');
    count();
  });
  if (!draft.value) draft.value = [...stories[0].querySelectorAll('.glinka-story p')].map((p) => p.textContent).join('\n\n');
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
        b.classList.remove('glinka-right','glinka-wrong');
        b.setAttribute('aria-pressed','false');
      });
      q.querySelector('details').open = false;
      q.querySelector('.glinka-feedback').hidden = true;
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
          if (Number(el.dataset.option) === Number(q.dataset.correct)) el.classList.add('glinka-right');
        });
        if (!ok) b.classList.add('glinka-wrong');
        const feedback = q.querySelector('.glinka-feedback');
        feedback.textContent = ok ? 'Верно!' : 'Неверно. Посмотрите объяснение.';
        feedback.hidden = false;
        q.querySelector('details').open = true;
        score();
      });
    });
  });
  $('reset').addEventListener('click',clear);
  score();
  gotovo('glinka');
}
