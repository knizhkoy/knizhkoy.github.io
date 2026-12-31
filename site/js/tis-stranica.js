import { gotovo } from './engine/zadachka.js';
const root = document.getElementById('tis');
if (root) {
  const $ = (suffix) => document.getElementById('tis-' + suffix);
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
    const paragraphs = [...stories[i].querySelectorAll('.tis-story p')].map((p) => p.textContent);
    if (more > 0) paragraphs.push(...["Хвоинки тиса остаются зелёными зимой.", "Верхняя и нижняя стороны хвоинок различаются оттенком."]);
    if (more > 1) paragraphs.push(...["Густые ветви тиса несут плоскую хвою. Верхняя сторона хвоинки темнее нижней. У взрослых деревьев кора красновато-коричневая, отслаивается небольшими пластинками. На деревьях с семенами заметны красные присемянники. Они охватывают семена и открыты сверху.", "В России тис растёт, например, в горных лесах Кавказа. В мире его природный ареал охватывает также другие районы Европы, западную часть Азии и север Африки. Тис переносит затенение. Он может расти отдельными деревьями среди буков и других лесных пород. Некоторые птицы разносят семена, помогая появлению новых деревьев."]);
    draft.value = paragraphs.join('\n\n');
    count();
  });
  if (!draft.value) draft.value = [...stories[0].querySelectorAll('.tis-story p')].map((p) => p.textContent).join('\n\n');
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
        b.classList.remove('tis-right','tis-wrong');
        b.setAttribute('aria-pressed','false');
      });
      q.querySelector('details').open = false;
      q.querySelector('.tis-feedback').hidden = true;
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
          if (Number(el.dataset.option) === Number(q.dataset.correct)) el.classList.add('tis-right');
        });
        if (!ok) b.classList.add('tis-wrong');
        const feedback = q.querySelector('.tis-feedback');
        feedback.textContent = ok ? 'Верно!' : 'Неверно. Посмотрите объяснение.';
        feedback.hidden = false;
        q.querySelector('details').open = true;
        score();
      });
    });
  });
  $('reset').addEventListener('click',clear);
  score();
  gotovo('tis');
}
