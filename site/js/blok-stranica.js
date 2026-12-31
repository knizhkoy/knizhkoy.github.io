import { gotovo } from './engine/zadachka.js';
const root = document.getElementById('blok');
if (root) {
  const $ = (suffix) => document.getElementById('blok-' + suffix);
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
    const mins = (n / [75,100,125][Number(grade.value)]).toFixed(1).replace('.', ',');
    $('words').textContent = 'Слов: ' + n + '. Вслух – примерно ' + mins + ' мин.';
  };
  $('assemble').addEventListener('click', () => {
    const i = Number(grade.value), more = Number(length.value);
    const paragraphs = [...stories[i].querySelectorAll('.blok-story p')].map((p) => p.textContent);
    if (more > 0) paragraphs.push(...["Блок родился 16 ноября по старому стилю. По современному календарю это 28 ноября.", "Материнский дед поэта Андрей Бекетов был учёным-ботаником."]);
    if (more > 1) paragraphs.push(...["Отец Блока, Александр Львович, был профессором права, а мать, Александра Андреевна, занималась литературой и переводами. Детство поэта тесно связано с родными матери. Её отец Андрей Николаевич Бекетов был ботаником и возглавлял Петербургский университет. Шахматово принадлежало семье Бекетовых. Именно там будущий поэт проводил летние месяцы.", "В Петербурге Блок закончил гимназию и выбрал юридический факультет университета. Через три года сменил направление обучения. Историко-филологический факультет он закончил в 1906 году. При этом его литературная жизнь началась раньше получения диплома: в 1903 году журнал «Новый путь» напечатал его поэтический цикл. Уже в следующем году вышла книга «Стихи о Прекрасной Даме»."]);
    draft.value = paragraphs.join('\n\n');
    count();
  });
  if (!draft.value) draft.value = [...stories[0].querySelectorAll('.blok-story p')].map((p) => p.textContent).join('\n\n');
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
        b.classList.remove('blok-right','blok-wrong');
        b.setAttribute('aria-pressed','false');
      });
      q.querySelector('details').open = false;
      q.querySelector('.blok-feedback').hidden = true;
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
          if (Number(el.dataset.option) === Number(q.dataset.correct)) el.classList.add('blok-right');
        });
        if (!ok) b.classList.add('blok-wrong');
        const feedback = q.querySelector('.blok-feedback');
        feedback.textContent = ok ? 'Верно!' : 'Неверно. Посмотрите объяснение.';
        feedback.hidden = false;
        q.querySelector('details').open = true;
        score();
      });
    });
  });
  $('reset').addEventListener('click',clear);
  score();
  gotovo('blok');
}
