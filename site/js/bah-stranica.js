import { gotovo } from './engine/zadachka.js';
const root = document.getElementById('bah');
if (root) {
  const $ = (suffix) => document.getElementById('bah-' + suffix);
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
    const paragraphs = [...stories[i].querySelectorAll('.bah-story p')].map((p) => p.textContent);
    if (more > 0) paragraphs.push(...["День рождения Баха указывают по двум календарям: 21 и 31 марта 1685 года.", "Отец Баха был городским музыкантом в Эйзенахе."]);
    if (more > 1) paragraphs.push(...["Бах родился в семье городского музыканта Иоганна Амброзиуса Баха. В 1694 и 1695 годах он потерял родителей. Мальчика принял старший брат Иоганн Кристоф, органист в Ордруфе. Здесь Себастьян продолжил школьное и музыкальное образование. В 1700 году начал учиться и петь в хоре школы Святого Михаила в Люнебурге.", "В 1703 году Бах стал органистом в Арнштадте, в 1707 году – в Мюльхаузене. В поездке 1705 года он познакомился в Любеке с искусством органиста Дитриха Букстехуде. С 1708 года Бах служил при дворе в Веймаре, а в 1714 году получил должность концертмейстера."]);
    draft.value = paragraphs.join('\n\n');
    count();
  });
  if (!draft.value) draft.value = [...stories[0].querySelectorAll('.bah-story p')].map((p) => p.textContent).join('\n\n');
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
        b.classList.remove('bah-right','bah-wrong');
        b.setAttribute('aria-pressed','false');
      });
      q.querySelector('details').open = false;
      q.querySelector('.bah-feedback').hidden = true;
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
          if (Number(el.dataset.option) === Number(q.dataset.correct)) el.classList.add('bah-right');
        });
        if (!ok) b.classList.add('bah-wrong');
        const feedback = q.querySelector('.bah-feedback');
        feedback.textContent = ok ? 'Верно!' : 'Неверно. Посмотрите объяснение.';
        feedback.hidden = false;
        q.querySelector('details').open = true;
        score();
      });
    });
  });
  $('reset').addEventListener('click',clear);
  score();
  gotovo('bah');
}
