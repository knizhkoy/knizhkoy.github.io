import { gotovo } from './engine/zadachka.js';
const root = document.getElementById('zhenshen');
if (root) {
  const $ = (suffix) => document.getElementById('zhenshen-' + suffix);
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
    const paragraphs = [...stories[i].querySelectorAll('.zhenshen-story p')].map((p) => p.textContent);
    if (more > 0) paragraphs.push(...["Женьшень настоящий относится к цветковым растениям.", "Он живёт много лет и относится к травянистым многолетникам."]);
    if (more > 1) paragraphs.push(...["У растения прямой травянистый стебель и утолщённый корень с боковыми ответвлениями. В верхней части стебля размещены сложные листья. У взрослых экземпляров они обычно состоят из пяти листочков. Мелкие цветки собраны в соцветие-зонтик. Плоды красные и слегка сплющенные, похожи на ягоды.", "Дикий женьшень настоящий происходит из восточной части Азии. В России его естественный ареал охватывает часть Приморского и юг Хабаровского края. Вид связан с лесной средой, встречается под пологом хвойных и широколиственных деревьев. Основной способ размножения в природе – семенной. Молодые растения развиваются медленно."]);
    draft.value = paragraphs.join('\n\n');
    count();
  });
  if (!draft.value) draft.value = [...stories[0].querySelectorAll('.zhenshen-story p')].map((p) => p.textContent).join('\n\n');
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
        b.classList.remove('zhenshen-right','zhenshen-wrong');
        b.setAttribute('aria-pressed','false');
      });
      q.querySelector('details').open = false;
      q.querySelector('.zhenshen-feedback').hidden = true;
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
          if (Number(el.dataset.option) === Number(q.dataset.correct)) el.classList.add('zhenshen-right');
        });
        if (!ok) b.classList.add('zhenshen-wrong');
        const feedback = q.querySelector('.zhenshen-feedback');
        feedback.textContent = ok ? 'Верно!' : 'Неверно. Посмотрите объяснение.';
        feedback.hidden = false;
        q.querySelector('details').open = true;
        score();
      });
    });
  });
  $('reset').addEventListener('click',clear);
  score();
  gotovo('zhenshen');
}
