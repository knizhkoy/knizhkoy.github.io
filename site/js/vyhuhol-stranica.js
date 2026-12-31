import { gotovo } from './engine/zadachka.js';
const root = document.getElementById('vyhuhol');
if (root) {
  const $ = (suffix) => document.getElementById('vyhuhol-' + suffix);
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
    const paragraphs = [...stories[i].querySelectorAll('.vyhuhol-story p')].map((p) => p.textContent);
    if (more > 0) paragraphs.push(...["Выхухоль не рыба: она дышит атмосферным воздухом.", "Нос зверька вытянут и подвижен."]);
    if (more > 1) paragraphs.push(...["Зверька легко узнать по вытянутому подвижному носу. Длинные чувствительные волоски помогают прощупывать предметы, а крошечные глаза плохо видят. На спинке шерсть тёмная, на брюшке светлая. На задних лапах хорошо развиты перепонки, а почти голый хвост сжат по бокам. В густом мехе задерживается воздух: это помогает сохранять тепло в воде.", "Русская выхухоль встречается в отдельных речных долинах, в том числе в бассейнах Волги, Дона и Урала. В бассейне Оки сохранились важные места её обитания. Подходящие водоёмы – тихие реки и старицы, то есть озёра, образовавшиеся из старых речных русел. Подводный вход норы ведёт в берег. Корм зверёк находит среди водных растений и на дне: ест моллюсков, пиявок, личинок насекомых, а иногда и части растений."]);
    draft.value = paragraphs.join('\n\n');
    count();
  });
  if (!draft.value) draft.value = [...stories[0].querySelectorAll('.vyhuhol-story p')].map((p) => p.textContent).join('\n\n');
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
        b.classList.remove('vyhuhol-right','vyhuhol-wrong');
        b.setAttribute('aria-pressed','false');
      });
      q.querySelector('details').open = false;
      q.querySelector('.vyhuhol-feedback').hidden = true;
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
          if (Number(el.dataset.option) === Number(q.dataset.correct)) el.classList.add('vyhuhol-right');
        });
        if (!ok) b.classList.add('vyhuhol-wrong');
        const feedback = q.querySelector('.vyhuhol-feedback');
        feedback.textContent = ok ? 'Верно!' : 'Неверно. Посмотрите объяснение.';
        feedback.hidden = false;
        q.querySelector('details').open = true;
        score();
      });
    });
  });
  $('reset').addEventListener('click',clear);
  score();
  gotovo('vyhuhol');
}
