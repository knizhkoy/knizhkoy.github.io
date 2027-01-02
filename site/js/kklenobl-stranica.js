import { gotovo } from './engine/zadachka.js';
const root = document.getElementById('kklenobl');
if (root) {
  const $ = (suffix) => document.getElementById('kklenobl-' + suffix);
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
    const paragraphs = [...stories[i].querySelectorAll('.kklenobl-story p')].map((p) => p.textContent);
    if (more > 0) paragraphs.push(...["Красная книга области и Красная книга Санкт-Петербурга – разные издания.", "Перечень редких животных области утверждён отдельным приказом от 11 июля 2017 года № 7."]);
    if (more > 1) paragraphs.push(...["В областной Красной книге собраны сведения о редких и исчезающих видах Ленинградской области. Описания рассказывают об их особенностях, местах обитания, причинах редкости и мерах охраны. Отдельные приказы утверждают перечни охраняемых животных, растений и грибов. В перечни вносят изменения, поэтому год печатного издания и дата обновления списка могут различаться.", "Махаон (Papilio machaon) – дневная бабочка. На жёлтых крыльях чёрный узор, а на задних крыльях вытянутые «хвостики». Обыкновенный зимородок (Alcedo atthis) – птица с длинным клювом. Она ныряет за мелкой рыбой. Обыкновенная летяга (Pteromys volans) – небольшой зверёк с кожной перепонкой между передними и задними лапами. Перепонка помогает ему планировать от дерева к дереву."]);
    draft.value = paragraphs.join('\n\n');
    count();
  });
  if (!draft.value) draft.value = [...stories[0].querySelectorAll('.kklenobl-story p')].map((p) => p.textContent).join('\n\n');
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
        b.classList.remove('kklenobl-right','kklenobl-wrong');
        b.setAttribute('aria-pressed','false');
      });
      q.querySelector('details').open = false;
      q.querySelector('.kklenobl-feedback').hidden = true;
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
          if (Number(el.dataset.option) === Number(q.dataset.correct)) el.classList.add('kklenobl-right');
        });
        if (!ok) b.classList.add('kklenobl-wrong');
        const feedback = q.querySelector('.kklenobl-feedback');
        feedback.textContent = ok ? 'Верно!' : 'Неверно. Посмотрите объяснение.';
        feedback.hidden = false;
        q.querySelector('details').open = true;
        score();
      });
    });
  });
  $('reset').addEventListener('click',clear);
  score();
  gotovo('kklenobl');
}
