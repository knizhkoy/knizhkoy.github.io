import { gotovo } from './engine/zadachka.js';
const root = document.getElementById('bazhov');
if (root) {
  const $ = (suffix) => document.getElementById('bazhov-' + suffix);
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
    const paragraphs = [...stories[i].querySelectorAll('.bazhov-story p')].map((p) => p.textContent);
    if (more > 0) paragraphs.push(...["День рождения Бажова по новому стилю – 27 января 1879 года.", "Будущий писатель появился на свет в посёлке Сысертский завод."]);
    if (more > 1) paragraphs.push(...["Павел Бажов родился в заводском посёлке Сысертский завод. Его отец был горнозаводским мастером. Мать занималась рукоделием и вела домашнее хозяйство. Мир, окружавший мальчика, был миром уральских заводов и ремёсел. Впечатления тех лет позднее нашли отражение в творчестве писателя.", "После земской школы Бажов учился в духовном училище Екатеринбурга, а затем в Перми. В 1899 году он окончил семинарию. Решил стать учителем, преподавал русский язык. Работал в сельской школе, Екатеринбурге и Камышлове. Во время каникул совершал поездки по родному краю."]);
    draft.value = paragraphs.join('\n\n');
    count();
  });
  if (!draft.value) draft.value = [...stories[0].querySelectorAll('.bazhov-story p')].map((p) => p.textContent).join('\n\n');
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
        b.classList.remove('bazhov-right','bazhov-wrong');
        b.setAttribute('aria-pressed','false');
      });
      q.querySelector('details').open = false;
      q.querySelector('.bazhov-feedback').hidden = true;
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
          if (Number(el.dataset.option) === Number(q.dataset.correct)) el.classList.add('bazhov-right');
        });
        if (!ok) b.classList.add('bazhov-wrong');
        const feedback = q.querySelector('.bazhov-feedback');
        feedback.textContent = ok ? 'Верно!' : 'Неверно. Посмотрите объяснение.';
        feedback.hidden = false;
        q.querySelector('details').open = true;
        score();
      });
    });
  });
  $('reset').addEventListener('click',clear);
  score();
  gotovo('bazhov');
}
