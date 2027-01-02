import { gotovo } from './engine/zadachka.js';
const root = document.getElementById('enisey');
if (root) {
  const $ = (suffix) => document.getElementById('enisey-' + suffix);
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
    const paragraphs = [...stories[i].querySelectorAll('.enisey-story p')].map((p) => p.textContent);
    if (more > 0) paragraphs.push(...["Слияние двух рек у Кызыла даёт начало Енисею.", "3487 км – длина собственно Енисея, без рек-истоков."]);
    if (more > 1) paragraphs.push(...["У Кызыла Большой и Малый Енисей соединяют свои воды. На юге река проходит горные районы, затем течёт преимущественно к северу. Устье Енисея выходит в одноимённый залив Карского моря. Это море относится к Северному Ледовитому океану.", "По данным Института водных проблем РАН (2016) и исследования ВНИРО и ДВО РАН (2022), от Кызыла до устья – 3487 км. Если начать отсчёт с истоков Большого Енисея, длина составит 4092 км, с истоков Малого Енисея – 4102 км (ИВП РАН, 2016). Оценка пути от истоков Селенги через Байкал и Ангару до устья в этом же исследовании – около 5075 км. Это длина водного пути в системе рек и озера, а не одного русла Енисея."]);
    draft.value = paragraphs.join('\n\n');
    count();
  });
  if (!draft.value) draft.value = [...stories[0].querySelectorAll('.enisey-story p')].map((p) => p.textContent).join('\n\n');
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
        b.classList.remove('enisey-right','enisey-wrong');
        b.setAttribute('aria-pressed','false');
      });
      q.querySelector('details').open = false;
      q.querySelector('.enisey-feedback').hidden = true;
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
          if (Number(el.dataset.option) === Number(q.dataset.correct)) el.classList.add('enisey-right');
        });
        if (!ok) b.classList.add('enisey-wrong');
        const feedback = q.querySelector('.enisey-feedback');
        feedback.textContent = ok ? 'Верно!' : 'Неверно. Посмотрите объяснение.';
        feedback.hidden = false;
        q.querySelector('details').open = true;
        score();
      });
    });
  });
  $('reset').addEventListener('click',clear);
  score();
  gotovo('enisey');
}
