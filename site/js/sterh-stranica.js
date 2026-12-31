import { gotovo } from './engine/zadachka.js';
const root = document.getElementById('sterh');
if (root) {
  const $ = (suffix) => document.getElementById('sterh-' + suffix);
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
    const mins = (n / [65,85,100][Number(grade.value)]).toFixed(1).replace('.', ',');
    $('words').textContent = 'Слов: ' + n + '. Вслух – примерно ' + mins + ' мин.';
  };
  $('assemble').addEventListener('click', () => {
    const i = Number(grade.value), more = Number(length.value);
    const paragraphs = [...stories[i].querySelectorAll('.sterh-story p')].map((p) => p.textContent);
    if (more > 0) paragraphs.push(...["Оба названия – стерх и белый журавль – обозначают одну птицу.", "Гнездовой ареал вида находится в России, а зимовки – за её пределами."]);
    if (more > 1) paragraphs.push(...["У стерха длинные шея, ноги и клюв. Длина тела взрослой птицы составляет 120–140 см. Большая часть перьев белого цвета, а внешние маховые перья на крыльях чёрные. На голове вокруг клюва и глаз есть участок красной кожи без перьев. Ноги и клюв красноватые. У молодых стерхов оперение с рыжеватыми участками. Поэтому внешность птенца отличается от внешности взрослой птицы.", "Стерх гнездится только в России. Восточные стерхи живут летом на заболоченных равнинах северо-востока Якутии и зимуют главным образом у озера Поянху в Китае. В Западной Сибири гнёзда западной популяции находили раньше. По Стратегии сохранения стерха от 29 декабря 2023 года её современные места гнездования не установлены. У воды птицы ищут корни, клубни и побеги растений, семена, насекомых, моллюсков и небольшую рыбу. Гнездо похоже на плоскую площадку из стеблей. В кладке чаще два яйца, иногда одно."]);
    draft.value = paragraphs.join('\n\n');
    count();
  });
  if (!draft.value) draft.value = [...stories[0].querySelectorAll('.sterh-story p')].map((p) => p.textContent).join('\n\n');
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
        b.classList.remove('sterh-right','sterh-wrong');
        b.setAttribute('aria-pressed','false');
      });
      q.querySelector('details').open = false;
      q.querySelector('.sterh-feedback').hidden = true;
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
          if (Number(el.dataset.option) === Number(q.dataset.correct)) el.classList.add('sterh-right');
        });
        if (!ok) b.classList.add('sterh-wrong');
        const feedback = q.querySelector('.sterh-feedback');
        feedback.textContent = ok ? 'Верно!' : 'Неверно. Посмотрите объяснение.';
        feedback.hidden = false;
        q.querySelector('details').open = true;
        score();
      });
    });
  });
  $('reset').addEventListener('click',clear);
  score();
  gotovo('sterh');
}
