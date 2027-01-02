import { gotovo } from './engine/zadachka.js';
const root = document.getElementById('pelikan');
if (root) {
  const $ = (suffix) => document.getElementById('pelikan-' + suffix);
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
    const paragraphs = [...stories[i].querySelectorAll('.pelikan-story p')].map((p) => p.textContent);
    if (more > 0) paragraphs.push(...["Розовый оттенок светлых перьев выражен у взрослых птиц.", "Пеликановые – семейство крупных водоплавающих птиц."]);
    if (more > 1) paragraphs.push(...["У розового пеликана светлые перья с розоватым оттенком, очень большие крылья и длинный клюв. В расправленном крыле заметен контраст светлого оперения с тёмными маховыми перьями. Молодые пеликаны окрашены темнее взрослых. Мягкий кожистый мешок под клювом растягивается. Это приспособление помогает захватывать рыбу. Все пальцы на лапах соединены плавательными перепонками.", "Розовый пеликан встречается на крупных пресных и солоноватых водоёмах. В России известны колонии на озере Маныч-Гудило. Птицы кормятся преимущественно рыбой, нередко загоняют её на мелководье группой. Гнездятся колониями на островках или среди плотных зарослей тростника. Гнёзда из растительного материала строят на земле или на заломах тростника."]);
    draft.value = paragraphs.join('\n\n');
    count();
  });
  if (!draft.value) draft.value = [...stories[0].querySelectorAll('.pelikan-story p')].map((p) => p.textContent).join('\n\n');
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
        b.classList.remove('pelikan-right','pelikan-wrong');
        b.setAttribute('aria-pressed','false');
      });
      q.querySelector('details').open = false;
      q.querySelector('.pelikan-feedback').hidden = true;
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
          if (Number(el.dataset.option) === Number(q.dataset.correct)) el.classList.add('pelikan-right');
        });
        if (!ok) b.classList.add('pelikan-wrong');
        const feedback = q.querySelector('.pelikan-feedback');
        feedback.textContent = ok ? 'Верно!' : 'Неверно. Посмотрите объяснение.';
        feedback.hidden = false;
        q.querySelector('details').open = true;
        score();
      });
    });
  });
  $('reset').addEventListener('click',clear);
  score();
  gotovo('pelikan');
}
