import { gotovo } from './engine/zadachka.js';
const root = document.getElementById('kkmosobl');
if (root) {
  const $ = (suffix) => document.getElementById('kkmosobl-' + suffix);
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
    const paragraphs = [...stories[i].querySelectorAll('.kkmosobl-story p')].map((p) => p.textContent);
    if (more > 0) paragraphs.push(...["Первое печатное издание Красной книги Московской области вышло в 1998 году.", "Третье печатное издание появилось в 2018 году."]);
    if (more > 1) paragraphs.push(...["Это не просто сборник картинок. В книге описаны особенности редких животных и растений, условия их жизни и меры охраны. Список разделён по группам организмов. Отдельно указывают редкость вида в Подмосковье. Первое издание появилось в 1998 году, третье – в 2018 году. С тех пор перечень может обновляться независимо от выпуска печатной книги.", "Зубр – крупный дикий бык с массивной передней частью туловища (областная категория 1). Русская выхухоль – зверёк с подвижным хоботком, который хорошо плавает (категория 1). Скопа – хищная птица, которая ловит рыбу (категория 1). Это лишь три примера из регионального списка."]);
    draft.value = paragraphs.join('\n\n');
    count();
  });
  if (!draft.value) draft.value = [...stories[0].querySelectorAll('.kkmosobl-story p')].map((p) => p.textContent).join('\n\n');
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
        b.classList.remove('kkmosobl-right','kkmosobl-wrong');
        b.setAttribute('aria-pressed','false');
      });
      q.querySelector('details').open = false;
      q.querySelector('.kkmosobl-feedback').hidden = true;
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
          if (Number(el.dataset.option) === Number(q.dataset.correct)) el.classList.add('kkmosobl-right');
        });
        if (!ok) b.classList.add('kkmosobl-wrong');
        const feedback = q.querySelector('.kkmosobl-feedback');
        feedback.textContent = ok ? 'Верно!' : 'Неверно. Посмотрите объяснение.';
        feedback.hidden = false;
        q.querySelector('details').open = true;
        score();
      });
    });
  });
  $('reset').addEventListener('click',clear);
  score();
  gotovo('kkmosobl');
}
