import { gotovo } from './engine/zadachka.js';
const root = document.getElementById('bethoven');
if (root) {
  const $ = (suffix) => document.getElementById('bethoven-' + suffix);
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
    const paragraphs = [...stories[i].querySelectorAll('.bethoven-story p')].map((p) => p.textContent);
    if (more > 0) paragraphs.push(...["В документах достоверно сохранилась дата крещения Бетховена – 17 декабря 1770 года.", "В семье уже были музыканты: дед композитора руководил капеллой, отец пел."]);
    if (more > 1) paragraphs.push(...["Бетховен появился на свет в семье профессиональных музыкантов. Его отец преподавал сыну музыку. Будущий композитор уже в семь лет вышел на концертную сцену, а затем брал уроки у органиста Нефе. С 1784 года Людвиг занимал постоянную должность органиста при боннском дворе.", "В 1792 году Бетховен покинул родной город. Он учился у Гайдна, Альбрехтсбергера и Сальери, выступал на концертах, в том числе в Праге и Берлине. Известность пианиста обеспечила ему внимание слушателей и меценатов. Бетховен мог создавать новые музыкальные пьесы непосредственно за инструментом."]);
    draft.value = paragraphs.join('\n\n');
    count();
  });
  if (!draft.value) draft.value = [...stories[0].querySelectorAll('.bethoven-story p')].map((p) => p.textContent).join('\n\n');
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
        b.classList.remove('bethoven-right','bethoven-wrong');
        b.setAttribute('aria-pressed','false');
      });
      q.querySelector('details').open = false;
      q.querySelector('.bethoven-feedback').hidden = true;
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
          if (Number(el.dataset.option) === Number(q.dataset.correct)) el.classList.add('bethoven-right');
        });
        if (!ok) b.classList.add('bethoven-wrong');
        const feedback = q.querySelector('.bethoven-feedback');
        feedback.textContent = ok ? 'Верно!' : 'Неверно. Посмотрите объяснение.';
        feedback.hidden = false;
        q.querySelector('details').open = true;
        score();
      });
    });
  });
  $('reset').addEventListener('click',clear);
  score();
  gotovo('bethoven');
}
