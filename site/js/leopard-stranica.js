import { gotovo } from './engine/zadachka.js';
const root = document.getElementById('leopard');
if (root) {
  const $ = (suffix) => document.getElementById('leopard-' + suffix);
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
    const paragraphs = [...stories[i].querySelectorAll('.leopard-story p')].map((p) => p.textContent);
    if (more > 0) paragraphs.push(...["Дальневосточный леопард – один из подвидов леопарда.", "В холодное время года его мех длиннее и гуще."]);
    if (more > 1) paragraphs.push(...["Светлая шерсть дальневосточного леопарда покрыта крупными тёмными пятнами. Многие из них похожи на неправильные кольца: их называют розетками. Встречаются и сплошные тёмные пятна. Зимой мех становится длинным и густым. Это помогает зверю сохранять тепло в холодном климате. Длинные конечности облегчают передвижение по снегу.", "Это лесная кошка, которой подходят гористые участки с каменистыми склонами, деревьями и укрытиями. Основная область обитания в России находится на юге Приморья, есть животные и по другую сторону границы, в Китае. Большое значение в питании имеют сибирская косуля и пятнистый олень. В рационе встречаются также зайцы, барсуки и птицы. Детёнышей самка выращивает в укрытии, а взрослые звери обычно ведут одиночную жизнь."]);
    draft.value = paragraphs.join('\n\n');
    count();
  });
  if (!draft.value) draft.value = [...stories[0].querySelectorAll('.leopard-story p')].map((p) => p.textContent).join('\n\n');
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
        b.classList.remove('leopard-right','leopard-wrong');
        b.setAttribute('aria-pressed','false');
      });
      q.querySelector('details').open = false;
      q.querySelector('.leopard-feedback').hidden = true;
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
          if (Number(el.dataset.option) === Number(q.dataset.correct)) el.classList.add('leopard-right');
        });
        if (!ok) b.classList.add('leopard-wrong');
        const feedback = q.querySelector('.leopard-feedback');
        feedback.textContent = ok ? 'Верно!' : 'Неверно. Посмотрите объяснение.';
        feedback.hidden = false;
        q.querySelector('details').open = true;
        score();
      });
    });
  });
  $('reset').addEventListener('click',clear);
  score();
  gotovo('leopard');
}
