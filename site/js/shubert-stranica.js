import { gotovo } from './engine/zadachka.js';
const root = document.getElementById('shubert');
if (root) {
  const $ = (suffix) => document.getElementById('shubert-' + suffix);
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
    const paragraphs = [...stories[i].querySelectorAll('.shubert-story p')].map((p) => p.textContent);
    if (more > 0) paragraphs.push(...["Шуберт родился 31 января 1797 года близ Вены.", "Отец композитора работал школьным учителем."]);
    if (more > 1) paragraphs.push(...["Шуберт вырос в семье школьного учителя. Первые музыкальные навыки он осваивал дома: отец учил его игре на скрипке, старший брат Игнац – игре на клавишном инструменте. В 1808 году Франц стал воспитанником Конвикта и певчим придворной капеллы. В ученическом оркестре знакомился с симфониями классиков. Сальери давал ему уроки композиции. В 1813 году Шуберт завершил Первую симфонию.", "После подготовки к профессии учителя Шуберт работал помощником отца в школе. В 1818 году он преподавал музыку дочерям графа Эстерхази. Затем посвятил себя преимущественно сочинению. Друзья устраивали встречи, на которых звучали его произведения. Их называли шубертиадами. Певец Иоганн Михаэль Фогль помогал знакомить публику с песнями Шуберта."]);
    draft.value = paragraphs.join('\n\n');
    count();
  });
  if (!draft.value) draft.value = [...stories[0].querySelectorAll('.shubert-story p')].map((p) => p.textContent).join('\n\n');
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
        b.classList.remove('shubert-right','shubert-wrong');
        b.setAttribute('aria-pressed','false');
      });
      q.querySelector('details').open = false;
      q.querySelector('.shubert-feedback').hidden = true;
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
          if (Number(el.dataset.option) === Number(q.dataset.correct)) el.classList.add('shubert-right');
        });
        if (!ok) b.classList.add('shubert-wrong');
        const feedback = q.querySelector('.shubert-feedback');
        feedback.textContent = ok ? 'Верно!' : 'Неверно. Посмотрите объяснение.';
        feedback.hidden = false;
        q.querySelector('details').open = true;
        score();
      });
    });
  });
  $('reset').addEventListener('click',clear);
  score();
  gotovo('shubert');
}
