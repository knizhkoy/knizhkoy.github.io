import { gotovo } from './engine/zadachka.js';
const root = document.getElementById('tereshkova');
if (root) {
  const $ = (suffix) => document.getElementById('tereshkova-' + suffix);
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
    const paragraphs = [...stories[i].querySelectorAll('.tereshkova-story p')].map((p) => p.textContent);
    if (more > 0) paragraphs.push(...["Терешкова родилась в 1937 году.", "В Ярославле она получила образование техника-технолога."]);
    if (more > 1) paragraphs.push(...["Деревня Масленниково, где родилась Валентина, находится в Ярославской области. В Ярославле она училась, а затем начала работу. Чтобы получать образование и одновременно работать, Валентина посещала школу рабочей молодёжи. Позднее поступила в заочный техникум, где изучала технологию хлопкопрядения. В 1960 году получила специальность техника-технолога.", "На занятиях в Ярославском аэроклубе Валентина научилась прыгать с парашютом. До зачисления в отряд космонавтов она выполнила около 90 прыжков. Такой опыт был особенно полезен для тех, кто готовился к полётам на кораблях «Восток», поскольку в конце спуска космонавт покидал аппарат и приземлялся отдельно."]);
    draft.value = paragraphs.join('\n\n');
    count();
  });
  if (!draft.value) draft.value = [...stories[0].querySelectorAll('.tereshkova-story p')].map((p) => p.textContent).join('\n\n');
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
        b.classList.remove('tereshkova-right','tereshkova-wrong');
        b.setAttribute('aria-pressed','false');
      });
      q.querySelector('details').open = false;
      q.querySelector('.tereshkova-feedback').hidden = true;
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
          if (Number(el.dataset.option) === Number(q.dataset.correct)) el.classList.add('tereshkova-right');
        });
        if (!ok) b.classList.add('tereshkova-wrong');
        const feedback = q.querySelector('.tereshkova-feedback');
        feedback.textContent = ok ? 'Верно!' : 'Неверно. Посмотрите объяснение.';
        feedback.hidden = false;
        q.querySelector('details').open = true;
        score();
      });
    });
  });
  $('reset').addEventListener('click',clear);
  score();
  gotovo('tereshkova');
}
